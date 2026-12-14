"use client";

import { useEffect } from "react";
import { reportError } from "@/lib/monitoring";

export default function RouteError({ error, reset }) {
  useEffect(() => {
    reportError(error, { boundary: "app/error" });
  }, [error]);

  return (
    <main id="main">
      <section className="not-found">
        <div className="wrap">
          <p className="kicker">System Notice</p>
          <h1>Something went wrong.</h1>
          <p className="page-lead">
            An unexpected error occurred while rendering this page. Please try
            again or return home.
          </p>
          <div className="b0-actions">
            <button className="btn" type="button" onClick={() => reset()}>
              Try again
            </button>
            <a className="btn-sec" href="/">
              Back to Home
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
