// Descrizioni brevi di statistiche e skill, dai testi del gioco (fonti nel README).
//   Stats.about(nome)  la descrizione, oppure undefined
//   Stats.names        espressione che trova i nomi dentro una frase
window.Stats = (() => {
  const POINT = ' Ogni punto vale 0,1%.';
  const TEXT = {
    // Principali
    'Might': `Aumenta l’Attack, quindi i danni.${POINT}`,
    'Dexterity': `Schivi, pari e resisti ai colpi critici più spesso.${POINT}`,
    'Intelligence': `I tuoi effetti di stato riescono più spesso.${POINT}`,
    'Constitution': `Aumenta i punti vita.${POINT}`,
    'Precision': `Vai a segno e fai colpi critici più spesso.${POINT}`,
    'Willpower': `Resisti più spesso agli effetti di stato.${POINT}`,
    // Divine
    'Justice [Nezekan]': `Subisci meno danni e fai più colpi Perfect.${POINT}`,
    'Freedom [Vaizel]': `Vai a segno e schivi più spesso.${POINT}`,
    'Illusion [Kaisinel]': `Skill pronte prima, e il nemico dimezza meno spesso i tuoi danni.${POINT}`,
    'Life [Yustiel]': `Più punti vita, e più probabilità di recuperarne quando vieni colpito.${POINT}`,
    'Time [Siel]': `Attacchi e skill più veloci, e meno colpi Double subiti.${POINT}`,
    'Destruction [Zikel]': `Fai più danni e subisci meno colpi Perfect.${POINT}`,
    'Death [Triniel]': `Fai più colpi critici, e il nemico recupera vita meno spesso.${POINT}`,
    'Wisdom [Lumiel]': `Le skill costano meno MP e fai più colpi Double.${POINT}`,
    'Destiny [Marchutan]': `Più MP, e più probabilità di dimezzare un colpo subito.${POINT}`,
    'Space [Israphel]': `Ti muovi più veloce e pari più spesso.${POINT}`,
    // Di base
    'Attack': 'Attacco base: più è alto, più danni fai.',
    'Defense': 'Difesa base: più è alta, meno danni subisci.',
    'Accuracy': 'Fa andare a segno i colpi. La contrastano Evasion e Block del bersaglio.',
    'Evasion': 'Ti fa schivare i colpi senza subire danni, fino al 30% delle volte.',
    'Critical Hit': 'Fai più colpi critici, fino al 50%. Lo contrasta il Critical Hit Resist del bersaglio.',
    'Critical Hit Resist': 'Subisci meno colpi critici.',
    'HP': 'Punti vita. A zero il personaggio muore.',
    'MP': 'Energia che serve per lanciare alcune skill.',
    'Rage': 'Energia che serve per lanciare alcune skill.',
    'Combat Speed': 'Velocità degli attacchi e del lancio delle skill.',
    'Move Speed': 'Velocità quando cammini e corri, fino al 150%.',
    'Attack increase': 'Aumenta l’Attack in percentuale: fai più danni.',
    'Defense increase': 'Aumenta la Defense in percentuale: subisci meno danni.',
    'Accuracy increase': 'Aumenta l’Accuracy in percentuale: vai a segno più spesso.',
    'Evasion increase': 'Aumenta l’Evasion in percentuale: schivi più spesso.',
    'Block increase': 'Aumenta il Block in percentuale: pari più spesso.',
    'Critical Hit increase': 'Aumenta il Critical Hit in percentuale: fai più colpi critici.',
    'Critical Hit Resist increase': 'Aumenta il Critical Hit Resist in percentuale: subisci meno colpi critici.',
    'HP increase': 'Aumenta i punti vita in percentuale.',
    'MP increase': 'Aumenta gli MP in percentuale: puoi usare più skill.',
    // Danni
    'Penetration': 'Ignora una parte della Defense del bersaglio.',
    'Power Shard Damage Bonus': 'Danni in più mentre usi i Power Shard.',
    'Critical Attack': 'Danni in più a ogni colpo critico. Li riduce la Critical Damage Defense del bersaglio.',
    'Critical Damage Defense': 'Riduce i danni dei colpi critici che subisci.',
    'Back Attack': 'Danni in più quando colpisci alle spalle, dove il bersaglio non può parare.',
    'Back Defense': 'Riduce i danni che subisci alle spalle.',
    'Front Attack': 'Danni in più quando colpisci di fronte.',
    'Front Defense': 'Riduce i danni che subisci di fronte.',
    'Damage Boost': 'Aumenta in percentuale i danni che fai. Lo contrasta la Damage Tolerance del bersaglio.',
    'Damage Tolerance': 'Riduce in percentuale i danni che subisci.',
    'Weapon Damage Boost': 'Aumenta in percentuale i danni dell’arma. Lo contrasta la Weapon Damage Tolerance del bersaglio.',
    'Weapon Damage Tolerance': 'Riduce in percentuale i danni dell’arma di chi ti colpisce.',
    'Critical Damage Boost': 'Aumenta in percentuale i danni dei tuoi colpi critici.',
    'Critical Damage Tolerance': 'Riduce in percentuale i danni dei colpi critici che subisci.',
    'Back Attack Damage Boost': 'Aumenta in percentuale i danni alle spalle, dove il bersaglio non può parare.',
    'Back Attack Damage Tolerance': 'Riduce in percentuale i danni che subisci alle spalle.',
    'Front Attack Damage Boost': 'Aumenta in percentuale i danni quando colpisci di fronte.',
    'Front Attack Damage Tolerance': 'Riduce in percentuale i danni che subisci di fronte.',
    // Probabilità e resistenze
    'Multi-Hit Chance': 'Probabilità di aggiungere fino a 4 colpi extra, proporzionali all’Attack.',
    'Multi-Hit Resist': 'Subisci meno colpi extra da Multi-Hit.',
    'Back Attack Critical Hit': 'Fai più colpi critici alle spalle, dove il bersaglio non può parare.',
    'Back Attack Critical Hit Resist': 'Subisci meno colpi critici alle spalle.',
    'Front Attack Critical Hit': 'Fai più colpi critici quando colpisci di fronte.',
    'Front Attack Critical Hit Resist': 'Subisci meno colpi critici di fronte.',
    'Block': 'Pari i colpi con l’arma o con lo scudo e subisci meno danni. Lo contrasta l’Accuracy del nemico.',
    'Block Penetration': 'Il bersaglio para meno spesso i tuoi colpi.',
    'Perfect Chance': 'Probabilità di un colpo Perfect: più danni, calcolati sull’Attack massimo dell’arma.',
    'Perfect Resist': 'Subisci meno colpi Perfect.',
    'Double Chance': 'Probabilità di un colpo Double, che aumenta di molto il danno finale.',
    'Double Resist': 'Subisci meno colpi Double.',
    'Restoration': 'Probabilità di recuperare come HP una parte del danno subito.',
    'Restoration Penetration': 'Il bersaglio recupera HP con Restoration meno spesso.',
    'Endurance': 'Probabilità di dimezzare il danno di un colpo subito.',
    'Endurance Penetration': 'Il bersaglio dimezza meno spesso i tuoi danni con Endurance.',
    'Status Effect Chance': 'I tuoi effetti di stato, come stordimento e rallentamento, riescono più spesso.',
    'Status Effect Resist': 'Resisti più spesso a effetti di stato come stordimento e rallentamento.',
    // Risorse e movimento
    'Cooldown': 'Tempo di ricarica delle skill. Se è negativo si accorcia, fino al 60%.',
    'Effect Activation Cooldown': 'Tempo minimo tra due attivazioni dell’effetto.',
    'MP Cost': 'Costo in MP delle skill. Se è negativo costano meno, fino al 60%.',
    'MP Gain increase': 'Aumenta in percentuale gli MP recuperati con le skill.',
    'Rage Gain increase': 'Aumenta in percentuale la Rage recuperata con le skill.',
    'HP Potion Recovery': 'Le pozioni ti fanno recuperare più HP.',
    'HP Potion Recovery increase': 'Aumenta in percentuale gli HP recuperati con le pozioni.',
    'Heal Boost': 'Aumenta gli HP che fai recuperare con le cure.',
    'Incoming Heal': 'Aumenta gli HP che recuperi con le skill di cura. Se è negativo li riduce.',
    'Enmity increase': 'Attiri di più i nemici, che attaccano te. Se è negativo li attiri di meno.',
    'Stamina': 'Si consuma scattando e schivando.',
    'Flight Power': 'Si consuma volando. Cresce collezionando ali.',
    'Sprinting Speed': 'Velocità dello scatto.',
    'Flight Speed': 'Velocità quando voli.',
    'Mount Ground Move Speed': 'Velocità a terra quando sei in sella.',
    'Mount Sprint Stamina Cost Reduction Rate': 'Scattando in sella consumi meno Stamina.',
    'Item Level': 'Livello del pezzo. Tra parentesi quanto aggiungono potenziamento e altre migliorie.',
    // Skill attive dell'Assassin
    'Quick Slice': 'Colpisce fino a 4 nemici vicini e recupera MP.',
    'Savage Roar': 'Colpisce fino a 4 nemici vicini.',
    'Shadowstrike': 'Ti porta alle spalle del bersaglio, lo colpisce e lo stordisce per 3 secondi.',
    'Ambush': 'Colpo singolo, più forte del 30% alle spalle. Dà Bloodlust, che potenzia Heart Gore.',
    'Heart Gore': 'Si attiva con un colpo critico: colpisce fino a 4 nemici e recupera MP. È più forte con Bloodlust.',
    'Storm Rampage': 'Colpisce un bersaglio in stato di Stagger.',
    'Whirlwind Slice': 'Colpisce un bersaglio vicino e può stordirlo per 3 secondi.',
    'Flash Slice': 'Passi dall’altro lato del bersaglio, colpisci fino a 4 nemici e puoi accecarli per 3 secondi.',
    'Infiltrate': 'Dopo una schivata o in volo, ti porta alle spalle del bersaglio, lo colpisce e può accecarlo.',
    'Shadow Fall': 'Raggiunge un bersaglio stordito, lo colpisce e lo atterra per 3 secondi.',
    'Insignia Explosion': 'Consuma le Insignia per colpire fino a 4 nemici e stordirli per 3 secondi.',
    'Defiance': 'Ti libera da effetti come stordimento e paura, e per 5 secondi ti rende immune.',
    // Skill passive dell'Assassin
    'Heightened Sixth Sense': 'Aumenta Evasion e HP. Quando schivi recuperi un po’ di vita.',
    'Exploit Weakness': 'Aumenta il Critical Hit. I critici possono alzare l’Attack per 10 secondi ed evocare cloni.',
    'Apply Poison': 'I colpi possono avvelenare per 10 secondi e ridurre le cure che il bersaglio riceve.',
    'Rear Smite': 'Aumenta i danni alle spalle, contro i mostri e contro i giocatori.',
    'Assault Stance': 'Aumenta i danni dei colpi critici.',
    'Impact Hit': 'Fai più colpi Double, e gli effetti di tipo Impact riescono più spesso.',
    'Ambush Stance': 'Dopo una skill di movimento, per 10 secondi i colpi possono fare danni extra.',
    'Defense Break': 'Riduce per 10 secondi la Defense e le resistenze di chi è in Stagger o sotto effetti Impact.',
    'Revitalization Contract': 'Resisti più spesso agli effetti di stato, ancora di più se ti colpiscono mentre sei bloccato.',
    'Determination': 'Danni extra ai bersagli con il 30% di HP o meno.'
  };

  // Voci del sito: valgono come etichette, non dentro le frasi
  const LABEL = {
    'Combat Power': 'Forza totale del personaggio, calcolata dal gioco. Decide in quali dungeon puoi entrare.',
    'Gear Score': 'Livello complessivo dell’equipaggiamento, nel gioco Item Level. Sale con pezzi migliori e potenziati.',
    'Alla build mancano': 'Livelli di skill che mancano, in totale, per arrivare alla build del video.',
    'Daevanion': 'Nodi sbloccati sulle tavole Daevanion. Danno statistiche e livelli alle skill.',
    'Titoli': 'Titoli ottenuti. Molti danno un bonus permanente, anche senza indossarli.',
    'Dati del': 'Ultima lettura dal sito ufficiale. La versione online la ripete ogni 6 ore.',
    'Potenziamento': 'Livello di potenziamento, sul massimo possibile. Ogni livello alza le statistiche principali.',
    'Enhance Level': 'Potenziamento della carta. Ogni livello aggiunge anche un livello a una skill.',
    'Breakthrough': 'Livelli extra oltre il potenziamento massimo, ottenuti con le Amplify Stone.',
    'Soul bind': 'Quanto le righe del soul bind sono vicine al loro valore massimo.',
    'Slot liberi': 'Spazi ancora vuoti per le pietre magiche.',
    'Base': 'Livelli ottenuti con i punti skill e la Daevanion.',
    'Arcana': 'Livelli aggiunti dalle carte Arcana.',
    'Gear': 'Livelli aggiunti dal soul bind dell’equipaggiamento.',
    'Anelli': 'Livelli aggiunti dal soul bind dei due anelli.',
    'Totale': 'Livello della skill: la somma delle altre colonne.',
    'Skill a scelta': 'Un livello in più a una skill qualsiasi: alla build non ne serve una precisa.'
  };
  for (const card of ['Parchment', 'Compass', 'Bell', 'Mirror', 'Chalice', 'Scales']) LABEL[card] = `Livelli aggiunti dalla carta ${card}.`;

  // Famiglie di statistiche uguali tra loro: contro un tipo di nemico, di un elemento, per un effetto di stato
  const FOE = { PvE: 'mostri', Boss: 'boss', PvP: 'giocatori', Cogni: 'mostri Cogni', Fera: 'mostri Fera', Natura: 'mostri Natura', Varian: 'mostri Varian' };
  const VERSUS = {
    'Attack': f => `Danni in più contro i ${f}.`,
    'Defense': f => `Riduce i danni che subisci dai ${f}.`,
    'Accuracy': f => `Vai a segno più spesso contro i ${f}.`,
    'Evasion': f => `Schivi più spesso gli attacchi dei ${f}.`,
    'Critical Hit': f => `Fai più colpi critici contro i ${f}.`,
    'Critical Hit Resist': f => `Subisci meno colpi critici dai ${f}.`,
    'Block': f => `Pari più spesso gli attacchi dei ${f}.`,
    'Block Penetration': f => `I tuoi colpi sono parati meno spesso dai ${f}.`,
    'Damage Boost': f => `Aumenta in percentuale i danni contro i ${f}.`,
    'Damage Tolerance': f => `Riduce in percentuale i danni che subisci dai ${f}.`
  };
  const ELEMENT = { Water: 'Acqua', Fire: 'Fuoco', Wind: 'Vento', Earth: 'Terra' };
  const WITH = {
    'Attack': e => `Danni in più con gli attacchi di ${e}.`,
    'Defense': e => `Riduce i danni che subisci dagli attacchi di ${e}.`,
    'Boost': e => `Aumenta in percentuale i danni di ${e}.`,
    'Tolerance': e => `Riduce in percentuale i danni di ${e} che subisci.`
  };
  const STATUS = { Stun: 'stordimento', Airborne: 'sollevamento', Grab: 'presa', Fear: 'paura', Sleep: 'sonno', Polymorph: 'trasformazione',
    Taunt: 'provocazione', Seal: 'sigillo', Frost: 'gelo', Paralyze: 'paralisi', Root: 'immobilizzazione', Blind: 'accecamento',
    Lethargy: 'letargia', Slow: 'rallentamento', Poison: 'veleno', Bleed: 'sanguinamento' };
  const LAND = {
    'Chance': s => `Le tue skill di ${s} riescono più spesso.`,
    'Resist': s => `Resisti più spesso alle skill di ${s}.`
  };
  const cross = (kinds, stats) => { for (const [k, it] of Object.entries(kinds)) for (const [s, text] of Object.entries(stats)) TEXT[`${k} ${s}`] = text(it); };
  cross(FOE, VERSUS);
  cross(ELEMENT, WITH);
  cross(STATUS, LAND);
  for (const [when, it] of [['', ''], ['Combat ', ' durante il combattimento'], ['Out-of-Combat ', ' fuori dal combattimento']])
    for (const what of ['HP', 'MP', 'Stamina', 'Flight Power', 'Rage']) TEXT[`${when}Natural ${what} Regen`] = `Recuperi ${what} a intervalli regolari${it}.`;
  // Altri modi in cui il gioco scrive gli stessi nomi
  for (const s of ['Attack', 'Defense', 'Accuracy', 'Evasion']) TEXT[`${s} Bonus`] = TEXT[s];
  for (const s of Object.keys(TEXT)) if (s.endsWith(' increase')) TEXT[s.replace(/i(ncrease)$/, 'I$1')] = TEXT[s];

  const all = new Map([...Object.entries(TEXT), ...Object.entries(LABEL)]);
  // Prima i nomi lunghi: "Ambush Stance" non deve fermarsi ad "Ambush"
  const list = Object.keys(TEXT).sort((a, b) => b.length - a.length).map(s => s.replace(/[[\]]/g, '\\$&'));
  return { about: name => all.get(name), names: new RegExp(`(?<!\\w)(${list.join('|')})(?!\\w)`, 'g') };
})();
