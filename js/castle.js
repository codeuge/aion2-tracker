// Il castello sul lago: scena della Home. Notte = tema scuro, alba nella nebbia = tema chiaro.
// side = castello a destra e nebbia a sinistra, dove sta il testo; altrimenti castello al centro (telefono)
window.Castle = (() => {
  const { hash, noise, fbm, bay, mix, clamp, Paint, shade } = PX;
  const PAL = {
    night: { fog: '#0c1315', fogk: .72, sky: ['#0b1113', '#0e1618', '#121d1f', '#162527', '#1b2e2f', '#213937', '#294541', '#33524b', '#405f55', '#506e60'], moon: ['#efe9d2', '#d8d2b8', '#bdb89e'], halo: '#9fc0ad',
      far: ['#4c6a60', '#36514c'], mid: ['#35514c', '#243b39'], near: ['#233c39', '#172a2a'], mist: '#4a685d', pine: ['#1b3130', '#122222', '#0d1a1b'],
      st: ['#a9b5a3', '#7d8c81', '#56665f', '#394845', '#263333', '#182223'], rf: ['#87595a', '#643f44', '#452c33', '#2d1f26'], win: '#93906a', win2: '#74542c', cloud: ['#4b665c', '#33504a', '#263e3b'],
      water: [.62, .72, .74], wadd: [4, 10, 12], glint: ['#efe9d2', '#a9b8a4', '#6d8579'], bank: ['#0a1011', '#111b1b', '#1c2b29', '#30453f'], wood: ['#2a2422', '#3d342e'], cloak: ['#0d1315', '#192325', '#33474a', '#8fa399'], bird: '#0e1718' },
    dawn: { fog: '#dfe5da', fogk: .62, sky: ['#9fb4b2', '#abbdba', '#b7c7c2', '#c3d0c9', '#cfd9d0', '#dae1d6', '#e4e8db', '#ecedde', '#f2f0e1', '#f7f3e4'], moon: ['#fffef6', '#fffbe8', '#fdf4d6'], halo: '#fffbe9',
      far: ['#cdd8cf', '#b7c7c0'], mid: ['#b3c4bb', '#98afa8'], near: ['#93aca2', '#77958d'], mist: '#e3e8da', pine: ['#6f9083', '#55776c', '#44655c'],
      st: ['#f1eddd', '#d8d6c6', '#b9bbae', '#969c93', '#767f79', '#5b6663'], rf: ['#c08077', '#a0625d', '#7d4a4a', '#5e393c'], win: '#5d6b6b', win2: '#4d5a5b', cloud: ['#fbf8ec', '#eef0e2', '#dfe6da'],
      water: [.9, .95, .95], wadd: [6, 10, 12], glint: ['#fffef6', '#f3f3e4', '#dbe5dc'], bank: ['#2c423c', '#3a544b', '#4e6b5e', '#7f987f'], wood: ['#4e443c', '#6b5e50'], cloak: ['#1d2a2c', '#2c3d3f', '#4d6365', '#b9c6bd'], bird: '#44605a' }
  };

  function sky(P, c, H, mx, my, dark) {
    const n = c.sky.length, h = H * 1.02;
    for (let y = 0; y < P.h; y++) { const v = clamp(y / h) * (n - 1), i = Math.floor(v), f = v - i; P.r(0, y, P.w, 1, c.sky[i]); if (f > .72 && i < n - 1) for (let x = (y & 1); x < P.w; x += 2) if (f > .86 || ((x >> 1) + y) % 4 === 0) P.p(x, y, c.sky[i + 1]); }
    const G = dark ? 128 : 150; for (let y = Math.max(0, my - G); y < my + G; y++) for (let x = Math.max(0, mx - G); x < mx + G; x++) { const f = 1 - Math.hypot(x - mx, y - my) / G; if (f <= 0) continue; const l = Math.floor(f * f * 7 + bay(x, y) * .95) / 7; if (l > 0) { P.g.globalAlpha = l * (dark ? .3 : .6); P.p(x, y, c.halo); } } P.g.globalAlpha = 1;
  }
  function moon(P, c, mx, my, dark) { const R = 25; P.disc(mx, my, R, c.moon[0]);
    if (dark) for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) if (x * x + y * y <= R * R) { const v = fbm((x + 60) / 13, Math.floor((y + 60) / 3) >> 1, 3) * .5 + noise((y + 90) / 9 + x / 30, 5) * .5; if (v > .56) P.p(mx + x, my + y, c.moon[1]); if (v > .67 || x + y * .4 > R * .86) P.p(mx + x, my + y, c.moon[2]); } }

  // Montagne sfaccettate: ogni cima ha una cresta che divide il lato in luce da quello in ombra
  function mountains(P, W, base, peaks, c, mist, seed, depth) {
    for (let x = 0; x < W; x++) {
      let top = Infinity, own = null;
      for (const p of peaks) { const y = base - p[1] * (1 - Math.abs(x - p[0]) / p[2]) - (fbm(x / 9, seed + p[0], 4) - .5) * p[1] * .34; if (y < top) { top = y; own = p; } }
      top = Math.round(Math.min(top, base + 4));
      for (let y = top; y < P.h; y++) {
        const dy = y - (base - own[1]), rx = own[0] + (fbm(y / 7, seed + own[0] * 3, 3) - .5) * dy * .9 + dy * .16, rib = fbm((x + (y - top) * .55) / 6, seed + 40, 3);
        let col = x < rx ? (rib > .6 ? c[1] : c[0]) : (rib > .66 && y - top < own[1] * .5 ? c[0] : c[1]);
        const m = clamp((y - (base - depth)) / depth), s = Math.floor(m * 6 + bay(x, y) * .35) / 6; if (s > 0) col = mix(col, mist, Math.min(1, s) * .82);
        P.p(x, y, col);
      }
    }
  }
  function pine(P, x, y, h, c, lean = 0) {
    for (let j = 0; j < h; j++) { const v = j / h, w = Math.max(0, Math.round((v * h * .24) * (.55 + .45 * ((j % 4) / 3)) + hash(x, j) * .9)); const q = x + Math.round(lean * (1 - v)); P.r(q - w, y - h + j, w * 2 + 1, 1, c[1]); if (w > 0) P.r(q - w, y - h + j, Math.ceil(w * .7), 1, c[0]); if (w > 1) P.r(q + Math.ceil(w * .5), y - h + j, w - Math.ceil(w * .5) + 1, 1, c[2]); }
    P.r(x, y, 1, 2, c[2]);
  }

  /* ---- muratura ---- */
  const cyl = v => v < .1 ? 2 : v < .34 ? 1 : v < .6 ? 2 : v < .84 ? 3 : 4;
  function masonry(P, x, y, w, h, st, seed, round, dim = 0) {
    for (let i = 0; i < w; i++) P.r(x + i, y, 1, h, st[Math.min(5, (round ? cyl((i + .5) / w) : i === 0 ? 1 : i > w - 2 ? 4 : 2) + dim)]);
    for (let j = 1; j < h; j += 3) for (let i = (j % 2) * 3; i < w - 1; i += 6) { const r = hash(x + i, y + j, seed); if (r > .58) { const k = Math.min(5, (round ? cyl((i + 1) / w) : 2) + dim), up = r > .8; P.r(x + i, y + j, Math.min(w - i, 2 + (r * 10 % 3 | 0)), 1, st[clamp(k + (up ? -1 : 1), 0, 5)]); if (r > .93) P.r(x + i, y + j + 1, 2, 1, st[Math.min(5, k + 1)]); } }
  }
  function parapet(P, x, y, w, st, dim = 0) { // y = quota del camminamento
    P.r(x - 2, y, w + 4, 5, st[2 + dim]); P.r(x - 2, y, w + 4, 1, st[Math.max(0, 0 + dim)]); P.r(x - 2, y, 2, 5, st[1 + dim]); P.r(x + w - 1, y + 1, 3, 4, st[Math.min(5, 4 + dim)]); P.r(x - 2, y + 4, w + 4, 1, st[Math.min(5, 4 + dim)]);
    for (let i = -1; i < w + 1; i += 3) { P.r(x + i, y + 5, 1, 2, st[Math.min(5, 4 + dim)]); P.r(x + i + 1, y + 5, 1, 1, st[2 + dim]); }
    for (let i = -2; i < w + 1; i += 5) { P.r(x + i, y - 3, 3, 3, st[2 + dim]); P.r(x + i, y - 3, 3, 1, st[0 + dim]); P.r(x + i + 2, y - 2, 1, 2, st[Math.min(5, 4 + dim)]); }
  }
  function roof(P, x, y, w, h, rf) { // cono slanciato con gronda svasata
    const m = x + w / 2; for (let j = 0; j < h; j++) { const v = (j + 1) / h, k = (w / 2 + 3) * (v ** 1.22) + (v > .93 ? 1 : 0), a = Math.round(m - k), b = Math.round(m + k); const n = Math.max(1, b - a);
      for (let i = 0; i < n; i++) { const q = (i + .5) / n; P.p(a + i, y - h + j, rf[q < .16 ? 1 : q < .4 ? 0 : q < .68 ? 1 : q < .88 ? 2 : 3]); } if (j % 5 === 4) for (let i = 1; i < n; i += 2) P.p(a + i, y - h + j, rf[(i / n) < .5 ? 1 : 3]); }
    P.r(x - 3, y, w + 6, 1, rf[3]); P.r(m - .5, y - h - 5, 1, 6, rf[2]); }
  const LIT = [];
  function lancet(P, x, y, w, h, c, lit) { P.r(x - 1, y, w + 2, h + 1, c.st[4]); P.r(x, y - 1, w, 1, c.st[4]); P.r(x, y, w, h, lit ? c.win : c.st[5]); if (lit) { P.r(x, y + h - 1, w, 1, c.win2); if (w > 2) P.r(x + (w >> 1), y, 1, h, c.win2); LIT.push([x + w / 2, y + h / 2, w * h, x, y, w, h]); } P.r(x - 1, y + h, w + 2, 1, c.st[1]); }

  function castle(P, cx, by, c, dark) {
    const { st, rf } = c, lit = dark;
    const tower = (x, w, h, o = {}) => { const X = cx + x, Y = by - h; masonry(P, X, Y, w, h + 6, st, x + 90, true, o.dim || 0); parapet(P, X, Y - 1, w, st, o.dim || 0); if (o.roof) { P.r(X + 1, Y - 7, w - 2, 7, st[3]); P.r(X + 1, Y - 7, Math.ceil(w * .4), 7, st[2]); roof(P, X + 1, Y - 6, w - 2, o.roof, rf); } (o.win || []).forEach(([a, b, l, ww = 2, hh = 5]) => lancet(P, X + a, Y + b, ww, hh, c, l && lit)); };
    // file arretrate
    tower(-58, 15, 122, { dim: 1, roof: 34, win: [[6, 14, 1], [6, 40, 0]] });
    tower(62, 13, 112, { dim: 1, roof: 30, win: [[5, 16, 1], [5, 44, 0]] });
    tower(-12, 25, 148, { roof: 47, win: [[6, 14, 1, 3, 8], [16, 14, 1, 3, 8], [11, 40, 0, 3, 7]] });
    tower(22, 11, 134, { roof: 28, win: [[4, 12, 1]] });
    // corpo centrale con finestroni
    masonry(P, cx - 40, by - 92, 84, 98, st, 3); parapet(P, cx - 40, by - 93, 84, st);
    for (let i = 0; i < 6; i++) { const X = cx - 33 + i * 13; lancet(P, X, by - 78, 4, 13, c, lit && (i === 1 || i === 2 || i === 5)); P.r(X + 7, by - 84, 2, 40, st[1]); P.r(X + 9, by - 84, 1, 40, st[4]); }
    P.r(cx - 40, by - 58, 84, 1, st[1]); P.r(cx - 40, by - 57, 84, 1, st[4]);
    tower(-84, 23, 90, { roof: 38, win: [[10, 14, 1, 3, 7], [10, 40, 0, 3, 6]] });
    tower(46, 25, 98, { roof: 42, win: [[11, 14, 1, 3, 7], [6, 42, 0], [17, 42, 1]] });
    // cappella con rosone
    masonry(P, cx + 78, by - 52, 34, 58, st, 8); for (let j = 0; j < 22; j++) { const k = Math.round(j * .86); P.r(cx + 95 - k, by - 74 + j, k * 2, 1, st[2]); P.r(cx + 95 - k, by - 74 + j, 2, 1, st[0]); P.r(cx + 95 + k - 2, by - 74 + j, 2, 1, st[4]); }
    P.disc(cx + 95, by - 48, 6, st[4]).disc(cx + 95, by - 48, 5, lit ? c.win : st[5]); for (let a = 0; a < 4; a++) P.line(cx + 95 - Math.cos(a * .785) * 5, by - 48 - Math.sin(a * .785) * 5, cx + 95 + Math.cos(a * .785) * 5, by - 48 + Math.sin(a * .785) * 5, lit ? c.win2 : st[4]); P.disc(cx + 95, by - 48, 1, st[3]); if (lit) LIT.push([cx + 95, by - 48, 60, cx + 90, by - 53, 11, 11]);
    // cinta esterna
    masonry(P, cx - 128, by - 34, 250, 42, st, 12); parapet(P, cx - 128, by - 35, 250, st); for (let i = -112; i < 118; i += 30) if (Math.abs(i + 14) > 22) { P.poly([[cx + i, by + 6], [cx + i, by - 18], [cx + i + 5, by - 22], [cx + i + 8, by + 6]], st[1]); P.r(cx + i + 6, by - 18, 2, 26, st[4]); lancet(P, cx + i + 17, by - 24, 1, 5, c, 0); }
    tower(-138, 21, 56, { win: [[9, 14, 1]] }); tower(110, 22, 60, { win: [[9, 14, 1]] });
    // portale
    masonry(P, cx - 30, by - 52, 34, 60, st, 21); parapet(P, cx - 30, by - 53, 34, st); tower(-36, 10, 62, { roof: 17, win: [[4, 16, 1]] }); tower(0, 10, 62, { roof: 17, win: [[4, 16, 1]] });
    const gk = j => j < 10 ? Math.round(9 * Math.sqrt(1 - ((10 - j) / 10) ** 2)) : 9, gx = cx - 13, gy = by - 17; for (let j = 0; j < 25; j++) P.r(gx - gk(j) - 2, gy + j, gk(j) * 2 + 5, 1, st[1]); for (let j = 0; j < 24; j++) P.r(gx - gk(j) - 1, gy + 1 + j, gk(j) * 2 + 3, 1, st[4]);
    for (let j = 0; j < 24; j++) P.r(gx - gk(j), gy + 2 + j, gk(j) * 2 + 1, 1, lit ? mix('#241a18', '#7a5634', Math.round(j / 23 * 6) / 6) : st[5]); for (let i = -6; i <= 6; i += 3) { P.r(gx + i, gy + 2, 1, 11 + (i & 1), st[5]); P.p(gx + i, gy + 13, st[3]); } P.r(gx - 8, gy + 5, 17, 1, st[5]).r(gx - 9, gy + 9, 19, 1, st[5]);
    for (let j = 0; j < 9; j++) { const k = 10 + j; P.r(gx - k, by + 8 + j, k * 2 + 1, 1, st[j % 3 === 0 ? 0 : j % 3 === 1 ? 2 : 3]); }
    lancet(P, cx - 19, by - 40, 3, 7, c, lit); lancet(P, cx - 10, by - 40, 3, 7, c, lit);
  }
  function rock(P, cx, by, wl, c) { // scoglio
    const { st } = c; for (let x = -166; x < 160; x++) { const e = 1 - Math.abs(x + 3) / 163, top = by + 7 + Math.round(fbm(x / 8, 71) * 7 - 3 + 9 * (1 - Math.min(1, e * 5))), low = wl + 2;
      for (let y = top; y <= low; y++) { const f = fbm((x + (y - top) * .8) / 5, 33, 3) + (y - top) * .012; P.p(cx + x, y, y - top < 1 ? st[1] : f < .42 ? st[1] : f < .52 ? st[2] : f < .64 ? st[3] : st[4]); } }
    for (let i = 0; i < 46; i++) { const x = cx - 150 + hash(i, 5) * 290, y = by + 9 + hash(i, 6) * 4; if (Math.abs(x - cx + 13) < 20) continue; P.r(x, y, 2 + hash(i, 7) * 4, 1, c.pine[0]); P.p(x + 1, y - 1, c.near[0]); }
    [[-150, 13], [-143, 18], [131, 16], [139, 21], [146, 12]].forEach(([x, h]) => pine(P, cx + x, by + 13, h, c.pine)); }
  function bridge(P, x1, x0, by, wl, c) { // ponte ad archi verso la riva
    const { st } = c, span = 40, top = by - 1; for (let x = x0; x < x1; x++) { const sag = Math.round(Math.sin((x - x0) / (x1 - x0) * Math.PI) * 3), k = ((x1 - x) % span) / span, arch = k > .16 ? Math.round(Math.sqrt(Math.max(0, 1 - ((k - .58) / .42) ** 2)) * 15) : 0, y = top - sag; P.r(x, y, 1, 1, st[0]); P.r(x, y + 1, 1, 3, st[2]); P.r(x, y + 4, 1, 1, st[4]); const bot = wl + 2 - arch; P.r(x, y + 5, 1, Math.max(0, bot - y - 5), k < .16 ? (k < .05 ? st[1] : k < .11 ? st[2] : st[4]) : st[3]); if (arch) P.r(x, bot - 1, 1, 1, st[1]); if ((x1 - x) % 5 < 3) P.r(x, y - 2, 1, 2, (x1 - x) % 5 === 2 ? st[1] : st[2]); }
    for (let i = 0; i < 5; i++) { const x = x1 - 4 - i * span; if (x > x0) { P.r(x, top - 11, 1, 9, c.wood[0]); } } }

  function build(W, H, dark, side) {
    const c = PAL[dark ? 'night' : 'dawn'], wl = Math.round(H - Math.max(40, H * .17)), cx = Math.round(side ? W * .705 : W * .54), by = wl - 17, mx = Math.round(side ? cx - 78 : W * .2), my = Math.round(H * .3);
    LIT.length = 0; const S = new Paint(W, wl + 4), far = new Paint(W, wl + 4), mid = new Paint(W, wl + 4), mainl = new Paint(W, wl + 8), fore = new Paint(W, H);
    sky(S, c, wl, mx, my, dark);
    mountains(far, W, wl - 12, [[W * .06, 96, 120], [W * .25, 70, 90], [W * .4, 104, 130], [W * .6, 88, 110], [W * .82, 120, 140], [W * .99, 92, 100]], c.far, mix(c.mist, c.sky[8], .4), 3, 74);
    mountains(mid, W, wl - 4, [[W * .0, 62, 100], [W * .17, 48, 80], [W * .34, 44, 80], [W * .56, 40, 90], [W * .74, 52, 80], [W * .93, 74, 110]], c.mid, c.mist, 17, 44);
    for (let x = -4; x < W + 6; x += 4) { const h = 9 + Math.round(fbm(x / 26, 60) * 20 + hash(x, 61) * 7); pine(mid, x + Math.round(hash(x, 3) * 3), wl - 5 + Math.round(hash(x, 4) * 3), h, [c.near[0], c.near[1], c.near[1]]); }
    for (let x = 0; x < W; x++) for (let y = wl - 14; y < wl + 4; y++) { const s = Math.floor(((y - wl + 14) / 14) * 5 + bay(x, y) * .5) / 5; if (s > 0) { mid.g.globalAlpha = Math.min(.62, s * .55); mid.p(x, y, c.mist); } } mid.g.globalAlpha = 1;
    bridge(mainl, cx - 126, Math.round(W * .03), by + 2, wl, c); const wall = new Paint(W, wl + 8); castle(wall, cx, by, c, dark); mainl.img(wall); rock(mainl, cx, by, wl, c); for (let j = 0; j < 10; j++) { const k = 10 + j; mainl.r(cx - 13 - k, by + 8 + j, k * 2 + 1, 1, c.st[j % 3 === 0 ? 0 : j % 3 === 1 ? 2 : 3]); mainl.p(cx - 13 + k, by + 8 + j, c.st[4]); }
    // riva in primo piano
    const bank = x => Math.round(H - 15 - fbm(x / 44, 91) * 14 - 24 * clamp(1 - x / (W * .34)) - 17 * clamp((x - W * .86) / (W * .14)));
    for (let x = 0; x < W; x++) { const y = bank(x); fore.r(x, y, 1, H - y, c.bank[0]); for (let j = 0; j < 12; j++) if (hash(x, j, 8) > .5 + j / 16) fore.p(x, y + j, c.bank[1]); fore.p(x, y, c.bank[hash(x >> 2, 9) > .4 ? 2 : 1]); if (hash(x, 12) > .45) { const k = 1 + Math.round(hash(x, 13) * 5); fore.line(x, y, x + (hash(x, 14) > .5 ? 1 : -1), y - k, c.bank[hash(x, 15) > .75 ? 3 : 2]); } }
    [.24, .37, .6, .69, .83].forEach((q, n) => { const m = Math.max(3, Math.round(4 + hash(n, 20) * 4)); for (let i = 0; i < m; i++) { const x = Math.round(W * q + (i - m / 2) * 4.2 + hash(i, n) * 3), y = bank(x), h = 13 + Math.round(hash(i, n, 22) * 15), l = (i - m / 2) * .8; fore.line(x, y + 1, x + l, y - h, c.bank[2]); fore.r(x + l, y - h - 5, 2, 6, c.wood[1]).p(x + l, y - h - 7, c.bank[2]).p(x + l, y - h - 6, c.bank[2]); fore.line(x + 1, y, x + l * 2.6 + 2, y - h * .55, c.bank[i % 2 ? 2 : 3]); } });
    [[4, 74], [17, 58], [-6, 90], [31, 38]].forEach(([x, h]) => pine(fore, x, bank(Math.max(0, x)) + 3, h, [c.bank[2], c.bank[1], c.bank[0]])); [[W - 8, 66], [W - 24, 46], [W + 5, 84]].forEach(([x, h]) => pine(fore, x, bank(Math.min(W - 1, x)) + 3, h, [c.bank[2], c.bank[1], c.bank[0]]));
    if (side) for (const L of [S, far, mid]) { const im = L.g.getImageData(0, 0, L.w, L.h), d = im.data, f = PX.rgb(c.fog); for (let y = 0; y < L.h; y++) for (let x = 0; x < W * .58; x++) { const i = (y * L.w + x) * 4; if (!d[i + 3]) continue; const v = clamp((.58 - x / W) / .24), k = Math.floor(v * v * (3 - 2 * v) * 28 + bay(x, y)) / 28 * c.fogk; for (let q = 0; q < 3; q++) d[i + q] += (f[q] - d[i + q]) * k; } L.g.putImageData(im, 0, 0); }
    return { W, H, side, c, wl, cx, by, mx, my, S, far, mid, mainl, fore, bank, dark, lit: LIT.slice(), up: new Paint(W, wl + 4), out: new Paint(W, H) };
  }

  // L'assassino di spalle, col mantello al vento
  const HL = [0, 2, 3, 4, 4, 5, 5, 5, 5, 4, 4, 6, 8, 9, 10, 10, 10, 10, 9, 9, 8, 8, 7, 7, 7, 8, 8, 8, 9, 9, 9, 9, 10, 10, 10, 10, 9], HR = [1, 2, 3, 3, 4, 4, 4, 4, 4, 4, 4, 5, 7, 8, 9, 9, 9, 9, 8, 8, 8, 7, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13, 12];
  function hooded(P, x, y, c, t) {
    const k = c.cloak, top = y - 45, sw = j => j < 22 ? 0 : Math.round((j - 22) * .16 + Math.sin(t * .3 - j * .32) * (j - 22) * .11);
    [[-6, -1], [2, 7]].forEach(([a, b], q) => { P.r(x + a + 1, y - 13, b - a - 1, 10, k[0]).r(x + a, y - 5, b - a, 5, k[0]).r(x + a - 1, y - 1, b - a + 2, 1, k[0]).r(x + b - 1, y - 12, 1, 8, k[2]).r(x + b - 1, y - 5, 1, 4, k[q ? 3 : 2]); });
    P.line(x - 11, top + 24, x - 16, top + 35, k[3]).line(x - 12, top + 24, x - 17, top + 34, k[2]).r(x - 12, top + 22, 4, 2, c.wood[1]); P.line(x + 11, top + 24, x + 17, top + 35, c.moon[0]).line(x + 10, top + 24, x + 16, top + 35, k[3]).r(x + 8, top + 22, 4, 2, c.wood[1]);
    for (let j = 0; j < HL.length; j++) { const s = sw(j), a = x - HL[j] + (j > 26 ? Math.round(s * .4) : 0), b = x + HR[j] + s, n = b - a; for (let i = 0; i <= n; i++) { if (j > 33 && hash(i + (a & 3), 7) > .5 + (36 - j) * .22) continue; let q = 1; const v = i / n; if (j < 10) q = v > .82 ? 2 : v < .22 ? 0 : 1; else { const f = Math.sin(v * 13 + j * .05); q = v < .12 ? 0 : f > .72 && j > 13 ? 2 : f < -.55 && j > 13 ? 0 : 1; } if (i === n) q = 3; else if (i === n - 1) q = 2; P.p(a + i, top + j, k[q]); } }
    P.r(x - 1, top + 1, 4, 1, k[2]).p(x + 2, top, k[3]).line(x + 1, top + 3, x + 2, top + 8, k[2]); P.r(x - 7, top + 23, 15 + sw(24), 2, k[0]).p(x + 1, top + 23, k[3]); // cintura
    for (let i = 0; i < 25; i++) { const w = i < 4 ? 4 : i < 14 ? 3 : i < 21 ? 2 : 1, o = Math.sin(t * .34 - i * .34) * Math.min(1, i / 6) * 2.3 - i * .12; const f = Math.cos(t * .34 - i * .34); P.r(x + 3 + i, top + 10 + o, 1, w, c.rf[f > .3 ? 0 : 1]); if (w > 2) P.p(x + 3 + i, top + 10 + o + w - 1, c.rf[2]); }
    P.r(x - 5, top + 9, 10, 4, c.rf[1]).r(x - 4, top + 9, 9, 1, c.rf[0]).r(x - 5, top + 12, 10, 1, c.rf[2]); }

  function draw(s, t, ptr) {
    const { W, H, side, c, wl, cx, by, mx, dark } = s, U = s.up, O = s.out, px = ptr?.x || 0, scr = ptr?.scroll || 0;
    U.clear().img(s.S, 0, 0);
    if (dark) for (let i = 0; i < W / 7; i++) { const x = hash(i, 1) * W, y = hash(i, 2) * wl * .62, b = hash(i, 3); if (Math.sin(t / (7 + b * 16) + i * 2) > -.7 && Math.hypot(x - mx, y - s.my) > 34 && (!side || x > W * .5)) U.p(x, y, b > .82 ? c.moon[0] : b > .4 ? c.cloud[0] : c.cloud[1]); }
    for (let i = 0; i < Math.ceil(W / 110) + 2; i++) { const w = 50 + hash(i, 41) * 80, x = ((i * 118 + hash(i, 42) * 70 + t * (.05 + hash(i, 43) * .07)) % (W + 180)) - 120, y = wl * (.12 + hash(i, 44) * .5); for (let j = 0; j < 5; j++) { const k = w * (1 - Math.abs(j - 2.6) * .28) * (.7 + hash(i, j + 50) * .4); const a = x + (w - k) * hash(i, j + 60), m = side ? W * .52 : -999, col = c.cloud[j < 1 ? 0 : j < 3 ? 1 : 2]; if (a < m) U.r(a, y + j, Math.min(k, m - a), 1, mix(col, c.fog, .78)); if (a + k > m) U.r(Math.max(a, m), y + j, a + k - Math.max(a, m), 1, col); } }
    moon(U, c, mx, s.my, dark); U.img(s.far, -px * 4, scr * .12); U.img(s.mid, -px * 7, scr * .06); U.img(s.mainl, 0, 0);
    // bandiere, stormo
    [[cx + .5, by - 208, 0, 17], [cx - 72.5, by - 142, 1, 13], [cx + 59, by - 154, 2, 13]].forEach(([x, y, q, n]) => { for (let i = 0; i < n; i++) { const f = t / 2.4 - i * .62 + q, o = Math.round(Math.sin(f) * i / n * 2.2), hh = Math.max(1, Math.round(6 * (1 - i / n))); U.r(x + 1 + i, y + o + (6 - hh) / 2, 1, hh, c.rf[Math.cos(f) > .35 ? 0 : 1]); } });
    for (let i = 0; i < 6; i++) { const x = ((t * .5 + i * 10 + hash(i, 70) * 9) % (W * 1.4)) - 40, y = wl * .27 + Math.abs(i - 2) * 5 + Math.sin(t / 11 + i) * 2, w = (t + i * 5) % 12, u = w < 5 ? 1 : 0; U.p(x, y, c.bird).p(x - 1, y - u, c.bird).p(x + 1, y - u, c.bird).p(x - 2, y - u * 2, c.bird).p(x + 2, y - u * 2, c.bird); }
    { const bx = cx - 62, b = Math.round(Math.sin(t / 9) * .8); U.poly([[bx - 13, wl - 5 + b], [bx + 14, wl - 5 + b], [bx + 9, wl + 1], [bx - 9, wl + 1]], c.wood[0]).r(bx - 14, wl - 6 + b, 29, 1, c.wood[1]).r(bx - 15, wl - 7 + b, 3, 1, c.wood[1]).r(bx + 13, wl - 7 + b, 3, 1, c.wood[1]).r(bx + 9, wl - 17 + b, 1, 11, c.wood[1]).r(bx + 5, wl - 17 + b, 4, 1, c.wood[1]).r(bx + 4, wl - 15 + b, 3, 4, dark ? c.win : c.st[4]); s.boat = [bx + 5, wl - 13 + b]; }
    s.born ??= t; const lit = s.lit.filter((_, i) => t - s.born > 3 + i * 1.6);
    if (dark) for (const w of s.lit) { if (!lit.includes(w)) U.r(w[3], w[4], w[5], w[6], c.st[5]); else if (hash(w[0] | 0, t >> 3) > .93) U.r(w[0] - 1, w[1] - 1, 2, 2, c.win2); }
    // lago: riflesso ondulato
    O.clear().img(U, 0, 0); for (let y = wl; y < H; y++) { const d = y - wl, sy = wl - 1 - Math.round(d * 1.7) - 2, o = Math.round(Math.sin(d * .8 + t * .22) * (.4 + d * .05) + Math.sin(d * .31 - t * .13) * (.3 + d * .03)); if (sy > 0) { O.g.drawImage(U.c, 0, sy, W, 1, o, y, W, 1); if (o) O.g.drawImage(U.c, o > 0 ? 0 : W - 1, sy, 1, 1, o > 0 ? 0 : W + o, y, Math.abs(o), 1); } }
    const im = O.g.getImageData(0, wl, W, H - wl), D = im.data; for (let i = 0; i < D.length; i += 4) { const r = (i / 4 / W | 0) / (H - wl), k = 1 - r * .34; D[i] = D[i] * c.water[0] * k + c.wadd[0]; D[i + 1] = D[i + 1] * c.water[1] * k + c.wadd[1]; D[i + 2] = D[i + 2] * c.water[2] * k + c.wadd[2]; } O.g.putImageData(im, 0, wl);
    O.r(0, wl, W, 1, mix(c.mist, c.mid[1], .4));
    for (let y = wl + 2; y < H; y += 2) { const d = y - wl, sp = 5 + d * .5; for (let i = 0; i < 3; i++) if (hash(i, y, t >> 2) > .42) O.r(mx - sp + hash(i, y, (t >> 2) + 9) * sp * 2, y, 1 + hash(i, y, 4) * (2 + d * .13), 1, c.glint[d < 14 ? 0 : hash(i, y, t >> 2) > .75 ? 0 : 1]); if (hash(y, 77) > .3) { const x = (hash(y, 78) * W + t * .12) % W; O.r(x, y, 7 + hash(y, 79) * 26, 1, mix(c.glint[2], c.mid[1], .55)); } }
    O.img(s.fore, 0, 0);
    const fx = Math.round(side ? W * .5 : W * .2); hooded(O, fx, s.bank(fx) + 2, c, t);
    const lamps = []; if (dark) { lit.forEach(([x, y, a]) => lamps.push({ x, y, r: 7 + Math.sqrt(a) * 1.5, c: [.8, .42, .12] })); lamps.push({ x: cx - 13, y: by + 4, r: 30 + Math.round(hash(t >> 1, 3) * 2), c: [1.15, .62, .2] }, { x: s.boat[0], y: s.boat[1], r: 24, c: [.8, .42, .12] }); }
    if (lamps.length) shade(O, [1, 1, 1], lamps, 6);
    if (dark) for (let i = 0; i < W / 40; i++) { const x = hash(i, 31) * W + Math.sin(t / 17 + i) * 9, y = s.bank(Math.round(x) % W | 0) - 7 - hash(i, 32) * 26 + Math.cos(t / 13 + i * 2) * 4; if (Math.sin(t / 6 + i * 3) > .15) O.p(x, y, '#dfe8a2'); }
    return O;
  }
  return { build, draw, PAL, figure: hooded };
})();
