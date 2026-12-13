"use client";

import { useEffect, useRef } from "react";
import { HOME_HERO } from "@/data/home";

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sm = (t) => t * t * (3 - 2 * t);
const seg = (p, a, b) => sm(clamp((p - a) / (b - a)));

const LAND_POLYS = [
  [[-168, 66], [-162, 70], [-156, 71.3], [-141, 70], [-133, 69], [-125, 70], [-110, 68], [-95, 68],
   [-92, 63], [-94, 59], [-88, 56], [-80, 52], [-78, 56], [-79, 62], [-66, 60], [-56, 52],
   [-60, 46], [-67, 45], [-70, 42], [-74, 40.5], [-76, 36], [-81, 31], [-80.2, 25.3], [-82.5, 27.5],
   [-84, 30], [-89.5, 29.3], [-95, 29], [-97.5, 26], [-96, 19], [-90.5, 21.3], [-87, 21.3], [-88.3, 16],
   [-83.5, 14.5], [-83, 10], [-78, 8.2], [-79.5, 9], [-85, 10.5], [-92, 14.5], [-100, 16.8], [-105.5, 20.5],
   [-109, 25], [-113.5, 31], [-110, 23], [-112, 25], [-117, 32.5], [-121, 35], [-124.5, 41], [-124, 48],
   [-130, 54], [-138, 59], [-148, 60], [-154, 57], [-162, 55], [-166, 60]],

  [[-84, 73], [-72, 72], [-62, 66], [-66, 62], [-76, 64], [-82, 69]],
  [[-118, 73], [-104, 73], [-102, 69], [-115, 69]],
  [[-86, 82], [-64, 82], [-76, 76], [-88, 77]],

  [[-84.8, 22], [-79, 23], [-74.3, 20.2], [-77.5, 19.9], [-82, 21.5]],
  [[-74.3, 19.8], [-68.4, 18.6], [-71.5, 17.8], [-74, 18.5]],

  [[-52, 60], [-54, 68], [-60, 76], [-48, 82], [-25, 83.2], [-18, 76], [-24, 70], [-36, 65], [-43, 60]],

  [[-24, 65.5], [-15, 66.2], [-13.6, 64.8], [-22.5, 63.8]],

  [[-78, 8.5], [-75, 11], [-70, 12], [-62, 10.5], [-52, 4.5], [-49, 0], [-42, -2.5], [-35, -6],
   [-38, -13], [-40, -21], [-48, -26], [-53, -34], [-58, -38], [-64, -41], [-67, -47], [-68.5, -54.8],
   [-73, -53], [-75, -46], [-72, -36], [-70.5, -24], [-71.5, -17], [-77.5, -12], [-81.2, -5], [-79.8, 1]],

  [[-5.5, 50.1], [-3, 51.3], [-4.8, 53], [-5, 55], [-5.8, 58.4], [-2, 57.7], [-1.5, 55], [1.7, 52.6], [1.3, 51.2]],
  [[-10.2, 51.8], [-9.5, 54.4], [-6.2, 55.2], [-6, 52.2]],

  [[-9.3, 37], [-9, 43], [-2, 43.4], [-4.5, 48.4], [2, 51], [7, 54], [8.5, 57], [11, 55], [14, 54], [20, 55],
   [24, 59.5], [21, 63], [24, 65.8], [18, 63], [12, 58], [10.5, 59.5], [5.2, 60.5], [7, 63], [16, 69],
   [26, 71], [31, 70], [40, 67], [46, 68], [60, 69], [60, 44], [47, 45], [40, 43.5], [36, 46], [30, 46],
   [28, 41.5], [26, 40], [23, 38], [22, 37], [19.5, 40], [14, 45.5], [12.5, 44], [16, 41], [18.3, 40],
   [15.8, 38], [13.5, 41], [9.5, 44.3], [5, 43.3], [3.2, 42.3], [0, 38.5], [-5.5, 36.4]],

  [[-6, 35.2], [3, 36.5], [10.8, 37], [11.5, 33], [20, 32.5], [25, 31.5], [32.5, 31.2], [35, 27],
   [38.5, 20], [43.4, 12.6], [51.3, 11.8], [48, 4], [41, -2], [40, -10], [40.5, -16], [35, -20],
   [32.5, -26], [28, -33], [20, -34.8], [18.3, -34], [15, -26], [12, -16], [13.2, -9], [9.5, -1],
   [9.2, 4], [4, 6.2], [-2, 5], [-8, 4.5], [-14, 9], [-17.5, 14.7], [-16, 21], [-12, 28], [-9.5, 32]],

  [[49.3, -12.1], [50.4, -15.5], [47.5, -24.8], [44.2, -25.4], [43.3, -21.5], [46.5, -15.5]],

  [[26.5, 40], [36, 41.5], [42, 41.5], [48, 43], [53, 46], [60, 44], [60, 69], [72, 72], [85, 73.5],
   [104, 77.5], [122, 73], [140, 72], [160, 70], [178, 66.5], [170, 61], [162, 59], [162, 55], [156.7, 51],
   [155, 57], [146, 59], [138, 56], [141, 52], [135, 44], [129.5, 41], [129, 35.2], [126.5, 35.2], [126, 38],
   [122, 39.5], [120, 37], [122, 31], [119, 25], [114, 22.3], [108, 21.5], [109.2, 13], [105, 8.6],
   [100.5, 13.5], [103.8, 1.4], [100, 5.5], [98.2, 10], [96.5, 16.5], [92, 21], [89, 22], [85, 19.5],
   [80.2, 13], [77.5, 8.1], [73, 17], [69, 22.5], [66.5, 25], [60, 25.3], [56.5, 26.5], [50, 29.8],
   [54, 24.5], [59.8, 22.5], [52, 15.5], [43.5, 12.6], [39, 21.5], [35, 29.5], [34.5, 32], [36, 36.8],
   [28, 36.5]],

  [[79.8, 9.6], [81.8, 7.6], [80.6, 5.9], [79.8, 7.2]],

  [[130.5, 31.5], [133, 33.5], [136.5, 34.5], [140.8, 36], [141.5, 41], [139.8, 40], [136.8, 37], [132, 34.5]],
  [[140.5, 42], [142.5, 45.3], [145.5, 43.3], [142.8, 42]],

  [[120.2, 22], [121.8, 25.1], [121.4, 22.7]],
  [[120, 18.4], [122.4, 16.5], [124, 13], [126.4, 8], [124, 6], [122, 7], [122.5, 12], [120, 14.5]],

  [[95.3, 5.5], [99.5, 3], [105.8, -5.8], [103.5, -5], [97, 2]],
  [[105.5, -6.2], [114.4, -7.8], [114, -8.5], [106, -7.2]],
  [[109, 1.5], [117.5, 6.8], [118.8, 1], [116, -3.8], [111, -3.2]],
  [[119, 1.2], [125, 1.5], [122.5, -4.8], [119.5, -5.4]],
  [[131, -1.5], [141, -2.6], [150, -10.2], [143, -9], [138, -8], [133, -4]],

  [[113.5, -22], [122, -17], [130, -12], [136, -12.2], [137, -15.5], [141, -16], [142.5, -10.8],
   [146, -18], [153.5, -27], [150.5, -35], [146, -38.8], [138.5, -35], [133, -32.2], [124, -33.8],
   [115.2, -34.2], [114, -27]],
  [[144.8, -41], [148.2, -41], [147.2, -43.5], [145.4, -43]],

  [[172.8, -34.5], [178.4, -37.7], [175.3, -41.5], [174.2, -39]],
  [[174, -41], [171, -44.5], [167, -46.4], [168.5, -44], [172.5, -41.2]],

  [[-180, -78], [-150, -77], [-120, -74], [-90, -73], [-64, -64], [-58, -63.5], [-60, -72], [-40, -76],
   [-15, -71], [20, -70], [60, -68], [100, -67], [140, -67], [168, -71], [166, -77], [180, -78],
   [180, -90], [-180, -90]],
];

