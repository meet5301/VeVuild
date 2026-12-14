import "server-only";
import crypto from "node:crypto";
import { EMAIL_RE, escapeHtml, hasHeaderInjection } from "@/lib/security/sanitize";

const QSTASH_MAX_SAFE_BYTES = 750 * 1024;

export function isLoadTestMockRequest(request) {
  if (process.env.VERCEL_ENV === "production") return false;
  if (process.env.LOAD_TEST_MOCK_EXTERNAL !== "true") return false;
  const expectedKey = (process.env.LOAD_TEST_MOCK_KEY || "").trim();
  if (expectedKey.length < 16) return false;
  const provided = (request.headers.get("x-loadtest-mock-key") || "").trim();
  if (provided.length !== expectedKey.length) return false;
  return crypto.timingSafeEqual(
    Buffer.from(provided, "utf8"),
    Buffer.from(expectedKey, "utf8")
  );
}

function validateEmailConfig({ toEnvKey, replyToEmail, subject }) {
  const apiKey = (process.env.RESEND_API_KEY || "").trim();
  const from = (process.env.MAIL_FROM_ADDRESS || "").trim();
  const to = (process.env[toEnvKey] || "").trim();

  if (!apiKey || !from || !to) {
    return { valid: false, configMissing: true };
  }

  if (
    hasHeaderInjection(from) ||
    hasHeaderInjection(to) ||
    hasHeaderInjection(subject) ||
    !EMAIL_RE.test(replyToEmail) ||
    hasHeaderInjection(replyToEmail)
  ) {
    return { valid: false, configMissing: false };
  }

  return { valid: true, apiKey, from, to };
}

export async function sendEmail({
  toEnvKey,
  replyToEmail,
  subject,
  text,
  html,
  attachments = [],
}) {
  const cfg = validateEmailConfig({ toEnvKey, replyToEmail, subject });
  if (!cfg.valid) {
    return { ok: false, configMissing: cfg.configMissing, retryable: false };
  }

  const payload = {
    from: cfg.from,
    to: [cfg.to],
    reply_to: replyToEmail,
    subject,
    text,
    html,
  };

  if (attachments.length > 0) {
    payload.attachments = attachments.map((att) => ({
      filename: att.filename,
      content: att.contentBase64,
    }));
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cfg.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10000),
    });

    if (!res.ok) {
      return {
        ok: false,
        configMissing: false,
        rateLimited: res.status === 429,
        retryable: res.status === 429 || res.status >= 500,
      };
    }

    return { ok: true };
  } catch {
    return { ok: false, configMissing: false, retryable: true };
  }
}

async function enqueueWithQStash(messageBody, requestOrigin) {
  const token = (process.env.QSTASH_TOKEN || "").trim();
  const siteBase = (process.env.SITE_URL || requestOrigin || "").trim();
  if (!token || !siteBase.startsWith("https://")) {
    return { attempted: false, ok: false };
  }

  const serialized = JSON.stringify(messageBody);
  if (Buffer.byteLength(serialized, "utf8") > QSTASH_MAX_SAFE_BYTES) {
    return { attempted: false, ok: false };
  }

  const targetUrl = `${siteBase.replace(/\/+$/, "")}/api/queue/email`;
  const publishUrl = `https://qstash.upstash.io/v2/publish/${targetUrl}`;

  try {
    const res = await fetch(publishUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "Upstash-Retries": "5",
        "Upstash-Flow-Control-Key": "resend-vevuild",
        "Upstash-Flow-Control-Value": "rate=2",
      },
      body: serialized,
      signal: AbortSignal.timeout(5000),
    });

    return { attempted: true, ok: res.ok };
  } catch {
    return { attempted: true, ok: false };
  }
}

export async function deliverOrQueueEmail({
  toEnvKey,
  replyToEmail,
  subject,
  text,
  html,
  attachments = [],
  requestOrigin = "",
}) {
  const cfg = validateEmailConfig({ toEnvKey, replyToEmail, subject });
  if (!cfg.valid) {
    return { ok: false, configMissing: cfg.configMissing };
  }

  const queued = await enqueueWithQStash(
    { toEnvKey, replyToEmail, subject, text, html, attachments },
    requestOrigin
  );
  if (queued.ok) {
    return { ok: true, queued: true };
  }

  const direct = await sendEmail({
    toEnvKey,
    replyToEmail,
    subject,
    text,
    html,
    attachments,
  });

  if (direct.ok) {
    return { ok: true, queued: false };
  }

  if (direct.rateLimited) {
    await new Promise((r) => setTimeout(r, 700));
    return sendEmail({
      toEnvKey,
      replyToEmail,
      subject,
      text,
      html,
      attachments,
    });
  }

  return direct;
}

export function buildHtmlRows(rows) {
  const bodyRows = rows
    .map(
      ([label, val]) =>
        `<tr><th align="left" valign="top" style="padding:6px 12px 6px 0;color:#444;">${escapeHtml(label)}</th><td valign="top" style="padding:6px 0;white-space:pre-wrap;">${escapeHtml(val)}</td></tr>`
    )
    .join("");
  return `<table cellpadding="0" cellspacing="0" border="0" style="font-family:sans-serif;font-size:14px;line-height:1.5;">${bodyRows}</table>`;
}
