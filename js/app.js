// Menu e navigazione. Ogni sezione si registra con SECTIONS.push({ id, title, render(root, param) }).
// L'indirizzo è #sezione oppure #sezione/parametro, per esempio #gear/Ring1.
(function () {
  const nav = document.getElementById('nav');
  const main = document.getElementById('main');
  let current = null;

  function show(moveFocus) {
    const [id, param] = location.hash.slice(1).split('/');
    if (id === 'main') return; // link "Vai al contenuto"
    const section = SECTIONS.find(s => s.id === id) || SECTIONS[0];
    const same = section === current;
    current = section;
    nav.innerHTML = SECTIONS.map(s =>
      `<a href="#${s.id}"${s === section ? ' aria-current="page"' : ''}>${s.title}</a>`).join('');
    document.title = `${section.title} – Aion 2`;
    main.innerHTML = '';
    section.render(main, param);
    if (moveFocus) {
      main.focus({ preventScroll: true });
      if (!same || innerWidth < 900) scrollTo(0, 0);
    }
  }

  addEventListener('hashchange', () => show(true));
  show(false);
})();