const WATER_POLYS = [
  [[28, 41.5], [28.5, 45.8], [33.5, 46.2], [39, 45], [41.5, 41.8], [36, 41.4]],
  [[47, 45.5], [51, 46.8], [54, 43], [53.5, 37.5], [49, 37.2], [48.5, 41.5]],
];

const GRID_W = 720;
const GRID_H = 360;
let cachedLandGrid = null;
function getLandGrid() {
  if (cachedLandGrid) return cachedLandGrid;
  const g = new Uint8Array(GRID_W * GRID_H);
  const fillPolys = (polys, val) => {
    const xs = [];
    for (let pi = 0; pi < polys.length; pi++) {
      const poly = polys[pi];
      let minLat = 90;
      let maxLat = -90;
      for (let i = 0; i < poly.length; i++) {
        const la = poly[i][1];
        if (la < minLat) minLat = la;
        if (la > maxLat) maxLat = la;
      }
      const y0 = Math.max(0, Math.floor((minLat + 90) * 2));
      const y1 = Math.min(GRID_H - 1, Math.ceil((maxLat + 90) * 2));
      for (let gy = y0; gy <= y1; gy++) {
        const lat = -90 + (gy + 0.5) * 0.5;
        xs.length = 0;
        for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
          const [xi, yi] = poly[i];
          const [xj, yj] = poly[j];
          if ((yi > lat) !== (yj > lat)) {
            xs.push(xi + ((lat - yi) * (xj - xi)) / ((yj - yi) || 1e-9));
          }
        }
        xs.sort((a, b) => a - b);
        const rowOff = gy * GRID_W;
        for (let k = 0; k + 1 < xs.length; k += 2) {
          const gx0 = Math.max(0, Math.ceil((xs[k] + 180) * 2 - 0.5));
          const gx1 = Math.min(GRID_W - 1, Math.floor((xs[k + 1] + 180) * 2 - 0.5));
          for (let gx = gx0; gx <= gx1; gx++) g[rowOff + gx] = val;
        }
      }
    }
  };
  fillPolys(LAND_POLYS, 1);
  fillPolys(WATER_POLYS, 0);
  cachedLandGrid = g;
  return g;
}

const CITIES = [
  [-74.0, 40.7], [-118.2, 34.0], [-87.6, 41.9], [-99.1, 19.4], [-122.4, 37.8], [-79.4, 43.7], [-80.2, 25.8],
  [-46.6, -23.5], [-58.4, -34.6], [-74.1, 4.7], [-77.0, -12.0], [-70.7, -33.4],
  [-0.1, 51.5], [2.3, 48.9], [13.4, 52.5], [-3.7, 40.4], [12.5, 41.9], [4.9, 52.4], [10.7, 59.9], [37.6, 55.8], [29.0, 41.0],
  [31.2, 30.0], [3.4, 6.5], [36.8, -1.3], [28.0, -26.2], [18.4, -33.9], [-7.6, 33.6],
  [55.3, 25.3], [46.7, 24.7], [72.9, 19.1], [77.2, 28.6], [77.6, 13.0], [90.4, 23.8],
  [100.5, 13.8], [103.8, 1.35], [106.8, -6.2], [121.0, 14.6],
  [114.2, 22.3], [121.5, 31.2], [116.4, 39.9], [127.0, 37.6], [139.7, 35.7], [151.2, -33.9], [145.0, -37.8], [174.8, -36.8],
];

const ARC_PAIRS = [
  [0, 12], [0, 13], [0, 7], [0, 4], [1, 41], [1, 3], [3, 9], [7, 8], [7, 15], [7, 22],
  [12, 13], [12, 27], [13, 19], [13, 21], [19, 39], [20, 27], [21, 23], [23, 24],
  [27, 29], [29, 34], [30, 38], [34, 42], [34, 37], [38, 41], [41, 42],
];

const R = 20;
const D2R = Math.PI / 180;
const llToVec = (lonDeg, latDeg, rad = R) => {
  const la = latDeg * D2R;
  const lo = lonDeg * D2R;
  const cl = Math.cos(la);
  return [rad * cl * Math.sin(lo), rad * Math.sin(la), rad * cl * Math.cos(lo)];
};

