import { Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function AuthLayout() {
  return (
    <div className="min-h-screen flex">
      {/* Left side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 gradient-primary relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsMC4xKSIvPjwvc3ZnPg==')] opacity-30"></div>
        <div className="relative z-10 flex flex-col justify-center items-center w-full p-12 text-white">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                <span className="text-2xl font-bold">BF</span>
              </div>
              <span className="text-3xl font-bold">BugFinder</span>
            </div>
            <h1 className="text-4xl font-bold mb-4 leading-tight">Find bugs before<br />your users do.</h1>
            <p className="text-lg text-white/80 max-w-md">Professional bug tracking, website analysis, and improvement platform for modern development teams.</p>
            <div className="mt-12 grid grid-cols-3 gap-6">
              <div className="text-center"><div className="text-3xl font-bold">99.9%</div><div className="text-sm text-white/70">Uptime</div></div>
              <div className="text-center"><div className="text-3xl font-bold">10K+</div><div className="text-sm text-white/70">Bugs Found</div></div>
              <div className="text-center"><div className="text-3xl font-bold">500+</div><div className="text-sm text-white/70">Teams</div></div>
            </div>
          </motion.div>
        </div>
        {/* Decorative elements */}
        <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-white/5 rounded-full blur-3xl"></div>
        <div className="absolute -top-20 -right-20 w-60 h-60 bg-white/5 rounded-full blur-3xl"></div>
      </div>

      {/* Right side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 bg-surface-50 dark:bg-surface-950">
        <motion.div className="w-full max-w-md" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
          <Outlet />
        </motion.div>
      </div>
    </div>
  );
}
