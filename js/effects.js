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

  // Scia: braci quadrate che salgono e si spengono, allineate alla griglia dei pixel
  const PX = 3, HOT = ['#fff2b8', '#ffd05e', '#f28c32', '#c7432b', '#7a2430'];
  const canvas = document.createElement('canvas');
  canvas.id = 'trail';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);
  const ctx = canvas.getContext('2d');
  let bits = [], running = false, lx = 0, ly = 0;
  const size = () => { canvas.width = Math.ceil(innerWidth / PX); canvas.height = Math.ceil(innerHeight / PX); canvas.style.width = canvas.width * PX + 'px'; canvas.style.height = canvas.height * PX + 'px'; };
  size();
  addEventListener('resize', size);
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    bits = bits.filter(b => ++b.age < b.life);
    for (const b of bits) {
      b.x += b.vx; b.y += b.vy; b.vy -= .012;
      ctx.fillStyle = HOT[Math.floor(b.age / b.life * HOT.length)];
      const s = b.age < b.life * .35 ? 2 : 1;
      ctx.fillRect(Math.round(b.x), Math.round(b.y), s, s);
    }
    running = bits.length > 0;
    if (running) requestAnimationFrame(draw);
  }
  function spark(x, y, n, force) {
    for (let i = 0; i < n; i++) bits.push({ x: x / PX, y: y / PX, vx: (Math.random() - .5) * force, vy: (Math.random() - .5) * force, age: 0, life: 16 + Math.random() * 22 });
    if (!running) { running = true; requestAnimationFrame(draw); }
  }
  addEventListener('pointermove', e => {
    if (calm() || e.pointerType !== 'mouse' || Math.hypot(e.clientX - lx, e.clientY - ly) < 7) return;
    lx = e.clientX; ly = e.clientY;
    spark(lx + 4, ly + 4, 2, .35);
  }, { passive: true });
  addEventListener('pointerdown', e => { if (!calm() && e.pointerType === 'mouse') spark(e.clientX, e.clientY, 14, 1.8); }, { passive: true });
  return { reveal, calm };
})();
