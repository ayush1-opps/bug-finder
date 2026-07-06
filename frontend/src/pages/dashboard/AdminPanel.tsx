import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { usersAPI } from '@/services/api';
import toast from 'react-hot-toast';
import { ShieldCheckIcon, UserIcon, TrashIcon, CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/outline';
import LoadingScreen from '@/components/ui/LoadingScreen';

export default function AdminPanel() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['users', page, search],
    queryFn: () => usersAPI.getAll({ page, limit: 10, search }),
  });

  const roleMutation = useMutation({
    mutationFn: ({ id, role }: { id: string; role: string }) => usersAPI.updateRole(id, role),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('User role updated');
    },
    onError: () => toast.error('Failed to update user role'),
  });

  const activeMutation = useMutation({
    mutationFn: (id: string) => usersAPI.toggleActive(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('User status updated');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => usersAPI.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('User deleted');
    },
  });

  if (isLoading && page === 1) return <LoadingScreen />;

  const users = data?.data?.data || [];
  const pagination = data?.data?.pagination || { totalPages: 1, hasNext: false, hasPrev: false };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 border-b border-surface-200 dark:border-surface-700 pb-4">
        <ShieldCheckIcon className="w-8 h-8 text-primary-500" />
        <div>
          <h1 className="text-2xl font-bold">Admin Panel</h1>
          <p className="text-surface-500 text-sm mt-1">Manage users, roles, and system settings</p>
        </div>
      </div>

      <div className="card p-4 flex flex-col md:flex-row gap-4 justify-between items-center">
        <input
          type="text"
          placeholder="Search users by name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input-base md:w-96"
        />
        <div className="text-sm text-surface-500">Total Users: {pagination.total || 0}</div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-50 dark:bg-surface-800/50 border-b border-surface-200 dark:border-surface-700 text-sm font-medium text-surface-500">
                <th className="p-4">User</th>
                <th className="p-4">Role</th>
                <th className="p-4">Status</th>
                <th className="p-4">Last Login</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-200 dark:divide-surface-700">
              {users.map((user: any) => (
                <tr key={user._id} className="hover:bg-surface-50 dark:hover:bg-surface-800/50 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-bold flex-shrink-0">
                        {user.firstName[0]}{user.lastName[0]}
                      </div>
                      <div>
                        <div className="font-medium">{user.firstName} {user.lastName}</div>
                        <div className="text-xs text-surface-500">{user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <select 
                      value={user.role}
                      onChange={(e) => roleMutation.mutate({ id: user._id, role: e.target.value })}
                      disabled={roleMutation.isPending}
                      className="input-base py-1.5 text-sm w-32 capitalize"
                    >
                      <option value="developer">Developer</option>
                      <option value="tester">Tester</option>
                      <option value="manager">Manager</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td className="p-4">
                    <button 
                      onClick={() => activeMutation.mutate(user._id)}
                      disabled={activeMutation.isPending}
                      className={`flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border transition-colors ${user.isActive ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800' : 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800'}`}
                    >
                      {user.isActive ? <><CheckCircleIcon className="w-4 h-4" /> Active</> : <><XCircleIcon className="w-4 h-4" /> Inactive</>}
                    </button>
                  </td>
                  <td className="p-4 text-sm text-surface-500">
                    {user.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : 'Never'}
                  </td>
                  <td className="p-4 text-right">
                    <button 
                      onClick={() => { if(confirm('Are you sure you want to delete this user?')) deleteMutation.mutate(user._id) }}
                      className="p-2 text-surface-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-lg transition-colors"
                      title="Delete User"
                    >
                      <TrashIcon className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {pagination.totalPages > 1 && (
          <div className="p-4 border-t border-surface-200 dark:border-surface-700 flex items-center justify-between">
            <span className="text-sm text-surface-500">Page {page} of {pagination.totalPages}</span>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => p - 1)} disabled={!pagination.hasPrev} className="btn-secondary px-3 py-1.5 text-sm">Previous</button>
              <button onClick={() => setPage(p => p + 1)} disabled={!pagination.hasNext} className="btn-secondary px-3 py-1.5 text-sm">Next</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
