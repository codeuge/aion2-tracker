// Palcoscenici: ogni canvas in pixel art ha uno zoom costante (--z), gira a 12 fotogrammi
// al secondo e si ferma quando è fuori vista. data-motion="off" su <html> congela tutto.
window.Stage = (() => {
  const root = document.documentElement;
  const dark = () => root.dataset.theme !== 'light';
  const moving = () => root.dataset.motion !== 'off';
  const css = (el, name) => parseFloat(getComputedStyle(el).getPropertyValue(name)) || 0;
  let all = [], t = 0, last = 0;

  // Il CSS sceglie lo zoom (--zoom). Con lo schermo ingrandito (125%, 150%) va agganciato ai pixel veri,
  // così restano tutti uguali: --z è il valore agganciato, e misura anche testata, nicchia e margini
  const snap = z => { const d = devicePixelRatio || 1; return Math.max(1, Math.round(z * d)) / d; };
  const base = () => root.style.setProperty('--z', snap(css(root, '--zoom') || 2));
  base();

  function size(s, force) {
    const box = s.cv.parentElement;
    if (!box) return;
    const Z = snap(css(s.cv, '--z') || 2), w = s.w ? s.w * Z : box.clientWidth, h = s.h ? s.h * Z : box.clientHeight;
    const round = s.snug ? Math.floor : Math.ceil, W = round(w / Z + (s.snug ? .01 : -.01)) + (s.over || 0), H = round(h / Z + (s.snug ? .01 : -.01)), d = dark();
    if (W < 4 || H < 4 || (!force && s.W === W && s.H === H && s.Z === Z)) return;
    Object.assign(s, { W, H, Z });
    s.cv.width = W; s.cv.height = H;
    s.cv.style.width = W * Z + 'px'; s.cv.style.height = H * Z + 'px';
    s.g = s.cv.getContext('2d');
    s.state = s.make(W, H, d);
    paint(s);
  }

  function paint(s) {
    if (!s.state) return;
    // lit va da 0 a 1 nel primo secondo in cui la scena è visibile: le fiamme si accendono
    s.lit = !moving() ? 1 : s.seen === undefined ? 0 : Math.min(1, (t - s.seen) / 13);
    const o = s.draw(s.state, t, s);
    s.g.clearRect(0, 0, s.W, s.H);
    s.g.drawImage(o.c || o, 0, 0);
  }

  const view = new IntersectionObserver(list => list.forEach(e => {
    const s = all.find(a => a.cv === e.target);
    if (!s) return;
    s.on = e.isIntersecting;
    if (s.on && s.seen === undefined && (e.intersectionRatio > .3 || e.boundingClientRect.top < innerHeight * .7)) s.seen = t;
  }), { threshold: [0, .15, .32, .6] });

  let wait;
  const fit = () => { clearTimeout(wait); wait = setTimeout(() => all.forEach(s => size(s)), 90); };
  const boxes = new ResizeObserver(fit);
  addEventListener('resize', () => { base(); fit(); });

  function add(cv, scene) {
    const s = { cv, on: true, ...scene };
    all.push(s);
    size(s);
    view.observe(cv);
    boxes.observe(cv.parentElement);
    return s;
  }
  // Toglie le scene uscite dalla pagina
  function sweep() {
    all = all.filter(s => s.cv.isConnected || (view.unobserve(s.cv), false));
  }
  const rebuild = () => all.forEach(s => size(s, true));
  const repaint = () => all.forEach(paint);

  function loop(now) {
    if (now - last > 83) {
      last = now;
      if (moving()) { t++; for (const s of all) if (s.on && !s.still) paint(s); }
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  // Lanterna: un alone caldo a gradini che schiarisce la scena sotto il puntatore
  const R = 56;
  let halo;
  function glow() {
    const P = new PX.Paint(R * 2, R * 2);
    for (let y = 0; y < R * 2; y++) for (let x = 0; x < R * 2; x++) {
      const f = 1 - Math.hypot(x - R + .5, y - R + .5) / R;
      if (f <= 0) continue;
      const l = Math.floor(f * f * (1.6 - .6 * f) * 6 + PX.bay(x, y) * .7 + .1) / 6;
      if (l > 0) P.p(x, y, `rgb(${118 * l | 0},${82 * l | 0},${40 * l | 0})`);
    }
    return P.c.toDataURL();
  }
  function lantern(box) {
    const area = document.createElement('i'), el = document.createElement('i'), from = box.closest('a') || box.closest('[data-light]') || box;
    area.className = 'lit';
    el.className = 'lantern';
    el.style.backgroundImage = `url(${halo ||= glow()})`;
    area.append(el);
    box.append(area);
    from.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch' || !moving()) return;
      const b = area.getBoundingClientRect(), z = css(box, '--z');
      const at = v => Math.round((v - R * z) / z) * z;
      el.style.transform = `translate(${at(e.clientX - b.left)}px,${at(e.clientY - b.top)}px)`;
      el.style.opacity = 1;
    }, { passive: true });
    from.addEventListener('pointerleave', () => { el.style.opacity = 0; });
  }

  return { add, sweep, rebuild, repaint, lantern, dark, moving, css, get t() { return t; } };
})();
