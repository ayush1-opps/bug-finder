interface ProgressBarProps {
  value: number;
  max?: number;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  color?: 'primary' | 'success' | 'warning' | 'danger';
  className?: string;
}

const colorMap = {
  primary: 'bg-primary-500',
  success: 'bg-emerald-500',
  warning: 'bg-amber-500',
  danger: 'bg-red-500',
};

const sizeMap = {
  sm: 'h-1.5',
  md: 'h-2.5',
  lg: 'h-4',
};

function getAutoColor(percentage: number): string {
  if (percentage >= 75) return colorMap.success;
  if (percentage >= 40) return colorMap.primary;
  if (percentage >= 20) return colorMap.warning;
  return colorMap.danger;
}

export default function ProgressBar({ value, max = 100, size = 'md', showLabel = false, color, className = '' }: ProgressBarProps) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);
  const barColor = color ? colorMap[color] : getAutoColor(percentage);

  return (
    <div className={className}>
      {showLabel && (
        <div className="flex justify-between text-sm mb-1">
          <span className="text-surface-500">Progress</span>
          <span className="font-medium">{Math.round(percentage)}%</span>
        </div>
      )}
      <div className={`w-full bg-surface-200 dark:bg-surface-700 rounded-full overflow-hidden ${sizeMap[size]}`} role="progressbar" aria-valuenow={percentage} aria-valuemin={0} aria-valuemax={100}>
        <div className={`${barColor} ${sizeMap[size]} rounded-full transition-all duration-500 ease-out`} style={{ width: `${percentage}%` }} />
      </div>
    </div>
  );
}
