import { useNavigate, Link } from 'react-router-dom';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery } from '@tanstack/react-query';
import { projectsAPI, usersAPI } from '@/services/api';
import toast from 'react-hot-toast';
import { ArrowLeftIcon, PlusIcon, TrashIcon } from '@heroicons/react/24/outline';

const schema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  url: z.string().url('Must be a valid URL'),
  priority: z.enum(['low', 'medium', 'high', 'critical']),
  tags: z.string(),
  team: z.array(z.string()).optional(),
  startDate: z.string().min(1, 'Start date is required'),
  milestones: z.array(z.object({
    title: z.string().min(1, 'Title is required'),
    description: z.string(),
    dueDate: z.string().min(1, 'Due date is required'),
    completed: z.boolean()
  })).optional()
});

type FormData = z.infer<typeof schema>;

export default function CreateProject() {
  const navigate = useNavigate();

  const { data: usersData } = useQuery({
    queryKey: ['users'],
    queryFn: () => usersAPI.getAll({ limit: 100 }),
  });
  
  const users = usersData?.data?.data || [];

  const { register, control, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      priority: 'medium',
      startDate: new Date().toISOString().split('T')[0],
      milestones: [{ title: 'Initial Setup', description: 'Setup project repository and environments', dueDate: new Date().toISOString().split('T')[0], completed: false }]
    }
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'milestones' });

  const mutation = useMutation({
    mutationFn: (data: any) => projectsAPI.create(data),
    onSuccess: () => {
      toast.success('Project created successfully');
      navigate('/projects');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to create project');
    }
  });

  const onSubmit = (data: FormData) => {
    const payload = {
      ...data,
      tags: data.tags.split(',').map(t => t.trim()).filter(Boolean),
    };
    mutation.mutate(payload);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/projects" className="p-2 bg-surface-100 dark:bg-surface-800 rounded-xl hover:bg-surface-200 dark:hover:bg-surface-700">
          <ArrowLeftIcon className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold">Create Project</h1>
          <p className="text-surface-500 text-sm">Setup a new project to start tracking bugs and improvements.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="card p-6 space-y-6">
          <h3 className="font-semibold text-lg border-b border-surface-200 dark:border-surface-700 pb-4">Basic Information</h3>
          
          <div className="grid sm:grid-cols-2 gap-6">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium mb-2">Project Name <span className="text-red-500">*</span></label>
              <input {...register('name')} type="text" className="input-base" placeholder="e.g. E-Commerce Platform" />
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-medium mb-2">Description <span className="text-red-500">*</span></label>
              <textarea {...register('description')} rows={3} className="input-base resize-none" placeholder="Brief description of the project..." />
              {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Production URL <span className="text-red-500">*</span></label>
              <input {...register('url')} type="url" className="input-base" placeholder="https://example.com" />
              {errors.url && <p className="text-red-500 text-xs mt-1">{errors.url.message}</p>}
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
              <label className="block text-sm font-medium mb-2">Tags (comma separated)</label>
              <input {...register('tags')} type="text" className="input-base" placeholder="react, node, e-commerce" />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Start Date <span className="text-red-500">*</span></label>
              <input {...register('startDate')} type="date" className="input-base" />
              {errors.startDate && <p className="text-red-500 text-xs mt-1">{errors.startDate.message}</p>}
            </div>
          </div>
        </div>

        <div className="card p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-surface-200 dark:border-surface-700 pb-4">
            <h3 className="font-semibold text-lg">Milestones</h3>
            <button type="button" onClick={() => append({ title: '', description: '', dueDate: '', completed: false })} className="btn-secondary text-sm px-3 py-1.5">
              <PlusIcon className="w-4 h-4" /> Add Milestone
            </button>
          </div>

          <div className="space-y-4">
            {fields.map((field, index) => (
              <div key={field.id} className="flex items-start gap-4 p-4 bg-surface-50 dark:bg-surface-800/50 rounded-xl border border-surface-200 dark:border-surface-700">
                <div className="flex-1 grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1 text-surface-500">Title</label>
                    <input {...register(`milestones.${index}.title` as const)} type="text" className="input-base py-1.5 text-sm" placeholder="Milestone title" />
                    {errors.milestones?.[index]?.title && <p className="text-red-500 text-xs mt-1">{errors.milestones[index]?.title?.message}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1 text-surface-500">Due Date</label>
                    <input {...register(`milestones.${index}.dueDate` as const)} type="date" className="input-base py-1.5 text-sm" />
                    {errors.milestones?.[index]?.dueDate && <p className="text-red-500 text-xs mt-1">{errors.milestones[index]?.dueDate?.message}</p>}
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium mb-1 text-surface-500">Description</label>
                    <input {...register(`milestones.${index}.description` as const)} type="text" className="input-base py-1.5 text-sm" placeholder="Optional description" />
                  </div>
                </div>
                {fields.length > 1 && (
                  <button type="button" onClick={() => remove(index)} className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-lg mt-6">
                    <TrashIcon className="w-5 h-5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="card p-6 space-y-6">
          <h3 className="font-semibold text-lg border-b border-surface-200 dark:border-surface-700 pb-4">Team Members</h3>
          <p className="text-sm text-surface-500 mb-2">Hold Ctrl (or Cmd) to select multiple members</p>
          <select {...register('team')} multiple className="input-base h-48 py-2">
            {users.map((user: any) => (
              <option key={user._id} value={user._id} className="py-2 px-3 hover:bg-primary-50 dark:hover:bg-primary-900/20 cursor-pointer">
                {user.firstName} {user.lastName} ({user.email}) - {user.role}
              </option>
            ))}
          </select>
        </div>

        <div className="flex justify-end gap-3">
          <button type="button" onClick={() => navigate('/projects')} className="btn-secondary">Cancel</button>
          <button type="submit" disabled={mutation.isPending} className="btn-primary">
            {mutation.isPending ? 'Creating...' : 'Create Project'}
          </button>
        </div>
      </form>
    </div>
  );
}
