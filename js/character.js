// Personaggio letto dal sito ufficiale: in locale tramite server.js, su GitHub Pages dal file
// data/character.json che GitHub Actions riscrive a ogni pubblicazione.
// Usato da Home, Gear e Upgrade.
window.Character = (() => {
  const REGIONS = { eu: 'Europa', naw: 'NA West', nae: 'NA East', as: 'Asia', la: 'America Latina' };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const icon = u => /^https:\/\/(assets\.playnccdn|profileimg\.plaync)\.com\//.test(u || '') ? esc(u) : '';
  const num = n => Number(n).toLocaleString('it-IT', { useGrouping: 'always' });
  const LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname);
  const WORKFLOW = 'https://github.com/codeuge/aion2-tracker/actions/workflows/pages.yml';
  let data; // undefined = non ancora letto, null = nessun personaggio
  let paint = () => {}, busy = false; // paint ridisegna la sezione aperta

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
    catch { throw new Error(LOCAL ? 'Il programma locale non risponde. Avvialo con avvia.cmd e ricarica la pagina.' : 'Non riesco a caricare i dati del personaggio. Riprova tra poco.'); }
    if (!res.ok) throw new Error(body.error || 'Errore imprevisto.');
    return body;
  }
  const update = c => api('/api/refresh', { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ region: c.region, serverId: String(c.serverId), characterId: c.characterId }) });

  const lock = () => document.querySelectorAll('.who button').forEach(b => { b.disabled = busy; });

  // Riempie .who con i dati del personaggio (head) e .content con la sezione (draw).
  // head(data, pulsanti, data di lettura) può essere omesso: restano solo questi due.
  // head.bare(html) incornicia ciò che si vede quando il personaggio non c'è
  async function mount(root, draw, head = (d, buttons, when) => `<div class="controls"><span>Dati del ${when.join(', ')}</span> ${buttons}</div>`) {
    const who = root.querySelector('.who'), content = root.querySelector('.content');
    const alive = () => who.isConnected, bare = head.bare || (html => html);
    if (location.protocol === 'file:') {
      who.innerHTML = bare('<p class="notice">Per leggere il personaggio apri il sito con <b>avvia.cmd</b>, nella cartella del sito.</p>');
      return;
    }
    if (data === undefined) {
      who.innerHTML = bare('<p class="loading">Carico il personaggio…</p>');
      try { data = await api(LOCAL ? '/api/character' : 'data/character.json', { cache: 'no-cache' }); }
      catch (e) { if (alive()) who.innerHTML = bare(`<p class="notice error" role="alert">${esc(e.message)}</p>`); return; }
      if (!alive()) return;
    }
    paint = () => {
      if (!alive()) return;
      const p = data?.profile;
      const when = [{ dateStyle: 'short' }, { timeStyle: 'short' }].map(o => new Date(data?.fetched).toLocaleString('it-IT', o));
      const chooser = !LOCAL ? '' : `<details${p ? '' : ' class="first" open'}><summary>${p ? 'Cambia personaggio' : 'Scegli il personaggio'}</summary>
          <div class="pick"><form><label>Regione <select name="region">${Object.entries(REGIONS).map(([k, v]) =>
            `<option value="${k}"${k === data?.region ? ' selected' : ''}>${v}</option>`).join('')}</select></label>
          <label>Nome <input name="name" required maxlength="40" autocomplete="off"></label>
          <button class="btn">Cerca</button></form><div class="found"></div></div></details>`;
      const buttons = (LOCAL ? '<button type="button" class="btn" data-do="refresh">Aggiorna</button>'
        : `<a class="btn" href="${WORKFLOW}" target="_blank" rel="noopener">Aggiorna su GitHub</a>`) + chooser;
      who.innerHTML = p ? head(data, buttons, when) : bare(`<div class="controls">${chooser || 'Nessun personaggio salvato.'}</div>`);
      content.innerHTML = '';
      if (p) draw(content, data);
      lock();
      document.dispatchEvent(new Event('drawn'));
    };
    paint();

    async function load(c) {
      if (busy) return;
      busy = true; lock();
      say('Leggo la scheda dal sito ufficiale: ci vogliono circa 20 secondi.', { keep: true });
      try { data = await update(c); busy = false; paint(); say('Dati aggiornati.'); }
      catch (e) { busy = false; lock(); say(e.message, { bad: true }); }
    }
    who.addEventListener('click', e => { if (e.target.dataset.do === 'refresh') load(data); });
    who.addEventListener('submit', async e => {
      e.preventDefault();
      const f = new FormData(e.target), found = who.querySelector('.found');
      say('Cerco…', { keep: true });
      try {
        const list = await api('/api/search?' + new URLSearchParams(f));
        say(list.length ? '' : 'Nessun personaggio con questo nome in questa regione.');
        found.innerHTML = list.map((c, n) => `<button type="button" class="btn" data-n="${n}">${esc(c.name)}, ${esc(c.serverName)}, livello ${Number(c.level)}</button>`).join('');
        found.onclick = ev => { const c = list[ev.target.dataset.n]; if (c) load(c); };
      } catch (err) { say(err.message, { bad: true }); }
    });
  }

  // Pezzi (senza le carte Arcana) sotto il potenziamento massimo, dal più indietro
  const gear = d => d.items.filter(i => !/^Arcana/.test(i.slotPosName));
  const isLow = i => !!i.detail && i.enchantLevel < i.detail.maxEnchantLevel;
  const low = d => gear(d).filter(isLow).sort((a, b) => a.enchantLevel / a.detail.maxEnchantLevel - b.enchantLevel / b.detail.maxEnchantLevel);
  return { mount, esc, icon, num, gear, low, isLow, region: r => REGIONS[r] || r };
})();
