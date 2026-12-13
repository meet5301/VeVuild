"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { COMPANY } from "@/data/company";
import { HEADER_CTA, NAV_LINKS } from "@/data/navigation";
import MobileDrawer from "@/components/MobileDrawer";

export default function Header() {
  const pathname = usePathname() || "/";
  const activeHref = pathname === "/insight-article" ? "/insights" : pathname;
  const [drawerOpen, setDrawerOpen] = useState(false);
  const toggleRef = useRef(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape" && drawerOpen) {
        setDrawerOpen(false);
        toggleRef.current?.focus();
      }
    };
    const onResize = () => {
      if (window.innerWidth > 1080 && drawerOpen) {
        setDrawerOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [drawerOpen]);

  return (
    <header className="site-header">
      <div className="wrap header-inner">
        <a className="brand" href="/">
          <svg
            className="brand-mark"
            viewBox="0 0 32 32"
            width="28"
            height="28"
            aria-hidden="true"
          >
            <rect
              width="32"
              height="32"
              fill="#0a0a0a"
              stroke="#2a2a2a"
              strokeWidth="1.5"
            />
            <path d="M6 7l10 19L26 7h-4.4L16 17.8 10.4 7H6z" fill="#FF7900" />
          </svg>
          <span>{COMPANY.name}</span>
        </a>

        <nav className="nav-links" aria-label="Primary">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              aria-current={activeHref === item.href ? "page" : undefined}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="header-actions">
          <a className="btn nav-cta" href={HEADER_CTA.href}>
            {HEADER_CTA.label}
          </a>
          <button
            ref={toggleRef}
            className="menu-toggle"
            id="menu-toggle"
            type="button"
            aria-expanded={drawerOpen ? "true" : "false"}
            aria-controls="mobile-drawer"
            aria-label={
              drawerOpen ? "Close navigation menu" : "Open navigation menu"
            }
            onClick={() => setDrawerOpen((prev) => !prev)}
          >
            <svg
              viewBox="0 0 24 24"
              width="22"
              height="22"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
        </div>
      </div>

      <MobileDrawer
        open={drawerOpen}
        activeHref={activeHref}
        onClose={() => setDrawerOpen(false)}
      />
    </header>
  );
}
