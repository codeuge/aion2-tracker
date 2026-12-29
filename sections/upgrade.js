(() => {
  const { esc, icon } = Character;

  const change = e => `<li class="${e.bad ? 'miss' : 'ok'}"><span>${esc(e.skill)}</span><b>${e.from} → ${e.to}</b><small>obiettivo ${e.target}</small></li>`;

  function step(p, n) {
    const levels = Object.entries(p.card.skills).map(([s, t]) => `${s} +${t}`).join(', ');
    const title = Upgrade.title(p);
    let todo;
    if (p.action === 'improve') {
      todo = [p.enchant < 5 ? `Potenziala da +${p.enchant} a +5: ogni potenziamento aggiunge un livello a una skill.` : '',
        `${p.enchant < 5 ? 'Poi fai' : 'Fai'} il reroll finché ottieni ${levels}.`].filter(Boolean);
    } else {
      const names = Object.keys(p.card.skills), cost = p.card.free ? 8 : 11;
      todo = [`Craft mirato scegliendo ${names.join(', ')}: ${cost} milioni di Kina più i cristalli.`,
        `Portala a +5 e fai il reroll fino a ${levels}.`];
    }
    const drop = p.effect.filter(e => e.bad);
    return `<li class="step"><i class="n">${n}</i>
      <span class="art"><img src="img/arcana/${p.card.id}.webp" alt=""><img class="frame" src="img/arcana/frame.webp" alt=""></span>
      <div class="do"><h3>${n === 1 ? `<mark>${esc(title)}</mark>` : esc(title)}</h3>
        ${p.item ? `<p class="why">Ora hai ${esc(p.item.name)} +${p.enchant}${p.reasons.length ? `: ${esc(p.reasons.join('; '))}` : ''}.</p>` : '<p class="why">Lo slot è vuoto.</p>'}
        ${todo.map(t => `<p>${esc(t)}</p>`).join('')}</div>
      <div class="gain">${p.effect.length ? `<ul class="changes">${p.effect.map(change).join('')}</ul>` : '<p class="why">Non cambia i livelli delle skill obiettivo, ma serve per il set e per i passi successivi.</p>'}
        ${drop.length ? '<p class="why">In rosso le skill che scendono sotto l’obiettivo finché non completi gli altri passi.</p>' : ''}</div></li>`;
  }

  function pieceTable(p, title) {
    return `<div class="scroll" tabindex="0" role="region" aria-label="${title}"><table class="bind"><thead><tr><th scope="col">Pezzo</th>
      ${p.skills.map(s => `<th scope="col">${esc(s)}</th>`).join('')}</tr></thead><tbody>
      ${p.rows.map(r => `<tr><th scope="row"><a href="#gear/${r.slot}">${esc(SLOT_NAME(r.slot))}</a></th>${r.cells.map(c =>
        c === null ? '<td class="nil">non serve</td>' : c ? '<td class="ok">+1</td>' : '<td class="miss">manca</td>').join('')}</tr>`).join('')}
      </tbody></table></div>`;
  }

  // Una tacca per ogni livello: piene quelle raggiunte
  const meter = s => `<i class="meter" style="--n:${s.target};--v:${Math.min(s.now, s.target)}"><i></i></i>`;

  function draw(box, data) {
    if (data.profile.className !== ARCANA.className) {
      box.innerHTML = `<p class="notice">La build del video è per ${ARCANA.className}: questo personaggio è ${esc(data.profile.className)}, quindi non ci sono consigli.</p>`;
      return;
    }
    const r = Upgrade.analyse(data);
    const left = r.skills.reduce((n, s) => n + Math.max(0, s.target - s.now), 0);
    const cell = (a, b) => `<td class="${a >= b ? 'ok' : ''}">${a} / ${b}</td>`;
    const pic = s => icon(data.skills.find(x => x.name === s.skill)?.icon);
    const [passive, active] = r.pieces;
    const ringNeed = r.skills.filter(s => active.skills.includes(s.skill) && s.cards > s.cardsTarget && s.gear < s.gearTarget).map(s => s.skill);
    box.innerHTML = `
      ${r.unread.length ? `<p class="notice error">Non sono riuscito a leggere ${esc(r.unread.map(SLOT_NAME).join(', '))}: i conti possono essere sbagliati. Prova ad aggiornare.</p>` : ''}
      <section class="part">${Scenes.torch}<h2>${left ? `Mancano ${left} livelli` : 'Hai raggiunto la build del video'}</h2>
        <p>Ogni casella mostra il valore attuale e quello della build.<span class="barnote"> Nella barra ogni tacca è un livello.</span></p>
        <div class="scroll show" tabindex="0" role="region" aria-label="Livelli attuali e obiettivo"><table class="levels now">
          <thead><tr><th scope="col">Skill</th><th scope="col">Base</th><th scope="col">Arcana</th><th scope="col">Gear</th><th scope="col">Totale</th></tr></thead>
          <tbody>${r.skills.map(s => `<tr${s.now >= s.target ? ' class="done"' : ''}><th scope="row"><img src="${pic(s)}" alt="" width="48" height="48">${esc(s.skill)}</th>${cell(s.base, s.baseTarget)}${cell(s.cards, s.cardsTarget)}${cell(s.gear, s.gearTarget)}
            <td class="total"><div><b>${s.now} / ${s.target}</b>${meter(s)}</div></td></tr>`).join('')}</tbody></table></div>
      </section>
      ${r.base.length ? `<section class="part">${Scenes.torch}<h2>Prima di tutto: livelli base</h2><p>Completa punti skill e Daevanion fino a 14: ${r.base.map(s => `${esc(s.skill)} ${s.base} → ${s.baseTarget}`).join(', ')}.</p></section>` : ''}
      <section class="part">${Scenes.torch}<h2>Arcana, in ordine</h2>
        ${r.steps.length ? `<p>Prima le carte che hai già e che basta migliorare, poi quelle da creare. L’ordine è calcolato per guadagnare il prima possibile i livelli che servono; i valori presumono che i passi precedenti siano completi.</p>
        <ol class="steps">${r.steps.map((s, i) => step(s, i + 1)).join('')}</ol>` : '<p>Le sei carte sono già quelle della build.</p>'}
      </section>
      <section class="part">${Scenes.torch}<h2>Soul bind dell’equipaggiamento</h2>
        <p>Da fare in parallelo alle carte. Ogni pezzo può dare +1 a ciascuna skill. Se le righe non bastano, dai la precedenza alle skill da sinistra a destra.</p>
        <div class="binds show"><div>${pieceTable(passive, 'Skill passive per pezzo')}</div>
        <div><h3>Anelli</h3>
        ${ringNeed.length ? `<p>${esc(ringNeed.join(' e '))}: oggi i livelli arrivano dalle carte. Con le carte della build ne riceverai meno, quindi serviranno sugli anelli.</p>` : ''}
        ${pieceTable(active, 'Skill attive per anello')}
        <p class="small">Il video dà solo i totali (+10, e +9 per Impact Hit): la divisione in +1 per pezzo è dedotta. Completare tutto richiede pezzi con più righe di quelli Unique.</p></div></div>
      </section>`;
  }

  function render(root) {
    root.innerHTML = Scenes.hall('upgrade', 'Upgrade', `
      <p class="lead">I prossimi passi per arrivare alla <a href="#arcana">build Assassin del video</a>.</p>`) + '<div class="wrap content"></div>';
    Character.mount(root, draw);
  }
  SECTIONS.push({ id: 'upgrade', title: 'Upgrade', render });
})();
