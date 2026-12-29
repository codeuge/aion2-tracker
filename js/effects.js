// Effetti, regolati da data-motion su <html>:
//   on   = tutti;
//   calm = senza grandi movimenti (parallasse, zoom, carte inclinate): di serie se il sistema ha le animazioni spente;
//   off  = tutto fermo.
window.Effects = (() => {
  const root = document.documentElement;
  const mode = () => root.dataset.motion;
  const all = () => mode() === 'on', any = () => mode() !== 'off';

  // Comparsa allo scorrimento: nasconde solo ciò che è ancora sotto lo schermo
  const PARTS = 'main .room, main .card, main .step, main .candles li, main .part > h2, main .part > .show';
  const seen = new IntersectionObserver(list => list.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.remove('wait');
    seen.unobserve(e.target);
  }), { rootMargin: '0px 0px -7% 0px' });
  function reveal() {
    if (!any()) return;
    document.querySelectorAll(PARTS).forEach(el => {
      if (el.dataset.seen) return;
      el.dataset.seen = '1';
      if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('wait'); seen.observe(el); }
    });
  }

  // I numeri grandi salgono fino al loro valore
  const rise = new IntersectionObserver(list => list.forEach(e => {
    if (!e.isIntersecting) return;
    rise.unobserve(e.target);
    const el = e.target, end = Number(el.dataset.count), final = el.textContent, start = performance.now();
    el.style.minWidth = el.offsetWidth + 'px';
    const step = now => {
      const k = Math.min(1, (now - start) / 750), v = Math.round(end * (1 - (1 - k) ** 3));
      el.textContent = k < 1 ? v.toLocaleString('it-IT', { useGrouping: 'always' }) : final;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }));
  function count() {
    document.querySelectorAll('main [data-count]:not([data-up])').forEach(el => { el.dataset.up = ''; if (any()) rise.observe(el); });
  }

  // Il menu diventa pieno appena si scorre; sotto, un filo mostra a che punto sei della pagina
  const bar = document.getElementById('bar'), line = document.getElementById('progress');
  let queued = false;
  function scrolled() {
    queued = false;
    const solid = scrollY > 24, room = document.body.dataset.page !== 'home', max = root.scrollHeight - innerHeight;
    bar.classList.toggle('solid', solid);
    bar.classList.toggle('night', room && !solid);
    line.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
  }
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(scrolled); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);

  // Parallasse del castello
  let aim = 0, eye = 0;
  const sight = () => { if (!all()) return null; eye += (aim - eye) * .14; return { x: eye, scroll: Math.min(scrollY, 900) / 3 }; };

  const api = { mode, any, all, reveal, count, scrolled, sight };
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return api;

  // Le carte Arcana si inclinano verso il puntatore
  let art = null;
  const flat = () => { if (art) { art.style.removeProperty('--rx'); art.style.removeProperty('--ry'); art = null; } };
  addEventListener('pointermove', e => {
    aim = e.clientX / innerWidth - .5;
    const el = all() ? e.target.closest?.('.card .art') : null;
    if (el !== art) flat();
    if (!el) return;
    art = el;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - .5) * 16}deg`);
    el.style.setProperty('--rx', `${(.5 - (e.clientY - r.top) / r.height) * 12}deg`);
  }, { passive: true });

  // Scia del cursore: di notte scintille che salgono, di giorno petali che cadono
  const NIGHT = ['#fff6d0', '#ffdf8a', '#f7a94a', '#d9652f', '#8f3426'], DAY = ['#c08077', '#a0625d', '#7d4a4a', '#a0625d', '#c08077'];
  const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
  canvas.id = 'trail';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);
  let bits = [], running = false, lx = 0, ly = 0, z = 3, then = 0;
  function size() {
    z = Stage.css(root, '--z') || 2;
    canvas.width = Math.ceil(innerWidth / z); canvas.height = Math.ceil(innerHeight / z);
    canvas.style.width = canvas.width * z + 'px'; canvas.style.height = canvas.height * z + 'px';
  }
  size();
  addEventListener('resize', size);
  function draw(now) {
    // passo a tempo fisso: stessa velocità a 60 o 144 Hz
    if (now - then < 15) { requestAnimationFrame(draw); return; }
    then = now;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const night = Stage.dark(), colors = night ? NIGHT : DAY;
    bits = bits.filter(b => ++b.age < b.life);
    for (const b of bits) {
      b.x += b.vx + (night ? 0 : Math.sin(b.age / 7 + b.life) * .12); b.y += b.vy; b.vy += night ? -.012 : .006;
      ctx.fillStyle = colors[Math.floor(b.age / b.life * colors.length)];
      const s = b.age < b.life * .4 ? 2 : 1, turn = Math.sin(b.age / 5 + b.life) > 0; // il petalo gira cadendo
      ctx.fillRect(Math.round(b.x), Math.round(b.y), night || !turn ? s : s + 1, night || turn ? s : s + 1);
    }
    running = bits.length > 0;
    if (running) requestAnimationFrame(draw);
  }
  function spark(x, y, n, force) {
    for (let i = 0; i < n; i++) bits.push({ x: x / z, y: y / z, vx: (Math.random() - .5) * force, vy: (Math.random() - .5) * force, age: 0, life: 18 + Math.random() * 26 });
    if (!running) { running = true; requestAnimationFrame(draw); }
  }
  // Lungo tutto il tragitto: in un gesto veloce gli eventi sono lontani tra loro. Un salto enorme è un rientro nella pagina
  addEventListener('pointermove', e => {
    if (!any() || e.pointerType !== 'mouse') return;
    const dx = e.clientX - lx, dy = e.clientY - ly, d = Math.hypot(dx, dy);
    if (d < 8) return;
    const n = d > 500 ? 1 : Math.ceil(d / 9);
    for (let i = 1; i <= n; i++) spark(lx + dx * i / n + 5, ly + dy * i / n + 5, 1, .35);
    lx = e.clientX; ly = e.clientY;
  }, { passive: true });
  addEventListener('pointerdown', e => { if (any() && e.pointerType === 'mouse') spark(e.clientX, e.clientY, 14, 1.8); }, { passive: true });
  return api;
})();
