import "server-only";
const HOST_RE = /^[a-z0-9.-]+(:\d{1,5})?$/i;

export function isOriginAllowed(request) {
  const originHeader = request.headers.get("origin");
  if (!originHeader || originHeader === "null") {
    return false;
  }

  let parsedOrigin;
  try {
    parsedOrigin = new URL(originHeader).origin;
  } catch {
    return false;
  }

  const configured = (process.env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  if (configured.length > 0) {
    return configured.includes(parsedOrigin);
  }

  const host = (request.headers.get("host") || "").trim();
  if (!host || !HOST_RE.test(host)) {
    return false;
  }

  const protoHeader = (request.headers.get("x-forwarded-proto") || "")
    .split(",")[0]
    .trim()
    .toLowerCase();
  const isLocal =
    host.startsWith("localhost") ||
    host.startsWith("127.0.0.1") ||
    host.startsWith("[::1]");
  const expectedProto =
    protoHeader === "https" || protoHeader === "http"
      ? protoHeader
      : isLocal
        ? "http"
        : "https";

  return (
    parsedOrigin === `${expectedProto}://${host}` ||
    parsedOrigin === `https://${host}` ||
    (isLocal && parsedOrigin === `http://${host}`)
  );
}
