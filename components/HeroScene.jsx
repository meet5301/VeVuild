"use client";

import { useEffect, useRef } from "react";
import { HOME_HERO } from "@/data/home";

const yieldFrame = () => new Promise((resolve) => window.setTimeout(resolve, 0));

export default function HeroScene() {
  const secRef = useRef(null);
  const stageRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const sec = secRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!sec || !stage || !canvas) return;
    if (!document.documentElement.classList.contains("gl")) return;

    let disposed = false;
    let cleanupScene = null;
    let bootTimer = 0;
    let idleId = 0;

    const startAsync = async () => {
      if (disposed) return;
      const [T, kernel] = await Promise.all([
        import("@/lib/threeSubset"),
        import("@/lib/anim/heroKernel"),
      ]);
      if (disposed) return;
      await yieldFrame();
      if (disposed) return;

      cleanupScene = await kernel.mountHeroKernel(T, {
        sec,
        stage,
        canvas,
        isDisposed: () => disposed,
      });
    };

    const scheduleBoot = () => {
      if (disposed) return;
      const go = () => {
        if (disposed) return;
        if ("requestIdleCallback" in window) {
          idleId = window.requestIdleCallback(() => startAsync(), { timeout: 800 });
        } else {
          bootTimer = window.setTimeout(() => startAsync(), 120);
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
      if (cleanupScene) cleanupScene();
    };
  }, []);

  return (
    <section
      ref={secRef}
      className="flight"
      aria-label="VeVuild Technologies overview"
    >
      <div ref={stageRef} className="stage">
        <div className="hero-fallback" aria-hidden="true" />
        <canvas ref={canvasRef} id="cloud" aria-hidden="true" />

        <div className="beat b0">
          <div className="b0-inner">
            <p className="kicker intro-kicker">{HOME_HERO.kicker}</p>
            <h1>
              {HOME_HERO.titlePrefix}
              <i>{HOME_HERO.titleItalic}</i>
              {HOME_HERO.titleSuffix}
            </h1>
            <p className="b0-lead">{HOME_HERO.lead}</p>
            <div className="b0-actions">
              <a className="btn" href={HOME_HERO.primaryAction.href}>
                {HOME_HERO.primaryAction.label}
              </a>
              <a className="btn-sec" href={HOME_HERO.secondaryAction.href}>
                {HOME_HERO.secondaryAction.label}
              </a>
            </div>
            <div className="b0-chips" aria-label="Core capabilities">
              {HOME_HERO.chips.map((chip) => (
                <a key={chip.href} className="cap-chip" href={chip.href}>
                  {chip.label}
                </a>
              ))}
            </div>
          </div>
        </div>

        {HOME_HERO.beats.map((beat) => (
          <div key={beat.className} className={beat.className}>
            <div className="beat-copy">
              <p className="kicker">{beat.kicker}</p>
              <h2>{beat.title}</h2>
              <p>{beat.description}</p>
            </div>
          </div>
        ))}

        <p className="scan-tag" aria-hidden="true">
          <span className="dot" />
          <span>{HOME_HERO.scanLabel}</span>
        </p>
      </div>
    </section>
  );
}
