// Confronta il personaggio con la build di ARCANA. Solo calcoli, nessuna grafica.
window.Upgrade = (function () {
  const A = window.ARCANA, MAX = 5, and = () => T(' e ', ' and ');
  const goals = A.goals.map(g => g.skill);
  const isCard = i => /^Arcana/.test(i.slotPosName);
  const skillsOf = i => Object.fromEntries((i?.detail?.subSkills || []).map(s => [s.name, s.level]));
  const permutations = a => a.length < 2 ? [a] : a.flatMap((x, n) =>
    permutations([...a.slice(0, n), ...a.slice(n + 1)]).map(p => [x, ...p]));

  function cardPlan(card, item) {
    const set = A.sets[card.set], d = item?.detail, now = skillsOf(item);
    const need = Object.keys(card.skills).filter(s => !(card.optional || []).includes(s));
    const plan = { card, target: `${card.name} of ${set.suffix}`, item, now, enchant: item?.enchantLevel || 0, reasons: [] };
    if (!item) plan.reasons.push(T('slot vuoto', 'empty slot'));
    else if (!d) return { ...plan, action: 'unknown' };
    else {
      if (d.set?.name !== set.name) plan.reasons.push(T(`il set è ${d.set?.name || 'assente'}, serve ${set.name}`, `the set is ${d.set?.name || 'missing'}, you need ${set.name}`));
      const stats = (d.mainStats || []).map(s => s.name);
      const noStat = Object.keys(card.stat).filter(s => !stats.includes(s));
      if (noStat.length) plan.reasons.push(T(`la statistica è ${stats.join(and())}, serve ${Object.keys(card.stat).join(and())}`, `the stat is ${stats.join(and())}, you need ${Object.keys(card.stat).join(and())}`));
      plan.missing = need.filter(s => !now[s]);
      if (plan.missing.length) plan.reasons.push(`${T('mancano', 'missing')} ${plan.missing.join(', ')}`);
    }
    if (plan.reasons.length) return { ...plan, action: 'craft' };
    plan.low = need.filter(s => now[s] < card.skills[s]);
    return { ...plan, action: plan.enchant < MAX || plan.low.length ? 'improve' : 'ok' };
  }

  function analyse(data) {
    const cards = data.items.filter(isCard), gear = data.items.filter(i => !isCard(i));
    const sum = (list, s) => list.reduce((n, i) => n + (skillsOf(i)[s] || 0), 0);
    const skills = A.goals.map(g => {
      const total = data.skills.find(x => x.name === g.skill)?.skillLevel || 0;
      const fromCards = sum(cards, g.skill), fromGear = sum(gear, g.skill);
      return { skill: g.skill, now: total, target: g.expected, cards: fromCards, gear: fromGear,
        base: total - fromCards - fromGear, baseTarget: g.base, gearTarget: g.gear + g.rings,
        cardsTarget: A.cards.reduce((n, c) => n + (c.skills[g.skill] || 0), 0) };
    });
    const plans = A.cards.map(c => cardPlan(c, cards.find(i => i.detail?.categoryName === c.name ||
      (!i.detail && i.name.startsWith(c.name)))));

    // Stato simulato: livelli delle skill obiettivo e carte già del set giusto
    const start = { lv: Object.fromEntries(skills.map(s => [s.skill, s.now])),
      sets: Object.fromEntries(plans.map(p => [p.card.id, p.item?.detail?.set?.name === A.sets[p.card.set].name])) };
    const apply = (st, p) => ({
      lv: Object.fromEntries(goals.map(s => [s, st.lv[s] - (p.now[s] || 0) + (p.card.skills[s] || 0)])),
      sets: { ...st.sets, [p.card.id]: true } });
    const count = (st, set) => A.cards.filter(c => c.set === set && st.sets[c.id]).length;
    const score = st => A.goals.reduce((n, g) => n + Math.min(st.lv[g.skill], g.expected), 0) +
      Object.keys(A.sets).reduce((n, k) => n + A.sets[k].effects.filter(e => count(st, k) >= e[0]).length, 0);
    const effect = (a, b) => A.goals.filter(g => a.lv[g.skill] !== b.lv[g.skill])
      .map(g => ({ skill: g.skill, from: a.lv[g.skill], to: b.lv[g.skill], target: g.expected,
        bad: b.lv[g.skill] < a.lv[g.skill] && b.lv[g.skill] < g.expected }));

    // Prima le carte da migliorare (costano meno), poi quelle da creare nell'ordine
    // che tiene più alti i livelli utili a ogni passo
    let st = start;
    const steps = [];
    const push = p => { const next = apply(st, p); steps.push({ ...p, effect: effect(st, next) }); st = next; };
    const gain = p => score(apply(start, p)) - score(start);
    plans.filter(p => p.action === 'improve').sort((a, b) => gain(b) - gain(a)).forEach(push);
    let best = null;
    for (const order of permutations(plans.filter(p => p.action === 'craft'))) {
      let s = st, v = 0;
      for (const p of order) { s = apply(s, p); v += score(s); }
      if (!best || v > best.v) best = { v, order };
    }
    best.order.forEach(push);

    const pieces = Object.values(A.gearSkills).map(k => ({ skills: k.skills, rows: k.slots.map(slot => {
      const item = gear.find(i => i.slotPosName === slot), has = skillsOf(item);
      const cells = k.skills.map(s => (k.except[slot] || []).includes(s) ? null : !!has[s]);
      return { slot, item, cells, missing: cells.filter(c => c === false).length };
    }) }));
    return { skills, steps, pieces, base: skills.filter(s => s.base < s.baseTarget),
      unread: data.items.filter(i => !i.detail).map(i => i.slotPosName) };
  }
  const title = p => p.action === 'craft' ? T(`Crea ${p.target}`, `Craft ${p.target}`)
    : p.enchant < MAX ? T(`Porta ${p.target} a +5`, `Bring ${p.target} to +5`) : T(`Ridistribuisci i livelli di ${p.target}`, `Redistribute the levels of ${p.target}`);
  return { analyse, title };
})();
