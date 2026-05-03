# Upwork Clone - Gig-First Freelancer Marketplace

This project is a freelance marketplace application that combines Upwork-style job request/proposal workflows with Fiverr/Bionluk-style gig/package purchasing inside a single MERN monorepo.

The main goal is to let users manage gigs, freelancer profiles, categories, job requests, comments, reviews/ratings, messages, payments, and contracts through one full-stack architecture.

## Quick Summary

- `apps/client`: React + Vite frontend application.
- `apps/server`: Express + Mongoose REST API.
- `packages/shared`: Shared role, permission, and platform constants used by both client and server.
- The frontend focuses on a gig-first marketplace experience.
- The backend is modular and follows controller, service, repository, model, route, and validation layers.
- Authentication uses JWT access tokens, refresh tokens, secure cookie support, and token refresh flow.
- The role system is intentionally simplified to one general `user` role for now; this user receives all permissions.

## Tech Stack

**Frontend**
- React 18
- Vite
- React Router
- TanStack Query
- Zustand
- React Hook Form
- Zod
- Tailwind CSS

**Backend**
- Node.js
- Express
- MongoDB
- Mongoose
- JWT
- Zod validation
- Socket.io foundation
- Helmet, CORS, rate limiting

**Monorepo**
- npm workspaces
- `apps/*`
- `packages/*`

## Project Structure

```text
upwork-clone/
  apps/
    client/
      src/
        app/
        features/
        shared/
        state/
    server/
      src/
        config/
        database/
        docs/
        events/
        jobs/
        middlewares/
        models/
        modules/
        routes/
        sockets/
        utils/
  packages/
    shared/
      src/
        constants/
```

## Core Modules

### Marketplace

The application is designed around a gig-first experience. The homepage and public browsing flows revolve around gig cards, freelancer cards, and category showcases.

Supported public areas:
- Home page
- Gigs listing
- Gig detail
- Freelancer listing
- Freelancer profile
- Job Requests / Projects
- Category filtering

### Gigs

The gig system is a Fiverr/Bionluk-like ready-to-buy service flow.

Supported features:
- Gig listing
- Gig detail page
- Basic, Standard, Premium package structure
- Starting price
- Delivery time
- Review list
- Comment section
- Checkout redirect
- Seller profile link

### Job Requests

The Projects module is preserved as an Upwork-like job request flow.

Supported features:
- Job feed
- Job detail
- Job create/publish
- Proposal/apply flow
- Client information
- Client history section
- Infrastructure for marketplace actions such as save/flag

### Categories

The category system is the core taxonomy layer for gigs, jobs, and marketplace filters.

The Category model supports:
- `name`
- `slug`
- `description`
- `icon`
- `imageUrl`
- `parentId`
- `type`
- `sortOrder`
- `isActive`
- `metadata`

The category management screen supports create, update, and archive flows.

### Comments

The comment system is separate from the review system. Reviews are used only for ratings after completed contracts/orders; comments are general user comments displayed on gig, freelancer, and category pages.

Supported entity types:
- `gig`
- `freelancer`
- `category`

Comment features:
- Public comment listing
- Authenticated comment creation
- Comment update
- Soft delete/archive
- Field-level validation errors
- Rate limiting
- Audit logging
- Notification foundation
- Reusable `CommentSection`

Backend endpoints:

```text
GET    /api/v1/comments/:entityType/:entityId
POST   /api/v1/comments
PATCH  /api/v1/comments/:commentId
DELETE /api/v1/comments/:commentId
```

### Reviews

The review system works only after a completed contract/order. A user can submit a review only for a completed contract or gig order.

Review features:
- Review opportunity listing
- Review submission
- Duplicate review prevention
- Gig review list
- Freelancer profile review list
- Private feedback hiding
- `ratingAverage` and `reviewCount` updates
- Profile rating metric updates

Backend endpoints:

```text
GET  /api/v1/reviews/me
GET  /api/v1/reviews/opportunities
GET  /api/v1/reviews/user/:userId
GET  /api/v1/reviews/gig/:gigId
POST /api/v1/reviews
```

### Contracts and Payments

The Contract module is used to create contracts after a gig order or project proposal.

Supported flows:
- Contract detail
- Active/completed state transition
- Escrow release simulation
- Contract creation after checkout
- Completed state required to start the review flow

### Messages and Notifications

Messaging and notification modules are prepared to connect with marketplace workflows.

Use cases:
- Seller messaging
- Contract/gig context
- Review/comment notifications
- System alerts

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create environment files:

```bash
cp apps/server/.env.example apps/server/.env
cp apps/client/.env.example apps/client/.env
```

3. Check the required values in `apps/server/.env`:

```env
PORT=5001
HOST=127.0.0.1
CLIENT_URL=http://localhost:5173
CLIENT_URLS=http://localhost:5173,http://localhost:5174,http://127.0.0.1:5173,http://127.0.0.1:5174
MONGODB_URI=mongodb://127.0.0.1:27017/freelancer-marketplace
JWT_ACCESS_SECRET=change-me-access-secret
JWT_REFRESH_SECRET=change-me-refresh-secret
COOKIE_SECURE=false
ACCESS_TOKEN_TTL=15m
REFRESH_TOKEN_TTL=7d
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=200
SWAGGER_SERVER_URL=http://localhost:5001
NODE_ENV=development
```

4. Check the API URL in `apps/client/.env`:

```env
VITE_API_BASE_URL=http://127.0.0.1:5001/api/v1
```

5. Start the application:

```bash
npm run dev
```

Default URLs:

