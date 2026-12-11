/* VeVuild — Pure-JS Point-Cloud World Globe */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const GL = document.documentElement.classList.contains('gl');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sm = (t) => t * t * (3 - 2 * t);
const seg = (p, a, b) => sm(clamp((p - a) / (b - a)));

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isSmallScreen = innerWidth < 760 || (innerWidth / Math.max(1, innerHeight)) < .85;
const isLowPower = innerWidth < 760 || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);

/* ---------------- World Geography: Simplified Continent & Island Polygons [lon, lat] ---------------- */
const LAND_POLYS = [
  // North America (Alaska, Canada, USA, Florida, Mexico, Yucatan, Central America)
  [[-168, 66], [-162, 70], [-156, 71.3], [-141, 70], [-133, 69], [-125, 70], [-110, 68], [-95, 68],
   [-92, 63], [-94, 59], [-88, 56], [-80, 52], [-78, 56], [-79, 62], [-66, 60], [-56, 52],
   [-60, 46], [-67, 45], [-70, 42], [-74, 40.5], [-76, 36], [-81, 31], [-80.2, 25.3], [-82.5, 27.5],
   [-84, 30], [-89.5, 29.3], [-95, 29], [-97.5, 26], [-96, 19], [-90.5, 21.3], [-87, 21.3], [-88.3, 16],
   [-83.5, 14.5], [-83, 10], [-78, 8.2], [-79.5, 9], [-85, 10.5], [-92, 14.5], [-100, 16.8], [-105.5, 20.5],
   [-109, 25], [-113.5, 31], [-110, 23], [-112, 25], [-117, 32.5], [-121, 35], [-124.5, 41], [-124, 48],
   [-130, 54], [-138, 59], [-148, 60], [-154, 57], [-162, 55], [-166, 60]],
  // Canadian Arctic Archipelago (Baffin, Victoria, Ellesmere)
  [[-84, 73], [-72, 72], [-62, 66], [-66, 62], [-76, 64], [-82, 69]],
  [[-118, 73], [-104, 73], [-102, 69], [-115, 69]],
  [[-86, 82], [-64, 82], [-76, 76], [-88, 77]],
  // Cuba & Hispaniola
  [[-84.8, 22], [-79, 23], [-74.3, 20.2], [-77.5, 19.9], [-82, 21.5]],
  [[-74.3, 19.8], [-68.4, 18.6], [-71.5, 17.8], [-74, 18.5]],
  // Greenland
  [[-52, 60], [-54, 68], [-60, 76], [-48, 82], [-25, 83.2], [-18, 76], [-24, 70], [-36, 65], [-43, 60]],
  // Iceland
  [[-24, 65.5], [-15, 66.2], [-13.6, 64.8], [-22.5, 63.8]],
  // South America
  [[-78, 8.5], [-75, 11], [-70, 12], [-62, 10.5], [-52, 4.5], [-49, 0], [-42, -2.5], [-35, -6],
   [-38, -13], [-40, -21], [-48, -26], [-53, -34], [-58, -38], [-64, -41], [-67, -47], [-68.5, -54.8],
   [-73, -53], [-75, -46], [-72, -36], [-70.5, -24], [-71.5, -17], [-77.5, -12], [-81.2, -5], [-79.8, 1]],
  // Great Britain & Ireland
  [[-5.5, 50.1], [-3, 51.3], [-4.8, 53], [-5, 55], [-5.8, 58.4], [-2, 57.7], [-1.5, 55], [1.7, 52.6], [1.3, 51.2]],
  [[-10.2, 51.8], [-9.5, 54.4], [-6.2, 55.2], [-6, 52.2]],
  // Mainland Europe + Scandinavia (merges smoothly into Asia along ~60E)
  [[-9.3, 37], [-9, 43], [-2, 43.4], [-4.5, 48.4], [2, 51], [7, 54], [8.5, 57], [11, 55], [14, 54], [20, 55],
   [24, 59.5], [21, 63], [24, 65.8], [18, 63], [12, 58], [10.5, 59.5], [5.2, 60.5], [7, 63], [16, 69],
   [26, 71], [31, 70], [40, 67], [46, 68], [60, 69], [60, 44], [47, 45], [40, 43.5], [36, 46], [30, 46],
   [28, 41.5], [26, 40], [23, 38], [22, 37], [19.5, 40], [14, 45.5], [12.5, 44], [16, 41], [18.3, 40],
   [15.8, 38], [13.5, 41], [9.5, 44.3], [5, 43.3], [3.2, 42.3], [0, 38.5], [-5.5, 36.4]],
  // Africa
  [[-6, 35.2], [3, 36.5], [10.8, 37], [11.5, 33], [20, 32.5], [25, 31.5], [32.5, 31.2], [35, 27],
   [38.5, 20], [43.4, 12.6], [51.3, 11.8], [48, 4], [41, -2], [40, -10], [40.5, -16], [35, -20],
   [32.5, -26], [28, -33], [20, -34.8], [18.3, -34], [15, -26], [12, -16], [13.2, -9], [9.5, -1],
   [9.2, 4], [4, 6.2], [-2, 5], [-8, 4.5], [-14, 9], [-17.5, 14.7], [-16, 21], [-12, 28], [-9.5, 32]],
  // Madagascar
  [[49.3, -12.1], [50.4, -15.5], [47.5, -24.8], [44.2, -25.4], [43.3, -21.5], [46.5, -15.5]],
  // Asia (Anatolia, Arabia, Iran, India, SE Asia, China, Korea, Siberia, Kamchatka)
  [[26.5, 40], [36, 41.5], [42, 41.5], [48, 43], [53, 46], [60, 44], [60, 69], [72, 72], [85, 73.5],
   [104, 77.5], [122, 73], [140, 72], [160, 70], [178, 66.5], [170, 61], [162, 59], [162, 55], [156.7, 51],
   [155, 57], [146, 59], [138, 56], [141, 52], [135, 44], [129.5, 41], [129, 35.2], [126.5, 35.2], [126, 38],
   [122, 39.5], [120, 37], [122, 31], [119, 25], [114, 22.3], [108, 21.5], [109.2, 13], [105, 8.6],
   [100.5, 13.5], [103.8, 1.4], [100, 5.5], [98.2, 10], [96.5, 16.5], [92, 21], [89, 22], [85, 19.5],
   [80.2, 13], [77.5, 8.1], [73, 17], [69, 22.5], [66.5, 25], [60, 25.3], [56.5, 26.5], [50, 29.8],
   [54, 24.5], [59.8, 22.5], [52, 15.5], [43.5, 12.6], [39, 21.5], [35, 29.5], [34.5, 32], [36, 36.8],
   [28, 36.5]],
  // Sri Lanka
  [[79.8, 9.6], [81.8, 7.6], [80.6, 5.9], [79.8, 7.2]],
  // Japan (Honshu/Kyushu/Shikoku + Hokkaido)
  [[130.5, 31.5], [133, 33.5], [136.5, 34.5], [140.8, 36], [141.5, 41], [139.8, 40], [136.8, 37], [132, 34.5]],
  [[140.5, 42], [142.5, 45.3], [145.5, 43.3], [142.8, 42]],
  // Taiwan & Philippines
  [[120.2, 22], [121.8, 25.1], [121.4, 22.7]],
  [[120, 18.4], [122.4, 16.5], [124, 13], [126.4, 8], [124, 6], [122, 7], [122.5, 12], [120, 14.5]],
  // Sumatra, Java, Borneo, Sulawesi, New Guinea
  [[95.3, 5.5], [99.5, 3], [105.8, -5.8], [103.5, -5], [97, 2]],
  [[105.5, -6.2], [114.4, -7.8], [114, -8.5], [106, -7.2]],
  [[109, 1.5], [117.5, 6.8], [118.8, 1], [116, -3.8], [111, -3.2]],
  [[119, 1.2], [125, 1.5], [122.5, -4.8], [119.5, -5.4]],
  [[131, -1.5], [141, -2.6], [150, -10.2], [143, -9], [138, -8], [133, -4]],
  // Australia & Tasmania
  [[113.5, -22], [122, -17], [130, -12], [136, -12.2], [137, -15.5], [141, -16], [142.5, -10.8],
   [146, -18], [153.5, -27], [150.5, -35], [146, -38.8], [138.5, -35], [133, -32.2], [124, -33.8],
   [115.2, -34.2], [114, -27]],
  [[144.8, -41], [148.2, -41], [147.2, -43.5], [145.4, -43]],
  // New Zealand (North & South Islands)
  [[172.8, -34.5], [178.4, -37.7], [175.3, -41.5], [174.2, -39]],
  [[174, -41], [171, -44.5], [167, -46.4], [168.5, -44], [172.5, -41.2]],
  // Antarctica (polar ring with Weddell & Ross indents + Antarctic Peninsula)
  [[-180, -78], [-150, -77], [-120, -74], [-90, -73], [-64, -64], [-58, -63.5], [-60, -72], [-40, -76],
   [-15, -71], [20, -70], [60, -68], [100, -67], [140, -67], [168, -71], [166, -77], [180, -78],
   [180, -90], [-180, -90]]
];

