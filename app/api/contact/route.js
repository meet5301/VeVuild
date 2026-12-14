import { NextResponse } from "next/server";
import { CONTACT_ENQUIRY_OPTIONS } from "@/data/legal";
import { isOriginAllowed } from "@/lib/security/origin";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimit";
import { verifyTurnstileToken } from "@/lib/security/turnstile";
import {
  buildHtmlRows,
  deliverOrQueueEmail,
  isLoadTestMockRequest,
} from "@/lib/security/mailer";
import {
  EMAIL_RE,
  cleanMultiLine,
  cleanSingleLine,
  hasHeaderInjection,
} from "@/lib/security/sanitize";

const MAX_BODY_BYTES = 16 * 1024;
const ALLOWED_KEYS = new Set([
  "name",
  "email",
  "company",
  "enquiryType",
  "message",
  "consent",
  "website",
  "turnstileToken",
]);
const ALLOWED_ENQUIRY_TYPES = new Set(CONTACT_ENQUIRY_OPTIONS);

function jsonError(status, message, extraHeaders = {}) {
  return NextResponse.json(
    { ok: false, error: message },
    { status, headers: { "Cache-Control": "no-store", ...extraHeaders } }
  );
}

export async function POST(request) {
  if (!isOriginAllowed(request)) {
    return jsonError(403, "Invalid request origin.");
  }

  const contentType = (request.headers.get("content-type") || "").toLowerCase();
  if (!contentType.startsWith("application/json")) {
    return jsonError(415, "Unsupported content type.");
  }

  const contentLength = Number(request.headers.get("content-length") || "0");
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return jsonError(413, "Request payload is too large.");
  }

  const rl = await checkRateLimit(request, "contact");
  if (!rl.allowed) {
    if (rl.serviceUnavailable) {
      return jsonError(
        503,
        "We could not verify your submission right now. Please try again later."
      );
    }
    return jsonError(
      429,
      "Too many submissions. Please wait a few minutes and try again.",
      { "Retry-After": String(rl.retryAfter) }
    );
  }

  let rawText;
  try {
    rawText = await request.text();
  } catch {
    return jsonError(400, "Invalid request payload.");
  }

  if (Buffer.byteLength(rawText, "utf8") > MAX_BODY_BYTES) {
    return jsonError(413, "Request payload is too large.");
  }

  let body;
  try {
    body = JSON.parse(rawText);
  } catch {
    return jsonError(400, "Malformed JSON payload.");
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return jsonError(400, "Invalid payload format.");
  }

  for (const key of Object.keys(body)) {
    if (!ALLOWED_KEYS.has(key)) {
      return jsonError(400, "Unexpected field in submission.");
    }
  }

  if (typeof body.website === "string" && body.website.trim() !== "") {
    return jsonError(400, "Unable to process submission.");
  }

  const name = cleanSingleLine(body.name, 120);
  const email = cleanSingleLine(body.email, 254);
  const company = cleanSingleLine(body.company, 160);
  const enquiryType = cleanSingleLine(body.enquiryType, 60);
  const message = cleanMultiLine(body.message, 4000);
  const consent = body.consent === true;

  if (!name || name.length < 2) {
    return jsonError(400, "Please enter a valid name.");
  }
  if (!email || !EMAIL_RE.test(email) || hasHeaderInjection(email)) {
    return jsonError(400, "Please enter a valid work email address.");
  }
  if (!company || company.length < 2) {
    return jsonError(400, "Please enter a valid company name.");
  }
  if (!enquiryType || !ALLOWED_ENQUIRY_TYPES.has(enquiryType)) {
    return jsonError(400, "Please select a valid enquiry type.");
  }
  if (!message || message.length < 10) {
    return jsonError(400, "Please enter a message of at least 10 characters.");
  }
  if (!consent) {
    return jsonError(400, "Privacy Policy consent is required.");
  }

  const mockExternal = isLoadTestMockRequest(request);
  if (!mockExternal) {
    const turnstile = await verifyTurnstileToken(
      body.turnstileToken,
      getClientIp(request)
    );
    if (!turnstile.ok) {
      if (turnstile.configMissing || turnstile.serviceUnavailable) {
        return jsonError(
          503,
          "Form verification is temporarily unavailable. Please try again or email us directly."
        );
      }
      return jsonError(400, "Verification check failed. Please try again.");
    }
  }

  const subject = `VeVuild Website Enquiry: ${enquiryType}`;
  const rows = [
    ["Name", name],
    ["Work Email", email],
    ["Company", company],
    ["Enquiry Type", enquiryType],
    ["Message", message],
  ];
  const text = rows.map(([k, v]) => `${k}: ${v}`).join("\n\n");
  const html = buildHtmlRows(rows);

  const delivered = mockExternal
    ? { ok: true, mocked: true }
    : await deliverOrQueueEmail({
        toEnvKey: "CONTACT_RECIPIENT_EMAIL",
        replyToEmail: email,
        subject,
        text,
        html,
        requestOrigin: request.headers.get("origin") || "",
      });

  if (!delivered.ok) {
    return jsonError(
      503,
      "We could not deliver your enquiry right now. Please try again or email us directly."
    );
  }

  return NextResponse.json(
    { ok: true },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
