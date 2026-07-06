import { useQuery } from '@tanstack/react-query';
import { analyticsAPI, projectsAPI } from '@/services/api';
import { useState } from 'react';
import LoadingScreen from '@/components/ui/LoadingScreen';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler } from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler);

export default function AnalyticsDashboard() {
  const [selectedProject, setSelectedProject] = useState<string>('');

  const { data: projectsData } = useQuery({
    queryKey: ['projects'],
    queryFn: () => projectsAPI.getAll({ limit: 100 }),
  });

  const { data: globalAnalytics, isLoading: globalLoading } = useQuery({
    queryKey: ['dashboardStats'],
    queryFn: () => analyticsAPI.getDashboard(),
  });

  const { data: projectAnalytics, isLoading: projectLoading } = useQuery({
    queryKey: ['projectAnalytics', selectedProject],
    queryFn: () => analyticsAPI.getProjectAnalytics(selectedProject),
    enabled: !!selectedProject,
  });

  if (globalLoading) return <LoadingScreen />;

  const projects = projectsData?.data?.data || [];
  const currentData = selectedProject && projectAnalytics?.data ? projectAnalytics.data : globalAnalytics?.data;

  const bugsByStatus = currentData?.bugsByStatus || {};
  const bugsByPriority = currentData?.bugsByPriority || {};
  const bugTrend = currentData?.bugTrend || [];

  const trendChartData = {
    labels: bugTrend.map((t: any) => t._id).reverse(),
    datasets: [{
      label: 'Bugs Reported',
      data: bugTrend.map((t: any) => t.count).reverse(),
      borderColor: '#3b82f6',
      backgroundColor: 'rgba(59, 130, 246, 0.1)',
      fill: true,
      tension: 0.4,
    }],
  };

  const statusChartData = {
    labels: Object.keys(bugsByStatus),
    datasets: [{
      data: Object.values(bugsByStatus),
      backgroundColor: ['#ef4444', '#f59e0b', '#10b981', '#64748b'],
      borderWidth: 0,
    }],
  };

  const priorityChartData = {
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
      y: { grid: { color: '#334155' }, ticks: { color: '#94a3b8', precision: 0 } },
      x: { grid: { display: false }, ticks: { color: '#94a3b8' } },
    },
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-surface-200 dark:border-surface-700 pb-4">
        <div>
          <h1 className="text-2xl font-bold">Analytics</h1>
          <p className="text-surface-500 text-sm mt-1">Deep dive into bug trends and team performance</p>
        </div>
        <select 
          value={selectedProject} 
          onChange={(e) => setSelectedProject(e.target.value)} 
          className="input-base sm:w-64"
        >
          <option value="">All Projects Overview</option>
          {projects.map((p: any) => (
            <option key={p._id} value={p._id}>{p.name}</option>
          ))}
        </select>
      </div>

      {selectedProject && projectLoading ? (
        <div className="h-96 flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div></div>
      ) : (
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="card p-6 lg:col-span-2">
            <h3 className="font-semibold mb-6">Bug Reporting Trend</h3>
            <div className="h-80">
              {bugTrend.length > 0 ? (
                <Line data={trendChartData} options={chartOptions} />
              ) : (
                <div className="h-full flex items-center justify-center text-surface-500">No data available</div>
              )}
            </div>
          </div>

          <div className="card p-6">
            <h3 className="font-semibold mb-6">Distribution by Status</h3>
            <div className="h-72">
              {Object.keys(bugsByStatus).length > 0 ? (
                <Doughnut data={statusChartData} options={{ ...chartOptions, cutout: '60%' }} />
              ) : (
                <div className="h-full flex items-center justify-center text-surface-500">No data available</div>
              )}
            </div>
          </div>

          <div className="card p-6">
            <h3 className="font-semibold mb-6">Distribution by Priority</h3>
            <div className="h-72">
              {Object.keys(bugsByPriority).length > 0 ? (
                <Bar data={priorityChartData} options={{ ...chartOptions, plugins: { legend: { display: false } } }} />
              ) : (
                <div className="h-full flex items-center justify-center text-surface-500">No data available</div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
