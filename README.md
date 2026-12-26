# Parking Slot Booking System

A full-stack parking prototype with customer and owner workflows, vehicle-specific hourly prices, booking history and checkout. Built with **React, Node.js, Express and MongoDB**.

## What you can try

| User | Workflow |
| --- | --- |
| Customer | Register, browse parking locations, book a two- or four-wheeler space, view bookings and vacate a booking |
| Parking owner | Register as an owner, add a location with capacity and prices, view owned locations |

The frontend includes QR-based online-payment UI. Payment selection is recorded; **no payment-gateway settlement or webhook verification is implemented**.

## Architecture

```mermaid
flowchart TD
    UI[React and Vite] --> API[Express API]
    API --> Auth[JWT authentication]
    API --> Booking[Booking handlers]
    Auth --> Users[(Users)]
    Booking --> DB[(MongoDB bookings and parking)]
```

- `frontend/src/App.jsx`: customer and owner interface.
- `backend/routes/`: authentication, parking and booking API routes.
- `backend/handlers/booking.js`: booking authorization, validation and lifecycle.
- `backend/models/`: Mongoose schemas.
- `backend/test/`: offline handler and configuration tests.

## Run locally

Use Node.js 22 or newer, npm and a local MongoDB server or authorized MongoDB connection. Run each terminal from the **repository root** unless a `cd` command is shown.

1. Copy `backend/.env.example` to `backend/.env`. Replace the JWT placeholder with a random secret of at least 32 characters. Set `MONGO_URI` for your development database. The backend refuses to start without the JWT secret.
2. Start the backend in terminal 1:

   ```bash
   cd backend
   npm install
   npm run dev
   ```

3. Start the frontend in terminal 2:

   ```bash
   cd frontend
   npm ci
   npm run dev
   ```

4. Open `http://localhost:5173`. Vite forwards `/api` to the backend on port 4000. Register an owner and create a location, then register a customer to make a booking.

`backend/seed.js` clears users and parking records before seeding. It is not required for the walkthrough; never run it against a database you need to preserve.

## API overview

| Method | Path | Access |
| --- | --- | --- |
| POST | `/api/auth/register` | Registration |
| POST | `/api/auth/login` | Login |
| GET | `/api/parking` | Public locations |
| GET | `/api/parking/owner` | Owner's locations |
| POST | `/api/parking` | Owner creates a location |
| POST | `/api/booking` | Customer creates a booking |
| GET | `/api/booking/me` | Signed-in user's booking history |
| POST | `/api/booking/:id/vacate` | Booking's customer closes it |

Protected routes use `Authorization: Bearer <token>`.

## Tests

```bash
node --test backend/test/*.test.js
```

Tests use injected database doubles and cover ownership, invalid input, role restrictions, pricing, sequential duplicate checkout and error propagation. They do not require MongoDB or a JWT secret. They do not replace database integration, browser or concurrency tests.

## Deployment

`render.yaml` describes one Node service that builds the frontend and serves its `dist` directory from Express. Configure `MONGO_URI`, a strong `JWT_SECRET` and `NODE_ENV=production` in the hosting environment.

For separate frontend hosting, set `VITE_API_BASE` to the backend's HTTPS URL ending in `/api` **before building**. This variable is compiled into the frontend. Validate CORS and client routing for that deployment.

## Current limits and next steps

- Slot updates and booking creation/completion are separate database writes. Concurrent requests or partial failures can make availability inconsistent. Add transactions or an idempotent reservation design, then test competing requests against MongoDB.
- Checkout records the selected payment method; it does not prove payment.
- Owner registration is self-service; operator verification is not implemented.
- Add rate limiting, complete validation on auth/location routes, narrower production CORS, health checks and browser tests before public production use.
- This repository does not currently implement Django, demand prediction, EV charging allocation or a verified payment gateway.
