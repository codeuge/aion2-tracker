// Legge la scheda pubblica di un personaggio da aion2.plaync.com.
// Usato dal server locale (server.js) e da GitHub Actions (build.js).
const OFFICIAL = process.env.AION_BASE || 'https://aion2.plaync.com';
const GAP = Number(process.env.AION_GAP ?? 250); // pausa tra due richieste, ms
const REGIONS = ['naw', 'nae', 'eu', 'as', 'la'];

const wait = ms => new Promise(r => setTimeout(r, ms));
class Fail extends Error { constructor(status, msg) { super(msg); this.status = status; } }

async function getJson(base, pathname, params) {
  const url = `${base}${pathname}?${new URLSearchParams(params)}`;
  let res;
  try { res = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(15000) }); }
  catch { throw new Fail(502, 'Il sito ufficiale non risponde. Riprova tra poco.'); }
  if (res.status === 429) throw new Fail(429, 'Il sito ufficiale chiede di rallentare. Riprova tra qualche minuto.');
  if (res.status !== 200) throw new Fail(502, `Il sito ufficiale ha risposto con il codice ${res.status}.`);
  try { return await res.json(); }
  catch { throw new Fail(502, 'Il sito ufficiale ha cambiato formato: la lettura va aggiornata.'); }
}

async function readCharacter({ region, serverId, characterId }) {
  if (!REGIONS.includes(region) || !/^\d{1,6}$/.test(serverId) || typeof characterId !== 'string' ||
      !/^[\w+/=-]{8,100}$/.test(characterId)) throw new Fail(400, 'Personaggio non valido.');
  const who = { characterId, serverId, region, lang: 'en-US' };
  const info = await getJson(OFFICIAL, '/api/character/info', who);
  await wait(GAP);
  const eq = await getJson(OFFICIAL, '/api/character/equipment', who);
  const list = eq.equipment?.equipmentList;
  if (!Array.isArray(list) || !info.profile) throw new Fail(502, 'Il sito ufficiale ha cambiato formato: la lettura va aggiornata.');
  const items = new Array(list.length);
  let next = 0;
  const reader = async () => { // tre letture alla volta, con una pausa tra l'una e l'altra
    while (next < list.length) {
      const n = next++, it = list[n];
      await wait(GAP);
      let detail = null;
      try {
        detail = await getJson(OFFICIAL, '/api/character/equipment/item',
          { ...who, id: it.id, enchantLevel: it.enchantLevel, slotPos: it.slotPos });
      } catch (e) { if (e.status === 429) { next = list.length; throw e; } } // il singolo pezzo resta senza dettagli
      items[n] = { ...it, detail };
    }
  };
  await Promise.all([reader(), reader(), reader()]);
  if (items.length && items.every(i => !i.detail)) throw new Fail(502, 'Il sito ufficiale non ha dato i dettagli dei pezzi.');
  return { fetched: Date.now(), region, serverId, characterId, profile: info.profile,
    daevanion: info.daevanion?.boardList || [], skills: eq.skill?.skillList || [], items,
    stats: (info.stat?.statList || []).map(s => ({ type: s.type, name: s.name, value: s.value, effects: s.statSecondList || [] })),
    titles: info.title ? { owned: info.title.ownedCount, total: info.title.totalCount } : null };
}

module.exports = { readCharacter, getJson, Fail, REGIONS };
