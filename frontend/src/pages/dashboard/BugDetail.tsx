import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { bugsAPI, commentsAPI } from '@/services/api';
import toast from 'react-hot-toast';
import { ArrowLeftIcon, PencilIcon, TrashIcon, ChatBubbleLeftIcon, PaperClipIcon, ClockIcon } from '@heroicons/react/24/outline';
import LoadingScreen from '@/components/ui/LoadingScreen';
import { useAuthStore } from '@/stores';

export default function BugDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const [comment, setComment] = useState('');

  const { data: bugData, isLoading: bugLoading } = useQuery({
    queryKey: ['bug', id],
    queryFn: () => bugsAPI.getById(id!),
    enabled: !!id,
  });

  const { data: commentsData } = useQuery({
    queryKey: ['comments', id],
    queryFn: () => commentsAPI.getByBug(id!),
    enabled: !!id,
  });

  const statusMutation = useMutation({
    mutationFn: (status: string) => bugsAPI.updateStatus(id!, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bug', id] });
      toast.success('Status updated');
    },
  });

  const commentMutation = useMutation({
    mutationFn: (content: string) => commentsAPI.create({ bugId: id!, content }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', id] });
      setComment('');
      toast.success('Comment added');
    },
  });

  if (bugLoading) return <LoadingScreen />;
  
  const bug = bugData?.data?.bug;
  if (!bug) return <div className="p-8 text-center">Bug not found</div>;

  const comments = commentsData?.data?.comments || [];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Link to="/bugs" className="inline-flex items-center gap-2 text-sm text-surface-500 hover:text-surface-900 dark:hover:text-white">
          <ArrowLeftIcon className="w-4 h-4" /> Back to bugs
        </Link>
        <div className="flex items-center gap-2">
          <button className="btn-secondary px-3 py-1.5 text-sm"><PencilIcon className="w-4 h-4" /> Edit</button>
          {user?.role === 'admin' && (
            <button className="btn-danger px-3 py-1.5 text-sm" onClick={async () => {
              if (confirm('Delete this bug?')) {
                await bugsAPI.delete(id!);
                navigate('/bugs');
              }
            }}><TrashIcon className="w-4 h-4" /> Delete</button>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <div className="card p-6">
            <div className="flex items-center gap-2 mb-4">
              <span className={`badge ${bug.status === 'open' ? 'badge-danger' : bug.status === 'in-progress' ? 'badge-warning' : 'badge-success'}`}>
                {bug.status}
              </span>
              <span className={`badge ${bug.priority === 'critical' ? 'badge-danger' : bug.priority === 'high' ? 'badge-warning' : 'badge-info'}`}>
                {bug.priority} priority
              </span>
              <span className="text-sm text-surface-500 ml-auto">Reported by {bug.reporter?.firstName} on {new Date(bug.createdAt).toLocaleDateString()}</span>
            </div>
            <h1 className="text-2xl font-bold mb-4">{bug.title}</h1>
            
            <div className="prose dark:prose-invert max-w-none mb-8">
              <h3 className="text-lg font-semibold mb-2">Description</h3>
              <p className="whitespace-pre-wrap text-surface-600 dark:text-surface-300">{bug.description}</p>
              
              {bug.stepsToReproduce && (
                <>
                  <h3 className="text-lg font-semibold mt-6 mb-2">Steps to Reproduce</h3>
                  <p className="whitespace-pre-wrap text-surface-600 dark:text-surface-300">{bug.stepsToReproduce}</p>
                </>
              )}
            </div>

            {/* Attachments */}
            {bug.attachments?.length > 0 && (
              <div className="border-t border-surface-200 dark:border-surface-700 pt-6 mt-6">
                <h3 className="font-semibold mb-3 flex items-center gap-2"><PaperClipIcon className="w-5 h-5" /> Attachments</h3>
                <div className="grid sm:grid-cols-2 gap-3">
                  {bug.attachments.map((file: any, i: number) => (
                    <a key={i} href={file.url} target="_blank" rel="noreferrer" className="flex items-center p-3 rounded-lg border border-surface-200 dark:border-surface-700 hover:bg-surface-50 dark:hover:bg-surface-800 transition-colors">
                      <div className="flex-1 truncate">
                        <p className="text-sm font-medium truncate">{file.originalName}</p>
                        <p className="text-xs text-surface-500">{(file.size / 1024).toFixed(1)} KB</p>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Comments Section */}
          <div className="card p-6">
            <h3 className="font-semibold mb-6 flex items-center gap-2"><ChatBubbleLeftIcon className="w-5 h-5" /> Comments ({comments.length})</h3>
            
            <div className="space-y-6 mb-6">
              {comments.map((c: any) => (
                <div key={c._id} className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center font-bold text-primary-700 flex-shrink-0">
                    {c.author.firstName[0]}
                  </div>
                  <div className="flex-1 bg-surface-50 dark:bg-surface-800 rounded-2xl p-4">
                    <div className="flex justify-between items-start mb-2">
                      <span className="font-medium text-sm">{c.author.firstName} {c.author.lastName}</span>
                      <span className="text-xs text-surface-500">{new Date(c.createdAt).toLocaleString()}</span>
                    </div>
                    <p className="text-sm text-surface-700 dark:text-surface-300 whitespace-pre-wrap">{c.content}</p>
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={(e) => { e.preventDefault(); if (comment.trim()) commentMutation.mutate(comment); }}>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Add a comment..."
                className="input-base resize-none mb-3"
                rows={3}
                required
              />
              <div className="flex justify-end">
                <button type="submit" disabled={commentMutation.isPending || !comment.trim()} className="btn-primary">
                  {commentMutation.isPending ? 'Posting...' : 'Post Comment'}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <div className="card p-6">
            <h3 className="font-semibold mb-4">Details</h3>
            <div className="space-y-4 text-sm">
              <div>
                <span className="text-surface-500 block mb-1">Project</span>
                <Link to={`/projects/${bug.project?._id}`} className="font-medium text-primary-600">{bug.project?.name || 'N/A'}</Link>
              </div>
              <div>
                <span className="text-surface-500 block mb-1">Assignee</span>
                <span className="font-medium">{bug.assignee ? `${bug.assignee.firstName} ${bug.assignee.lastName}` : 'Unassigned'}</span>
              </div>
              <div>
                <span className="text-surface-500 block mb-1">Update Status</span>
                <select 
                  value={bug.status} 
                  onChange={(e) => statusMutation.mutate(e.target.value)}
                  disabled={statusMutation.isPending}
                  className="input-base mt-1"
                >
                  <option value="open">Open</option>
                  <option value="in-progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <h3 className="font-semibold mb-4">Environment</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between border-b border-surface-200 dark:border-surface-700 pb-2">
                <span className="text-surface-500">Browser</span>
                <span>{bug.environment?.browser || '-'}</span>
              </div>
              <div className="flex justify-between border-b border-surface-200 dark:border-surface-700 pb-2">
                <span className="text-surface-500">OS</span>
                <span>{bug.environment?.os || '-'}</span>
              </div>
              <div className="flex justify-between pb-2">
                <span className="text-surface-500">Device</span>
                <span>{bug.environment?.device || '-'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
