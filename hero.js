/* VeVuild Technologies — Scroll-Driven Hero Point Cloud
   Derived from template script.js; all survey/slice/wind/price/booking code removed. */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const GL = document.documentElement.classList.contains('gl');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sm = (t) => t * t * (3 - 2 * t);
const seg = (p, a, b) => sm(clamp((p - a) / (b - a)));

// TODO: replace house cloud with abstract V-shaped logo cloud
function scan() {
  const S = Math.sin;
  const hs = (x, y) => { const s = S(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  const nz = (x, y) => {
    const i = Math.floor(x), j = Math.floor(y);
    let f = x - i, g = y - j;
    f = f * f * (3 - 2 * f);
    g = g * g * (3 - 2 * g);
    return (hs(i, j) * (1 - f) + hs(i + 1, j) * f) * (1 - g) + (hs(i, j + 1) * (1 - f) + hs(i + 1, j + 1) * f) * g;
  };
  const ss = (a, b, t) => { t = Math.min(1, Math.max(0, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
  const HX = 30, HZ = 24, M = 300, hm = new Float32Array((M + 1) * (M + 1));
  const ter = (x, z) => {
    let h = -z * .36 + (nz(x * .07 + 9, z * .07) - .5) * 4.2 + (nz(x * .33, z * .33) - .5) * .9 + (nz(x * 1.6, z * 1.6) - .5) * .16;
    const road = ss(14.4, 15.6, z) * (1 - ss(19, 20, z));
    h = h * (1 - road) + (-5.9 + x * .03) * road;
    const pad = ss(-15, -13, x) * (1 - ss(11, 13, x)) * ss(-9, -7, z) * (1 - ss(6, 7, z));
    h = h * (1 - pad) + Math.min(h, 2.8) * pad;
    const dr = ss(8.2, 8.8, x) * (1 - ss(13, 13.6, x)) * ss(6.5, 8, z) * (1 - ss(15, 15.4, z));
    h = h * (1 - dr) + (-.6 - (z - 7) * .62) * dr;
    return h;
  };
  for (let j = 0; j <= M; j++) for (let i = 0; i <= M; i++) hm[j * (M + 1) + i] = ter(-HX + i / M * 2 * HX, -HZ + j / M * 2 * HZ);
  const H = (x, z) => {
    let u = (x + HX) / (2 * HX) * M, v = (z + HZ) / (2 * HZ) * M;
    u = Math.min(M - .001, Math.max(0, u));
    v = Math.min(M - .001, Math.max(0, v));
    const i = u | 0, j = v | 0, f = u - i, g = v - j, k = j * (M + 1) + i;
    return (hm[k] * (1 - f) + hm[k + 1] * f) * (1 - g) + (hm[k + M + 1] * (1 - f) + hm[k + M + 2] * f) * g;
  };
  const B = [];
  const bx = (x0, x1, y0, y1, z0, z1, c = 2) => B.push([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2, c]);
  bx(-12, 6, -1.7, 1.2, 6.6, 12.4); bx(-12, 6, -7.4, -1.7, 6.6, 10.4); bx(-12, -11.6, -7.4, -1.7, 10.4, 12.4); bx(5.6, 6, -7.4, -1.7, 10.4, 12.4); bx(-3.4, -3, -7.4, -1.7, 10.4, 12.4);
  for (let i = 0; i < 6; i++) bx(-2.4, 5, -5.6 + i * .58, -5.4 + i * .58, 10.4, 10.56, 6);
  bx(-9.8, -5.4, -4.9, -2.6, 10.4, 10.5, 5); bx(-12, -10, 1.2, 2.95, 6.6, 12.4); bx(-2, 6, 1.2, 2.95, 6.6, 12.4); bx(-10, -2, 1.2, 2.95, 6.6, 8.4); bx(-10, -2, 1.2, 2.95, 11.5, 12.4);
  bx(-12, -11.9, 2.95, 3.95, 6.6, 12.4); bx(-12, 6, 2.95, 3.95, 12.32, 12.4);
  bx(-9, -8.2, 2.95, 3.2, 6.9, 8.2, 6); bx(-6.6, -5.8, 2.95, 3.2, 6.9, 8.2, 6); bx(1.2, 3.4, 3.55, 3.65, 8.6, 10, 5); bx(2.2, 2.4, 2.95, 3.55, 9.2, 9.4, 5); bx(.7, 1.1, 2.95, 3.45, 9, 9.5, 5); bx(3.5, 3.9, 2.95, 3.45, 9, 9.5, 5);
  bx(-11, 9, -3, 3, -4.4, 6.6); bx(-12.6, 10.6, 6.1, 6.46, -5.2, 8.1); bx(-11, 9, 3, 6.1, -4.4, -4.15); bx(8.75, 9, 3, 6.1, -4.4, 6.4); bx(-11, -10.75, 3, 6.1, -4.4, 1.6);
  for (let i = 0; i < 7; i++) bx(-10.9 + i * 3.26, -10.72 + i * 3.26, 3, 6.1, 6.2, 6.38);
  bx(-4.2, -4, 3, 6.1, -4.2, 1.2); bx(3.6, 3.8, 3, 6.1, -4.2, .4); bx(-9.6, -6.2, 3, 3.75, -1.4, .2, 5); bx(-8, -5, 3, 3.42, 3, 4, 5); bx(-8.4, -8, 3, 3.85, 2.8, 4.8, 5); bx(-6.6, -5.6, 3, 3.4, 4.6, 5.2, 5); bx(-1.6, 2, 3.7, 3.78, 2, 3.3, 5); bx(-1.5, -1.4, 3, 3.7, 2.1, 2.2, 5); bx(1.8, 1.9, 3, 3.7, 3.1, 3.2, 5);
  for (let i = 0; i < 4; i++) { bx(-1.4 + i * .9, -1 + i * .9, 3, 3.46, 1.45, 1.8, 5); bx(-1.4 + i * .9, -1 + i * .9, 3, 3.46, 3.5, 3.85, 5); }
  bx(4.6, 7.6, 3, 3.92, 2.4, 3.3, 5); bx(4.4, 8.6, 3, 5.3, -4.1, -3.5, 5); bx(5, 7, 3, 3.6, -1.6, .6, 5);
  for (let i = 0; i < 12; i++) bx(-.4, 1.2, 3 + i * .29, 3.1 + i * .29, 1.2 - i * .3 - .3, 1.2 - i * .3 + .02);
  bx(-5, 9.4, 9.36, 9.68, -7.4, 2.6); bx(-4.4, 8.6, 6.46, 9.36, -6.6, -6.4); bx(8.4, 8.6, 6.46, 9.36, -6.6, 1.2); bx(-4.4, -4.2, 6.46, 9.36, -6.6, -1.4); bx(2.6, 2.8, 6.46, 9.36, -6.4, -.6); bx(4.4, 6.4, 6.46, 6.98, -4.6, -2.4, 5); bx(4.4, 6.4, 6.98, 7.6, -4.75, -4.6, 5); bx(-3, -.6, 6.46, 7.1, -6.2, -5.4, 5); bx(-3.6, -2.4, 6.46, 7.02, -3.2, -1.4, 5); bx(-4.4, 8.6, 6.46, 7.4, 6.6, 6.66); bx(8.54, 8.6, 6.46, 7.4, 1.2, 6.66);
  for (let i = 0; i < 5; i++) bx(-4 + i * 1.6, -2.6 + i * 1.6, 9.8, 9.9 + .02 * i, -5.4, -2.4, 6);
  bx(5.6, 7.2, 9.68, 10.1, -3, -1); bx(-3.4, -2.4, 9.68, 11.5, -1.4, -.6); bx(-9, -7.6, 6.46, 6.8, -2, 0); bx(-11.6, -5.4, 6.46, 6.54, 2, 7.4, 3);
  bx(-19, -18.7, -8, 1.4, -2, 14); bx(17.6, 17.9, -7, 2, 2, 14.4); bx(-18.8, -12, -7.5, -3.6, 14, 14.3); bx(13.2, 17.8, -7.5, -3.8, 14, 14.3);
  bx(8.6, 12.6, -5.4, -4.75, 16, 17.8, 6); bx(9.3, 11.7, -4.75, -4.15, 16.1, 17.7, 6);
  const st = [[-15, 7, 2.6], [-16.2, 2, 2.2], [-14.6, -4, 2.8], [-9, -11, 2.4], [-3, -13, 2.9], [5, -12, 2.2], [11, -10, 2.7], [14, -4, 2.1], [15, 3, 2.4], [15.4, 8.6, 1.7], [-16, 11.4, 1.8], [-22, -6, 3], [-23, 6, 2.7], [21, -8, 3], [22.6, 5, 2.4], [-1, 17.2, 0], [12, -17, 3], [-14, -17, 3.1], [23, -17, 2.6], [1, -19, 2.4]]
    .filter((t) => t[2])
    .map(([x, z, r], i) => {
      const g = H(x, z), bl = [];
      for (let k = 0; k < 6; k++) {
        const a = k * 1.1 + i, q = r * .55 * (k ? 1 : 0);
        bl.push([x + Math.cos(a) * q, g + r * 1.15 + S(k * 2 + i) * r * .24, z + S(a) * q, r * (.5 + .22 * hs(i, k))]);
      }
      return { x, z, g, r, bl, cy: g + r * 1.1, R: r * 1.7 };
    });
  const bd = [];
  for (let i = 0; i < 46; i++) {
    const x = (hs(i, 1) - .5) * 52, z = (hs(i, 2) - .5) * 42, r = .4 + hs(i, 3) * hs(i, 4) * 2.2;
    if ((x > -14 && x < 12 && z > -8 && z < 15.5) || (z > 14 && z < 20.5)) continue;
    bd.push([x, H(x, z) + r * .1, z, r]);
  }
  let cl = 0;
  const bsd = (b, x, y, z) => {
    const a = Math.abs(x - b[0]) - b[3], c = Math.abs(y - b[1]) - b[4], d = Math.abs(z - b[2]) - b[5];
    const m = Math.max(a, c, d);
    if (m < 0) return m;
    const p = a > 0 ? a : 0, q = c > 0 ? c : 0, r = d > 0 ? d : 0;
    return Math.sqrt(p * p + q * q + r * r);
  };
  const HB = [-1, 2, 4, 13, 10, 10];
  function sdf(x, y, z) {
    let d = (y - H(x, z)) * .82;
    cl = 1;
    const hb = bsd(HB, x, y, z);
    if (hb > 1.2) {
      if (hb < d) { d = hb; cl = 2; }
    } else {
      for (let i = 0; i < B.length; i++) {
        const b = B[i], e = bsd(b, x, y, z);
        if (e < d) { d = e; cl = b[6]; }
      }
      if (x > 6.4 && x < 8.4 && z > 6.4 && z < 14.4) {
        const e = (y - (3 - Math.floor((z - 6.5) / .36) * .34)) * .62;
        if (e < d) { d = e; cl = 2; }
      }
    }
    if (hb > 1.2) {
      for (let i = B.length - 6; i < B.length; i++) {
        const e = bsd(B[i], x, y, z);
        if (e < d) { d = e; cl = B[i][6]; }
      }
    }
    for (let i = 0; i < st.length; i++) {
      const t = st[i], dx = x - t.x, dy = y - t.cy, dz = z - t.z, q = Math.sqrt(dx * dx + dy * dy + dz * dz) - t.R;
      if (q > d) continue;
      if (q > .8) { d = q; cl = 3; continue; }
      for (const b of t.bl) {
        const X = x - b[0], Y = y - b[1], Z = z - b[2];
        const e = (Math.sqrt(X * X + Y * Y * 1.5 + Z * Z) - b[3] - S(x * 3.1 + i) * S(y * 3.7) * S(z * 2.9) * .22) * .7;
        if (e < d) { d = e; cl = 3; }
      }
      const e = Math.max(Math.hypot(dx, dz) - .2, y - t.cy) * .9;
      if (e < d) { d = e; cl = 3; }
    }
    for (let i = 0; i < bd.length; i++) {
      const t = bd[i], X = x - t[0], Y = y - t[1], Z = z - t[2];
      const e = (Math.sqrt(X * X * .8 + Y * Y * 1.7 + Z * Z) - t[3]) * .75;
      if (e < d) { d = e; cl = 1; }
    }
    return d;
  }
  const LN = [.42, .78, .46];
  let buf, n = 0;
  const CH = 12000;
  const nb = () => { buf = new Float32Array(CH * 5); n = 0; };
  nb();
  const flush = () => { if (!n) return; const b = buf.slice(0, n * 5); postMessage(b, [b.buffer]); nb(); };
  let sd = 1;
  const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  function ray(ox, oy, oz, dx, dy, dz) {
    let t = 2, hit = false, x, y, z;
    for (let i = 0; i < 90; i++) {
      x = ox + dx * t; y = oy + dy * t; z = oz + dz * t;
      if (t > 78 || Math.abs(x) > HX || Math.abs(z) > HZ) { if (t > 40) return; t += 1; continue; }
      if (y > 2.2 && y < 2.8 && x > -10 && x < -2 && z > 8.4 && z < 11.5 && rnd() < .34) { y = 2.72; cl = 4; hit = true; break; }
      const d = sdf(x, y, z);
      if (d < .018 + t * .0002) { hit = true; break; }
      t += Math.max(d, .012);
    }
    if (!hit) return;
    if (Math.abs(x) > HX - .6 || z > 20.6 || Math.abs(z) > HZ - .6) return;
    const c = cl, e = .05, d0 = sdf(x, y, z);
    const nx = sdf(x + e, y, z) - d0, ny = sdf(x, y + e, z) - d0, nzv = sdf(x, y, z + e) - d0;
    const l = Math.hypot(nx, ny, nzv) || 1;
    let it = .34 + .66 * Math.max(0, (nx * LN[0] + ny * LN[1] + nzv * LN[2]) / l);
    if (c === 3) { it *= .55 + rnd() * .5; x += (rnd() - .5) * .34; y += (rnd() - .5) * .3; z += (rnd() - .5) * .34; }
    if (c === 1) it *= .62 + .3 * nz(x * 2, z * 2);
    if (c === 4) it = .5 + .4 * rnd();
    const j = .012, o = n * 5;
    buf[o] = x + (rnd() - .5) * j; buf[o + 1] = y + (rnd() - .5) * j; buf[o + 2] = z + (rnd() - .5) * j;
    buf[o + 3] = c; buf[o + 4] = Math.min(1, it);
    if (++n === CH) flush();
  }
  const PASS = 10, ord = [0, 5, 2, 7, 4, 9, 1, 6, 3, 8];
  for (let k = 0; k < PASS; k++) {
    for (const zc of [-17, -7, 3, 13]) {
      for (let li = ord[k]; li < 330; li += PASS) {
        const x = -29 + li / 330 * 58, zz = zc + (li % 2) * .04;
        for (let j = 0; j < 124; j++) {
          const a = (j / 123 - .5) * 1.02 + (rnd() - .5) * .0015;
          ray(x, 34, zz, S(.09), -Math.cos(a), S(a));
        }
      }
    }
    for (const [sx0, sz0, dist, Y, lines, cnt, lo, hi] of [[0, 1, 30, 7, 430, 230, -.5, .12], [0, 1, 27, 19, 380, 190, -.95, -.2], [1, 0, 33, 12, 270, 180, -.66, .02], [-1, 0, 33, 12, 270, 180, -.66, .02], [0, -1, 29, 18, 260, 150, -.8, -.1]]) {
      for (let li = ord[k]; li < lines; li += PASS) {
        const u = (li / (lines - 1) - .5) * 56, skew = S(li * .9) * .02;
        const X = sx0 * dist + (sz0 ? u : 0), Z = sz0 * dist + (sx0 ? u : 0);
        const yaw = skew + .14 * (li % 2 ? 1 : -1);
        const fx = -sx0 * Math.cos(yaw) + (sz0 ? S(yaw) : 0);
        const fz = -sz0 * Math.cos(yaw) + (sx0 ? S(yaw) : 0);
        for (let j = 0; j < cnt; j++) {
          const v = lo + (hi - lo) * (j + (li % 4) * .25) / (cnt - 1);
          ray(X, Y, Z, fx * Math.cos(v), S(v), fz * Math.cos(v));
        }
      }
    }
    flush();
    postMessage(k === PASS - 1 ? 'end' : 'pass');
  }
}

let total = 0;
const listen = [];
const AB = new Float32Array(560000 * 5);
const onPts = (f) => { listen.push(f); };

function take(b) {
  if (typeof b === 'string') {
    listen.forEach((f) => f(b));
    return;
  }
  if (total * 5 + b.length > AB.length) return;
  AB.set(b, total * 5);
  total += b.length / 5;
  listen.forEach((f) => f(null));
}

const startScan = () => {
  try {
    const w = new Worker(URL.createObjectURL(new Blob(['(' + scan + ')()'], { type: 'text/javascript' })));
    w.onmessage = (e) => take(e.data);
  } catch (e) {
    document.documentElement.classList.remove('gl');
  }
};

(GL ? initHero().catch(() => document.documentElement.classList.remove('gl')) : Promise.resolve()).then(() => {
  if (document.documentElement.classList.contains('gl')) startScan();
});

async function initHero() {
  const T = await import('three');
  const canvas = $('#cloud');
  const stage = $('.stage');
  const sec = $('.flight');
  if (!canvas || !stage || !sec) return;

  const R3 = new T.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'high-performance' });
  R3.setClearColor(0, 0);
  const sc = new T.Scene();
  const cam = new T.PerspectiveCamera(24, 1, 1, 400);

  const N = 560000;
  const g = new T.BufferGeometry();
  const pos = new T.BufferAttribute(new Float32Array(N * 3), 3);
  const dat = new T.BufferAttribute(new Float32Array(N * 3), 3);
  g.setAttribute('position', pos);
  g.setAttribute('dat', dat);
  g.setDrawRange(0, 0);
  g.boundingSphere = new T.Sphere(new T.Vector3(), 60);

  const U = {
    t: { value: 0 },
    px: { value: 1 },
    plan: { value: 0 },
    sect: { value: 0 },
    elev: { value: 0 },
    dis: { value: 0 },
    inv: { value: 0 },
    col: { value: 0 },
    sweep: { value: -40 },
    xc: { value: -.6 },
    grow: { value: 0 },
    far: { value: 70 }
  };

  /* Monochrome + Silver + Electric Orange (#FF7900) shader palette */
  const m = new T.ShaderMaterial({
    transparent: true,
    uniforms: U,
    vertexShader: `attribute vec3 dat;uniform float far,t,px,plan,sect,elev,dis,inv,sweep,xc,col,grow;varying vec4 c;
    vec3 cls(float k){
      if(k<1.5)return vec3(.34,.36,.38);
      if(k<2.5)return vec3(.06,.06,.06);
      if(k<3.5)return vec3(.26,.28,.30);
      if(k<4.5)return vec3(.48,.51,.54);
      if(k<5.5)return vec3(1.,.475,0.);
      return vec3(.18,.19,.20);
    }
    void main(){
      vec3 p=position;float r=dat.z;float a=1.;
      float ins=1.-smoothstep(1.2,1.3,abs(p.x-xc));a*=mix(1.,ins,sect);
      float dep=clamp((p.z+24.)/40.,0.,1.);
      p.y=mix(p.y,0.,plan);p.x=mix(p.x,xc,sect*ins);p.z=mix(p.z,0.,elev);
      float d=smoothstep(r*.55,r*.55+.45,dis);
      vec3 f=vec3(sin(p.y*.6+p.z*.31+r*6.)+.9,cos(p.x*.23+r*11.)*.8+.9,sin(p.x*.4+p.y*.3+r*17.));
      float out_=sect*(1.-ins);p+=f*(d*7.+out_*3.);p.y+=d*d*3.*(r-.3);a*=1.-d*.55;
      p+=.03*vec3(sin(t*1.3+r*40.),cos(t*1.1+r*31.),sin(t*.9+r*57.))*(1.-inv);
      vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
      float sw=exp(-pow((position.x-sweep)*.8,2.));
      vec3 ink=cls(dat.x);
      ink=mix(ink,mix(vec3(.68,.70,.73),vec3(.06,.06,.06),dep),elev);
      vec3 wh=mix(vec3(.32,.34,.36),vec3(1.),pow(dat.y,.85));
      float fog=clamp((-mv.z-far)/64.,0.,1.);
      wh=mix(wh,vec3(.039,.039,.039),fog*.82);
      wh=mix(wh,vec3(1.,.475,0.),sw*.92);
      c=vec4(mix(wh,ink*(1.12-dat.y*.26),inv),a*mix(1.,.62+.38*dat.y,inv));
      gl_PointSize=px*(mix(92.,112.,inv)/-mv.z)*(1.+sw*.7)*(.75+.5*r);
      if(a<.01)gl_Position=vec4(2.,2.,2.,1.);
    }`,
    fragmentShader: `varying vec4 c;void main(){vec2 q=gl_PointCoord-.5;if(dot(q,q)>.25)discard;gl_FragColor=c;}`
  });

  const pts = new T.Points(g, m);
  pts.frustumCulled = false;
  sc.add(pts);

  let done = 0;
  onPts(() => {
    for (let i = done; i < total; i++) {
      const o = i * 5, k = i * 3;
      pos.array[k] = AB[o];
      pos.array[k + 1] = AB[o + 1];
      pos.array[k + 2] = AB[o + 2];
      dat.array[k] = AB[o + 3];
      dat.array[k + 1] = AB[o + 4];
      dat.array[k + 2] = (i * .61803) % 1;
    }
    if (total > done) {
      pos.addUpdateRange(done * 3, (total - done) * 3);
      dat.addUpdateRange(done * 3, (total - done) * 3);
      pos.needsUpdate = dat.needsUpdate = true;
      done = total;
      g.setDrawRange(0, done);
      canvas.classList.add('on');
    }
  });

  let w = 1, h = 1;
  const size = () => {
    w = stage.clientWidth || 1;
    h = stage.clientHeight || 1;
    const d = Math.min(devicePixelRatio || 1, 1.75);
    R3.setPixelRatio(d);
    R3.setSize(w, h, false);
    U.px.value = d * Math.max(.72, Math.min(1.25, h / 900));
    cam.aspect = w / h;
  };
  size();
  new ResizeObserver(size).observe(stage);

  const beats = [
    [$('.b1'), .2, .27, .36, .41],
    [$('.b2'), .48, .55, .64, .69],
    [$('.b3'), .76, .83, .93, .985]
  ].filter(([el]) => el);
  const b0 = $('.b0');

  /* [progress, azimuth, elevation, distance, target, viewOffsetX, viewOffsetY] */
  const K = [
    [0, .62, .33, 78, [0, 2.6, 2], .14, -.06],
    [.1, .5, .36, 76, [0, 2.6, 2], .14, -.06],
    [.22, 0, 1.5705, 122, [0, 0, 0], .16, 0],
    [.38, 0, 1.5705, 116, [0, 0, 0], .16, 0],
    [.5, 1.5705, 0, 82, [0, 1.5, 0], .05, -.08],
    [.66, 1.5705, 0, 79, [0, 1.5, 0], .05, -.08],
    [.8, 0, 0, 92, [0, 1.2, 0], 0, -.12],
    [.93, 0, 0, 89, [0, 1.2, 0], 0, -.12],
    [1, -.3, .42, 66, [0, 3.2, 2], 0, 0]
  ];
  const KP = [
    [0, .62, .36, 108, [0, 2.6, 1], 0, -.08],
    [.1, .5, .38, 106, [0, 2.6, 1], 0, -.08],
    [.22, 0, 1.5705, 190, [0, 0, 0], 0, .12],
    [.38, 0, 1.5705, 184, [0, 0, 0], 0, .12],
    [.5, 1.5705, 0, 150, [0, 1.5, 0], 0, .12],
    [.66, 1.5705, 0, 144, [0, 1.5, 0], 0, .12],
    [.8, 0, 0, 172, [0, 1, 0], 0, .12],
    [.93, 0, 0, 167, [0, 1, 0], 0, .12],
    [1, -.3, .45, 112, [0, 3, 1], 0, 0]
  ];

  let p = 0, vis = true, last = 0, time = 0, mx = 0, my = 0, tx = 0, ty = 0, inv = 0;

  const prog = () => {
    const r = sec.getBoundingClientRect();
    const stageTop = parseFloat(getComputedStyle(stage).top) || 0;
    const span = Math.max(1, sec.offsetHeight - stage.offsetHeight);
    return clamp((stageTop - r.top) / span);
  };

  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') {
      tx = e.clientX / innerWidth - .5;
      ty = e.clientY / innerHeight - .5;
    }
  }, { passive: true });

  new IntersectionObserver((e) => { vis = e[0].isIntersecting; }).observe(stage);

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000 || 0);
    last = now;
    if (!vis || document.hidden) return;
    time += dt;
    const tp = prog();
    p += (tp - p) * (1 - Math.exp(-dt * 8));
    if (Math.abs(tp - p) < 1e-4) p = tp;
    mx += (tx - mx) * .05;
    my += (ty - my) * .05;

    const white = p > .15 && p < .955;
    stage.classList.toggle('white', white);
    inv += ((white ? 1 : 0) - inv) * (1 - Math.exp(-dt * 7));
    U.inv.value = inv;
    U.t.value = time;

    U.plan.value = seg(p, .12, .23) * (1 - seg(p, .4, .48));
    U.sect.value = seg(p, .42, .52) * (1 - seg(p, .68, .78));
    U.elev.value = seg(p, .72, .82) * (1 - seg(p, .935, .99));
    U.dis.value = Math.max(
      Math.sin(Math.PI * clamp((p - .38) / .14)) * .8,
      Math.sin(Math.PI * clamp((p - .66) / .15)) * .75,
      seg(p, .05, .13) * (1 - seg(p, .12, .2)) * .4
    );
    U.sweep.value = p < .16 ? -42 + (time * 9 % 110) : p > .95 ? -42 + (time * 16 % 100) : -99;

    const A = w / h < .85 ? KP : K;
    let i = 0;
    while (i < A.length - 2 && p > A[i + 1][0]) i++;
    const a = A[i], b = A[i + 1];
    const t = sm(clamp((p - a[0]) / (b[0] - a[0])));
    const L = (x, y) => x + (y - x) * t;
    const free = 1 - U.inv.value;
    const az = L(a[1], b[1]) + (mx * .22 + Math.sin(time * .12) * .05) * free;
    const el = clamp(L(a[2], b[2]) + my * .07 * free, -.2, 1.5706);
    let D = L(a[3], b[3]);
    const asp = w / h;
    if (A === K) D *= Math.max(1, 1.45 / asp);
    U.far.value = D - 8;
    const tg = a[4].map((v, k) => L(v, b[4][k]));

    cam.position.set(
      tg[0] + Math.sin(az) * Math.cos(el) * D,
      tg[1] + Math.sin(el) * D,
      tg[2] + Math.cos(az) * Math.cos(el) * D
    );
    const lift = seg(el, .9, 1.57);
    cam.up.set(-Math.sin(az) * lift, 1 - lift * .999, -Math.cos(az) * lift).normalize();
    cam.lookAt(...tg);
    cam.setViewOffset(w, h, -L(a[5], b[5]) * w, L(a[6], b[6]) * h, w, h);
    cam.updateProjectionMatrix();
    R3.render(sc, cam);

    if (b0) {
      b0.style.transform = `translateY(${-seg(p, .02, .15) * 48}vh)`;
      b0.style.opacity = 1 - seg(p, .035, .085);
      b0.style.pointerEvents = p > .06 ? 'none' : '';
    }
    beats.forEach(([elBeat, i0, i1, o0, o1]) => {
      const k = Math.min(seg(p, i0, i1), 1 - seg(p, o0, o1));
      elBeat.style.opacity = k;
      elBeat.style.transform = `translateY(${(1 - seg(p, i0, i1)) * 36 - seg(p, o0, o1) * 36}px)`;
      elBeat.style.pointerEvents = k < .5 ? 'none' : '';
    });
  }

  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    document.documentElement.classList.remove('gl');
    $$('.beat').forEach((x) => x.removeAttribute('style'));
  });

  p = prog();
  requestAnimationFrame(frame);
}
