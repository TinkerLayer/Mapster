'use strict';
// Seeded random numbers, Perlin noise and hashing helpers.
const Noise = (() => {
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const GX = [], GY = [];
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4 + Math.PI / 8;
    GX.push(Math.cos(a)); GY.push(Math.sin(a));
  }

  // Returns a 2D Perlin noise function with output roughly in [-1, 1].
  function perlin(seed) {
    const rnd = mulberry32((seed >>> 0) || 1);
    const p = new Uint8Array(256);
    for (let i = 0; i < 256; i++) p[i] = i;
    for (let i = 255; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      const t = p[i]; p[i] = p[j]; p[j] = t;
    }
    const P = new Uint8Array(512);
    for (let i = 0; i < 512; i++) P[i] = p[i & 255];
    return function (x, y) {
      const x0 = Math.floor(x), y0 = Math.floor(y);
      const xf = x - x0, yf = y - y0;
      const xi = x0 & 255, yi = y0 & 255;
      const aa = P[P[xi] + yi] & 7, ab = P[P[xi] + yi + 1] & 7;
      const ba = P[P[xi + 1] + yi] & 7, bb = P[P[xi + 1] + yi + 1] & 7;
      const u = xf * xf * xf * (xf * (xf * 6 - 15) + 10);
      const v = yf * yf * yf * (yf * (yf * 6 - 15) + 10);
      const n00 = GX[aa] * xf + GY[aa] * yf;
      const n10 = GX[ba] * (xf - 1) + GY[ba] * yf;
      const n01 = GX[ab] * xf + GY[ab] * (yf - 1);
      const n11 = GX[bb] * (xf - 1) + GY[bb] * (yf - 1);
      const a = n00 + u * (n10 - n00), b = n01 + u * (n11 - n01);
      return (a + v * (b - a)) * 1.414;
    };
  }

  function fbm(n, x, y, oct = 4) {
    let a = 1, f = 1, s = 0, t = 0;
    for (let i = 0; i < oct; i++) {
      s += a * n(x * f + i * 19.13, y * f + i * 7.31);
      t += a; a *= 0.5; f *= 2.03;
    }
    return s / t;
  }

  // Deterministic hash of integer coordinates -> [0, 1).
  function hash2(i, j, s) {
    let h = (Math.imul(i | 0, 374761393) + Math.imul(j | 0, 668265263) + Math.imul(s | 0, 982451653)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  }

  return { mulberry32, perlin, fbm, hash2 };
})();
