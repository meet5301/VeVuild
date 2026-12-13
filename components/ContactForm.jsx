"use client";

import { Fragment, useRef, useState } from "react";
import { CONTACT_ENQUIRY_OPTIONS } from "@/data/legal";
import TurnstileField from "@/components/TurnstileField";

const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,63}$/;

const CONTACT_FIELD_DEFS = [
  {
    id: "f-name",
    key: "name",
    label: "Name",
    check: (v) => (v.trim().length > 1 ? "" : "Please enter your name."),
  },
  {
    id: "f-email",
    key: "email",
    label: "Work Email",
    check: (v) =>
      EMAIL_RE.test(v.trim()) ? "" : "Please enter a valid work email address.",
  },
  {
    id: "f-company",
    key: "company",
    label: "Company",
    check: (v) =>
      v.trim().length > 1
        ? ""
        : "Please enter your company or organization name.",
  },
  {
    id: "f-type",
    key: "enquiryType",
    label: "Enquiry Type",
    check: (v) => (v ? "" : "Please choose an enquiry type."),
  },
  {
    id: "f-msg",
    key: "message",
    label: "Message",
    check: (v) =>
      v.trim().length > 9
        ? ""
        : "Please share a brief message (at least 10 characters).",
  },
  {
    id: "f-consent",
    key: "consent",
    label: "Privacy Policy consent",
    check: (v) =>
      v ? "" : "Please agree to the Privacy Policy before submitting.",
  },
];

const INITIAL_VALUES = {
  name: "",
  email: "",
  company: "",
  enquiryType: "",
  message: "",
  consent: false,
};

