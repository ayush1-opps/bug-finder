import { motion } from 'framer-motion';
import { BugAntIcon, GlobeAltIcon, ChartBarIcon, ShieldCheckIcon, DocumentTextIcon, BoltIcon, UserGroupIcon, BeakerIcon, ClockIcon, PaintBrushIcon, CpuChipIcon, ArrowPathIcon } from '@heroicons/react/24/outline';

const features = [
  { icon: BugAntIcon, title: 'Advanced Bug Tracking', desc: 'Create, assign, and track bugs with priority levels, severity ratings, detailed history, file attachments, and activity timelines. Never lose track of an issue again.', color: 'bg-red-500' },
  { icon: GlobeAltIcon, title: 'Website Analyzer', desc: 'Enter any URL and get instant analysis of SEO, accessibility, performance, security headers, broken links, and image optimization issues.', color: 'bg-blue-500' },
  { icon: ChartBarIcon, title: 'Analytics Dashboard', desc: 'Visualize bug trends, resolution rates, team performance, and project health with interactive Chart.js charts and real-time data.', color: 'bg-emerald-500' },
  { icon: DocumentTextIcon, title: 'Report Generator', desc: 'Generate professional bug reports, improvement recommendations, and project summaries. Export to PDF, CSV, or Word format.', color: 'bg-purple-500' },
  { icon: ShieldCheckIcon, title: 'Security Audit', desc: 'Automatically check for missing security headers, CSP policies, HSTS configuration, and common vulnerabilities on any website.', color: 'bg-amber-500' },
  { icon: BoltIcon, title: 'Core Web Vitals', desc: 'Monitor LCP, FID, and CLS scores. Get actionable recommendations to improve your website performance scores.', color: 'bg-pink-500' },
  { icon: UserGroupIcon, title: 'Team Collaboration', desc: 'Invite team members, assign roles (Admin, Developer, Tester, Manager), and collaborate on bug fixes with comments and mentions.', color: 'bg-cyan-500' },
  { icon: BeakerIcon, title: 'Project Management', desc: 'Create projects, set milestones, track progress with Kanban boards, and manage your development workflow efficiently.', color: 'bg-indigo-500' },
  { icon: ClockIcon, title: 'Activity Timeline', desc: 'Complete audit trail of all changes, assignments, status updates, and comments. Know exactly who did what and when.', color: 'bg-teal-500' },
  { icon: PaintBrushIcon, title: 'Responsive Audit', desc: 'Check how websites look across different devices and screen sizes. Identify responsive design issues automatically.', color: 'bg-orange-500' },
  { icon: CpuChipIcon, title: 'Performance Analysis', desc: 'Analyze page load times, script counts, compression status, and resource optimization opportunities.', color: 'bg-rose-500' },
  { icon: ArrowPathIcon, title: 'Real-time Updates', desc: 'Get instant notifications when bugs are assigned, updated, or commented on. Stay in sync with your team effortlessly.', color: 'bg-violet-500' },
];

export default function Features() {
  return (
    <div className="py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div className="text-center mb-16" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-fluid-4xl font-extrabold mb-4">Powerful Features for <span className="gradient-text">Modern Teams</span></h1>
          <p className="text-lg text-surface-600 dark:text-surface-400 max-w-2xl mx-auto">Everything you need to find bugs, improve websites, and ship quality products faster.</p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <motion.div key={f.title} className="card p-6 hover:border-primary-300 dark:hover:border-primary-700 group" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}>
              <div className={`w-12 h-12 rounded-xl ${f.color} bg-opacity-10 flex items-center justify-center mb-4`}>
                <f.icon className="w-6 h-6 text-primary-600 dark:text-primary-400" />
              </div>
              <h3 className="text-lg font-semibold mb-2">{f.title}</h3>
              <p className="text-sm text-surface-600 dark:text-surface-400 leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
