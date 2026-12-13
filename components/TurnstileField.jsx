"use client";

import { useEffect, useImperativeHandle, useRef, forwardRef } from "react";
import Script from "next/script";

const SITE_KEY = (process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "").trim();

const TurnstileField = forwardRef(function TurnstileField(_, ref) {
  const containerRef = useRef(null);
  const widgetIdRef = useRef(null);
  const pendingResolveRef = useRef(null);

  const renderWidget = () => {
    if (!SITE_KEY || !containerRef.current || !window.turnstile) return;
    if (widgetIdRef.current !== null) return;
    widgetIdRef.current = window.turnstile.render(containerRef.current, {
      sitekey: SITE_KEY,
      theme: "dark",
      execution: "execute",
      appearance: "interaction-only",
      callback: (token) => {
        if (pendingResolveRef.current) {
          pendingResolveRef.current(token);
          pendingResolveRef.current = null;
        }
      },
      "error-callback": () => {
        if (pendingResolveRef.current) {
          pendingResolveRef.current("");
          pendingResolveRef.current = null;
        }
      },
      "expired-callback": () => {
        if (window.turnstile && widgetIdRef.current !== null) {
          window.turnstile.reset(widgetIdRef.current);
        }
      },
    });
  };

  useEffect(() => {
    if (SITE_KEY && window.turnstile) {
      renderWidget();
    }
    return () => {
      if (window.turnstile && widgetIdRef.current !== null) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {}
        widgetIdRef.current = null;
      }
    };
  }, []);

  useImperativeHandle(ref, () => ({
    async getToken() {
      if (!SITE_KEY) return "";
      if (!window.turnstile) return "";
      if (widgetIdRef.current === null) {
        renderWidget();
      }
      if (widgetIdRef.current === null) return "";

      const existing = window.turnstile.getResponse(widgetIdRef.current);
      if (existing) return existing;

      return new Promise((resolve) => {
        pendingResolveRef.current = resolve;
        try {
          window.turnstile.execute(widgetIdRef.current);
        } catch {
          pendingResolveRef.current = null;
          resolve("");
        }
        window.setTimeout(() => {
          if (pendingResolveRef.current === resolve) {
            pendingResolveRef.current = null;
            resolve("");
          }
        }, 8000);
      });
    },
    reset() {
      if (window.turnstile && widgetIdRef.current !== null) {
        try {
          window.turnstile.reset(widgetIdRef.current);
        } catch {}
      }
    },
  }));

  if (!SITE_KEY) return null;

  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onLoad={renderWidget}
      />
      <div ref={containerRef} />
    </>
  );
});

export default TurnstileField;
