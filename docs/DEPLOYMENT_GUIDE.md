# DEPLOYMENT & PRODUCTION READINESS GUIDE
## Project: BHAN MINDMATRIX

> **Document Version:** 2.0.0  
> **Last Updated:** December 8, 2026  

---

## 1. Architecture Topology

- **Web Client (`apps/web`):** Next.js 14 App Router (`next build` + `next start`).
- **API & Adaptive Engine (`apps/server`):** Express + TypeScript compiled to `dist/server.js` (`node dist/server.js`).
- **Shared Contracts (`packages/shared`):** Common TypeScript models, question catalogues, and level/avatar definitions (`tsc`).
- **Database:** MongoDB 7 (`MONGODB_URI`) storing users, student profiles, sessions, immutable attempts, adaptive decisions, behavioral events, consent records, audit logs, and optional distributed rate-limit TTL buckets (`RateLimitBucket`).

---

## 2. Environment Configuration Reference (No Live Secrets)

### 2.1 Backend API (`apps/server/.env`)

| Variable | Local Dev Example | Production Requirement |
|---|---|---|
| `PORT` | `5001` | Platform assigned port (e.g. `5000` / `5001`) |
| `NODE_ENV` | `development` | `production` (enables strict startup secret validation) |
| `MONGODB_URI` | `mongodb://localhost:27017/bhan_mindmatrix` | **Required:** TLS MongoDB Atlas / Replica Set URI |
| `CORS_ORIGIN` / `CLIENT_ORIGIN` | `http://localhost:3000` | **Required (no `*`):** Comma-separated HTTPS frontend origin(s) |
| `TRUST_PROXY` | `false` | Set `1` (or hop count) behind Render/Railway/Nginx/Cloudflare proxies |
| `JWT_SECRET` | Dev default only | **Required:** Non-default secret, minimum 32 chars |
| `JWT_REFRESH_SECRET` | Dev default only | **Required:** Distinct non-default secret, minimum 32 chars |
| `JWT_EXPIRES_IN` | `1h` | Valid `ms` duration (e.g. `15m`–`1h`) |
| `JWT_REFRESH_EXPIRES_IN` | `7d` | Valid `ms` duration (e.g. `7d`) |
| `ADMIN_BOOTSTRAP_KEY` | Dev default only | **Required:** Unique non-default secret |
| `TEACHER_INVITE_CODE` | Dev default only | **Required:** Unique non-default secret |
| `RESEARCHER_APPROVAL_TOKEN` | Dev default only | **Required:** Unique non-default IRB/institutional secret |
| `COOKIE_SAME_SITE` | `lax` | `lax` (same-site) or `none` (split frontend/backend domains over HTTPS) |
| `COOKIE_SECURE` | `false` | `true` (automatically enforced when `COOKIE_SAME_SITE=none`) |
| `RATE_LIMIT_STORE` | `memory` | `mongodb` (default in prod via `RateLimitBucket` TTL) or external Redis upgrade |
| `RATE_LIMIT_WINDOW_MS` | `900000` | Sliding/fixed window in ms |
| `RATE_LIMIT_MAX_REQUESTS` | `100` | API requests per IP per window |
| `AUTH_RATE_LIMIT_MAX` | `10` | Auth requests per IP per 15-minute window |
| `EMAIL_WEBHOOK_URL` | *(empty locally)* | **External Dependency:** HTTPS transactional email relay URL |
| `EMAIL_WEBHOOK_BEARER_TOKEN` | *(empty locally)* | Bearer secret for transactional email relay |
| `EMAIL_FROM` | `no-reply@bhanmatrix.edu` | Verified sender domain address |

### 2.2 Web Frontend (`apps/web/.env`)

| Variable | Local Dev Example | Production Requirement |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `http://localhost:5001/api/v1` | **Required:** Public HTTPS backend base URL (`https://api.example.com/api/v1`) |
| `NEXT_PUBLIC_APP_NAME` | `BHAN MINDMATRIX` | `BHAN MINDMATRIX` |
| `NEXT_PUBLIC_APP_TAGLINE` | `Explore. Think. Discover. Grow.` | `Explore. Think. Discover. Grow.` |
| `NEXT_PUBLIC_TELEMETRY_ENABLED` | `true` | `true` |

---

## 3. Security Headers, Cookies & CSP Behavior

- **Express (`helmet` + `cors`):** Enforces `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, HSTS in production, and rejects unapproved `Origin` headers with HTTP `403 CORS_ORIGIN_FORBIDDEN`.
- **Next.js (`apps/web/next.config.js`):** Emits `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, `X-DNS-Prefetch-Control: off`, `object-src 'none'`, `worker-src 'self'`, and scopes `connect-src` to `'self'` + the origin of `NEXT_PUBLIC_API_URL`.
- **CSP `'unsafe-inline'` Note:** Next.js 14 static App Router prerendering embeds inline hydration scripts and styles. Without converting routes to dynamic per-request nonce SSR via `middleware.ts`, `'unsafe-inline'` remains required in `script-src` and `style-src` for static production bundles.

---

## 4. Production Readiness & Remaining External Blockers

The codebase builds cleanly and passes strict type-checks, automated security/regression suites, and Chrome E2E verification, **but must not be declared internet-production-ready until the following external operational dependencies are provisioned**:
1. **Live Email Delivery Provider:** Configure `EMAIL_WEBHOOK_URL` / `EMAIL_WEBHOOK_BEARER_TOKEN` (or integrate `nodemailer` + verified SMTP domain with SPF/DKIM/DMARC) so password-reset and COPPA/DPDP guardian-consent verification emails actually deliver outside dev mode.
2. **Production Secrets & Domain Origin Provisioning:** Supply strong non-default `JWT_*`, `ADMIN_BOOTSTRAP_KEY`, `TEACHER_INVITE_CODE`, `RESEARCHER_APPROVAL_TOKEN`, `CORS_ORIGIN`, `NEXT_PUBLIC_API_URL`, and `TRUST_PROXY=1`.
3. **High-Throughput Rate-Limiting (Optional Upgrade):** Multi-instance rate limiting currently works out of the box via MongoDB (`RATE_LIMIT_STORE=mongodb`); high-traffic deployments should migrate `express-rate-limit` to Redis.
4. **Expanded Question Banks for Remaining 5 Games:** Author Tier 4–5 items for *Experiment Predictor*, *Robot Maze*, *Body Mapper*, *Map Navigator*, and *Tangram Quest* if full 5-tier progression is required outside *Pattern Detective*.
