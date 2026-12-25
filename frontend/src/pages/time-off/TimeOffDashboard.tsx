import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Plus,
  ArrowRight,
  FileSpreadsheet,
  Loader2,
} from 'lucide-react';
import AppLayout from '../../components/layout/AppLayout';
import { useAuth } from '@/context/AuthContext';
import { useTimeOffSummary } from '../../features/time-off/time-off.queries';
import { useEmployees } from '../../features/employees/employees.queries';

export default function TimeOffDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>('');

  const isHrOrAdmin =
    user?.role === 'ADMIN' ||
    user?.role === 'HR_MANAGER' ||
    user?.role === 'HR_PAYROLL_MANAGER' ||
    user?.role === 'HR_PAYROLL_USER';

  const { data: summary, isLoading, error } = useTimeOffSummary(
    isHrOrAdmin && selectedEmployeeId ? selectedEmployeeId : undefined
  );

  const { data: employeesData } = useEmployees(
    isHrOrAdmin ? { pageSize: 100, status: 'ACTIVE' } : undefined
  );

  return (
    <AppLayout>
      <div className="flex-1 bg-surface/30">
        <div className="workspace-page">
          {/* Header */}
          <div className="workspace-heading">
            <h1 className="workspace-title">Time Off Dashboard</h1>

            <div className="flex flex-wrap items-center gap-3">
              {isHrOrAdmin && (
                  <select
                    aria-label="Filter time off by employee"
                    value={selectedEmployeeId}
                    onChange={(e) => setSelectedEmployeeId(e.target.value)}
                    className="list-filter max-w-full"
                  >
                    <option value="">All employees</option>
                    {employeesData?.items?.map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.firstName} {emp.lastName} ({emp.employeeNumber})
                      </option>
                    ))}
                  </select>
              )}

              <button
                onClick={() => navigate('/time-off/requests?new=true')}
                className="px-4 py-2 bg-accent hover:bg-accent/90 text-white text-sm font-semibold rounded-xl shadow-xs transition-colors flex items-center gap-2"
              >
                <Plus size={16} />
                <span>New Request</span>
              </button>
            </div>
          </div>

          {/* Loading / Error States */}
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 text-accent animate-spin" />
              <span className="ml-3 text-slate font-medium text-sm">Loading summary metrics...</span>
            </div>
          ) : error ? (
            <div className="p-6 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 flex items-center gap-3">
              <AlertCircle size={20} className="shrink-0" />
              <div>
                <p className="font-semibold text-sm">Failed to load dashboard metrics</p>
                <p className="text-xs opacity-90">{(error as any)?.message || 'An unexpected error occurred'}</p>
              </div>
            </div>
          ) : summary ? (
            <>
              {/* Stat Cards */}
              <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
                {[
                  { label: 'Pending requests', value: summary.pendingRequestCount, to: '/time-off/requests?status=PENDING' },
                  { label: 'Approved this year', value: summary.approvedRequestCountInCurrentYear, to: '/time-off/requests?status=APPROVED' },
                  { label: 'Pending allocations', value: summary.pendingAllocationCount, to: '/time-off/allocations?status=PENDING' },
                  { label: 'Usable allocations', value: summary.usableAllocationCount, to: '/time-off/allocations?status=APPROVED' },
                ].map(({ label, value, to }) => (
                  <Link key={to} to={to} className="rounded-xl border border-border bg-white p-3 hover:border-accent">
                    <span className="block text-xs font-medium text-slate">{label}</span>
                    <span className="text-xl font-semibold tabular-nums text-navy">{value}</span>
                  </Link>
                ))}
              </div>

              {/* Balances by Type Section */}
              <div className="rounded-xl border border-border bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                  <h2 className="text-base font-semibold text-navy">Balances by leave type</h2>
                  <button
                    onClick={() => navigate('/time-off/allocations')}
                    className="text-xs font-semibold text-accent hover:text-accent/80 transition-colors flex items-center gap-1"
                  >
                    Manage Allocations <ArrowRight size={13} />
                  </button>
                </div>

                {summary.balancesByType.length === 0 ? (
                  <div className="py-12 text-center text-slate">
                    <FileSpreadsheet className="w-10 h-10 mx-auto text-slate/40 mb-2" />
                    <p className="text-sm font-medium">No active time off balances found.</p>
                    <p className="text-xs text-slate/80 mt-1">
                      Create allocations for time off types to start tracking team balances.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-6">
                    {summary.balancesByType.map((bal) => {
                      const allocated = parseFloat(bal.allocatedUnits) || 0;
                      const consumed = parseFloat(bal.consumedUnits) || 0;
                      const percentUsed =
                        allocated > 0 ? Math.min(100, Math.round((consumed / allocated) * 100)) : 0;

                      return (
                        <div
                          key={bal.timeOffTypeId}
                          className="p-4 rounded-xl border border-border/70 bg-surface/20 hover:bg-surface/50 transition-colors flex flex-col justify-between"
                        >
                          <div>
                            <div className="flex items-center justify-between mb-2">
                              <span className="font-bold text-navy text-sm truncate mr-2">
                                {bal.timeOffTypeName}
                              </span>
                              <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-slate/10 text-slate uppercase tracking-wider">
                                {bal.unit === 'DAY' ? 'Days' : 'Hours'}
                              </span>
                            </div>

                            <div className="flex items-baseline gap-2 mt-2">
                              <span className="text-2xl font-bold font-mono text-navy">
                                {bal.remainingUnits}
                              </span>
                              <span className="text-xs text-slate font-medium">
                                remaining of {bal.allocatedUnits}
                              </span>
                            </div>
                          </div>

                          <div className="mt-4">
                            <div className="flex items-center justify-between text-[11px] text-slate mb-1">
                              <span>Consumed: {bal.consumedUnits}</span>
                              <span className="font-semibold">{percentUsed}%</span>
                            </div>
                            <div className="w-full bg-slate/10 rounded-full h-2 overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-500 ${
                                  percentUsed > 85
                                    ? 'bg-rose-500'
                                    : percentUsed > 50
                                    ? 'bg-amber-500'
                                    : 'bg-accent'
                                }`}
                                style={{ width: `${percentUsed}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <nav aria-label="Time off pages" className="flex flex-wrap gap-x-4 gap-y-2 text-sm font-medium text-accent">
                <Link to="/time-off/requests" className="hover:underline">All requests</Link>
                <Link to="/time-off/types" className="hover:underline">Leave types</Link>
              </nav>
            </>
          ) : null}
        </div>
      </div>
    </AppLayout>
  );
}
