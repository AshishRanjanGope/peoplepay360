import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import type { AttendanceDto, AttendanceStatus } from '@peoplepay360/shared';

const attendanceStatuses = {
  PRESENT: { label: 'Present', color: 'bg-emerald-50 text-emerald-700' },
  LATE: { label: 'Late', color: 'bg-amber-50 text-amber-700' },
  ABSENT: { label: 'Absent', color: 'bg-rose-50 text-rose-700' },
} satisfies Record<AttendanceStatus, { label: string; color: string }>;

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
});
const timeFormat = new Intl.DateTimeFormat([], { hour: 'numeric', minute: '2-digit' });

function formatDuration(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (!hours) return `${minutes}m`;
  return minutes ? `${hours}h ${minutes}m` : `${hours}h`;
}

interface AttendanceListTableProps {
  records: AttendanceDto[];
  showEmployee: boolean;
  isLoading: boolean;
  isError: boolean;
  errorMessage?: string;
  onRetry: () => void;
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (newPage: number) => void;
}

export default function AttendanceListTable({
  records,
  showEmployee,
  isLoading,
  isError,
  errorMessage,
  onRetry,
  page,
  pageSize,
  total,
  onPageChange,
}: AttendanceListTableProps) {
  const navigate = useNavigate();
  const totalPages = Math.ceil(total / pageSize);

  if (isLoading) {
    return (
      <p role="status" className="flex items-center justify-center gap-2 rounded-xl border border-border bg-white p-8 text-sm text-slate">
        <Loader2 className="size-4 animate-spin text-accent" aria-hidden="true" /> Loading attendance…
      </p>
    );
  }

  if (isError) {
    return (
      <div className="space-y-2 rounded-xl border border-border bg-white p-6 text-center text-sm text-slate">
        <p role="alert" className="inline-flex items-center gap-2 font-semibold text-navy">
          <AlertCircle size={16} className="text-rose-600" aria-hidden="true" /> Couldn’t load attendance
        </p>
        {errorMessage && <p>{errorMessage}</p>}
        <div><button onClick={onRetry} className="list-filter hover:bg-surface">Retry</button></div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-white">
      <div className="overflow-x-auto">
        <table className="data-table w-full text-left text-sm">
          <thead className="border-b border-border">
            <tr>
              {showEmployee && <th scope="col">Employee</th>}
              <th scope="col">Date</th>
              <th scope="col">Check-in / out</th>
              <th scope="col">Worked</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {records.map((record) => {
              const detailUrl = `/attendance/${record.id}`;
              const date = dateFormat.format(new Date(record.attendanceDate));
              const missingOut = record.flags.includes('MISSING_CHECK_OUT');
              const edited = record.flags.includes('MANUALLY_EDITED');
              const status = attendanceStatuses[record.status];

              return (
                <tr key={record.id} onClick={() => navigate(detailUrl)} className="cursor-pointer hover:bg-surface">
                  {showEmployee && (
                    <td>
                      <Link to={detailUrl} onClick={(event) => event.stopPropagation()} className="font-semibold text-navy hover:underline">
                        {record.employee.fullName}
                      </Link>
                      <div className="text-xs text-slate">{record.employee.employeeNumber}</div>
                    </td>
                  )}
                  <td className="text-xs sm:text-sm">
                    {showEmployee ? date : (
                      <Link to={detailUrl} onClick={(event) => event.stopPropagation()} className="font-semibold text-navy hover:underline">
                        {date}
                      </Link>
                    )}
                  </td>
                  <td className="whitespace-nowrap text-xs tabular-nums sm:text-sm">
                    {record.checkInAt && <time dateTime={record.checkInAt}>{timeFormat.format(new Date(record.checkInAt))}</time>}
                    {record.checkOutAt && (
                      <>
                        {record.checkInAt && <span className="text-slate"> – </span>}
                        <time dateTime={record.checkOutAt}>{timeFormat.format(new Date(record.checkOutAt))}</time>
                      </>
                    )}
                    {!record.checkInAt && !record.checkOutAt && <span className="text-slate">—</span>}
                    {missingOut && <div className="text-xs font-medium text-amber-700">Missing check-out</div>}
                  </td>
                  <td className="whitespace-nowrap tabular-nums">
                    {missingOut ? <span className="text-slate">—</span> : formatDuration(record.workedMinutes)}
                    {record.overtimeMinutes > 0 && (
                      <div className="text-xs text-slate">+{formatDuration(record.overtimeMinutes)} overtime</div>
                    )}
                  </td>
                  <td>
                    <span className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${status.color}`}>{status.label}</span>
                    {edited && <div className="mt-0.5 text-xs text-slate">Edited</div>}
                  </td>
                </tr>
              );
            })}

            {!records.length && (
              <tr><td colSpan={showEmployee ? 5 : 4} className="p-6 text-center text-slate">No attendance records found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <nav aria-label="Attendance pages" className="flex items-center justify-end gap-2 border-t border-border px-4 py-2 text-xs text-slate">
          <button type="button" aria-label="Previous page" onClick={() => onPageChange(page - 1)} disabled={page <= 1} className="rounded border border-border p-1 hover:bg-surface disabled:opacity-40">
            <ChevronLeft size={16} />
          </button>
          <span>Page {page} of {totalPages}</span>
          <button type="button" aria-label="Next page" onClick={() => onPageChange(page + 1)} disabled={page >= totalPages} className="rounded border border-border p-1 hover:bg-surface disabled:opacity-40">
            <ChevronRight size={16} />
          </button>
        </nav>
      )}
    </div>
  );
}
