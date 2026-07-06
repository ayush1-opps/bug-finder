import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore, useThemeStore, useSidebarStore } from '@/stores';
import { useQuery } from '@tanstack/react-query';
import { notificationsAPI } from '@/services/api';
import {
  HomeIcon, BugAntIcon, FolderIcon, ChartBarIcon, DocumentTextIcon, GlobeAltIcon,
  UserIcon, Cog6ToothIcon, ShieldCheckIcon, SunIcon, MoonIcon, Bars3Icon,
  XMarkIcon, BellIcon, ArrowRightOnRectangleIcon, MagnifyingGlassIcon, ChevronLeftIcon,
} from '@heroicons/react/24/outline';
import { useState } from 'react';

const sidebarLinks = [
  { to: '/dashboard', icon: HomeIcon, label: 'Dashboard' },
  { to: '/bugs', icon: BugAntIcon, label: 'Bugs' },
  { to: '/projects', icon: FolderIcon, label: 'Projects' },
  { to: '/analytics', icon: ChartBarIcon, label: 'Analytics' },
  { to: '/reports', icon: DocumentTextIcon, label: 'Reports' },
  { to: '/analyzer', icon: GlobeAltIcon, label: 'Analyzer' },
];

const bottomLinks = [
  { to: '/profile', icon: UserIcon, label: 'Profile' },
  { to: '/settings', icon: Cog6ToothIcon, label: 'Settings' },
];

export default function DashboardLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const { isCollapsed, isMobileOpen, toggle, setMobileOpen } = useSidebarStore();
  const [searchOpen, setSearchOpen] = useState(false);

  const { data: unreadData } = useQuery({
    queryKey: ['unreadCount'],
    queryFn: () => notificationsAPI.getUnreadCount(),
    refetchInterval: 30000,
  });
  const unreadCount = unreadData?.data?.unreadCount || 0;

  const handleLogout = () => { logout(); navigate('/login'); };

  const allLinks = [...sidebarLinks, ...(user?.role === 'admin' ? [{ to: '/admin', icon: ShieldCheckIcon, label: 'Admin' }] : []), ...bottomLinks];

  return (
    <div className="min-h-screen flex bg-surface-100 dark:bg-surface-950">
      <a href="#dashboard-content" className="skip-nav">Skip to content</a>

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 flex flex-col bg-white dark:bg-surface-900 border-r border-surface-200 dark:border-surface-800 transition-all duration-300 ${isCollapsed ? 'w-20' : 'w-64'} ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
        {/* Logo */}
        <div className="flex items-center justify-between h-16 px-4 border-b border-surface-200 dark:border-surface-800">
          <Link to="/dashboard" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg gradient-primary flex items-center justify-center flex-shrink-0">
              <span className="text-white font-bold">BF</span>
            </div>
            {!isCollapsed && <span className="text-lg font-bold text-surface-900 dark:text-white">BugFinder</span>}
          </Link>
          <button onClick={toggle} className="hidden lg:flex p-1.5 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800" aria-label="Toggle sidebar">
            <ChevronLeftIcon className={`w-4 h-4 transition-transform ${isCollapsed ? 'rotate-180' : ''}`} />
          </button>
          <button onClick={() => setMobileOpen(false)} className="lg:hidden p-1.5 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800" aria-label="Close sidebar">
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto" aria-label="Dashboard navigation">
          {sidebarLinks.map((link) => {
            const isActive = location.pathname === link.to || (link.to !== '/dashboard' && location.pathname.startsWith(link.to));
            return (
              <Link key={link.to} to={link.to} onClick={() => setMobileOpen(false)} className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${isActive ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 shadow-sm' : 'text-surface-600 dark:text-surface-400 hover:bg-surface-100 dark:hover:bg-surface-800 hover:text-surface-900 dark:hover:text-white'}`} title={isCollapsed ? link.label : undefined}>
                <link.icon className="w-5 h-5 flex-shrink-0" />
                {!isCollapsed && <span>{link.label}</span>}
              </Link>
            );
          })}

          {user?.role === 'admin' && (
            <Link to="/admin" onClick={() => setMobileOpen(false)} className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${location.pathname === '/admin' ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400' : 'text-surface-600 dark:text-surface-400 hover:bg-surface-100 dark:hover:bg-surface-800'}`} title={isCollapsed ? 'Admin' : undefined}>
              <ShieldCheckIcon className="w-5 h-5 flex-shrink-0" />
              {!isCollapsed && <span>Admin</span>}
            </Link>
          )}
        </nav>

        {/* Bottom section */}
        <div className="p-3 border-t border-surface-200 dark:border-surface-800 space-y-1">
          {bottomLinks.map((link) => (
            <Link key={link.to} to={link.to} onClick={() => setMobileOpen(false)} className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${location.pathname === link.to ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400' : 'text-surface-600 dark:text-surface-400 hover:bg-surface-100 dark:hover:bg-surface-800'}`} title={isCollapsed ? link.label : undefined}>
              <link.icon className="w-5 h-5 flex-shrink-0" />
              {!isCollapsed && <span>{link.label}</span>}
            </Link>
          ))}
          <button onClick={handleLogout} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 w-full transition-all" title={isCollapsed ? 'Logout' : undefined}>
            <ArrowRightOnRectangleIcon className="w-5 h-5 flex-shrink-0" />
            {!isCollapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Mobile overlay */}
      <AnimatePresence>
        {isMobileOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setMobileOpen(false)} />
        )}
      </AnimatePresence>

      {/* Main area */}
      <div className={`flex-1 flex flex-col transition-all duration-300 ${isCollapsed ? 'lg:ml-20' : 'lg:ml-64'}`}>
        {/* Top bar */}
        <header className="sticky top-0 z-30 h-16 glass border-b border-surface-200/50 dark:border-surface-800/50 flex items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileOpen(true)} className="lg:hidden p-2 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800" aria-label="Open sidebar">
              <Bars3Icon className="w-5 h-5" />
            </button>
            <div className="relative hidden sm:block">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
              <input type="text" placeholder="Search bugs, projects..." className="pl-10 pr-4 py-2 w-64 bg-surface-100 dark:bg-surface-800 rounded-xl text-sm border-0 focus:ring-2 focus:ring-primary-500/20 placeholder:text-surface-400" aria-label="Search" />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button onClick={toggleTheme} className="p-2 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors" aria-label="Toggle theme">
              {theme === 'dark' ? <SunIcon className="w-5 h-5 text-amber-400" /> : <MoonIcon className="w-5 h-5 text-surface-600" />}
            </button>

            <button className="p-2 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800 relative transition-colors" aria-label="Notifications">
              <BellIcon className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-red-500 rounded-full text-[10px] text-white font-bold flex items-center justify-center animate-scale-in">{unreadCount > 9 ? '9+' : unreadCount}</span>
              )}
            </button>

            <Link to="/profile" className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors">
              <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
                <span className="text-white text-xs font-bold">{user?.firstName?.[0]}{user?.lastName?.[0]}</span>
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-sm font-medium leading-tight">{user?.firstName} {user?.lastName}</p>
                <p className="text-xs text-surface-500 capitalize">{user?.role}</p>
              </div>
            </Link>
          </div>
        </header>

        {/* Dashboard Content */}
        <main id="dashboard-content" className="flex-1 p-4 sm:p-6">
          <motion.div key={location.pathname} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
}
