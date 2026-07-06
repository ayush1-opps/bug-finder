import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { projectsAPI, analyticsAPI } from '@/services/api';
import { ArrowLeftIcon, GlobeAltIcon, UsersIcon, CheckCircleIcon, PlayCircleIcon, BugAntIcon, CogIcon, TrashIcon } from '@heroicons/react/24/outline';
import LoadingScreen from '@/components/ui/LoadingScreen';
import { useAuthStore } from '@/stores';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend);

export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const { data: projectData, isLoading: projectLoading } = useQuery({
    queryKey: ['project', id],
    queryFn: () => projectsAPI.getById(id!),
    enabled: !!id,
  });

  const { data: analyticsData } = useQuery({
    queryKey: ['projectAnalytics', id],
    queryFn: () => analyticsAPI.getProjectAnalytics(id!),
    enabled: !!id,
  });

  if (projectLoading) return <LoadingScreen />;

  const project = projectData?.data?.project;
  if (!project) return <div className="p-8 text-center">Project not found</div>;

  const analytics = analyticsData?.data || { bugsByStatus: {}, bugTrend: [] };

  const trendData = {
    labels: analytics.bugTrend.map((t: any) => t._id).reverse(),
    datasets: [{
      label: 'Bugs Reported',
      data: analytics.bugTrend.map((t: any) => t.count).reverse(),
      borderColor: '#6366f1',
      tension: 0.4,
    }],
  };

  const isOwnerOrAdmin = user?.role === 'admin' || user?._id === project.owner?._id;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link to="/projects" className="inline-flex items-center gap-2 text-sm text-surface-500 hover:text-surface-900 dark:hover:text-white mb-2">
            <ArrowLeftIcon className="w-4 h-4" /> Back to projects
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold">{project.name}</h1>
            <span className={`badge ${project.status === 'active' ? 'badge-success' : 'badge-warning'}`}>{project.status}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link to={`/bugs/new?project=${project._id}`} className="btn-primary text-sm px-3 py-1.5"><BugAntIcon className="w-4 h-4" /> Report Bug</Link>
          {isOwnerOrAdmin && (
            <>
              <button className="btn-secondary text-sm px-3 py-1.5"><CogIcon className="w-4 h-4" /> Settings</button>
              <button className="btn-danger text-sm px-3 py-1.5" onClick={async () => {
                if (confirm('Delete this project?')) {
                  await projectsAPI.delete(project._id);
                  navigate('/projects');
                }
              }}><TrashIcon className="w-4 h-4" /></button>
            </>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <div className="card p-6">
            <h3 className="font-semibold mb-2">Description</h3>
            <p className="text-surface-600 dark:text-surface-300">{project.description}</p>
            
            <div className="flex items-center gap-6 mt-6 pt-6 border-t border-surface-200 dark:border-surface-700 text-sm">
              <div className="flex items-center gap-2">
                <GlobeAltIcon className="w-5 h-5 text-surface-400" />
                <a href={project.url} target="_blank" rel="noreferrer" className="text-primary-600 hover:underline">{project.url}</a>
              </div>
              <div className="flex items-center gap-2 text-surface-600 dark:text-surface-300">
                <PlayCircleIcon className="w-5 h-5 text-surface-400" />
                Started {new Date(project.startDate).toLocaleDateString()}
              </div>
            </div>
          </div>

          <div className="card p-6">
            <h3 className="font-semibold mb-4">Milestones</h3>
            <div className="space-y-4">
              {project.milestones?.map((m: any, i: number) => (
                <div key={i} className="flex gap-4 p-4 rounded-xl border border-surface-200 dark:border-surface-700">
                  <div className={`mt-0.5 w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${m.completed ? 'bg-emerald-100 text-emerald-600' : 'bg-surface-100 text-surface-400'}`}>
                    <CheckCircleIcon className="w-4 h-4" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="font-medium">{m.title}</h4>
                      <span className="text-xs text-surface-500">Due {new Date(m.dueDate).toLocaleDateString()}</span>
                    </div>
                    <p className="text-sm text-surface-500">{m.description}</p>
                  </div>
                </div>
              ))}
              {(!project.milestones || project.milestones.length === 0) && (
                <p className="text-surface-500 text-sm text-center py-4">No milestones defined yet.</p>
              )}
            </div>
          </div>

          <div className="card p-6">
            <h3 className="font-semibold mb-4">Bug Trend</h3>
            <div className="h-64">
              {trendData.labels.length > 0 ? (
                <Line data={trendData} options={{ maintainAspectRatio: false, scales: { y: { beginAtZero: true } } }} />
              ) : (
                <div className="h-full flex items-center justify-center text-surface-500 text-sm">Not enough data for chart.</div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <div className="card p-6">
            <h3 className="font-semibold mb-4">Project Stats</h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-surface-500">Overall Progress</span>
                  <span className="font-medium">{project.progress}%</span>
                </div>
                <div className="w-full bg-surface-200 dark:bg-surface-700 rounded-full h-2">
                  <div className="bg-primary-500 h-2 rounded-full" style={{ width: `${project.progress}%` }}></div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-surface-200 dark:border-surface-700">
                <div className="p-3 bg-red-50 dark:bg-red-900/10 rounded-lg">
                  <p className="text-xs text-red-600 dark:text-red-400 font-medium mb-1">Open Bugs</p>
                  <p className="text-2xl font-bold text-red-700 dark:text-red-300">{analytics.bugsByStatus?.open || 0}</p>
                </div>
                <div className="p-3 bg-emerald-50 dark:bg-emerald-900/10 rounded-lg">
                  <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium mb-1">Resolved</p>
                  <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">{analytics.bugsByStatus?.resolved || 0}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold flex items-center gap-2"><UsersIcon className="w-5 h-5" /> Team Members</h3>
              {isOwnerOrAdmin && <button className="text-xs font-medium text-primary-600">Manage</button>}
            </div>
            <div className="space-y-3">
              {project.team?.map((member: any) => (
                <div key={member._id} className="flex items-center gap-3 p-2 hover:bg-surface-50 dark:hover:bg-surface-800 rounded-lg">
                  <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-sm font-bold">
                    {member.firstName[0]}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{member.firstName} {member.lastName}</p>
                    <p className="text-xs text-surface-500 capitalize">{member.role}</p>
                  </div>
                  {project.owner?._id === member._id && (
                    <span className="ml-auto text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-primary-100 text-primary-700">Owner</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
