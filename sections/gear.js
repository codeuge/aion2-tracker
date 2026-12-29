(function () {
  const { esc, icon } = Character;
  const GROUPS = [
    ['Armi', ['MainHand', 'SubHand']],
    ['Armatura', ['Helmet', 'Shoulder', 'Torso', 'Gloves', 'Pants', 'Boots', 'Cape', 'Belt']],
    ['Accessori', ['Necklace', 'Earring1', 'Earring2', 'Ring1', 'Ring2', 'Bracelet1', 'Bracelet2', 'Rune1', 'Rune2', 'Amulet']],
    ['Arcana', ['Arcana1', 'Arcana2', 'Arcana3', 'Arcana4', 'Arcana5', 'Arcana6']]
  ];
  const SLOT = { MainHand: 'Arma principale', SubHand: 'Mano secondaria', Helmet: 'Elmo', Shoulder: 'Spalle', Torso: 'Busto',
    Gloves: 'Guanti', Pants: 'Pantaloni', Boots: 'Stivali', Cape: 'Mantello', Belt: 'Cintura', Necklace: 'Collana',
    Earring1: 'Orecchino 1', Earring2: 'Orecchino 2', Ring1: 'Anello 1', Ring2: 'Anello 2', Bracelet1: 'Bracciale 1',
    Bracelet2: 'Bracciale 2', Rune1: 'Runa 1', Rune2: 'Runa 2', Amulet: 'Amuleto', Arcana1: 'Chalice', Arcana2: 'Parchment',
    Arcana3: 'Compass', Arcana4: 'Bell', Arcana5: 'Mirror', Arcana6: 'Scales' };
  const name = s => SLOT[s] || s;
  const zero = v => !v || /^[+]?0(\.0)?%?$/.test(v);
  const row = (k, v, cls = '') => `<li class="${cls}"><span>${k}</span><b>${v}</b></li>`;
  const block = (title, rows) => rows.length ? `<section><h3>${title}</h3><ul class="rows">${rows.join('')}</ul></section>` : '';

  function list(items, sel) {
    const known = GROUPS.flatMap(g => g[1]);
    const other = items.map(i => i.slotPosName).filter(s => !known.includes(s));
    return [...GROUPS, ['Altro', other]].map(([title, slots]) => {
      const here = slots.map(s => items.find(i => i.slotPosName === s)).filter(Boolean);
      return here.length ? `<h2>${title}</h2><ul class="slots">${here.map(i => `<li><a href="#gear/${esc(i.slotPosName)}"
          ${i.slotPosName === sel ? 'aria-current="true"' : ''}>
          <img src="${icon(i.icon)}" alt="" width="44" height="44" loading="lazy">
          <span><small>${esc(name(i.slotPosName))}</small><span class="g-${esc(i.grade)}">${esc(i.name)}</span></span>
          <b>+${Number(i.enchantLevel)}</b></a></li>`).join('')}</ul>` : '';
    }).join('');
  }

  // Cosa conta di questo pezzo per la build della sezione Arcana
  function forBuild(item) {
    const slot = item.slotPosName, has = item.detail?.subSkills || [];
    const kind = Object.values(ARCANA.gearSkills).find(k => k.slots.includes(slot));
    if (kind) {
      const want = kind.skills.filter(s => !(kind.except[slot] || []).includes(s));
      return block('Per la build Assassin', want.map(s => {
        const ok = has.some(h => h.name === s);
        return row(esc(s), ok ? 'presente' : 'manca', ok ? 'ok' : 'miss');
      }));
    }
    const card = ARCANA.cards.find(c => c.name === item.detail?.categoryName);
    if (!card) return '';
    const set = ARCANA.sets[card.set].suffix;
    return block(`Per la build Assassin: ${card.name} of ${set}`, Object.entries(card.skills).map(([s, n]) => {
      const now = has.find(h => h.name === s)?.level || 0;
      return row(esc(s), `${now} / ${n}`, now >= n ? 'ok' : 'miss');
    }));
  }

  function detail(item, cls) {
    const d = item.detail, slot = item.slotPosName;
    if (!d) return `<h2>${esc(item.name)}</h2><p>Il sito ufficiale non ha dato i dettagli di questo pezzo. Prova ad aggiornare.</p>`;
    const main = (d.mainStats || []).map(s => row(esc(s.name),
      `${s.minValue ? esc(s.minValue) + '–' : ''}${esc(s.value)}${zero(s.extra) ? '' : ` <em>+${esc(s.extra)}</em>`}`));
    const bind = [...(d.subStats || []).map(s => row(esc(s.name), esc(s.value))),
      ...(d.subSkills || []).map(s => row(`<span class="skill">${esc(s.name)}</span>`, `Lv. +${Number(s.level)}`))];
    const stones = (d.magicStoneStat || []).map(s => row(`<span class="g-${esc(s.grade)}">${esc(s.name)}</span>`, esc(s.value)));
    const free = (d.magicStoneSlotCount || 0) - stones.length;
    if (free > 0) stones.push(row('Slot liberi', free, 'miss'));
    const arcana = /^Arcana/.test(slot);
    return `<header class="ithead"><img src="${icon(d.icon || item.icon)}" alt="" width="84" height="84">
        <div><p class="type">${esc(name(slot))}, Item Level ${Number(d.level)}${d.levelValue ? `(+${Number(d.levelValue)})` : ''}</p>
        <h2 class="g-${esc(d.grade)}">${esc(d.name)}</h2>
        <p class="type">${esc(d.gradeName)} ${esc(d.categoryName)}</p></div></header>
      <dl class="facts">
        <div><dt>Potenziamento</dt><dd>+${Number(d.enchantLevel)} / ${Number(d.maxEnchantLevel)}</dd></div>
        ${d.maxExceedEnchantLevel ? `<div><dt>Breakthrough</dt><dd>${Number(item.exceedLevel)} / ${Number(d.maxExceedEnchantLevel)}</dd></div>` : ''}
        ${bind.length && !arcana ? `<div><dt>Soul bind</dt><dd>${esc(d.soulBindRate)}%</dd></div>` : ''}
      </dl>
      <div class="blocks">
        ${cls === 'Assassin' ? forBuild(item) : ''}
        ${block('Statistiche principali', main)}
        ${block(arcana ? 'Skill della carta' : 'Righe del soul bind', bind)}
        ${block('Pietre magiche', stones)}
        ${(d.godStoneStat || []).map(g => `<section><h3>Theostone</h3><p class="g-${esc(g.grade)}">${esc(g.name)}</p><p class="desc">${esc(g.desc)}</p></section>`).join('')}
        ${d.set ? `<section><h3>${esc(d.set.name)}, ${Number(d.set.equippedCount)} pezzi</h3><ul class="effects">${(d.set.bonuses || []).map(b =>
          `<li class="${b.degree <= d.set.equippedCount ? '' : 'off'}"><i class="gem"><b>${Number(b.degree)}</b></i><span>${(b.descriptions || []).map(esc).join('<br>')}</span></li>`).join('')}</ul></section>` : ''}
      </div>
      ${d.desc ? `<p class="desc">${esc(d.desc)}</p>` : ''}`;
  }

  function render(root, param) {
    root.innerHTML = '<div class="intro"><h1>Gear</h1></div>';
    Character.mount(root, (box, data) => {
      const found = data.items.find(i => i.slotPosName === param);
      const item = found || data.items.find(i => i.slotPosName === 'MainHand') || data.items[0];
      if (!item) { box.innerHTML = '<p>Questo personaggio non ha pezzi equipaggiati.</p>'; return; }
      box.innerHTML = `<div class="gear${found ? ' picked' : ''}">
        <nav class="pieces" aria-label="Pezzi equipaggiati">${list(data.items, item.slotPosName)}</nav>
        <article class="piece"><a class="back" href="#gear">Tutti i pezzi</a>${detail(item, data.profile.className)}</article></div>`;
    });
  }
  window.SLOT_NAME = name;
  SECTIONS.push({ id: 'gear', sprite: 'sword', title: 'Gear', render });
})();
