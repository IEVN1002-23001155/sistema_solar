/**
 * Texturas 100 % procedurales generadas con <canvas> (sin imágenes externas).
 * Ruido Perlin 3D muestreado sobre la esfera para evitar costuras.
 */

export const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smoothstep = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const wrapAngle = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function gauss(rng) {
  const u = Math.max(1e-9, rng()), v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

export class Perlin {
  constructor(seed) {
    const rng = mulberry32(seed);
    const p = new Uint8Array(256);
    for (let i = 0; i < 256; i++) p[i] = i;
    for (let i = 255; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); const t = p[i]; p[i] = p[j]; p[j] = t; }
    this.perm = new Uint8Array(512);
    for (let i = 0; i < 512; i++) this.perm[i] = p[i & 255];
  }
  static fade(t) { return t * t * t * (t * (t * 6 - 15) + 10); }
  static grad(h, x, y, z) {
    h &= 15;
    const u = h < 8 ? x : y;
    const v = h < 4 ? y : (h === 12 || h === 14 ? x : z);
    return ((h & 1) ? -u : u) + ((h & 2) ? -v : v);
  }
  noise(x, y, z) {
    const p = this.perm;
    let X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z);
    x -= X; y -= Y; z -= Z;
    X &= 255; Y &= 255; Z &= 255;
    const u = Perlin.fade(x), v = Perlin.fade(y), w = Perlin.fade(z);
    const A = p[X] + Y, AA = p[A] + Z, AB = p[A + 1] + Z;
    const B = p[X + 1] + Y, BA = p[B] + Z, BB = p[B + 1] + Z;
    const g = Perlin.grad;
    return lerp(
      lerp(lerp(g(p[AA], x, y, z), g(p[BA], x - 1, y, z), u),
           lerp(g(p[AB], x, y - 1, z), g(p[BB], x - 1, y - 1, z), u), v),
      lerp(lerp(g(p[AA + 1], x, y, z - 1), g(p[BA + 1], x - 1, y, z - 1), u),
           lerp(g(p[AB + 1], x, y - 1, z - 1), g(p[BB + 1], x - 1, y - 1, z - 1), u), v),
      w);
  }
  fbm(x, y, z, oct = 5) {
    let amp = 1, freq = 1, sum = 0, norm = 0;
    for (let i = 0; i < oct; i++) {
      sum += amp * this.noise(x * freq, y * freq, z * freq);
      norm += amp; amp *= 0.5; freq *= 2.02;
    }
    return sum / norm;
  }
}

export function mix3(o, a, b, t) {
  o[0] = a[0] + (b[0] - a[0]) * t;
  o[1] = a[1] + (b[1] - a[1]) * t;
  o[2] = a[2] + (b[2] - a[2]) * t;
  return o;
}

