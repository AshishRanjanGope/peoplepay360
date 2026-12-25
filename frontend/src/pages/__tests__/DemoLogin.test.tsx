import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';
import { AuthProvider } from '@/context/AuthContext';
import Login from '../Login';

afterEach(() => vi.unstubAllGlobals());

it('logs Neha in from the demo dropdown without sending a password', async () => {
  const email = 'employee2@peoplepay360.dev';
  const request = vi.fn(async (url: string, options: RequestInit) => {
    const data = url.endsWith('/me') ? null : options.method === 'POST'
      ? { email, role: 'EMPLOYEE', employeeId: 'neha' }
      : [{ email, label: 'Employee 2' }];
    return { ok: true, json: async () => ({ data, error: null }) };
  });
  vi.stubGlobal('fetch', request);
  render(
    <QueryClientProvider client={new QueryClient()}>
      <AuthProvider>
        <MemoryRouter>
          <Routes>
            <Route path="/" element={<Login />} />
            <Route path="/employees/neha" element={<p>Neha profile</p>} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
  const button = await screen.findByRole('button', { name: /demo login/i });
  await waitFor(() => expect(button).toBeEnabled());
  fireEvent.click(button);
  fireEvent.click(screen.getByRole('button', { name: /employee 2/i }));
  expect(await screen.findByText('Neha profile')).toBeVisible();
  expect(request).toHaveBeenCalledWith('/api/v1/auth/demo', expect.objectContaining({
    method: 'POST', body: JSON.stringify({ email }),
  }));
});
