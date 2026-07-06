import { motion } from 'framer-motion';
import { EnvelopeIcon, PhoneIcon, MapPinIcon } from '@heroicons/react/24/outline';
import { useState } from 'react';
import toast from 'react-hot-toast';

export default function Contact() {
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setLoading(false);
    toast.success('Message sent successfully! We will get back to you soon.');
    (e.target as HTMLFormElement).reset();
  };

  return (
    <div className="py-20 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl -z-10"></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div className="text-center mb-16" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-fluid-4xl font-extrabold mb-4">Get in <span className="gradient-text">Touch</span></h1>
          <p className="text-lg text-surface-600 dark:text-surface-400 max-w-2xl mx-auto">Have questions about BugFinder? Our team is here to help you build better software.</p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-10 max-w-6xl mx-auto">
          <motion.div className="lg:col-span-1 space-y-6" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
            <div className="card p-6 flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center flex-shrink-0">
                <EnvelopeIcon className="w-5 h-5 text-primary-600 dark:text-primary-400" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">Email Us</h3>
                <p className="text-sm text-surface-500 mb-2">Our friendly team is here to help.</p>
                <a href="mailto:support@bugfinder.dev" className="text-sm font-medium text-primary-600 hover:text-primary-700">support@bugfinder.dev</a>
              </div>
            </div>

            <div className="card p-6 flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center flex-shrink-0">
                <MapPinIcon className="w-5 h-5 text-primary-600 dark:text-primary-400" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">Office</h3>
                <p className="text-sm text-surface-500 mb-2">Come say hello at our office HQ.</p>
                <address className="text-sm font-medium text-surface-900 dark:text-white not-italic">
                  100 Innovation Drive<br />San Francisco, CA 94103
                </address>
              </div>
            </div>

            <div className="card p-6 flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center flex-shrink-0">
                <PhoneIcon className="w-5 h-5 text-primary-600 dark:text-primary-400" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">Phone</h3>
                <p className="text-sm text-surface-500 mb-2">Mon-Fri from 8am to 5pm.</p>
                <a href="tel:+15550000000" className="text-sm font-medium text-primary-600 hover:text-primary-700">+1 (555) 000-0000</a>
              </div>
            </div>
          </motion.div>

          <motion.div className="lg:col-span-2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
            <form onSubmit={handleSubmit} className="card p-8">
              <div className="grid sm:grid-cols-2 gap-6 mb-6">
                <div>
                  <label htmlFor="firstName" className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">First Name</label>
                  <input type="text" id="firstName" required className="input-base" placeholder="Jane" />
                </div>
                <div>
                  <label htmlFor="lastName" className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">Last Name</label>
                  <input type="text" id="lastName" required className="input-base" placeholder="Doe" />
                </div>
              </div>

              <div className="mb-6">
                <label htmlFor="email" className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">Email</label>
                <input type="email" id="email" required className="input-base" placeholder="jane@example.com" />
              </div>

              <div className="mb-6">
                <label htmlFor="subject" className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">Subject</label>
                <select id="subject" className="input-base" required>
                  <option value="">Select a topic</option>
                  <option value="sales">Sales Inquiry</option>
                  <option value="support">Technical Support</option>
                  <option value="billing">Billing Question</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="mb-6">
                <label htmlFor="message" className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">Message</label>
                <textarea id="message" rows={4} required className="input-base resize-none" placeholder="How can we help you?"></textarea>
              </div>

              <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3">
                {loading ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
