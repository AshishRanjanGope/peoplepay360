import 'dotenv/config';
import { Prisma, PrismaClient } from '@prisma/client';
import argon2 from 'argon2';

const db = new PrismaClient();
const names = [
  'Neha Joshi', 'Isha Shah', 'Dev Kapoor', 'Arjun Das', 'Meera Jain', 'Riya Bose',
  'Aditya Roy', 'Asha Gupta', 'Om Patel', 'Tara Singh', 'Nikhil Kumar', 'Dia Nair',
  'Rohan Ali', 'Simran Gill', 'Anaya Rao', 'Karan Sen', 'Amit Mishra', 'Aditi Soni',
];
const login = 'employee2@peoplepay360.dev';

async function seed(tx: Prisma.TransactionClient) {
  if (process.env.DEMO_MODE !== 'true') throw new Error('Enable DEMO_MODE only on a demo database.');
  const admin = await tx.user.findUniqueOrThrow({ where: { email: 'admin@peoplepay360.dev' } });
  if (await tx.user.findUnique({ where: { email: login } })) {
    console.log('Employee 2 already exists. No changes made.');
    return;
  }
  const schedule = await tx.workingSchedule.findFirstOrThrow({ where: { name: 'Standard 40 Hours' } });
  const { salaryStructure: structure } = await tx.contract.findUniqueOrThrow({
    where: { contractNumber: 'CON/2026/000003' },
    include: { salaryStructure: { include: { rules: true } } },
  });
  const sick = await tx.timeOffType.findUniqueOrThrow({ where: { nameKey: 'sick leave' } });
  const departments = await tx.department.findMany();
  const staff = [];
  for (const [i, name] of names.entries()) {
    const [firstName, lastName] = name.split(' ');
    const team = i < 10 ? 'Engineering' : i < 15 ? 'Finance' : 'Human Resources';
    const department = departments.find(d => d.name === team)!;
    const jobPosition = i < 10 ? 'Software Engineer' : i < 15 ? 'Financial Analyst' : 'HR Associate';
    const employee = await tx.employee.create({ data: {
      firstName, lastName, employeeNumber: 'EMP' + String(i + 7).padStart(4, '0'),
      workEmail: i === 0 ? login : firstName.toLowerCase() + '.' + lastName.toLowerCase() + '@peoplepay360.dev',
      jobPosition, employeeType: i % 5 === 4 ? 'CONTRACT' : 'FULL_TIME',
      departmentId: department.id, workingScheduleId: schedule.id, workLocation: 'Bengaluru',
    } });
    if (i === 0) {
      await tx.user.create({ data: {
        email: login, role: 'EMPLOYEE', employeeId: employee.id, isActive: true,
        passwordHash: await argon2.hash(process.env.DEV_SEED_PASSWORD ?? 'PeoplePay360DevPass!'),
      } });
    }
    const contract = await tx.contract.create({ data: {
      contractNumber: 'CON/2026/' + String(i + 4).padStart(6, '0'),
      employeeId: employee.id, departmentId: department.id, salaryStructureId: structure.id,
      jobPosition, monthlyWage: 44000 + (i * 7 % 13) * 4500,
      startDate: new Date(Date.UTC(2026, i < 12 ? 5 : [6, 6, 8, 8, 8, 10][i - 12], 1)),
    } });
    staff.push({ employee, department, contract, name });
  }

  for (let month = 6; month <= 11; month++) {
    const periodStart = new Date(Date.UTC(2026, month - 1, 1));
    const periodEnd = new Date(Date.UTC(2026, month, 0));
    const period = { periodStart, periodEnd, salaryStructureId: structure.id, status: 'PAID' as const };
    const run = await tx.payrun.create({ data: {
      ...period, currency: 'INR', salaryStructureName: structure.name,
      name: 'Demo payroll - ' + periodStart.toISOString().slice(0, 7),
      payrunNumber: 'PAY/2026/' + String(month).padStart(6, '0'),
      createdByUserId: admin.id, computedByUserId: admin.id, computedAt: periodEnd,
      validatedByUserId: admin.id, validatedAt: periodEnd, paidByUserId: admin.id, paidAt: periodEnd,
    } });
    const attendance: Prisma.AttendanceCreateManyInput[] = [];
    for (const [i, {employee, department, contract, name}] of staff.entries()) {
      if (contract.startDate > periodStart) continue;
      const employeeId = employee.id;
      let expectedDays = 0, workedDays = 0, overtimeMinutes = 0, unpaid = 0;
      for (let day = 1; day <= periodEnd.getUTCDate(); day++) {
        const date = new Date(Date.UTC(2026, month - 1, day));
        if ([0, 6].includes(date.getUTCDay())) continue;
        expectedDays++;
        const key = i * 13 + day * 7 + month * 17;
        if (key % 89 === 0) {
          await tx.timeOffRequest.create({ data: {
            employeeId, timeOffTypeId: sick.id, unitSnapshot: 'DAY', requiresAllocationSnapshot: false,
            payrollTreatmentSnapshot: 'PAID', startDate: date, endDate: date, requestedUnits: 1,
            reason: 'Sick leave', status: 'APPROVED', createdByUserId: admin.id,
            decidedByUserId: admin.id, decidedAt: date,
          } });
          continue;
        }
        const absent = key % 41 === 0;
        const late = key % 11 === 0;
        const extra = !absent && key % 5 === 0 ? 60 : 0;
        overtimeMinutes += extra;
        if (absent) unpaid++;
        else workedDays++;
        const start = date.getTime() + (210 + (late ? 15 : 0)) * 60000;
        attendance.push({
          employeeId, attendanceDate: date, workingScheduleId: schedule.id,
          status: absent ? 'ABSENT' : late ? 'LATE' : 'PRESENT',
          expectedStartMinute: 540, expectedEndMinute: 1080, expectedBreakMinutes: 60, expectedMinutes: 480,
          checkInAt: absent ? null : new Date(start),
          checkOutAt: absent ? null : new Date(start + (540 + extra) * 60000),
          workedMinutes: absent ? 0 : 480 + extra, overtimeMinutes: extra,
        });
      }
      const basic = contract.monthlyWage.mul(expectedDays - unpaid).div(expectedDays).toDP(2);
      const hra = basic.mul('0.20').toDP(2);
      const ot = new Prisma.Decimal(overtimeMinutes).div(60).mul(250);
      const gross = basic.plus(hra).plus(2000).plus(ot);
      const pf = basic.mul('0.12').toDP(2);
      const amounts: Record<string, Prisma.Decimal> = {
        BASIC: basic, HRA: hra, MEAL: new Prisma.Decimal(2000), OT: ot, GROSS: gross, PF: pf, NET: gross.minus(pf),
      };
      await tx.payslip.create({ data: {
        ...period, payrunId: run.id, employeeId, contractId: contract.id, monthlyWage: contract.monthlyWage,
        employeeNumberSnapshot: employee.employeeNumber, employeeNameSnapshot: name,
        employeeTypeSnapshot: employee.employeeType, departmentIdSnapshot: department.id,
        departmentNameSnapshot: department.name, contractNumberSnapshot: contract.contractNumber,
        workEmailSnapshot: employee.workEmail, jobPositionSnapshot: employee.jobPosition,
        structureNameSnapshot: structure.name, scheduleIdSnapshot: schedule.id, scheduleNameSnapshot: schedule.name,
        expectedDays, workedDays, overtimeMinutes, expectedMinutes: expectedDays * 480,
        workedMinutes: workedDays * 480 + overtimeMinutes, proratedBasic: basic, basicAmount: basic,
        allowanceAmount: hra.plus(2000), overtimeAmount: ot, grossAmount: gross, deductionAmount: pf,
        netAmount: amounts.NET, contributionAmount: 0,
        lines: { create: structure.rules.filter(rule => amounts[rule.code]).map(rule => ({
          salaryRuleId: rule.id, name: rule.name, code: rule.code, category: rule.category,
          sequence: rule.sequence, method: rule.method, amount: amounts[rule.code],
        })) },
      } });
    }
    await tx.attendance.createMany({ data: attendance });
  }
  console.log('Added demo staff, Employee 2, attendance, leave and six monthly payruns.');
}

db.$transaction(seed, { timeout: 90000 })
  .catch(error => { console.error(error); process.exitCode = 1; })
  .finally(() => db.$disconnect());
