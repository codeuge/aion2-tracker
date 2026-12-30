(() => {
  const { esc, icon } = Character;

  const change = e => `<li class="${e.bad ? 'miss' : 'ok'}"><span>${esc(e.skill)}</span><b>${e.from} → ${e.to}</b><small>${T('obiettivo', 'goal')} ${e.target}</small></li>`;

  function step(p, n) {
    const levels = Object.entries(p.card.skills).map(([s, t]) => `${s} +${t}`).join(', ');
    const title = Upgrade.title(p);
    let todo;
    if (p.action === 'improve') {
      todo = [p.enchant < 5 ? T(`Potenziala da +${p.enchant} a +5: ogni potenziamento aggiunge un livello a una skill.`, `Enhance it from +${p.enchant} to +5: each enhancement adds one level to a skill.`) : '',
        T(`${p.enchant < 5 ? 'Poi fai' : 'Fai'} il reroll finché ottieni ${levels}.`, `${p.enchant < 5 ? 'Then reroll' : 'Reroll'} until you get ${levels}.`)].filter(Boolean);
    } else {
      const names = Object.keys(p.card.skills), cost = p.card.free ? 8 : 11;
      todo = [T(`Craft mirato scegliendo ${names.join(', ')}: ${cost} milioni di Kina più i cristalli.`, `Targeted craft choosing ${names.join(', ')}: ${cost} million Kina plus the crystals.`),
        T(`Portala a +5 e fai il reroll fino a ${levels}.`, `Bring it to +5 and reroll until you get ${levels}.`)];
    }
    const drop = p.effect.filter(e => e.bad);
    return `<li class="step"><i class="n">${n}</i>
      <span class="art"><img src="img/arcana/${p.card.id}.webp" alt=""><img class="frame" src="img/arcana/frame.webp" alt=""></span>
      <div class="do"><h3>${n === 1 ? `<mark>${esc(title)}</mark>` : esc(title)}</h3>
        ${p.item ? `<p class="why">${T('Ora hai', 'You now have')} ${esc(p.item.name)} +${p.enchant}${p.reasons.length ? `: ${esc(p.reasons.join('; '))}` : ''}.</p>` : `<p class="why">${T('Lo slot è vuoto.', 'The slot is empty.')}</p>`}
        ${todo.map(t => `<p>${esc(t)}</p>`).join('')}</div>
      <div class="gain">${p.effect.length ? `<ul class="changes">${p.effect.map(change).join('')}</ul>` : `<p class="why">${T('Non cambia i livelli delle skill obiettivo, ma serve per il set e per i passi successivi.', 'It does not change the goal skill levels, but the set and the next steps need it.')}</p>`}
        ${drop.length ? `<p class="why">${T('In rosso le skill che scendono sotto l’obiettivo finché non completi gli altri passi.', 'In red, the skills that drop below the goal until you complete the other steps.')}</p>` : ''}</div></li>`;
  }

  function pieceTable(p, title) {
    return `<div class="scroll" tabindex="0" role="region" aria-label="${title}"><table class="bind"><thead><tr><th scope="col">${T('Pezzo', 'Piece')}</th>
      ${p.skills.map(s => `<th scope="col">${esc(s)}</th>`).join('')}</tr></thead><tbody>
      ${p.rows.map(r => `<tr><th scope="row"><a href="#gear/${r.slot}">${esc(SLOT_NAME(r.slot))}</a></th>${r.cells.map(c =>
        c === null ? `<td class="nil">${T('non serve', 'not needed')}</td>` : c ? '<td class="ok">+1</td>' : `<td class="miss">${T('manca', 'missing')}</td>`).join('')}</tr>`).join('')}
      </tbody></table></div>`;
  }

  // Una tacca per ogni livello: piene quelle raggiunte
  const meter = s => `<i class="meter" style="--n:${s.target};--v:${Math.min(s.now, s.target)}"><i></i></i>`;

  function draw(box, data) {
    if (data.profile.className !== ARCANA.className) {
      box.innerHTML = `<p class="notice">${T(`La build del video è per ${ARCANA.className}: questo personaggio è ${esc(data.profile.className)}, quindi non ci sono consigli.`, `The build from the video is for ${ARCANA.className}: this character is a ${esc(data.profile.className)}, so there is no advice.`)}</p>`;
      return;
    }
    const r = Upgrade.analyse(data);
    const left = r.skills.reduce((n, s) => n + Math.max(0, s.target - s.now), 0);
    const cell = (a, b) => `<td class="${a >= b ? 'ok' : ''}">${a} / ${b}</td>`;
    const pic = s => icon(data.skills.find(x => x.name === s.skill)?.icon);
    const [passive, active] = r.pieces;
    const ringNeed = r.skills.filter(s => active.skills.includes(s.skill) && s.cards > s.cardsTarget && s.gear < s.gearTarget).map(s => s.skill);
    box.innerHTML = `
      ${r.unread.length ? `<p class="notice error">${T('Non sono riuscito a leggere', 'I could not read')} ${esc(r.unread.map(SLOT_NAME).join(', '))}: ${T('i conti possono essere sbagliati. Prova ad aggiornare.', 'the numbers may be wrong. Try refreshing.')}</p>` : ''}
      <section class="part">${Scenes.torch}<h2>${left ? T(`Mancano ${left} livelli`, `${left} levels to go`) : T('Hai raggiunto la build del video', 'You reached the build from the video')}</h2>
        <p>${T('Ogni casella mostra il valore attuale e quello della build.', 'Each cell shows the current value and the one from the build.')}<span class="barnote"> ${T('Nella barra ogni tacca è un livello.', 'Each notch in the bar is one level.')}</span></p>
        <div class="scroll show" tabindex="0" role="region" aria-label="${T('Livelli attuali e obiettivo', 'Current levels and goal')}"><table class="levels now">
          <thead><tr><th scope="col">Skill</th><th scope="col">Base</th><th scope="col">Arcana</th><th scope="col">Gear</th><th scope="col">${T('Totale', 'Total')}</th></tr></thead>
          <tbody>${r.skills.map(s => `<tr${s.now >= s.target ? ' class="done"' : ''}><th scope="row"><img src="${pic(s)}" alt="" width="48" height="48">${esc(s.skill)}</th>${cell(s.base, s.baseTarget)}${cell(s.cards, s.cardsTarget)}${cell(s.gear, s.gearTarget)}
            <td class="total"><div><b>${s.now} / ${s.target}</b>${meter(s)}</div></td></tr>`).join('')}</tbody></table></div>
      </section>
      ${r.base.length ? `<section class="part">${Scenes.torch}<h2>${T('Prima di tutto: livelli base', 'First of all: base levels')}</h2><p>${T('Completa punti skill e Daevanion fino a 14:', 'Complete skill points and Daevanion up to 14:')} ${r.base.map(s => `${esc(s.skill)} ${s.base} → ${s.baseTarget}`).join(', ')}.</p></section>` : ''}
      <section class="part">${Scenes.torch}<h2>${T('Arcana, in ordine', 'Arcana, in order')}</h2>
        ${r.steps.length ? `<p>${T('Prima le carte che hai già e che basta migliorare, poi quelle da creare. L’ordine è calcolato per guadagnare il prima possibile i livelli che servono; i valori presumono che i passi precedenti siano completi.', 'First the cards you already have and only need to improve, then the ones to craft. The order is calculated to gain the levels you need as soon as possible; the values assume the previous steps are complete.')}</p>
        <ol class="steps">${r.steps.map((s, i) => step(s, i + 1)).join('')}</ol>` : `<p>${T('Le sei carte sono già quelle della build.', 'Your six cards already match the build.')}</p>`}
      </section>
      <section class="part">${Scenes.torch}<h2>${T('Soul bind dell’equipaggiamento', 'Equipment soul bind')}</h2>
        <p>${T('Da fare in parallelo alle carte. Ogni pezzo può dare +1 a ciascuna skill. Se le righe non bastano, dai la precedenza alle skill da sinistra a destra.', 'Do this alongside the cards. Each piece can give +1 to each skill. If there are not enough lines, prioritise the skills from left to right.')}</p>
        <div class="binds show"><div>${pieceTable(passive, T('Skill passive per pezzo', 'Passive skills by piece'))}</div>
        <div><h3>${T('Anelli', 'Rings')}</h3>
        ${ringNeed.length ? `<p>${esc(ringNeed.join(T(' e ', ' and ')))}: ${T('oggi i livelli arrivano dalle carte. Con le carte della build ne riceverai meno, quindi serviranno sugli anelli.', 'today the levels come from the cards. The build cards will give you fewer, so you will need them on the rings.')}</p>` : ''}
        ${pieceTable(active, T('Skill attive per anello', 'Active skills by ring'))}
        <p class="small">${T('Il video dà solo i totali (+10, e +9 per Impact Hit): la divisione in +1 per pezzo è dedotta. Completare tutto richiede pezzi con più righe di quelli Unique.', 'The video only gives the totals (+10, and +9 for Impact Hit): the split into +1 on each piece is inferred. Completing everything needs pieces with more lines than Unique ones.')}</p></div></div>
      </section>`;
  }

  function render(root) {
    root.innerHTML = Scenes.hall('upgrade', 'Upgrade', `
      <p class="lead">${T('I prossimi passi per arrivare alla <a href="#arcana">build Assassin del video</a>.', 'The next steps to reach the <a href="#arcana">Assassin build from the video</a>.')}</p>`) + '<div class="wrap content"></div>';
    Character.mount(root, draw);
  }
  SECTIONS.push({ id: 'upgrade', title: 'Upgrade', render });
})();
