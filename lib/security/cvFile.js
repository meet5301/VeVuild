import "server-only";
import crypto from "node:crypto";

export const MAX_CV_BYTES = Math.floor(3.5 * 1024 * 1024);
const ALLOWED_EXTENSIONS = new Set(["pdf", "doc", "docx"]);

const OLE2_MAGIC = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1];

function hasPrefix(bytes, prefix) {
  if (bytes.length < prefix.length) return false;
  for (let i = 0; i < prefix.length; i++) {
    if (bytes[i] !== prefix[i]) return false;
  }
  return true;
}

function looksLikeDocx(bytes) {
  if (!hasPrefix(bytes, [0x50, 0x4b, 0x03, 0x04])) return false;
  const text = Buffer.from(bytes).toString("latin1");
  return text.includes("[Content_Types].xml") && text.includes("word/");
}

export async function validateCvUpload(file) {
  if (!(file instanceof File)) {
    return { ok: false, error: "Invalid file upload." };
  }

  if (file.size <= 0) {
    return { ok: false, error: "Uploaded CV file cannot be empty." };
  }

  if (file.size > MAX_CV_BYTES) {
    return {
      ok: false,
      error: "CV file must be 3.5 MB or smaller.",
    };
  }

  const rawName = String(file.name || "");
  const dotIdx = rawName.lastIndexOf(".");
  const ext = dotIdx > 0 ? rawName.slice(dotIdx + 1).toLowerCase() : "";
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    return {
      ok: false,
      error: "CV file must be a PDF, DOC, or DOCX document.",
    };
  }

  const arrayBuffer = await file.arrayBuffer();
  if (arrayBuffer.byteLength <= 0 || arrayBuffer.byteLength > MAX_CV_BYTES) {
    return {
      ok: false,
      error: "CV file size is outside the allowed limit.",
    };
  }

  const bytes = new Uint8Array(arrayBuffer);
  let signatureValid = false;

  if (ext === "pdf") {
    signatureValid = hasPrefix(bytes, [0x25, 0x50, 0x44, 0x46, 0x2d]);
  } else if (ext === "doc") {
    signatureValid = hasPrefix(bytes, OLE2_MAGIC);
  } else if (ext === "docx") {
    signatureValid = looksLikeDocx(bytes);
  }

  if (!signatureValid) {
    return {
      ok: false,
      error: "Uploaded file contents do not match an accepted PDF, DOC, or DOCX format.",
    };
  }

  const safeFilename = `cv-${crypto.randomUUID()}.${ext}`;
  return {
    ok: true,
    filename: safeFilename,
    contentBase64: Buffer.from(bytes).toString("base64"),
    size: bytes.length,
    ext,
  };
}
