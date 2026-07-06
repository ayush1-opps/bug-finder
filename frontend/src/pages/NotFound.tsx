import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-50 dark:bg-surface-950 p-4 relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary-500/10 rounded-full blur-3xl -z-10"></div>
      
      <motion.div className="text-center max-w-lg" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <h1 className="text-9xl font-extrabold gradient-text mb-4 tracking-tighter">404</h1>
        <h2 className="text-3xl font-bold mb-4">Page not found</h2>
        <p className="text-surface-600 dark:text-surface-400 mb-8">
          Sorry, we couldn't find the page you're looking for. It might have been moved or doesn't exist.
        </p>
        <div className="flex items-center justify-center gap-4">
          <button onClick={() => window.history.back()} className="btn-secondary">
            Go back
          </button>
          <Link to="/" className="btn-primary">
            Back to home
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
