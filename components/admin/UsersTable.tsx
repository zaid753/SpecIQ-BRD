'use client';

import { useState } from 'react';
import { User } from '@/lib/types';
import { Eye, Shield, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import { formatRelativeTime } from '@/lib/utils';
import { useRouter } from 'next/navigation';

interface UsersTableProps {
  title?: string;
  users: User[];
  onRoleToggle: (uid: string, newRole: string) => void;
  onDelete: (uid: string) => void;
}

export default function UsersTable({ title, users, onRoleToggle, onDelete }: UsersTableProps) {
  const [page, setPage] = useState(0);
  const router = useRouter();
  const limit = 10;
  const totalPages = Math.ceil(users.length / limit);
  const paginatedUsers = users.slice(page * limit, (page + 1) * limit);

  return (
    <div className="bg-white/60 dark:bg-black/40 backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.1)] overflow-hidden">
      {title && (
        <div className="p-5 border-b border-white/20 dark:border-white/10 bg-white/40 dark:bg-black/20">
          <h3 className="font-semibold text-lg text-gray-900 dark:text-white">{title}</h3>
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-white/40 dark:bg-black/20 text-gray-600 dark:text-gray-300 border-b border-white/20 dark:border-white/10">
            <tr>
              <th className="px-6 py-3 font-medium">User</th>
              <th className="px-6 py-3 font-medium">Joined</th>
              <th className="px-6 py-3 font-medium">BRDs</th>
              <th className="px-6 py-3 font-medium">Last Active</th>
              <th className="px-6 py-3 font-medium">Role</th>
              <th className="px-6 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/20 dark:divide-white/10">
            {paginatedUsers.map(user => (
              <tr key={user.uid} className="hover:bg-white/40 dark:hover:bg-white/5 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold overflow-hidden">
                      {user.photoURL ? <img src={user.photoURL} alt="avatar" /> : user.displayName?.charAt(0) || user.email.charAt(0)}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">{user.displayName || 'No Name'}</p>
                      <p className="text-gray-500 text-xs">{user.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-gray-500">{new Date(user.createdAt).toLocaleDateString()}</td>
                <td className="px-6 py-4 font-medium">{user.brdCount || 0}</td>
                <td className="px-6 py-4 text-gray-500">{formatRelativeTime(user.lastActive || user.createdAt)}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${user.role === 'admin' ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300' : 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300'}`}>
                    {user.role}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button title="View BRDs" className="p-1.5 text-gray-400 hover:text-primary transition-colors rounded-md hover:bg-primary/10">
                      <Eye className="w-4 h-4" />
                    </button>
                    <button 
                      title="Toggle Role" 
                      onClick={() => onRoleToggle(user.uid, user.role === 'admin' ? 'user' : 'admin')}
                      className="p-1.5 text-gray-400 hover:text-amber-600 transition-colors rounded-md hover:bg-amber-50 dark:hover:bg-amber-900/20"
                    >
                      <Shield className="w-4 h-4" />
                    </button>
                    <button 
                      title="Delete User"
                      onClick={() => {
                        if (window.confirm(`Delete user ${user.email}? This action cannot be undone.`)) {
                          onDelete(user.uid);
                        }
                      }}
                      className="p-1.5 text-gray-400 hover:text-red-600 transition-colors rounded-md hover:bg-red-50 dark:hover:bg-red-900/20"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {totalPages > 1 && (
        <div className="p-4 border-t border-white/20 dark:border-white/10 flex items-center justify-between bg-white/40 dark:bg-black/20">
          <span className="text-sm text-gray-600 dark:text-gray-400">
            Showing {page * limit + 1} to {Math.min((page + 1) * limit, users.length)} of {users.length} users
          </span>
          <div className="flex gap-2">
            <button 
              onClick={() => setPage(p => Math.max(0, p - 1))}
              disabled={page === 0}
              className="p-1.5 border border-white/20 dark:border-white/10 rounded-lg bg-white/60 dark:bg-black/40 hover:bg-white/80 dark:hover:bg-white/10 text-gray-700 dark:text-gray-300 disabled:opacity-50 transition-all shadow-sm"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button 
              onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
              disabled={page === totalPages - 1}
              className="p-1.5 border border-white/20 dark:border-white/10 rounded-lg bg-white/60 dark:bg-black/40 hover:bg-white/80 dark:hover:bg-white/10 text-gray-700 dark:text-gray-300 disabled:opacity-50 transition-all shadow-sm"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
