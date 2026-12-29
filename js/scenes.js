// Collega i canvas della pagina ai disegni: <canvas data-scene="castle|room|tile|niche|soil|torch|candle|frame|card">.
// Le sezioni scrivono solo il segnaposto; Scenes.mount(elemento) lo accende.
window.Scenes = (() => {
  const { Paint, hash, noise, fbm, bay } = PX;
  const still = make => () => ({ still: true, make, draw: P => P });
  const stoneOf = dark => Castle.PAL[dark ? 'night' : 'dawn'].st;

  // Sfondo di roccia, ripetuto dietro a tutta la pagina
  function rock() {
    const n = 192, P = new Paint(n, n), c = Stage.dark() ? ['#0b1213', '#0e1718', '#080e0f', '#131e1f'] : ['#ccd2c4', '#d1d6c9', '#c7cdbf', '#d7dbcf'];
    P.r(0, 0, n, n, c[0]);
    for (let i = 0; i < 64; i++) { const x = hash(i, 1) * n, y = hash(i, 2) * n, w = 8 + hash(i, 3) * 30, k = hash(i, 4) > .5 ? 1 : 2; for (const o of [0, -n]) P.r(x + o, y, w, 1, c[k]).r(x + o + 3, y + 1, w * .5, 1, c[k]); }
    for (let i = 0; i < 16; i++) { const x = hash(i, 5) * (n - 8), y = hash(i, 6) * (n - 6); P.r(x, y, 5, 3, c[1]).r(x + 1, y - 1, 3, 1, c[3]).r(x, y + 3, 5, 1, c[2]); }
    document.documentElement.style.setProperty('--rock-img', `url(${P.c.toDataURL()})`);
  }

  // Alone di luce a retino attorno a una fiamma
  function halo(P, cx, cy, r, color, max) {
    for (let y = Math.max(0, cy - r); y < Math.min(P.h, cy + r); y++) for (let x = Math.max(0, cx - r); x < Math.min(P.w, cx + r); x++) {
      const f = 1 - Math.hypot(x - cx, y - cy) / r;
      if (f <= 0) continue;
      const l = Math.floor(f * f * 6 + bay(x, y) * .9) / 6;
      if (l > 0) { P.g.globalAlpha = Math.min(1, l) * max; P.p(x, y, color); }
    }
    P.g.globalAlpha = 1;
    return P;
  }
  const flameLight = dark => dark ? ['#f09a44', .34] : ['#fff2cc', .8];

  const KIND = {
    castle: cv => ({
      make: (W, H, d) => Castle.build(W, H, d, !!Stage.css(cv, '--side')),
      draw: (s, t) => Castle.draw(s, t, Effects.sight())
    }),

    // Testata di una sezione: la stanza a tutta larghezza, con una fila di conci sotto
    room: cv => ({
      make: (W, H, d) => ({ room: Rooms.build(cv.dataset.name, W, H - 8, d, !!Stage.css(cv, '--side')), edge: Rooms.ledge(W, d), out: new Paint(W, H) }),
      draw(s, t, o) { s.room.on = o.lit; return s.out.clear().img(Rooms.draw(s.room, t)).img(s.edge, 0, s.out.h - 11); }
    }),

    // Riquadro della Home: la stanza incorniciata, più illuminata quando ci passi sopra
    tile: cv => {
      const link = cv.closest('a');
      let hot = 0, to = 0;
      for (const [e, v] of [['pointerenter', 1], ['pointerleave', 0], ['focus', 1], ['blur', 0]]) link.addEventListener(e, () => { to = v; });
      return {
        snug: true,
        make: (W, H, d) => ({ room: Rooms.build(cv.dataset.name, W - 20, H - 20, d), frame: Rooms.frame(W, H, d), out: new Paint(W, H) }),
        draw(s, t, o) { hot += (to - hot) * .35; s.room.hot = hot; s.room.on = o.lit; return s.out.clear().img(Rooms.draw(s.room, t), 10, 10).img(s.frame); }
      };
    },

    // Nicchia gotica attorno al ritratto, con due candele sul davanzale (88 x 136 px)
    niche: () => ({
      w: 88, h: 136,
      make(W, H, d) {
        const P = new Paint(W, H), st = stoneOf(d), cx = W / 2, spring = 64, hw = 36, r = 60;
        const edge = (x, y) => y < spring ? Math.hypot(Math.abs(x - cx) + (r - hw), y - spring) - r : Math.abs(x - cx) - hw;
        for (let y = 0; y < 125; y++) for (let x = 0; x < W; x++) {
          const X = x + .5, e = edge(X, y);
          if (e <= -1 || e > 8) continue;
          const l = X < cx, a = y < spring ? Math.atan2(spring - y, Math.abs(X - cx) + (r - hw)) * r : -(y - spring), joint = ((a % 10) + 10) % 10 < 1;
          P.p(x, y, st[e >= 4 && e < 7 && joint ? 4 : e < 0 ? 5 : e < 1 ? (l ? 4 : 1) : e < 3 ? (l ? 3 : 2) : e < 4 ? 4 : e < 7 ? (l ? 1 : 2) : l ? 2 : 4]);
        }
        P.r(2, 124, W - 4, 3, st[0]).r(2, 127, W - 4, 2, st[3]).r(5, 129, W - 10, 4, st[2]).r(5, 132, W - 10, 1, st[4]);
        for (let i = 0; i < W - 12; i += 6) P.r(6 + i, 129, 3, 3, st[1]);
        return { P, out: new Paint(W, H) };
      },
      draw(s, t, o) {
        const O = s.out.clear().img(s.P);
        [[8, 9], [79, 7]].forEach(([x, h], q) => {
          O.r(x - 2, 124 - h, 4, h, '#e9e3cc').r(x + 1, 124 - h, 1, h, '#b9b196').r(x - 2, 126 - h, 1, 3, '#fffbe9');
          if (o.lit < .3 + q * .4) return;
          const w = Math.round(noise(t * .5, q + 3) * 2 - 1);
          O.r(x - 1, 119 - h, 2, 4, '#ffdf8a').r(x - 1 + w * .5, 116 - h, 2, 3, '#f7a94a').p(x - 1 + w, 115 - h, '#d9652f').r(x - 1, 121 - h, 1, 2, '#fff6d0');
        });
        return O;
      }
    }),

    // Terra tra la riva del lago e le stanze
    soil: cv => ({
      still: true, h: 30,
      make(W, H, d) {
        const P = new Paint(W, H), [a, b, c] = d ? ['#0a1011', '#060a0b', '#1b2829'] : ['#2c423c', '#22342f', '#b3bbab'];
        for (let x = 0; x < W; x++) { const y = 17 + Math.round(fbm(x / 19, 4) * 7); P.r(x, 0, 1, y, a).p(x, y, b); if (hash(x, 2) > .93) P.r(x, y, 1, 1 + hash(x, 3) * 3, b); }
        for (let i = 0; i < W / 14; i++) { const x = hash(i, 9) * W, y = 24 + hash(i, 10) * 3; P.r(x, y, 3 + hash(i, 11) * 4, 2, c).r(x + 1, y - 1, 2, 1, c); }
        return P;
      },
      draw: P => P
    }),

    // Torcia accanto ai titoli: si accende quando il titolo entra nello schermo
    torch: () => ({
      w: 104, h: 100,
      make(W, H, d) {
        const x = 50, y = 54, [c, a] = flameLight(d);
        return { x, y, glow: [43, 46].map(r => halo(new Paint(W, H), x, y - 6, r, c, a)), out: new Paint(W, H) };
      },
      draw(s, t, o) {
        const O = s.out.clear(), k = o.lit;
        if (k > .25) { O.g.globalAlpha = Math.min(1, (k - .25) * 1.6); O.img(s.glow[noise(t * .5, 8) > .5 ? 1 : 0]); O.g.globalAlpha = 1; }
        Rooms.sconce(O, s.x, s.y);
        if (k > .1) Rooms.flame(O, s.x, s.y - 3, 1.5 + 2.7 * k, t);
        return O;
      }
    }),

    // Candela alta quanto il valore: le statistiche divine sono un grafico a barre di cera
    candle: cv => {
      const v = Number(cv.dataset.value), max = Number(cv.dataset.max), n = Number(cv.dataset.n), cell = cv.closest('li');
      let big = 0;
      cell.addEventListener('pointerenter', () => { big = 1; });
      cell.addEventListener('pointerleave', () => { big = 0; });
      return {
        h: 124, over: 1, // un pixel in più: le celle non sono multiple dello zoom e la mensola deve restare unita
        make(W, H, d) {
          const P = new Paint(W, H), st = stoneOf(d), x = Math.round(W / 2), base = H - 12, h = Math.max(3, Math.round(v / max * 88)), top = base - 3 - h, [c, a] = flameLight(d);
          P.r(0, base, W, 1, st[0]).r(0, base + 1, W, 4, st[1]).r(0, base + 5, W, 1, st[4]).r(0, base + 6, W, 5, st[3]).r(0, base + 11, W, 1, st[5]);
          for (let i = 3; i < W; i += 7) P.r(i, base + 6, 4, 4, st[2]);
          P.r(x - 9, base - 2, 18, 2, '#99743d').r(x - 9, base - 2, 18, 1, '#f3daa0').r(x - 7, base - 3, 14, 1, '#d2a95c');
          P.r(x - 5, top, 10, h, '#e2dbc2').r(x - 5, top, 2, h, '#f8f4e2').r(x + 2, top, 3, h, '#c0b898').r(x - 5, top, 10, 1, '#fffdf0');
          for (let i = 0; i < 4; i++) { const w = hash(n, i, 3), l = 3 + Math.floor(hash(n, i, 4) * Math.min(20, h * .5)); P.r(x - 5 + Math.floor(w * 9), top, 1, l, i % 2 ? '#fffdf0' : '#cdc5a8'); }
          if (hash(n, 9) > .35) P.r(x + 5, top + 2, 1, 4 + hash(n, 10) * 9, '#d6ceb2');
          P.r(x, top - 2, 1, 2, '#3a2a20');
          return { P, x, top, glow: halo(new Paint(W, H), x, top - 5, 25, c, a), out: new Paint(W, H) };
        },
        draw(s, t, o) {
          const O = s.out.clear(), on = o.lit > .1 + n * .08;
          if (on) O.img(s.glow);
          O.img(s.P);
          if (on) Rooms.flame(O, s.x, s.top - 2, 2.6 + big * 1.2, t + n * 17);
          return O;
        }
      };
    },

    // Cornice in conci attorno a un pannello
    frame: () => ({ snug: true, still: true, make: (W, H, d) => Rooms.frame(W, H, d), draw: P => P }),

    // Le carte in miniatura, le stesse che fluttuano nella biblioteca
    card: cv => ({ still: true, w: 15, h: 21, make(W, H) { const P = new Paint(W, H); Rooms.tarot(P, Number(cv.dataset.n), 7, 10); return P; }, draw: P => P })
  };

  function mount(root) {
    root.querySelectorAll('canvas[data-scene]:not([data-on])').forEach(cv => {
      cv.dataset.on = '';
      cv.setAttribute('aria-hidden', 'true');
      Stage.add(cv, KIND[cv.dataset.scene](cv));
    });
    root.querySelectorAll('.view:not(:has(.lantern))').forEach(Stage.lantern);
  }
  // Testata di una sezione: la stanza, il titolo e lo spazio per i dati del personaggio
  const hall = (name, title, text) => `<header class="hall" data-light>
      <div class="view"><canvas data-scene="room" data-name="${name}"></canvas></div>
      <div class="wrap"><h1>${title}</h1>${text}<div class="who"></div></div>
    </header>`;
  const torch = '<canvas class="torch" data-scene="torch"></canvas>';
  rock();
  return { mount, rock, hall, torch };
})();
