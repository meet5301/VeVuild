import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { sendEmail } from "@/lib/security/mailer";

function base64UrlToBuffer(str) {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (str.length % 4)) % 4);
  return Buffer.from(padded, "base64");
}

function verifyJwtWithKey(token, signingKey, rawBody) {
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [headerB64, payloadB64, sigB64] = parts;

  let header;
  let payload;
  try {
    header = JSON.parse(base64UrlToBuffer(headerB64).toString("utf8"));
    payload = JSON.parse(base64UrlToBuffer(payloadB64).toString("utf8"));
  } catch {
    return false;
  }

  if (header?.alg !== "HS256") return false;

  const expectedSig = crypto
    .createHmac("sha256", signingKey)
    .update(`${headerB64}.${payloadB64}`)
    .digest();
  const actualSig = base64UrlToBuffer(sigB64);
  if (
    expectedSig.length !== actualSig.length ||
    !crypto.timingSafeEqual(expectedSig, actualSig)
  ) {
    return false;
  }

  const now = Math.floor(Date.now() / 1000);
  if (payload?.iss !== "Upstash") return false;
  if (typeof payload.exp !== "number" || payload.exp < now) return false;
  if (typeof payload.nbf === "number" && payload.nbf > now + 5) return false;

  if (typeof payload.body === "string") {
    const bodyHash = crypto
      .createHash("sha256")
      .update(rawBody, "utf8")
      .digest("base64url");
    if (payload.body !== bodyHash) return false;
  }

  return true;
}

export async function POST(request) {
  const sig = (request.headers.get("upstash-signature") || "").trim();
  const keys = [
    (process.env.QSTASH_CURRENT_SIGNING_KEY || "").trim(),
    (process.env.QSTASH_NEXT_SIGNING_KEY || "").trim(),
  ].filter(Boolean);

  if (!sig || keys.length === 0) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized queue call." },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const rawBody = await request.text().catch(() => "");
  const verified = keys.some((key) => verifyJwtWithKey(sig, key, rawBody));
  if (!verified) {
    return NextResponse.json(
      { ok: false, error: "Invalid queue signature." },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  let data;
  try {
    data = JSON.parse(rawBody);
  } catch {
    return NextResponse.json(
      { ok: false, error: "Malformed queue payload." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const allowedEnvKeys = new Set([
    "CONTACT_RECIPIENT_EMAIL",
    "CAREERS_RECIPIENT_EMAIL",
  ]);
  if (!data || !allowedEnvKeys.has(data.toEnvKey)) {
    return NextResponse.json(
      { ok: false, error: "Invalid recipient target." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const res = await sendEmail({
    toEnvKey: data.toEnvKey,
    replyToEmail: data.replyToEmail,
    subject: data.subject,
    text: data.text,
    html: data.html,
    attachments: Array.isArray(data.attachments) ? data.attachments : [],
  });

  if (!res.ok) {
    const status = res.retryable ? 500 : 400;
    return NextResponse.json(
      { ok: false, error: "Email delivery failed." },
      { status, headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(
    { ok: true },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
