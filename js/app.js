// Menu, navigazione, lingua, tema ed effetti. Ogni sezione si registra con SECTIONS.push({ id, title, render(root, param), go(param) }).
// L'indirizzo è #sezione oppure #sezione/parametro, per esempio #gear/Ring1.
// go(param), se c'è, aggiorna la sezione già aperta senza ridisegnarla tutta.
(() => {
  const root = document.documentElement;
  const [nav, main, langBtn, themeBtn, motionBtn] = ['nav', 'main', 'lang', 'theme', 'motion'].map(id => document.getElementById(id));
  let current = null;
  const save = (key, value) => { try { localStorage.setItem(key, value); } catch { /* resta fino alla chiusura */ } };
  const route = () => {
    const [id, param] = location.hash.slice(1).split('/');
    return { section: SECTIONS.find(s => s.id === id) || SECTIONS[0], param };
  };

  function finish() {
    Tips.scan(main);
    Stage.sweep();
    Scenes.mount(main);
    Effects.reveal();
    Effects.count();
    Effects.scrolled();
  }
  function show({ section, param }) {
    current = section;
    document.body.dataset.page = section.id;
    document.title = `${section.title} – Aion 2`;
    nav.innerHTML = SECTIONS.map(s => `<a href="#${s.id}"${s === section ? ' aria-current="page"' : ''}>${s.title}</a>`).join('');
    main.innerHTML = '';
    section.render(main, param);
    finish();
  }

  // Cambio di vista: dissolvenza. Con tutti gli effetti, dalla Home si entra nella stanza scelta
  function change(run, door) {
    if (!document.startViewTransition || !Effects.any()) return run();
    const zoom = Effects.all() && door;
    if (zoom) door.style.viewTransitionName = 'room';
    const v = document.startViewTransition(() => {
      if (zoom) door.style.viewTransitionName = '';
      run();
      const hall = zoom && main.querySelector('.hall .view');
      if (hall) hall.style.viewTransitionName = 'room';
    });
    v.finished.finally(() => { const hall = main.querySelector('.hall .view'); if (hall) hall.style.viewTransitionName = ''; });
  }

  addEventListener('hashchange', () => {
    if (location.hash === '#main') return;
    const to = route();
    if (to.section === current && current.go?.(to.param)) return;
    change(() => { show(to); main.focus({ preventScroll: true }); scrollTo({ top: 0, behavior: 'instant' }); },
      main.querySelector(`.room[href="#${to.section.id}"] .view`));
  });
  document.addEventListener('drawn', finish);

  // Tema: di notte il tema scuro, all'alba quello chiaro
  function themeLabel() {
    const name = Stage.dark() ? T('scuro', 'dark') : T('chiaro', 'light'), what = T('Tema', 'Theme');
    themeBtn.innerHTML = `${what}<span>: ${name}</span>`;
    themeBtn.setAttribute('aria-label', `${what}: ${name}`);
    themeBtn.title = Stage.dark() ? T('Passa al tema chiaro', 'Switch to the light theme') : T('Passa al tema scuro', 'Switch to the dark theme');
    document.querySelector('meta[name="theme-color"]').content = Stage.dark() ? '#0b1213' : '#ccd2c4';
  }
  themeBtn.addEventListener('click', () => change(() => {
    root.dataset.theme = Stage.dark() ? 'light' : 'dark';
    save('aion2-theme', root.dataset.theme);
    themeLabel();
    Scenes.rock();
    Stage.rebuild();
  }));

  // Effetti: spenti, ridotti, tutti
  const NEXT = { off: 'calm', calm: 'on', on: 'off' };
  function motionLabel() {
    const m = root.dataset.motion, what = T('Effetti', 'Effects');
    const name = { off: T('spenti', 'off'), calm: T('ridotti', 'reduced'), on: T('tutti', 'all') }[m];
    motionBtn.innerHTML = `${what}<span>: ${name}</span>`;
    motionBtn.setAttribute('aria-label', `${what}: ${name}`);
    motionBtn.title = { off: T('Riaccendi le scene', 'Turn the scenes back on'), calm: T('Attiva anche parallasse, zoom e carte inclinate', 'Also turn on parallax, zoom and tilting cards'),
      on: T('Ferma tutte le animazioni', 'Stop all animations') }[m];
  }
  motionBtn.addEventListener('click', () => {
    root.dataset.motion = NEXT[root.dataset.motion];
    save('aion2-motion', root.dataset.motion);
    motionLabel();
    show(route()); // ripete le animazioni d'ingresso, così si vede subito la differenza
  });

  // Lingua: ridisegna la sezione aperta e resta nello stesso punto della pagina
  function langLabel() {
    langBtn.innerHTML = ['it', 'en'].map(l => `<i${l === root.lang ? ' class="on"' : ''}>${l.toUpperCase()}</i>`).join('');
    langBtn.setAttribute('aria-label', T('IT EN, lingua: italiano. Passa all’inglese', 'IT EN, language: English. Switch to Italian'));
    langBtn.title = T('Switch to English', 'Passa all’italiano');
  }
  langBtn.addEventListener('click', () => change(() => {
    const y = scrollY;
    Lang.set(Lang.en() ? 'it' : 'en');
    save('aion2-lang', root.lang);
    langLabel();
    themeLabel();
    motionLabel();
    show(route());
    scrollTo({ top: y, behavior: 'instant' });
  }));

  langLabel();
  themeLabel();
  motionLabel();
  show(route());
})();
