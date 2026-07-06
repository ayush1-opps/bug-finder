import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { CheckIcon } from '@heroicons/react/24/solid';

const plans = [
  { name: 'Starter', price: 0, period: 'Free forever', desc: 'For individual developers', features: ['3 Projects', '50 Bug Reports/mo', 'Basic Analytics', 'Email Support', 'Website Analyzer (5/mo)', 'CSV Export'], cta: 'Get Started', popular: false },
  { name: 'Pro', price: 29, period: '/month', desc: 'For growing teams', features: ['Unlimited Projects', 'Unlimited Bug Reports', 'Advanced Analytics', 'Priority Support', 'Website Analyzer (Unlimited)', 'PDF & CSV Export', 'Team Collaboration (10)', 'Custom Roles', 'API Access', 'Activity Logs'], cta: 'Start Free Trial', popular: true },
  { name: 'Enterprise', price: 99, period: '/month', desc: 'For large organizations', features: ['Everything in Pro', 'Unlimited Team Members', 'SSO & SAML', 'Custom Integrations', 'Dedicated Support', 'SLA Guarantee', 'On-premise Option', 'Custom Reports', 'Audit Logs', 'Advanced Security'], cta: 'Contact Sales', popular: false },
];

export default function Pricing() {
  return (
    <div className="py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div className="text-center mb-16" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-fluid-4xl font-extrabold mb-4">Simple, transparent <span className="gradient-text">pricing</span></h1>
          <p className="text-lg text-surface-600 dark:text-surface-400">Start free and scale as your team grows.</p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {plans.map((plan, i) => (
            <motion.div key={plan.name} className={`card p-8 flex flex-col relative ${plan.popular ? 'border-primary-500 dark:border-primary-500 shadow-xl shadow-primary-500/10 scale-105' : ''}`} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 gradient-primary text-white text-xs font-bold rounded-full">Most Popular</div>
              )}
              <h3 className="text-xl font-bold mb-1">{plan.name}</h3>
              <p className="text-sm text-surface-500 mb-4">{plan.desc}</p>
              <div className="mb-6">
                <span className="text-4xl font-extrabold">${plan.price}</span>
                <span className="text-surface-500 ml-1">{plan.period}</span>
              </div>
              <ul className="space-y-3 mb-8 flex-1">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm">
                    <CheckIcon className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <span className="text-surface-600 dark:text-surface-400">{f}</span>
                  </li>
                ))}
              </ul>
              <Link to="/register" className={`${plan.popular ? 'btn-primary' : 'btn-secondary'} w-full justify-center`}>{plan.cta}</Link>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