// Water cutouts (Black Sea & Caspian Sea) for crisp Eurasia coastline
const WATER_POLYS = [
  [[28, 41.5], [28.5, 45.8], [33.5, 46.2], [39, 45], [41.5, 41.8], [36, 41.4]],
  [[47, 45.5], [51, 46.8], [54, 43], [53.5, 37.5], [49, 37.2], [48.5, 41.5]]
];

// Build fast 0.5-deg land lookup raster (720 x 360) via scanline intersection in ~5ms
const GRID_W = 720, GRID_H = 360;
const LAND_GRID = (() => {
  const g = new Uint8Array(GRID_W * GRID_H);
  const fillPolys = (polys, val) => {
    const xs = [];
    for (let pi = 0; pi < polys.length; pi++) {
      const poly = polys[pi];
      let minLat = 90, maxLat = -90;
      for (let i = 0; i < poly.length; i++) {
        const la = poly[i][1];
        if (la < minLat) minLat = la;
        if (la > maxLat) maxLat = la;
      }
      const y0 = Math.max(0, Math.floor((minLat + 90) * 2));
      const y1 = Math.min(GRID_H - 1, Math.ceil((maxLat + 90) * 2));
      for (let gy = y0; gy <= y1; gy++) {
        const lat = -90 + (gy + .5) * .5;
        xs.length = 0;
        for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
          const [xi, yi] = poly[i], [xj, yj] = poly[j];
          if ((yi > lat) !== (yj > lat)) {
            xs.push(xi + (lat - yi) * (xj - xi) / ((yj - yi) || 1e-9));
          }
        }
        xs.sort((a, b) => a - b);
        const rowOff = gy * GRID_W;
        for (let k = 0; k + 1 < xs.length; k += 2) {
          const gx0 = Math.max(0, Math.ceil((xs[k] + 180) * 2 - .5));
          const gx1 = Math.min(GRID_W - 1, Math.floor((xs[k + 1] + 180) * 2 - .5));
          for (let gx = gx0; gx <= gx1; gx++) g[rowOff + gx] = val;
        }
      }
    }
  };
  fillPolys(LAND_POLYS, 1);
  fillPolys(WATER_POLYS, 0);
  return g;
})();