const yieldFrame = () => new Promise((resolve) => window.setTimeout(resolve, 0));

async function buildGlobeDataAsync(tier, isDisposed) {
  const landGrid = getLandGrid();
  const isLand = (latDeg, lonDeg) => {
    const gx = clamp(Math.floor((lonDeg + 180) * 2), 0, GRID_W - 1);
    const gy = clamp(Math.floor((latDeg + 90) * 2), 0, GRID_H - 1);
    return landGrid[gy * GRID_W + gx] === 1;
  };

  // Tier 0: desktop full density; Tier 1: phone/tablet; Tier 2: weak phone
  const fibTotal = tier === 2 ? 36000 : tier === 1 ? 68000 : 260000;
  const maxPts = tier === 2 ? 58000 : tier === 1 ? 100000 : 350000;
  const small = tier > 0;

  const pos = new Float32Array(maxPts * 3);
  const nrm = new Float32Array(maxPts * 3);
  const dat = new Float32Array(maxPts * 3);
  const aux = new Float32Array(maxPts * 3);
  let count = 0;

  let sd = 1337;
  const rnd = () => {
    sd = (sd * 16807) % 2147483647;
    return sd / 2147483647;
  };
  const pushPt = (x, y, z, nx, ny, nz, kind, it, a0 = 0, a1 = 0, a2 = 0) => {
    if (count >= maxPts) return;
    const k = count * 3;
    pos[k] = x; pos[k + 1] = y; pos[k + 2] = z;
    nrm[k] = nx; nrm[k + 1] = ny; nrm[k + 2] = nz;
    dat[k] = kind; dat[k + 1] = it; dat[k + 2] = (count * 0.6180339887) % 1;
    aux[k] = a0; aux[k + 1] = a1; aux[k + 2] = a2;
    count++;
  };

  const golden = Math.PI * (3 - Math.sqrt(5));
  let sliceT0 = performance.now();
  for (let i = 0; i < fibTotal; i++) {
    if ((i & 2047) === 2047 && performance.now() - sliceT0 >= 10) {
      await yieldFrame();
      sliceT0 = performance.now();
      if (isDisposed()) return null;
    }
    const yN = 1 - (i / (fibTotal - 1)) * 2;
    const radXZ = Math.sqrt(Math.max(0, 1 - yN * yN));
    const theta = golden * i;
    const xN = Math.cos(theta) * radXZ;
    const zN = Math.sin(theta) * radXZ;
    const lat = Math.asin(clamp(yN, -1, 1)) / D2R;
    const lon = Math.atan2(xN, zN) / D2R;
    const land = isLand(lat, lon);
    if (!land && i % 4 !== 0) continue;
    const jx = (rnd() - 0.5) * 0.11;
    const jy = (rnd() - 0.5) * 0.11;
    const jz = (rnd() - 0.5) * 0.11;
    const it = land ? 0.72 + 0.28 * rnd() : 0.2 + 0.22 * rnd();
    pushPt(
      xN * R + jx,
      yN * R + jy,
      zN * R + jz,
      xN,
      yN,
      zN,
      land ? 0 : 1,
      it,
      lat,
      lon,
      0
    );
  }

  if (isDisposed()) return null;

  const haloPts = tier === 2 ? 1400 : small ? 2000 : 4000;
  for (let i = 0; i < haloPts; i++) {
    const yN = 1 - (i / (haloPts - 1)) * 2;
    const radXZ = Math.sqrt(Math.max(0, 1 - yN * yN));
    const theta = golden * (i + 7919);
    const xN = Math.cos(theta) * radXZ;
    const zN = Math.sin(theta) * radXZ;
    const rH = R + 0.22 + rnd() * 0.35;
    pushPt(xN * rH, yN * rH, zN * rH, xN, yN, zN, 5, 0.75 + 0.25 * rnd(), 0, 0, 0);
  }

  const gridStep = small ? 2.4 : 1.4;
  for (let lat = -60; lat <= 60; lat += 30) {
    for (let lon = -180; lon < 180; lon += gridStep) {
      const [x, y, z] = llToVec(lon, lat, R + 0.06);
      const l = Math.hypot(x, y, z) || 1;
      pushPt(x, y, z, x / l, y / l, z / l, 4, 0.42, lat, lon, 0);
    }
  }
  for (let lon = -180; lon < 180; lon += 30) {
    for (let lat = -84; lat <= 84; lat += gridStep) {
      const [x, y, z] = llToVec(lon, lat, R + 0.06);
      const l = Math.hypot(x, y, z) || 1;
      pushPt(x, y, z, x / l, y / l, z / l, 4, 0.42, lat, lon, 0);
    }
  }

  const ringDots = small ? 16 : 28;
  for (let ci = 0; ci < CITIES.length; ci++) {
    const [lon, lat] = CITIES[ci];
    const [cx, cy, cz] = llToVec(lon, lat, R + 0.12);
    const l = Math.hypot(cx, cy, cz) || 1;
    const nx = cx / l;
    const ny = cy / l;
    const nz = cz / l;

    for (let k = 0; k < 5; k++) {
      pushPt(
        cx + (rnd() - 0.5) * 0.08,
        cy + (rnd() - 0.5) * 0.08,
        cz + (rnd() - 0.5) * 0.08,
        nx,
        ny,
        nz,
        2,
        1.0,
        0,
        ci / CITIES.length,
        0
      );
    }

    let ux = Math.abs(ny) < 0.9 ? -nz : 0;
    let uy = Math.abs(ny) < 0.9 ? 0 : -nz;
    let uz = Math.abs(ny) < 0.9 ? nx : ny;
    const ul = Math.hypot(ux, uy, uz) || 1;
    ux /= ul;
    uy /= ul;
    uz /= ul;
    const vx = ny * uz - nz * uy;
    const vy = nz * ux - nx * uz;
    const vz = nx * uy - ny * ux;
    for (let ri = 0; ri < ringDots; ri++) {
      const ang = (ri / ringDots) * Math.PI * 2;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      const tx = ux * ca + vx * sa;
      const ty = uy * ca + vy * sa;
      const tz = uz * ca + vz * sa;
      pushPt(
        cx + tx * 0.01,
        cy + ty * 0.01,
        cz + tz * 0.01,
        nx,
        ny,
        nz,
        2,
        0.85,
        1.0,
        ci * 0.37,
        ang
      );
    }
  }

  const arcSamples = small ? 80 : 170;
  for (let ai = 0; ai < ARC_PAIRS.length; ai++) {
    const [i0, i1] = ARC_PAIRS[ai];
    const p0 = llToVec(CITIES[i0][0], CITIES[i0][1], 1);
    const p1 = llToVec(CITIES[i1][0], CITIES[i1][1], 1);
    const dot = clamp(p0[0] * p1[0] + p0[1] * p1[1] + p0[2] * p1[2], -1, 1);
    const omega = Math.acos(dot);
    const sinOm = Math.sin(omega) || 1e-5;
    const arcLift = 1.6 + (omega / Math.PI) * 5.2;
    for (let si = 0; si <= arcSamples; si++) {
      const u = si / arcSamples;
      const w0 = Math.sin((1 - u) * omega) / sinOm;
      const w1 = Math.sin(u * omega) / sinOm;
      const dx = p0[0] * w0 + p1[0] * w1;
      const dy = p0[1] * w0 + p1[1] * w1;
      const dz = p0[2] * w0 + p1[2] * w1;
      const dl = Math.hypot(dx, dy, dz) || 1;
      const nx = dx / dl;
      const ny = dy / dl;
      const nz = dz / dl;
      const rA = R + 0.1 + Math.sin(u * Math.PI) * arcLift;
      pushPt(nx * rA, ny * rA, nz * rA, nx, ny, nz, 3, 0.65, u, ai / ARC_PAIRS.length, 0);
    }
  }

  const orbits = [
    { r: 23.4, tiltX: 0.54, tiltZ: 0.22, count: small ? 480 : 920 },
    { r: 25.0, tiltX: -0.42, tiltZ: -0.31, count: small ? 480 : 920 },
  ];
  for (let oi = 0; oi < orbits.length; oi++) {
    const ob = orbits[oi];
    const cx = Math.cos(ob.tiltX);
    const sx = Math.sin(ob.tiltX);
    const cz = Math.cos(ob.tiltZ);
    const sz = Math.sin(ob.tiltZ);
    const xfOrbit = (x0, z0) => {
      const y1 = -z0 * sx;
      const z1 = z0 * cx;
      const x2 = x0 * cz - y1 * sz;
      const y2 = x0 * sz + y1 * cz;
      return [x2, y2, z1];
    };
    for (let k = 0; k < ob.count; k++) {
      const ang = (k / ob.count) * Math.PI * 2;
      const [ox, oy, oz] = xfOrbit(Math.cos(ang) * ob.r, Math.sin(ang) * ob.r);
      const l = Math.hypot(ox, oy, oz) || 1;
      pushPt(ox, oy, oz, ox / l, oy / l, oz / l, 6, 0.42, oi, ang, 0);
    }

    for (let si = 0; si < 2; si++) {
      const baseAng = si * Math.PI + oi * 0.9;
      for (let m = 0; m < 18; m++) {
        const a = baseAng + (m - 9) * 0.0035;
        const [ox, oy, oz] = xfOrbit(Math.cos(a) * ob.r, Math.sin(a) * ob.r);
        const l = Math.hypot(ox, oy, oz) || 1;
        pushPt(ox, oy, oz, ox / l, oy / l, oz / l, 6, 1.0, oi, a, 1.0 + si * 0.5);
      }
    }
  }

  return {
    count,
    pos: pos.subarray(0, count * 3),
    nrm: nrm.subarray(0, count * 3),
    dat: dat.subarray(0, count * 3),
    aux: aux.subarray(0, count * 3),
  };
}

