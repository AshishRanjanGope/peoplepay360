import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';
import type { SalaryRuleDto } from '@peoplepay360/shared';
import SalaryRuleDetailPage from '../payroll/SalaryRuleDetail';
import SalaryStructureDetailPage from '../payroll/SalaryStructureDetail';

vi.mock('@/components/layout/AppLayout', () => ({
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock('@/context/AuthContext', () => ({
  useAuth: () => ({ user: { role: 'ADMIN' } }),
}));

const structure = {
  id: 'structure-1',
  name: 'Regular Salary',
  status: 'ACTIVE',
  currency: 'INR',
  description: null,
};

const fixedRule = {
  salaryStructureId: structure.id,
  salaryStructure: { id: structure.id, name: structure.name },
  category: 'ALLOWANCE',
  status: 'ACTIVE',
  method: 'FIXED',
  fixedAmount: '10.00',
  percentageRate: null,
  percentageBase: null,
  formula: null,
  createdAt: '',
  updatedAt: '',
} as const;

const rules: SalaryRuleDto[] = [
  { ...fixedRule, id: 'basic', code: 'BASIC', name: 'Basic salary', sequence: 10 },
  {
    ...fixedRule, id: 'hra', code: 'HRA', name: 'House rent', sequence: 20,
    method: 'PERCENTAGE', fixedAmount: null, percentageRate: '20.0000', percentageBase: 'BASIC',
  },
  { ...fixedRule, id: 'meal', code: 'MEAL', name: 'Meal allowance', sequence: 30 },
];

function openPayrollPage(path: string, fetchMock: typeof fetch) {
  vi.stubGlobal('fetch', fetchMock);
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/payroll/structures/:id" element={<SalaryStructureDetailPage />} />
          <Route path="/payroll/rules/new" element={<SalaryRuleDetailPage />} />
          <Route path="/payroll/rules/:id" element={<h1>Saved rule details</h1>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );

  return client;
}

afterEach(() => vi.unstubAllGlobals());

it('shows a dependency error beside Save Configuration and saves a valid reorder', async () => {
  let savedRules = rules;
  const fetchMock = vi.fn<typeof fetch>(async (_, options) => {
    if (options?.method === 'PUT') {
      const { rules: submitted } = JSON.parse(String(options.body)) as { rules: SalaryRuleDto[] };
      if (submitted[0].code === 'HRA') {
        return Response.json({ data: null, error: {
          code: 'SALARY_RULE_DEPENDENCY_INVALID',
          message: 'Rule HRA must come after BASIC because it uses BASIC.',
        } }, { status: 409 });
      }
      savedRules = submitted;
    }
    return Response.json({ data: { ...structure, rules: savedRules }, error: null });
  });
  const client = openPayrollPage(`/payroll/structures/${structure.id}`, fetchMock);

  const houseRentRow = (await screen.findByRole('link', { name: 'House rent' })).closest('tr')!;
  fireEvent.click(within(houseRentRow).getByTitle('Move Up'));
  expect(client.getQueryData<{ rules: SalaryRuleDto[] }>(['salary-structures', 'detail', structure.id, undefined])?.rules[1].sequence).toBe(20);
  fireEvent.click(screen.getByRole('button', { name: 'Save Configuration' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Rule HRA must come after BASIC');

  fireEvent.click(within(houseRentRow).getByTitle('Move Down'));
  const mealRow = screen.getByRole('link', { name: 'Meal allowance' }).closest('tr')!;
  fireEvent.click(within(mealRow).getByTitle('Move Up'));
  fireEvent.click(screen.getByRole('button', { name: 'Save Configuration' }));
  expect(await screen.findByRole('status')).toHaveTextContent('Order saved');
  expect(savedRules.map(({ code, sequence }) => [code, sequence])).toEqual([
    ['BASIC', 10], ['MEAL', 20], ['HRA', 30],
  ]);
});

it('requires an available percentage base and creates the rule with the selected base', async () => {
  const existing = [{ ...rules[0], code: 'BASE' }];
  const fetchMock = vi.fn<typeof fetch>(async (url, options) => {
    if (options?.method === 'POST') {
      return Response.json({ data: { id: 'created-rule' }, error: null }, { status: 201 });
    }
    const data = String(url).includes('/structures?') ? { items: [structure] } : { ...structure, rules: existing };
    return Response.json({ data, error: null });
  });
  openPayrollPage(`/payroll/rules/new?salaryStructureId=${structure.id}`, fetchMock);

  await screen.findByRole('option', { name: 'Regular Salary (ACTIVE)' });
  fireEvent.change(screen.getByLabelText(/Rule Name/), { target: { value: 'Travel allowance' } });
  fireEvent.change(screen.getByLabelText(/Rule Code/), { target: { value: 'TRAVEL' } });
  fireEvent.click(screen.getByRole('button', { name: 'Percentage' }));
  fireEvent.change(screen.getByLabelText(/Percentage Rate/), { target: { value: '15' } });

  const base = screen.getByLabelText(/Percentage Base/);
  expect(base).toHaveValue('');
  fireEvent.click(screen.getByRole('button', { name: 'Create Salary Rule' }));
  expect(screen.getByRole('alert')).toHaveTextContent('Percentage base is required');
  expect(fetchMock.mock.calls.some(([, options]) => options?.method === 'POST')).toBe(false);

  fireEvent.change(base, { target: { value: 'WAGE' } });
  fireEvent.click(screen.getByRole('button', { name: 'Create Salary Rule' }));
  expect(await screen.findByRole('heading', { name: 'Saved rule details' })).toBeInTheDocument();
  const createCall = fetchMock.mock.calls.find(([, options]) => options?.method === 'POST');
  expect(createCall?.[0]).toBe(`/api/v1/payroll/structures/${structure.id}/rules`);
  expect(JSON.parse(String(createCall?.[1]?.body))).toMatchObject({
    code: 'TRAVEL', sequence: 20, percentageRate: '15', percentageBase: 'WAGE',
  });
});
