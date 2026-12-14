import { NextResponse } from "next/server";
import { CAREER_ROLES } from "@/data/careers";
import { isOriginAllowed } from "@/lib/security/origin";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimit";
import { verifyTurnstileToken } from "@/lib/security/turnstile";
import { validateCvUpload } from "@/lib/security/cvFile";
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
  validateHttpsUrl,
} from "@/lib/security/sanitize";

const MAX_REQUEST_BYTES = 4 * 1024 * 1024;
const ALLOWED_KEYS = new Set([
  "name",
  "email",
  "phone",
  "role",
  "cvLink",
  "cvFile",
  "message",
  "consent",
  "website",
  "turnstileToken",
]);
const ALLOWED_ROLES = new Set([
  ...CAREER_ROLES.map((r) => r.title),
  "General / Spontaneous Application",
]);
const PHONE_RE = /^[0-9+\-().\s]*$/;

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
  if (!contentType.startsWith("multipart/form-data")) {
    return jsonError(415, "Unsupported content type.");
  }

  const contentLength = Number(request.headers.get("content-length") || "0");
  if (Number.isFinite(contentLength) && contentLength > MAX_REQUEST_BYTES) {
    return jsonError(413, "Request payload exceeds the 4 MB limit.");
  }

  const rl = await checkRateLimit(request, "careers");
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

  let formData;
  try {
    formData = await request.formData();
  } catch {
    return jsonError(400, "Invalid multipart submission.");
  }

  for (const key of formData.keys()) {
    if (!ALLOWED_KEYS.has(key)) {
      return jsonError(400, "Unexpected field in application.");
    }
  }

  const honeypot = formData.get("website");
  if (typeof honeypot === "string" && honeypot.trim() !== "") {
    return jsonError(400, "Unable to process submission.");
  }

  const name = cleanSingleLine(formData.get("name"), 120);
  const email = cleanSingleLine(formData.get("email"), 254);
  const rawPhone = formData.get("phone");
  const phone = rawPhone ? cleanSingleLine(rawPhone, 40) : "";
  const role = cleanSingleLine(formData.get("role"), 160);
  const rawCvLink = formData.get("cvLink");
  const cvLinkTrimmed =
    typeof rawCvLink === "string" ? rawCvLink.trim() : "";
  const cvFileEntry = formData.get("cvFile");
  const hasFile = cvFileEntry instanceof File && cvFileEntry.size > 0;
  const message = cleanMultiLine(formData.get("message"), 4000);
  const consent = formData.get("consent") === "true";

  if (!name || name.length < 2) {
    return jsonError(400, "Please enter a valid full name.");
  }
  if (!email || !EMAIL_RE.test(email) || hasHeaderInjection(email)) {
    return jsonError(400, "Please enter a valid email address.");
  }
  if (phone === null || (phone && !PHONE_RE.test(phone))) {
    return jsonError(400, "Please enter a valid phone number.");
  }
  if (!role || !ALLOWED_ROLES.has(role)) {
    return jsonError(400, "Please select a valid role.");
  }

  let validatedCvLink = "";
  if (cvLinkTrimmed) {
    validatedCvLink = validateHttpsUrl(cvLinkTrimmed);
    if (!validatedCvLink) {
      return jsonError(
        400,
        "CV / Portfolio link must be a valid https:// URL."
      );
    }
  }

  if (!validatedCvLink && !hasFile) {
    return jsonError(
      400,
      "Please provide an https:// CV link or upload a PDF/DOC/DOCX file."
    );
  }

  let validatedFile = null;
  if (cvFileEntry !== null && cvFileEntry !== "") {
    if (!(cvFileEntry instanceof File)) {
      return jsonError(400, "Invalid CV file field.");
    }
    if (cvFileEntry.size > 0 || !validatedCvLink) {
      const cvRes = await validateCvUpload(cvFileEntry);
      if (!cvRes.ok) {
        return jsonError(400, cvRes.error);
      }
      validatedFile = cvRes;
    }
  }

  if (!message || message.length < 10) {
    return jsonError(
      400,
      "Please enter a note of at least 10 characters about your background."
    );
  }
  if (!consent) {
    return jsonError(400, "Privacy Policy consent is required.");
  }

  const mockExternal = isLoadTestMockRequest(request);
  if (!mockExternal) {
    const turnstile = await verifyTurnstileToken(
      formData.get("turnstileToken"),
      getClientIp(request)
    );
    if (!turnstile.ok) {
      if (turnstile.configMissing || turnstile.serviceUnavailable) {
        return jsonError(
          503,
          "Application verification is temporarily unavailable. Please try again or email us directly."
        );
      }
      return jsonError(400, "Verification check failed. Please try again.");
    }
  }

  const subject = `VeVuild Career Application: ${role}`;
  const rows = [
    ["Full Name", name],
    ["Email", email],
    ["Phone", phone || "Not provided"],
    ["Role", role],
    ["CV Link", validatedCvLink || "Not provided"],
    ["CV Attachment", validatedFile ? validatedFile.filename : "None"],
    ["Message", message],
  ];
  const text = rows.map(([k, v]) => `${k}: ${v}`).join("\n\n");
  const html = buildHtmlRows(rows);

  const delivered = mockExternal
    ? { ok: true, mocked: true }
    : await deliverOrQueueEmail({
        toEnvKey: "CAREERS_RECIPIENT_EMAIL",
        replyToEmail: email,
        subject,
        text,
        html,
        attachments: validatedFile ? [validatedFile] : [],
        requestOrigin: request.headers.get("origin") || "",
      });

  if (!delivered.ok) {
    return jsonError(
      503,
      "We could not deliver your application right now. Please try again or email us directly."
    );
  }

  return NextResponse.json(
    { ok: true },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
