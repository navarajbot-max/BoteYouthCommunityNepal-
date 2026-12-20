/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { ShieldCheck, Search } from 'lucide-react';
import { UserRoleType } from '../../types';
import { useCommunityData } from '../../context/CommunityDataContext';
import { communityRepository } from '../../services/communityRepository';
import { useLanguage } from '../../context/LanguageContext';

interface AdminUserRolesManagerProps {
  onNotify: (msg: string) => void;
}

const ROLE_OPTIONS: Array<{ value: UserRoleType; label: string }> = [
  { value: 'admin', label: 'Admin' },
  { value: 'editor', label: 'Editor' },
  { value: 'volunteer', label: 'Volunteer' },
  { value: 'member', label: 'Member' }
];

export default function AdminUserRolesManager({ onNotify }: AdminUserRolesManagerProps) {
  const { registeredMembers } = useCommunityData();
  const { isNepali } = useLanguage();
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | UserRoleType>('all');
  const [assignments, setAssignments] = useState(() => communityRepository.getRoleAssignments());

  const roleMap = useMemo(
    () => new Map(assignments.map((a) => [a.memberId, a.role])),
    [assignments]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return registeredMembers.filter((m) => {
      const role = roleMap.get(m.id) || 'member';
      if (roleFilter !== 'all' && role !== roleFilter) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        (m.email || '').toLowerCase().includes(q) ||
        (m.membershipId || m.id).toLowerCase().includes(q)
      );
    });
  }, [registeredMembers, roleMap, query, roleFilter]);

  const handleRoleChange = (memberId: string, role: UserRoleType, name: string) => {
    const next = communityRepository.setMemberRole(memberId, role);
    setAssignments(next);
    onNotify(`Updated role for ${name} → ${role.toUpperCase()}.`);
  };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 space-y-4">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="font-display font-bold text-lg text-[#003893] dark:text-sky-300 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#DC143C]" />
            <span>{isNepali ? 'प्रयोगकर्ता तथा भूमिका व्यवस्थापन (RBAC)' : 'User & Role Management'}</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Assign Admin, Editor, Volunteer, or Member roles across registered community accounts.
          </p>
        </div>
        <span className="text-xs text-slate-500 tabular-nums">{filtered.length} users</span>
      </div>

      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, email, or Member ID..."
            className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value as 'all' | UserRoleType)}
          className="h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
        >
          <option value="all">All Roles</option>
          {ROLE_OPTIONS.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </select>
      </div>

      <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[420px] overflow-y-auto">
        {filtered.map((m) => {
          const currentRole = roleMap.get(m.id) || 'member';
          return (
            <div key={m.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div className="min-w-0">
                <p className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                  {m.name}
                </p>
                <p className="text-slate-500 dark:text-slate-400 truncate font-mono text-[11px]">
                  {m.membershipId || m.id} · {m.phone || m.email || 'No contact'}
                </p>
              </div>
              <select
                value={currentRole}
                onChange={(e) => handleRoleChange(m.id, e.target.value as UserRoleType, m.name)}
                aria-label={`Assign role for ${m.name}`}
                className="h-8 px-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-xs font-semibold text-[#003893] dark:text-sky-300 shrink-0"
              >
                {ROLE_OPTIONS.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <p className="py-6 text-center text-xs text-slate-500">No members matched this filter.</p>
        )}
      </div>
    </div>
  );
}