const isLand = (latDeg, lonDeg) => {
  const gx = clamp(Math.floor((lonDeg + 180) * 2), 0, GRID_W - 1);
  const gy = clamp(Math.floor((latDeg + 90) * 2), 0, GRID_H - 1);
  return LAND_GRID[gy * GRID_W + gx] === 1;
};

// ~40 major world cities [lon, lat]
const CITIES = [
  [-74.0, 40.7], [-118.2, 34.0], [-87.6, 41.9], [-99.1, 19.4], [-122.4, 37.8], [-79.4, 43.7], [-80.2, 25.8],
  [-46.6, -23.5], [-58.4, -34.6], [-74.1, 4.7], [-77.0, -12.0], [-70.7, -33.4],
  [-0.1, 51.5], [2.3, 48.9], [13.4, 52.5], [-3.7, 40.4], [12.5, 41.9], [4.9, 52.4], [10.7, 59.9], [37.6, 55.8], [29.0, 41.0],
  [31.2, 30.0], [3.4, 6.5], [36.8, -1.3], [28.0, -26.2], [18.4, -33.9], [-7.6, 33.6],
  [55.3, 25.3], [46.7, 24.7], [72.9, 19.1], [77.2, 28.6], [77.6, 13.0], [90.4, 23.8],
  [100.5, 13.8], [103.8, 1.35], [106.8, -6.2], [121.0, 14.6],
  [114.2, 22.3], [121.5, 31.2], [116.4, 39.9], [127.0, 37.6], [139.7, 35.7], [151.2, -33.9], [145.0, -37.8], [174.8, -36.8]
];

