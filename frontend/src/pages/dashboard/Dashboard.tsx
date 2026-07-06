import { useQuery } from '@tanstack/react-query';
import { analyticsAPI } from '@/services/api';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement,
  ArcElement, Title, Tooltip, Legend, Filler
} from 'chart.js';
import { Line, Doughnut, Bar } from 'react-chartjs-2';
import { BugAntIcon, FolderIcon, CheckCircleIcon, ExclamationTriangleIcon, ArrowUpRightIcon, ArrowDownRightIcon } from '@heroicons/react/24/outline';
import LoadingScreen from '@/components/ui/LoadingScreen';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler);

export default function Dashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboardStats'],
    queryFn: () => analyticsAPI.getDashboard(),
  });

  if (isLoading) return <LoadingScreen />;

  const stats = data?.data?.stats || {};
  const bugsByStatus = data?.data?.bugsByStatus || {};
  const bugsByPriority = data?.data?.bugsByPriority || {};
  const bugTrend = data?.data?.bugTrend || [];
  const recentBugs = data?.data?.recentBugs || [];
  const recentActivity = data?.data?.recentActivity || [];

  const trendData = {
    labels: bugTrend.map((t: any) => t._id).reverse(),
    datasets: [{
      label: 'New Bugs',
      data: bugTrend.map((t: any) => t.count).reverse(),
      borderColor: '#6366f1',
      backgroundColor: 'rgba(99, 102, 241, 0.1)',
      fill: true,
      tension: 0.4,
    }],
  };

  const statusData = {
    labels: Object.keys(bugsByStatus),
    datasets: [{
      data: Object.values(bugsByStatus),
      backgroundColor: ['#ef4444', '#f59e0b', '#10b981', '#64748b'],
      borderWidth: 0,
    }],
  };

  const priorityData = {
    labels: Object.keys(bugsByPriority),
    datasets: [{
      label: 'Bugs by Priority',
      data: Object.values(bugsByPriority),
      backgroundColor: ['#ef4444', '#f97316', '#eab308', '#3b82f6'],
      borderRadius: 4,
    }],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'bottom' as const, labels: { color: '#94a3b8' } },
    },
    scales: {
      y: { grid: { color: '#334155' }, ticks: { color: '#94a3b8' } },
      x: { grid: { display: false }, ticks: { color: '#94a3b8' } },
    },
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: 'right' as const, labels: { color: '#94a3b8' } } },
    cutout: '70%',
  };

  const statCards = [
    { title: 'Total Projects', value: stats.totalProjects, icon: FolderIcon, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { title: 'Open Bugs', value: stats.openBugs, icon: ExclamationTriangleIcon, color: 'text-amber-500', bg: 'bg-amber-500/10' },
    { title: 'Critical Bugs', value: stats.criticalBugs, icon: BugAntIcon, color: 'text-red-500', bg: 'bg-red-500/10' },
    { title: 'Resolved', value: stats.resolvedBugs, icon: CheckCircleIcon, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-surface-500 text-sm mt-1">Overview of your projects and bugs</p>
        </div>
        <Link to="/bugs/new" className="btn-primary">Report Bug</Link>
      </div>

      {/* Stats Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, i) => (
          <motion.div key={stat.title} className="card p-6" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-surface-500">{stat.title}</p>
                <h3 className="text-3xl font-bold mt-2">{stat.value}</h3>
              </div>
              <div className={`p-3 rounded-xl ${stat.bg}`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Trend Chart */}
        <motion.div className="card p-6 lg:col-span-2" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <h3 className="font-semibold mb-4">Bug Trend (Last 7 Days)</h3>
          <div className="h-72">
            <Line data={trendData} options={chartOptions} />
          </div>
        </motion.div>

        {/* Status Chart */}
        <motion.div className="card p-6" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <h3 className="font-semibold mb-4">Bugs by Status</h3>
          <div className="h-72">
            <Doughnut data={statusData} options={doughnutOptions} />
          </div>
        </motion.div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Priority Chart */}
        <motion.div className="card p-6" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
          <h3 className="font-semibold mb-4">Bugs by Priority</h3>
          <div className="h-72">
            <Bar data={priorityData} options={{ ...chartOptions, plugins: { legend: { display: false } } }} />
          </div>
        </motion.div>

        {/* Recent Bugs */}
        <motion.div className="card p-6" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Recent Bugs</h3>
            <Link to="/bugs" className="text-sm text-primary-600 hover:text-primary-700">View all</Link>
          </div>
          <div className="space-y-4">
            {recentBugs.slice(0, 5).map((bug: any) => (
              <Link key={bug._id} to={`/bugs/${bug._id}`} className="block group">
                <div className="flex items-start justify-between p-3 rounded-lg hover:bg-surface-50 dark:hover:bg-surface-800 transition-colors border border-transparent group-hover:border-surface-200 dark:group-hover:border-surface-700">
                  <div>
                    <h4 className="font-medium text-sm group-hover:text-primary-500 transition-colors truncate max-w-[200px] sm:max-w-xs">{bug.title}</h4>
                    <p className="text-xs text-surface-500 mt-1">{bug.project?.name} • {new Date(bug.createdAt).toLocaleDateString()}</p>
                  </div>
                  <span className={`badge ${bug.status === 'open' ? 'badge-danger' : bug.status === 'in-progress' ? 'badge-warning' : 'badge-success'}`}>
                    {bug.status}
                  </span>
                </div>
              </Link>
            ))}
            {recentBugs.length === 0 && (
              <div className="text-center py-8 text-surface-500 text-sm">No bugs reported yet.</div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
