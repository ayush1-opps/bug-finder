interface AvatarProps {
  src?: string | null;
  firstName?: string;
  lastName?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const sizeClasses = {
  sm: 'w-6 h-6 text-[10px]',
  md: 'w-8 h-8 text-xs',
  lg: 'w-10 h-10 text-sm',
  xl: 'w-16 h-16 text-xl',
};

export default function Avatar({ src, firstName = '', lastName = '', size = 'md', className = '' }: AvatarProps) {
  const initials = `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase();
  const sizeClass = sizeClasses[size];

  if (src) {
    return (
      <img
        src={src}
        alt={`${firstName} ${lastName}`}
        className={`${sizeClass} rounded-full object-cover border-2 border-surface-100 dark:border-surface-800 ${className}`}
      />
    );
  }

  return (
    <div className={`${sizeClass} rounded-full gradient-primary flex items-center justify-center font-bold text-white flex-shrink-0 ${className}`}>
      {initials || '?'}
    </div>
  );
}
