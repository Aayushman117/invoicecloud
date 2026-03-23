# Invoice Cloud

A full-stack invoicing and payment platform for freelancers and service providers.

## Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | React 18 + Vite                     |
| Backend    | Node.js + Express                   |
| Database   | PostgreSQL (Neon serverless)        |
| Auth       | JWT + bcryptjs                      |
| Payments   | Stripe Checkout + QR code           |
| PDF        | pdfkit                              |
| Deploy     | Vercel (client) + Railway (server)  |

## Project structure

```
invoice-cloud/
├── client/    React + Vite frontend
└── server/    Node.js + Express REST API
```

---

## Local development

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Fill in `server/.env` with your Neon DB URL, JWT secret, and Stripe test keys.
Leave `VITE_API_URL` empty in `client/.env` — the Vite dev proxy forwards `/api` to Express.

### 3. Run in development

```bash
npm run dev          # starts both client and server concurrently
npm run dev:server   # Express only — port 3000
npm run dev:client   # Vite only   — port 5173
```

### 4. Verify server

```
GET http://localhost:3000/api/health
```

### 5. Stripe local webhooks

```bash
stripe listen --forward-to localhost:3000/api/payments/webhook
```

Copy the printed `whsec_...` value into `server/.env` as `STRIPE_WEBHOOK_SECRET`.

---

## Deployment

### Prerequisites

| Service | Purpose | URL |
|---------|---------|-----|
| Neon | PostgreSQL database | https://neon.tech |
| Railway | Backend hosting | https://railway.app |
| Vercel | Frontend hosting | https://vercel.com |
| Stripe | Payments | https://dashboard.stripe.com |

---

### Step 1 — Neon (database)

1. Create a new Neon project
2. Copy the connection string from the Neon dashboard
3. It looks like: `postgresql://user:password@host/dbname?sslmode=require`
4. Tables are created automatically on first server start — no manual migration needed

---

### Step 2 — Railway (backend)

1. Create a new Railway project and connect your GitHub repository
2. In the Railway service settings, set **Root Directory** to `server`
3. Railway detects Node.js automatically and runs `npm start` → `node src/index.js`
4. Set the following environment variables in Railway:

| Variable | Value |
|----------|-------|
| `NODE_ENV` | `production` |
| `DATABASE_URL` | Neon connection string |
| `JWT_SECRET` | Long random secret — generate with `openssl rand -base64 48` |
| `CLIENT_URL` | Your Vercel frontend URL, e.g. `https://invoice-cloud.vercel.app` (no trailing slash) |
| `STRIPE_SECRET_KEY` | `sk_live_...` from Stripe dashboard |
| `STRIPE_WEBHOOK_SECRET` | `whsec_...` from Stripe webhook registration (see Step 4) |

5. Deploy — Railway will assign a URL like `https://your-app.up.railway.app`
6. Confirm backend is live:

```
GET https://your-app.up.railway.app/api/health
→ { "status": "ok", "db": "connected" }
```

---

### Step 3 — Vercel (frontend)

1. Create a new Vercel project and connect your GitHub repository
2. In the Vercel project settings, set **Root Directory** to `client`
3. Vercel auto-detects Vite — build command is `npm run build`, output dir is `dist`
4. Set the following environment variable in Vercel:

| Variable | Value |
|----------|-------|
| `VITE_API_URL` | Your Railway backend URL, e.g. `https://your-app.up.railway.app` (no trailing slash) |

5. **Important:** Vite bakes environment variables in at build time. After adding `VITE_API_URL`, trigger a redeploy.
6. The `client/vercel.json` rewrite rule ensures React Router routes work correctly on direct navigation and page refresh.

---

### Step 4 — Stripe production webhook

1. Go to Stripe Dashboard → Developers → Webhooks → **Add endpoint**
2. Endpoint URL: `https://your-app.up.railway.app/api/payments/webhook`
3. Events to listen for: **`checkout.session.completed`** only
4. After saving, copy the **Signing secret** (`whsec_...`)
5. Set it as `STRIPE_WEBHOOK_SECRET` in Railway (redeploy if already deployed)

---

### Environment variable reference

#### Railway (server)

| Variable | Dev value | Production value |
|----------|-----------|-----------------|
| `NODE_ENV` | `development` | `production` |
| `PORT` | `3000` | Set by Railway automatically |
| `DATABASE_URL` | Your Neon URL | Your Neon URL |
| `JWT_SECRET` | Any string | Long random secret |
| `CLIENT_URL` | `http://localhost:5173` | `https://your-app.vercel.app` |
| `STRIPE_SECRET_KEY` | `sk_test_...` | `sk_live_...` |
| `STRIPE_WEBHOOK_SECRET` | Local `whsec_...` from Stripe CLI | Production `whsec_...` from Stripe dashboard |

#### Vercel (client)

| Variable | Dev value | Production value |
|----------|-----------|-----------------|
| `VITE_API_URL` | _(empty — Vite proxy used)_ | `https://your-app.up.railway.app` |

---

### Pre-launch checklist

```
□ Neon
  □ DATABASE_URL copied from Neon dashboard into Railway env vars
  □ Tables created automatically on first deploy (check Railway logs)

□ Railway backend
  □ Root Directory set to "server"
  □ All 6 env vars set: NODE_ENV, DATABASE_URL, JWT_SECRET, CLIENT_URL,
    STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET
  □ GET /api/health returns { status: "ok", db: "connected" }

□ Vercel frontend
  □ Root Directory set to "client"
  □ VITE_API_URL set to Railway URL (no trailing slash)
  □ Redeployed after adding env var
  □ Page refresh on /dashboard, /tasks, /receipts/:id — no 404

□ CORS
  □ CLIENT_URL on Railway matches exact Vercel URL (no trailing slash)
  □ No CORS errors in browser network tab on first API call

□ Stripe
  □ Production webhook registered for Railway URL
  □ STRIPE_WEBHOOK_SECRET updated to production whsec_...
  □ STRIPE_SECRET_KEY set to sk_live_...
  □ End-to-end payment flow tested before switching to live keys
```

---

## Implementation phases

| # | Phase               | Status |
|---|---------------------|--------|
| 1 | Scaffolding         | Done   |
| 2 | Neon DB setup       | Done   |
| 3 | Auth                | Done   |
| 4 | Task CRUD           | Done   |
| 5 | Receipt generation  | Done   |
| 6 | Stripe QR + webhook | Done   |
| 7 | PDF generation      | Done   |
| 8 | Dashboard UI        | Done   |
| 9 | Deployment setup    | Done   |