// ~25 glowing great-circle arcs connecting city indices
const ARC_PAIRS = [
  [0, 12], [0, 13], [0, 7], [0, 4], [1, 41], [1, 3], [3, 9], [7, 8], [7, 15], [7, 22],
  [12, 13], [12, 27], [13, 19], [13, 21], [19, 39], [20, 27], [21, 23], [23, 24],
  [27, 29], [29, 34], [30, 38], [34, 42], [34, 37], [38, 41], [41, 42]
];

const R = 20;
const D2R = Math.PI / 180;
const llToVec = (lonDeg, latDeg, rad = R) => {
  const la = latDeg * D2R, lo = lonDeg * D2R;
  const cl = Math.cos(la);
  return [rad * cl * Math.sin(lo), rad * Math.sin(la), rad * cl * Math.cos(lo)];
};

function buildGlobeData(small) {
  const fibTotal = small ? 156000 : 260000;
  const maxPts = small ? 210000 : 350000;
  const pos = new Float32Array(maxPts * 3);
  const nrm = new Float32Array(maxPts * 3);
  // dat: [kind, intensity, random], aux: [paramA (arcU/ringId/lat), paramB (phase/angle), paramC]
  const dat = new Float32Array(maxPts * 3);
  const aux = new Float32Array(maxPts * 3);
  let count = 0;

  let sd = 1337;
  const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const pushPt = (x, y, z, nx, ny, nz, kind, it, a0 = 0, a1 = 0, a2 = 0) => {
    if (count >= maxPts) return;
    const k = count * 3;
    pos[k] = x; pos[k + 1] = y; pos[k + 2] = z;
    nrm[k] = nx; nrm[k + 1] = ny; nrm[k + 2] = nz;
    dat[k] = kind; dat[k + 1] = it; dat[k + 2] = (count * .6180339887) % 1;
    aux[k] = a0; aux[k + 1] = a1; aux[k + 2] = a2;
    count++;
  };

  // 1. Fibonacci sphere (260k desktop / 156k mobile), tiny jitter; land=white dense, ocean=orange 1-in-4 sparse
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < fibTotal; i++) {
    const yN = 1 - (i / (fibTotal - 1)) * 2;
    const radXZ = Math.sqrt(Math.max(0, 1 - yN * yN));
    const theta = golden * i;
    const xN = Math.cos(theta) * radXZ;
    const zN = Math.sin(theta) * radXZ;
    const lat = Math.asin(clamp(yN, -1, 1)) / D2R;
    const lon = Math.atan2(xN, zN) / D2R;
    const land = isLand(lat, lon);
    if (!land && (i % 4) !== 0) continue; // ~1 of 4 ocean points drawn
    const jx = (rnd() - .5) * .11, jy = (rnd() - .5) * .11, jz = (rnd() - .5) * .11;
    const it = land ? (.72 + .28 * rnd()) : (.20 + .22 * rnd());
    pushPt(xN * R + jx, yN * R + jy, zN * R + jz, xN, yN, zN, land ? 0 : 1, it, lat, lon, 0);
  }

  // 2. Thin orange Fresnel atmosphere halo shell (kind = 5)
  const haloPts = small ? 2400 : 4000;
  for (let i = 0; i < haloPts; i++) {
    const yN = 1 - (i / (haloPts - 1)) * 2;
    const radXZ = Math.sqrt(Math.max(0, 1 - yN * yN));
    const theta = golden * (i + 7919);
    const xN = Math.cos(theta) * radXZ;
    const zN = Math.sin(theta) * radXZ;
    const rH = R + .22 + rnd() * .35;
    pushPt(xN * rH, yN * rH, zN * rH, xN, yN, zN, 5, .75 + .25 * rnd(), 0, 0, 0);
  }

  // 3. Faint lat / lon grid every 30 deg (kind = 4)
  const gridStep = small ? 2.2 : 1.4;
  for (let lat = -60; lat <= 60; lat += 30) {
    for (let lon = -180; lon < 180; lon += gridStep) {
      const [x, y, z] = llToVec(lon, lat, R + .06);
      const l = Math.hypot(x, y, z) || 1;
      pushPt(x, y, z, x / l, y / l, z / l, 4, .42, lat, lon, 0);
    }
  }
  for (let lon = -180; lon < 180; lon += 30) {
    for (let lat = -84; lat <= 84; lat += gridStep) {
      const [x, y, z] = llToVec(lon, lat, R + .06);
      const l = Math.hypot(x, y, z) || 1;
      pushPt(x, y, z, x / l, y / l, z / l, 4, .42, lat, lon, 0);
    }
  }

  // 4. ~40 City hot-spots: bright orange core + expanding surface ring dots (kind = 2)
  const ringDots = small ? 18 : 28;
  for (let ci = 0; ci < CITIES.length; ci++) {
    const [lon, lat] = CITIES[ci];
    const [cx, cy, cz] = llToVec(lon, lat, R + .12);
    const l = Math.hypot(cx, cy, cz) || 1;
    const nx = cx / l, ny = cy / l, nz = cz / l;
    // City core cluster
    for (let k = 0; k < 5; k++) {
      pushPt(cx + (rnd() - .5) * .08, cy + (rnd() - .5) * .08, cz + (rnd() - .5) * .08, nx, ny, nz, 2, 1.0, 0, ci / CITIES.length, 0);
    }
    // Tangent frame for expanding surface ring
    let ux = Math.abs(ny) < .9 ? -nz : 0, uy = Math.abs(ny) < .9 ? 0 : -nz, uz = Math.abs(ny) < .9 ? nx : ny;
    const ul = Math.hypot(ux, uy, uz) || 1; ux /= ul; uy /= ul; uz /= ul;
    const vx = ny * uz - nz * uy, vy = nz * ux - nx * uz, vz = nx * uy - ny * ux;
    for (let ri = 0; ri < ringDots; ri++) {
      const ang = (ri / ringDots) * Math.PI * 2;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const tx = ux * ca + vx * sa, ty = uy * ca + vy * sa, tz = uz * ca + vz * sa;
      // Store tangent direction in nrm? No, store city base in pos, tangent offset encoded in aux: wait ->
      // Put base point at city center and store tangent angle + city phase; shader lifts onto sphere!
      pushPt(cx + tx * .01, cy + ty * .01, cz + tz * .01, nx, ny, nz, 2, .85, 1.0, ci * .37, ang);
    }
  }

  // 5. ~25 Glowing great-circle arcs + traveling orange packets (kind = 3)
  const arcSamples = small ? 105 : 170;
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
      const nx = dx / dl, ny = dy / dl, nz = dz / dl;
      const rA = R + .10 + Math.sin(u * Math.PI) * arcLift;
      pushPt(nx * rA, ny * rA, nz * rA, nx, ny, nz, 3, .65, u, ai / ARC_PAIRS.length, 0);
    }
  }

  // 6. 2 Thin tilted orbit rings + tiny white satellites (kind = 6)
  const orbits = [
    { r: 23.4, tiltX: .54, tiltZ: .22, spd: .28, count: small ? 560 : 920 },
    { r: 25.0, tiltX: -.42, tiltZ: -.31, spd: -.21, count: small ? 560 : 920 }
  ];
  for (let oi = 0; oi < orbits.length; oi++) {
    const ob = orbits[oi];
    const cx = Math.cos(ob.tiltX), sx = Math.sin(ob.tiltX);
    const cz = Math.cos(ob.tiltZ), sz = Math.sin(ob.tiltZ);
    const xfOrbit = (x0, z0) => {
      const y1 = -z0 * sx, z1 = z0 * cx;
      const x2 = x0 * cz - y1 * sz, y2 = x0 * sz + y1 * cz;
      return [x2, y2, z1];
    };
    for (let k = 0; k < ob.count; k++) {
      const ang = (k / ob.count) * Math.PI * 2;
      const [ox, oy, oz] = xfOrbit(Math.cos(ang) * ob.r, Math.sin(ang) * ob.r);
      const l = Math.hypot(ox, oy, oz) || 1;
      pushPt(ox, oy, oz, ox / l, oy / l, oz / l, 6, .42, oi, ang, 0);
    }
    // 2 tiny white satellites per orbit ring (clustered bright white dots)
    for (let si = 0; si < 2; si++) {
      const baseAng = si * Math.PI + oi * .9;
      for (let m = 0; m < 18; m++) {
        const a = baseAng + (m - 9) * .0035;
        const [ox, oy, oz] = xfOrbit(Math.cos(a) * ob.r, Math.sin(a) * ob.r);
        const l = Math.hypot(ox, oy, oz) || 1;
        pushPt(ox, oy, oz, ox / l, oy / l, oz / l, 6, 1.0, oi, a, 1.0 + si * .5);
      }
    }
  }

  return {
    count,
    pos: pos.subarray(0, count * 3),
    nrm: nrm.subarray(0, count * 3),
    dat: dat.subarray(0, count * 3),
    aux: aux.subarray(0, count * 3)
  };
}

