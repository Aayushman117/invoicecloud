# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

**Invoice Cloud** — full-stack invoicing and payment platform for freelancers.

## Stack

| Layer    | Technology                    |
|----------|-------------------------------|
| Frontend | React 18 + Vite (JS only)     |
| Backend  | Node.js + Express (JS only)   |
| Database | PostgreSQL on Neon — Phase 2  |
| Auth     | JWT + bcryptjs — Phase 3      |
| Payments | Stripe + QR code — Phase 6    |
| PDF      | pdfkit — Phase 7              |
| Deploy   | Vercel + Railway — Phase 9    |

## Structure

Root uses npm workspaces (`client/`, `server/`).

```
client/src/
  main.jsx       React entry point
  App.jsx        Top-level component
  index.css      Global reset

server/src/
  index.js       Loads .env, starts Express
  app.js         Express app — GET /api/health only
  routes/        Empty — populated from Phase 3 onward
  controllers/   Empty — populated from Phase 3 onward
  middleware/    Empty — populated from Phase 3 onward
  config/        Empty — populated from Phase 2 onward
  utils/         Empty — populated from Phase 2 onward
```

## Commands

```bash
npm install          # install all workspace deps from root
npm run dev          # run client + server together
npm run dev:server   # Express only — port 3000
npm run dev:client   # Vite only — port 5173
```

Vite proxies `/api/*` to `http://localhost:3000` in development.

## Environment

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

## Implementation phases

| Phase | Status  | Scope                               |
|-------|---------|-------------------------------------|
| 1     | Done    | Folder structure, package.json, entry points |
| 2     | Pending | Neon DB connection + schema         |
| 3     | Pending | Auth — JWT register/login           |
| 4     | Pending | Task CRUD                           |
| 5     | Pending | Receipt generation                  |
| 6     | Pending | Stripe QR + webhook                 |
| 7     | Pending | PDF generation                      |
| 8     | Pending | Dashboard UI                        |
| 9     | Pending | Deployment setup                    |
