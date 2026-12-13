"use client";

import { useEffect, useRef } from "react";

export default function LegalToc({ sections }) {
  const detailsRef = useRef(null);

  useEffect(() => {
    if (detailsRef.current) {
      detailsRef.current.open = window.innerWidth > 1080;
    }
  }, []);

  return (
    <details ref={detailsRef} className="legal-toc" open>
      <summary>Contents</summary>
      <ol>
        {sections.map((sec) => (
          <li key={sec.id}>
            <a href={`#${sec.id}`}>{sec.tocLabel}</a>
          </li>
        ))}
      </ol>
    </details>
  );
}