```text
Frontend: http://localhost:5173
Backend:  http://127.0.0.1:5001/api/v1
Health:   http://127.0.0.1:5001/api/v1/health
Docs:     http://127.0.0.1:5001/api/v1/docs
```

## Scripts

At the root level:

```bash
npm run dev
npm run dev:client
npm run dev:server
npm run build
npm run lint
```

Per workspace:

```bash
npm run dev --workspace client
npm run dev --workspace server
npm run build --workspace client
npm run build --workspace server
npm run build --workspace @upwork-clone/shared
```

## API Standards

Backend response format:

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {},
  "errors": null,
  "meta": null,
  "pagination": null,
  "timestamp": "2026-05-03T00:00:00.000Z"
}
```

Validation errors are returned by field:

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "fieldErrors": {
      "body": "Comment must be at least 2 characters."
    },
    "details": []
  }
}
```

The frontend `httpClient` catches these errors as `error.fieldErrors`.

## Important API Endpoints

```text
Auth:
POST /api/v1/auth/register
POST /api/v1/auth/login
POST /api/v1/auth/refresh
GET  /api/v1/auth/me

Gigs:
GET  /api/v1/gigs
GET  /api/v1/gigs/:gigId
POST /api/v1/gigs/:gigId/purchase

Projects / Jobs:
GET  /api/v1/projects
GET  /api/v1/projects/:projectId
POST /api/v1/projects

Categories:
GET    /api/v1/categories
GET    /api/v1/categories/:categoryId
POST   /api/v1/categories
PATCH  /api/v1/categories/:categoryId
DELETE /api/v1/categories/:categoryId

Comments:
GET    /api/v1/comments/:entityType/:entityId
POST   /api/v1/comments
PATCH  /api/v1/comments/:commentId
DELETE /api/v1/comments/:commentId

Reviews:
GET  /api/v1/reviews/me
GET  /api/v1/reviews/opportunities
GET  /api/v1/reviews/user/:userId
GET  /api/v1/reviews/gig/:gigId
POST /api/v1/reviews

Contracts:
GET  /api/v1/contracts/:contractId
POST /api/v1/contracts/:contractId/complete

Messages:
GET  /api/v1/messages
POST /api/v1/messages

Notifications:
GET /api/v1/notifications
```

## Frontend Data Flow

The frontend uses TanStack Query for server state.

Example query key strategies:

```text
["gigs", "list", filters]
["gig", "detail", gigId]
["profiles", "list", filters]
["profile", "public", profileId]
["reviews", "gig", gigId]
["reviews", "opportunities"]
["comments", entityType, entityId]
["categories", "list", filters]
```

Related query caches are invalidated after mutations.

Examples:
- After comment creation: `["comments", entityType, entityId]`
- After review submission: `reviews`, `gig`, `gigs`, `profile`, `profiles`, `home`
- After category create/update/delete: `categories`

## Seed Data

Seed payloads live in:

```text
apps/server/src/database/seed-data.js
```

This file does not automatically insert data. It is a source payload for demo data, test scripts, or migration flows.

Seed coverage includes:
- Demo users
- Categories
- Skills
- Freelancer profile
- Client profile
- Projects
- Gigs
- Proposals
- Contracts
- Payments
- Wallet
- Messages
- Reviews
- Comments
- Reports

## Common Issues

### CORS error

Symptom:

```text
No Access-Control-Allow-Origin header is present
```

Fix:
- Add the frontend port to `CLIENT_URLS` in the server `.env`.
- Vite may use `5173` or `5174`.
- Restart the server.

### Port already in use

Symptom:

```text
EADDRINUSE: address already in use 127.0.0.1:5001
```

Fix:
- Stop the old backend process running on the same port.
- Use `npm run dev:client` to run only the frontend.
- Use `npm run dev:server` to run only the backend.

### Validation failed

This usually happens when the frontend payload does not match the backend Zod schema.

Check:
- Are ObjectId fields valid 24-character MongoDB ObjectIds?
- Are required fields empty?
- Is the `entityType` enum value correct?
- Does the form payload use the same field names as the backend schema?

### Review opportunity not visible

Reviews are available only for completed contracts/orders.

Check:
- Is the contract status `completed`?
- Has a review already been submitted for the same contract?
- Is the user a participant in the contract?

### Rate limit

Symptom:

```text
Too many API requests
```

Fix:
- Wait briefly or restart the dev server.
- You can increase `RATE_LIMIT_MAX_REQUESTS` in `.env` for development.

## Security Notes

- Real JWT secrets and MongoDB connection strings should never be committed to the repository.
- `.env.example` should not contain production secrets.
- Use `COOKIE_SECURE=true` in production.
- Real payment, payout, and escrow flows must verify provider webhooks.

## Build Verification

To build all workspace packages:

```bash
npm run build
```

Expected result:

```text
shared build complete
server build complete
vite build success
```

## Development Notes

- Backend business rules should live in the service layer.
- Controllers should only manage request/response handling.
- Repositories should abstract database queries.
- Frontend API calls should go through `httpClient`.
- Avoid hardcoded mock data; show empty states when the backend is empty.
- Do not mix review and comment domains.
- Comments are general page comments; reviews are rating records after completed contracts.

## Current Status

This repo currently provides a working foundation for a gig-first freelance marketplace:

- Gig showcase
- Freelancer profiles
- Category management
- Preserved job request flows
- Review/rating system
- Comment system
- Contract and checkout flows
- Auth and token refresh
- Admin/moderation foundation
- Production-oriented modular backend architecture

