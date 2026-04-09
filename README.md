# Parking System

A modern parking reservation platform with a React frontend and Node.js backend.

## Project structure

- `backend/` — Express API, MongoDB models, authentication, booking and parking routes.
- `frontend/` — React app built with Vite, responsive UI and customer/owner workflows.

## Local setup

1. Install backend dependencies:
   ```bash
   cd backend
   npm install
   ```

2. Install frontend dependencies:
   ```bash
   cd ../frontend
   npm install
   ```

3. Create a backend environment file:
   ```bash
   cp backend/.env.example backend/.env
   ```

4. Run backend and frontend separately:
   ```bash
   cd backend
   npm run dev
   ```

   In another terminal:
   ```bash
   cd frontend
   npm run dev
   ```

5. Open the frontend URL shown by Vite.

## Deploying to Render

- Create a Web Service for `backend/` with `node backend/server.js` and environment variables:
  - `MONGO_URI`
  - `JWT_SECRET`
- Create a Static Site for `frontend/` with build command `npm install && npm run build` and publish directory `dist`.

Alternatively, render the backend and frontend from one monorepo using Render's YAML file.
