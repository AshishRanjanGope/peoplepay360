const { PrismaClient } = require('@prisma/client');
const { execFileSync } = require('node:child_process');

async function main() {
  if (!process.env.DATABASE_URL || process.env.DEMO_MODE !== 'true' ||
      process.env.PORTFOLIO_READ_ONLY !== 'true') {
    throw new Error('A dedicated read-only demo database is required.');
  }
  const db = new PrismaClient();
  try {
    const users = await db.user.findMany({ select: { email: true } });
    const accounts = new Set(['admin', 'hr.manager', 'payroll.manager', 'payroll.user', 'employee', 'employee2']
      .map(name => name + '@peoplepay360.dev'));
    if (users.some(user => !accounts.has(user.email))) {
      throw new Error('Unexpected users in portfolio database. Check DATABASE_URL.');
    }
    if (users.length === accounts.size) return;
    if (users.length || await db.employee.count() || await db.department.count()) {
      throw new Error('Portfolio initialization requires an empty database. Check for a partial import.');
    }
  } finally {
    await db.$disconnect();
  }
  for (const script of ['seed', 'demo']) {
    execFileSync(process.execPath, ['--import', 'tsx', 'apps/api/prisma/' + script + '.ts'], {
      stdio: 'inherit', env: { ...process.env, ALLOW_DEV_SEED: 'true' },
    });
  }
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
