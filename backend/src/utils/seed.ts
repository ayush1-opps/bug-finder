import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import { User } from '../models/User';
import { Project } from '../models/Project';
import { Bug } from '../models/Bug';
import { Settings } from '../models/Settings';
import { Notification } from '../models/Notification';
import { env } from '../config/env';

const seed = async () => {
  try {
    await mongoose.connect(env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await Promise.all([User.deleteMany({}), Project.deleteMany({}), Bug.deleteMany({}), Settings.deleteMany({}), Notification.deleteMany({})]);
    console.log('Cleared existing data');

    // Create users
    const admin = await User.create({ firstName: 'Admin', lastName: 'User', email: env.ADMIN_EMAIL, password: env.ADMIN_PASSWORD, role: 'admin', isVerified: true, bio: 'Platform administrator', company: 'BugFinder Inc.' });
    const dev1 = await User.create({ firstName: 'Alice', lastName: 'Johnson', email: 'alice@bugfinder.dev', password: 'Developer@123', role: 'developer', isVerified: true, bio: 'Senior Frontend Developer', company: 'TechCorp' });
    const dev2 = await User.create({ firstName: 'Bob', lastName: 'Smith', email: 'bob@bugfinder.dev', password: 'Developer@123', role: 'developer', isVerified: true, bio: 'Backend Engineer', company: 'TechCorp' });
    const tester = await User.create({ firstName: 'Carol', lastName: 'Williams', email: 'carol@bugfinder.dev', password: 'Tester@123', role: 'tester', isVerified: true, bio: 'QA Lead', company: 'QualityFirst' });
    const manager = await User.create({ firstName: 'David', lastName: 'Brown', email: 'david@bugfinder.dev', password: 'Manager@123', role: 'manager', isVerified: true, bio: 'Engineering Manager', company: 'TechCorp' });
    console.log('Created 5 users');

    // Create settings for all users
    for (const user of [admin, dev1, dev2, tester, manager]) {
      await Settings.create({ user: user._id });
    }

    // Create projects
    const project1 = await Project.create({
      name: 'E-Commerce Platform', description: 'A modern e-commerce platform with React and Node.js. Includes product catalog, shopping cart, payment integration, and admin dashboard.',
      url: 'https://example-ecommerce.com', status: 'active', owner: manager._id, team: [manager._id, dev1._id, dev2._id, tester._id], priority: 'high', progress: 65,
      tags: ['react', 'node.js', 'mongodb', 'stripe'], startDate: new Date('2025-01-15'),
      milestones: [
        { title: 'MVP Launch', description: 'Core shopping features', dueDate: new Date('2025-06-01'), completed: true },
        { title: 'Payment Integration', description: 'Stripe & PayPal', dueDate: new Date('2025-08-01'), completed: true },
        { title: 'Admin Dashboard', description: 'Order management', dueDate: new Date('2025-10-01'), completed: false },
        { title: 'Mobile Optimization', description: 'Responsive design', dueDate: new Date('2025-12-01'), completed: false },
      ],
    });

    const project2 = await Project.create({
      name: 'Healthcare Portal', description: 'Patient management system with appointment scheduling, medical records, and telemedicine capabilities.',
      url: 'https://example-healthcare.com', status: 'active', owner: manager._id, team: [manager._id, dev1._id, tester._id], priority: 'critical', progress: 40,
      tags: ['react', 'express', 'postgresql', 'hipaa'], startDate: new Date('2025-03-01'),
      milestones: [
        { title: 'Patient Portal', description: 'Login and profile management', dueDate: new Date('2025-07-01'), completed: true },
        { title: 'Appointment System', description: 'Booking and scheduling', dueDate: new Date('2025-09-01'), completed: false },
        { title: 'Telemedicine', description: 'Video consultations', dueDate: new Date('2026-01-01'), completed: false },
      ],
    });

    const project3 = await Project.create({
      name: 'Analytics Dashboard', description: 'Real-time analytics dashboard for monitoring business metrics and KPIs.',
      url: 'https://example-analytics.com', status: 'active', owner: dev1._id, team: [dev1._id, dev2._id], priority: 'medium', progress: 80,
      tags: ['vue', 'python', 'elasticsearch'], startDate: new Date('2025-02-01'),
      milestones: [
        { title: 'Data Pipeline', description: 'ETL processes', dueDate: new Date('2025-05-01'), completed: true },
        { title: 'Dashboard UI', description: 'Charts and visualizations', dueDate: new Date('2025-07-01'), completed: true },
        { title: 'Real-time Updates', description: 'WebSocket integration', dueDate: new Date('2025-09-01'), completed: false },
      ],
    });
    console.log('Created 3 projects');

    // Create bugs
    const bugs = [
      { title: 'Login form not validating email format', description: 'The login form accepts invalid email formats like "test@" without showing an error message.', status: 'open', priority: 'high', severity: 'major', category: 'functionality', project: project1._id, reporter: tester._id, assignee: dev1._id, labels: ['auth', 'validation'], stepsToReproduce: '1. Go to login page\n2. Enter "test@" as email\n3. Click submit', expectedBehavior: 'Should show validation error', actualBehavior: 'Form submits without validation', environment: { browser: 'Chrome 120', os: 'Windows 11', device: 'Desktop', screenResolution: '1920x1080', url: '/login' } },
      { title: 'Shopping cart total miscalculation with discounts', description: 'When applying a percentage discount code, the total amount is calculated incorrectly for items with quantities > 1.', status: 'in-progress', priority: 'critical', severity: 'critical', category: 'functionality', project: project1._id, reporter: tester._id, assignee: dev2._id, labels: ['cart', 'payments', 'urgent'] },
      { title: 'Product images not loading on mobile', description: 'Product listing page shows broken image icons on mobile devices (iOS Safari and Chrome Android).', status: 'open', priority: 'high', severity: 'major', category: 'ui', project: project1._id, reporter: dev1._id, assignee: null, labels: ['mobile', 'images'] },
      { title: 'Checkout page has no ARIA labels', description: 'The checkout form lacks proper ARIA labels making it inaccessible for screen readers.', status: 'open', priority: 'medium', severity: 'major', category: 'accessibility', project: project1._id, reporter: tester._id, assignee: dev1._id, labels: ['a11y', 'forms'] },
      { title: 'SEO: Missing meta descriptions on product pages', description: 'Product detail pages are missing meta description tags, affecting search engine rankings.', status: 'resolved', priority: 'medium', severity: 'minor', category: 'seo', project: project1._id, reporter: manager._id, assignee: dev1._id, labels: ['seo'], resolvedAt: new Date() },
      { title: 'Slow page load on product listing (>3s)', description: 'Product listing page takes over 3 seconds to load due to unoptimized images and API calls.', status: 'open', priority: 'high', severity: 'major', category: 'performance', project: project1._id, reporter: tester._id, assignee: dev2._id, labels: ['performance', 'optimization'] },
      { title: 'Patient search returns incorrect results', description: 'Searching for patients by name returns unrelated results when the name contains special characters.', status: 'open', priority: 'critical', severity: 'blocker', category: 'functionality', project: project2._id, reporter: tester._id, assignee: dev1._id, labels: ['search', 'data'] },
      { title: 'Appointment calendar timezone issues', description: 'Appointment times are displayed in UTC instead of the user\'s local timezone.', status: 'in-progress', priority: 'high', severity: 'critical', category: 'functionality', project: project2._id, reporter: dev1._id, assignee: dev1._id, labels: ['calendar', 'timezone'] },
      { title: 'Medical records PDF export broken', description: 'Attempting to export patient medical records as PDF results in a blank document.', status: 'open', priority: 'high', severity: 'major', category: 'functionality', project: project2._id, reporter: tester._id, assignee: null, labels: ['export', 'pdf'] },
      { title: 'Dashboard charts not responsive', description: 'Chart.js visualizations overflow their containers on tablet-sized screens.', status: 'resolved', priority: 'medium', severity: 'minor', category: 'ui', project: project3._id, reporter: dev2._id, assignee: dev2._id, labels: ['responsive', 'charts'], resolvedAt: new Date() },
      { title: 'Real-time WebSocket disconnects after 5 min', description: 'WebSocket connection drops after approximately 5 minutes of inactivity, requiring manual page refresh.', status: 'open', priority: 'high', severity: 'major', category: 'functionality', project: project3._id, reporter: dev1._id, assignee: dev2._id, labels: ['websocket', 'realtime'] },
      { title: 'Missing CSP headers on all pages', description: 'Content Security Policy headers are not set, exposing the application to XSS attacks.', status: 'open', priority: 'critical', severity: 'critical', category: 'security', project: project1._id, reporter: tester._id, assignee: dev2._id, labels: ['security', 'headers'] },
    ];

    await Bug.insertMany(bugs);
    console.log('Created 12 bugs');

    // Create notifications
    await Notification.insertMany([
      { recipient: dev1._id, sender: tester._id, type: 'bug_assigned', title: 'Bug Assigned', message: 'You have been assigned to: Login form not validating email format', link: '/bugs', isRead: false },
      { recipient: dev2._id, sender: tester._id, type: 'bug_assigned', title: 'Bug Assigned', message: 'You have been assigned to: Shopping cart total miscalculation', link: '/bugs', isRead: false },
      { recipient: manager._id, sender: admin._id, type: 'system', title: 'Welcome to BugFinder', message: 'Your account has been set up. Start by creating a project.', link: '/dashboard', isRead: true },
      { recipient: dev1._id, sender: manager._id, type: 'project_invited', title: 'Project Invitation', message: 'You have been invited to: Healthcare Portal', link: '/projects', isRead: true },
    ]);
    console.log('Created notifications');

    console.log('\n✅ Database seeded successfully!\n');
    console.log('Sample Accounts:');
    console.log('─────────────────────────────────────');
    console.log(`Admin:     ${env.ADMIN_EMAIL} / ${env.ADMIN_PASSWORD}`);
    console.log('Developer: alice@bugfinder.dev / Developer@123');
    console.log('Developer: bob@bugfinder.dev / Developer@123');
    console.log('Tester:    carol@bugfinder.dev / Tester@123');
    console.log('Manager:   david@bugfinder.dev / Manager@123');
    console.log('─────────────────────────────────────\n');

    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
};

seed();
