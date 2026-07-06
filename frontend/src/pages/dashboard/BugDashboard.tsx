import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { bugsAPI } from '@/services/api';
import { Link } from 'react-router-dom';
import { PlusIcon, FunnelIcon, ArrowDownTrayIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import LoadingScreen from '@/components/ui/LoadingScreen';

export default function BugDashboard() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [search, setSearch] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['bugs', page, status, priority, search],
    queryFn: () => bugsAPI.getAll({ page, limit: 10, status, priority, search }),
  });

  const handleExport = async () => {
    try {
      const res = await bugsAPI.export({ status, priority, search });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `bugs-export-${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Export failed', error);
    }
  };

  if (isLoading && page === 1) return <LoadingScreen />;

  const bugs = data?.data?.data || [];
  const pagination = data?.data?.pagination || { totalPages: 1, hasNext: false, hasPrev: false };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Bugs</h1>
          <p className="text-surface-500 text-sm mt-1">Manage and track issues across all projects</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleExport} className="btn-secondary">
            <ArrowDownTrayIcon className="w-4 h-4" /> Export
          </button>
          <Link to="/bugs/new" className="btn-primary">
            <PlusIcon className="w-4 h-4" /> Report Bug
          </Link>
        </div>
      </div>

      <div className="card p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-400" />
            <input
              type="text"
              placeholder="Search bugs..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-base pl-10"
            />
          </div>
          <div className="flex gap-2">
            <select value={status} onChange={(e) => setStatus(e.target.value)} className="input-base w-32">
              <option value="">All Status</option>
              <option value="open">Open</option>
              <option value="in-progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>
            <select value={priority} onChange={(e) => setPriority(e.target.value)} className="input-base w-32">
              <option value="">All Priority</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
            <button className="btn-secondary p-2.5" title="More filters"><FunnelIcon className="w-5 h-5" /></button>
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-50 dark:bg-surface-800/50 border-b border-surface-200 dark:border-surface-700 text-sm font-medium text-surface-500">
                <th className="p-4">ID / Title</th>
                <th className="p-4">Project</th>
                <th className="p-4">Status</th>
                <th className="p-4">Priority</th>
                <th className="p-4">Assignee</th>
                <th className="p-4 text-right">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-200 dark:divide-surface-700">
              {bugs.map((bug: any) => (
                <tr key={bug._id} className="hover:bg-surface-50 dark:hover:bg-surface-800/50 transition-colors group">
                  <td className="p-4">
                    <Link to={`/bugs/${bug._id}`} className="block">
                      <div className="font-medium text-surface-900 dark:text-white group-hover:text-primary-500 transition-colors">{bug.title}</div>
                      <div className="text-xs text-surface-500 mt-0.5">#{bug._id.substring(18)}</div>
                    </Link>
                  </td>
                  <td className="p-4 text-sm">{bug.project?.name || 'N/A'}</td>
                  <td className="p-4">
                    <span className={`badge ${bug.status === 'open' ? 'badge-danger' : bug.status === 'in-progress' ? 'badge-warning' : bug.status === 'resolved' ? 'badge-success' : 'badge-info'}`}>
                      {bug.status}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`badge ${bug.priority === 'critical' ? 'badge-danger' : bug.priority === 'high' ? 'badge-warning' : 'badge-info'}`}>
                      {bug.priority}
                    </span>
                  </td>
                  <td className="p-4 text-sm">
                    {bug.assignee ? (
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-xs font-bold">
                          {bug.assignee.firstName[0]}
                        </div>
                        {bug.assignee.firstName}
                      </div>
                    ) : (
                      <span className="text-surface-400 italic">Unassigned</span>
                    )}
                  </td>
                  <td className="p-4 text-sm text-right text-surface-500">
                    {new Date(bug.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
              {bugs.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-surface-500">
                    No bugs found matching your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination */}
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
