// Personaggio letto dal sito ufficiale: in locale tramite server.js, su GitHub Pages dal file
// data/character.json che GitHub Actions riscrive a ogni pubblicazione.
// Usato da Home, Gear e Upgrade.
window.Character = (() => {
  const REGIONS = { eu: ['Europa', 'Europe'], naw: ['NA West', 'NA West'], nae: ['NA East', 'NA East'], as: ['Asia', 'Asia'], la: ['America Latina', 'Latin America'] };
  const region = r => REGIONS[r] ? T(...REGIONS[r]) : r;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const icon = u => /^https:\/\/(assets\.playnccdn|profileimg\.plaync)\.com\//.test(u || '') ? esc(u) : '';
  const num = Lang.num;
  const LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname);
  const WORKFLOW = 'https://github.com/codeuge/aion2-tracker/actions/workflows/pages.yml';
  let data; // undefined = non ancora letto, null = nessun personaggio
  let paint = () => {}, busy = false; // paint ridisegna la sezione aperta

  // Il server locale e la lettura del sito ufficiale rispondono in italiano
  const SERVER = [[/^Il sito ufficiale non risponde/, 'The official site is not responding. Try again shortly.'], [/chiede di rallentare/, 'The official site asks to slow down. Try again in a few minutes.'],
    [/ha risposto con il codice (\d+)/, 'The official site answered with code $1.'], [/ha cambiato formato/, 'The official site changed format: the reader needs an update.'],
    [/^Personaggio non valido/, 'Invalid character.'], [/non ha dato i dettagli/, 'The official site did not give the details of the pieces.'], [/^Indica regione/, 'Enter the region and the name of the character.'],
    [/già in corso/, 'An update is already running.'], [/^Dati appena letti.*?(\d+) secondi/, 'Data just read. Try again in $1 seconds.'], [/^/, 'Unexpected error.']];
  const translate = text => {
    if (!Lang.en()) return text;
    const [re, en] = SERVER.find(([re]) => re.test(text)), m = text.match(re);
    return en.replace('$1', m[1] ?? '');
  };

  // Messaggio in fondo allo schermo. Sparisce da solo, tranne durante un'attesa (keep)
  const toast = document.getElementById('status');
  let hide;
  function say(text, { bad, keep } = {}) {
    clearTimeout(hide);
    toast.textContent = text;
    toast.classList.toggle('error', !!bad);
    if (text && !keep) hide = setTimeout(say, bad ? 15000 : 6000, '');
  }

  async function api(url, options) {
    let res, body;
    try { res = await fetch(url, options); body = await res.json(); }
    catch { throw new Error(LOCAL ? T('Il programma locale non risponde. Avvialo con avvia.cmd e ricarica la pagina.', 'The local program is not responding. Start it with avvia.cmd and reload the page.')
      : T('Non riesco a caricare i dati del personaggio. Riprova tra poco.', 'I can’t load the character data. Try again shortly.')); }
    if (!res.ok) throw new Error(translate(body.error || 'Errore imprevisto.'));
    return body;
  }
  const update = c => api('/api/refresh', { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ region: c.region, serverId: String(c.serverId), characterId: c.characterId }) });

  const lock = () => document.querySelectorAll('.who button').forEach(b => { b.disabled = busy; });

  // Riempie .who con i dati del personaggio (head) e .content con la sezione (draw).
  // head(data, pulsanti, data di lettura) può essere omesso: restano solo questi due.
  // head.bare(html) incornicia ciò che si vede quando il personaggio non c'è
  async function mount(root, draw, head = (d, buttons, when) => `<div class="controls"><span>${T('Dati del', 'Data from')} ${when.join(', ')}</span> ${buttons}</div>`) {
    const who = root.querySelector('.who'), content = root.querySelector('.content');
    const alive = () => who.isConnected, bare = head.bare || (html => html);
    if (location.protocol === 'file:') {
      who.innerHTML = bare(`<p class="notice">${T('Per leggere il personaggio apri il sito con <b>avvia.cmd</b>, nella cartella del sito.', 'To read the character, open the site with <b>avvia.cmd</b>, in the site folder.')}</p>`);
      return;
    }
    if (data === undefined) {
      who.innerHTML = bare(`<p class="loading">${T('Carico il personaggio…', 'Loading the character…')}</p>`);
      try { data = await api(LOCAL ? '/api/character' : 'data/character.json', { cache: 'no-cache' }); }
      catch (e) { if (alive()) who.innerHTML = bare(`<p class="notice error" role="alert">${esc(e.message)}</p>`); return; }
      if (!alive()) return;
    }
    paint = () => {
      if (!alive()) return;
      const p = data?.profile;
      const when = [{ dateStyle: T('short', 'medium') }, { timeStyle: 'short' }].map(o => Lang.date(data?.fetched, o));
      const chooser = !LOCAL ? '' : `<details${p ? '' : ' class="first" open'}><summary>${p ? T('Cambia personaggio', 'Change character') : T('Scegli il personaggio', 'Choose the character')}</summary>
          <div class="pick"><form><label>${T('Regione', 'Region')} <select name="region">${Object.keys(REGIONS).map(k =>
            `<option value="${k}"${k === data?.region ? ' selected' : ''}>${region(k)}</option>`).join('')}</select></label>
          <label>${T('Nome', 'Name')} <input name="name" required maxlength="40" autocomplete="off"></label>
          <button class="btn">${T('Cerca', 'Search')}</button></form><div class="found"></div></div></details>`;
      const buttons = (LOCAL ? `<button type="button" class="btn" data-do="refresh">${T('Aggiorna', 'Refresh')}</button>`
        : `<a class="btn" href="${WORKFLOW}" target="_blank" rel="noopener">${T('Aggiorna su GitHub', 'Refresh on GitHub')}</a>`) + chooser;
      who.innerHTML = p ? head(data, buttons, when) : bare(`<div class="controls">${chooser || T('Nessun personaggio salvato.', 'No saved character.')}</div>`);
      content.innerHTML = '';
      if (p) draw(content, data);
      lock();
      document.dispatchEvent(new Event('drawn'));
    };
    paint();

    async function load(c) {
      if (busy) return;
      busy = true; lock();
      say(T('Leggo la scheda dal sito ufficiale: ci vogliono circa 20 secondi.', 'Reading the profile from the official site: it takes about 20 seconds.'), { keep: true });
      try { data = await update(c); busy = false; paint(); say(T('Dati aggiornati.', 'Data updated.')); }
      catch (e) { busy = false; lock(); say(e.message, { bad: true }); }
    }
    who.addEventListener('click', e => { if (e.target.dataset.do === 'refresh') load(data); });
    who.addEventListener('submit', async e => {
      e.preventDefault();
      const f = new FormData(e.target), found = who.querySelector('.found');
      say(T('Cerco…', 'Searching…'), { keep: true });
      try {
        const list = await api('/api/search?' + new URLSearchParams(f));
        say(list.length ? '' : T('Nessun personaggio con questo nome in questa regione.', 'No character with this name in this region.'));
        found.innerHTML = list.map((c, n) => `<button type="button" class="btn" data-n="${n}">${esc(c.name)}, ${esc(c.serverName)}, ${T('livello', 'level')} ${Number(c.level)}</button>`).join('');
        found.onclick = ev => { const c = list[ev.target.dataset.n]; if (c) load(c); };
      } catch (err) { say(err.message, { bad: true }); }
    });
  }

  // Pezzi (senza le carte Arcana) sotto il potenziamento massimo, dal più indietro
  const gear = d => d.items.filter(i => !/^Arcana/.test(i.slotPosName));
  const isLow = i => !!i.detail && i.enchantLevel < i.detail.maxEnchantLevel;
  const low = d => gear(d).filter(isLow).sort((a, b) => a.enchantLevel / a.detail.maxEnchantLevel - b.enchantLevel / b.detail.maxEnchantLevel);
  return { mount, esc, icon, num, gear, low, isLow, region };
})();
