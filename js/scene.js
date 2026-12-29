// Scene animate in pixel art: ogni sezione è un luogo del castello. Di giorno col tema chiaro, di notte con lo scuro.
// Una scena ha back() e front() disegnati una volta sola, e live() ridisegnato 10 volte al secondo.
window.Scene = (function () {
  const root = document.documentElement;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16;
  const rnd = (a, b = 0) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
  const { paint } = Sprites;
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const layer = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  // Sfumatura a retino tra più colori
  function dither(g, x0, y0, w, h, colors) {
    for (let y = 0; y < h; y++) { const v = y / h * (colors.length - 1), i = Math.floor(v), f = v - i;
      R(g, x0, y0 + y, w, 1, colors[i]);
      for (let x = 0; x < w; x++) if (f > bay(x, y)) R(g, x0 + x, y0 + y, 1, 1, colors[i + 1]); }
  }
  // Alone di luce a retino, preparato una volta per misura e colore
  const stamps = {};
  function glow(g, x, y, r, color, a) {
    const s = stamps[r + color] ||= (() => { const c = layer(r * 2, r * 2), q = c.getContext('2d');
      for (let j = 0; j < r * 2; j++) for (let i = 0; i < r * 2; i++) if (1 - Math.hypot(i - r, j - r) / r > bay(i, j)) R(q, i, j, 1, 1, color);
      return c; })();
    g.globalAlpha = a; g.drawImage(s, Math.round(x - r), Math.round(y - r)); g.globalAlpha = 1;
  }
  const FLAME = ['#fff2b8', '#ffd05e', '#f28c32', '#c7432b'];
  function flame(g, x, y, s, t) {
    for (let j = 0; j < s * 2; j++) {
      const k = 1 - j / (s * 2), w = Math.max(1, Math.round(s * Math.sin(Math.PI * Math.min(1, k * .8 + .12)))), off = Math.round((rnd(t, j) - .5) * (1 - k) * 2.4);
      R(g, x - Math.floor(w / 2) + off, y - j, w, 1, FLAME[k > .55 ? 2 : 3]);
      if (w > 2) R(g, x - Math.floor(w / 2) + off + 1, y - j, w - 2, 1, FLAME[k > .5 ? 0 : 1]);
    }
  }
  const torch = (g, x, y) => { R(g, x - 1, y, 3, 6, '#3a2a22'); R(g, x, y, 1, 6, '#7a4f2e'); R(g, x - 2, y - 1, 5, 2, '#48505c'); };
  const torchLive = (g, x, y, t, n) => { glow(g, x, y - 4, n ? 20 : 14, '#ffb14a', (n ? .26 : .16) + rnd(t, x) * .06); flame(g, x, y - 2, 4, t + x); };

  /* ---------- fuori dalle mura ---------- */
  const OUT = {
    n: { sky: ['#0c1022', '#141a36', '#20264a', '#383660', '#5f4870', '#94606c'], far: ['#2b2f52', '#3a3f68'], mid: ['#1d2340', '#272e50'], hill: ['#1a2a33', '#22363a'], pine: ['#122028', '#1d3436'],
      grass: ['#1f3430', '#2a4638', '#3a5a40'], dirt: ['#33293a', '#463747'], st: ['#5a6076', '#747c93', '#3d4257', '#2b2f42'], roof: ['#5d2b3f', '#7c3a48', '#3f1e30'], cloud: ['#2a3156', '#3a4069'], win: '#ffc861' },
    d: { sky: ['#4f86b4', '#6fa3c6', '#93bfd3', '#bcd8d8', '#e3e6cf', '#f6e7bd'], far: ['#8fabbd', '#aac2cc'], mid: ['#6d929c', '#82a6a8'], hill: ['#5c8a5a', '#74a066'], pine: ['#33593f', '#4b7a4c'],
      grass: ['#4f7f45', '#6d9f52', '#92bd63'], dirt: ['#a07c55', '#bf9a6c'], st: ['#a6a69c', '#c9c8ba', '#7f8079', '#5f615e'], roof: ['#a8453d', '#c8614e', '#7c2f33'], cloud: ['#dfeaea', '#ffffff'], win: '#38415a' } };

  function ridge(g, W, H, base, amp, seed, col, snow) {
    let prev = 0;
    for (let x = 0; x < W; x++) {
      const h = Math.round(base - amp * (.5 + .28 * Math.sin(x / 31 + seed) + .16 * Math.sin(x / 13 + seed * 2.3) + .06 * Math.sin(x / 4.7 + seed)));
      R(g, x, h, 1, H - h, col[0]);
      const lit = h < prev;
      for (let y = h; y < h + 26; y++) if ((lit ? .75 : .15) * (1 - (y - h) / 26) > bay(x, y)) R(g, x, y, 1, 1, col[1]);
      if (snow) for (let y = h; y < h + (base - amp * .55 - h) * .5; y++) R(g, x, y, 1, 1, lit ? snow[0] : snow[1]);
      prev = h;
    }
  }
  function pine(g, x, y, s, c) {
    R(g, x, y - 2, 1, 3, '#3a2a22');
    for (let j = 0; j < s; j++) { const w = 1 + Math.floor((j % 5) * .8 + j / s * s * .28); R(g, x - w, y - 2 - s + j, w * 2 + 1, 1, c[0]); R(g, x - w, y - 2 - s + j, w, 1, c[1]); }
  }
  function wall(g, x, y, w, h, c, seed) {
    R(g, x, y, w, h, c[0]); R(g, x, y, Math.max(1, w >> 3), h, c[1]); R(g, x + w - Math.max(1, w >> 2), y, Math.max(1, w >> 2), h, c[2]);
    for (let j = 2; j < h - 1; j += 3) for (let i = (j % 2) * 2; i < w - 3; i += 5) { const v = rnd(seed + i, j); if (v > .62) R(g, x + i, y + j, 3, 1, v > .82 ? c[1] : c[2]); }
  }
  function merlons(g, x, y, w, c) { R(g, x - 1, y, w + 2, 2, c[1]); R(g, x - 1, y + 2, w + 2, 1, c[3]); for (let i = -1; i < w; i += 4) { R(g, x + i, y - 3, 2, 3, c[0]); R(g, x + i, y - 3, 1, 3, c[1]); } }
  function cone(g, x, y, w, h, c) { for (let j = 0; j < h; j++) { const k = Math.round((w / 2 + 2) * (j + 1) / h), m = x + w / 2; R(g, m - k, y - h + j, k * 2, 1, c[0]); R(g, m - k, y - h + j, Math.max(1, Math.round(k * .6)), 1, c[1]); R(g, m + k - Math.ceil(k * .4), y - h + j, Math.ceil(k * .4), 1, c[2]); } }

  const plan = W => { const cx = Math.round(W < 300 ? W * .62 : W * .7); return { cx, fire: Math.round(W < 300 ? W * .2 : W * .37), isle: Math.round(W < 300 ? W * .2 : W * .3) }; };
  const home = {
    h: 148,
    back(g, W, H, n) {
      const c = OUT[n ? 'n' : 'd'], mx = Math.round(W * .52);
      dither(g, 0, 0, W, 92, c.sky);
      const r = n ? 9 : 8, body = n ? ['#f3ecd2', '#d5cba9'] : ['#fff6cf', '#ffe9a0'];
      glow(g, mx, 24, 26, body[1], .35);
      for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y < r * r) R(g, mx + x, 24 + y, 1, 1, body[(x + y > r * .7 || n && rnd(x >> 1, y >> 1) > .84) ? 1 : 0]);
    },
    front(g, W, H, n) {
      const c = OUT[n ? 'n' : 'd'], gy = H - 30, { cx, fire } = plan(W);
      ridge(g, W, H, 88, 44, 1.4, c.far, n ? ['#8f94b8', '#646a94'] : ['#ffffff', '#d3e0e4']);
      ridge(g, W, H, 98, 26, 4.2, c.mid);
      ridge(g, W, H, 108, 16, 7.7, c.hill);
      for (let i = 0; i < W / 7; i++) { const x = i * 7 + rnd(i) * 5, d = Math.abs(x - cx); if (d > 62) pine(g, Math.round(x), Math.round(103 + rnd(i, 3) * 6), 9 + Math.round(rnd(i, 7) * 9), c.pine); }
      // colle e castello
      for (let x = -84; x <= 84; x++) { const h = Math.round(20 * Math.cos(x / 84 * Math.PI / 2)); R(g, cx + x, gy - h, 1, h + 4, c.hill[0]); for (let y = 0; y < 7; y++) if (.7 - y / 8 > bay(x + 99, y)) R(g, cx + x, gy - h + y, 1, 1, c.hill[1]); }
      const s = c.st, by = gy - 12;
      const win = (x, y) => { R(g, x - 1, y - 1, 4, 6, s[3]); R(g, x, y, 2, 4, c.win); };
      wall(g, cx - 13, by - 66, 26, 60, s, 1); merlons(g, cx - 13, by - 66, 26, s);
      wall(g, cx - 6, by - 80, 12, 14, s, 5); cone(g, cx - 6, by - 80, 12, 16, c.roof);
      win(cx - 8, by - 56); win(cx + 5, by - 56); win(cx - 1, by - 76); win(cx - 1, by - 44);
      [[-33, 48, 13, 14], [20, 48, 13, 14]].forEach(([x, h, w, r], i) => { wall(g, cx + x, by - h, w, h, s, 9 + i); R(g, cx + x - 1, by - h, w + 2, 2, s[1]); cone(g, cx + x, by - h, w, r, c.roof); win(cx + x + 5, by - h + 9); });
      wall(g, cx - 54, by - 24, 108, 26, s, 20); merlons(g, cx - 54, by - 24, 108, s);
      [[-62, 0], [48, 1]].forEach(([x, i]) => { wall(g, cx + x, by - 38, 14, 42, s, 30 + i); merlons(g, cx + x, by - 38, 14, s); win(cx + x + 6, by - 30); });
      wall(g, cx - 12, by - 31, 24, 34, s, 40); merlons(g, cx - 12, by - 31, 24, s);
      for (let y = 0; y < 18; y++) { const k = y < 6 ? Math.round(Math.sqrt(36 - (6 - y) ** 2)) : 6; R(g, cx - k, by - 15 + y, k * 2, 1, '#17131c'); }
      for (let i = -4; i <= 4; i += 3) R(g, cx + i, by - 12, 1, 9, '#48505c'); R(g, cx - 5, by - 8, 10, 1, '#48505c');
      torch(g, cx - 10, by - 10); torch(g, cx + 9, by - 10);
      // prato e strada
      for (let x = 0; x < W; x++) { const y0 = gy + Math.round(Math.sin(x / 17) * 1.4); R(g, x, y0, 1, H - y0, c.grass[0]);
        for (let y = y0; y < H; y++) if (.95 - (y - y0) / 13 > bay(x, y)) R(g, x, y, 1, 1, c.grass[1]);
        if (rnd(x, 2) > .55) R(g, x, y0 - 1, 1, 2, c.grass[2]); if (rnd(x, 5) > .8) R(g, x, y0 + 5 + Math.floor(rnd(x, 6) * 12), 1, 2, c.grass[2]); }
      for (let y = by + 3; y < H; y++) { const k = (y - by) / (H - by), m = cx - k * k * 34, w = 5 + k * 17; for (let x = Math.round(m - w); x < m + w; x++) if (Math.abs(x - m) < w - 2 || bay(x, y) > .5) R(g, x, y, 1, 1, c.dirt[rnd(x >> 1, y) > .72 ? 1 : 0]); }
      for (let x = 4; x < fire - 34; x += 9) { R(g, x, gy + 1, 2, 8, '#553522'); R(g, x, gy + 1, 1, 8, '#7a4f2e'); R(g, x, gy + 3, 9, 1, '#7a4f2e'); R(g, x, gy + 6, 9, 1, '#553522'); }
      pine(g, fire - 26, gy + 7, 42, c.pine); pine(g, fire - 38, gy + 5, 30, c.pine);
      if (W > 300) { pine(g, W - 12, gy + 9, 40, c.pine); pine(g, W - 25, gy + 6, 28, c.pine); }
      R(g, fire - 5, gy + 11, 11, 2, '#48505c'); R(g, fire - 4, gy + 10, 9, 2, '#553522'); R(g, fire - 3, gy + 10, 3, 1, '#a8733f');
    },
    live(g, W, H, t, n, S) {
      const c = OUT[n ? 'n' : 'd'], { isle } = plan(W);
      if (n) for (let i = 0; i < W / 5; i++) { const b = rnd(i, 9); if (Math.sin(t / (5 + b * 9) + i) > -.55) R(g, rnd(i) * W, rnd(i, 4) * 58, 1, 1, b > .7 ? '#ffffff' : '#9aa3d0'); }
      if (n && t % 130 < 7) { const k = t % 130; for (let i = 0; i < 7; i++) R(g, W * .15 + k * 9 - i * 2, 8 + k * 4 - i, 2, 1, i < 2 ? '#fff' : '#9aa3d0'); }
      for (let i = 0; i < Math.ceil(W / 80) + 1; i++) { const w = 26 + rnd(i, 1) * 26, x = ((i * 90 + rnd(i) * 50 + t * (.12 + rnd(i, 8) * .1)) % (W + 90)) - 70, y = 10 + rnd(i, 2) * 34;
        for (let j = 0; j < 4; j++) { const k = w * (.45 + rnd(i, j + 20) * .4); R(g, x + rnd(i, j) * (w - k), y + j * 2, Math.round(k), 3, c.cloud[j < 2 ? 1 : 0]); } R(g, x - 3, y + 8, Math.round(w + 4), 2, c.cloud[0]); }
      // isola sospesa, come nei cieli di Atreia
      const iy = 40 + Math.round(Math.sin(t / 14) * 1.6), s = c.st;
      for (let j = 0; j < 17; j++) { const k = Math.round(21 * (1 - (j / 17) ** 1.5) + rnd(j) * 2); R(g, isle - k, iy + j, k * 2, 1, s[2]); R(g, isle - k, iy + j, Math.round(k * .7), 1, s[0]); }
      R(g, isle - 22, iy - 2, 44, 3, c.grass[1]); R(g, isle - 22, iy - 2, 44, 1, c.grass[2]);
      R(g, isle - 11, iy - 4, 22, 2, s[1]); for (let i = -9; i <= 7; i += 4) { R(g, isle + i, iy - 14, 2, 10, s[1]); R(g, isle + i + 1, iy - 14, 1, 10, s[2]); }
      R(g, isle - 11, iy - 16, 22, 2, s[1]); for (let j = 0; j < 5; j++) R(g, isle - 9 + j * 2, iy - 17 - j, 18 - j * 4, 1, s[j ? 0 : 1]);
      pine(g, isle + 16, iy - 1, 8, c.pine);
      for (let j = 0; j < 26; j++) if ((j + t) % 4) R(g, isle - 17 + (rnd(j - t) > .8 ? 1 : 0), iy + j, j < 18 ? 2 : 1, 1, n ? '#7f9bd0' : '#e4f4f6');
      g.drawImage(S.front, 0, 0);
      const { cx, fire } = plan(W), gy = H - 30, by = gy - 12;
      [[0, by - 97, '#f0b94f'], [-27, by - 63, '#bb4b4a'], [26, by - 63, '#bb4b4a']].forEach(([x, y, col], q) => { R(g, cx + x, y, 1, 9, '#17131c'); for (let i = 0; i < 9; i++) R(g, cx + x + 1 + i, y + Math.round(Math.sin(t / 2.2 + i * .8 + q) * i / 8), 1, i > 6 ? 3 : 5, i % 4 ? col : '#7a2430'); });
      torchLive(g, cx - 10, by - 10, t, n); torchLive(g, cx + 9, by - 10, t, n);
      if (n) [[-8, -56], [5, -56], [-1, -76], [-22, -39], [31, -39]].forEach(([x, y], i) => glow(g, cx + x + (i > 2 ? -5 : 1), by + y + 2, 8, '#ffb14a', .3 + rnd(t >> 2, i) * .1));
      const k = (t / 5) % 84, px = Math.round(cx - 42 + (k < 42 ? k * 2 : (84 - k) * 2)); // sentinella sulle mura
      if (Math.abs(px - cx) > 13) { R(g, px, by - 29, 2, 2, '#a9b4bf'); R(g, px, by - 27, 2, 2, '#b23a3a'); R(g, px + (k < 42 ? 2 : -1), by - 33, 1, 7, '#d8dde2'); }
      for (let i = 0; i < 5; i++) { const x = ((t * (.7 + i * .05) + i * 23) % (W + 60)) - 30, y = 34 + i * 5 + Math.sin(t / 9 + i) * 4, up = (t + i * 2) % 6 < 3; R(g, x, y, 1, 1, c.st[3]); R(g, x - 2, y + (up ? -1 : 1), 2, 1, c.st[3]); R(g, x + 1, y + (up ? -1 : 1), 2, 1, c.st[3]); }
      const fy = gy + 9; glow(g, fire, fy - 3, n ? 34 : 18, '#ff9d3c', (n ? .32 : .18) + rnd(t) * .06); flame(g, fire, fy, 7, t);
      for (let i = 0; i < 6; i++) { const a = (t + i * 7) % 26; R(g, fire + Math.sin(a / 3 + i) * 4, fy - 9 - a * 1.2, 1, 1, a < 12 ? '#ffd05e' : '#c7432b'); }
      paint(g, 'assassin', fire + 13, gy - 5 + (t % 16 < 8 ? 0 : 1), true);
      if (n) for (let i = 0; i < W / 26; i++) { const x = rnd(i, 31) * W + Math.sin(t / 11 + i) * 8, y = gy - 8 + rnd(i, 32) * 26 + Math.cos(t / 8 + i * 2) * 4; if (Math.sin(t / 4 + i * 3) > .1) R(g, x, y, 1, 1, '#d9f07a'); }
    }
  };

  /* ---------- interni ---------- */
  const IN = { n: { w: ['#2b2d40', '#34374d', '#242636', '#1b1c2a'], f: ['#3a2a2c', '#4a3634', '#2a1f24'], sky: ['#141a36', '#383660'] }, d: { w: ['#8c8578', '#9d9585', '#7c7569', '#655f56'], f: ['#8a6242', '#a27852', '#6b4a33'], sky: ['#7fb2d0', '#d6e6dc'] } };
  function room(g, W, H, n) {
    const c = IN[n ? 'n' : 'd'], fy = H - 22;
    R(g, 0, 0, W, H, c.w[3]);
    for (let j = 0; j * 6 < fy; j++) for (let i = -1; i * 13 < W; i++) { const v = rnd(i + 3, j), x = i * 13 + (j % 2) * 6; R(g, x, j * 6, 12, 5, c.w[v > .8 ? 1 : v < .18 ? 2 : 0]); if (v > .5) R(g, x, j * 6, 12, 1, c.w[1]); }
    for (let y = 0; y < 16; y++) for (let x = 0; x < W; x++) if (.7 - y / 16 > bay(x, y)) R(g, x, y, 1, 1, c.w[3]);
    R(g, 0, 0, W, 4, '#3a2a22'); R(g, 0, 3, W, 1, '#17131c'); for (let x = 18; x < W; x += 58) { R(g, x, 0, 6, 8, '#553522'); R(g, x, 0, 1, 8, '#7a4f2e'); R(g, x, 7, 6, 1, '#17131c'); }
    R(g, 0, fy, W, 22, c.f[0]); R(g, 0, fy, W, 1, '#17131c'); R(g, 0, fy + 1, W, 1, c.f[1]);
    for (let j = 0; j < 5; j++) { R(g, 0, fy + 4 + j * 4, W, 1, c.f[2]); for (let i = 0; i * 31 < W; i++) R(g, i * 31 + j * 13 + 4, fy + 1 + j * 4, 1, 4, c.f[2]); }
  }
  function windowAt(g, x, y, n) {
    const c = IN[n ? 'n' : 'd'];
    for (let j = -2; j < 28; j++) { const k = j < 7 ? Math.round(Math.sqrt(Math.max(0, 81 - (7 - j) ** 2))) : 9; R(g, x - k, y + j, k * 2, 1, c.w[1]); }
    for (let j = 0; j < 25; j++) { const k = j < 6 ? Math.round(Math.sqrt(Math.max(0, 49 - (7 - j) ** 2))) : 7; for (let i = -k; i < k; i++) R(g, x + i, y + j, 1, 1, c.sky[j / 25 > bay(x + i, j) ? 1 : 0]); if (n && j % 7 === 3) R(g, x - 4 + j % 9, y + j, 1, 1, '#fff'); }
    R(g, x - 1, y, 1, 25, '#17131c'); R(g, x - 7, y + 9, 14, 1, '#17131c'); R(g, x - 7, y + 17, 14, 1, '#17131c'); R(g, x - 11, y + 26, 22, 3, c.w[1]); R(g, x - 11, y + 28, 22, 1, c.w[3]);
  }
  const beam = (g, x, y, H) => { g.globalAlpha = .13; for (let j = 0; j < H - y; j++) R(g, x - 7 + j * .6, y + j, 15, 1, '#fff3c4'); g.globalAlpha = 1; };
  function banner(g, x, y, a, b) { R(g, x - 8, y, 17, 1, '#17131c'); R(g, x - 7, y + 1, 15, 25, a); R(g, x - 7, y + 1, 2, 25, b); R(g, x + 6, y + 1, 2, 25, b); for (let j = 0; j < 7; j++) R(g, x - 7 + j, y + 26 + j, 15 - j * 2, 1, a); R(g, x, y + 7, 1, 13, '#f0b94f'); R(g, x - 3, y + 10, 7, 1, '#f0b94f'); R(g, x - 1, y + 6, 3, 1, '#f0b94f'); }
  function shelf(g, x, fy, w) {
    const h = 44; R(g, x - 1, fy - h - 1, w + 2, h + 1, '#17131c'); R(g, x, fy - h, w, h, '#553522'); R(g, x, fy - h, 1, h, '#8a5a36');
    for (let r = 0; r < 4; r++) { const y = fy - h + 2 + r * 11; R(g, x + 2, y, w - 4, 8, '#2a1a18'); R(g, x + 1, y + 8, w - 2, 1, '#a8733f');
      for (let i = x + 2; i < x + w - 4;) { const v = rnd(i, r), bw = 2 + Math.floor(v * 2), bh = 5 + Math.floor(rnd(i, r + 9) * 3); if (v > .12) { const c = [['#8c2f3a', '#bb4b4a'], ['#3b4766', '#5a6c95'], ['#4f7a3f', '#7da854'], ['#4d3a7a', '#7558ad'], ['#b97a2c', '#f0b94f']][Math.floor(rnd(i, r + 4) * 5)]; R(g, i, y + 8 - bh, bw, bh, c[0]); R(g, i, y + 8 - bh, 1, bh, c[1]); R(g, i, y + 10 - bh, bw, 1, '#f0b94f'); } i += bw + (v > .85 ? 2 : 0); } }
  }
  // Riempie i lati della stanza con elementi alternati, a partire dal centro
  function sides(W, from, step, draw) { const cx = W >> 1; for (let i = 0, d = from; d < cx + step; i++, d += step) { draw(cx - d, i, -1); draw(cx + d, i, 1); } }

  const arcana = {
    h: 86,
    back(g, W, H, n) {
      const fy = H - 22, cx = W >> 1; room(g, W, H, n);
      windowAt(g, cx, 11, n); if (!n) beam(g, cx, 14, H);
      sides(W, 72, 62, (x, i) => i % 2 ? (windowAt(g, x, 13, n), n || beam(g, x, 16, H)) : shelf(g, x - 21, fy, 42));
      sides(W, 41, 62, x => torch(g, x, 30));
      R(g, cx - 26, fy + 7, 52, 4, '#7a2430'); R(g, cx - 26, fy + 7, 52, 1, '#bb4b4a'); // tappeto
      R(g, cx - 16, fy - 9, 32, 3, '#17131c'); R(g, cx - 15, fy - 9, 30, 2, '#a8733f'); R(g, cx - 13, fy - 6, 3, 13, '#553522'); R(g, cx + 10, fy - 6, 3, 13, '#553522');
      R(g, cx - 13, fy - 11, 6, 2, '#e8dcb8'); R(g, cx - 12, fy - 12, 4, 1, '#b97a2c'); R(g, cx + 9, fy - 14, 2, 5, '#e8edf0');
    },
    live(g, W, H, t, n) {
      const cx = W >> 1, fy = H - 22;
      sides(W, 41, 62, x => torchLive(g, x, 30, t, n));
      paint(g, 'mage', cx - 34, fy - 8 + (t % 18 < 9 ? 0 : 1)); paint(g, 'cat', cx + 24, fy + 3, true); R(g, cx + 32 + (t % 14 < 7 ? 1 : 0), fy + 1, 1, 4, '#48505c');
      flame(g, cx + 10, fy - 15, 2, t); glow(g, cx + 10, fy - 16, 10, '#ffb14a', .25);
      glow(g, cx, fy - 14, 16, '#a98bf0', .3 + Math.sin(t / 6) * .1); for (let y = -4; y <= 4; y++) { const k = Math.round(Math.sqrt(18 - y * y)) || 0; R(g, cx - k, fy - 14 + y, k * 2, 1, y < 0 ? '#a98bf0' : '#7558ad'); }
      R(g, cx - 2 + Math.round(Math.sin(t / 5) * 2), fy - 15, 2, 1, '#fff'); R(g, cx - 2, fy - 17, 1, 1, '#fff');
      ['#bb4b4a', '#bb4b4a', '#bb4b4a', '#5a9c8c', '#5a9c8c', '#bb4b4a'].forEach((c, i) => { const a = i / 6 * Math.PI * 2 + t / 55, x = Math.round(cx - 3 + Math.cos(a) * 33), y = Math.round(23 + Math.sin(a) * 9 + Math.sin(t / 5 + i * 2)); // le sei carte
        glow(g, x + 3, y + 5, 9, '#f0b94f', .22); R(g, x - 1, y - 1, 9, 12, '#17131c'); R(g, x, y, 7, 10, '#f0b94f'); R(g, x + 1, y + 1, 5, 8, c); R(g, x + 3, y + 3, 1, 4, '#fff2b8'); R(g, x + 2, y + 4, 3, 2, '#fff2b8'); });
      for (let i = 0; i < W / 14; i++) { const a = (t * .4 + i * 13) % 60; R(g, rnd(i) * W + Math.sin(t / 10 + i) * 3, H - 14 - a, 1, 1, n ? '#a98bf0' : '#fff3c4'); }
    }
  };
  function armour(g, x, fy) { R(g, x - 6, fy - 1, 13, 2, '#553522'); R(g, x, fy - 8, 1, 8, '#7a4f2e'); g.save(); paint(g, 'knight', x - 5, fy - 19); g.restore(); }
  function rack(g, x, fy) {
    R(g, x - 17, fy - 9, 35, 2, '#8a5a36'); R(g, x - 17, fy - 7, 35, 1, '#17131c'); R(g, x - 17, fy - 26, 35, 2, '#8a5a36'); R(g, x - 17, fy - 24, 35, 1, '#17131c'); R(g, x - 18, fy - 30, 2, 30, '#553522'); R(g, x + 17, fy - 30, 2, 30, '#553522');
    for (let i = -13; i <= 11; i += 6) { R(g, x + i, fy - 36, 2, 25, '#a9b4bf'); R(g, x + i, fy - 36, 1, 25, '#e8edf0'); R(g, x + i, fy - 37, 1, 1, '#e8edf0'); R(g, x + i - 2, fy - 12, 6, 2, '#f0b94f'); R(g, x + i, fy - 10, 2, 5, '#7a4f2e'); R(g, x + i, fy - 5, 2, 2, '#b97a2c'); }
  }
  function shield(g, x, y, a, b) { for (let j = 0; j < 15; j++) { const k = j < 8 ? 6 : Math.round(6 * Math.sqrt(1 - ((j - 8) / 7.5) ** 2)); R(g, x - k - 1, y + j, k * 2 + 3, 1, '#17131c'); R(g, x - k, y + j, k + 1, 1, a); R(g, x + 1, y + j, k, 1, b); } R(g, x, y + 1, 1, 12, '#f0b94f'); R(g, x - 5, y + 5, 11, 1, '#f0b94f'); R(g, x - 7, y - 1, 15, 1, '#17131c'); }
  const gear = {
    h: 86,
    back(g, W, H, n) {
      const fy = H - 22, cx = W >> 1; room(g, W, H, n);
      rack(g, cx, fy + 1); sides(W, 31, 122, x => torch(g, x, 28));
      sides(W, 53, 122, (x, i, s) => { banner(g, x, 9, i % 2 ? '#3b4766' : '#8c2f3a', i % 2 ? '#5a6c95' : '#bb4b4a'); armour(g, x, fy + 2); });
      sides(W, 78, 122, x => { shield(g, x, 14, '#8c2f3a', '#bb4b4a'); shield(g, x, 35, '#3b4766', '#5a6c95'); });
      sides(W, 104, 122, x => { windowAt(g, x, 12, n); n || beam(g, x, 15, H); R(g, x - 9, fy - 6, 19, 11, '#17131c'); R(g, x - 8, fy - 5, 17, 4, '#a8733f'); R(g, x - 8, fy, 17, 4, '#8a5a36'); R(g, x - 5, fy - 5, 2, 9, '#6d7885'); R(g, x + 4, fy - 5, 2, 9, '#6d7885'); R(g, x - 1, fy - 1, 3, 3, '#f0b94f'); });
    },
    live(g, W, H, t, n) {
      const fy = H - 22, cx = W >> 1; sides(W, 31, 122, x => torchLive(g, x, 28, t, n));
      const L = Math.min(W - 14, 330), k = (t * .7) % (L * 2), right = k < L, x = Math.round((W - L) / 2 + (right ? k : L * 2 - k)) - 5, bob = t % 6 < 3;
      paint(g, 'knight', x, fy - 6 + (bob ? 0 : -1), !right); paint(g, bob ? 'legsA' : 'legsB', x, fy + 6 + (bob ? 0 : -1), !right);
      const j = (t >> 2) % 14; if (j < 5) { const y = fy - 34 + j * 4; R(g, cx - 13 + (t >> 4) % 5 * 6, y, 1, 3, '#fff'); }
      const m = ['w', 'r'][0]; if (m && t % 40 < 6) R(g, cx - 53 - 2, fy - 14, 1, 2, '#fff');
    }
  };
  const upgrade = {
    h: 86,
    back(g, W, H, n) {
      const fy = H - 22, cx = W >> 1, c = IN[n ? 'n' : 'd'].w; room(g, W, H, n);
      sides(W, 122, 92, (x, i) => i % 2 ? banner(g, x, 9, '#8c2f3a', '#bb4b4a') : (windowAt(g, x, 12, n), n || beam(g, x, 15, H)));
      sides(W, 86, 92, x => torch(g, x, 30));
      const x = cx - 44; // fornace
      R(g, x - 19, fy - 37, 39, 40, '#17131c'); wall(g, x - 18, fy - 36, 37, 39, ['#7a4a40', '#95604e', '#5a343a', '#17131c'], 3); wall(g, x - 11, 0, 23, fy - 36, ['#7a4a40', '#95604e', '#5a343a', '#17131c'], 4); R(g, x - 20, fy - 38, 41, 3, '#a9a08e'); R(g, x - 20, fy - 36, 41, 1, '#17131c');
      for (let j = 0; j < 24; j++) { const k = j < 9 ? Math.round(Math.sqrt(100 - (10 - j) ** 2)) : 10; R(g, x - k, fy - 24 + j, k * 2, 1, '#2a1214'); } R(g, x - 10, fy - 3, 20, 3, '#48505c');
      R(g, cx + 12, fy + 2, 10, 6, '#553522'); R(g, cx + 12, fy + 2, 1, 6, '#8a5a36'); paint(g, 'anvil', cx + 9, fy - 12); // incudine
      R(g, cx + 48, fy - 8, 15, 15, '#17131c'); R(g, cx + 49, fy - 7, 13, 13, '#8a5a36'); R(g, cx + 49, fy - 7, 3, 13, '#a8733f'); R(g, cx + 49, fy - 4, 13, 1, '#6d7885'); R(g, cx + 49, fy + 2, 13, 1, '#6d7885'); R(g, cx + 50, fy - 7, 11, 2, '#5a8ca8');
      R(g, cx + 32, 17, 36, 2, '#8a5a36'); R(g, cx + 32, 19, 36, 1, '#17131c'); // attrezzi
      [36, 44, 52, 60].forEach((o, i) => { R(g, cx + o, 19, 1, 12, '#7a4f2e'); if (i % 2) { R(g, cx + o - 1, 31, 1, 6, '#a9b4bf'); R(g, cx + o + 1, 31, 1, 6, '#6d7885'); } else { R(g, cx + o - 3, 30, 7, 4, '#6d7885'); R(g, cx + o - 3, 30, 7, 1, '#e8edf0'); } });
      for (let i = 0; i < 6; i++) { const a = cx - 76 + (i % 3) * 5 + (i > 2 ? 2 : 0), y = fy + 2 - (i > 2 ? 4 : 0); if (i < 5) { R(g, a, y, 5, 4, '#553522'); R(g, a + 1, y + 1, 3, 2, '#a8733f'); } }
    },
    live(g, W, H, t, n) {
      const fy = H - 22, cx = W >> 1, x = cx - 44; sides(W, 86, 92, q => torchLive(g, q, 30, t, n));
      glow(g, x, fy - 8, 40, '#ff8a34', (n ? .4 : .26) + rnd(t) * .08); for (let i = -6; i <= 6; i += 4) flame(g, x + i, fy - 3, 5 + Math.round(rnd(t + i) * 2), t + i);
      for (let i = 0; i < 5; i++) { const a = (t + i * 6) % 30; R(g, x + Math.sin(a / 3 + i * 2) * 7, fy - 10 - a * .5, 1, 1, '#ffd05e'); }
      const p = t % 14, hit = p >= 8 && p < 11, sx = cx - 7, sy = fy - 10; paint(g, 'smith', sx, sy);
      R(g, cx + 13, fy - 10, 9, 1, hit ? '#fff2b8' : '#f28c32');
      if (hit) { R(g, sx + 11, sy + 7, 6, 2, '#e3b08a'); R(g, sx + 11, sy + 9, 6, 1, '#17131c'); R(g, sx + 17, sy + 1, 2, 7, '#7a4f2e'); R(g, sx + 18, sy - 3, 6, 5, '#17131c'); R(g, sx + 17, sy - 2, 6, 3, '#a9b4bf'); }
      else { const u = p < 4 ? 1 : 0; R(g, sx + 10, sy + 1 + u, 2, 7, '#e3b08a'); R(g, sx + 12, sy + 1 + u, 1, 7, '#17131c'); R(g, sx + 11, sy - 6 + u, 2, 8, '#7a4f2e'); R(g, sx + 7, sy - 10 + u, 9, 6, '#17131c'); R(g, sx + 8, sy - 9 + u, 7, 4, '#a9b4bf'); R(g, sx + 8, sy - 9 + u, 7, 1, '#e8edf0'); }
      if (p >= 8) { const a = p - 7; glow(g, cx + 18, fy - 11, 14, '#ffd05e', .4 / a); for (let i = 0; i < 10; i++) R(g, cx + 18 + Math.cos(i * .7 + 3.1) * a * (1.5 + rnd(i) * 2.4), fy - 11 - Math.abs(Math.sin(i * .7)) * a * 2.6 + a * a * .35, 1, 1, FLAME[Math.min(3, a >> 1)]); }
    }
  };
  // Striscia in fondo alla pagina: un cavaliere di ronda
  const road = {
    h: 34,
    back(g, W, H, n) {
      const c = OUT[n ? 'n' : 'd'], gy = H - 10;
      for (let i = 0; i < W / 9; i++) pine(g, Math.round(i * 9 + rnd(i, 40) * 6), gy + 2, 8 + Math.round(rnd(i, 41) * 14), c.pine);
      for (let x = 0; x < W; x++) { R(g, x, gy, 1, 10, c.grass[0]); if (rnd(x, 3) > .5) R(g, x, gy - 1, 1, 2, c.grass[1]); if (bay(x, 1) < .6) R(g, x, gy + 1, 1, 1, c.grass[1]); }
      R(g, 0, gy + 4, W, 4, c.dirt[0]); for (let x = 0; x < W; x++) if (rnd(x, 8) > .7) R(g, x, gy + 4 + Math.floor(rnd(x, 9) * 4), 2, 1, c.dirt[1]);
    },
    live(g, W, H, t, n) {
      const gy = H - 10, x = Math.round((t * .8 + W * .3) % (W + 40)) - 20, bob = t % 6 < 3;
      paint(g, 'knight', x, gy - 9 + (bob ? 0 : -1)); paint(g, bob ? 'legsA' : 'legsB', x, gy + 3 + (bob ? 0 : -1));
      R(g, x + 11, gy - 13, 1, 18, '#7a4f2e'); R(g, x + 11, gy - 16, 1, 4, '#e8edf0'); if (n) glow(g, x + 5, gy - 2, 16, '#ffb14a', .2);
      paint(g, 'cat', x - 16, gy + (t % 6 < 3 ? 0 : 1), true);
    }
  };

  /* ---------- motore ---------- */
  const SCENES = { home, arcana, gear, upgrade, road }, active = [];
  let tick = 40, last = 0;
  function build(s) {
    const d = s.def, unit = innerWidth < 700 ? 2 : 3, W = Math.ceil(s.host.clientWidth / unit), H = d.h, n = root.dataset.theme === 'dark';
    if (!W) return;
    Object.assign(s, { W, H, n });
    s.canvas.width = W; s.canvas.height = H; s.canvas.style.width = W * unit + 'px'; s.canvas.style.height = s.host.style.height = H * unit + 'px';
    s.back = layer(W, H); d.back(s.back.getContext('2d'), W, H, n);
    if (d.front) { s.front = layer(W, H); d.front(s.front.getContext('2d'), W, H, n); }
    draw(s);
  }
  function draw(s) { if (!s.back) return; const g = s.canvas.getContext('2d'); g.clearRect(0, 0, s.W, s.H); g.drawImage(s.back, 0, 0); s.def.live(g, s.W, s.H, tick, s.n, s); }
  const watch = new IntersectionObserver(l => l.forEach(e => { const s = active.find(a => a.host === e.target); if (s) s.on = e.isIntersecting; }));
  function set(host, name) {
    let s = active.find(a => a.host === host);
    if (s && s.name === name) return;
    if (!s) { s = { host, canvas: document.createElement('canvas'), on: true }; host.append(s.canvas); active.push(s); watch.observe(host); }
    s.name = name; s.def = SCENES[name]; s.front = null; build(s);
  }
  const rebuild = () => active.forEach(build);
  let wait; addEventListener('resize', () => { clearTimeout(wait); wait = setTimeout(() => active.some(s => Math.ceil(s.host.clientWidth / (innerWidth < 700 ? 2 : 3)) !== s.W) && rebuild(), 120); });
  function loop(now) { if (now - last > 95 && root.dataset.motion !== 'off') { last = now; tick++; active.forEach(s => s.on && draw(s)); } requestAnimationFrame(loop); }
  requestAnimationFrame(loop);
  return { set, rebuild };
})();
