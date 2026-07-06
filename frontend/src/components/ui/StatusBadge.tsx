interface StatusBadgeProps {
  status: string;
  size?: 'sm' | 'md';
}

const statusMap: Record<string, string> = {
  open: 'badge-danger',
  'in-progress': 'badge-warning',
  resolved: 'badge-success',
  closed: 'badge-info',
  reopened: 'badge-danger',
  active: 'badge-success',
  completed: 'badge-primary',
  'on-hold': 'badge-warning',
  archived: 'badge-info',
};

export function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  const colorClass = statusMap[status] || 'badge-info';
  const sizeClass = size === 'sm' ? 'text-[10px] px-2 py-0.5' : '';
  return (
    <span className={`badge ${colorClass} ${sizeClass} capitalize`}>{status.replace('-', ' ')}</span>
  );
}

interface PriorityBadgeProps {
  priority: string;
  size?: 'sm' | 'md';
}

const priorityMap: Record<string, string> = {
  critical: 'badge-danger',
  high: 'badge-warning',
  medium: 'badge-info',
  low: 'badge-success',
};

export function PriorityBadge({ priority, size = 'md' }: PriorityBadgeProps) {
  const colorClass = priorityMap[priority] || 'badge-info';
  const sizeClass = size === 'sm' ? 'text-[10px] px-2 py-0.5' : '';
  return (
    <span className={`badge ${colorClass} ${sizeClass} capitalize`}>{priority}</span>
  );
}

interface SeverityBadgeProps {
  severity: string;
  size?: 'sm' | 'md';
}

const severityMap: Record<string, string> = {
  blocker: 'badge-danger',
  critical: 'badge-danger',
  major: 'badge-warning',
  minor: 'badge-info',
};

export function SeverityBadge({ severity, size = 'md' }: SeverityBadgeProps) {
  const colorClass = severityMap[severity] || 'badge-info';
  const sizeClass = size === 'sm' ? 'text-[10px] px-2 py-0.5' : '';
  return (
    <span className={`badge ${colorClass} ${sizeClass} capitalize`}>{severity}</span>
  );
}
