"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { CAREER_ROLES } from "@/data/careers";
import TurnstileField from "@/components/TurnstileField";

const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,63}$/;
const MAX_CV_BYTES = 4 * 1024 * 1024;
const ALLOWED_CV_EXT = new Set(["pdf", "doc", "docx"]);

const INITIAL_VALUES = {
  name: "",
  email: "",
  phone: "",
  role: "",
  cvLink: "",
  message: "",
  consent: false,
};

function isValidHttpsLink(raw) {
  const s = raw.trim();
  if (!s) return false;
  try {
    const u = new URL(s);
    return (
      u.protocol === "https:" &&
      !u.username &&
      !u.password &&
      Boolean(u.hostname && u.hostname.includes("."))
    );
  } catch {
    return false;
  }
}

async function submitApplication(formData) {
  const response = await fetch("/api/careers", {
    method: "POST",
    headers: {
      Accept: "application/json",
    },
    body: formData,
  });

  const data = await response.json().catch(() => null);
  if (!response.ok || !data?.ok) {
    throw new Error(
      data?.error ||
        "We could not send your submission right now. Please try again or email us directly."
    );
  }
  return data;
}

export default function CareersForm() {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});
  const [touchedInvalid, setTouchedInvalid] = useState({});
  const [summaryErrors, setSummaryErrors] = useState([]);
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedData, setSubmittedData] = useState(null);
  const [honeypot, setHoneypot] = useState("");

  const formRef = useRef(null);
  const summaryRef = useRef(null);
  const doneRef = useRef(null);
  const nameRef = useRef(null);
  const cvFileRef = useRef(null);
  const turnstileRef = useRef(null);

  const getFieldDefs = (fileInput) => [
    {
      id: "c-name",
      key: "name",
      label: "Full Name",
      check: (v) => (v.trim().length > 1 ? "" : "Please enter your full name."),
    },
    {
      id: "c-email",
      key: "email",
      label: "Email",
      check: (v) =>
        EMAIL_RE.test(v.trim()) ? "" : "Please enter a valid email address.",
    },
    {
      id: "career-role",
      key: "role",
      label: "Role",
      check: (v) => (v ? "" : "Please select a role."),
    },
    {
      id: "c-cv-link",
      key: "cvLink",
      label: "CV link or file",
      check: (v) => {
        const trimmed = v.trim();
        const file =
          fileInput && fileInput.files && fileInput.files[0]
            ? fileInput.files[0]
            : null;
        if (trimmed && !isValidHttpsLink(trimmed)) {
          return "CV / portfolio link must start with https://.";
        }
        if (file) {
          const ext = file.name.includes(".")
            ? file.name.split(".").pop().toLowerCase()
            : "";
          if (!ALLOWED_CV_EXT.has(ext)) {
            return "CV file must be a PDF, DOC, or DOCX document.";
          }
          if (file.size <= 0 || file.size > MAX_CV_BYTES) {
            return "CV file must be between 1 byte and 4 MB.";
          }
        }
        return trimmed || file
          ? ""
          : "Please provide an https:// CV link or attach a CV file.";
      },
    },
    {
      id: "c-msg",
      key: "message",
      label: "Message",
      check: (v) =>
        v.trim().length > 9
          ? ""
          : "Please add a short note about your background (at least 10 characters).",
    },
    {
      id: "c-consent",
      key: "consent",
      label: "Privacy Policy consent",
      check: (v) =>
        v ? "" : "Please agree to the Privacy Policy before applying.",
    },
  ];

  const validateSingle = (defId, nextValues = values) => {
    const defs = getFieldDefs(cvFileRef.current);
    const def = defs.find((d) => d.id === defId);
    if (!def) return "";
    const msg = def.check(nextValues[def.key]);
    setErrors((prev) => ({ ...prev, [def.id]: msg }));
    setTouchedInvalid((prev) => ({ ...prev, [def.id]: msg ? "true" : "false" }));
    return msg;
  };

  useEffect(() => {
    const onSelectRole = (e) => {
      const roleTitle = e.detail || "";
      setValues((prev) => {
        const next = { ...prev, role: roleTitle };
        const defs = getFieldDefs(cvFileRef.current);
        const def = defs.find((d) => d.id === "career-role");
        if (def && (roleTitle || touchedInvalid["career-role"] === "true")) {
          const msg = def.check(next.role);
          setErrors((pe) => ({ ...pe, "career-role": msg }));
          setTouchedInvalid((pt) => ({
            ...pt,
            "career-role": msg ? "true" : "false",
          }));
        }
        return next;
      });
      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      const applySec = document.querySelector("#apply");
      if (applySec) {
        applySec.scrollIntoView({
          behavior: reducedMotion ? "auto" : "smooth",
        });
        window.setTimeout(
          () => nameRef.current?.focus(),
          reducedMotion ? 0 : 350
        );
      }
    };
    window.addEventListener("vevuild:select-role", onSelectRole);
    return () => window.removeEventListener("vevuild:select-role", onSelectRole);
  }, [touchedInvalid]);

  const handleFieldBlur = (defId, value) => {
    if (value || touchedInvalid[defId] === "true") {
      validateSingle(defId);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (honeypot.trim() !== "") return;

    const defs = getFieldDefs(cvFileRef.current);
    const nextErrors = {};
    const nextInvalid = {};
    const errs = [];
    defs.forEach((def) => {
      const msg = def.check(values[def.key]);
      nextErrors[def.id] = msg;
      nextInvalid[def.id] = msg ? "true" : "false";
      if (msg) errs.push([def.id, def.label]);
    });

    setErrors(nextErrors);
    setTouchedInvalid(nextInvalid);
    setSubmitError("");
    setSummaryErrors(errs);

    if (errs.length) {
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }

    if (submitting) return;
    setSubmitting(true);

    try {
      const turnstileToken = (await turnstileRef.current?.getToken()) || "";
      const formData = new FormData();
      formData.set("name", values.name.trim());
      formData.set("email", values.email.trim());
      formData.set("phone", values.phone.trim());
      formData.set("role", values.role);
      formData.set("cvLink", values.cvLink.trim());
      formData.set("message", values.message.trim());
      formData.set("consent", values.consent ? "true" : "false");
      formData.set("website", honeypot);
      formData.set("turnstileToken", turnstileToken);

      const fileEl = cvFileRef.current;
      if (fileEl && fileEl.files && fileEl.files[0]) {
        formData.set("cvFile", fileEl.files[0]);
      }

      await submitApplication(formData);
      setSubmittedData({
        name: values.name.trim(),
        role: values.role,
      });
      requestAnimationFrame(() =>
        doneRef.current?.focus({ preventScroll: true })
      );
    } catch (err) {
      turnstileRef.current?.reset();
      setSubmitError(
        err?.message ||
          "We could not send your submission right now. Please try again or email us directly."
      );
      requestAnimationFrame(() => summaryRef.current?.focus());
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setValues(INITIAL_VALUES);
    if (cvFileRef.current) cvFileRef.current.value = "";
    setErrors({});
    setTouchedInvalid({});
    setSummaryErrors([]);
    setSubmitError("");
    setSubmittedData(null);
    turnstileRef.current?.reset();
    requestAnimationFrame(() => nameRef.current?.focus());
  };

  return (
    <div className="form-panel reveal">
      <p className="kicker" style={{ color: "var(--hotd)" }}>
        Apply Online
      </p>
      <h2 id="apply-title">Submit your application.</h2>
      <p className="form-intro">
        Select an open role or apply for general consideration. Fields marked *
        are required.
      </p>

      <form
        ref={formRef}
        id="career-form"
        noValidate
        hidden={Boolean(submittedData)}
        onSubmit={handleSubmit}
      >
        <div
          ref={summaryRef}
          className="err"
          id="c-sum"
          role="alert"
          aria-live="polite"
          tabIndex={-1}
          hidden={summaryErrors.length === 0 && !submitError}
        >
          {submitError
            ? submitError
            : summaryErrors.length > 0 && (
                <>
                  {"Please fix the following before sending: "}
                  {summaryErrors.map(([id, label], idx) => (
                    <Fragment key={id}>
                      {idx > 0 ? ", " : ""}
                      <a
                        href={`#${id}`}
                        onClick={(ev) => {
                          ev.preventDefault();
                          formRef.current?.querySelector(`#${id}`)?.focus();
                        }}
                      >
                        {label}
                      </a>
                    </Fragment>
                  ))}
                  {"."}
                </>
              )}
        </div>

        <input
          type="text"
          name="website"
          className="hp-field"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />

        <div className="form-grid">
          <div className="form-cols">
            <div className="f">
              <label className="lab" htmlFor="c-name">
                Full Name *
              </label>
              <input
                ref={nameRef}
                className="inp"
                id="c-name"
                name="name"
                type="text"
                autoComplete="name"
                maxLength={120}
                aria-describedby="e-c-name"
                aria-invalid={touchedInvalid["c-name"]}
                required
                value={values.name}
                onChange={(e) =>
                  setValues((prev) => ({ ...prev, name: e.target.value }))
                }
                onBlur={() => handleFieldBlur("c-name", values.name)}
              />
              <p className="e" id="e-c-name" aria-live="polite">
                {errors["c-name"] || ""}
              </p>
            </div>

            <div className="f">
              <label className="lab" htmlFor="c-email">
                Email Address *
              </label>
              <input
                className="inp"
                id="c-email"
                name="email"
                type="email"
                autoComplete="email"
                maxLength={254}
                aria-describedby="e-c-email"
                aria-invalid={touchedInvalid["c-email"]}
                required
                value={values.email}
                onChange={(e) =>
                  setValues((prev) => ({ ...prev, email: e.target.value }))
                }
                onBlur={() => handleFieldBlur("c-email", values.email)}
              />
              <p className="e" id="e-c-email" aria-live="polite">
                {errors["c-email"] || ""}
              </p>
            </div>
          </div>

          <div className="form-cols">
            <div className="f">
              <label className="lab" htmlFor="c-phone">
                Phone (Optional)
              </label>
              <input
                className="inp"
                id="c-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                maxLength={40}
                value={values.phone}
                onChange={(e) =>
                  setValues((prev) => ({ ...prev, phone: e.target.value }))
                }
              />
            </div>

            <div className="f">
              <label className="lab" htmlFor="career-role">
                Role *
              </label>
              <select
                className="inp"
                id="career-role"
                name="role"
                aria-describedby="e-career-role"
                aria-invalid={touchedInvalid["career-role"]}
                required
                value={values.role}
                onChange={(e) => {
                  const next = { ...values, role: e.target.value };
                  setValues(next);
                  if (
                    e.target.value ||
                    touchedInvalid["career-role"] === "true"
                  ) {
                    validateSingle("career-role", next);
                  }
                }}
              >
                <option value="">Select a role</option>
                {CAREER_ROLES.map((r) => (
                  <option key={r.id} value={r.title}>
                    {r.title}
                  </option>
                ))}
                <option value="General / Spontaneous Application">
                  General / Spontaneous Application
                </option>
              </select>
              <p className="e" id="e-career-role" aria-live="polite">
                {errors["career-role"] || ""}
              </p>
            </div>
          </div>

          <div className="form-cols">
            <div className="f">
              <label className="lab" htmlFor="c-cv-link">
                CV / Portfolio Link *
              </label>
              <input
                className="inp"
                id="c-cv-link"
                name="cvLink"
                type="url"
                placeholder="https://"
                maxLength={500}
                aria-describedby="e-c-cv-link cv-hint"
                aria-invalid={touchedInvalid["c-cv-link"]}
                value={values.cvLink}
                onChange={(e) =>
                  setValues((prev) => ({ ...prev, cvLink: e.target.value }))
                }
                onBlur={() => handleFieldBlur("c-cv-link", values.cvLink)}
              />
              <p className="field-hint" id="cv-hint">
                Provide a CV/GitHub/LinkedIn URL or upload a file on the right.
              </p>
              <p className="e" id="e-c-cv-link" aria-live="polite">
                {errors["c-cv-link"] || ""}
              </p>
            </div>

            <div className="f">
              <label className="lab" htmlFor="c-cv-file">
                Or Upload CV File
              </label>
              <input
                ref={cvFileRef}
                className="inp"
                id="c-cv-file"
                name="cvFile"
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={() => validateSingle("c-cv-link")}
              />
            </div>
          </div>

          <div className="f">
            <label className="lab" htmlFor="c-msg">
              Message / Relevant Experience *
            </label>
            <textarea
              className="inp"
              id="c-msg"
              name="message"
              maxLength={4000}
              aria-describedby="e-c-msg"
              aria-invalid={touchedInvalid["c-msg"]}
              required
              value={values.message}
              onChange={(e) =>
                setValues((prev) => ({ ...prev, message: e.target.value }))
              }
              onBlur={() => handleFieldBlur("c-msg", values.message)}
            />
            <p className="e" id="e-c-msg" aria-live="polite">
              {errors["c-msg"] || ""}
            </p>
          </div>

          <div>
            <label className="chk">
              <input
                type="checkbox"
                id="c-consent"
                aria-describedby="e-c-consent"
                aria-invalid={touchedInvalid["c-consent"]}
                required
                checked={values.consent}
                onChange={(e) => {
                  const next = { ...values, consent: e.target.checked };
                  setValues(next);
                  validateSingle("c-consent", next);
                }}
              />
              <i aria-hidden="true" />
              <span>
                I consent to VeVuild Technologies processing my application data
                in accordance with the <a href="/privacy">Privacy Policy</a>.
              </span>
            </label>
            <p className="e" id="e-c-consent" aria-live="polite">
              {errors["c-consent"] || ""}
            </p>
          </div>

          <TurnstileField ref={turnstileRef} />

          <div>
            <button
              className="btn form-submit"
              id="c-send"
              type="submit"
              aria-busy={submitting ? "true" : undefined}
            >
              <span>
                {submitting ? "Submitting application" : "Submit Application"}
              </span>
            </button>
          </div>
        </div>
      </form>

      <div
        ref={doneRef}
        className="done"
        id="c-done"
        hidden={!submittedData}
        tabIndex={-1}
        aria-live="polite"
      >
        {submittedData && (
          <>
            <h3>Application Submitted</h3>
            <p>
              Thank you, {submittedData.name}. Your application for{" "}
              <strong>{submittedData.role}</strong> has been sent to the VeVuild
              Technologies team.
            </p>
            <button
              type="button"
              className="btn done-reset"
              onClick={handleReset}
            >
              Submit another application
            </button>
          </>
        )}
      </div>
    </div>
  );
}
