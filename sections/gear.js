(() => {
  const { esc, icon, gear, low, isLow } = Character;
  // Disposizione dei pezzi attorno al ritratto, come nella scheda del gioco
  const LEFT = ['MainHand', 'SubHand', 'Helmet', 'Shoulder', 'Torso', 'Gloves', 'Pants', 'Boots', 'Cape', 'Belt'];
  const RIGHT = ['Necklace', 'Amulet', 'Earring1', 'Earring2', 'Ring1', 'Ring2', 'Bracelet1', 'Bracelet2', 'Rune1', 'Rune2'];
  const CARDS = ['Arcana2', 'Arcana3', 'Arcana4', 'Arcana5', 'Arcana1', 'Arcana6'];
  const SLOT = { MainHand: 'Arma principale', SubHand: 'Mano secondaria', Helmet: 'Elmo', Shoulder: 'Spalle', Torso: 'Busto',
    Gloves: 'Guanti', Pants: 'Pantaloni', Boots: 'Stivali', Cape: 'Mantello', Belt: 'Cintura', Necklace: 'Collana',
    Earring1: 'Orecchino 1', Earring2: 'Orecchino 2', Ring1: 'Anello 1', Ring2: 'Anello 2', Bracelet1: 'Bracciale 1',
    Bracelet2: 'Bracciale 2', Rune1: 'Runa 1', Rune2: 'Runa 2', Amulet: 'Amuleto', Arcana1: 'Chalice', Arcana2: 'Parchment',
    Arcana3: 'Compass', Arcana4: 'Bell', Arcana5: 'Mirror', Arcana6: 'Scales' };
  const EN = { MainHand: 'Main hand', SubHand: 'Off hand', Helmet: 'Helmet', Shoulder: 'Shoulders', Torso: 'Torso', Gloves: 'Gloves', Pants: 'Pants', Boots: 'Boots', Cape: 'Cape', Belt: 'Belt',
    Necklace: 'Necklace', Earring1: 'Earring 1', Earring2: 'Earring 2', Ring1: 'Ring 1', Ring2: 'Ring 2', Bracelet1: 'Bracelet 1', Bracelet2: 'Bracelet 2', Rune1: 'Rune 1', Rune2: 'Rune 2', Amulet: 'Amulet' };
  const name = s => T(SLOT[s], EN[s]) || SLOT[s] || s;
  const zero = v => !v || /^[+]?0(\.0)?%?$/.test(v);
  const row = (k, v, cls = '') => `<li class="${cls}"><span>${k}</span><b>${v}</b></li>`;
  const block = (title, rows) => rows.length ? `<section><h3>${title}</h3><ul class="lines">${rows.join('')}</ul></section>` : '';

  function slot(items, pos) {
    const i = items.find(x => x.slotPosName === pos);
    if (!i) return `<span class="slot none"><span class="label"><small>${esc(name(pos))}</small>${T('Vuoto', 'Empty')}</span></span>`;
    return `<a class="slot g-${esc(i.grade)}${isLow(i) ? ' low' : ''}" href="#gear/${esc(pos)}" data-slot="${esc(pos)}">
      <img src="${icon(i.icon)}" alt="" width="90" height="90">
      <span class="label"><small>${esc(name(pos))}</small><span class="tint">${esc(i.name)}</span></span>
      <b>+${Number(i.enchantLevel)}</b></a>`;
  }
  function doll(data) {
    const { items, profile: p } = data, weak = low(data), group = (list, cls = '') => `<div class="slots ${cls}">${list.map(s => slot(items, s)).join('')}</div>`;
    const known = [...LEFT, ...RIGHT, ...CARDS], other = items.map(i => i.slotPosName).filter(s => !known.includes(s));
    return `<nav class="doll" aria-label="${T('Pezzi equipaggiati', 'Equipped pieces')}">
      ${group(LEFT)}
      <div class="niche"><div><img src="${icon(p.profileImage)}" alt="${T('Ritratto di', 'Portrait of')} ${esc(p.characterName)}" width="512" height="512"></div><canvas data-scene="niche"></canvas></div>
      ${group(RIGHT, 'right')}
      <h2>Arcana</h2>${group(CARDS, 'cards6')}
      ${other.length ? `<h2>${T('Altro', 'Other')}</h2>${group(other, 'cards6')}` : ''}
      ${weak.length ? `<div class="weak"><h2>${T('Da potenziare', 'To enhance')}</h2><p class="small">${T('Nella griglia hanno l’angolo ambra. Prima i più indietro.', 'They have an amber corner in the grid. Furthest behind first.')}</p>
        <ul class="lines">${weak.map(i => `<li><a href="#gear/${esc(i.slotPosName)}">${esc(name(i.slotPosName))}</a><b data-stat="${T('Potenziamento', 'Enhancement')}">+${Number(i.enchantLevel)} / ${Number(i.detail.maxEnchantLevel)}</b></li>`).join('')}</ul></div>` : ''}</nav>`;
  }

  // Cosa conta di questo pezzo per la build della sezione Arcana
  function forBuild(item) {
    const slot = item.slotPosName, has = item.detail?.subSkills || [];
    const kind = Object.values(ARCANA.gearSkills).find(k => k.slots.includes(slot));
    if (kind) {
      const want = kind.skills.filter(s => !(kind.except[slot] || []).includes(s));
      return block(T('Per la build Assassin', 'For the Assassin build'), want.map(s => {
        const ok = has.some(h => h.name === s);
        return row(esc(s), ok ? T('presente', 'present') : T('manca', 'missing'), ok ? 'ok' : 'miss');
      }));
    }
    const card = ARCANA.cards.find(c => c.name === item.detail?.categoryName);
    if (!card) return '';
    const set = ARCANA.sets[card.set].suffix;
    return block(`${T('Per la build Assassin', 'For the Assassin build')}: ${card.name} of ${set}`, Object.entries(card.skills).map(([s, n]) => {
      const now = has.find(h => h.name === s)?.level || 0;
      return row(esc(s), `${now} / ${n}`, now >= n ? 'ok' : 'miss');
    }));
  }

  function detail(item, cls) {
    const d = item.detail, slot = item.slotPosName;
    if (!d) return `<h2 tabindex="-1">${esc(item.name)}</h2><p>${T('Il sito ufficiale non ha dato i dettagli di questo pezzo. Prova ad aggiornare.', 'The official site did not give the details of this piece. Try refreshing.')}</p>`;
    const main = (d.mainStats || []).map(s => row(esc(s.name),
      `${s.minValue ? esc(s.minValue) + '–' : ''}${esc(s.value)}${zero(s.extra) ? '' : ` <em>+${esc(s.extra)}</em>`}`));
    const bind = [...(d.subStats || []).map(s => row(esc(s.name), esc(s.value))),
      ...(d.subSkills || []).map(s => row(`<strong>${esc(s.name)}</strong>`, `Lv. +${Number(s.level)}`))];
    const stones = (d.magicStoneStat || []).map(s => row(`<span class="tint g-${esc(s.grade)}">${esc(s.name)}</span>`, esc(s.value)));
    const free = (d.magicStoneSlotCount || 0) - stones.length;
    if (free > 0) stones.push(row(T('Slot liberi', 'Free slots'), free, 'miss'));
    const arcana = /^Arcana/.test(slot);
    return `<header class="g-${esc(d.grade)}"><span class="slot big"><img src="${icon(d.icon || item.icon)}" alt="" width="120" height="120"></span>
        <div><p class="type">${esc(name(slot))}, Item Level ${Number(d.level)}${d.levelValue ? `(+${Number(d.levelValue)})` : ''}</p>
        <h2 class="tint" tabindex="-1">${esc(d.name)}</h2>
        <p class="type">${esc(d.gradeName)} ${esc(d.categoryName)}</p></div></header>
      <dl class="facts">
        <div><dt>${T('Potenziamento', 'Enhancement')}</dt><dd>+${Number(d.enchantLevel)} <small>/ ${Number(d.maxEnchantLevel)}</small></dd></div>
        ${d.maxExceedEnchantLevel ? `<div><dt>Breakthrough</dt><dd>${Number(item.exceedLevel)} <small>/ ${Number(d.maxExceedEnchantLevel)}</small></dd></div>` : ''}
        ${bind.length && !arcana ? `<div><dt>Soul bind</dt><dd>${esc(d.soulBindRate)}<small>%</small></dd></div>` : ''}
      </dl>
      <div class="blocks">
        ${cls === 'Assassin' ? forBuild(item) : ''}
        ${block(T('Statistiche principali', 'Main stats'), main)}
        ${block(arcana ? T('Skill della carta', 'Card skills') : T('Righe del soul bind', 'Soul bind lines'), bind)}
        ${block(T('Pietre magiche', 'Magic stones'), stones)}
        ${(d.godStoneStat || []).map(g => `<section><h3>Theostone</h3><p class="tint g-${esc(g.grade)}"><strong>${esc(g.name)}</strong></p><p class="desc">${esc(g.desc)}</p></section>`).join('')}
        ${d.set ? `<section><h3>${esc(d.set.name)}, ${Number(d.set.equippedCount)} ${T('pezzi', 'pieces')}</h3><ul class="effects">${(d.set.bonuses || []).map(b =>
          `<li class="${b.degree <= d.set.equippedCount ? '' : 'off'}"><i class="gem"><b>${Number(b.degree)}</b></i><span>${(b.descriptions || []).map(esc).join('<br>')}</span></li>`).join('')}</ul></section>` : ''}
      </div>
      ${d.desc ? `<p class="desc">${esc(d.desc)}</p>` : ''}`;
  }

  let open = null; // { box, data } della sezione aperta

  // Mostra un pezzo. Sullo schermo piccolo elenco e dettaglio sono due viste separate
  function pick(param, moved) {
    const { box, data } = open, found = data.items.find(i => i.slotPosName === param);
    const item = found || data.items.find(i => i.slotPosName === 'MainHand') || data.items[0];
    const page = box.querySelector('.gear'), piece = page.querySelector('.piece .in');
    page.classList.toggle('picked', !!found);
    page.querySelectorAll('.slot[data-slot]').forEach(a => a.dataset.slot === item.slotPosName ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    piece.innerHTML = `<a class="btn back" href="#gear">${T('Tutti i pezzi', 'All pieces')}</a>${detail(item, data.profile.className)}`;
    Tips.scan(piece);
    piece.classList.toggle('fresh', !!moved);
    if (moved) { void piece.offsetWidth; piece.classList.add('fresh'); }
    if (moved && !matchMedia('(min-width: 1001px)').matches) {
      page.scrollIntoView({ block: 'start', behavior: 'instant' });
      (found ? piece.querySelector('h2') : page.querySelector('.slot'))?.focus({ preventScroll: true });
    }
  }

  function render(root, param) {
    open = null;
    root.innerHTML = Scenes.hall('gear', 'Gear', '<p class="lead"></p>') + '<div class="wrap content"></div>';
    Character.mount(root, (box, data) => {
      const n = gear(data).length, weak = low(data).length;
      root.querySelector('.lead').textContent = T(`${n} pezzi equipaggiati${weak ? `, ${weak} ancora sotto il potenziamento massimo.` : ', tutti al potenziamento massimo.'} Scegline uno per vedere il dettaglio.`,
        `${n} equipped pieces${weak ? `, ${weak} still below maximum enhancement.` : ', all at maximum enhancement.'} Choose one to see its details.`);
      if (!data.items.length) { box.innerHTML = `<p class="notice">${T('Questo personaggio non ha pezzi equipaggiati.', 'This character has no equipped pieces.')}</p>`; return; }
      box.innerHTML = `<div class="gear">${doll(data)}
        <article class="piece" aria-label="${T('Dettaglio del pezzo', 'Piece details')}"><canvas data-scene="frame"></canvas><div class="in"></div></article></div>`;
      open = { box, data };
      pick(param);
    });
  }
  const go = param => { if (!open) return false; pick(param, true); return true; };
  window.SLOT_NAME = name;
  SECTIONS.push({ id: 'gear', title: 'Gear', render, go });
})();
