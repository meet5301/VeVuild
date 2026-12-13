import { EMAIL_RE, escapeHtml, hasHeaderInjection } from "@/lib/security/sanitize";

export async function sendEmail({
  toEnvKey,
  replyToEmail,
  subject,
  text,
  html,
  attachments = [],
}) {
  const apiKey = (process.env.RESEND_API_KEY || "").trim();
  const from = (process.env.MAIL_FROM_ADDRESS || "").trim();
  const to = (process.env[toEnvKey] || "").trim();

  if (!apiKey || !from || !to) {
    return { ok: false, configMissing: true };
  }

  if (
    hasHeaderInjection(from) ||
    hasHeaderInjection(to) ||
    hasHeaderInjection(subject) ||
    !EMAIL_RE.test(replyToEmail) ||
    hasHeaderInjection(replyToEmail)
  ) {
    return { ok: false, configMissing: false };
  }

  const payload = {
    from,
    to: [to],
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
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10000),
    });

    if (!res.ok) {
      return { ok: false, configMissing: false };
    }

    return { ok: true };
  } catch {
    return { ok: false, configMissing: false };
  }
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
