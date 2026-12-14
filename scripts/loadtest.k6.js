import http from "k6/http";
import { check, sleep } from "k6";
import { Rate, Trend } from "k6/metrics";

/**
 * VeVuild Staging Load Test (k6)
 * Usage (ONLY against your own staging URL after verifying Vercel's load test policy):
 *   k6 run -e BASE_URL=https://staging.example.com scripts/loadtest.k6.js
 *
 * Optional API smoke test against staging mock endpoint:
 *   k6 run -e BASE_URL=https://staging.example.com -e MOCK_KEY=your-secret scripts/loadtest.k6.js
 */

const BASE_URL = (__ENV.BASE_URL || "http://127.0.0.1:3000").replace(/\/+$/, "");
const MOCK_KEY = __ENV.MOCK_KEY || "";

const pageErrorRate = new Rate("page_error_rate");
const pageDuration = new Trend("page_duration_ms", true);

const ROUTES = [
  "/",
  "/services",
  "/products",
  "/industries",
  "/about",
  "/careers",
  "/insights",
  "/insight-article",
  "/contact",
  "/privacy",
  "/terms",
];

export const options = {
  scenarios: {
    ramped_traffic: {
      executor: "ramping-vus",
      startVUs: 0,
      stages: [
        { duration: "30s", target: 100 },
        { duration: "30s", target: 100 },
        { duration: "30s", target: 500 },
        { duration: "30s", target: 500 },
        { duration: "30s", target: 1000 },
        { duration: "30s", target: 1000 },
        { duration: "30s", target: 5000 },
        { duration: "30s", target: 5000 },
        { duration: "20s", target: 0 },
      ],
      gracefulRampDown: "15s",
    },
    sudden_spike: {
      executor: "ramping-vus",
      startTime: "4m30s",
      startVUs: 0,
      stages: [
        { duration: "10s", target: 1500 },
        { duration: "20s", target: 1500 },
        { duration: "10s", target: 0 },
      ],
    },
  },
  thresholds: {
    page_error_rate: [{ threshold: "rate<0.01", abortOnFail: true, delayAbortEval: "20s" }],
    page_duration_ms: ["p(95)<500"],
    http_req_failed: [{ threshold: "rate<0.05", abortOnFail: true, delayAbortEval: "20s" }],
  },
};

export default function () {
  const route = ROUTES[Math.floor(Math.random() * ROUTES.length)];
  const res = http.get(`${BASE_URL}${route}`, {
    tags: { route },
    timeout: "10s",
  });

  const ok = check(res, {
    "status is 200": (r) => r.status === 200,
    "has security headers": (r) =>
      Boolean(r.headers["Content-Security-Policy"] || r.headers["content-security-policy"]),
  });

  pageErrorRate.add(!ok);
  pageDuration.add(res.timings.duration);

  if (MOCK_KEY && __ITER === 0 && __VU <= 10) {
    const apiRes = http.post(
      `${BASE_URL}/api/contact`,
      JSON.stringify({
        name: "Load Test User",
        email: "loadtest@example.com",
        company: "VeVuild Staging",
        enquiryType: "Custom Software Development",
        message: "Automated staging load test verification payload.",
        consent: true,
        website: "",
        turnstileToken: "mock-token-for-staging",
      }),
      {
        headers: {
          "Content-Type": "application/json",
          Origin: BASE_URL,
          "x-loadtest-mock-key": MOCK_KEY,
        },
        timeout: "10s",
      }
    );
    check(apiRes, {
      "mocked contact returns 200 or 429": (r) => r.status === 200 || r.status === 429,
    });
  }

  sleep(0.5);
}
