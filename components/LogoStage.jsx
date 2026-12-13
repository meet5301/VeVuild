"use client";

import { useEffect, useRef } from "react";

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sm = (t) => t * t * (3 - 2 * t);

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pointInPoly(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0];
    const yi = poly[i][1];
    const xj = poly[j][0];
    const yj = poly[j][1];
    const intersect =
      yi > y !== yj > y &&
      x < ((xj - xi) * (y - yi)) / ((yj - yi) || 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function distToPoly(px, py, poly) {
  let minD2 = Infinity;
  let bestU = 0;
  const n = poly.length;
  for (let i = 0; i < n; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % n];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const l2 = dx * dx + dy * dy || 1e-9;
    const t = clamp(((px - a[0]) * dx + (py - a[1]) * dy) / l2, 0, 1);
    const qx = a[0] + t * dx;
    const qy = a[1] + t * dy;
    const d2 = (px - qx) * (px - qx) + (py - qy) * (py - qy);
    if (d2 < minD2) {
      minD2 = d2;
      bestU = (i + t) / n;
    }
  }
  return { dist: Math.sqrt(minD2), u: bestU };
}

const OUTER = [
  [-22.0,  12.6],
  [ -8.8,  12.6],
  [ -0.2,  -4.4],
  [  9.2,  13.2],
  [  5.4,  15.6],
  [ 22.0,  22.0],
  [ 20.4,   8.8],
  [ 16.7,  11.0],
  [ -0.2, -22.0],
];

const GROOVE = [
  [-16.4,   9.8],
  [-11.0,   9.8],
  [ -0.2,  -9.0],
  [ 11.4,  13.4],
  [ 17.8,  17.8],
  [ 16.0,  11.6],
  [ 14.8,  10.8],
  [ -0.2, -16.0],
];

const yieldFrame = () => new Promise((resolve) => window.setTimeout(resolve, 0));

