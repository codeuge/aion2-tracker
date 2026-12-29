(function () {
  const A = window.ARCANA;
  const fmt = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const total = g => g.base + g.rings + g.gear +
    A.cards.reduce((sum, c) => sum + (c.skills[g.skill] || 0), 0);
  const plus = n => n ? `+${n}` : '<span class="nil">–</span>';

  const BOOK = '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 1h9l1 1v11H3l-1-1z"/><path class="plus" d="M7 4v5M4.5 6.5h5"/></svg>';

  // Riproduce la carta e il pannello dell'oggetto come nel gioco
  function card(c) {
    const set = A.sets[c.set], item = `${c.name} of ${set.suffix}`;
    const stats = Object.entries(c.stat)
      .map(([s, n]) => `<li><span>${s}</span><span>${n ?? ''}</span></li>`).join('');
    const skills = Object.entries(c.skills)
      .map(([s, n]) => `<li>${BOOK}<span class="skill">${s}</span><span>Lv. +${n}</span></li>`).join('') +
      (c.free ? `<li class="free">${BOOK}<span>Skill a scelta</span><span>Lv. +1</span></li>` : '');
    return `<article class="card">
      <div class="art" role="img" aria-label="Carta +5 ${item}">
        <img src="img/arcana/${c.id}.webp" alt=""><img class="frame" src="img/arcana/frame.webp" alt="">
      </div>
      <div class="panel">
        <p class="type">${c.name} Item Level 90(+5)</p>
        <h3>+5 ${item}</h3>
        <p class="enhance"><span>Enhance Level</span><span>+5 <em>(MAX)</em></span></p>
        <h4>Equipped Effect</h4>
        <ul>${stats}${skills}</ul>
        <p class="note">${c.note}${c.force ? ' Probabile craft forzato.' : ''}
          <a href="${A.source.url}&t=${c.time}s" target="_blank" rel="noopener"
             aria-label="${c.name} nel video, minuto ${fmt(c.time)}">Video ${fmt(c.time)}</a></p>
      </div>
    </article>`;
  }

  function setBox(key) {
    const s = A.sets[key], cards = A.cards.filter(c => c.set === key);
    return `<div class="setbox ${key}"><h3>${cards.length} × ${s.name}</h3>
      <p>${cards.map(c => c.name).join(', ')}</p>
      <ul class="effects">${s.effects.map(([n, t]) => `<li><i class="gem"><b>${n}</b></i><span>${t}</span></li>`).join('')}</ul></div>`;
  }

  function table() {
    const head = A.cards.map(c => `<th scope="col">${c.name}</th>`).join('');
    const body = A.goals.map(g => `<tr><th scope="row">${g.skill}</th>
      <td>${g.base}</td><td>${plus(g.rings)}</td>
      ${A.cards.map(c => `<td class="${c.skills[g.skill] ? c.set : ''}">${plus(c.skills[g.skill])}</td>`).join('')}
      <td>${plus(g.gear)}</td><td class="total">${total(g)}</td></tr>`).join('');
    return `<div class="scroll" tabindex="0" role="region" aria-label="Tabella dei livelli delle skill">
      <table><thead><tr><th scope="col">Skill</th><th scope="col">Base</th><th scope="col">Anelli</th>
      ${head}<th scope="col">Gear</th><th scope="col">Totale</th></tr></thead><tbody>${body}</tbody></table></div>`;
  }

  function render(root) {
    root.innerHTML = `
      <div class="intro">
        <h1>Arcana</h1>
        <p class="lead">Setup PvE di fine stagione per ${A.className}, ${A.season}: quattro carte Punishing Overture e due Protected Soul.</p>
        <p class="src">Dal video di ${A.source.author} (${A.source.date}):
          <a href="${A.source.url}" target="_blank" rel="noopener">${A.source.title}</a>. Grafica delle carte © NCSOFT: illustrazioni via <a href="https://metabot.gg/en/aion-2/arcana" target="_blank" rel="noopener">metabot.gg</a>, cornice ricavata dal video.</p>
      </div>

      <section><h2>Bonus dei set</h2>
        <div class="sets">${Object.keys(A.sets).map(setBox).join('')}</div>
        <p class="small">Il testo completo dell’effetto a 4 pezzi viene da metabot.gg, perché nel video è troncato.</p>
      </section>

      <section><h2>Le sei carte</h2>
        <p>Mostrate al potenziamento massimo, +5, con i livelli da ottenere su ogni skill.</p>
        <div class="cards">${A.cards.map(card).join('')}</div>
      </section>

      <section><h2>Livelli finali delle skill</h2>
        <p>Le prime quattro vanno alzate il più possibile. Per le altre basta raggiungere la soglia: 20 per Heart Gore, Insignia Explosion e Ambush, 16 per Storm Rampage. Savage Roar 16 non è necessaria, ma arriva quasi gratis.</p>
        ${table()}
        <p class="small">Base 14: 10 punti skill più 4 dalla Daevanion. La colonna Gear richiede i soul bind giusti. Impact Hit si ferma a +9 perché sui pantaloni servono altre statistiche: Damage Tolerance, Perfect Chance e Attack Increase.</p>
      </section>

      <section><h2>Cosa cambia nella ${A.season}</h2>
        <dl>
          <dt>Tre nuovi set</dt>
          <dd>Punishing Overture, Protected Soul e Indomitable Dedication. Sostituiscono i vecchi perché danno più statistica divina: il Chalice passa da 25 a 30 Time, cioè circa +0,5% Combat Speed.</dd>
          <dt>Craft mirato</dt>
          <dd>Con Mysterious Crystal e Kina puoi scegliere set, carta e fino a quattro skill. Nel video il costo in Kina è 8 milioni con tre skill scelte e 11 milioni con quattro.</dd>
          <dt>Reroll dei livelli</dt>
          <dd>Con due cristalli e un po’ di Kina ridistribuisci i livelli tra le skill già presenti sulla carta.</dd>
        </dl>
      </section>`;
  }

  SECTIONS.push({ id: 'arcana', sprite: 'card', title: 'Arcana', render, total });
})();