const K = [
  [0.00, -0.19, 0.00,  96,  0.00,  0.00, 1.06],
  [0.09, -0.19, 0.00,  96, -0.08,  0.00, 1.06],
  [0.12, -0.16, 0.00,  98, -0.20,  0.03, 1.04],
  [0.25, +0.19, 0.00,  98, -1.15, +0.09, 1.07],
  [0.30, +0.19, 0.00,  98, -1.30, +0.04, 1.06],
  [0.33, +0.16, 0.00, 100, -1.45, -0.02, 1.04],
  [0.46, -0.19, 0.00,  96, -2.45, -0.09, 1.07],
  [0.50, -0.19, 0.00,  96, -2.60, -0.03, 1.06],
  [0.53, -0.16, 0.00,  98, -2.75, +0.02, 1.04],
  [0.66, +0.19, 0.00,  96, -3.65, +0.09, 1.07],
  [0.73, +0.19, 0.00, 100, -3.85, +0.03, 1.05],
  [0.88, -0.06, 0.00, 114, -4.45,  0.00, 1.02],
  [1.00, -0.05, 0.00, 122, -4.70,  0.00, 1.00],
];

const KP = [
  [0.00, -0.04, +0.15, 136,  0.00,  0.00, 1.05],
  [0.09, -0.04, +0.15, 136, -0.08,  0.00, 1.05],
  [0.25, +0.05, +0.13, 138, -1.15, +0.07, 1.06],
  [0.30, +0.05, +0.13, 138, -1.30, +0.03, 1.05],
  [0.46, -0.05, +0.16, 138, -2.45, -0.07, 1.05],
  [0.50, -0.05, +0.16, 138, -2.60, -0.03, 1.05],
  [0.66, +0.05, +0.13, 136, -3.65, +0.08, 1.06],
  [0.73, +0.05, +0.14, 140, -3.85, +0.03, 1.04],
  [0.88,  0.00, +0.15, 152, -4.45,  0.00, 1.00],
  [1.00,  0.00, +0.15, 160, -4.70,  0.00, 0.98],
];

function sampleKeys(A, pv) {
  let i = 0;
  while (i < A.length - 2 && pv > A[i + 1][0]) i++;
  const a = A[i];
  const b = A[i + 1];
  const t = sm(clamp((pv - a[0]) / ((b[0] - a[0]) || 1)));
  const out = [];
  for (let k = 1; k < a.length; k++) out.push(a[k] + (b[k] - a[k]) * t);
  return out;
}

