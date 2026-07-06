# BugFinder & Improvement Platform

![BugFinder Dashboard](https://via.placeholder.com/1200x600/6366f1/ffffff?text=BugFinder+Platform)

BugFinder is a complete, enterprise-ready website bug tracking, analysis, and improvement platform. It provides development teams with the tools they need to track bugs, manage projects, and analyze website quality.

## Features

- **Advanced Bug Tracking**: Create, assign, and track bugs with priority, severity, and activity timelines.
- **Website Analyzer**: Instant analysis of SEO, accessibility, performance, and security headers.
- **Analytics Dashboard**: Real-time charts and metrics to monitor bug trends and team performance.
- **Project Management**: Create projects, set milestones, track progress, and manage teams.
- **Report Generation**: Export professional bug and project reports to PDF and CSV.
- **Role-Based Access Control**: Admin, Manager, Developer, and Tester roles.
- **Modern UI**: Built with React 19, TailwindCSS, and Framer Motion for a stunning user experience.

## Tech Stack

### Frontend
- React 19 (Vite)
- TypeScript
- TailwindCSS v3
- Framer Motion
- React Router DOM
- Zustand (State Management)
- React Query (Data Fetching)
- React Hook Form + Zod (Validation)
- Chart.js (Data Visualization)

### Backend
- Node.js & Express.js
- TypeScript
- MongoDB & Mongoose
- JWT Authentication
- Bcrypt (Password Hashing)
- Winston (Logging)
- Zod (Schema Validation)

### DevOps
- Docker & Docker Compose
- Nginx Reverse Proxy
- GitHub Actions CI/CD

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB
- Docker (optional, for containerized deployment)

### Local Development

1. Clone the repository and install dependencies:
   ```bash
   npm run setup
   ```
   *Note: Or run `npm install` inside both `/frontend` and `/backend` directories manually.*

2. Set up environment variables:
   Copy `.env.example` to `.env` in the root directory and update the variables.

3. Seed the database (optional):
   ```bash
   cd backend && npm run seed
   ```

4. Start the development servers:
   ```bash
   # In terminal 1 (Backend)
   cd backend && npm run dev
   
   # In terminal 2 (Frontend)
   cd frontend && npm run dev
   ```

### Docker Deployment

1. Make sure your `.env` file is configured correctly.
2. Build and start the containers:
   ```bash
   docker-compose up --build -d
   ```
3. The platform will be available at `http://localhost`.

## Documentation

Detailed documentation can be found in the `/documentation` folder:
- [Architecture & Folder Structure](documentation/README.md)
- [Deployment Guide](documentation/DEPLOYMENT.md)
- [Testing Guide](documentation/TESTING.md)
- [Changelog](CHANGELOG.md)

## License

This project is proprietary and confidential. Unauthorized copying of this file, via any medium, is strictly prohibited.
