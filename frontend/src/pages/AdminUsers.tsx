import React, { useState } from 'react';
import { Plus, Search, ChevronDown, Check } from 'lucide-react';

interface UserData {
  id: string;
  userName: string;
  employeeName: string;
  email: string;
  roles: string[];
  status: 'Active' | 'Inactive';
}

const DUMMY_USERS: UserData[] = [
  { id: '1', userName: 'Alice Smith', employeeName: 'Alice Smith', email: 'alice@company.com', roles: ['Admin'], status: 'Active' },
  { id: '2', userName: 'Bob Johnson', employeeName: 'Bob Johnson', email: 'bob@company.com', roles: ['Hr Payroll Admin'], status: 'Active' },
  { id: '3', userName: 'Charlie Davis', employeeName: 'Charlie Davis', email: 'charlie@company.com', roles: ['Hr Manager'], status: 'Inactive' },
  { id: '4', userName: 'Diana Prince', employeeName: 'Diana Prince', email: 'diana@company.com', roles: ['Employee'], status: 'Active' },
];

const ROLES = [
  'Employee',
  'Hr Manager',
  'Hr Payroll User',
  'Hr Payroll Admin',
  'Admin'
];

export default function AdminUsers() {
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  const selectedUser = DUMMY_USERS.find(u => u.id === selectedUserId) || null;
  const isEditing = !!selectedUser;

  // Form state
  const [formEmployee, setFormEmployee] = useState(selectedUser?.employeeName || '');
  const [formEmail, setFormEmail] = useState(selectedUser?.email || '');
  const [formRoles, setFormRoles] = useState<string[]>(selectedUser?.roles || ['Employee']);
  const [formStatus, setFormStatus] = useState<'Active'|'Inactive'>(selectedUser?.status || 'Active');

  // Update form when selection changes
  React.useEffect(() => {
    if (selectedUser) {
      setFormEmployee(selectedUser.employeeName);
      setFormEmail(selectedUser.email);
      setFormRoles(selectedUser.roles);
      setFormStatus(selectedUser.status);
    } else {
      setFormEmployee('');
      setFormEmail('');
      setFormRoles(['Employee']);
      setFormStatus('Active');
    }
  }, [selectedUser]);

  const handleNewUser = () => {
    setSelectedUserId(null);
  };

  const filteredUsers = DUMMY_USERS.filter(u => 
    u.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.employeeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="workspace-page mx-auto max-w-7xl">
      <header className="workspace-heading">
        <h1 className="workspace-title">User Management</h1>
        <button onClick={handleNewUser} className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent/90">
          <Plus size={16} aria-hidden="true" /> New User
        </button>
      </header>

      <div className="space-y-4">
        {/* 3. Toolbar */}
        <div className="list-toolbar">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-mutedText" size={18} />
            <input 
              type="search"
              aria-label="Search users"
              placeholder="Search users"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="list-filter w-full pl-10"
            />
          </div>
        </div>

        {/* 1. Main content - two-column split */}
        <div className="flex flex-col gap-4 lg:flex-row">
          {/* Left Column: User Table */}
          <div className="min-w-0 flex-1">
            <div className="overflow-x-auto rounded-xl border border-border bg-white">
              <table className="data-table w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border bg-surface text-xs uppercase tracking-wider text-mutedText font-semibold">
                    <th className="px-6 py-4 font-semibold">User</th>
                    <th className="px-6 py-4 font-semibold">Employee</th>
                    <th className="px-6 py-4 font-semibold">Role</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="text-sm text-navy divide-y divide-border">
                  {filteredUsers.map((user) => {
                    const isSelected = selectedUserId === user.id;
                    return (
                      <tr 
                        key={user.id}
                        onClick={() => setSelectedUserId(user.id)}
                        className={isSelected ? 'bg-accentSoft' : 'hover:bg-surface'}
                      >
                        <td className="px-6 py-4 relative">
                          {isSelected && (
                            <div className="absolute left-0 top-0 bottom-0 w-1 bg-brandAccent" />
                          )}
                          <button type="button" className="font-medium hover:underline" onClick={() => setSelectedUserId(user.id)}>{user.userName}</button>
                          <div className="text-xs text-slate">{user.email}</div>
                        </td>
                        <td className="px-6 py-4">{user.employeeName}</td>
                        <td className="px-6 py-4">{user.roles.join(', ')}</td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                            user.status === 'Active' 
                              ? 'border-success text-success bg-success/10' 
                              : 'border-mutedText text-mutedText bg-surface'
                          }`}>
                            {user.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

          </div>

          {/* Right Column: Create / Edit User Form */}
          <div className="shrink-0 lg:w-80">
            <div className="rounded-xl border border-border bg-white p-4">
              <h2 className="mb-4 text-lg font-semibold text-navy">
                {selectedUser ? `Edit ${selectedUser.userName}` : 'New User'}
              </h2>

              <div className="space-y-4">
                {/* Employee Field */}
                <div>
                  <label className="block text-sm font-medium text-navy mb-2">
                    Employee <span className="text-error">*</span>
                  </label>
                  <div className="relative">
                    <select 
                      className="w-full appearance-none bg-white border border-border rounded-xl px-4 py-2.5 text-sm text-navy focus:outline-none focus:ring-2 focus:ring-brandAccent/20 focus:border-brandAccent transition-all"
                      value={formEmployee}
                      onChange={(e) => setFormEmployee(e.target.value)}
                    >
                      <option value="" disabled>Select employee</option>
                      <option value="Alice Smith">Alice Smith</option>
                      <option value="Bob Johnson">Bob Johnson</option>
                      <option value="Charlie Davis">Charlie Davis</option>
                      <option value="Diana Prince">Diana Prince</option>
                    </select>
                    <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-mutedText pointer-events-none" />
                  </div>
                </div>

                {/* Work Email Field */}
                <div>
                  <label className="block text-sm font-medium text-navy mb-2">
                    Work Email <span className="text-error">*</span>
                  </label>
                  <input 
                    type="email" 
                    placeholder="employee@company.com"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    className="w-full bg-white border border-border rounded-xl px-4 py-2.5 text-sm text-navy placeholder:text-mutedText focus:outline-none focus:ring-2 focus:ring-brandAccent/20 focus:border-brandAccent transition-all"
                  />
                </div>

                {/* Roles Field */}
                <div>
                  <label className="block text-sm font-medium text-navy mb-3">
                    Roles <span className="text-error">*</span>
                  </label>
                  <div className="space-y-3">
                    {ROLES.map((role) => {
                      const isSelected = formRoles.includes(role);
                      return (
                        <label 
                          key={role} 
                          className="flex items-center gap-3 cursor-pointer group"
                          onClick={(e) => {
                            e.preventDefault();
                            setFormRoles(prev => 
                              prev.includes(role) 
                                ? prev.filter(r => r !== role)
                                : [...prev, role]
                            );
                          }}
                        >
                          <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                            isSelected 
                              ? 'border-brandAccent bg-brandAccent' 
                              : 'border-border bg-white group-hover:border-brandAccent/50'
                          }`}>
                            {isSelected && <Check size={14} className="text-white" />}
                          </div>
                          <span className="text-sm text-navy">{role}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Account Status Field */}
                <div>
                  <label className="block text-sm font-medium text-navy mb-3">
                    Account Status
                  </label>
                  <button 
                    onClick={() => setFormStatus(prev => prev === 'Active' ? 'Inactive' : 'Active')}
                    className={`inline-flex items-center px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                      formStatus === 'Active'
                        ? 'border-success text-success bg-success/10 hover:bg-success/20'
                        : 'border-mutedText text-mutedText bg-surface hover:bg-border'
                    }`}
                  >
                    {formStatus}
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <button 
                className="w-full mt-8 bg-brandAccent hover:bg-brandAccent/90 text-white font-bold py-3 px-4 rounded-xl transition-all duration-300 hover:shadow-lg hover:-translate-y-1 active:translate-y-0"
              >
                {isEditing ? 'Save Access' : 'Create User'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
