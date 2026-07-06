import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery, useMutation } from '@tanstack/react-query';
import { projectsAPI, bugsAPI } from '@/services/api';
import toast from 'react-hot-toast';
import { ArrowLeftIcon, CloudArrowUpIcon, XMarkIcon } from '@heroicons/react/24/outline';

const schema = z.object({
  title: z.string().min(5, 'Title is too short'),
  description: z.string().min(10, 'Description is too short'),
  project: z.string().min(1, 'Project is required'),
  priority: z.enum(['low', 'medium', 'high', 'critical']),
  severity: z.enum(['minor', 'major', 'critical', 'blocker']),
  category: z.string().min(1, 'Category is required'),
  stepsToReproduce: z.string().optional(),
  browser: z.string().optional(),
  os: z.string().optional(),
  device: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function CreateBug() {
  const navigate = useNavigate();
  const [files, setFiles] = useState<File[]>([]);
  
  const { data: projectsData } = useQuery({
    queryKey: ['projects'],
    queryFn: () => projectsAPI.getAll({ limit: 100 }),
  });
  
  const projects = projectsData?.data?.data || [];

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      priority: 'medium',
      severity: 'major',
      category: 'functionality',
    }
  });

  const mutation = useMutation({
    mutationFn: (data: globalThis.FormData) => bugsAPI.create(data),
    onSuccess: () => {
      toast.success('Bug reported successfully');
      navigate('/bugs');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to report bug');
    }
  });

  const onSubmit = (data: FormData) => {
    const fd = new FormData();
    Object.entries(data).forEach(([key, value]) => {
      if (value) {
        if (['browser', 'os', 'device'].includes(key)) {
          // Send environment as JSON string if backend expects it or flat fields if it maps them
          fd.append(`environment[${key}]`, value);
        } else {
          fd.append(key, value);
        }
      }
    });
    
    files.forEach(file => {
      fd.append('attachments', file);
    });

    mutation.mutate(fd);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      if (files.length + newFiles.length > 5) {
        toast.error('Maximum 5 files allowed');
        return;
      }
      setFiles([...files, ...newFiles]);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/bugs" className="p-2 bg-surface-100 dark:bg-surface-800 rounded-xl hover:bg-surface-200 dark:hover:bg-surface-700">
          <ArrowLeftIcon className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold">Report New Bug</h1>
          <p className="text-surface-500 text-sm">Provide detailed information to help resolve the issue quickly.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="card p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2">Title <span className="text-red-500">*</span></label>
            <input {...register('title')} type="text" className="input-base" placeholder="Brief summary of the issue" />
            {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>}
          </div>

          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-2">Project <span className="text-red-500">*</span></label>
              <select {...register('project')} className="input-base">
                <option value="">Select Project</option>
                {projects.map((p: any) => (
                  <option key={p._id} value={p._id}>{p.name}</option>
                ))}
              </select>
              {errors.project && <p className="text-red-500 text-xs mt-1">{errors.project.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Category <span className="text-red-500">*</span></label>
              <select {...register('category')} className="input-base">
                <option value="ui">UI/UX</option>
                <option value="functionality">Functionality</option>
                <option value="performance">Performance</option>
                <option value="security">Security</option>
                <option value="accessibility">Accessibility</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Priority <span className="text-red-500">*</span></label>
              <select {...register('priority')} className="input-base">
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Severity <span className="text-red-500">*</span></label>
              <select {...register('severity')} className="input-base">
                <option value="minor">Minor</option>
                <option value="major">Major</option>
                <option value="critical">Critical</option>
                <option value="blocker">Blocker</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Description <span className="text-red-500">*</span></label>
            <textarea {...register('description')} rows={5} className="input-base resize-none" placeholder="Detailed description of what happened..." />
            {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Steps to Reproduce</label>
            <textarea {...register('stepsToReproduce')} rows={4} className="input-base resize-none" placeholder="1. Go to...&#10;2. Click on...&#10;3. See error..." />
          </div>
        </div>

        <div className="card p-6 space-y-6">
          <h3 className="font-semibold text-lg">Environment & Attachments</h3>
          
          <div className="grid sm:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium mb-2">Browser</label>
              <input {...register('browser')} type="text" className="input-base" placeholder="e.g. Chrome 120" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">OS</label>
              <input {...register('os')} type="text" className="input-base" placeholder="e.g. macOS Sonoma" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Device</label>
              <input {...register('device')} type="text" className="input-base" placeholder="e.g. iPhone 14 Pro" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Attachments (Max 5 files, 5MB each)</label>
            <div className="border-2 border-dashed border-surface-300 dark:border-surface-700 rounded-xl p-8 text-center bg-surface-50 dark:bg-surface-800/50 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors">
              <input type="file" id="file-upload" multiple onChange={handleFileChange} className="hidden" accept="image/*,.pdf,.csv,.txt" />
              <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center">
                <CloudArrowUpIcon className="w-10 h-10 text-primary-500 mb-3" />
                <span className="text-sm font-medium text-primary-600">Click to upload or drag and drop</span>
                <span className="text-xs text-surface-500 mt-1">SVG, PNG, JPG, PDF or CSV</span>
              </label>
            </div>
            
            {files.length > 0 && (
              <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3">
                {files.map((file, i) => (
                  <div key={i} className="flex items-center justify-between p-2 bg-surface-100 dark:bg-surface-800 rounded-lg text-sm">
                    <span className="truncate flex-1 mr-2">{file.name}</span>
                    <button type="button" onClick={() => setFiles(files.filter((_, index) => index !== i))} className="text-red-500 hover:text-red-700">
                      <XMarkIcon className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <button type="button" onClick={() => navigate('/bugs')} className="btn-secondary">Cancel</button>
          <button type="submit" disabled={mutation.isPending} className="btn-primary">
            {mutation.isPending ? 'Submitting...' : 'Submit Bug Report'}
          </button>
        </div>
      </form>
    </div>
  );
}
