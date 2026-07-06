# Deployment Guide

This guide explains how to deploy the BugFinder platform to production.

## Docker Deployment (Recommended)

The easiest way to deploy BugFinder is using the provided Docker Compose configuration.

### 1. Server Requirements
- Minimum 2GB RAM (4GB recommended)
- 2 CPU Cores
- Ubuntu 20.04/22.04 or similar Linux distribution
- Docker & Docker Compose installed

### 2. Setup
Clone the repository to your server:
```bash
git clone https://github.com/your-org/bugfinder.git
cd bugfinder
```

Create and configure your environment variables:
```bash
cp .env.example .env
nano .env # Edit with your production values
```

Make sure to set strong values for `JWT_SECRET` and `JWT_REFRESH_SECRET`.

### 3. Launch
Build and start the containers in detached mode:
```bash
docker-compose up -d --build
```

### 4. Verification
Check the container logs to ensure everything started correctly:
```bash
docker-compose logs -f
```

## Manual Deployment

If you prefer to deploy without Docker, you will need to set up Node.js, MongoDB, and Nginx manually.

### 1. Database Setup
Install MongoDB on your server or use a managed service like MongoDB Atlas. Note the connection URI.

### 2. Backend Setup
```bash
cd backend
npm ci
npm run build
```
Configure your `.env` file in the backend directory.
Start the Node.js server using a process manager like PM2:
```bash
npm install -g pm2
pm2 start dist/index.js --name "bugfinder-api"
```

### 3. Frontend Setup
```bash
cd frontend
npm ci
npm run build
```
The built files will be in `frontend/dist`. You must configure a web server (like Nginx) to serve these static files and proxy API requests.

### 4. Nginx Configuration
Copy the provided `nginx.conf` and adjust it for your server. Make sure to proxy `/api` requests to your backend (usually running on port 5000).

## Environment Variables

| Variable | Description |
|----------|-------------|
| NODE_ENV | Should be `production` |
| PORT | Backend port (default 5000) |
| MONGODB_URI | Connection string for MongoDB |
| JWT_SECRET | Secret for signing access tokens |
| JWT_REFRESH_SECRET | Secret for signing refresh tokens |
| CLIENT_URL | URL of the frontend application |
| SMTP_* | Email configuration settings |
