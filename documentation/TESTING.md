# Testing Guide

BugFinder uses a comprehensive testing strategy.

## Tech Stack
- Backend: Jest, Supertest
- Frontend: Vitest, React Testing Library
- E2E: Cypress (Configurable)

## Running Backend Tests

Navigate to the backend directory:
```bash
cd backend
```

Run unit and integration tests:
```bash
npm run test
```

Run tests in watch mode during development:
```bash
npm run test:watch
```

Run tests with coverage reporting:
```bash
npm run test:coverage
```

## Running Frontend Tests

Navigate to the frontend directory:
```bash
cd frontend
```

Run tests using Vitest:
```bash
npm run test
```

Run tests in UI mode:
```bash
npm run test:ui
```

Run tests with coverage reporting:
```bash
npm run coverage
```

## Continuous Integration

Tests are automatically run on every push and pull request to the `main` branch via GitHub Actions. See `.github/workflows/ci.yml` for details.
