import { Search, LayoutGrid, List } from 'lucide-react';
import { useDepartments } from '../../features/departments/departments.queries';
import { EmployeeTypeValues, RecordStatusValues } from '@peoplepay360/shared';

interface EmployeesToolbarProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  view: 'kanban' | 'list';
  setView: (view: 'kanban' | 'list') => void;
  statusFilter?: string;
  setStatusFilter: (status?: string) => void;
  departmentFilter?: string;
  setDepartmentFilter: (id?: string) => void;
  typeFilter?: string;
  setTypeFilter: (type?: string) => void;
}

export default function EmployeesToolbar({
  searchQuery,
  setSearchQuery,
  view,
  setView,
  statusFilter,
  setStatusFilter,
  departmentFilter,
  setDepartmentFilter,
  typeFilter,
  setTypeFilter,
}: EmployeesToolbarProps) {
  const { data: departments = [] } = useDepartments();

  return (
    <div className="list-toolbar">
      <div className="relative min-w-40 flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
        <input type="search" aria-label="Search employees" placeholder="Search employees" value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)} className="list-filter w-full pl-9" />
      </div>
      <select aria-label="Filter by department" value={departmentFilter ?? ''}
        onChange={(event) => setDepartmentFilter(event.target.value || undefined)} className="list-filter">
        <option value="">All departments</option>
        {departments.map((department) => <option key={department.id} value={department.id}>{department.name}</option>)}
      </select>
      <select aria-label="Filter by employment type" value={typeFilter ?? ''}
        onChange={(event) => setTypeFilter(event.target.value || undefined)} className="list-filter">
        <option value="">All types</option>
        {EmployeeTypeValues.map((type) => <option key={type} value={type}>{type.replace('_', ' ')}</option>)}
      </select>
      <select aria-label="Filter by employee status" value={statusFilter ?? ''}
        onChange={(event) => setStatusFilter(event.target.value || undefined)} className="list-filter">
        <option value="">All statuses</option>
        {RecordStatusValues.map((status) => <option key={status} value={status}>{status}</option>)}
      </select>
      <div role="group" aria-label="Employee view" className="flex gap-0.5 rounded-lg bg-surface p-0.5">
        {([{ id: 'kanban', label: 'Grid view', Icon: LayoutGrid }, { id: 'list', label: 'List view', Icon: List }] as const).map(({ id, label, Icon }) => (
          <button key={id} type="button" onClick={() => setView(id)} aria-label={label} aria-pressed={view === id}
            className="rounded-md p-2 text-slate hover:text-navy aria-pressed:bg-white aria-pressed:text-navy aria-pressed:shadow-sm">
            <Icon size={16} aria-hidden="true" />
          </button>
        ))}
      </div>
    </div>
  );
}
