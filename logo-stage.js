/* VeVuild Technologies — Sticky Subtle 3D Point-Cloud V-Arrow Logo Backdrop (All Non-Home Pages) */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sm = (t) => t * t * (3 - 2 * t);
const TAU = Math.PI * 2;

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isSmallScreen = innerWidth < 760 || (innerWidth / Math.max(1, innerHeight)) < .85;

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

/* Ray-casting point-in-polygon helper for exact sharp bevel shapes */
function pointInPoly(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], yi = poly[i][1];
    const xj = poly[j][0], yj = poly[j][1];
    const intersect = ((yi > y) !== (yj > y)) && (x < ((xj - xi) * (y - yi)) / ((yj - yi) || 1e-9) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

/* Shortest distance from point (px, py) to polygon boundary segments */
function distToPoly(px, py, poly) {
  let minD2 = Infinity;
  let bestU = 0;
  const n = poly.length;
  for (let i = 0; i < n; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % n];
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const l2 = dx * dx + dy * dy || 1e-9;
    const t = clamp(((px - a[0]) * dx + (py - a[1]) * dy) / l2, 0, 1);
    const qx = a[0] + t * dx, qy = a[1] + t * dy;
    const d2 = (px - qx) * (px - qx) + (py - qy) * (py - qy);
    if (d2 < minD2) {
      minD2 = d2;
      bestU = (i + t) / n;
    }
  }
  return { dist: Math.sqrt(minD2), u: bestU };
}

/* ---------------- 1. Exact Geometric Builder for Uploaded VeVuild V-Arrow Logo ---------------- */
function buildVevuildLogoData(small) {
  const rng = mulberry32(20261212);
  const surfTarget = small ? 28000 : 48000;
  const edgeTarget = small ? 12000 : 22000;
  const maxTotal = surfTarget + edgeTarget;

  const pos = new Float32Array(maxTotal * 3);
  const nrm = new Float32Array(maxTotal * 3);
  // dat = [kind (0=chrome silver bevel surface, 1=crisp rim edge), intensity, rand]
  const dat = new Float32Array(maxTotal * 3);
  // aux = [loopIdx (0=outer, 1=inner groove), perimeter u (0..1), bevelHeight]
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

  // Exact V-Arrow Outer Contour (9 vertices clockwise, matching reference PNG measurements)
  const OUTER = [
    [-22.0,  12.6], // 0: Top-left outer bar corner
    [ -8.8,  12.6], // 1: Top-left inner shoulder
    [ -0.2,  -4.4], // 2: Inner V bottom crotch
    [  9.2,  13.2], // 3: Inner neck below arrowhead
    [  5.4,  15.6], // 4: Arrowhead left barb tip
    [ 22.0,  22.0], // 5: Arrowhead top-right peak
    [ 20.4,   8.8], // 6: Arrowhead bottom-right barb tip
    [ 16.7,  11.0], // 7: Arrowhead lower right neck
    [ -0.2, -22.0]  // 8: Bottom V apex
  ];

  // Exact Inner Hollow V-Groove Channel Cutout (8 vertices clockwise along the V-groove, never crossing the center V)
  const GROOVE = [
    [-16.4,   9.8], // 0: Left arm top-outer channel end
    [-11.0,   9.8], // 1: Left arm top-inner channel end
    [ -0.2,  -9.0], // 2: Inner apex of V-groove
    [ 11.4,  13.4], // 3: Arrowhead left interior corner
    [ 17.8,  17.8], // 4: Arrowhead interior pointed pocket tip
    [ 16.0,  11.6], // 5: Arrowhead right interior corner
    [ 14.8,  10.8], // 6: Right arm outer groove shoulder
    [ -0.2, -16.0]  // 7: Outer bottom apex of V-groove
  ];

  // Double-rim metallic frame around center groove:
  // Any point inside OUTER and NOT inside GROOVE belongs to the metallic V-Arrow body!
  // Compute bevel distance from the nearest wall of OUTER or GROOVE to give authentic 3D chrome bevel crest!
  let addedSurf = 0, tries = 0;
  while (addedSurf < surfTarget && tries < surfTarget * 18) {
    tries++;
    const x = (rng() * 2 - 1) * 22.5;
    const y = (rng() * 2 - 1) * 22.5;
    if (!pointInPoly(x, y, OUTER)) continue;
    if (pointInPoly(x, y, GROOVE)) continue;

    const dOut = distToPoly(x, y, OUTER);
    const dGrv = distToPoly(x, y, GROOVE);
    const minDist = Math.min(dOut.dist, dGrv.dist);
    const isOuterWall = dOut.dist <= dGrv.dist;
    const isBevelCrest = minDist < 0.72;

    // Extruded 3D bevel tent height (front/back symmetry + crisp chamfered chrome crest)
    const bevelZ = clamp(minDist * 1.15, 0.15, 2.4);
    const zSign = rng() > 0.35 ? 1 : -1;
    const z = zSign * (bevelZ + (rng() - 0.5) * 0.25);
    const it = isBevelCrest ? 0.92 : (0.38 + clamp(minDist / 3.0) * 0.42);
    const loopIdx = isOuterWall ? 0 : 1;
    const uArc = isOuterWall ? dOut.u : dGrv.u;

    // Slight specular variation: outer rim slightly brighter silver-white, inner groove rim carries faint warm tint
    addPt(x, y, z, 0, 0, zSign, isBevelCrest ? 1 : 0, it, loopIdx, uArc, bevelZ / 2.4);
    addedSurf++;
  }

  // Dense razor-crisp pinpoint edge outlines along BOTH OUTER and GROOVE polygons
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
      const a = poly[i], b = poly[(i + 1) % poly.length];
      const segPts = Math.max(20, Math.round(ptsTotal * (segLens[i] / (totalLen || 1))));
      for (let k = 0; k < segPts; k++) {
        const t = k / segPts;
        const u = (cum + t * segLens[i]) / (totalLen || 1);
        const x = a[0] + (b[0] - a[0]) * t + (rng() - 0.5) * 0.22;
        const y = a[1] + (b[1] - a[1]) * t + (rng() - 0.5) * 0.22;
        const z = (rng() - 0.5) * 1.4;
        const dx = b[0] - a[0], dy = b[1] - a[1];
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
    aux: aux.subarray(0, count * 3)
  };
}

