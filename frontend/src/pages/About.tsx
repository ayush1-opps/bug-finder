import { motion } from 'framer-motion';

const team = [
  { name: 'Sarah Chen', role: 'CEO & Co-founder', bio: 'Former engineering lead at Google. 15+ years in software quality.' },
  { name: 'Marcus Rivera', role: 'CTO', bio: 'Open source contributor. Built testing tools used by Fortune 500 companies.' },
  { name: 'Elena Kowalski', role: 'Head of Product', bio: 'UX expert passionate about making complex tools simple and beautiful.' },
  { name: 'James Okonkwo', role: 'Lead Engineer', bio: 'Full-stack engineer with expertise in React, Node.js, and cloud architecture.' },
];

const values = [
  { title: 'Quality First', desc: 'We believe every user deserves a bug-free experience. Our tools help teams catch issues before they reach production.' },
  { title: 'Developer Experience', desc: 'Built by developers, for developers. Every feature is designed to integrate seamlessly into existing workflows.' },
  { title: 'Transparency', desc: 'Open pricing, clear documentation, and honest communication. No hidden fees or surprise limitations.' },
  { title: 'Continuous Innovation', desc: 'We ship updates weekly, driven by user feedback and the latest advances in web analysis technology.' },
];

export default function About() {
  return (
    <div className="py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div className="text-center mb-16" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-fluid-4xl font-extrabold mb-4">About <span className="gradient-text">BugFinder</span></h1>
          <p className="text-lg text-surface-600 dark:text-surface-400 max-w-2xl mx-auto">We're on a mission to help development teams build better websites by making bug tracking and quality assurance effortless.</p>
        </motion.div>

        {/* Values */}
        <div className="grid md:grid-cols-2 gap-6 mb-20">
          {values.map((v, i) => (
            <motion.div key={v.title} className="card p-6" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
              <h3 className="text-lg font-semibold mb-2">{v.title}</h3>
              <p className="text-sm text-surface-600 dark:text-surface-400">{v.desc}</p>
            </motion.div>
          ))}
        </div>

        {/* Team */}
        <motion.div className="text-center mb-12" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
          <h2 className="text-fluid-3xl font-bold mb-4">Meet the <span className="gradient-text">Team</span></h2>
        </motion.div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {team.map((t, i) => (
            <motion.div key={t.name} className="card p-6 text-center" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
              <div className="w-20 h-20 rounded-full gradient-primary mx-auto mb-4 flex items-center justify-center">
                <span className="text-2xl font-bold text-white">{t.name.split(' ').map((n) => n[0]).join('')}</span>
              </div>
              <h3 className="font-semibold">{t.name}</h3>
              <p className="text-sm text-primary-600 dark:text-primary-400 mb-2">{t.role}</p>
              <p className="text-xs text-surface-500 dark:text-surface-400">{t.bio}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