const bell = (v, a, b) =>
  v > a && v < b ? Math.sin(Math.PI * clamp((v - a) / (b - a))) : 0;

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
      } catch {
        document.documentElement.classList.remove("gl");
        return;
      }

      const globeData = await buildGlobeDataAsync(tier, () => disposed);
      if (!globeData || disposed) {
        R3.dispose();
        return;
      }

      R3.setClearColor(0, 0);
      const sc = new T.Scene();
      const cam = new T.PerspectiveCamera(24, 1, 1, 600);

      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.BufferAttribute(globeData.pos, 3));
      g.setAttribute("nrm", new T.BufferAttribute(globeData.nrm, 3));
      g.setAttribute("dat", new T.BufferAttribute(globeData.dat, 3));
      g.setAttribute("aux", new T.BufferAttribute(globeData.aux, 3));
      g.boundingSphere = new T.Sphere(new T.Vector3(), 40);

      const U = {
        intro: { value: reducedMotion ? 1 : 0 },
        move: { value: 0 },
        spin: { value: 0 },
        shock: { value: 0 },
        blast: { value: 0 },
        reform: { value: 1 },
        glitch: { value: 0 },
        scan: { value: -2 },
        grid: { value: 0 },
        push: { value: 0 },
        endPulse: { value: 0 },
        arcDraw: { value: 1 },
        time: { value: 0 },
        px: { value: 1 },
        camDist: { value: 134 },
        reduced: { value: reducedMotion ? 1 : 0 },
      };

      const m = new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        uniforms: U,
        vertexShader: `attribute vec3 nrm,dat,aux;
    uniform float intro,move,spin,shock,blast,reform,glitch,scan,grid,push,endPulse,arcDraw,time,px,camDist,reduced;
    varying vec4 vCol;
    varying vec3 vSt;
    varying float vSoft;

    vec3 curlField(vec3 q,float tm){
      float a=sin(q.y*.42+tm*2.1)+cos(q.z*.39-tm*1.7);
      float b=sin(q.z*.41+tm*1.9)+cos(q.x*.37+tm*2.0);
      float cc=sin(q.x*.45-tm*1.8)+cos(q.y*.42-tm*1.5);
      return vec3(b-cc,cc-a,a-b);
    }

    float hash3(vec3 p){
      return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);
    }

    void main(){
      float kind=dat.x;
      float it=dat.y;
      float r=dat.z;
      vec3 p=position;
      vec3 n=normalize(nrm);
      vSt=vec3(1.,0.,0.);

      if(kind>5.5&&aux.z>.5){
        float spd=(aux.x<.5?.13:-.10);
        float tx=(aux.x<.5?.54:-.42),tz=(aux.x<.5?.22:-.31);
        float a=aux.y+time*spd;
        float rad=(aux.x<.5?23.4:25.0);
        vec3 op=vec3(cos(a)*rad,0.,sin(a)*rad);
        float y1=-op.z*sin(tx),z1=op.z*cos(tx);
        p=vec3(op.x*cos(tz)-y1*sin(tz),op.x*sin(tz)+y1*cos(tz),z1);
        n=normalize(p);
      }

      float cityRingA=1.;
      if(kind>1.5&&kind<2.5&&aux.x>.5){
        float phase=fract(time*.24+aux.y);
        float ringR=.15+phase*1.65;
        vec3 upv=abs(n.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.);
        vec3 tu=normalize(cross(upv,n));
        vec3 tv=cross(n,tu);
        vec3 dir=tu*cos(aux.z)+tv*sin(aux.z);
        p=normalize(n*20.12+dir*ringR)*20.12;
        cityRingA=(1.-phase)*.9;
      }

      float shimmer=reduced>.5?1.:(1.+.06*sin(time*1.0+r*62.8));
      p+=n*(.02*sin(time*.8+r*43.1)*(1.-reduced));

      float introVis=1.;
      float introScanHit=0.;
      float introEnergy=0.;
      if(intro<.999){
        float snapT=smoothstep(.45,1.,intro);
        float preChaos=1.-snapT;
        float tPt=smoothstep(r*.24,r*.24+.76,snapT);
        vec3 icurl=curlField(n*1.4,time*.50);
        float arm=floor(r*3.)*2.094395;
        float radV=(10.+r*46.+sin(time*1.9+r*14.)*5.)*preChaos;
        float angV=arm+r*8.2+time*(1.15+(1.-r)*.95)+icurl.x*.65;
        vec3 helix=vec3(cos(angV)*radV,(r-.5)*32.+sin(angV*2.+time*1.3)*7.5+icurl.y*6.5,sin(angV)*radV);

        float swWave=sin(r*18.-time*4.2);
        helix+=normalize(helix+vec3(.001))*(swWave*4.5*preChaos)+icurl*(9.5*preChaos);
        float rip=sin(r*18.-snapT*10.)*1.9*(1.-tPt)*sin(tPt*3.14159);
        p=mix(helix,p+n*rip,tPt);
        introVis=smoothstep(0.,.07,intro+.03)*smoothstep(0.,.18,max(preChaos*.85,tPt));
        if(kind>1.5&&kind<2.5){
          float cityOrd=fract(aux.y);
          introVis*=mix(.35,1.,smoothstep(cityOrd*.55,cityOrd*.55+.3,snapT));
        }
        introEnergy=pow(max(0.,swWave),3.)*preChaos;

        float scanLon=-3.14159+snapT*6.28318;
        float ptLon=atan(n.x,n.z);
        float dLon=abs(atan(sin(ptLon-scanLon),cos(ptLon-scanLon)));
        float bandEnv=sin(clamp(snapT,0.,1.)*3.14159);
        introScanHit=exp(-pow(dLon*8.,2.))*bandEnv*1.15;
        vec2 stormDir=normalize(vec2(-sin(angV),cos(angV))+icurl.xy*.4+vec2(.001));
        vec2 pullDir=normalize(-helix.xy+vec2(.001));
        vec2 stDir=normalize(mix(stormDir,pullDir,smoothstep(.38,.78,intro))+vec2(.001));
        vSt=vec3(stDir,clamp((1.-tPt)*(.65+preChaos*.45),0.,1.15));
      }

      float shockHit=0.;
      if(shock>.001){
        vec3 shockOrig=normalize(vec3(.52,.48,.71));
        float angD=acos(clamp(dot(n,shockOrig),-1.,1.));
        float w1=exp(-pow((angD-shock*3.2)*6.5,2.));
        float w2=exp(-pow((angD-max(0.,shock-.20)*3.2)*8.0,2.))*.8;
        float w3=exp(-pow((angD-max(0.,shock-.40)*3.2)*9.5,2.))*.55;
        shockHit=(w1+w2+w3)*sin(clamp(shock,0.,1.)*3.14159);
        p+=n*(shockHit*1.1);
      }
      if(abs(move)>.005&&reduced<.5){
        p.x-=move*(.75+1.8*r);
        vSt=vec3(vec2(sign(move),0.),min(.95,abs(move)*.95));
      }

      float blastGlow=0.;
      float reformVis=1.;
      float reformEdge=0.;
      if(blast>.001){
        float bCurve=smoothstep(.0,.35,blast)*blast;
        vec3 curl=curlField(p*.10,time*.50);
        float swAng=blast*(1.85+1.65*r);
        float cs=cos(swAng),sn=sin(swAng);
        vec2 swirled=vec2(p.x*cs-p.z*sn,p.x*sn+p.z*cs);
        float ringPull=clamp(blast*.55,0.,.82);
        float ringY=mix(p.y,p.y*.30+sin(r*12.+time*1.0)*3.8,ringPull);
        float burst=(1.+blast*(.35+.75*r));
        vec3 vortexPos=vec3(swirled.x,ringY,swirled.y)*burst+curl*(blast*(5.4+8.0*r))+n*(sin(r*20.-time*2.6)*1.35*bCurve);
        p=mix(p,vortexPos,clamp(blast*1.12,0.,1.));
        blastGlow=blast;
        vec2 tang=normalize(vec2(-p.z,p.x)+curl.xy*.6+vec2(.001));
        vSt=vec3(tang,clamp(blast*(.85+.65*r),0.,1.25));
      }
      if(reform<.999&&kind<.5){
        float latNorm=abs(aux.x)/85.;
        float eqMask=smoothstep(latNorm-.12,latNorm+.04,reform);
        reformVis=mix(eqMask,1.,clamp(blast*1.4,0.,1.));
        reformEdge=(eqMask*(1.-eqMask)*4.0)*(1.-smoothstep(.65,.95,blast));
      }

      float glitchFlash=0.;
      float scanBeam=0.;
      float rainDrop=0.;
      if(glitch>.001){
        vec3 cell=floor(n*14.);
        float gt=floor(time*7.);
        float gh=hash3(cell+gt*.17);
        if(gh>.72&&kind<.5){
          float jump=(hash3(cell+gt*.31)-.5)*2.;
          p+=n*(jump*1.2*glitch);
          p.x+=jump*.75*glitch;
          glitchFlash=glitch;
        }

        if(r>.945){
          float fall=fract(time*.65+r*37.);
          p+=n*((1.-fall)*9.5*glitch);
          rainDrop=glitch*(1.-fall*.4);
        }
      }
      if(scan>-1.4&&scan<1.4){
        float dScan=abs(n.x-scan);
        scanBeam=exp(-pow(dScan*18.,2.));
      }

      vec4 wPos=modelMatrix*vec4(p,1.);
      vec3 wN=normalize((modelMatrix*vec4(n,0.)).xyz);
      vec4 mv=viewMatrix*wPos;
      gl_Position=projectionMatrix*mv;

      vec3 viewDir=normalize(cameraPosition-wPos.xyz);
      float ndv=max(0.,dot(wN,viewDir));
      float fresnel=pow(1.-ndv,3.2);

      float depthFactor=clamp((camDist+20.-(-mv.z))/40.,0.,1.);
      float backDim=mix(.16,1.,smoothstep(.0,.72,depthFactor));
      float edgeFade=smoothstep(.0,.18,ndv+.06);

      vec3 WHITE=vec3(1.,1.,1.);
      vec3 ORANGE=vec3(1.,.475,0.);
      vec3 col=WHITE;
      float alpha=1.;
      float sz=1.;

      if(kind<.5){
        col=mix(WHITE,ORANGE,clamp(fresnel*.55+introEnergy*.95+introScanHit*.85+shockHit*.9+reformEdge*.9+scanBeam*.9+blastGlow*.42,0.,1.));
        alpha=it*backDim*mix(.45,1.,edgeFade)*shimmer*reformVis;
        if(glitchFlash>.05)alpha*=mix(.35,1.25,step(.5,fract(time*10.+r*19.)));
        sz=(1.85+r*.85)*mix(.60,1.12,depthFactor)*(1.+introEnergy*.55+blastGlow*.38+scanBeam*.35+shockHit*.3);
      }else if(kind<1.5){
        col=ORANGE;
        alpha=it*.52*backDim*edgeFade*shimmer;
        alpha=max(alpha,introEnergy*.85+shockHit*.65+scanBeam*.45+introScanHit*.5);
        sz=(1.10+.50*r)*mix(.55,.95,depthFactor)*(1.+introEnergy*.45+shockHit*.35);
      }else if(kind<2.5){
        float pulse=.78+.25*sin(time*1.5+aux.y*12.)+endPulse*.35*sin(time*2.2);
        col=mix(ORANGE,WHITE,aux.x<.5?clamp(.45*pulse+endPulse*.3,0.,1.):.15);
        alpha=(aux.x<.5?1.:cityRingA)*backDim*pulse;
        sz=(aux.x<.5?(2.7+r*.9):(1.45+.45*r))*mix(.65,1.15,depthFactor)*(1.+endPulse*.35);
      }else if(kind<3.5){
        float arcIdx=aux.y;
        float arcReveal=smoothstep(arcIdx*.7,arcIdx*.7+.2,arcDraw);
        float pktSpd=.14+shock*.18;
        float pktPos=fract(time*pktSpd+arcIdx*3.7);
        float dPkt=min(abs(aux.x-pktPos),1.-abs(aux.x-pktPos));
        float pkt=exp(-pow(dPkt*26.,2.));
        float breath=.65+.35*sin(time*1.0+arcIdx*6.28);
        col=mix(ORANGE,WHITE,pkt*.65);
        alpha=(.26*breath+pkt*.95)*mix(.28,1.,depthFactor)*arcReveal;
        sz=(1.25+pkt*1.85)*mix(.65,1.15,depthFactor);
      }else if(kind<4.5){
        col=mix(WHITE,ORANGE,grid);
        alpha=mix(.20,.82,grid)*backDim*edgeFade;
        alpha=max(alpha,scanBeam*.65);
        sz=mix(1.05,1.65,grid)*mix(.6,1.,depthFactor);
      }else if(kind<5.5){
        col=ORANGE;
        alpha=pow(1.-ndv,2.6)*(.72+shockHit*.4+blastGlow*.3);
        sz=1.85+r*.65;
      }else{
        float isSat=step(.5,aux.z);
        col=mix(WHITE,ORANGE,scanBeam*.7);
        alpha=isSat>.5?((.95+spin*.2)*mix(.45,1.,depthFactor)):((.26+spin*.14)*mix(.25,.95,depthFactor));
        sz=isSat>.5?(2.3+r*.85):1.05;
      }

      if(rainDrop>.05){
        col=ORANGE;
        alpha=max(alpha,rainDrop*.95);
        sz=max(sz,2.0);
      }

      vCol=vec4(col,clamp(alpha*introVis,0.,1.));
      vSoft=kind<4.5?8.5:7.0;
      gl_PointSize=px*sz*(68./max(20.,-mv.z));
      if(vCol.a<.012)gl_Position=vec4(2.,2.,2.,1.);
    }`,
        fragmentShader: `varying vec4 vCol;varying vec3 vSt;varying float vSoft;void main(){
      vec2 q=gl_PointCoord-.5;
      float d2;
      if(vSt.z>.02){
        vec2 d=vSt.xy;
        vec2 perp=vec2(-d.y,d.x);
        float along=dot(q,d);
        float across=dot(q,perp)*(1.+vSt.z*2.8);
        d2=along*along+across*across;
      }else{
        d2=dot(q,q);
      }
      if(d2>.25)discard;
      float glow=exp(-d2*vSoft);
      gl_FragColor=vec4(vCol.rgb,vCol.a*glow);
    }`,
      });

      const globePts = new T.Points(g, m);
      globePts.frustumCulled = false;

      const globeGroup = new T.Group();
      globeGroup.rotation.z = 23 * D2R;
      globeGroup.add(globePts);
      sc.add(globeGroup);
      canvas.classList.add("on");

      let w = 1;
      let h = 1;
      let secTop = 0;
      let stageTop = 0;
      let scrollSpan = 1;
      let p = 0;
      let vis = true;
      let last = performance.now();
      let time = 0;
      let mx = 0;
      let my = 0;
      let tx = 0;
      let ty = 0;
      let spinAccum = -0.35;
      let prevOffsetX = isSmallScreen ? -0.04 : -0.19;
      let smoothMove = 0;
      let rafId = 0;
      let resizeTimer = 0;

      // Adaptive FPS state
      let dprCap = isPhone ? (isWeak ? 1.25 : 1.5) : Math.min(window.devicePixelRatio || 1, 2);
      const densityBoost = tier === 2 ? 1.32 : tier === 1 ? 1.18 : 1.0;
      let avgDt = 1 / 60;
      let perfFrames = 0;
      let qualityStep = 0;

      const updateMetrics = (force) => {
        const nw = stage.clientWidth || 1;
        const nh = stage.clientHeight || 1;
        // Ignore small height-only changes caused by mobile browser address bar show/hide
        if (!force && isPhone && Math.abs(nw - w) < 2 && Math.abs(nh - h) < 120) {
          return;
        }
        w = nw;
        h = nh;
        secTop = sec.offsetTop || 0;
        stageTop = parseFloat(getComputedStyle(stage).top) || 0;
        scrollSpan = Math.max(1, sec.offsetHeight - nh);

        const d = Math.min(window.devicePixelRatio || 1, dprCap);
        R3.setPixelRatio(d);
        R3.setSize(w, h, false);
        U.px.value = d * Math.max(0.75, Math.min(1.25, h / 900)) * densityBoost;
        cam.aspect = w / h;
      };
      updateMetrics(true);

      const onResizeThrottled = () => {
        if (resizeTimer) window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(() => {
          updateMetrics(false);
          if (reducedMotion) renderOne(performance.now());
        }, 150);
      };

      let resizeObserver = null;
      if ("ResizeObserver" in window) {
        resizeObserver = new ResizeObserver(onResizeThrottled);
        resizeObserver.observe(stage);
      } else {
        window.addEventListener("resize", onResizeThrottled);
      }
      window.addEventListener("orientationchange", onResizeThrottled);

      // Zero DOM layout reads inside frame loop: compute progress from cached metrics & scrollY
      const progFast = () => clamp((window.scrollY - secTop + stageTop * 0) / scrollSpan);

      const onPointerMove = (e) => {
        if (e.pointerType === "mouse") {
          tx = e.clientX / window.innerWidth - 0.5;
          ty = e.clientY / window.innerHeight - 0.5;
        }
      };
      if (!reducedMotion) {
        window.addEventListener("pointermove", onPointerMove, { passive: true });
      }

      const beatEls = [...stage.querySelectorAll(".beat")];
      const b0 = stage.querySelector(".b0");
      const beats = [
        [stage.querySelector(".b1"), 0.18, 0.25, 0.30, 0.35],
        [stage.querySelector(".b2"), 0.38, 0.44, 0.50, 0.55],
        [stage.querySelector(".b3"), 0.58, 0.64, 0.74, 0.80],
      ].filter(([el]) => el);

      function renderOne(now) {
        const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
        last = now;
        time += dt;
        mx += (tx - mx) * 0.035;
        my += (ty - my) * 0.035;

        if (!reducedMotion && dt > 0) {
          avgDt = avgDt * 0.9 + dt * 0.1;
          perfFrames++;
          if (perfFrames > 45 && 1 / avgDt < 35 && qualityStep < 2) {
            qualityStep++;
            perfFrames = 0;
            if (qualityStep === 1) {
              dprCap = 1;
              updateMetrics(true);
              g.setDrawRange(0, Math.floor(globeData.count * 0.65));
            } else {
              g.setDrawRange(0, Math.floor(globeData.count * 0.4));
            }
          }
        }

        const tp = progFast();
        p += (tp - p) * (1 - Math.exp(-dt * 2.8));
        if (Math.abs(tp - p) < 1e-4) p = tp;

        const asp = w / h;
        const isPort = asp < 0.85;
        const [offX, offY, baseDist, yawExtra, tiltExtra, gScale] = sampleKeys(
          isPort ? KP : K,
          p
        );

        const velX = dt > 1e-4 ? (offX - prevOffsetX) / dt : 0;
        prevOffsetX = offX;
        smoothMove +=
          (clamp(velX * 0.38, -1, 1) - smoothMove) * (1 - Math.exp(-dt * 4.5));

        U.time.value = time;
        if (reducedMotion) {
          U.intro.value = 1;
          U.move.value = 0;
          U.spin.value = 0;
          U.shock.value = 0;
          U.blast.value = 0;
          U.reform.value = 1;
          U.glitch.value = 0;
          U.scan.value = -2;
          U.grid.value = 0;
          U.push.value = 0;
          U.endPulse.value = 0;
          U.arcDraw.value = 1;
        } else {
          U.intro.value = sm(clamp(time / 5.4));
          U.move.value = smoothMove;
          const moveSpeed = Math.min(1, Math.abs(smoothMove) * 1.2);
          U.spin.value = moveSpeed;
          const b1 = bell(p, 0.09, 0.26);
          const b2 = bell(p, 0.29, 0.47);
          const b3 = bell(p, 0.50, 0.67);
          const b4 = bell(p, 0.74, 0.90) * 0.50;
          U.blast.value = Math.max(b1 * 0.88, b2 * 1.05, b3 * 0.90, b4);
          U.shock.value =
            p > 0.09 && p < 0.30
              ? clamp((p - 0.09) / 0.19)
              : p > 0.74 && p < 0.93
                ? clamp((p - 0.74) / 0.18)
                : 0;
          U.arcDraw.value = p < 0.09 ? 1 : p < 0.27 ? seg(p, 0.09, 0.25) : 1;
          U.reform.value =
            p < 0.36
              ? 1
              : p < 0.41
                ? 1 - seg(p, 0.36, 0.41)
                : p < 0.49
                  ? seg(p, 0.41, 0.48)
                  : 1;
          U.glitch.value = seg(p, 0.50, 0.57) * (1 - seg(p, 0.68, 0.75));
          U.grid.value = seg(p, 0.50, 0.57) * (1 - seg(p, 0.68, 0.76));
          U.scan.value =
            p > 0.51 && p < 0.69 ? -1.25 + seg(p, 0.51, 0.68) * 2.5 : -2;
          U.push.value = bell(p, 0.54, 0.70);
          U.endPulse.value = seg(p, 0.76, 0.94);
        }

        spinAccum += dt * ((Math.PI * 2) / 110);
        globePts.rotation.y = -0.35 + spinAccum + yawExtra;
        globeGroup.rotation.x = my * 0.14 + (reducedMotion ? 0 : tiltExtra * 0.5);
        globeGroup.rotation.z =
          23 * D2R - mx * 0.12 + (reducedMotion ? 0 : tiltExtra);
        const aliveScale = reducedMotion
          ? 1
          : gScale + 0.012 * Math.sin(time * 0.55);
        globeGroup.scale.setScalar(aliveScale);

        const pushZoom = reducedMotion ? 1 : 1 - 0.18 * U.push.value;
        const D =
          (isPort
            ? baseDist * Math.max(1, 0.52 / asp)
            : baseDist * Math.max(1, 1.56 / asp)) * pushZoom;
        U.camDist.value = D;
        cam.position.set(0, 0, D);
        cam.up.set(0, 1, 0);
        cam.lookAt(0, 0, 0);
        cam.setViewOffset(w, h, offX * w, offY * h, w, h);
        cam.updateProjectionMatrix();
        R3.render(sc, cam);

        if (b0) {
          b0.style.transform = `translateY(${-seg(p, 0.03, 0.14) * 42}vh)`;
          b0.style.opacity = 1 - seg(p, 0.04, 0.11);
          b0.style.pointerEvents = p > 0.08 ? "none" : "";
        }
        beats.forEach(([elBeat, i0, i1, o0, o1]) => {
          const k = Math.min(seg(p, i0, i1), 1 - seg(p, o0, o1));
          elBeat.style.opacity = k;
          elBeat.style.transform = `translateY(${(1 - seg(p, i0, i1)) * 36 - seg(p, o0, o1) * 36}px)`;
          elBeat.style.pointerEvents = k < 0.5 ? "none" : "";
        });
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
        interObserver.observe(stage);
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

      const onReducedScroll = () => {
        if (reducedMotion && vis && !document.hidden) {
          renderOne(performance.now());
        }
      };
      if (reducedMotion) {
        window.addEventListener("scroll", onReducedScroll, { passive: true });
      }

      const onContextLost = (e) => {
        e.preventDefault();
        stopLoop();
        document.documentElement.classList.remove("gl");
        beatEls.forEach((x) => x.removeAttribute("style"));
      };
      canvas.addEventListener("webglcontextlost", onContextLost);

      p = progFast();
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
        } else {
          window.removeEventListener("scroll", onReducedScroll);
        }
        document.removeEventListener("visibilitychange", onVisibilityChange);
        canvas.removeEventListener("webglcontextlost", onContextLost);
        canvas.classList.remove("on");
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
