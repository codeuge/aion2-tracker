(() => {
  const { esc, icon, num, gear, low } = Character;
  const RACE = { 1: 'Elyos', 2: 'Asmodian' };
  const build = d => d.profile.className === ARCANA.className ? Upgrade.analyse(d) : null;
  const sum = (list, key) => list.reduce((n, x) => n + x[key], 0);

  // Ritratto, nome e numeri, sopra la scena del castello
  function hero(data, buttons, when) {
    const p = data.profile, gs = (data.stats || []).find(s => s.type === 'ItemLevel'), r = build(data);
    const big = (k, v) => `<div><dt>${k}</dt><dd data-count="${Number(v)}">${num(v)}</dd></div>`;
    const fact = (k, a, b) => `<div><dt>${k}</dt><dd>${a} <small>${b}</small></dd></div>`;
    const nodes = sum(data.daevanion || [], 'totalNodeCount');
    const left = r && r.skills.reduce((n, s) => n + Math.max(0, s.target - s.now), 0);
    return `<div class="id">
      <div class="niche"><div><img src="${icon(p.profileImage)}" alt="${T('Ritratto di', 'Portrait of')} ${esc(p.characterName)}" width="512" height="512"></div><canvas data-scene="niche"></canvas></div>
      <div class="bio">
        <h1 style="--n:${Math.max(1, [...String(p.characterName)].length)}">${esc(p.characterName)}</h1>
        <p class="sub"><b>${esc(p.titleName)}</b><br>${T(`${esc(p.className)} di livello ${Number(p.characterLevel)}`, `Level ${Number(p.characterLevel)} ${esc(p.className)}`)}, ${esc(RACE[p.raceId] || p.raceName)}<br>Server ${esc(p.serverName)}, ${esc(Character.region(data.region))}</p>
        <dl class="big">${big('Combat Power', p.combatPower)}${gs ? big('Gear Score', gs.value) : ''}</dl>
      </div>
      <dl class="facts">
        ${r ? fact(T('Alla build mancano', 'Build gap'), left, left === 1 ? T('livello', 'level') : T('livelli', 'levels')) : ''}
        ${nodes ? fact('Daevanion', num(sum(data.daevanion, 'openNodeCount')), `/ ${num(nodes)}`) : ''}
        ${data.titles ? fact(T('Titoli', 'Titles'), num(data.titles.owned), `/ ${num(data.titles.total)}`) : ''}
        ${fact(T('Dati del', 'Data from'), when[0], when[1])}
      </dl>
      <div class="act">${r ? `<a class="go" href="#upgrade">${r.steps.length ? `<span>${T('Prossimo passo', 'Next step')}</span> ${esc(Upgrade.title(r.steps[0]))}` : T('Le sei carte della build sono complete', 'All six cards of the build are complete')}</a>` : ''}
        <div class="controls">${buttons}</div></div>
    </div>`;
  }

  hero.bare = html => `<h1 style="--n:6">Aion 2</h1>${html}`;

  const line = (a, b, stat) => `<li${stat ? ` data-stat="${stat}"` : ''}><span>${a}</span><b>${b}</b></li>`;
  const room = (id, title, text, rows) => `<a class="room" href="#${id}"><h2>${title}</h2><p>${text}</p>
      <div class="view"><canvas data-scene="tile" data-name="${id}"></canvas></div><ul class="lines">${rows.join('')}</ul></a>`;

  function rooms(data) {
    const r = data && build(data), weak = data ? low(data) : [];
    return room('arcana', 'Arcana', T('Le sei carte della build e i livelli finali', 'The six cards of the build and the final levels'), ARCANA.cards.slice(0, 3).map(c =>
        line(`${c.name} of ${ARCANA.sets[c.set].suffix}`, Object.entries(c.skills)[0].join(' +')))) +
      room('gear', 'Gear', data ? T(`${gear(data).length} pezzi equipaggiati, ${weak.length} da potenziare`, `${gear(data).length} equipped pieces, ${weak.length} to enhance`) : T('I pezzi equipaggiati, uno per uno', 'Your equipped pieces, one by one'), weak.slice(0, 3).map(i =>
        line(esc(SLOT_NAME(i.slotPosName)), `+${Number(i.enchantLevel)} / ${Number(i.detail.maxEnchantLevel)}`, T('Potenziamento', 'Enhancement')))) +
      room('upgrade', 'Upgrade', !r ? T('I prossimi passi per arrivare alla build', 'The next steps to reach the build') : r.steps.length ? `${r.steps.length} ${r.steps.length === 1 ? T('passo', 'step') : T('passi', 'steps')} ${T('per arrivare alla build', 'to reach the build')}` : T('Carte complete, resta l’equipaggiamento', 'Cards complete, equipment still to do'),
        r ? r.skills.slice(0, 3).map(s => line(esc(s.skill), `${s.now} / ${s.target}`)) : []);
  }

  // Le statistiche divine come fila di candele: più alta la candela, più alto il valore
  function candles(data) {
    const gods = (data.stats || []).filter(s => /\[/.test(s.name)).sort((a, b) => b.value - a.value);
    if (!gods.length) return '';
    return `<section class="part">${Scenes.torch}<h2>${T('Statistiche divine', 'Deity stats')}</h2>
      <ol class="candles">${gods.map((s, n) => {
        const [, stat, god] = s.name.match(/^(.*?)\s*\[(.*)\]/);
        return `<li data-stat="${esc(s.name)}"><div><canvas data-scene="candle" data-n="${n}" data-value="${Number(s.value)}" data-max="${Math.max(1, Number(gods[0].value))}"></canvas></div>
          <b data-count="${Number(s.value)}">${num(s.value)}</b><h3>${esc(stat)}</h3><p class="god">${esc(god)}</p><p>${(s.effects || []).map(esc).join('<br>')}</p></li>`;
      }).join('')}</ol></section>`;
  }

  function render(root) {
    root.innerHTML = `<section class="hero" data-light>
        <div class="view"><canvas data-scene="castle"></canvas></div><div class="who"></div></section>
      <div class="under"><div class="soil"><canvas data-scene="soil"></canvas></div>
        <div class="wrap"><div class="rooms">${rooms()}</div><div class="content"></div></div></div>`;
    Character.mount(root, (box, data) => {
      root.querySelector('.rooms').innerHTML = rooms(data);
      box.innerHTML = candles(data);
      const niche = root.querySelector('.niche'), img = niche.querySelector('img');
      const lost = () => niche.classList.add('empty');
      if (img.complete && !img.naturalWidth) lost(); else img.onerror = lost;
    }, hero);
  }
  SECTIONS.push({ id: 'home', title: 'Home', render });
})();
