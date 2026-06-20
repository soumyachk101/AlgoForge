# 🚀 Deploying AlgoForge

Two pieces, two deploys. About 15 minutes total.

## Architecture

```
Vercel (Next.js)  ──────►  /api/* ──►  Node host (Hono)
   https://algoforge.dev        https://api.algoforge.dev
```

The client uses `NEXT_PUBLIC_API_URL` to talk to the API. In dev, set it to `http://localhost:4000`. In prod, set it to your deployed API URL.

## 1. Database (5 min)

Pick a free Postgres:

- **Neon** — [neon.tech](https://neon.tech) — free tier, 0.5GB
- **Supabase** — [supabase.com](https://supabase.com) — free tier
- **Railway Postgres** — [railway.app](https://railway.app) — $5/mo

Copy the connection string. It looks like:
```
postgresql://user:password@host/db?sslmode=require
```

## 2. API server (5 min)

The fastest path is **Railway**:

1. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
2. Select the AlgoForge repo
3. Set **Root Directory** to `server`
4. Set **Build Command** to `npm install && npx prisma generate && npm run build`
5. Set **Start Command** to `npx prisma db push && npm run db:seed && node dist/index.js`
6. Add environment variables:
   - `DATABASE_URL` = the connection string from step 1
   - `JWT_SECRET` = a random 32+ char string (`openssl rand -hex 32`)
   - `CLIENT_ORIGIN` = your Vercel URL (e.g. `https://algoforge.vercel.app`)
   - `PORT` = `4000`
   - `NODE_ENV` = `production`
7. Hit deploy. When it's up, copy the URL — e.g. `https://algoforge-api.up.railway.app`

Verify: `curl https://algoforge-api.up.railway.app/health` should return `{"status":"ok",...}`.

**Alternative hosts:** Render, Fly.io, DigitalOcean App Platform — all work the same way. The server is just a Node 20 process.

## 3. Client (5 min)

The fastest path is **Vercel**:

1. Go to [vercel.com](https://vercel.com) → New Project → Import AlgoForge
2. Set **Root Directory** to `client`
3. Framework Preset: Next.js (auto-detected)
4. Add environment variables:
   - `NEXT_PUBLIC_API_URL` = the Railway URL from step 2
   - `NEXT_PUBLIC_SITE_URL` = your Vercel URL (e.g. `https://algoforge.vercel.app`)
5. Hit deploy

When the build finishes, visit the URL. You should see the marketing page.

## 4. First-run sanity checks

In this order:

1. **Open the site.** Hero shows, no console errors.
2. **Click "Get started".** Create an account. Password must be 8+ chars.
3. **Open `/problems`.** You should see ~30 seeded problems.
4. **Click any problem.** The editor loads, the language tab works.
5. **Click Submit.** You should see test results. The default starter code won't pass — write a real solution first.
6. **Check the dashboard.** `/dashboard` should show your stats.
7. **Check the leaderboard.** `/leaderboard` should show at least your user.

If any of those fail, check the host's logs.

## 5. Common issues

**CORS errors in the browser console.** Your `CLIENT_ORIGIN` on the server doesn't match the Vercel URL. Update and redeploy the server.

**`prisma generate` fails at build time.** Make sure the build command includes it. On Railway:
```
npm install && npx prisma generate && npm run build
```

**"Function 'solution' is not defined" on submit.** Your code is missing the `function solution(...)` declaration. The runner calls `solution(...args)`.

**Submissions return "Time limit exceeded".** Your code is too slow or has an infinite loop. The worker has a hard timeout.

## Local development

```bash
# from repo root
npm install

# terminal 1 — server
npm run dev:server
# terminal 2 — client
npm run dev:client
```

Open http://localhost:3000.

## Production checklist

- [ ] DATABASE_URL points to a real Postgres (not localhost)
- [ ] JWT_SECRET is a random 32+ char string
- [ ] CLIENT_ORIGIN matches the Vercel URL exactly
- [ ] NEXT_PUBLIC_API_URL matches the Railway URL exactly
- [ ] NODE_ENV=production on the server
- [ ] HTTPS everywhere (Vercel + Railway both default to this)
- [ ] Smoke-tested the auth + submit path manually after deploy

Ship it. 🚀