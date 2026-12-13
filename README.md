# VeVuild Technologies Website

Next.js App Router website for **VeVuild Technologies** built with React, JavaScript, Tailwind CSS (utilities/theme without Preflight), and Three.js (`0.170.0`) WebGL point-cloud scenes.

The original plain HTML/CSS/JS site is preserved untouched inside [`legacy/`](./legacy/).

## Local Development

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Production Build & Start

```bash
npm ci
npm run build
npm run start
```

## Security & Environment Configuration

See [`.env.example`](./.env.example) for required variables:

- `ALLOWED_ORIGINS`: Comma-separated list of permitted origins for form POSTs.
- `NEXT_PUBLIC_TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY`: Cloudflare Turnstile spam/bot verification for `/contact` and `/careers`.
- `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`: Shared-store per-IP rate limiting in production.
- `RESEND_API_KEY`, `MAIL_FROM_ADDRESS`, `CONTACT_RECIPIENT_EMAIL`, `CAREERS_RECIPIENT_EMAIL`: Server-only Resend delivery settings (forms return an error rather than faking success if missing).
- Never commit `.env*` files (enforced via `.gitignore`).

## Routes & Legacy Redirects

Clean Next.js routes (`/`, `/services`, `/products`, `/industries`, `/about`, `/careers`, `/insights`, `/insight-article`, `/contact`, `/privacy`, `/terms`) preserve all visual styling, typography (`B612` & `Mukta`), and WebGL particle scenes. Permanent `308` redirects in [`next.config.mjs`](./next.config.mjs) map all legacy `*.html` URLs (including `/index.html` and `/404.html`) to their corresponding Next.js routes while preserving query parameters and hashes.

## Deployment

### Vercel / Node.js Self-Hosted

1. Check the official Next.js security blog before every deploy (note the scheduled **15 December 2026** Next.js security release) and run `npm audit`.
2. Configure all server environment variables listed in [`.env.example`](./.env.example).
3. Update `public/robots.txt` and `public/sitemap.xml` with your production domain before publishing.
4. Run `npm ci && npm run build` and start behind HTTPS (`npm run start`).
