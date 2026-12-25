import { Search, X } from 'lucide-react';
import type { AttendanceStatus, AttendanceFlag } from '@peoplepay360/shared';

interface AttendanceToolbarProps {
  searchQuery: string;
  setSearchQuery: (value: string) => void;
  statusFilter: AttendanceStatus | '';
  setStatusFilter: (value: AttendanceStatus | '') => void;
  flagFilter: AttendanceFlag | '';
  setFlagFilter: (value: AttendanceFlag | '') => void;
  onClearEmployee?: () => void;
}

export default function AttendanceToolbar({
  searchQuery,
  setSearchQuery,
  statusFilter,
  setStatusFilter,
  flagFilter,
  setFlagFilter,
  onClearEmployee,
}: AttendanceToolbarProps) {
  return (
    <div className="list-toolbar">
      <div className="relative min-w-48 flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
        <input
          type="search"
          aria-label="Search attendance by employee name or ID"
          placeholder="Search attendance"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          className="list-filter w-full pl-9"
        />
      </div>
      <select
        aria-label="Filter attendance by status"
        value={statusFilter}
        onChange={(event) => setStatusFilter(event.target.value as AttendanceStatus | '')}
        className="list-filter"
      >
        <option value="">All statuses</option>
        <option value="PRESENT">Present</option>
        <option value="LATE">Late</option>
        <option value="ABSENT">Absent</option>
      </select>
      <select
        aria-label="Filter attendance by flag"
        value={flagFilter}
        onChange={(event) => setFlagFilter(event.target.value as AttendanceFlag | '')}
        className="list-filter"
      >
        <option value="">All flags</option>
        <option value="OVERTIME">Overtime</option>
        <option value="MISSING_CHECK_OUT">Missing check-out</option>
        <option value="MANUALLY_EDITED">Edited</option>
      </select>
      {onClearEmployee && (
        <button type="button" onClick={onClearEmployee} className="list-filter inline-flex items-center gap-1 hover:bg-surface">
          <X size={14} aria-hidden="true" /> Clear employee filter
        </button>
      )}
    </div>
  );
}
