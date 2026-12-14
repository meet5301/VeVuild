import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

const SECURITY_HEADERS = [
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  {
    key: "X-Frame-Options",
    value: "DENY",
  },
];

const DEV_CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://challenges.cloudflare.com",
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self'",
  "img-src 'self' data:",
  "connect-src 'self' https://challenges.cloudflare.com",
  "frame-src https://challenges.cloudflare.com",
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'none'",
  "form-action 'self'",
].join("; ");

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  productionBrowserSourceMaps: false,
  compress: true,
  compiler: {
    removeConsole: true,
  },
  outputFileTracingRoot: __dirname,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    const rules = [
      {
        source: "/:path*",
        headers: [
          ...SECURITY_HEADERS,
          ...(process.env.NODE_ENV === "development"
            ? [{ key: "Content-Security-Policy", value: DEV_CSP }]
            : []),
        ],
      },
      {
        source: "/api/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "no-store, no-cache, must-revalidate",
          },
        ],
      },
    ];

    const staticPages = [
      "/",
      "/about",
      "/careers",
      "/contact",
      "/industries",
      "/insight-article",
      "/insights",
      "/privacy",
      "/products",
      "/services",
      "/terms",
    ];
    for (const route of staticPages) {
      rules.push({
        source: route,
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
          },
        ],
      });
    }

    return rules;
  },
  async redirects() {
    return [
      { source: "/index.html", destination: "/", permanent: true },
      { source: "/about.html", destination: "/about", permanent: true },
      { source: "/careers.html", destination: "/careers", permanent: true },
      { source: "/contact.html", destination: "/contact", permanent: true },
      { source: "/industries.html", destination: "/industries", permanent: true },
      { source: "/insights.html", destination: "/insights", permanent: true },
      { source: "/insight-article.html", destination: "/insight-article", permanent: true },
      { source: "/privacy.html", destination: "/privacy", permanent: true },
      { source: "/products.html", destination: "/products", permanent: true },
      { source: "/services.html", destination: "/services", permanent: true },
      { source: "/terms.html", destination: "/terms", permanent: true },
      { source: "/404.html", destination: "/404", permanent: true },
    ];
  },
};

export default nextConfig;
