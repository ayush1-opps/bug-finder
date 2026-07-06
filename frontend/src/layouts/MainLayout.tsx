import { Outlet, Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Bars3Icon, XMarkIcon, SunIcon, MoonIcon } from '@heroicons/react/24/outline';
import { useState } from 'react';
import { useThemeStore, useAuthStore } from '@/stores';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/features', label: 'Features' },
  { to: '/pricing', label: 'Pricing' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export default function MainLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { theme, toggleTheme } = useThemeStore();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col">
      <a href="#main-content" className="skip-nav">Skip to main content</a>

      {/* Header */}
      <header className="sticky top-0 z-40 glass border-b border-surface-200/50 dark:border-surface-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-2 group" aria-label="BugFinder Home">
              <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
                <span className="text-white font-bold text-sm">BF</span>
              </div>
              <span className="text-xl font-bold text-surface-900 dark:text-white group-hover:text-primary-500 transition-colors">BugFinder</span>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
              {navLinks.map((link) => (
                <Link key={link.to} to={link.to} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${location.pathname === link.to ? 'text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/20' : 'text-surface-600 dark:text-surface-400 hover:text-surface-900 dark:hover:text-white hover:bg-surface-100 dark:hover:bg-surface-800'}`}>
                  {link.label}
                </Link>
              ))}
            </nav>

            <div className="flex items-center gap-3">
              <button onClick={toggleTheme} className="p-2 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors" aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
                {theme === 'dark' ? <SunIcon className="w-5 h-5 text-amber-400" /> : <MoonIcon className="w-5 h-5 text-surface-600" />}
              </button>

              {isAuthenticated ? (
                <Link to="/dashboard" className="btn-primary text-sm">Dashboard</Link>
              ) : (
                <div className="hidden sm:flex items-center gap-2">
                  <Link to="/login" className="btn-ghost text-sm">Log in</Link>
                  <Link to="/register" className="btn-primary text-sm">Get Started</Link>
                </div>
              )}

              <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800" aria-label="Toggle menu">
                {mobileOpen ? <XMarkIcon className="w-6 h-6" /> : <Bars3Icon className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Nav */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="md:hidden border-t border-surface-200 dark:border-surface-800 overflow-hidden">
              <nav className="p-4 flex flex-col gap-1">
                {navLinks.map((link) => (
                  <Link key={link.to} to={link.to} onClick={() => setMobileOpen(false)} className={`px-4 py-3 rounded-lg text-sm font-medium ${location.pathname === link.to ? 'text-primary-600 bg-primary-50 dark:bg-primary-900/20' : 'text-surface-600 dark:text-surface-400'}`}>
                    {link.label}
                  </Link>
                ))}
                {!isAuthenticated && (
                  <div className="flex gap-2 mt-2 pt-2 border-t border-surface-200 dark:border-surface-800">
                    <Link to="/login" className="btn-ghost flex-1 text-sm" onClick={() => setMobileOpen(false)}>Log in</Link>
                    <Link to="/register" className="btn-primary flex-1 text-sm" onClick={() => setMobileOpen(false)}>Get Started</Link>
                  </div>
                )}
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Main Content */}
      <main id="main-content" className="flex-1">
        <motion.div key={location.pathname} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
          <Outlet />
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="border-t border-surface-200 dark:border-surface-800 bg-surface-50 dark:bg-surface-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center"><span className="text-white font-bold text-sm">BF</span></div>
                <span className="text-lg font-bold">BugFinder</span>
              </div>
              <p className="text-sm text-surface-500 dark:text-surface-400">Professional website bug tracking and improvement platform.</p>
            </div>
            <div>
              <h4 className="font-semibold text-sm mb-3">Product</h4>
              <ul className="space-y-2 text-sm text-surface-500 dark:text-surface-400">
                <li><Link to="/features" className="hover:text-primary-500 transition-colors">Features</Link></li>
                <li><Link to="/pricing" className="hover:text-primary-500 transition-colors">Pricing</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-sm mb-3">Company</h4>
              <ul className="space-y-2 text-sm text-surface-500 dark:text-surface-400">
                <li><Link to="/about" className="hover:text-primary-500 transition-colors">About</Link></li>
                <li><Link to="/contact" className="hover:text-primary-500 transition-colors">Contact</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-sm mb-3">Legal</h4>
              <ul className="space-y-2 text-sm text-surface-500 dark:text-surface-400">
                <li><span className="cursor-pointer hover:text-primary-500 transition-colors">Privacy</span></li>
                <li><span className="cursor-pointer hover:text-primary-500 transition-colors">Terms</span></li>
              </ul>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-surface-200 dark:border-surface-800 text-center text-sm text-surface-500 dark:text-surface-400">
            © {new Date().getFullYear()} BugFinder. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
