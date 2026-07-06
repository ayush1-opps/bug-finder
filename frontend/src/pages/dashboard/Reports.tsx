import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { reportsAPI, projectsAPI } from '@/services/api';
import { DocumentArrowDownIcon, DocumentPlusIcon, TrashIcon, DocumentIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import LoadingScreen from '@/components/ui/LoadingScreen';

export default function Reports() {
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [newReport, setNewReport] = useState({ project: '', type: 'summary', format: 'pdf' });

  const { data: reportsData, isLoading: reportsLoading } = useQuery({
    queryKey: ['reports'],
    queryFn: () => reportsAPI.getAll(),
  });

  const { data: projectsData } = useQuery({
    queryKey: ['projects'],
    queryFn: () => projectsAPI.getAll({ limit: 100 }),
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => reportsAPI.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reports'] });
      setShowModal(false);
      toast.success('Report generated successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to generate report');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => reportsAPI.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reports'] });
      toast.success('Report deleted');
    }
  });

  const handleExport = async (id: string, format: string, filename: string) => {
    try {
      const res = await reportsAPI.export(id, format);
      const blob = new Blob([res.data], { type: format === 'pdf' ? 'application/pdf' : format === 'csv' ? 'text/csv' : 'application/msword' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${filename}.${format}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      toast.error('Failed to download report');
    }
  };

  if (reportsLoading) return <LoadingScreen />;

  const reports = reportsData?.data?.data || [];
  const projects = projectsData?.data?.data || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-surface-200 dark:border-surface-700 pb-4">
        <div>
          <h1 className="text-2xl font-bold">Reports</h1>
          <p className="text-surface-500 text-sm mt-1">Generate and manage project reports</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary">
          <DocumentPlusIcon className="w-4 h-4" /> Generate Report
        </button>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reports.map((report: any) => (
          <div key={report._id} className="card p-5 group flex flex-col">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center text-primary-600 dark:text-primary-400">
                  <DocumentIcon className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm truncate max-w-[150px]" title={report.title}>{report.title}</h3>
                  <p className="text-xs text-surface-500 uppercase">{report.type}</p>
                </div>
              </div>
              <button onClick={() => { if(confirm('Delete report?')) deleteMutation.mutate(report._id) }} className="text-surface-400 hover:text-red-500 transition-colors">
                <TrashIcon className="w-4 h-4" />
              </button>
            </div>
            
            <div className="text-sm text-surface-600 dark:text-surface-400 mb-4 flex-1">
              <p>Project: <span className="font-medium">{report.project?.name || 'N/A'}</span></p>
              <p>Generated: {new Date(report.createdAt).toLocaleDateString()}</p>
            </div>

            <div className="pt-4 border-t border-surface-200 dark:border-surface-700 flex gap-2">
              <button onClick={() => handleExport(report._id, 'pdf', report.title)} className="btn-secondary flex-1 py-1.5 text-xs">
                <DocumentArrowDownIcon className="w-4 h-4" /> PDF
              </button>
              {report.type === 'bug' && (
                <button onClick={() => handleExport(report._id, 'csv', report.title)} className="btn-secondary flex-1 py-1.5 text-xs">
                  <DocumentArrowDownIcon className="w-4 h-4" /> CSV
                </button>
              )}
            </div>
          </div>
        ))}
        {reports.length === 0 && (
          <div className="col-span-full card p-12 text-center text-surface-500">
            <DocumentIcon className="w-12 h-12 mx-auto text-surface-300 mb-3" />
            <p className="text-lg font-medium text-surface-900 dark:text-white mb-1">No reports generated</p>
            <p>Click "Generate Report" to create your first report.</p>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="card w-full max-w-md p-6 relative">
            <h3 className="text-xl font-bold mb-4">Generate Report</h3>
            <form onSubmit={(e) => { e.preventDefault(); createMutation.mutate(newReport); }} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Project</label>
                <select required className="input-base" value={newReport.project} onChange={e => setNewReport({...newReport, project: e.target.value})}>
                  <option value="">Select Project</option>
                  {projects.map((p: any) => <option key={p._id} value={p._id}>{p.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Report Type</label>
                <select className="input-base" value={newReport.type} onChange={e => setNewReport({...newReport, type: e.target.value})}>
                  <option value="summary">Project Summary</option>
                  <option value="bug">Bug Statistics</option>
                  <option value="performance">Performance Audit</option>
                  <option value="accessibility">Accessibility Audit</option>
                  <option value="seo">SEO Audit</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Format</label>
                <select className="input-base" value={newReport.format} onChange={e => setNewReport({...newReport, format: e.target.value})}>
                  <option value="pdf">PDF Document</option>
                  <option value="csv">CSV Spreadsheet</option>
                </select>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" disabled={createMutation.isPending || !newReport.project} className="btn-primary">
                  {createMutation.isPending ? 'Generating...' : 'Generate'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
