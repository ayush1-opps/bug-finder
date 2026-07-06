import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { projectsAPI } from '@/services/api';
import { Link } from 'react-router-dom';
import { PlusIcon, MagnifyingGlassIcon, ChartBarIcon, BugAntIcon, UsersIcon, FolderIcon } from '@heroicons/react/24/outline';
import LoadingScreen from '@/components/ui/LoadingScreen';

export default function ProjectDashboard() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['projects', search, status],
    queryFn: () => projectsAPI.getAll({ search, status }),
  });

  if (isLoading) return <LoadingScreen />;

  const projects = data?.data?.data || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Projects</h1>
          <p className="text-surface-500 text-sm mt-1">Manage your team's projects and monitor their health</p>
        </div>
        <Link to="/projects/new" className="btn-primary">
          <PlusIcon className="w-4 h-4" /> New Project
        </Link>
      </div>

      <div className="card p-4 flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-400" />
          <input
            type="text"
            placeholder="Search projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-base pl-10"
          />
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="input-base w-full md:w-48">
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="completed">Completed</option>
          <option value="on-hold">On Hold</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map((project: any) => (
          <Link key={project._id} to={`/projects/${project._id}`} className="card hover:border-primary-300 dark:hover:border-primary-700 transition-all group flex flex-col">
            <div className="p-5 flex-1">
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-bold text-lg group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors truncate pr-2">{project.name}</h3>
                <span className={`badge shrink-0 ${project.status === 'active' ? 'badge-success' : project.status === 'completed' ? 'badge-primary' : 'badge-warning'}`}>
                  {project.status}
                </span>
              </div>
              
              <p className="text-sm text-surface-500 dark:text-surface-400 line-clamp-2 mb-4">{project.description}</p>
              
              <div className="flex items-center gap-2 flex-wrap mb-4">
                {project.tags?.slice(0, 3).map((tag: string) => (
                  <span key={tag} className="text-xs px-2 py-1 rounded bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-300">{tag}</span>
                ))}
                {project.tags?.length > 3 && <span className="text-xs text-surface-400">+{project.tags.length - 3}</span>}
              </div>
            </div>

            <div className="px-5 py-4 bg-surface-50 dark:bg-surface-800/50 border-t border-surface-200 dark:border-surface-700 grid grid-cols-3 gap-4 rounded-b-2xl">
              <div className="flex flex-col items-center">
                <span className="text-xs text-surface-500 flex items-center gap-1"><BugAntIcon className="w-3.5 h-3.5" /> Bugs</span>
                <span className="font-semibold mt-1">{project.totalBugs || 0}</span>
              </div>
              <div className="flex flex-col items-center border-x border-surface-200 dark:border-surface-700">
                <span className="text-xs text-surface-500 flex items-center gap-1"><ChartBarIcon className="w-3.5 h-3.5" /> Progress</span>
                <span className="font-semibold mt-1">{project.progress || 0}%</span>
              </div>
              <div className="flex flex-col items-center">
                <span className="text-xs text-surface-500 flex items-center gap-1"><UsersIcon className="w-3.5 h-3.5" /> Team</span>
                <span className="font-semibold mt-1">{project.team?.length || 0}</span>
              </div>
            </div>
          </Link>
        ))}
        {projects.length === 0 && (
          <div className="col-span-full card p-12 text-center text-surface-500">
            <FolderIcon className="w-12 h-12 mx-auto text-surface-300 mb-3" />
            <p className="text-lg font-medium text-surface-900 dark:text-white mb-1">No projects found</p>
            <p>Try adjusting your search or create a new project.</p>
          </div>
        )}
      </div>
    </div>
  );
}
