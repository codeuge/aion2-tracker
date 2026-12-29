// Motore pixel art: pennello senza sfumature, rumore ripetibile, luci a gradini.
window.PX = (() => {
  const hash = (x, y = 0, s = 0) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul((s | 0) + 11, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; h = Math.imul(h, 2246822519); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };
  const noise = (x, s = 0) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return hash(i, 0, s) * (1 - u) + hash(i + 1, 0, s) * u; };
  const fbm = (x, s = 0, o = 4) => { let a = .5, v = 0, n = 0; for (let i = 0; i < o; i++) { v += a * noise(x, s + i * 7); n += a; x *= 2.03; a *= .5; } return v / n; };
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
  const bay = (x, y) => B4[(y & 3) * 4 + (x & 3)];
  const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const hex = c => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const mixes = {};
  const mix = (a, b, t) => mixes[a + b + (t * 100 | 0)] ||= (() => { const p = rgb(a), q = rgb(b); return hex(p.map((v, i) => v + (q[i] - v) * t)); })();
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;

  class Paint {
    constructor(w, h) { this.w = w; this.h = h; this.c = document.createElement('canvas'); this.c.width = w; this.c.height = h; this.g = this.c.getContext('2d', { willReadFrequently: true }); this.g.imageSmoothingEnabled = false; }
    clear() { this.g.clearRect(0, 0, this.w, this.h); return this; }
    r(x, y, w, h, c) { if (w > 0 && h > 0) { this.g.fillStyle = c; this.g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); } return this; }
    p(x, y, c) { this.g.fillStyle = c; this.g.fillRect(Math.round(x), Math.round(y), 1, 1); return this; }
    line(x0, y0, x1, y1, c, t = 1) { x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy; this.g.fillStyle = c;
      for (;;) { this.g.fillRect(x0 - (t >> 1), y0 - (t >> 1), t, t); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } return this; }
    poly(pts, c) { let a = Infinity, b = -Infinity; for (const [, y] of pts) { a = Math.min(a, y); b = Math.max(b, y); } this.g.fillStyle = c;
      for (let y = Math.floor(a); y <= Math.ceil(b); y++) { const xs = [], yy = y + .5; for (let i = 0; i < pts.length; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length]; if ((y0 <= yy && y1 > yy) || (y1 <= yy && y0 > yy)) xs.push(x0 + (yy - y0) / (y1 - y0) * (x1 - x0)); } xs.sort((m, n) => m - n);
        for (let i = 0; i + 1 < xs.length; i += 2) { const u = Math.round(xs[i]), v = Math.round(xs[i + 1]); if (v > u) this.g.fillRect(u, y, v - u, 1); } } return this; }
    disc(cx, cy, r, c) { this.g.fillStyle = c; for (let y = -r; y <= r; y++) { const k = Math.floor(Math.sqrt(r * r - y * y + r * .6)); this.g.fillRect(cx - k, cy + y, k * 2 + 1, 1); } return this; }
    ring(cx, cy, r, c, a0 = 0, a1 = Math.PI * 2) { this.g.fillStyle = c; const n = Math.ceil(r * 7); for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; this.g.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), 1, 1); } return this; }
    map(rows, pal, x, y, flip) { rows.forEach((l, j) => { for (let i = 0; i < l.length; i++) { const c = pal[l[flip ? l.length - 1 - i : i]]; if (c) this.p(x + i, y + j, c); } }); return this; }
    img(o, x = 0, y = 0) { this.g.drawImage(o.c || o, Math.round(x), Math.round(y)); return this; }
  }

  // Moltiplica i colori per la luce: ambiente + lampade, a gradini con un filo di retino tra uno e l'altro.
  // lamp = { x, y, r, c:[r,g,b] intensità, sq: schiacciamento verticale }
  function shade(P, amb, lamps, steps = 7) {
    const { w, h } = P, im = P.g.getImageData(0, 0, w, h), d = im.data, n = w * h;
    const L = shade.L && shade.L.length >= n * 3 ? shade.L : (shade.L = new Float32Array(n * 3));
    if (typeof amb === 'function') for (let y = 0; y < h; y++) { const a = amb(y / h); for (let x = 0, i = y * w * 3; x < w; x++, i += 3) { L[i] = a[0]; L[i + 1] = a[1]; L[i + 2] = a[2]; } }
    else for (let i = 0; i < n * 3; i += 3) { L[i] = amb[0]; L[i + 1] = amb[1]; L[i + 2] = amb[2]; }
    for (const l of lamps) { const sq = l.sq || 1, ry = l.r / sq, x0 = Math.max(0, Math.floor(l.x - l.r)), x1 = Math.min(w - 1, Math.ceil(l.x + l.r)), y0 = Math.max(0, Math.floor(l.y - ry)), y1 = Math.min(h - 1, Math.ceil(l.y + ry));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const dx = x - l.x, dy = (y - l.y) * sq, f = 1 - Math.sqrt(dx * dx + dy * dy) / l.r; if (f <= 0) continue;
        const q = Math.floor(f * f * (1.6 - .6 * f) * steps + B4[(y & 3) * 4 + (x & 3)] * .55 + .2) / steps, i = (y * w + x) * 3; L[i] += l.c[0] * q; L[i + 1] += l.c[1] * q; L[i + 2] += l.c[2] * q; } }
    for (let i = 0, j = 0; i < n; i++, j += 4) { if (!d[j + 3]) continue; const k = i * 3; d[j] = d[j] * L[k]; d[j + 1] = d[j + 1] * L[k + 1]; d[j + 2] = d[j + 2] * L[k + 2]; }
    P.g.putImageData(im, 0, 0);
  }
  return { hash, noise, fbm, bay, rgb, hex, mix, clamp, Paint, shade };
})();
