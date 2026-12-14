"use client";

import { useEffect, useRef } from "react";

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const yieldFrame = () => new Promise((resolve) => window.setTimeout(resolve, 0));

export default function LogoStage({ showTopProgress = true }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const railChips = [...document.querySelectorAll(".services-page .svc-rail .cap-chip")];
    const progressFill = document.querySelector("#svc-progress-fill");
    const mainEl = document.querySelector("#main");
    const svcCards = [...document.querySelectorAll(".services-page .svc-card")];

    let maxScroll = mainEl ? Math.max(1, mainEl.offsetHeight - window.innerHeight) : 1;
    let lastSY = window.scrollY || 0;
    let smoothVel = 0;
    let scrollProgVal = 0;

    const syncScrollUI = () => {
      const sy = window.scrollY || 0;
      smoothVel += clamp((sy - lastSY) * 0.04, -2, 2);
      lastSY = sy;

      scrollProgVal = clamp(sy / maxScroll);
      if (progressFill) {
        progressFill.style.transform = `scaleX(${scrollProgVal.toFixed(4)})`;
      }

      if (railChips.length && svcCards.length) {
        const midY = window.innerHeight * 0.44;
        let bestId = svcCards[0].id;
        let bestDist = Infinity;
        for (const c of svcCards) {
          const r = c.getBoundingClientRect();
          const dist = Math.abs((r.top + r.bottom) * 0.5 - midY);
          if (dist < bestDist) {
            bestDist = dist;
            bestId = c.id;
          }
        }
        railChips.forEach((chip) =>
          chip.classList.toggle("is-active", chip.dataset.target === bestId)
        );
      }
    };

    window.addEventListener("scroll", syncScrollUI, { passive: true });
    syncScrollUI();

    let disposed = false;
    let cleanupScene = null;
    let bootTimer = 0;
    let idleId = 0;

    const startAsync = async () => {
      if (disposed) return;
      const [T, kernel] = await Promise.all([
        import("@/lib/threeSubset"),
        import("@/lib/anim/logoKernel"),
      ]);
      if (disposed) return;
      await yieldFrame();
      if (disposed) return;

      cleanupScene = await kernel.mountLogoKernel(T, {
        canvas,
        mainEl,
        getScrollState: (dt) => {
          if (typeof dt === "number" && dt > 0) {
            smoothVel *= Math.exp(-dt * 4.5);
          }
          return { scrollProgVal, smoothVel };
        },
        onRecomputeMaxScroll: (nextMax) => {
          maxScroll = nextMax;
          syncScrollUI();
        },
        isDisposed: () => disposed,
      });
    };

    const scheduleBoot = () => {
      if (disposed) return;
      const go = () => {
        if (disposed) return;
        if ("requestIdleCallback" in window) {
          idleId = window.requestIdleCallback(() => startAsync(), { timeout: 350 });
        } else {
          bootTimer = window.setTimeout(() => startAsync(), 80);
        }
      };
      if (document.readyState === "complete") {
        window.requestAnimationFrame(go);
      } else {
        window.addEventListener("load", () => window.requestAnimationFrame(go), { once: true });
      }
    };
    const paintId = window.requestAnimationFrame(scheduleBoot);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(paintId);
      if (idleId && "cancelIdleCallback" in window) {
        window.cancelIdleCallback(idleId);
      }
      if (bootTimer) window.clearTimeout(bootTimer);
      window.removeEventListener("scroll", syncScrollUI);
      if (cleanupScene) cleanupScene();
    };
  }, []);

  return (
    <>
      <canvas ref={canvasRef} id="svc-bg-canvas" aria-hidden="true" />
      <div className="svc-bg-vignette" aria-hidden="true" />
      {showTopProgress && (
        <div className="svc-progress-track" aria-hidden="true">
          <span className="svc-progress-fill" id="svc-progress-fill" />
        </div>
      )}
    </>
  );
}
