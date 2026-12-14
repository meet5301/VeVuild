import "server-only";
export async function verifyTurnstileToken(token, remoteIp) {
  const secret = (process.env.TURNSTILE_SECRET_KEY || "").trim();
  if (!secret) {
    return { ok: false, configMissing: true, serviceUnavailable: false };
  }

  if (typeof token !== "string" || token.length < 10 || token.length > 2048) {
    return { ok: false, configMissing: false, serviceUnavailable: false };
  }

  try {
    const body = new URLSearchParams();
    body.set("secret", secret);
    body.set("response", token);
    if (remoteIp && remoteIp !== "unknown") {
      body.set("remoteip", remoteIp);
    }

    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
        signal: AbortSignal.timeout(5000),
      }
    );

    if (!res.ok) {
      return {
        ok: false,
        configMissing: false,
        serviceUnavailable: res.status >= 500 || res.status === 429,
      };
    }

    const result = await res.json();
    return {
      ok: result?.success === true,
      configMissing: false,
      serviceUnavailable: false,
    };
  } catch {
    return { ok: false, configMissing: false, serviceUnavailable: true };
  }
}
