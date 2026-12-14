import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const APP_OUT_DIR = path.join(ROOT, ".next", "server", "app");
const ROUTES_MANIFEST_PATH = path.join(ROOT, ".next", "routes-manifest.json");

function collectHtmlFiles(dir) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectHtmlFiles(full));
    } else if (entry.isFile() && entry.name.endsWith(".html")) {
      results.push(full);
    }
  }
  return results;
}

function extractInlineScriptHashes(html) {
  const hashes = new Set();
  const matches = html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi);
  for (const m of matches) {
    const attrs = m[1] || "";
    const body = m[2] || "";
    if (/\bsrc\s*=/i.test(attrs)) continue;
    if (body.trim().length === 0) continue;
    const digest = crypto.createHash("sha256").update(body, "utf8").digest("base64");
    hashes.add(`'sha256-${digest}'`);
  }
  return [...hashes];
}

function buildCsp(scriptHashes) {
  const scriptSrc = [
    "'self'",
    ...scriptHashes,
    "https://challenges.cloudflare.com",
  ].join(" ");

  return [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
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
}

function fileToRoute(relFile) {
  const posix = relFile.replace(/\\/g, "/");
  if (posix === "index.html") return "/";
  if (posix === "_not-found.html") return "/_not-found";
  if (posix === "_global-error.html") return "/_global-error";
  return "/" + posix.replace(/\.html$/, "");
}

function routeToRegex(route) {
  if (route === "/") return "^/$";
  const escaped = route.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return `^${escaped}(?:/)?$`;
}

function main() {
  if (!fs.existsSync(ROUTES_MANIFEST_PATH)) {
    throw new Error("Missing .next/routes-manifest.json. Run next build first.");
  }

  const manifest = JSON.parse(fs.readFileSync(ROUTES_MANIFEST_PATH, "utf8"));
  const headerName =
    process.env.CSP_MODE === "report-only"
      ? "Content-Security-Policy-Report-Only"
      : "Content-Security-Policy";

  const htmlFiles = collectHtmlFiles(APP_OUT_DIR);
  const routeHashes = new Map();
  const fallbackHashes = new Set();

  for (const file of htmlFiles) {
    const rel = path.relative(APP_OUT_DIR, file);
    const route = fileToRoute(rel);
    const html = fs.readFileSync(file, "utf8");
    const hashes = extractInlineScriptHashes(html);
    routeHashes.set(route, hashes);
    if (route === "/_not-found" || route === "/_global-error") {
      hashes.forEach((h) => fallbackHashes.add(h));
    }
  }

  // Remove any previously injected CSP rules so postbuild is idempotent
  const baseHeaders = (manifest.headers || []).filter(
    (entry) =>
      !entry.headers?.some(
        (h) =>
          h.key === "Content-Security-Policy" ||
          h.key === "Content-Security-Policy-Report-Only"
      )
  );

  const cspRules = [
    {
      source: "/:path*",
      headers: [{ key: headerName, value: buildCsp([...fallbackHashes]) }],
      regex: "^(?:/((?:[^/]+?)(?:/(?:[^/]+?))*))?(?:/)?$",
    },
  ];

  for (const [route, hashes] of [...routeHashes.entries()].sort((a, b) =>
    a[0].localeCompare(b[0])
  )) {
    if (route.startsWith("/_")) continue;
    cspRules.push({
      source: route,
      headers: [{ key: headerName, value: buildCsp(hashes) }],
      regex: routeToRegex(route),
    });
  }

  manifest.headers = [...baseHeaders, ...cspRules];
  fs.writeFileSync(ROUTES_MANIFEST_PATH, JSON.stringify(manifest, null, 2));
  console.log(
    `Injected static ${headerName} hashes for ${cspRules.length - 1} static routes.`
  );
}

main();
