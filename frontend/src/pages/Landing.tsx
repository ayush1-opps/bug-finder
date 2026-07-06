import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BugAntIcon, ChartBarIcon, ShieldCheckIcon, GlobeAltIcon, BoltIcon, DocumentTextIcon, CheckCircleIcon, ArrowRightIcon } from '@heroicons/react/24/outline';

const features = [
  { icon: BugAntIcon, title: 'Bug Tracking', desc: 'Create, assign, and track bugs with priority, severity, and detailed activity timelines.' },
  { icon: GlobeAltIcon, title: 'Website Analyzer', desc: 'Analyze any URL for SEO, accessibility, performance, and security issues automatically.' },
  { icon: ChartBarIcon, title: 'Analytics Dashboard', desc: 'Real-time charts and metrics to monitor bug trends, resolution rates, and team performance.' },
  { icon: DocumentTextIcon, title: 'Report Generator', desc: 'Generate professional PDF and CSV reports for bugs, improvements, and project summaries.' },
  { icon: ShieldCheckIcon, title: 'Security Audit', desc: 'Check security headers, CSP policies, and vulnerability indicators on any website.' },
  { icon: BoltIcon, title: 'Performance Insights', desc: 'Monitor Core Web Vitals, page speed, and performance metrics for your projects.' },
];

const stats = [
  { value: '99.9%', label: 'Uptime SLA' },
  { value: '50K+', label: 'Bugs Tracked' },
  { value: '2K+', label: 'Projects' },
  { value: '500+', label: 'Teams' },
];

export default function Landing() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 gradient-bg"></div>
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary-500/10 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '3s' }}></div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-32">
          <motion.div className="text-center max-w-4xl mx-auto" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 text-sm font-medium mb-6">
              <BoltIcon className="w-4 h-4" /> Now with AI-powered analysis
            </div>

            <h1 className="text-fluid-4xl font-extrabold tracking-tight text-surface-900 dark:text-white mb-6 text-balance">
              Find bugs before your <br className="hidden sm:block" />
              <span className="gradient-text">users do</span>
            </h1>

            <p className="text-fluid-lg text-surface-600 dark:text-surface-400 max-w-2xl mx-auto mb-10">
              Professional website bug tracking, analysis, and improvement platform. Track bugs, analyze websites, manage projects, and generate reports — all in one place.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/register" className="btn-primary text-base px-8 py-3 w-full sm:w-auto group">
                Start Free Trial
                <ArrowRightIcon className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link to="/features" className="btn-secondary text-base px-8 py-3 w-full sm:w-auto">
                View Features
              </Link>
            </div>
          </motion.div>

          {/* Dashboard Preview */}
          <motion.div className="mt-16 sm:mt-20 relative" initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.3 }}>
            <div className="glass-card p-2 sm:p-4 max-w-5xl mx-auto shadow-2xl">
              <div className="bg-surface-900 rounded-xl p-4 sm:p-6 aspect-video flex flex-col">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-3 h-3 rounded-full bg-red-400"></div>
                  <div className="w-3 h-3 rounded-full bg-amber-400"></div>
                  <div className="w-3 h-3 rounded-full bg-emerald-400"></div>
                  <span className="ml-2 text-xs text-surface-500">BugFinder Dashboard</span>
                </div>
                <div className="flex-1 grid grid-cols-4 gap-3">
                  {['Open Bugs', 'In Progress', 'Resolved', 'Critical'].map((label, i) => (
                    <div key={label} className="bg-surface-800 rounded-lg p-3 flex flex-col justify-between">
                      <span className="text-[10px] sm:text-xs text-surface-400">{label}</span>
                      <span className="text-lg sm:text-2xl font-bold text-white">{[24, 12, 156, 3][i]}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-3 grid grid-cols-3 gap-3 flex-1">
                  <div className="col-span-2 bg-surface-800 rounded-lg p-3">
                    <span className="text-xs text-surface-400">Bug Trend</span>
                    <div className="mt-2 flex items-end gap-1 h-16">
                      {[40, 55, 35, 70, 50, 80, 65, 90, 75, 60, 85, 70].map((h, i) => (
                        <div key={i} className="flex-1 bg-primary-500/60 rounded-t" style={{ height: `${h}%` }}></div>
                      ))}
                    </div>
                  </div>
                  <div className="bg-surface-800 rounded-lg p-3">
                    <span className="text-xs text-surface-400">Resolution Rate</span>
                    <div className="mt-2 flex items-center justify-center h-16">
                      <span className="text-3xl font-bold text-emerald-400">87%</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 border-y border-surface-200 dark:border-surface-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, i) => (
              <motion.div key={stat.label} className="text-center" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
                <div className="text-3xl sm:text-4xl font-extrabold gradient-text">{stat.value}</div>
                <div className="text-sm text-surface-500 dark:text-surface-400 mt-1">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 sm:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div className="text-center mb-16" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 className="text-fluid-3xl font-bold mb-4">Everything you need to <span className="gradient-text">ship quality</span></h2>
            <p className="text-surface-600 dark:text-surface-400 max-w-2xl mx-auto">Powerful tools designed for modern development teams to find, track, and fix bugs faster.</p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <motion.div key={feature.title} className="card p-6 group hover:border-primary-300 dark:hover:border-primary-800" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
                <div className="w-12 h-12 rounded-xl bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center mb-4 group-hover:bg-primary-100 dark:group-hover:bg-primary-900/30 transition-colors">
                  <feature.icon className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-surface-600 dark:text-surface-400">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 relative overflow-hidden">
        <div className="absolute inset-0 gradient-primary opacity-90"></div>
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 className="text-fluid-3xl font-bold mb-4">Ready to improve your website quality?</h2>
            <p className="text-lg text-white/80 mb-8 max-w-2xl mx-auto">Join thousands of development teams using BugFinder to ship better products.</p>
            <Link to="/register" className="inline-flex items-center gap-2 px-8 py-3 bg-white text-primary-600 font-semibold rounded-xl hover:bg-white/90 transition-all shadow-lg">
              Get Started Free <ArrowRightIcon className="w-4 h-4" />
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