export function hexToRgb(hex) {
  const h = hex.replace('#', '');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

/** Lienzo equirectangular. fn(x, y, z, lat, lon, out) usa la dirección 3D de SphereGeometry. */
export function sphereCanvas(w, h, fn) {
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(w, h);
  const d = img.data;
  const o = [0, 0, 0, 255];
  for (let j = 0; j < h; j++) {
    const lat = (0.5 - (j + 0.5) / h) * Math.PI;
    const cl = Math.cos(lat), sl = Math.sin(lat);
    for (let i = 0; i < w; i++) {
      const lon = ((i + 0.5) / w) * Math.PI * 2;
      const x = -cl * Math.cos(lon), z = cl * Math.sin(lon);
      o[3] = 255;
      fn(x, sl, z, lat, lon, o);
      const k = (j * w + i) * 4;
      d[k] = o[0]; d[k + 1] = o[1]; d[k + 2] = o[2]; d[k + 3] = o[3];
    }
  }
  ctx.putImageData(img, 0, 0);
  return { canvas, ctx };
}

export function craters(ctx, w, h, count, rng, minR, maxR, strength) {
  for (let i = 0; i < count; i++) {
    const v = 0.06 + rng() * 0.88;
    const lat = (0.5 - v) * Math.PI;
    const x = rng() * w, y = v * h;
    const r = minR + Math.pow(rng(), 3.2) * (maxR - minR);
    const sx = 1 / Math.max(0.25, Math.cos(lat));
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sx, 1);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
    g.addColorStop(0, `rgba(0,0,0,${0.28 * strength})`);
    g.addColorStop(0.62, `rgba(0,0,0,${0.14 * strength})`);
    g.addColorStop(0.82, `rgba(255,255,255,${0.2 * strength})`);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    if (r > maxR * 0.55 && rng() < 0.5) {
      const g2 = ctx.createRadialGradient(0, 0, r, 0, 0, r * 2.6);
      g2.addColorStop(0, `rgba(255,255,255,${0.09 * strength})`);
      g2.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g2;
      ctx.beginPath(); ctx.arc(0, 0, r * 2.6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
}

function spots(ctx, w, h, count, rng, minR, maxR, stops) {
  for (let i = 0; i < count; i++) {
    const v = 0.1 + rng() * 0.8;
    const lat = (0.5 - v) * Math.PI;
    const x = rng() * w, y = v * h;
    const r = minR + Math.pow(rng(), 2) * (maxR - minR);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1 / Math.max(0.3, Math.cos(lat)), 1);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
    for (const [o, c] of stops) g.addColorStop(o, c);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

function sampleQuantile(arr, q, seed) {
  const rng = mulberry32(seed);
  const n = 6000, s = new Float32Array(n);
  for (let i = 0; i < n; i++) s[i] = arr[Math.floor(rng() * arr.length)];
  s.sort();
  return s[Math.floor(q * (n - 1))];
}

/* =========================== Planetas =========================== */
export function genMercury() {
  const P = new Perlin(11), rng = mulberry32(11);
  const { canvas, ctx } = sphereCanvas(1024, 512, (x, y, z, lat, lon, o) => {
    const n = P.fbm(x * 2.5, y * 2.5, z * 2.5, 5), n2 = P.fbm(x * 9 + 4, y * 9, z * 9, 3);
    const v = 0.56 + 0.34 * n + 0.12 * n2;
    o[0] = 58 + 122 * v; o[1] = 54 + 116 * v; o[2] = 50 + 108 * v;
  });
  craters(ctx, 1024, 512, 460, rng, 1.2, 26, 1.0);
  return canvas;
}

export function genVenus() {
  const P = new Perlin(23);
  return sphereCanvas(1024, 512, (x, y, z, lat, lon, o) => {
    const w = P.fbm(x * 1.4, y * 3.2, z * 1.4, 3);
    const n = P.fbm(x * 2.2 + w * 1.6, y * 6.5 + w * 2.2, z * 2.2 - w * 1.4, 5);
    mix3(o, [176, 128, 70], [242, 220, 170], clamp01(0.5 + n * 0.95));
    const s = 0.86 + 0.14 * Math.cos(lat);
    o[0] *= s; o[1] *= s; o[2] *= s;
  }).canvas;
}

export function genEarth() {
  const W = 1024, H = 512, N = W * H;
  const P = new Perlin(7), Pc = new Perlin(21), Pm = new Perlin(33), Pl = new Perlin(45);
  const hA = new Float32Array(N), cA = new Float32Array(N);
  for (let j = 0; j < H; j++) {
    const lat = (0.5 - (j + 0.5) / H) * Math.PI, cl = Math.cos(lat), y = Math.sin(lat);
    for (let i = 0; i < W; i++) {
      const lon = ((i + 0.5) / W) * Math.PI * 2;
      const x = -cl * Math.cos(lon), z = cl * Math.sin(lon), k = j * W + i;
      const wq = P.fbm(x * 1.3 + 7.1, y * 1.3, z * 1.3, 3) * 0.6;
      hA[k] = P.fbm(x * 1.6 + wq, y * 1.6 - wq, z * 1.6 + wq * 0.5, 6);
      const cw = Pc.fbm(x * 1.8, y * 1.8, z * 1.8, 3);
      cA[k] = Pc.fbm(x * 2.6 + cw * 1.4, y * 4.2 + cw, z * 2.6 - cw * 1.2, 5) + 0.1 * Math.cos(lat * 6.0);
    }
  }
  const thr = sampleQuantile(hA, 0.70, 101);
  const cthr = sampleQuantile(cA, 0.50, 202);
  const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; const ctx = c.getContext('2d'); return { c, ctx, img: ctx.createImageData(W, H) }; };
  const day = mk(), night = mk(), cloud = mk(), rough = mk();
  const dd = day.img.data, nd = night.img.data, cd = cloud.img.data, rd = rough.img.data;
  const col = [0, 0, 0];
  const shallow = [30, 96, 146], deep = [6, 24, 64], grass = [104, 124, 62], lush = [36, 82, 38];
  const desert = [198, 170, 120], tundra = [124, 120, 104], rock = [112, 100, 88], snow = [244, 246, 250], ice = [236, 243, 250];
  for (let j = 0; j < H; j++) {
    const lat = (0.5 - (j + 0.5) / H) * Math.PI, cl = Math.cos(lat), y = Math.sin(lat), absLat = Math.abs(lat);
    for (let i = 0; i < W; i++) {
      const lon = ((i + 0.5) / W) * Math.PI * 2;
      const x = -cl * Math.cos(lon), z = cl * Math.sin(lon), k = j * W + i, q = k * 4;
      const h = hA[k];
      let r = 0, nl = 0;
      if (h < thr) {
        mix3(col, shallow, deep, smoothstep(0, 0.2, thr - h));
        r = 70;
      } else {
        const e = clamp01((h - thr) / 0.28);
        const m = clamp01(Pm.fbm(x * 2.4, y * 2.4, z * 2.4, 4) * 1.4 + 0.5);
        const desertBand = Math.exp(-Math.pow((absLat - 0.42) / 0.17, 2));
        const dry = clamp01(desertBand * 1.3 - m * 0.9 + 0.1);
        mix3(col, grass, lush, m);
        mix3(col, col, desert, smoothstep(0.35, 0.75, dry));
        mix3(col, col, tundra, smoothstep(0.85, 1.1, absLat));
        mix3(col, col, rock, smoothstep(0.45, 0.8, e));
        mix3(col, col, snow, smoothstep(0.82, 0.98, e));
        const coast = 1 + 1.6 * Math.exp(-Math.pow((h - thr) / 0.035, 2));
        const cityN = Pl.noise(x * 70, y * 70, z * 70);
        const region = smoothstep(-0.05, 0.3, Pl.fbm(x * 5, y * 5, z * 5, 3));
        nl = smoothstep(0.18, 0.5, cityN) * region * (1 - dry * 0.85) * coast * (absLat < 1.05 ? 1 : 0);
        r = 235;
      }
      const iceEdge = 1.2 + Pm.noise(x * 4, y * 4, z * 4) * 0.12;
      if (absLat > iceEdge - 0.06) {
        const t = smoothstep(iceEdge - 0.06, iceEdge + 0.02, absLat);
        mix3(col, col, ice, t);
        r = lerp(r, 160, t);
        nl *= 1 - t;
      }
      dd[q] = col[0]; dd[q + 1] = col[1]; dd[q + 2] = col[2]; dd[q + 3] = 255;
      const Lc = Math.min(1, nl * 1.5);
      nd[q] = 235 * Lc; nd[q + 1] = 172 * Lc; nd[q + 2] = 98 * Lc; nd[q + 3] = 255;
      const ca = smoothstep(cthr, cthr + 0.28, cA[k]);
      cd[q] = 255; cd[q + 1] = 255; cd[q + 2] = 255; cd[q + 3] = ca * 238;
      rd[q] = r; rd[q + 1] = r; rd[q + 2] = r; rd[q + 3] = 255;
    }
  }
  day.ctx.putImageData(day.img, 0, 0);
  night.ctx.putImageData(night.img, 0, 0);
  cloud.ctx.putImageData(cloud.img, 0, 0);
  rough.ctx.putImageData(rough.img, 0, 0);
  return { day: day.c, night: night.c, clouds: cloud.c, rough: rough.c };
}

export function genMoon() {
  const P = new Perlin(51), P2 = new Perlin(52), rng = mulberry32(51);
  const { canvas, ctx } = sphereCanvas(1024, 512, (x, y, z, lat, lon, o) => {
    const n = P.fbm(x * 3, y * 3, z * 3, 5), m = P2.fbm(x * 1.5, y * 1.5, z * 1.5, 4);
    const v = 0.62 + 0.2 * n;
    const g = v * (1 - 0.44 * smoothstep(0.06, 0.22, m));
    o[0] = 40 + 186 * g; o[1] = 40 + 184 * g; o[2] = 44 + 182 * g;
  });
  craters(ctx, 1024, 512, 420, rng, 1.2, 24, 1.0);
  return canvas;
}

export function genMars() {
  const P = new Perlin(61), P2 = new Perlin(62), rng = mulberry32(61);
  const { canvas, ctx } = sphereCanvas(1024, 512, (x, y, z, lat, lon, o) => {
    const n = P.fbm(x * 2.4, y * 2.4, z * 2.4, 6);
    const dark = smoothstep(0.02, 0.32, P2.fbm(x * 1.6 + 3, y * 1.6, z * 1.6, 4));
    mix3(o, [208, 120, 70], [158, 80, 46], clamp01(0.5 + n * 1.2));
    mix3(o, o, [94, 54, 38], dark * 0.75);
    const absLat = Math.abs(lat), cap = 1.28 + P.noise(x * 5, y * 5, z * 5) * 0.1;
    if (absLat > cap - 0.06) mix3(o, o, [244, 240, 234], smoothstep(cap - 0.06, cap + 0.02, absLat));
  });
  craters(ctx, 1024, 512, 150, rng, 1, 18, 0.6);
  ctx.save();
  ctx.strokeStyle = 'rgba(70,34,22,0.45)';
  ctx.lineWidth = 3.2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(560, 268); ctx.bezierCurveTo(610, 262, 660, 276, 720, 270); ctx.stroke();
  ctx.restore();
  return canvas;
}

export function genJupiter() {
  const P = new Perlin(71);
  return sphereCanvas(1024, 512, (x, y, z, lat, lon, o) => {
    const turb = P.fbm(x * 3.5, y * 3.5, z * 3.5, 4), t2 = P.fbm(x * 12 + 3, y * 12, z * 12, 3);
    const yy = Math.sin(lat) + turb * 0.05 + t2 * 0.012;
    const band = Math.sin(yy * Math.PI * 7.2 + 0.4 + turb * 1.5) * 0.5 + 0.5;
    const fine = Math.sin(yy * Math.PI * 29 + turb * 5) * 0.5 + 0.5;
    mix3(o, [166, 112, 74], [236, 224, 200], smoothstep(0.25, 0.75, band));
    mix3(o, o, [132, 86, 58], (1 - band) * fine * 0.4);
    mix3(o, o, [214, 190, 160], band * fine * 0.25);
    mix3(o, o, [128, 118, 112], smoothstep(0.95, 1.35, Math.abs(lat)));
    const dl = wrapAngle(lon - 2.4);
    const dlat = lat + 0.38 + turb * 0.01;
    const e = (dl / 0.21) * (dl / 0.21) + (dlat / 0.085) * (dlat / 0.085);
    if (e < 2.2) {
      mix3(o, o, [232, 206, 176], smoothstep(2.2, 1.3, e) * 0.7);
      mix3(o, o, [196, 92, 58], smoothstep(1.15, 0.35, e));
      const sw = 0.5 + 0.5 * Math.sin(Math.sqrt(e) * 14 + turb * 6);
      mix3(o, o, [224, 130, 88], smoothstep(1.0, 0.2, e) * sw * 0.35);
    }
    const ov = wrapAngle(lon - 4.6), e2 = (ov / 0.07) ** 2 + ((lat + 0.58) / 0.035) ** 2;
    if (e2 < 1.5) mix3(o, o, [246, 240, 228], smoothstep(1.5, 0.4, e2) * 0.85);
  }).canvas;
}

export function genSaturn() {
  const P = new Perlin(81);
  return sphereCanvas(1024, 512, (x, y, z, lat, lon, o) => {
    const turb = P.fbm(x * 3, y * 3, z * 3, 3);
    const yy = Math.sin(lat) + turb * 0.015;
    const band = Math.sin(yy * Math.PI * 8.5) * 0.5 + 0.5;
    const fine = Math.sin(yy * Math.PI * 34) * 0.5 + 0.5;
    mix3(o, [200, 170, 116], [236, 216, 172], band);
    mix3(o, o, [214, 186, 132], fine * 0.25);
    mix3(o, o, [150, 152, 134], smoothstep(1.05, 1.45, Math.abs(lat)) * 0.8);
  }).canvas;
}

export function genUranus() {
  const P = new Perlin(91);
  return sphereCanvas(512, 256, (x, y, z, lat, lon, o) => {
    const n = P.fbm(x * 2, y * 8, z * 2, 3);
    const b = Math.sin(lat * 9 + n * 0.6) * 0.5 + 0.5;
    mix3(o, [150, 208, 220], [184, 232, 238], b * 0.5 + 0.25);
    mix3(o, o, [204, 240, 242], smoothstep(0.9, 1.4, Math.abs(lat)) * 0.5);
  }).canvas;
}

export function genNeptune() {
  const P = new Perlin(95), P2 = new Perlin(96);
  return sphereCanvas(1024, 512, (x, y, z, lat, lon, o) => {
    const turb = P.fbm(x * 3, y * 3, z * 3, 4);
    const yy = Math.sin(lat) + turb * 0.04;
    const b = Math.sin(yy * Math.PI * 6) * 0.5 + 0.5;
    mix3(o, [38, 66, 172], [72, 114, 222], b);
    const s = P2.fbm(x * 2.5, y * 18, z * 2.5, 4);
    mix3(o, o, [222, 234, 255], smoothstep(0.32, 0.6, s) * 0.75);
    const dl = wrapAngle(lon - 1.2);
    const e = (dl / 0.18) ** 2 + ((lat + 0.36) / 0.08) ** 2;
    if (e < 1.4) mix3(o, o, [22, 36, 112], smoothstep(1.4, 0.4, e));
  }).canvas;
}

export function genPluto() {
  const P = new Perlin(97), P2 = new Perlin(98);
  return sphereCanvas(1024, 512, (x, y, z, lat, lon, o) => {
    const n = P.fbm(x * 3, y * 3, z * 3, 5);
    mix3(o, [146, 108, 82], [208, 182, 152], clamp01(0.5 + n * 1.3));
    const edge = P2.fbm(x * 4, y * 4, z * 4, 3) * 0.12;
    const dc = wrapAngle(lon - 1.3);
    const cth = (dc / 0.95) ** 2 + ((lat + 0.1) / 0.28) ** 2;
    if (cth < 1.3) mix3(o, o, [92, 52, 40], smoothstep(1.2 + edge, 0.8 + edge, cth));
    const h1 = wrapAngle(lon - 3.0), h2 = wrapAngle(lon - 3.55);
    const l1 = (h1 / 0.36) ** 2 + ((lat - 0.32) / 0.38) ** 2;
    const l2 = (h2 / 0.30) ** 2 + ((lat - 0.22) / 0.30) ** 2;
    const heart = Math.min(l1, l2);
    if (heart < 1.3) mix3(o, o, [242, 232, 218], smoothstep(1.15 + edge, 0.85 + edge, heart));
  }).canvas;
}

/* ============================= Lunas ============================= */
export function genIo() {
  const P = new Perlin(201), P2 = new Perlin(202), rng = mulberry32(201);
  const { canvas, ctx } = sphereCanvas(512, 256, (x, y, z, lat, lon, o) => {
    const n = P.fbm(x * 3, y * 3, z * 3, 5), f = P2.fbm(x * 5, y * 5, z * 5, 3);
    mix3(o, [214, 186, 84], [238, 220, 132], clamp01(0.5 + n * 1.3));
    mix3(o, o, [244, 240, 214], smoothstep(0.15, 0.4, f) * 0.6);
    mix3(o, o, [150, 104, 70], smoothstep(1.0, 1.4, Math.abs(lat)) * 0.7);
  });
  spots(ctx, 512, 256, 70, rng, 1.5, 7, [[0, 'rgba(30,18,10,0.9)'], [0.45, 'rgba(70,30,14,0.7)'], [0.7, 'rgba(210,90,40,0.45)'], [1, 'rgba(210,90,40,0)']]);
  return canvas;
}

export function genEuropa() {
  const P = new Perlin(211), rng = mulberry32(211);
  const { canvas, ctx } = sphereCanvas(512, 256, (x, y, z, lat, lon, o) => {
    const n = P.fbm(x * 2.5, y * 2.5, z * 2.5, 5);
    mix3(o, [226, 218, 204], [196, 182, 160], smoothstep(0.0, 0.4, n));
    mix3(o, o, [158, 118, 86], smoothstep(0.32, 0.55, n) * 0.6);
  });
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < 150; i++) {
    ctx.strokeStyle = `rgba(${120 + rng() * 40},${72 + rng() * 30},${48 + rng() * 20},${0.25 + rng() * 0.4})`;
    ctx.lineWidth = 0.6 + rng() * 1.6;
    const x0 = rng() * 512, y0 = 30 + rng() * 196;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.bezierCurveTo(x0 + (rng() - 0.5) * 220, y0 + (rng() - 0.5) * 90, x0 + (rng() - 0.5) * 220, y0 + (rng() - 0.5) * 90, x0 + (rng() - 0.5) * 300, y0 + (rng() - 0.5) * 120);
    ctx.stroke();
  }
  ctx.restore();
  return canvas;
}

export function genGanymede() {
  const P = new Perlin(221), P2 = new Perlin(222), rng = mulberry32(221);
  const { canvas, ctx } = sphereCanvas(512, 256, (x, y, z, lat, lon, o) => {
    const n = P.fbm(x * 2, y * 2, z * 2, 5);
    const bright = smoothstep(-0.05, 0.12, n);
    const grooves = Math.sin((x * 30 + P2.noise(x * 4, y * 4, z * 4) * 8)) * 0.5 + 0.5;
    mix3(o, [96, 88, 76], [176, 168, 154], bright);
    mix3(o, o, [150, 142, 128], bright * grooves * 0.35);
    mix3(o, o, [214, 214, 210], smoothstep(1.05, 1.35, Math.abs(lat)) * 0.45);
  });
  craters(ctx, 512, 256, 110, rng, 1, 10, 0.7);
  spots(ctx, 512, 256, 40, rng, 1, 3.5, [[0, 'rgba(240,236,228,0.8)'], [1, 'rgba(240,236,228,0)']]);
  return canvas;
}

export function genCallisto() {
  const P = new Perlin(231), rng = mulberry32(231);
  const { canvas, ctx } = sphereCanvas(512, 256, (x, y, z, lat, lon, o) => {
    const n = P.fbm(x * 3, y * 3, z * 3, 5);
    mix3(o, [62, 56, 48], [108, 98, 86], clamp01(0.5 + n * 1.2));
  });
  spots(ctx, 512, 256, 600, rng, 0.5, 2.8, [[0, 'rgba(226,218,200,0.85)'], [1, 'rgba(226,218,200,0)']]);
  ctx.save();
  ctx.strokeStyle = 'rgba(200,190,170,0.16)';
  for (let k = 1; k < 7; k++) { ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(170, 120, k * 9, k * 8, 0, 0, Math.PI * 2); ctx.stroke(); }
  ctx.restore();
  craters(ctx, 512, 256, 120, rng, 0.8, 8, 0.6);
  return canvas;
}

export function genTitan() {
  const P = new Perlin(241);
  return sphereCanvas(512, 256, (x, y, z, lat, lon, o) => {
    const n = P.fbm(x * 2, y * 2, z * 2, 4);
    mix3(o, [196, 134, 56], [226, 168, 84], clamp01(0.5 + Math.sin(lat * 4) * 0.2 + n * 0.5));
    mix3(o, o, [150, 98, 48], smoothstep(0.1, 0.35, n) * 0.35 * (1 - Math.abs(lat)));
    mix3(o, o, [236, 196, 128], smoothstep(1.1, 1.5, Math.abs(lat)) * 0.4);
  }).canvas;
}

/* ============================ Anillos ============================ */
export function genSaturnRing() {
  const W = 1024, c = document.createElement('canvas');
  c.width = W; c.height = 4;
  const ctx = c.getContext('2d'), img = ctx.createImageData(W, 4), d = img.data;
  const P = new Perlin(3);
  for (let i = 0; i < W; i++) {
    const r = 1.20 + (i / (W - 1)) * 1.10;
    let a, col;
    if (r < 1.52) { a = 0.16 + 0.24 * smoothstep(1.2, 1.52, r); col = [150, 136, 116]; }
    else if (r < 1.95) { a = 0.8 + 0.15 * smoothstep(1.52, 1.7, r); col = [224, 206, 170]; }
    else if (r < 2.03) { a = 0.06; col = [120, 110, 100]; }
    else if (r < 2.27) { a = 0.64; col = [208, 192, 162]; if (Math.abs(r - 2.215) < 0.006) a = 0.07; }
    else { a = 0.6 * (1 - smoothstep(2.27, 2.30, r)); col = [200, 186, 156]; }
    const fine = 0.76 + 0.24 * (P.noise(r * 90, 0.5, 0.5) * 0.5 + 0.5) + 0.1 * P.noise(r * 420, 1.5, 0.5);
    a *= fine * smoothstep(1.2, 1.225, r);
    const shade = 0.9 + 0.1 * P.noise(r * 160, 2.5, 0.5);
    for (let row = 0; row < 4; row++) {
      const q = (row * W + i) * 4;
      d[q] = col[0] * shade; d[q + 1] = col[1] * shade; d[q + 2] = col[2] * shade; d[q + 3] = clamp01(a) * 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

export function genUranusRing() {
  const W = 512, c = document.createElement('canvas');
  c.width = W; c.height = 4;
  const ctx = c.getContext('2d'), img = ctx.createImageData(W, 4), d = img.data;
  const rings = [[1.64, 0.004, 0.5], [1.66, 0.004, 0.45], [1.70, 0.004, 0.5], [1.73, 0.005, 0.55], [1.75, 0.005, 0.55], [1.86, 0.005, 0.5], [1.88, 0.005, 0.5], [1.94, 0.006, 0.55], [2.0, 0.012, 0.85]];
  for (let i = 0; i < W; i++) {
    const r = 1.6 + (i / (W - 1)) * 0.45;
    let a = 0.025;
    for (const [rr, w, amp] of rings) a += amp * Math.exp(-(((r - rr) / w) ** 2));
    for (let row = 0; row < 4; row++) {
      const q = (row * W + i) * 4;
      d[q] = 172; d[q + 1] = 190; d[q + 2] = 204; d[q + 3] = clamp01(a) * 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

/* ======================= Resplandor y cielo ====================== */
export function genGlow(stops) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  for (const [o, col] of stops) g.addColorStop(o, col);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  return c;
}

export function genSky(gN, gC) {
  const P = new Perlin(101), P2 = new Perlin(202);
  return sphereCanvas(1024, 512, (x, y, z, lat, lon, o) => {
    const b = x * gN.x + y * gN.y + z * gN.z;
    const core = Math.max(0, x * gC.x + y * gC.y + z * gC.z);
    const n = P.fbm(x * 3, y * 3, z * 3, 5) * 0.5 + 0.5;
    const band = Math.exp(-(b * b) / (0.02 + 0.05 * core * core));
    const dust = smoothstep(0.48, 0.68, P2.fbm(x * 7, y * 7, z * 7, 4) * 0.5 + 0.5) * Math.exp(-(b * b) / 0.004);
    const I = band * (0.25 + 0.75 * n) * (0.45 + 1.1 * core * core * core) * (1 - 0.8 * dust);
    const neb = smoothstep(0.58, 0.85, P2.fbm(x * 1.6 + 5, y * 1.6, z * 1.6, 4) * 0.5 + 0.5);
    const hue = P.noise(x * 1.2 + 9, y * 1.2, z * 1.2) * 0.5 + 0.5;
    o[0] = 3 + I * (66 + 40 * core) + neb * (26 * hue + 8);
    o[1] = 4 + I * (58 + 22 * core) + neb * (10 + 14 * (1 - hue));
    o[2] = 10 + I * (78 - 20 * core) + neb * (30 * (1 - hue) + 22 * hue);
  }).canvas;
}

/* ===================== Capas internas (anatomía) ================== */
const layerCache = new Map();
export function genLayerTexture(hexA, hexB, seed) {
  const key = `${hexA}|${hexB}|${seed}`;
  if (layerCache.has(key)) return layerCache.get(key);
  const P = new Perlin(seed), a = hexToRgb(hexA), b = hexToRgb(hexB);
  const canvas = sphereCanvas(256, 128, (x, y, z, lat, lon, o) => {
    const n = P.fbm(x * 3.2, y * 3.2, z * 3.2, 4);
    const f = P.noise(x * 14, y * 14, z * 14);
    mix3(o, a, b, clamp01(0.5 + n * 1.3 + f * 0.15));
  }).canvas;
  layerCache.set(key, canvas);
  return canvas;
}