async function buildVevuildLogoDataAsync(tier, isDisposed) {
  const rng = mulberry32(20261212);
  const surfTarget = tier === 2 ? 15000 : tier === 1 ? 24000 : 48000;
  const edgeTarget = tier === 2 ? 7500 : tier === 1 ? 11000 : 22000;
  const maxTotal = surfTarget + edgeTarget;

  const pos = new Float32Array(maxTotal * 3);
  const nrm = new Float32Array(maxTotal * 3);
  const dat = new Float32Array(maxTotal * 3);
  const aux = new Float32Array(maxTotal * 3);
  let count = 0;

  const addPt = (x, y, z, nx, ny, nz, kind, it, a0, a1, a2) => {
    if (count >= maxTotal) return;
    const i = count * 3;
    pos[i] = x; pos[i + 1] = y; pos[i + 2] = z;
    nrm[i] = nx; nrm[i + 1] = ny; nrm[i + 2] = nz;
    dat[i] = kind; dat[i + 1] = it; dat[i + 2] = rng();
    aux[i] = a0; aux[i + 1] = a1; aux[i + 2] = a2;
    count++;
  };

  let addedSurf = 0;
  let tries = 0;
  const maxTries = surfTarget * 18;
  let sliceT0 = performance.now();
  while (addedSurf < surfTarget && tries < maxTries) {
    if (isDisposed()) return null;
    tries++;
    if ((tries & 2047) === 0 && performance.now() - sliceT0 >= 10) {
      await yieldFrame();
      sliceT0 = performance.now();
      if (isDisposed()) return null;
    }
    const x = (rng() * 2 - 1) * 22.5;
    const y = (rng() * 2 - 1) * 22.5;
    if (!pointInPoly(x, y, OUTER)) continue;
    if (pointInPoly(x, y, GROOVE)) continue;

    const dOut = distToPoly(x, y, OUTER);
    const dGrv = distToPoly(x, y, GROOVE);
    const minDist = Math.min(dOut.dist, dGrv.dist);
    const isOuterWall = dOut.dist <= dGrv.dist;
    const isBevelCrest = minDist < 0.72;

    const bevelZ = clamp(minDist * 1.15, 0.15, 2.4);
    const zSign = rng() > 0.35 ? 1 : -1;
    const z = zSign * (bevelZ + (rng() - 0.5) * 0.25);
    const it = isBevelCrest ? 0.92 : 0.38 + clamp(minDist / 3.0) * 0.42;
    const loopIdx = isOuterWall ? 0 : 1;
    const uArc = isOuterWall ? dOut.u : dGrv.u;

    addPt(x, y, z, 0, 0, zSign, isBevelCrest ? 1 : 0, it, loopIdx, uArc, bevelZ / 2.4);
    addedSurf++;
  }

  if (isDisposed()) return null;

  const sampleEdgeLoop = (poly, ptsTotal, loopIdx, kindVal) => {
    let totalLen = 0;
    const segLens = poly.map((p, i) => {
      const q = poly[(i + 1) % poly.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      totalLen += l;
      return l;
    });
    let cum = 0;
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i];
      const b = poly[(i + 1) % poly.length];
      const segPts = Math.max(20, Math.round(ptsTotal * (segLens[i] / (totalLen || 1))));
      for (let k = 0; k < segPts; k++) {
        const t = k / segPts;
        const u = (cum + t * segLens[i]) / (totalLen || 1);
        const x = a[0] + (b[0] - a[0]) * t + (rng() - 0.5) * 0.22;
        const y = a[1] + (b[1] - a[1]) * t + (rng() - 0.5) * 0.22;
        const z = (rng() - 0.5) * 1.4;
        const dx = b[0] - a[0];
        const dy = b[1] - a[1];
        const dl = Math.hypot(dx, dy) || 1;
        addPt(x, y, z, dx / dl, dy / dl, 0, kindVal, 0.98, loopIdx, u, 1.0);
      }
      cum += segLens[i];
    }
  };

  sampleEdgeLoop(OUTER, Math.floor(edgeTarget * 0.60), 0, 1);
  sampleEdgeLoop(GROOVE, Math.floor(edgeTarget * 0.40), 1, 1);

  return {
    count,
    pos: pos.subarray(0, count * 3),
    nrm: nrm.subarray(0, count * 3),
    dat: dat.subarray(0, count * 3),
    aux: aux.subarray(0, count * 3),
  };
}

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
      const T = await import("three");
      if (disposed) return;
      await yieldFrame();
      if (disposed) return;

      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const isPhone = window.innerWidth < 760;
      const isSmallScreen =
        isPhone || window.innerWidth / Math.max(1, window.innerHeight) < 0.85;
      const cores = navigator.hardwareConcurrency || 4;
      const mem = navigator.deviceMemory || 4;
      const isWeak = cores <= 4 || mem <= 4;
      const tier = isPhone && isWeak ? 2 : isSmallScreen ? 1 : isWeak ? 1 : 0;

      let R3;
      try {
        R3 = new T.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: false,
          powerPreference: "high-performance",
        });
      } catch (err) {
        console.error("Logo stage init error:", err);
        return;
      }

      const data = await buildVevuildLogoDataAsync(tier, () => disposed);
      if (!data || disposed) {
        R3.dispose();
        return;
      }

      R3.setClearColor(0, 0);
      const sc = new T.Scene();
      const cam = new T.PerspectiveCamera(25, 1, 1, 500);

      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.BufferAttribute(data.pos, 3));
      g.setAttribute("nrm", new T.BufferAttribute(data.nrm, 3));
      g.setAttribute("dat", new T.BufferAttribute(data.dat, 3));
      g.setAttribute("aux", new T.BufferAttribute(data.aux, 3));
      g.boundingSphere = new T.Sphere(new T.Vector3(), 54);

      const U = {
        intro: { value: reducedMotion ? 1 : 0 },
        time: { value: 1.5 },
        px: { value: 1 },
        camDist: { value: 96 },
        scrollProg: { value: scrollProgVal },
        scrollVel: { value: 0 },
        pulseWave: { value: -1 },
        pulseAmt: { value: 0 },
        reduced: { value: reducedMotion ? 1 : 0 },
      };

      const m = new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        uniforms: U,
        vertexShader: `attribute vec3 nrm,dat,aux;
    uniform float intro,time,px,camDist,scrollProg,scrollVel,pulseWave,pulseAmt,reduced;
    varying vec4 vCol;
    varying float vSoft;

    void main(){
      float kind=dat.x;
      float it=dat.y;
      float r=dat.z;
      vec3 p=position;
      vec3 n=normalize(nrm+vec3(.0001));

      float introVis=1.;
      float introEnergy=0.;
      if(intro<.999&&reduced<.5){
        float tp=smoothstep(r*.32,r*.32+.68,intro);
        vec3 scatter=vec3(sin(r*43.1+p.y*.2),cos(r*37.7+p.x*.2),sin(r*29.3))*(1.-tp)*9.5;
        p=mix(p*1.28,p,tp)+scatter;
        introVis=smoothstep(0.,.14,intro)*(.52+.48*tp);
        introEnergy=sin(tp*3.14159)*.82;
      }

      float shimmer=reduced>.5?1.:(1.+.045*sin(time*1.3+r*62.8));
      float wave=reduced>.5?0.:sin(p.y*.16-time*1.9)*.22*(1.+clamp(abs(scrollVel)*.35,0.,.6));
      p.z+=wave;
      p+=n*(wave*.35);

      float flow=0.;
      if(reduced<.5){
        float spd=.18+clamp(abs(scrollVel)*.18,0.,.32);
        float targetU=fract(time*spd+aux.x*.5);
        float du=min(abs(aux.y-targetU),1.-abs(aux.y-targetU));
        flow=exp(-pow(du*11.,2.));
      }
      float hi=clamp(flow+introEnergy,0.,1.);

      vec4 wPos=modelMatrix*vec4(p,1.);
      vec4 mv=viewMatrix*wPos;
      gl_Position=projectionMatrix*mv;

      float depthFactor=clamp((camDist+18.-(-mv.z))/36.,0.,1.);
      float backDim=mix(.46,1.,smoothstep(0.,.75,depthFactor));

      vec3 CHROME=vec3(.88,.91,.96);
      vec3 ORANGE=vec3(1.,.475,0.);
      vec3 col=CHROME;
      float alpha=1.;
      float sz=1.;

      if(kind<.5){
        col=mix(CHROME,ORANGE,hi*.42);
        alpha=it*backDim*shimmer*(.40+hi*.20);
        sz=(.84+.30*r)*mix(.74,1.06,depthFactor)*(1.+hi*.18);
      }else{
        col=mix(vec3(1.,1.,1.),ORANGE,clamp(aux.x*.25+hi*.56,0.,1.));
        alpha=it*backDim*shimmer*(.64+hi*.32);
        sz=(.94+.32*r)*mix(.76,1.08,depthFactor)*(1.+hi*.28);
      }

      vCol=vec4(col,clamp(alpha*introVis,0.,1.));
      vSoft=9.8;
      gl_PointSize=px*sz*(62./max(22.,-mv.z));
      if(vCol.a<.008)gl_Position=vec4(2.,2.,2.,1.);
    }`,
        fragmentShader: `varying vec4 vCol;varying float vSoft;void main(){
      vec2 q=gl_PointCoord-.5;
      float d2=dot(q,q);
      if(d2>.25)discard;
      float glow=exp(-d2*vSoft);
      gl_FragColor=vec4(vCol.rgb,vCol.a*glow);
    }`,
      });

      const pts = new T.Points(g, m);
      pts.frustumCulled = false;

      const group = new T.Group();
      group.add(pts);
      sc.add(group);

      let w = 1;
      let h = 1;
      let time = 0;
      let last = performance.now();
      let mx = 0;
      let my = 0;
      let tx = 0;
      let ty = 0;
      let rafId = 0;
      let vis = true;
      let resizeTimer = 0;

      let dprCap = isPhone ? (isWeak ? 1.25 : 1.5) : Math.min(window.devicePixelRatio || 1, 2);
      const densityBoost = tier === 2 ? 1.25 : tier === 1 ? 1.12 : 1.0;
      let avgDt = 1 / 60;
      let perfFrames = 0;
      let qualityStep = 0;

      const size = (force) => {
        const nw = canvas.clientWidth || window.innerWidth || 1;
        const nh = canvas.clientHeight || window.innerHeight || 1;
        maxScroll = mainEl ? Math.max(1, mainEl.offsetHeight - window.innerHeight) : 1;
        syncScrollUI();
        if (!force && isPhone && Math.abs(nw - w) < 2 && Math.abs(nh - h) < 120) {
          return;
        }
        w = nw;
        h = nh;
        const d = Math.min(window.devicePixelRatio || 1, dprCap);
        R3.setPixelRatio(d);
        R3.setSize(w, h, false);
        U.px.value = d * Math.max(0.78, Math.min(1.22, h / 900)) * densityBoost;
        cam.aspect = w / h;
      };
      size(true);

      const onResizeThrottled = () => {
        if (resizeTimer) window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(() => {
          size(false);
          if (reducedMotion) renderOne(performance.now());
        }, 150);
      };

      let resizeObserver = null;
      if ("ResizeObserver" in window) {
        resizeObserver = new ResizeObserver(onResizeThrottled);
        resizeObserver.observe(canvas);
      } else {
        window.addEventListener("resize", onResizeThrottled);
      }
      window.addEventListener("orientationchange", onResizeThrottled);

      const onPointerMove = (e) => {
        if (e.pointerType === "mouse") {
          tx = e.clientX / Math.max(1, window.innerWidth) - 0.5;
          ty = e.clientY / Math.max(1, window.innerHeight) - 0.5;
        }
      };
      if (!reducedMotion) {
        window.addEventListener("pointermove", onPointerMove, { passive: true });
      }

      const onContextLost = (e) => {
        e.preventDefault();
        stopLoop();
      };
      canvas.addEventListener("webglcontextlost", onContextLost);

      function renderOne(now) {
        const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
        last = now;
        time += dt;
        mx += (tx - mx) * 0.035;
        my += (ty - my) * 0.035;
        smoothVel *= Math.exp(-dt * 4.5);

        if (!reducedMotion && dt > 0) {
          avgDt = avgDt * 0.9 + dt * 0.1;
          perfFrames++;
          if (perfFrames > 45 && 1 / avgDt < 35 && qualityStep < 2) {
            qualityStep++;
            perfFrames = 0;
            if (qualityStep === 1) {
              dprCap = 1;
              size(true);
              g.setDrawRange(0, Math.floor(data.count * 0.65));
            } else {
              g.setDrawRange(0, Math.floor(data.count * 0.4));
            }
          }
        }

        U.time.value = time;
        const introVal = reducedMotion ? 1 : sm(clamp(time / 1.6));
        U.intro.value = introVal;
        U.scrollProg.value = scrollProgVal;
        U.scrollVel.value = smoothVel;

        if (reducedMotion) {
          pts.rotation.set(0.04, -0.08, 0);
          group.rotation.set(0, 0, 0);
          group.position.y = 0;
        } else {
          const entrySweep = (1 - introVal) * 0.48;
          pts.rotation.y = Math.sin(time * 0.30) * 0.24 - entrySweep;
          pts.rotation.x = Math.cos(time * 0.24) * 0.12 + (1 - introVal) * 0.14;
          pts.rotation.z = Math.sin(time * 0.18) * 0.04;
          group.rotation.x = my * 0.14;
          group.rotation.y = mx * 0.18;
          group.position.y = Math.sin(time * 0.75) * 0.85;
        }

        const asp = w / h;
        const isPort = asp < 0.85;
        const D = isPort ? 116 : 114 * Math.max(1, 1.38 / asp);
        U.camDist.value = D;
        cam.position.set(0, 0, D);
        cam.up.set(0, 1, 0);
        cam.lookAt(0, 0, 0);
        cam.setViewOffset(w, h, 0, -0.04 * h, w, h);
        cam.updateProjectionMatrix();
        R3.render(sc, cam);
      }

      const scheduleLoop = () => {
        if (disposed || reducedMotion || !vis || document.hidden || rafId) return;
        last = performance.now();
        rafId = window.requestAnimationFrame(tick);
      };

      const stopLoop = () => {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      };

      function tick(now) {
        rafId = 0;
        if (disposed || !vis || document.hidden) return;
        renderOne(now);
        if (!reducedMotion) {
          rafId = window.requestAnimationFrame(tick);
        }
      }

      let interObserver = null;
      if ("IntersectionObserver" in window) {
        interObserver = new IntersectionObserver((entries) => {
          vis = entries[0].isIntersecting;
          if (vis) {
            if (reducedMotion) renderOne(performance.now());
            else scheduleLoop();
          } else {
            stopLoop();
          }
        });
        interObserver.observe(canvas);
      }

      const onVisibilityChange = () => {
        if (document.hidden) {
          stopLoop();
        } else if (vis) {
          if (reducedMotion) renderOne(performance.now());
          else scheduleLoop();
        }
      };
      document.addEventListener("visibilitychange", onVisibilityChange);

      renderOne(performance.now());
      if (!reducedMotion && vis && !document.hidden) {
        scheduleLoop();
      }

      cleanupScene = () => {
        stopLoop();
        if (resizeTimer) window.clearTimeout(resizeTimer);
        if (resizeObserver) resizeObserver.disconnect();
        else window.removeEventListener("resize", onResizeThrottled);
        window.removeEventListener("orientationchange", onResizeThrottled);
        if (interObserver) interObserver.disconnect();
        if (!reducedMotion) {
          window.removeEventListener("pointermove", onPointerMove);
        }
        document.removeEventListener("visibilitychange", onVisibilityChange);
        canvas.removeEventListener("webglcontextlost", onContextLost);
        g.dispose();
        m.dispose();
        R3.dispose();
      };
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
