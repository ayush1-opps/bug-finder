# Documentation

Welcome to the BugFinder platform documentation.

## Architecture

BugFinder uses a modern MERN-like stack:
- **MongoDB**: NoSQL database for flexible data modeling.
- **Express.js / Node.js**: REST API backend with middleware pattern.
- **React 19 / Vite**: Fast, modern frontend SPA.
- **Nginx**: Reverse proxy to route traffic between frontend and backend.

## Folder Structure

### Root Directory
- `/backend`: Node.js API server
- `/frontend`: React SPA
- `/documentation`: Documentation files
- `docker-compose.yml`: Docker services orchestration
- `nginx.conf`: Root reverse proxy configuration

### Backend Structure (`/backend/src/`)
- `config/`: Setup for database, logging, env vars, etc.
- `controllers/`: Request handling logic
- `middleware/`: Express middleware (auth, RBAC, validation)
- `models/`: Mongoose schemas
- `routes/`: API endpoint definitions
- `services/`: Complex business logic (emails, analysis, reports)
- `utils/`: Helper functions and seed scripts

### Frontend Structure (`/frontend/src/`)
- `components/`: Reusable UI components
- `layouts/`: Page layouts (Auth, Dashboard, Main)
- `pages/`: Route components
- `services/`: API client and endpoints
- `stores/`: Zustand state management
- `styles/`: TailwindCSS global styles
- `types/`: TypeScript definitions

## Data Flow
1. User interacts with Frontend UI
2. Zustand state updates (if applicable)
3. React Query makes Axios HTTP request
4. Nginx routes request to Backend API
5. Express Router -> Middleware -> Controller -> Service -> Model
6. MongoDB processes data and returns
7. Response flows back up to Frontend
