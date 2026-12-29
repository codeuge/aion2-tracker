// Prepara la cartella _site per GitHub Pages: pagine statiche più i dati del personaggio.
// Se il sito ufficiale non risponde, tiene i dati già pubblicati.
const fs = require('fs'), path = require('path');
const { readCharacter } = require('./official');
const LIVE = 'https://codeuge.github.io/aion2-tracker/data/character.json';
const OUT = path.join(__dirname, '_site');

(async () => {
  let data;
  try {
    data = await readCharacter(require('./character.config.json'));
    console.log(`Letti ${data.items.length} pezzi, ${data.items.filter(i => !i.detail).length} senza dettagli.`);
  } catch (e) {
    console.log(`::warning::Lettura non riuscita: ${e.message} Uso i dati già pubblicati.`);
    const res = await fetch(LIVE);
    if (!res.ok) throw new Error(`Nessun dato da pubblicare (${res.status}).`);
    data = await res.json();
  }
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(path.join(OUT, 'data'), { recursive: true });
  for (const p of ['index.html', 'css', 'js', 'sections', 'img', 'fonts', 'cursors'])
    fs.cpSync(path.join(__dirname, p), path.join(OUT, p), { recursive: true });
  fs.writeFileSync(path.join(OUT, 'data', 'character.json'), JSON.stringify(data));
})().catch(e => { console.error(e); process.exit(1); });
