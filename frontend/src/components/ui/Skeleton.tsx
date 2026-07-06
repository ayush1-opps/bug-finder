interface SkeletonCardProps {
  lines?: number;
  hasImage?: boolean;
  className?: string;
}

export default function SkeletonCard({ lines = 3, hasImage = false, className = '' }: SkeletonCardProps) {
  return (
    <div className={`card p-6 animate-pulse ${className}`} aria-hidden="true">
      {hasImage && <div className="skeleton h-40 w-full rounded-xl mb-4" />}
      <div className="skeleton h-5 w-2/3 rounded mb-3" />
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} className={`skeleton h-3.5 rounded mb-2 ${i === lines - 1 ? 'w-1/2' : 'w-full'}`} />
      ))}
    </div>
  );
}

export function SkeletonTable({ rows = 5 }: { rows?: number }) {
  return (
    <div className="card overflow-hidden animate-pulse" aria-hidden="true">
      <div className="p-4 border-b border-surface-200 dark:border-surface-700">
        <div className="skeleton h-8 w-64 rounded" />
      </div>
      <div className="divide-y divide-surface-200 dark:divide-surface-700">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="p-4 flex items-center gap-4">
            <div className="skeleton h-10 w-10 rounded-full" />
            <div className="flex-1 space-y-2">
              <div className="skeleton h-4 w-1/3 rounded" />
              <div className="skeleton h-3 w-1/4 rounded" />
            </div>
            <div className="skeleton h-6 w-20 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function SkeletonStats({ count = 4 }: { count?: number }) {
  return (
    <div className={`grid sm:grid-cols-2 lg:grid-cols-${count} gap-6`} aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card p-6 animate-pulse">
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <div className="skeleton h-3 w-24 rounded" />
              <div className="skeleton h-8 w-16 rounded" />
            </div>
            <div className="skeleton h-12 w-12 rounded-xl" />
          </div>
        </div>
      ))}
    </div>
  );
}
