// Effetti: comparsa allo scorrimento, avanzamento pagina, carte inclinate, scia del cursore.
// Si accendono e spengono con l'interruttore Effetti (data-motion su <html>).
window.Effects = (function () {
  const calm = () => document.documentElement.dataset.motion !== 'on';

  // Comparsa: nasconde solo ciò che è sotto lo schermo, così nulla resta invisibile all'apertura
  const seen = new IntersectionObserver(list => list.forEach(e => {
    if (e.isIntersecting) { e.target.classList.remove('wait'); seen.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  function reveal() {
    if (calm()) return;
    document.querySelectorAll('main .card, main .step, main .tile, main section:not(:has(.card, .step, .tile, section))').forEach(el => {
      if (el.dataset.seen) return;
      el.dataset.seen = '1';
      if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('wait'); seen.observe(el); }
    });
  }
  document.addEventListener('drawn', reveal);

  // Filo di avanzamento sotto il menu
  const bar = document.getElementById('progress');
  let queued = false;
  const progress = () => {
    queued = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(progress); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);

  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return { reveal, calm };

  // Le carte Arcana si inclinano verso il puntatore
  let art = null;
  const flat = () => { if (art) { art.style.removeProperty('--rx'); art.style.removeProperty('--ry'); art = null; } };
  addEventListener('pointermove', e => {
    const el = calm() ? null : e.target.closest?.('.card .art');
    if (el !== art) flat();
    if (!el) return;
    art = el;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - .5) * 16}deg`);
    el.style.setProperty('--rx', `${(.5 - (e.clientY - r.top) / r.height) * 12}deg`);
  }, { passive: true });

  // Scia: un tratto che si assottiglia e svanisce, come il filo di una lama
  const LIFE = 260, WIDTH = 5;
  const canvas = document.createElement('canvas');
  canvas.id = 'trail';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);
  const ctx = canvas.getContext('2d');
  let points = [], running = false, color = '';
  const size = () => { canvas.width = innerWidth * devicePixelRatio; canvas.height = innerHeight * devicePixelRatio; };
  size();
  addEventListener('resize', size);

  function draw() {
    const now = performance.now();
    points = points.filter(p => now - p.t < LIFE);
    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    ctx.strokeStyle = color;
    ctx.lineCap = 'round';
    for (let i = 1; i < points.length; i++) {
      const k = 1 - (now - points[i].t) / LIFE;
      ctx.globalAlpha = k * .6;
      ctx.lineWidth = Math.max(.4, k * WIDTH);
      ctx.beginPath();
      ctx.moveTo(points[i - 1].x, points[i - 1].y);
      ctx.lineTo(points[i].x, points[i].y);
      ctx.stroke();
    }
    running = points.length > 0;
    if (running) requestAnimationFrame(draw);
  }
  addEventListener('pointermove', e => {
    if (calm() || e.pointerType !== 'mouse') return;
    points.push({ x: e.clientX, y: e.clientY, t: performance.now() });
    if (!running) {
      running = true;
      color = getComputedStyle(document.documentElement).getPropertyValue('--accent');
      requestAnimationFrame(draw);
    }
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { points = []; });
  return { reveal, calm };
})();
