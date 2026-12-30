// Dati della sezione Arcana. Per aggiornare la build basta modificare questo file:
// i livelli finali vengono ricalcolati da soli.
// I testi del sito sono coppie [italiano, inglese].
window.ARCANA = {
  className: 'Assassin',
  season: 'Season 2',
  source: {
    title: 'The BEST Arcana Setup for Assassin – Season 2 | Aion 2',
    author: 'Krix Domi',
    date: ['21 dicembre 2026', 'December 21, 2026'],
    url: 'https://www.youtube.com/watch?v=W53-Zm5Llrc'
  },
  sets: {
    punishing: {
      name: 'Punishing Overture', suffix: 'Punishment',
      effects: [[2, '+5% PvE Damage Tolerance'], [4, '+100 PvE Attack, +5% Boss Damage Boost when HP is 70% or more']]
    },
    protected: {
      name: 'Protected Soul', suffix: 'Protection',
      effects: [[2, '+5% Restoration']]
    }
  },
  // stat = valore a +5; optional = skill riempitive, non necessarie
  // time = secondo del video in cui si parla della carta
  cards: [
    { id: 'parchment', name: 'Parchment', set: 'punishing', stat: { 'Destiny [Marchutan]': 30 }, time: 156,
      skills: { 'Heart Gore': 4, 'Insignia Explosion': 3, 'Quick Slice': 1, 'Whirlwind Slice': 1 }, optional: ['Quick Slice', 'Whirlwind Slice'],
      note: ['Da sola porta Heart Gore a 20.', 'Brings Heart Gore to 20 on its own.'] },
    { id: 'compass', name: 'Compass', set: 'punishing', stat: { 'Death [Triniel]': 30 }, time: 194,
      skills: { 'Ambush': 4, 'Storm Rampage': 2, 'Savage Roar': 2, 'Defiance': 1 }, optional: ['Defiance'],
      note: ['Porta Storm Rampage e Savage Roar a 16 senza usare gli anelli.', 'Brings Storm Rampage and Savage Roar to 16 without using the rings.'] },
    { id: 'bell', name: 'Bell', set: 'punishing', stat: { 'Destruction [Zikel]': 30 }, time: 230,
      skills: { 'Assault Stance': 4, 'Ambush Stance': 3, 'Heightened Sixth Sense': 1 }, free: 1,
      note: ['La quarta skill è indifferente.', 'The fourth skill does not matter.'] },
    { id: 'mirror', name: 'Mirror', set: 'protected', stat: { 'Illusion [Kaisinel]': 30 }, time: 250,
      skills: { 'Rear Smite': 4, 'Exploit Weakness': 3, 'Impact Hit': 1, 'Determination': 1 }, optional: ['Determination'],
      note: ['Si sceglie per la statistica Illusion.', 'Chosen for the Illusion stat.'] },
    { id: 'chalice', name: 'Chalice', set: 'protected', stat: { 'Time [Siel]': 30 }, time: 275, force: true,
      skills: { 'Rear Smite': 4, 'Exploit Weakness': 3, 'Assault Stance': 1, 'Insignia Explosion': 1 },
      note: ['Il +1 completa Insignia Explosion a 20.', 'Its +1 completes Insignia Explosion at 20.'] },
    { id: 'scales', name: 'Scales', set: 'punishing', stat: { 'Destruction [Zikel]': 15, 'Destiny [Marchutan]': 15 }, time: 314, force: true,
      skills: { 'Rear Smite': 4, 'Exploit Weakness': 3, 'Assault Stance': 1, 'Impact Hit': 1 },
      note: ['Quarto pezzo di Punishing Overture.', 'Fourth piece of Punishing Overture.'] }
  ],
  // Pezzi che possono dare le skill: ognuno dà +1. Dedotto dai totali del video (10 passive, 9 per
  // Impact Hit che non sta sui pantaloni) e dai pezzi letti sul sito ufficiale.
  gearSkills: {
    passive: { slots: ['Helmet', 'Shoulder', 'Torso', 'Gloves', 'Pants', 'Boots', 'Cape', 'Necklace', 'Earring1', 'Earring2'],
      skills: ['Rear Smite', 'Exploit Weakness', 'Assault Stance', 'Impact Hit'], except: { Pants: ['Impact Hit'] } },
    active: { slots: ['Ring1', 'Ring2'], skills: ['Heart Gore', 'Insignia Explosion', 'Ambush'], except: {} }
  },
  // base = 10 punti skill + 4 Daevanion; expected = totale dichiarato nel video
  goals: [
    { skill: 'Rear Smite', base: 14, rings: 0, gear: 10, expected: 36, max: true },
    { skill: 'Exploit Weakness', base: 14, rings: 0, gear: 10, expected: 33, max: true },
    { skill: 'Assault Stance', base: 14, rings: 0, gear: 10, expected: 30, max: true },
    { skill: 'Impact Hit', base: 14, rings: 0, gear: 9, expected: 25, max: true },
    { skill: 'Heart Gore', base: 14, rings: 2, gear: 0, expected: 20 },
    { skill: 'Insignia Explosion', base: 14, rings: 2, gear: 0, expected: 20 },
    { skill: 'Ambush', base: 14, rings: 2, gear: 0, expected: 20 },
    { skill: 'Storm Rampage', base: 14, rings: 0, gear: 0, expected: 16 },
    { skill: 'Savage Roar', base: 14, rings: 0, gear: 0, expected: 16 }
  ]
};
