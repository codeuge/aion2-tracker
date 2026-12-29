// Server locale del sito: serve le pagine e legge la scheda pubblica del personaggio
// da aion2.plaync.com. Ascolta solo su questo PC. Avvio: avvia.cmd oppure "node server.js".
const http = require('http'), fs = require('fs'), path = require('path');
const { exec } = require('child_process');
const { readCharacter, getJson, Fail, REGIONS } = require('./official');

const PORT = Number(process.env.PORT) || 4173;
const SEARCH = process.env.AION_SEARCH || 'https://api-search.plaync.com';
const SAVE = path.join(process.env.AION_DATA || path.join(__dirname, 'data'), 'character.json');
const COOLDOWN = Number(process.env.AION_COOLDOWN ?? 60000); // attesa tra due aggiornamenti, ms
const PUBLIC = /^\/(index\.html|(css|js|sections|img|fonts|cursors)\/[\w./-]+)$/;
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };

async function search(q) {
  const region = q.get('region'), name = (q.get('name') || '').trim();
  if (!REGIONS.includes(region) || !name || name.length > 40) throw new Fail(400, 'Indica regione e nome del personaggio.');
  const r = await getJson(SEARCH, '/aion2global/search/v2/character',
    { keyword: name, page: 1, size: 20, region, localeInfo: 'en-US' });
  return (r.list || []).map(c => ({ region, characterId: decodeURIComponent(c.characterId),
    name: c.name.replace(/<[^>]*>/g, ''), level: c.level, serverId: c.serverId, serverName: c.serverName }));
}

let busy = false, last = 0;
async function refresh({ region, serverId, characterId }) {
  if (busy) throw new Fail(409, 'Aggiornamento già in corso.');
  const left = Math.ceil((last + COOLDOWN - Date.now()) / 1000);
  if (left > 0) throw new Fail(429, `Dati appena letti. Riprova tra ${left} secondi.`);
  busy = true;
  try {
    const data = await readCharacter({ region, serverId, characterId });
    fs.mkdirSync(path.dirname(SAVE), { recursive: true });
    fs.writeFileSync(SAVE + '.tmp', JSON.stringify(data));
    fs.renameSync(SAVE + '.tmp', SAVE);
    last = Date.now();
    return data;
  } finally { busy = false; }
}

function body(req) {
  return new Promise((ok, no) => {
    let s = '';
    req.on('data', d => { s += d; if (s.length > 2000) { no(new Fail(413, 'Richiesta troppo lunga.')); req.destroy(); } });
    req.on('end', () => { try { ok(JSON.parse(s)); } catch { no(new Fail(400, 'Richiesta non valida.')); } });
    req.on('error', no);
  });
}

const server = http.createServer(async (req, res) => {
  const json = (status, data) => {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(data));
  };
  try {
    // Solo richieste da questo sito, non da altre pagine aperte nel browser
    const hosts = [`localhost:${PORT}`, `127.0.0.1:${PORT}`];
    if (!hosts.includes(req.headers.host)) throw new Fail(403, 'Accesso negato.');
    const origin = req.headers.origin;
    if (origin && !hosts.some(h => origin === `http://${h}`)) throw new Fail(403, 'Accesso negato.');
    const url = new URL(req.url, `http://${req.headers.host}`);

    if (url.pathname === '/api/search' && req.method === 'GET') return json(200, await search(url.searchParams));
    if (url.pathname === '/api/character' && req.method === 'GET')
      return json(200, fs.existsSync(SAVE) ? JSON.parse(fs.readFileSync(SAVE, 'utf8')) : null);
    if (url.pathname === '/api/refresh' && req.method === 'POST') {
      if (!/^application\/json/.test(req.headers['content-type'] || '')) throw new Fail(415, 'Richiesta non valida.');
      return json(200, await refresh(await body(req)));
    }
    const p = url.pathname === '/' ? '/index.html' : url.pathname;
    const file = path.join(__dirname, p);
    if (req.method !== 'GET' || !PUBLIC.test(p) || p.includes('..') || !fs.existsSync(file)) throw new Fail(404, 'Non trovato.');
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    fs.createReadStream(file).pipe(res);
  } catch (e) {
    if (!e.status) console.error(e);
    if (!res.headersSent) json(e.status || 500, { error: e.status ? e.message : 'Errore interno del server locale.' });
  }
});

const open = () => { if (process.argv.includes('--open')) exec(`start "" http://localhost:${PORT}`); };
server.on('error', e => {
  if (e.code === 'EADDRINUSE') { console.log(`La porta ${PORT} è occupata: probabilmente il sito è già avviato.`); open(); }
  else console.error(e.message);
  process.exitCode = 1;
});
server.listen(PORT, '127.0.0.1', () => {
  console.log(`Sito attivo su http://localhost:${PORT}\nChiudi questa finestra per fermarlo.`);
  open();
});
