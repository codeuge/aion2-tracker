// Menu, navigazione e tema. Ogni sezione si registra con SECTIONS.push({ id, title, render(root, param) }).
// L'indirizzo è #sezione oppure #sezione/parametro, per esempio #gear/Ring1.
(function () {
  const root = document.documentElement;
  const nav = document.getElementById('nav');
  const main = document.getElementById('main');
  const toggle = document.getElementById('theme');
  let current = null;
  document.querySelectorAll('[data-sprite]').forEach(el => { el.innerHTML = Sprites.svg(el.dataset.sprite); });

  // Dissolvenza tra una vista e l'altra, dove il browser la supporta
  const fade = run => document.startViewTransition && !Effects.calm() ? document.startViewTransition(run) : run();

  function show(moveFocus) {
    const [id, param] = location.hash.slice(1).split('/');
    const section = SECTIONS.find(s => s.id === id) || SECTIONS[0];
    const same = section === current && moveFocus;
    current = section;
    nav.innerHTML = SECTIONS.map(s =>
      `<a href="#${s.id}"${s === section ? ' aria-current="page"' : ''}>${Sprites.svg(s.sprite)}<span>${s.menu || s.title}</span></a>`).join('');
    document.title = `${section.title} – Aion 2`;
    main.className = `page-${section.id}${same ? ' same' : ''}`;
    Scene.set(document.getElementById('scene'), section.id);
    main.innerHTML = '';
    section.render(main, param);
    if (moveFocus) {
      main.focus({ preventScroll: true });
      if (!same || innerWidth < 900) scrollTo({ top: 0, behavior: 'instant' });
    }
    Effects.reveal();
  }

  function label() {
    const next = root.dataset.theme === 'dark' ? 'chiaro' : 'scuro';
    toggle.setAttribute('aria-label', `Passa al tema ${next}`);
    toggle.title = `Tema ${next}`;
  }
  toggle.addEventListener('click', () => fade(() => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('aion2-theme', root.dataset.theme); } catch { /* resta fino alla chiusura */ }
    label();
    Scene.rebuild();
  }));

  // Interruttore degli effetti e avviso per chi ha le animazioni spente nel sistema
  const motion = document.getElementById('motion'), tip = document.getElementById('motion-tip');
  let chosen; try { chosen = localStorage.getItem('aion2-motion'); } catch { /* nessuna scelta salvata */ }
  function setMotion(value) {
    root.dataset.motion = value;
    try { localStorage.setItem('aion2-motion', value); } catch { /* resta fino alla chiusura */ }
    tip.hidden = true;
    motionLabel();
    show(false); // ripete le animazioni d'ingresso, così si vede subito l'effetto
  }
  function motionLabel() {
    const on = root.dataset.motion === 'on'; 
    motion.setAttribute('aria-pressed', on);
    motion.title = on ? 'Effetti attivi' : root.dataset.motion === 'calm' ? 'Effetti ridotti' : 'Effetti spenti';
  }
  motion.addEventListener('click', () => setMotion(root.dataset.motion === 'on' ? 'off' : 'on')); 
  tip.addEventListener('click', e => { if (e.target.dataset.tip) setMotion(e.target.dataset.tip); });
  tip.hidden = !!chosen || root.dataset.motion === 'on';
  motionLabel();

  addEventListener('hashchange', () => { if (location.hash !== '#main') fade(() => show(true)); });
  label();
  show(false);
  Scene.set(document.getElementById('road'), 'road');
})();
