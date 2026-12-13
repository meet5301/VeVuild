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

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  outputFileTracingRoot: __dirname,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: SECURITY_HEADERS,
      },
    ];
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
