// Personaggio letto dal sito ufficiale: in locale tramite server.js, su GitHub Pages dal file
// data/character.json che GitHub Actions riscrive a ogni pubblicazione.
// Usato dalle sezioni Gear e Upgrade.
window.Character = (function () {
  const REGIONS = { eu: 'Europa', naw: 'NA West', nae: 'NA East', as: 'Asia', la: 'America Latina' };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const icon = u => /^https:\/\/(assets\.playnccdn|profileimg\.plaync)\.com\//.test(u || '') ? esc(u) : '';
  const LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname);
  const WORKFLOW = 'https://github.com/codeuge/aion2-tracker/actions/workflows/pages.yml';
  let data; // undefined = non ancora letto, null = nessun personaggio

  async function api(url, options) {
    let res, body;
    try { res = await fetch(url, options); body = await res.json(); }
    catch { throw new Error(LOCAL ? 'Il programma locale non risponde. Avvialo con avvia.cmd e ricarica la pagina.' : 'Non riesco a caricare i dati del personaggio. Riprova tra poco.'); }
    if (!res.ok) throw new Error(body.error || 'Errore imprevisto.');
    return body;
  }
  const update = c => api('/api/refresh', { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ region: c.region, serverId: String(c.serverId), characterId: c.characterId }) });

  // Scrive in root la barra del personaggio e, sotto, il contenuto della sezione
  // head(data, comandi) sostituisce la barra standard (lo usa la Home)
  async function mount(root, draw, head) {
    root.insertAdjacentHTML('beforeend', '<div class="who"></div><div class="content"></div>');
    const who = root.querySelector('.who'), content = root.querySelector('.content');
    if (location.protocol === 'file:') {
      who.innerHTML = '<p class="notice">Per leggere il personaggio apri il sito con <b>avvia.cmd</b>, nella cartella del sito.</p>';
      return;
    }
    if (data === undefined) {
      who.innerHTML = '<p class="notice">Carico il personaggio…</p>';
      try { data = await api(LOCAL ? '/api/character' : 'data/character.json', { cache: 'no-cache' }); }
      catch (e) { who.innerHTML = `<p class="notice error" role="alert">${esc(e.message)}</p>`; return; }
    }
    paint();

    function paint() {
      const p = data?.profile;
      const when = `Dati del ${new Date(data?.fetched).toLocaleString('it-IT', { dateStyle: 'short', timeStyle: 'short' })}`;
      const controls = `<span>${when}</span> ${LOCAL ? '<button type="button" data-do="refresh">Aggiorna</button>'
        : `<a class="btn" href="${WORKFLOW}" target="_blank" rel="noopener">Aggiorna su GitHub</a>`}`;
      who.innerHTML = (!p ? '' : head ? head(data, controls) : `<div class="whobar">
          <img src="${icon(p.profileImage)}" alt="" width="52" height="52">
          <p><b class="name">${esc(p.characterName)}</b><span>${esc(p.className)}, ${esc(p.serverName)}</span></p>
          <p class="controls">${controls}</p></div>`) +
        (!LOCAL ? '' : `<details${p ? '' : ' open'}><summary>${p ? 'Cambia personaggio' : 'Scegli il personaggio'}</summary>
          <form><label>Regione <select name="region">${Object.entries(REGIONS).map(([k, v]) =>
            `<option value="${k}"${k === data?.region ? ' selected' : ''}>${v}</option>`).join('')}</select></label>
          <label>Nome <input name="name" required maxlength="40" autocomplete="off"></label>
          <button>Cerca</button></form><div class="found"></div></details>`) + `
        <p class="status" role="status"></p>`;
      content.innerHTML = '';
      if (p) draw(content, data);
      document.dispatchEvent(new Event('drawn'));
    }
    const say = (t, bad) => { const s = who.querySelector('.status'); s.textContent = t; s.classList.toggle('error', !!bad); };

    async function load(c) {
      who.querySelectorAll('button').forEach(b => b.disabled = true);
      say('Leggo la scheda dal sito ufficiale: ci vogliono circa 20 secondi.');
      try { data = await update(c); paint(); say('Dati aggiornati.'); }
      catch (e) { who.querySelectorAll('button').forEach(b => b.disabled = false); say(e.message, true); }
    }
    who.addEventListener('click', e => { if (e.target.dataset.do === 'refresh') load(data); });
    who.addEventListener('submit', async e => {
      e.preventDefault();
      const f = new FormData(e.target), found = who.querySelector('.found');
      say('Cerco…');
      try {
        const list = await api('/api/search?' + new URLSearchParams(f));
        say(list.length ? '' : 'Nessun personaggio con questo nome in questa regione.');
        found.innerHTML = list.map((c, n) => `<button type="button" data-n="${n}">${esc(c.name)}, ${esc(c.serverName)}, livello ${Number(c.level)}</button>`).join('');
        found.onclick = ev => { const c = list[ev.target.dataset.n]; if (c) load(c); };
      } catch (err) { say(err.message, true); }
    });
  }
  return { mount, esc, icon, region: r => REGIONS[r] || r };
})();