// Export helper check in Node or run in browser
if (typeof document !== 'undefined') {
  (GL ? initHero().catch((err) => {
    console.error('Hero init error:', err);
    document.documentElement.classList.remove('gl');
  }) : Promise.resolve());
}

async function initHero() {
  const T = await import('three');
  const canvas = $('#cloud');
  const stage = $('.stage');
  const sec = $('.flight');
  if (!canvas || !stage || !sec) return;

  const R3 = new T.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'high-performance' });
  R3.setClearColor(0, 0);
  const sc = new T.Scene();
  const cam = new T.PerspectiveCamera(24, 1, 1, 600);

  const globeData = buildGlobeData(isSmallScreen);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(globeData.pos, 3));
  g.setAttribute('nrm', new T.BufferAttribute(globeData.nrm, 3));
  g.setAttribute('dat', new T.BufferAttribute(globeData.dat, 3));
  g.setAttribute('aux', new T.BufferAttribute(globeData.aux, 3));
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
    reduced: { value: reducedMotion ? 1 : 0 }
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

      // Orbit ring satellites travel slowly along tilted orbits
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

      // Expanding surface ring for city hotspots (slow gentle pulse)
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

      // Always-on subtle dot shimmer (slow & calm, skipped in reduced motion)
      float shimmer=reduced>.5?1.:(1.+.06*sin(time*1.0+r*62.8));
      p+=n*(.02*sin(time*.8+r*43.1)*(1.-reduced));

      // 1. INTRO: Slow cosmic 3D spiral tornado & gentle energy waves, then implodes into the globe!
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
        // Expanding spherical energy waves during pre-globe storm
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
        // Dual circling orange scan waves as globe forms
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

      // 2. SHOCKWAVE RINGS + HORIZONTAL MOTION STREAKS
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

      // 3. SHATTER / EXPLODE BETWEEN SIDES: slow floating curl-noise vortex ring + tangential streaks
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

      // 4. THIRD MOVE: digital glitch + vertical scanner beam + data packet rain (calmer speed)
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
        // Small data packets raining down onto surface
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

      // Depth of field: front hemisphere brighter & crisper, back hemisphere dimmer & smaller
      float depthFactor=clamp((camDist+20.-(-mv.z))/40.,0.,1.);
      float backDim=mix(.16,1.,smoothstep(.0,.72,depthFactor));
      float edgeFade=smoothstep(.0,.18,ndv+.06);

      vec3 WHITE=vec3(1.,1.,1.);
      vec3 ORANGE=vec3(1.,.475,0.);
      vec3 col=WHITE;
      float alpha=1.;
      float sz=1.;

      if(kind<.5){
        // LAND: dense fine crisp WHITE pinpoints + orange rim/effects
        col=mix(WHITE,ORANGE,clamp(fresnel*.55+introEnergy*.95+introScanHit*.85+shockHit*.9+reformEdge*.9+scanBeam*.9+blastGlow*.42,0.,1.));
        alpha=it*backDim*mix(.45,1.,edgeFade)*shimmer*reformVis;
        if(glitchFlash>.05)alpha*=mix(.35,1.25,step(.5,fract(time*10.+r*19.)));
        sz=(1.85+r*.85)*mix(.60,1.12,depthFactor)*(1.+introEnergy*.55+blastGlow*.38+scanBeam*.35+shockHit*.3);
      }else if(kind<1.5){
        // OCEAN: sparse fine dim ORANGE
        col=ORANGE;
        alpha=it*.52*backDim*edgeFade*shimmer;
        alpha=max(alpha,introEnergy*.85+shockHit*.65+scanBeam*.45+introScanHit*.5);
        sz=(1.10+.50*r)*mix(.55,.95,depthFactor)*(1.+introEnergy*.45+shockHit*.35);
      }else if(kind<2.5){
        // CITY HOTSPOTS + expanding rings: glowing ORANGE pinpoints
        float pulse=.78+.25*sin(time*1.5+aux.y*12.)+endPulse*.35*sin(time*2.2);
        col=mix(ORANGE,WHITE,aux.x<.5?clamp(.45*pulse+endPulse*.3,0.,1.):.15);
        alpha=(aux.x<.5?1.:cityRingA)*backDim*pulse;
        sz=(aux.x<.5?(2.7+r*.9):(1.45+.45*r))*mix(.65,1.15,depthFactor)*(1.+endPulse*.35);
      }else if(kind<3.5){
        // ARCS & slow traveling orange packets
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
        // LAT/LON GRID: fine faint white normally, lights up vibrant ORANGE when grid > 0
        col=mix(WHITE,ORANGE,grid);
        alpha=mix(.20,.82,grid)*backDim*edgeFade;
        alpha=max(alpha,scanBeam*.65);
        sz=mix(1.05,1.65,grid)*mix(.6,1.,depthFactor);
      }else if(kind<5.5){
        // ORANGE ATMOSPHERE HALO
        col=ORANGE;
        alpha=pow(1.-ndv,2.6)*(.72+shockHit*.4+blastGlow*.3);
        sz=1.85+r*.65;
      }else{
        // TILTED ORBIT RINGS + WHITE SATELLITES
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
    }`
  });

  const globePts = new T.Points(g, m);
  globePts.frustumCulled = false;

  // Pivot group applies 23-degree axis tilt; inner globePts spins around its tilted Y axis
  const globeGroup = new T.Group();
  globeGroup.rotation.z = 23 * D2R;
  globeGroup.add(globePts);
  sc.add(globeGroup);
  canvas.classList.add('on');

  let w = 1, h = 1;
  let p = 0, vis = true, last = 0, time = 0, mx = 0, my = 0, tx = 0, ty = 0;
  let spinAccum = -.35;
  let prevOffsetX = isSmallScreen ? -.04 : -.19, smoothMove = 0;

  const size = () => {
    w = stage.clientWidth || 1;
    h = stage.clientHeight || 1;
    const d = Math.min(devicePixelRatio || 1, 1.75);
    R3.setPixelRatio(d);
    R3.setSize(w, h, false);
    U.px.value = d * Math.max(.75, Math.min(1.25, h / 900));
    cam.aspect = w / h;
  };
  size();
  new ResizeObserver(size).observe(stage);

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

  const beats = [
    [$('.b1'), .18, .25, .30, .35],
    [$('.b2'), .38, .44, .50, .55],
    [$('.b3'), .58, .64, .74, .80]
  ].filter(([el]) => el);
  const b0 = $('.b0');

  // Choreography keyframes: [p, offsetX, offsetY, dist, yawExtra, tiltExtra, scale]
  // Bigger globe (dist ~96, scale 1.06) positioned at +/-0.19 so outer edge keeps breathing room while inner edge meets the expanded text headings
  const K = [
    [0.00, -0.19, 0.00,  96,  0.00,  0.00, 1.06], // Start: BIGGER globe on RIGHT, b0 typography reaches over inner edge
    [0.09, -0.19, 0.00,  96, -0.08,  0.00, 1.06],
    [0.12, -0.16, 0.00,  98, -0.20,  0.03, 1.04], // Slow shatter starts, then drifts smoothly ->
    [0.25, +0.19, 0.00,  98, -1.15, +0.09, 1.07], // Re-formed BIGGER on LEFT, b1 overlaps edge on RIGHT
    [0.30, +0.19, 0.00,  98, -1.30, +0.04, 1.06],
    [0.33, +0.16, 0.00, 100, -1.45, -0.02, 1.04], // Slow vortex shatter, then drifts smoothly ->
    [0.46, -0.19, 0.00,  96, -2.45, -0.09, 1.07], // Re-formed BIGGER on RIGHT, b2 overlaps edge on LEFT
    [0.50, -0.19, 0.00,  96, -2.60, -0.03, 1.06],
    [0.53, -0.16, 0.00,  98, -2.75, +0.02, 1.04], // Slow digital shatter + scan, then drifts smoothly ->
    [0.66, +0.19, 0.00,  96, -3.65, +0.09, 1.07], // Re-formed BIGGER on LEFT, b3 overlaps edge on RIGHT
    [0.73, +0.19, 0.00, 100, -3.85, +0.03, 1.05],
    [0.88, -0.06, 0.00, 114, -4.45,  0.00, 1.02], // Settle gently toward center-right
    [1.00, -0.05, 0.00, 122, -4.70,  0.00, 1.00]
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
    [1.00,  0.00, +0.15, 160, -4.70,  0.00, 0.98]
  ];

  const sampleKeys = (A, pv) => {
    let i = 0;
    while (i < A.length - 2 && pv > A[i + 1][0]) i++;
    const a = A[i], b = A[i + 1];
    const t = sm(clamp((pv - a[0]) / ((b[0] - a[0]) || 1)));
    const out = [];
    for (let k = 1; k < a.length; k++) out.push(a[k] + (b[k] - a[k]) * t);
    return out; // [offX, offY, dist, yawExtra, tiltExtra, scale]
  };

  const bell = (v, a, b) => (v > a && v < b ? Math.sin(Math.PI * clamp((v - a) / (b - a))) : 0);

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000 || 0);
    last = now;
    if (!vis || document.hidden) return;
    time += dt;
    mx += (tx - mx) * .035;
    my += (ty - my) * .035;

    const tp = prog();
    p += (tp - p) * (1 - Math.exp(-dt * 2.8));
    if (Math.abs(tp - p) < 1e-4) p = tp;

    const asp = w / h;
    const isPort = asp < .85;
    const [offX, offY, baseDist, yawExtra, tiltExtra, gScale] = sampleKeys(isPort ? KP : K, p);

    // Travel velocity for gentle extra spin + motion streak
    const velX = dt > 1e-4 ? (offX - prevOffsetX) / dt : 0;
    prevOffsetX = offX;
    smoothMove += (clamp(velX * .38, -1, 1) - smoothMove) * (1 - Math.exp(-dt * 4.5));

    // Uniforms driven slowly & smoothly by time and scroll progress p (suppressed if prefers-reduced-motion)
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
      const b1 = bell(p, .09, .26);
      const b2 = bell(p, .29, .47);
      const b3 = bell(p, .50, .67);
      const b4 = bell(p, .74, .90) * .50;
      U.blast.value = Math.max(b1 * .88, b2 * 1.05, b3 * .90, b4);
      U.shock.value = p > .09 && p < .30 ? clamp((p - .09) / .19) : (p > .74 && p < .93 ? clamp((p - .74) / .18) : 0);
      U.arcDraw.value = p < .09 ? 1 : p < .27 ? seg(p, .09, .25) : 1;
      U.reform.value = p < .36 ? 1 : p < .41 ? (1 - seg(p, .36, .41)) : p < .49 ? seg(p, .41, .48) : 1;
      U.glitch.value = seg(p, .50, .57) * (1 - seg(p, .68, .75));
      U.grid.value = seg(p, .50, .57) * (1 - seg(p, .68, .76));
      U.scan.value = p > .51 && p < .69 ? (-1.25 + seg(p, .51, .68) * 2.5) : -2;
      U.push.value = bell(p, .54, .70);
      U.endPulse.value = seg(p, .76, .94);
    }

    // Slow constant self-rotation (~1 turn per 110s) + scroll turn + gentle mouse parallax + alive scale
    spinAccum += dt * (Math.PI * 2 / 110);
    globePts.rotation.y = -.35 + spinAccum + yawExtra;
    globeGroup.rotation.x = my * .14 + (reducedMotion ? 0 : tiltExtra * .5);
    globeGroup.rotation.z = 23 * D2R - mx * .12 + (reducedMotion ? 0 : tiltExtra);
    const aliveScale = reducedMotion ? 1 : (gScale + .012 * Math.sin(time * .55));
    globeGroup.scale.setScalar(aliveScale);

    const pushZoom = reducedMotion ? 1 : (1 - .18 * U.push.value);
    const D = (isPort ? baseDist * Math.max(1, .52 / asp) : baseDist * Math.max(1, 1.56 / asp)) * pushZoom;
    U.camDist.value = D;
    cam.position.set(0, 0, D);
    cam.up.set(0, 1, 0);
    cam.lookAt(0, 0, 0);
    cam.setViewOffset(w, h, offX * w, offY * h, w, h);
    cam.updateProjectionMatrix();
    R3.render(sc, cam);

    // Opposite-side text beats driven smoothly by p
    if (b0) {
      b0.style.transform = `translateY(${-seg(p, .03, .14) * 42}vh)`;
      b0.style.opacity = 1 - seg(p, .04, .11);
      b0.style.pointerEvents = p > .08 ? 'none' : '';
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