/* ---------------- 2. Main Sticky Backdrop Initializer ---------------- */
if (typeof document !== 'undefined') {
  initLogoStage().catch((err) => console.error('Logo stage init error:', err));
}

async function initLogoStage() {
  const T = await import('three');
  const canvas = $('#svc-bg-canvas');
  if (!canvas) return;

  const cards = $$('.logo-stage-page .svc-card, .logo-stage-page .product-card, .logo-stage-page .industry-card, .logo-stage-page .panel, .logo-stage-page .value-card, .logo-stage-page .process-step');
  const railChips = $$('.services-page .svc-rail .cap-chip');
  const progressFill = $('#svc-progress-fill');

  const R3 = new T.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'high-performance' });
  R3.setClearColor(0, 0);
  const sc = new T.Scene();
  const cam = new T.PerspectiveCamera(25, 1, 1, 500);

  const data = buildVevuildLogoData(isSmallScreen);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(data.pos, 3));
  g.setAttribute('nrm', new T.BufferAttribute(data.nrm, 3));
  g.setAttribute('dat', new T.BufferAttribute(data.dat, 3));
  g.setAttribute('aux', new T.BufferAttribute(data.aux, 3));
  g.boundingSphere = new T.Sphere(new T.Vector3(), 54);

  const U = {
    intro: { value: reducedMotion ? 1 : 0 },
    time: { value: 1.5 },
    px: { value: 1 },
    camDist: { value: 96 },
    scrollProg: { value: 0 },
    scrollVel: { value: 0 },
    pulseWave: { value: -1 },
    pulseAmt: { value: 0 },
    reduced: { value: reducedMotion ? 1 : 0 }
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

      // Soft clean fade-in on load
      float introVis=1.;
      if(intro<.999){
        float tp=smoothstep(r*.20,r*.20+.80,intro);
        p=mix(p*1.08,p,tp);
        introVis=tp;
      }

      // Calm breathing wave rippling cleanly upward through the V-Arrow bevel
      float shimmer=reduced>.5?1.:(1.+.045*sin(time*1.3+r*62.8));
      float wave=reduced>.5?0.:sin(p.y*.16-time*1.9)*.22*(1.+clamp(abs(scrollVel)*.35,0.,.6));
      p.z+=wave;
      p+=n*(wave*.35);

      // Luminous silver-orange energy trace sweeping smoothly up both V-Arrow loops
      float flow=0.;
      if(reduced<.5){
        float spd=.18+clamp(abs(scrollVel)*.18,0.,.32);
        float targetU=fract(time*spd+aux.x*.5);
        float du=min(abs(aux.y-targetU),1.-abs(aux.y-targetU));
        flow=exp(-pow(du*11.,2.));
      }

      vec4 wPos=modelMatrix*vec4(p,1.);
      vec4 mv=viewMatrix*wPos;
      gl_Position=projectionMatrix*mv;

      float depthFactor=clamp((camDist+18.-(-mv.z))/36.,0.,1.);
      float backDim=mix(.38,1.,smoothstep(0.,.75,depthFactor));

      vec3 CHROME=vec3(.86,.90,.95);
      vec3 ORANGE=vec3(1.,.475,0.);
      vec3 col=CHROME;
      float alpha=1.;
      float sz=1.;

      if(kind<.5){
        col=mix(CHROME,ORANGE,flow*.35);
        alpha=it*backDim*shimmer*(.28+flow*.14);
        sz=(.74+.28*r)*mix(.70,1.05,depthFactor)*(1.+flow*.16);
      }else{
        col=mix(vec3(1.,1.,1.),ORANGE,clamp(aux.x*.25+flow*.52,0.,1.));
        alpha=it*backDim*shimmer*(.46+flow*.26);
        sz=(.84+.30*r)*mix(.72,1.06,depthFactor)*(1.+flow*.26);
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
    }`
  });

  const pts = new T.Points(g, m);
  pts.frustumCulled = false;

  const group = new T.Group();
  group.add(pts);
  sc.add(group);

  let w = 1, h = 1;
  let time = 0, last = performance.now();
  let mx = 0, my = 0, tx = 0, ty = 0;
  let lastSY = window.scrollY || 0, smoothVel = 0;
  let pulseWave = -1, pulseAmt = 0;

  const size = () => {
    w = canvas.clientWidth || window.innerWidth || 1;
    h = canvas.clientHeight || window.innerHeight || 1;
    const d = Math.min(window.devicePixelRatio || 1, 1.75);
    R3.setPixelRatio(d);
    R3.setSize(w, h, false);
    U.px.value = d * Math.max(.78, Math.min(1.22, h / 900));
    cam.aspect = w / h;
  };
  size();
  if ('ResizeObserver' in window) new ResizeObserver(size).observe(canvas);
  else addEventListener('resize', size);

  const triggerPulse = () => {
    if (reducedMotion) return;
    pulseWave = 0;
    pulseAmt = 1;
  };

  const syncScrollUI = () => {
    const sy = window.scrollY || 0;
    smoothVel += clamp((sy - lastSY) * 0.04, -2, 2);
    lastSY = sy;

    const main = $('#main');
    const maxScroll = main ? Math.max(1, main.offsetHeight - window.innerHeight) : 1;
    const prog = clamp(sy / maxScroll);
    U.scrollProg.value = prog;
    if (progressFill) progressFill.style.transform = `scaleX(${prog.toFixed(4)})`;

    if (railChips.length) {
      const svcCards = $$('.services-page .svc-card');
      if (svcCards.length) {
        const midY = window.innerHeight * 0.44;
        let bestId = svcCards[0].id;
        let bestDist = Infinity;
        for (const c of svcCards) {
          const r = c.getBoundingClientRect();
          const dist = Math.abs((r.top + r.bottom) * 0.5 - midY);
          if (dist < bestDist) { bestDist = dist; bestId = c.id; }
        }
        railChips.forEach((chip) => chip.classList.toggle('is-active', chip.dataset.target === bestId));
      }
    }
  };

  addEventListener('scroll', syncScrollUI, { passive: true });
  addEventListener('resize', syncScrollUI, { passive: true });
  syncScrollUI();

  if (!reducedMotion) {
    addEventListener('pointermove', (e) => {
      if (e.pointerType === 'mouse') {
        tx = e.clientX / Math.max(1, innerWidth) - .5;
        ty = e.clientY / Math.max(1, innerHeight) - .5;
      }
    }, { passive: true });
  }

  function frame(now) {
    if (!reducedMotion) requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000 || 0);
    last = now;
    if (document.hidden) return;

    time += dt;
    mx += (tx - mx) * .035;
    my += (ty - my) * .035;
    smoothVel *= Math.exp(-dt * 4.5);

    U.time.value = time;
    U.intro.value = reducedMotion ? 1 : sm(clamp(time / 1.4));
    U.scrollVel.value = smoothVel;

    const p = U.scrollProg.value;
    if (reducedMotion) {
      pts.rotation.set(0.04, -0.08, 0);
      group.rotation.set(0, 0, 0);
      group.position.y = 0;
    } else {
      // Graceful slow 3D volumetric float & tilt keeping clean V-Arrow silhouette
      pts.rotation.y = Math.sin(time * 0.30 + p * 1.0) * 0.26;
      pts.rotation.x = Math.cos(time * 0.24 + p * 0.5) * 0.14;
      pts.rotation.z = Math.sin(time * 0.18) * 0.04;
      group.rotation.x = my * .14;
      group.rotation.y = mx * .18;
      group.position.y = Math.sin(time * 0.75) * 1.1;
    }

    const asp = w / h;
    const isPort = asp < .85;
    // Larger balanced sticky scale (~87% height) with zero header/viewport cutoff
    const D = isPort ? 142 * Math.max(1, .56 / asp) : 114 * Math.max(1, 1.48 / asp);
    U.camDist.value = D;
    cam.position.set(0, 0, D);
    cam.up.set(0, 1, 0);
    cam.lookAt(0, 0, 0);
    cam.setViewOffset(w, h, 0, -0.04 * h, w, h);
    cam.updateProjectionMatrix();
    R3.render(sc, cam);
  }

  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  requestAnimationFrame(frame);
}
