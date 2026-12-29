(function () {
  const { esc, icon } = Character;
  const num = n => Number(n).toLocaleString('it-IT', { useGrouping: 'always' });
  const RACE = { 1: 'Elyos', 2: 'Asmodian' };

  function hero(data, controls) {
    const p = data.profile, gs = (data.stats || []).find(s => s.type === 'ItemLevel');
    const open = data.daevanion.reduce((n, b) => n + b.openNodeCount, 0), nodes = data.daevanion.reduce((n, b) => n + b.totalNodeCount, 0);
    const fact = (k, v) => `<div><dt>${k}</dt><dd>${v}</dd></div>`;
    return `<div class="hero">
      <div class="arch"><img src="${icon(p.profileImage)}" alt="Ritratto di ${esc(p.characterName)}" width="512" height="512"></div>
      <div class="who-is">
        <h1 class="name">${esc(p.characterName)}</h1>
        <p class="title">${esc(p.titleName)}</p>
        <dl class="big">${fact('Combat Power', num(p.combatPower))}${gs ? fact('Gear Score', num(gs.value)) : ''}</dl>
        <dl class="facts">
          ${fact('Classe', esc(p.className))}${fact('Livello', Number(p.characterLevel))}
          ${fact('Server', `${esc(p.serverName)}, ${esc(Character.region(data.region))}`)}${fact('Fazione', esc(RACE[p.raceId] || p.raceName))}
          ${nodes ? fact('Daevanion', `${num(open)} / ${num(nodes)}`) : ''}
          ${data.titles ? fact('Titoli', `${num(data.titles.owned)} / ${num(data.titles.total)}`) : ''}
        </dl>
        <p class="controls">${controls}</p>
      </div></div>`;
  }

  const meter = s => `<li><span>${esc(s.skill)}</span><b>${s.now} / ${s.target}</b>
    <i class="meter"><i style="--v:${Math.min(1, s.now / s.target)}"></i></i></li>`;

  function upgradeTile(data) {
    if (data.profile.className !== ARCANA.className) return `<p>La build salvata è per ${ARCANA.className}.</p>`;
    const r = Upgrade.analyse(data), left = r.skills.reduce((n, s) => n + Math.max(0, s.target - s.now), 0);
    return `<p>${left ? `Mancano <b>${left} livelli</b> alla build del video.` : 'Build del video raggiunta.'}</p>
      ${r.steps.length ? `<h3 class="gap">Prossimi passi</h3><ol class="next">${r.steps.slice(0, 3).map((s, i) => `<li>${i ? esc(Upgrade.title(s)) : `<mark>${esc(Upgrade.title(s))}</mark>`}</li>`).join('')}</ol>` : ''}
      <ul class="meters">${r.skills.slice(0, 4).map(meter).join('')}</ul>`;
  }
  function gearTile(data) {
    const items = data.items.filter(i => !/^Arcana/.test(i.slotPosName));
    const low = items.filter(i => i.detail && i.detail.maxEnchantLevel === 15 && i.enchantLevel < 15).sort((a, b) => a.enchantLevel - b.enchantLevel);
    return `<p>${items.length} pezzi equipaggiati. ${low.length ? `Da potenziare: ${low.slice(0, 3).map(i => `${esc(SLOT_NAME(i.slotPosName))} +${Number(i.enchantLevel)}`).join(', ')}.` : 'Tutti al potenziamento massimo.'}</p>
      <div class="icons">${items.slice(0, 18).map(i => `<img src="${icon(i.icon)}" alt="" width="44" height="44">`).join('')}</div>`;
  }
  const arcanaTile = () => `<p>Le sei carte della build ${ARCANA.className}, i bonus dei set e i livelli finali.</p>
    <div class="fan">${ARCANA.cards.map(c => `<span class="art"><img src="img/arcana/${c.id}.webp" alt=""><img class="frame" src="img/arcana/frame.webp" alt=""></span>`).join('')}</div>`;

  const tile = (id, title, body) => `<a class="tile t-${id}" href="#${id}"><h2>${title}</h2>${body}</a>`;

  function draw(box, data) {
    const gods = (data.stats || []).filter(s => /\[/.test(s.name));
    box.innerHTML = `<div class="tiles">
        ${tile('upgrade', 'Upgrade consigliati', upgradeTile(data))}
        ${tile('gear', 'Gear', gearTile(data))}
        ${tile('arcana', 'Arcana', arcanaTile())}
      </div>
      ${gods.length ? `<section><h2>Statistiche divine</h2><ul class="rows gods">${[...gods].sort((a, b) => b.value - a.value).map(s =>
        `<li><span>${esc(s.name)}<small>${(s.effects || []).map(esc).join(', ')}</small></span><b>${num(s.value)}</b></li>`).join('')}</ul></section>` : ''}`;
  }

  function render(root) { Character.mount(root, draw, hero); }
  SECTIONS.push({ id: 'home', title: 'Home', render });
})();
