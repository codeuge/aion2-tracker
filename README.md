# aion2-tracker

Sito personale per Aion 2: build Arcana Assassin (Season 2), equipaggiamento del personaggio e upgrade consigliati.

**Sito:** https://codeuge.github.io/aion2-tracker/

- **Online:** GitHub Actions legge la scheda pubblica del personaggio ogni 6 ore e ripubblica il sito. Per farlo subito: *Actions → Aggiorna e pubblica → Run workflow*. Il personaggio è in `character.config.json`.
- **In locale:** `avvia.cmd` (serve Node.js 22 o successivo).

Build dal video di [Krix Domi](https://www.youtube.com/watch?v=W53-Zm5Llrc). Progetto amatoriale, non affiliato a NCSOFT. Aion 2, i suoi nomi e le sue immagini sono di NCSOFT.

Il sito è in italiano e in inglese (`js/lang.js`). Le descrizioni di statistiche e skill (`js/stats.js`) sono in inglese i testi originali del gioco, in italiano la loro traduzione non ufficiale. Fonti: [metabot.gg](https://metabot.gg/en/aion-2/stats) e [wikily.gg](https://wikily.gg/aion-2/stats).

Pixel art originale, disegnata in codice: il castello in `js/castle.js`, le stanze in `js/rooms.js`, torce, candele e cornici in `js/scenes.js`.
Caratteri: Grenze (con l’aggiunta delle lettere cirilliche uguali a quelle latine) e Ysabeau Office, licenza SIL OFL (testi in `fonts/`).