async function submitContact(payload) {
  const response = await fetch("/api/contact", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(payload),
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

export default function ContactForm() {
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
  const firstInputRef = useRef(null);
  const turnstileRef = useRef(null);

  const validateSingle = (def, nextValues = values) => {
    const msg = def.check(nextValues[def.key]);
    setErrors((prev) => ({ ...prev, [def.id]: msg }));
    setTouchedInvalid((prev) => ({ ...prev, [def.id]: msg ? "true" : "false" }));
    return msg;
  };

  const handleFieldBlur = (def) => {
    const val = values[def.key];
    if (val || touchedInvalid[def.id] === "true") {
      validateSingle(def);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (honeypot.trim() !== "") return;

    const nextErrors = {};
    const nextInvalid = {};
    const errs = [];
    CONTACT_FIELD_DEFS.forEach((def) => {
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
      const payload = {
        name: values.name.trim(),
        email: values.email.trim(),
        company: values.company.trim(),
        enquiryType: values.enquiryType,
        message: values.message.trim(),
        consent: values.consent === true,
        website: honeypot,
        turnstileToken,
      };
      await submitContact(payload);
      setSubmittedData({
        name: payload.name,
        company: payload.company,
        enquiryType: payload.enquiryType,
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
    setErrors({});
    setTouchedInvalid({});
    setSummaryErrors([]);
    setSubmitError("");
    setSubmittedData(null);
    turnstileRef.current?.reset();
    requestAnimationFrame(() => firstInputRef.current?.focus());
  };

  return (
    <div className="form-panel reveal">
      <h2 id="enquiry-heading">Send an enquiry</h2>
      <p className="form-intro">
        Share a few details below and our team will respond via email. Fields
        marked * are required.
      </p>

      <form
        ref={formRef}
        id="contact-form"
        noValidate
        hidden={Boolean(submittedData)}
        onSubmit={handleSubmit}
      >
        <div
          ref={summaryRef}
          className="err"
          id="sum"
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
              <label className="lab" htmlFor="f-name">
                Name *
              </label>
              <input
                ref={firstInputRef}
                className="inp"
                id="f-name"
                name="name"
                type="text"
                autoComplete="name"
                placeholder="Your full name"
                maxLength={120}
                aria-describedby="e-f-name"
                aria-invalid={touchedInvalid["f-name"]}
                required
                value={values.name}
                onChange={(e) =>
                  setValues((prev) => ({ ...prev, name: e.target.value }))
                }
                onBlur={() => handleFieldBlur(CONTACT_FIELD_DEFS[0])}
              />
              <p className="e" id="e-f-name" aria-live="polite">
                {errors["f-name"] || ""}
              </p>
            </div>

            <div className="f">
              <label className="lab" htmlFor="f-email">
                Work Email *
              </label>
              <input
                className="inp"
                id="f-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="name@company.com"
                maxLength={254}
                aria-describedby="e-f-email"
                aria-invalid={touchedInvalid["f-email"]}
                required
                value={values.email}
                onChange={(e) =>
                  setValues((prev) => ({ ...prev, email: e.target.value }))
                }
                onBlur={() => handleFieldBlur(CONTACT_FIELD_DEFS[1])}
              />
              <p className="e" id="e-f-email" aria-live="polite">
                {errors["f-email"] || ""}
              </p>
            </div>
          </div>

          <div className="form-cols">
            <div className="f">
              <label className="lab" htmlFor="f-company">
                Company *
              </label>
              <input
                className="inp"
                id="f-company"
                name="company"
                type="text"
                autoComplete="organization"
                placeholder="Company or organization name"
                maxLength={160}
                aria-describedby="e-f-company"
                aria-invalid={touchedInvalid["f-company"]}
                required
                value={values.company}
                onChange={(e) =>
                  setValues((prev) => ({ ...prev, company: e.target.value }))
                }
                onBlur={() => handleFieldBlur(CONTACT_FIELD_DEFS[2])}
              />
              <p className="e" id="e-f-company" aria-live="polite">
                {errors["f-company"] || ""}
              </p>
            </div>

            <div className="f">
              <label className="lab" htmlFor="f-type">
                Enquiry Type *
              </label>
              <select
                className="inp"
                id="f-type"
                name="enquiryType"
                aria-describedby="e-f-type"
                aria-invalid={touchedInvalid["f-type"]}
                required
                value={values.enquiryType}
                onChange={(e) => {
                  const next = { ...values, enquiryType: e.target.value };
                  setValues(next);
                  if (e.target.value || touchedInvalid["f-type"] === "true") {
                    validateSingle(CONTACT_FIELD_DEFS[3], next);
                  }
                }}
              >
                <option value="">Select enquiry type</option>
                {CONTACT_ENQUIRY_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              <p className="e" id="e-f-type" aria-live="polite">
                {errors["f-type"] || ""}
              </p>
            </div>
          </div>

          <div className="f">
            <label className="lab" htmlFor="f-msg">
              Message *
            </label>
            <textarea
              className="inp"
              id="f-msg"
              name="message"
              placeholder="Tell us about your project scope, timeline, or how our team can help..."
              maxLength={4000}
              aria-describedby="e-f-msg"
              aria-invalid={touchedInvalid["f-msg"]}
              required
              value={values.message}
              onChange={(e) =>
                setValues((prev) => ({ ...prev, message: e.target.value }))
              }
              onBlur={() => handleFieldBlur(CONTACT_FIELD_DEFS[4])}
            />
            <p className="e" id="e-f-msg" aria-live="polite">
              {errors["f-msg"] || ""}
            </p>
          </div>

          <div>
            <label className="chk">
              <input
                type="checkbox"
                id="f-consent"
                aria-describedby="e-f-consent"
                aria-invalid={touchedInvalid["f-consent"]}
                required
                checked={values.consent}
                onChange={(e) => {
                  const next = { ...values, consent: e.target.checked };
                  setValues(next);
                  validateSingle(CONTACT_FIELD_DEFS[5], next);
                }}
              />
              <i aria-hidden="true" />
              <span>
                I agree to VeVuild Technologies storing and using my enquiry
                details in line with the <a href="/privacy">Privacy Policy</a>.
              </span>
            </label>
            <p className="e" id="e-f-consent" aria-live="polite">
              {errors["f-consent"] || ""}
            </p>
          </div>

          <TurnstileField ref={turnstileRef} />

          <div>
            <button
              className="btn form-submit"
              id="contact-send"
              type="submit"
              aria-busy={submitting ? "true" : undefined}
            >
              <span>{submitting ? "Sending enquiry" : "Send Enquiry"}</span>
            </button>
          </div>
        </div>
      </form>

      <div
        ref={doneRef}
        className="done"
        id="contact-done"
        hidden={!submittedData}
        tabIndex={-1}
        aria-live="polite"
      >
        {submittedData && (
          <>
            <h3>Enquiry Received</h3>
            <p>
              Thank you, {submittedData.name} ({submittedData.company}). Your{" "}
              {submittedData.enquiryType.toLowerCase()} enquiry has been sent to
              the VeVuild Technologies team.
            </p>
            <button
              type="button"
              className="btn done-reset"
              onClick={handleReset}
            >
              Send another enquiry
            </button>
          </>
        )}
      </div>
    </div>
  );
}
