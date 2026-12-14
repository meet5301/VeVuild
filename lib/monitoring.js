export function reportError(error, context = {}) {
  const dsn = (process.env.NEXT_PUBLIC_SENTRY_DSN || "").trim();
  if (!dsn) return;

  try {
    const parsed = new URL(dsn);
    const projectId = parsed.pathname.replace(/^\/+/, "");
    const publicKey = parsed.username;
    if (!projectId || !publicKey) return;

    const endpoint = `${parsed.protocol}//${parsed.host}/api/${projectId}/envelope/`;
    const eventId =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID().replace(/-/g, "")
        : String(Date.now());

    const header = JSON.stringify({ event_id: eventId, dsn });
    const itemHeader = JSON.stringify({ type: "event" });
    const payload = JSON.stringify({
      event_id: eventId,
      timestamp: Math.floor(Date.now() / 1000),
      platform: "javascript",
      level: "error",
      exception: {
        values: [
          {
            type: error?.name || "Error",
            value: String(error?.message || error || "Unknown error"),
          },
        ],
      },
      extra: context,
    });

    const body = `${header}\n${itemHeader}\n${payload}`;
    if (typeof navigator !== "undefined" && navigator.sendBeacon) {
      navigator.sendBeacon(endpoint + `?sentry_key=${publicKey}&sentry_version=7`, body);
    } else {
      fetch(endpoint + `?sentry_key=${publicKey}&sentry_version=7`, {
        method: "POST",
        body,
        keepalive: true,
      }).catch(() => {});
    }
  } catch {
    // Never throw from error reporter
  }
}
