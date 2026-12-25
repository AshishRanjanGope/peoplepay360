import { useState, useMemo, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Plus } from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import AttendanceToolbar from '../components/attendance/AttendanceToolbar';
import AttendanceListTable from '../components/attendance/AttendanceListTable';
import { useAuth } from '@/context/AuthContext';
import { useAttendanceList } from '@/features/attendance/attendance.queries';
import type { AttendanceStatus, AttendanceFlag } from '@peoplepay360/shared';

export default function AttendancePage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();

  // URL state
  const employeeIdParam = searchParams.get('employeeId') || '';
  const searchParam = searchParams.get('search') || '';
  const statusParam = (searchParams.get('status') as AttendanceStatus) || '';
  const flagParam = (searchParams.get('flag') as AttendanceFlag) || '';
  const pageParam = parseInt(searchParams.get('page') || '1', 10);

  // Local state for search bar
  const [searchQuery, setSearchQuery] = useState(searchParam);

  // Debounce search update to URL
  useEffect(() => {
    if (searchQuery.trim() === searchParam) return;
    const handler = setTimeout(() => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        if (searchQuery.trim()) {
          next.set('search', searchQuery.trim());
        } else {
          next.delete('search');
        }
        next.set('page', '1');
        return next;
      });
    }, 300);

    return () => clearTimeout(handler);
  }, [searchQuery, searchParam, setSearchParams]);

  // Keep local search input in sync if URL changes externally
  useEffect(() => {
    setSearchQuery(searchParam);
  }, [searchParam]);

  const queryPayload = useMemo(() => {
    return {
      employeeId: employeeIdParam || undefined,
      search: searchParam || undefined,
      status: statusParam || undefined,
      flag: flagParam || undefined,
      page: pageParam,
      pageSize: 20,
    };
  }, [employeeIdParam, searchParam, statusParam, flagParam, pageParam]);

  const { data, isLoading, isError, error, refetch } = useAttendanceList(queryPayload);

  const canCreate =
    user?.role === 'ADMIN' ||
    user?.role === 'HR_MANAGER' ||
    user?.role === 'HR_PAYROLL_USER' ||
    user?.role === 'HR_PAYROLL_MANAGER';

  const handleStatusChange = (val: AttendanceStatus | '') => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (val) {
        next.set('status', val);
      } else {
        next.delete('status');
      }
      next.set('page', '1');
      return next;
    });
  };

  const handleFlagChange = (val: AttendanceFlag | '') => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (val) {
        next.set('flag', val);
      } else {
        next.delete('flag');
      }
      next.set('page', '1');
      return next;
    });
  };

  const handlePageChange = (newPage: number) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('page', String(newPage));
      return next;
    });
  };

  const clearEmployeeFilter = () => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete('employeeId');
      next.set('page', '1');
      return next;
    });
  };

  return (
    <AppLayout>
      <div className="workspace-page">
        <header className="workspace-heading">
          <h1 className="workspace-title">Attendance</h1>
          {canCreate && (
            <button
              onClick={() => navigate('/attendance/new')}
              className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent/90"
            >
              <Plus size={16} aria-hidden="true" /> New Attendance
            </button>
          )}
        </header>

        <AttendanceToolbar
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          statusFilter={statusParam}
          setStatusFilter={handleStatusChange}
          flagFilter={flagParam}
          setFlagFilter={handleFlagChange}
          onClearEmployee={employeeIdParam ? clearEmployeeFilter : undefined}
        />

        <AttendanceListTable
          records={data?.items ?? []}
          showEmployee={canCreate}
          isLoading={isLoading}
          isError={isError}
          errorMessage={error?.message}
          onRetry={() => refetch()}
          page={data?.page ?? pageParam}
          pageSize={data?.pageSize ?? 20}
          total={data?.total ?? 0}
          onPageChange={handlePageChange}
        />
      </div>
    </AppLayout>
  );
}
