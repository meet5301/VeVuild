# VeVuild Website — Vercel Operations, Reliability & Rollback Runbook

## 1. Architecture Summary
- **Static Pages (Edge CDN Cached):** All 11 public routes (`/`, `/services`, `/products`, `/industries`, `/about`, `/careers`, `/insights`, `/insight-article`, `/contact`, `/privacy`, `/terms`) and `/_not-found` prerender at build time (`○ Static`).
- **CSP without Nonces:** `scripts/postbuild-csp.mjs` computes per-route SHA-256 hashes of every inline `<script>` emitted by `next build` and injects strict `Content-Security-Policy` headers into `.next/routes-manifest.json` (`'self' 'sha256-...' https://challenges.cloudflare.com`, zero `'unsafe-inline'` or `'unsafe-eval'` in `script-src`).
- **API Routes (Serverless Functions):**
  - `GET /api/health` (`Cache-Control: no-store`) for uptime monitoring.
  - `POST /api/contact` (max 16 KB JSON) & `POST /api/careers` (max 4 MB multipart, 3.5 MB CV file cap to fit Vercel's 4.5 MB Serverless payload limit).
  - `POST /api/queue/email` (Upstash QStash signed webhook worker with HS256 verification and automatic retries capped at 2 req/s to match Resend API limits).

## 2. Required Environment Variables (Vercel Project Settings)
Configure all variables from `.env.example` in **Production** (and Staging/Preview):
- `ALLOWED_ORIGINS` (e.g. `https://vevuild.com,https://www.vevuild.com`)
- `SITE_URL` (`https://vevuild.com`)
- `NEXT_PUBLIC_TURNSTILE_SITE_KEY` & `TURNSTILE_SECRET_KEY`
- `UPSTASH_REDIS_REST_URL` & `UPSTASH_REDIS_REST_TOKEN` (**required in production** — shared IP rate limiting fails closed with `503` if missing)
- `RESEND_API_KEY`, `MAIL_FROM_ADDRESS`, `CONTACT_RECIPIENT_EMAIL`, `CAREERS_RECIPIENT_EMAIL`
- `QSTASH_TOKEN`, `QSTASH_CURRENT_SIGNING_KEY`, `QSTASH_NEXT_SIGNING_KEY` (for burst queuing & retries)
- `NEXT_PUBLIC_SENTRY_DSN` (for client/boundary error tracking)

## 3. Monitoring, Spending Alerts & Quotas
1. **Uptime Monitoring (Better Stack or UptimeRobot):**
   - Monitor `GET https://<domain>/api/health` (expect `200`, keyword `"ok":true`) and `GET https://<domain>/` every 1–5 minutes from multiple regions.
2. **Error Tracking (Sentry):**
   - Set `NEXT_PUBLIC_SENTRY_DSN` in Vercel. Route errors (`app/error.jsx`) report automatically; configure Slack/email alerts for >5 errors/5m or any `503` spike in Vercel Log Drains.
3. **Spending Alerts & Hard Caps (Vercel Pro):**
   - Go to **Vercel Dashboard → Team Settings → Billing → Spend Management**.
   - Enable Spend Management notifications at **50% (\$10)**, **75% (\$15)**, and **100% (\$20)** overage thresholds, and optionally pause deployments or cap on-demand usage above your chosen ceiling.
   - Enable **Vercel Attack Challenge Mode / Firewall** notifications for abnormal traffic spikes.
4. **Resend & Upstash Alerts:**
   - Resend Free allows **100 emails/day** (3,000/mo, 2 req/s); upgrade to **Resend Pro (\$20/mo)** before launch if expected submissions exceed 100/day.
   - Upstash Redis Free allows 500k commands/mo; enable pay-as-you-go with a monthly budget cap if traffic scales.

## 4. Documented Rollback Procedure
### Option A — Instant Rollback via Vercel Dashboard (Fastest, < 30 seconds)
1. Open **Vercel Dashboard → Project → Deployments**.
2. Locate the last known healthy Production deployment.
3. Click **`...` → Instant Rollback** (or **Promote to Production**).
4. Verify `GET /api/health` returns `200` and `/` loads with valid CSP headers.

### Option B — CLI Rollback
```bash
vercel rollback <previous-deployment-url> --yes
```

### Option C — Git Revert (Code Rollback)
```bash
git revert <bad-commit-sha>
git push origin main
```

## 5. Staging Load Testing Policy & Execution (k6)
1. **Check Host Policy First:** Review Vercel's Acceptable Use / Load Testing policy before running high-VU tests (`5,000` VUs). High-volume load tests on Vercel Pro/Hobby can trigger DDoS mitigation or require prior notice/approval from Vercel Support.
2. **Staging Copy Only:** Run `scripts/loadtest.k6.js` strictly against your **staging URL** (never production, never third-party Resend or Cloudflare Turnstile).
3. **Run k6:**
   ```bash
   k6 run -e BASE_URL=https://your-staging-url.vercel.app scripts/loadtest.k6.js
   ```
4. **Abort Criteria:** `scripts/loadtest.k6.js` automatically aborts (`abortOnFail: true`) if total error rate exceeds `5%` or page error rate exceeds `1%`.
