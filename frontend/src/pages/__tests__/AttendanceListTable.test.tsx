import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import type { AttendanceDto } from '@peoplepay360/shared';
import AttendanceListTable from '../../components/attendance/AttendanceListTable';

const openRecord: AttendanceDto = {
  id: 'open',
  employee: { id: 'employee', fullName: 'Test Employee', employeeNumber: 'EMP001' },
  department: null,
  manager: null,
  attendanceDate: '2026-12-23',
  checkInAt: '2026-12-23T04:00:00.000Z',
  checkOutAt: null,
  status: 'LATE',
  workedMinutes: 0,
  overtimeMinutes: 0,
  workingSchedule: { id: 'schedule', name: 'Standard' },
  expectedStartMinute: null,
  expectedEndMinute: null,
  expectedBreakMinutes: 0,
  expectedMinutes: 480,
  flags: ['MISSING_CHECK_OUT'],
  manuallyEdited: false,
  lastEditedBy: null,
  lastEditedAt: null,
  createdAt: '',
  updatedAt: '',
};

it('shows each exception once and links to the full attendance record', () => {
  const completed: AttendanceDto = {
    ...openRecord,
    id: 'completed',
    attendanceDate: '2026-12-24',
    checkOutAt: '2026-12-24T12:00:00.000Z',
    workedMinutes: 510,
    overtimeMinutes: 30,
    status: 'PRESENT',
    flags: ['OVERTIME', 'MANUALLY_EDITED'],
    manuallyEdited: true,
  };

  render(
    <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AttendanceListTable records={[openRecord, completed]} showEmployee={false} isLoading={false}
        isError={false} onRetry={vi.fn()} page={1} pageSize={20} total={2} onPageChange={vi.fn()} />
    </MemoryRouter>,
  );

  expect(screen.queryByRole('columnheader', { name: 'Employee' })).not.toBeInTheDocument();
  expect(screen.queryByRole('columnheader', { name: 'Flags' })).not.toBeInTheDocument();
  expect(screen.getByText('Missing check-out')).toBeInTheDocument();
  const completedRow = screen.getByRole('link', { name: '24 Dec 2026' }).closest('tr')!;
  expect(within(completedRow).getByRole('link')).toHaveAttribute('href', '/attendance/completed');
  expect(within(completedRow).getByText('8h 30m')).toBeInTheDocument();
  expect(within(completedRow).getByText('+30m overtime')).toBeInTheDocument();
  expect(within(completedRow).getByText('Edited')).toBeInTheDocument();
  expect(screen.queryByRole('navigation', { name: 'Attendance pages' })).not.toBeInTheDocument();
});
