import { Link } from 'react-router-dom';
import { ChevronRightIcon, HomeIcon } from '@heroicons/react/24/outline';

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
}

export default function Breadcrumbs({ items }: BreadcrumbsProps) {
  return (
    <nav aria-label="Breadcrumb" className="mb-4">
      <ol className="flex items-center gap-1.5 text-sm">
        <li>
          <Link to="/dashboard" className="text-surface-400 hover:text-surface-600 dark:hover:text-surface-300 transition-colors">
            <HomeIcon className="w-4 h-4" />
            <span className="sr-only">Dashboard</span>
          </Link>
        </li>
        {items.map((item, index) => (
          <li key={index} className="flex items-center gap-1.5">
            <ChevronRightIcon className="w-3.5 h-3.5 text-surface-300 dark:text-surface-600" />
            {item.href && index < items.length - 1 ? (
              <Link to={item.href} className="text-surface-500 hover:text-surface-700 dark:hover:text-surface-300 transition-colors">
                {item.label}
              </Link>
            ) : (
              <span className="text-surface-900 dark:text-white font-medium" aria-current="page">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
