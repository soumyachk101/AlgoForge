# AlgoForge

A production-grade coding practice platform. Solve algorithm problems in the browser, run your code against hidden test cases, track your progress.

## Stack

- **Client** — Next.js 15 (App Router, RSC) · React 19 · Tailwind · Radix UI · Monaco editor · next-themes · sonner
- **Server** — Hono on Node · Prisma · PostgreSQL · JWT auth (jose) · Zod validation
- **Deploy** — Vercel (client) + any Node host (Railway, Render, Fly) for the API

## Quick start

```bash
# from repo root
npm install
npm --workspace server run db:push     # push schema to Postgres
npm --workspace server run db:seed     # seed ~30 problems
npm run dev                              # client on :3000, server on :4000
```

Open http://localhost:3000.

## Deploy

See [DEPLOY.md](./DEPLOY.md) for the deploy-day playbook.

## Layout

```
client/                # Next.js app
  src/app/             # App Router pages
  src/components/      # UI primitives + feature components
  src/lib/             # API client, auth context, utils
server/                # Hono API
  src/routes/          # Auth, problems, submissions, leaderboard
  src/services/        # Code execution, JWT, password hashing
  src/middleware/      # Auth middleware, error handler
  prisma/              # Schema + seed
```