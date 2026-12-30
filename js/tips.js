// Descrizioni delle statistiche: compaiono passando il mouse, con la tastiera (Tab, poi le frecce) o toccandole.
// scan() riconosce da solo i nomi presenti in Stats: righe "nome valore", dati, tabelle e nomi dentro le frasi.
// Dove il nome non è scritto si mette a mano, per esempio data-stat="${T('Potenziamento', 'Enhancement')}".
window.Tips = (() => {
  // Un nome dentro una frase, insieme al suo valore: "+5% Restoration", "Ambush +4", "Item Level 86(+27)"
  const NUM = '[+-]?\\d+(?:[.,]\\d+)*%?', NAMED = new RegExp(`((?:${NUM} )?${Stats.names.source}(?: ${NUM}(?:\\(\\+\\d+\\))?)?)`, 'g');
  const ROW = 'li:has(> span + b)', SKIP = `a, button, summary, h1, h2, h3, h4, th, td, dt, .label, ${ROW}, [data-stat]:not(li)`;
  const main = document.getElementById('main'), bar = document.getElementById('bar');
  const tip = document.createElement('div'), title = document.createElement('b'), text = document.createElement('span');
  tip.id = 'tip';
  tip.setAttribute('role', 'tooltip');
  tip.append(title, text);
  document.body.append(tip);

  const set = (el, name) => { if (name && !el.dataset.stat) el.dataset.stat = name; };
  const label = el => { const s = el.textContent.trim(); return Stats.about(s) && s; };
  const first = el => el.textContent.match(Stats.names)?.[0];
  const group = el => el.closest('.candles') || el.closest('ul, ol, dl, table, p');

  function scan(root) {
    if (on && !on.isConnected) hide();
    root.querySelectorAll(ROW).forEach(li => { const [name, value] = li.querySelectorAll(':scope > span, :scope > b'); set(li, label(name) || first(name) || first(value)); });
    root.querySelectorAll('dt').forEach(dt => set(dt.parentElement, label(dt)));
    root.querySelectorAll('th').forEach(th => set(th, label(th)));
    // Una cella vale quanto la sua colonna o, se la colonna non è una statistica, quanto la riga
    root.querySelectorAll('tbody td').forEach(td =>
      set(td, td.closest('table').tHead.rows[0].cells[td.cellIndex].dataset.stat || td.parentElement.cells[0].dataset.stat));
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), found = [];
    while (walk.nextNode()) if (walk.currentNode.data.match(Stats.names) && !walk.currentNode.parentElement.closest(SKIP)) found.push(walk.currentNode);
    for (const node of found) node.replaceWith(...node.data.split(NAMED).map((part, i, parts) => {
      if (i % 3 !== 1) return i % 3 ? '' : part;
      const el = document.createElement('span');
      el.textContent = part;
      el.dataset.stat = parts[i + 1];
      return el;
    }));
    // Da tastiera ogni gruppo è una sola fermata: dentro ci si muove con le frecce
    const seen = new Set();
    root.querySelectorAll('[data-stat]').forEach(el => {
      if (el.closest('a')) return;
      el.tabIndex = seen.has(group(el)) ? -1 : 0;
      seen.add(group(el));
    });
  }

  let on = null, from, timer; // voce descritta, posizione orizzontale del puntatore
  function place() {
    const r = (on.matches('.candles li') ? on.querySelector('b') : on).getBoundingClientRect(), roof = bar.getBoundingClientRect().bottom;
    if (r.bottom < roof || r.top > innerHeight) return hide();
    // Sopra la voce; se non c'è posto sotto, altrimenti dove ce n'è di più, senza uscire dallo schermo
    const h = tip.offsetHeight, above = r.top - h - 10, below = r.bottom + 10;
    const top = above > roof ? above : below + h < innerHeight ? below : Math.max(12, r.top - roof > innerHeight - r.bottom ? above : innerHeight - h - 12);
    tip.style.left = `${Math.max(12, Math.min((from ?? r.left + 24) - 24, innerWidth - tip.offsetWidth - 12))}px`;
    tip.style.top = `${top}px`;
  }
  function show(el, x) {
    clearTimeout(timer);
    if (el === on) return;
    on?.removeAttribute('aria-describedby');
    on = el;
    from = x;
    title.textContent = el.dataset.stat;
    text.textContent = Stats.about(el.dataset.stat);
    el.setAttribute('aria-describedby', 'tip');
    tip.classList.add('open');
    place();
  }
  function hide() {
    clearTimeout(timer);
    on?.removeAttribute('aria-describedby');
    on = null;
    tip.classList.remove('open');
  }

  const stat = e => { const el = e.target.closest?.('[data-stat]'); return main.contains(el) ? el : null; };
  // Una piccola attesa evita lampi attraversando la pagina; da una voce all'altra il passaggio è immediato
  addEventListener('pointerover', e => {
    if (e.pointerType === 'touch') return;
    const el = stat(e);
    clearTimeout(timer);
    if (el && on) show(el, e.clientX);
    else timer = el ? setTimeout(show, 120, el, e.clientX) : setTimeout(hide, 60);
  });
  document.documentElement.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') hide(); });
  addEventListener('pointerup', e => {
    if (e.pointerType !== 'touch') return;
    const el = stat(e);
    if (el && el !== on && !el.closest('a')) show(el, e.clientX); else hide();
  });
  let keyed = null; // voce raggiunta da tastiera: solo da lì le frecce cambiano voce, altrimenti scorrono la pagina
  addEventListener('focusin', e => {
    keyed = e.target.matches('[data-stat]:focus-visible') ? e.target : null;
    if (keyed) show(keyed);
  });
  addEventListener('focusout', e => { if (e.target === on) hide(); });
  addEventListener('keydown', e => {
    if (e.key === 'Escape') return hide();
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!step || !keyed) return;
    // Nelle tabelle su e giù restano nella colonna
    const row = /Up|Down/.test(e.key) && keyed.closest('tr'), list = [...group(keyed).querySelectorAll('[data-stat]')];
    const next = row ? row.closest('table').rows[row.rowIndex + step]?.cells[keyed.cellIndex] : list[list.indexOf(keyed) + step];
    if (!next?.dataset.stat) return;
    e.preventDefault();
    keyed.tabIndex = -1;
    next.tabIndex = 0;
    next.focus();
  });
  addEventListener('scroll', () => { if (on) place(); }, { passive: true });
  addEventListener('resize', hide);
  return { scan };
})();
