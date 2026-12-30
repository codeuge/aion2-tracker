// Descrizioni di statistiche e skill: [testo originale del gioco, traduzione italiana]. Fonti nel README.
//   Stats.about(nome)  la descrizione nella lingua del sito, oppure undefined
//   Stats.names        espressione che trova i nomi dentro una frase
window.Stats = (() => {
  const more = (s, it) => [`Increases ${s} by a multiplier.`, `Moltiplica ${it}.`];
  const TEXT = {
    // Principali: ogni punto dà +0,1% a ciascun effetto
    'Might': ['Increases Attack.', 'Aumenta l’Attack.'],
    'Dexterity': ['Increases Evasion, Block, and Critical Hit Resist.', 'Aumenta Evasion, Block e Critical Hit Resist.'],
    'Intelligence': ['Increases Status Effect Chance.', 'Aumenta la Status Effect Chance.'],
    'Constitution': ['Increases HP.', 'Aumenta gli HP.'],
    'Precision': ['Increases Accuracy and Critical Hit.', 'Aumenta Accuracy e Critical Hit.'],
    'Willpower': ['Increases Status Effect Resist.', 'Aumenta la Status Effect Resist.'],
    // Divine
    'Justice [Nezekan]': ['Increases Defense and Perfect activation chance.', 'Aumenta la Defense e la probabilità di attivare Perfect.'],
    'Freedom [Vaizel]': ['Increases Accuracy and Evasion.', 'Aumenta Accuracy ed Evasion.'],
    'Illusion [Kaisinel]': ['Reduces Cooldown and increases Endurance Penetration.', 'Riduce il Cooldown e aumenta l’Endurance Penetration.'],
    'Life [Yustiel]': ['Increases HP and Restoration activation chance.', 'Aumenta gli HP e la probabilità di attivare Restoration.'],
    'Time [Siel]': ['Increases Combat Speed and Double Resist.', 'Aumenta Combat Speed e Double Resist.'],
    'Destruction [Zikel]': ['Increases Attack and Perfect Resist.', 'Aumenta Attack e Perfect Resist.'],
    'Death [Triniel]': ['Increases Critical Hit and Restoration Penetration.', 'Aumenta Critical Hit e Restoration Penetration.'],
    'Wisdom [Lumiel]': ['Reduces MP Consumption and increases Double Chance.', 'Riduce il consumo di MP e aumenta la Double Chance.'],
    'Destiny [Marchutan]': ['Increases MP and Endurance Chance.', 'Aumenta gli MP e la probabilità di Endurance.'],
    'Space [Israphel]': ['Increases Move Speed and Block Chance.', 'Aumenta la Move Speed e la probabilità di Block.'],
    'Attack increase': more('Attack', 'l’Attack'),
    'Evasion increase': more('Evasion', 'l’Evasion'),
    'Block increase': more('Block Increase', 'il Block'),
    'Critical Hit Resist increase': more('Critical Hit Resist', 'il Critical Hit Resist'),
    'HP increase': more('HP', 'gli HP'),
    'Accuracy increase': more('Accuracy', 'l’Accuracy'),
    'Critical Hit increase': more('Critical Hit', 'il Critical Hit'),
    'Defense increase': more('Defense', 'la Defense'),
    'MP increase': more('MP', 'gli MP'),
    // Di base
    'Attack': ['Basic Attack.\nHigher Attack deals more damage.', 'Attacco base.\nPiù è alto, più danni infligge.'],
    'Defense': ['Basic Defense.\nHigher Defense reduces Damage taken.', 'Difesa base.\nPiù è alta, più riduce i danni subiti.'],
    'Accuracy': ['Prevents attack from missing.\nOffset by target\'s Evasion and Block.', 'Evita che gli attacchi vadano a vuoto.\nLa contrastano Evasion e Block del bersaglio.'],
    'Evasion': ['Evading attacks prevents damage. Max Evasion rate is 30%.', 'Schivare un attacco evita i danni. La probabilità massima di schivata è 30%.'],
    'Critical Hit': ['Increases Critical Hit Rate.\nMax Critical Hit Rate is 50%, and this is reduced by target\'s Critical Hit Resist.', 'Aumenta la probabilità di colpo critico.\nIl massimo è 50%, ridotto dal Critical Hit Resist del bersaglio.'],
    'Critical Hit Resist': ['Reduces chance of receiving Critical Hits.', 'Riduce la probabilità di subire colpi critici.'],
    'HP': ['Character HP.\nCharacter dies when HP drops to 0.', 'Punti vita del personaggio.\nQuando scendono a 0 il personaggio muore.'],
    'MP': ['Certain skills require MP for casting them.', 'Alcune skill richiedono MP per essere lanciate.'],
    'Rage': ['Certain skills require Rage for casting them.', 'Alcune skill richiedono Rage per essere lanciate.'],
    'Combat Speed': ['Increases Attack Speed and Spell Action Speed.', 'Aumenta la velocità d’attacco e quella di lancio delle magie.'],
    'Move Speed': ['Increases Walk Speed or Run Speed.\nMove Speed cannot exceed 150%.', 'Aumenta la velocità di camminata o di corsa.\nNon può superare il 150%.'],
    // Danni
    'Penetration': ['Ignores target\'s Defense.\nDefense does not fall below 0.', 'Ignora la Defense del bersaglio.\nLa Defense non scende sotto 0.'],
    'Power Shard Damage Bonus': ['Increases Damage when using Power Shard.', 'Aumenta i danni quando usi i Power Shard.'],
    'Critical Attack': ['Increases Damage when a Critical Hit occurs.\nAffected by target\'s Critical Damage Defense.', 'Aumenta i danni quando fai un colpo critico.\nDipende dalla Critical Damage Defense del bersaglio.'],
    'Critical Damage Defense': ['Reduces Damage taken from Critical Hit.', 'Riduce i danni subiti dai colpi critici.'],
    'Back Attack': ['Increases Damage when successfully attacking from behind.\nIgnores target\'s Block when attacking from behind.', 'Aumenta i danni quando colpisci alle spalle.\nAlle spalle ignori il Block del bersaglio.'],
    'Back Defense': ['Reduces Damage taken when attacked from behind.', 'Riduce i danni subiti quando ti attaccano alle spalle.'],
    'Front Attack': ['Increases Damage when successfully attacking from the front.', 'Aumenta i danni quando colpisci di fronte.'],
    'Front Defense': ['Reduces Damage taken when attacked from the front.', 'Riduce i danni subiti quando ti attaccano di fronte.'],
    'Damage Boost': ['Boosts Damage.\nAffected by target\'s Damage Tolerance.', 'Amplifica i danni.\nDipende dalla Damage Tolerance del bersaglio.'],
    'Damage Tolerance': ['Weakens Damage taken.', 'Attenua i danni subiti.'],
    'Weapon Damage Boost': ['Boosts Weapon Damage.\nAffected by target\'s Weapon Damage Tolerance.', 'Amplifica i danni dell’arma.\nDipende dalla Weapon Damage Tolerance del bersaglio.'],
    'Weapon Damage Tolerance': ['Weakens attack target\'s Weapon Attack.', 'Attenua il Weapon Attack del bersaglio.'],
    'Critical Damage Boost': ['Boosts Critical Hit Damage.\nAffected by target\'s Critical Damage Tolerance.', 'Amplifica i danni dei colpi critici.\nDipende dalla Critical Damage Tolerance del bersaglio.'],
    'Critical Damage Tolerance': ['Weakens Critical Hit Damage taken from Critical Hit.', 'Attenua i danni subiti dai colpi critici.'],
    'Back Attack Damage Boost': ['Boost Damage when successfully attacking from behind.\nIgnores target\'s Block when attacking from behind.', 'Amplifica i danni quando colpisci alle spalle.\nAlle spalle ignori il Block del bersaglio.'],
    'Back Attack Damage Tolerance': ['Weakens Damage taken when attacked from behind.', 'Attenua i danni subiti quando ti attaccano alle spalle.'],
    'Front Attack Damage Boost': ['Boosts Damage when successfully attacking from the front.', 'Amplifica i danni quando colpisci di fronte.'],
    'Front Attack Damage Tolerance': ['Weakens Damage taken when attacked from the front.', 'Attenua i danni subiti quando ti attaccano di fronte.'],
    // Colpi speciali
    'Multi-Hit Chance': ['Increases Multi-Hit Chance.\nAdds up to 4 hits, inflicting damage proportional to Attack.', 'Aumenta la probabilità di Multi-Hit.\nAggiunge fino a 4 colpi, con danni proporzionali all’Attack.'],
    'Multi-Hit Resist': ['Reduces target\'s Multi-Hit Chance.', 'Riduce la probabilità di Multi-Hit del bersaglio.'],
    'Back Attack Critical Hit': ['Increases Critical Hit Rate when attacking from behind.\nIgnores target\'s Block when attacking from behind.', 'Aumenta la probabilità di colpo critico quando attacchi alle spalle.\nAlle spalle ignori il Block del bersaglio.'],
    'Back Attack Critical Hit Resist': ['Reduces target\'s Critical Hit Rate when attacked from behind.', 'Riduce la probabilità di colpo critico del bersaglio quando ti attacca alle spalle.'],
    'Front Attack Critical Hit': ['Increases Critical Hit Rate when attacking from the front.', 'Aumenta la probabilità di colpo critico quando attacchi di fronte.'],
    'Front Attack Critical Hit Resist': ['Reduces target\'s Critical Hit Rate when attacked from the front.', 'Riduce la probabilità di colpo critico del bersaglio quando ti attacca di fronte.'],
    'Block Penetration': ['Ignores target\'s Block Chance.', 'Ignora la probabilità di Block del bersaglio.'],
    'Endurance Penetration': ['Ignores target\'s Endurance activation chance.', 'Ignora la probabilità del bersaglio di attivare Endurance.'],
    'Endurance': ['Increases Endurance activation chance.\nAffected by target\'s Endurance Penetration.\n※ Endurance: Reduces Damage by half.', 'Aumenta la probabilità di attivare Endurance.\nDipende dalla Endurance Penetration del bersaglio.\n※ Endurance: dimezza i danni.'],
    'Restoration Penetration': ['Ignores target\'s Restoration activation chance.', 'Ignora la probabilità del bersaglio di attivare Restoration.'],
    'Restoration': ['Increases Restoration activation chance.\nAffected by target\'s Restoration Penetration.\n※ Restoration: Recovers a portion of Damage as HP.', 'Aumenta la probabilità di attivare Restoration.\nDipende dalla Restoration Penetration del bersaglio.\n※ Restoration: recupera come HP una parte dei danni.'],
    'Perfect Chance': ['Increases Perfect activation chance.\nAffected by target\'s Perfect Resist.\n※ Perfect: Deals increased Damage based on weapon\'s Max Attack.', 'Aumenta la probabilità di attivare Perfect.\nDipende dalla Perfect Resist del bersaglio.\n※ Perfect: infligge più danni, in base all’Attack massimo dell’arma.'],
    'Perfect Resist': ['Reduces target\'s Perfect activation chance when attacked.', 'Riduce la probabilità del bersaglio di attivare Perfect quando ti attacca.'],
    'Double Chance': ['Increases Double activation chance.\nAffected by target\'s Double Resist.\n※ Double: Deals greatly increased Damage based on Final Damage.', 'Aumenta la probabilità di attivare Double.\nDipende dalla Double Resist del bersaglio.\n※ Double: infligge danni molto maggiori, in base al danno finale.'],
    'Double Resist': ['Reduces target\'s Double chance when attacked.', 'Riduce la probabilità di Double del bersaglio quando ti attacca.'],
    // Risorse e movimento
    'Sprinting Speed': ['Increases Sprint Speed.', 'Aumenta la velocità dello scatto.'],
    'Flight Speed': ['Increases Flight Speed.', 'Aumenta la velocità di volo.'],
    'Mount Ground Move Speed': ['Increases Move Speed while riding a pet.', 'Aumenta la velocità di movimento in sella a un pet.'],
    'Mount Sprint Stamina Cost Reduction Rate': ['Reduces Stamina consumed when sprinting while riding a pet.', 'Riduce la Stamina consumata scattando in sella a un pet.'],
    'Heal Boost': ['Boosts amount of HP healed.', 'Amplifica gli HP curati.'],
    'Incoming Heal': ['Increases the amount of HP healed with a skill.\nNegative value reduces amount of healing.', 'Aumenta gli HP recuperati con una skill.\nUn valore negativo riduce la cura.'],
    'Cooldown': ['Skill Cooldown duration.\nNegative value reduces Cooldown.\nCooldown reduction is capped at 60%.', 'Durata della ricarica delle skill.\nUn valore negativo la riduce.\nLa riduzione massima è 60%.'],
    'Enmity increase': ['Attracts the target\'s attention and makes them attack you.\nNegative value reduces amount of Enmity gained.', 'Attira l’attenzione del bersaglio e lo spinge ad attaccarti.\nUn valore negativo riduce l’Enmity generata.'],
    'Stamina': ['Consumed when sprinting or evading.\nApplies when sprinting normally or while riding a pet.', 'Si consuma scattando o schivando.\nVale per lo scatto normale e in sella a un pet.'],
    'Flight Power': ['Consumed when flying.\nCollect a variety of wings to increase Flight Power.', 'Si consuma volando.\nColleziona ali diverse per aumentarla.'],
    'HP Potion Recovery': ['Increases amount recovered when using HP Potion.', 'Aumenta gli HP recuperati usando una pozione HP.'],
    'HP Potion Recovery increase': ['Boosts HP Potion Recovery.', 'Amplifica la HP Potion Recovery.'],
    'MP Cost': ['Resource needed for MP Skills.\nNegative value reduces costs.\nMP cost reduction is capped at 60%.', 'Risorsa richiesta dalle skill a MP.\nUn valore negativo riduce il costo.\nLa riduzione massima è 60%.'],
    'MP Gain increase': ['Increases amount of MP restored with skills.', 'Aumenta gli MP recuperati con le skill.'],
    'Rage Gain increase': ['Increases amount of Rage restored with skills.', 'Aumenta la Rage recuperata con le skill.']
  };

  // Skill dell'Assassin: i numeri del gioco valgono al livello 1 e crescono con la skill
  const SKILL = {
    'Quick Slice': ['Deals 65 (+77% Attack) damage to up to 4 enemies within 4m and restores 100 MP.', 'infligge 65 (+77% Attack) danni a un massimo di 4 nemici entro 4 m e recupera 100 MP.'],
    'Savage Roar': ['Deals 73 (+93% Attack) damage to up to 4 enemies within 4m.\n2 Stagger Gauge Damage', 'infligge 73 (+93% Attack) danni a un massimo di 4 nemici entro 4 m.\n2 danni alla barra di Stagger'],
    'Shadowstrike': ['Moves behind a target within 20m and deals 52 (+100% Attack) damage, rotates, and inflicts Stun for 3s.\n10 Stagger Gauge Damage', 'ti sposta alle spalle di un bersaglio entro 20 m, infligge 52 (+100% Attack) danni, lo gira e lo stordisce per 3 s.\n10 danni alla barra di Stagger'],
    'Ambush': ['Deals 126 (+138% Attack) damage to a target within 4m. Increases damage by 30% on landing as a Back Attack. Grants Bloodlust for 7s on skill use. (Up to 3 Bloodlust stacks)\nBloodlust: Increases Double Chance by 2%\n10 Stagger Gauge Damage', 'infligge 126 (+138% Attack) danni a un bersaglio entro 4 m. Alle spalle i danni aumentano del 30%. Usandola ottieni Bloodlust per 7 s. (Fino a 3 cariche di Bloodlust)\nBloodlust: aumenta la Double Chance del 2%\n10 danni alla barra di Stagger'],
    'Heart Gore': ['Triggers on landing a Critical Hit, dealing 111 (+122% Attack) damage to up to 4 enemies within 4m and restoring 100 MP. Deals 80% more damage while Bloodlust is active. Can be used up to 3 consecutive times.\n5 Stagger Gauge Damage', 'si attiva con un colpo critico: infligge 111 (+122% Attack) danni a un massimo di 4 nemici entro 4 m e recupera 100 MP. Con Bloodlust attivo infligge l’80% di danni in più. Si può usare fino a 3 volte di fila.\n5 danni alla barra di Stagger'],
    'Storm Rampage': ['Deals 107 (+82.5% Attack) damage to a target afflicted with Stagger within 4m.', 'infligge 107 (+82,5% Attack) danni a un bersaglio in stato di Stagger entro 4 m.'],
    'Whirlwind Slice': ['Deals 300 (+177% Attack) damage to a target within 4m with a 40% chance to rotate and inflict Stun for 3s on Evasion. 100% to inflict Stun on NPC targets.\n7 Stagger Gauge Damage', 'infligge 300 (+177% Attack) danni a un bersaglio entro 4 m; dopo una schivata ha il 40% di probabilità di girarlo e stordirlo per 3 s. Contro gli NPC lo stordimento è al 100%.\n7 danni alla barra di Stagger'],
    'Flash Slice': ['Moves to the opposite side of a target within 4m and deals 181 (+107% Attack) damage to up to 4 enemies, with a 40% chance to inflict Blind for 3s. 100% chance to inflict Blind on NPC targets.\n7 Stagger Gauge Damage', 'ti sposta dal lato opposto di un bersaglio entro 4 m e infligge 181 (+107% Attack) danni a un massimo di 4 nemici, con il 40% di probabilità di accecarli per 3 s. Contro gli NPC l’accecamento è al 100%.\n7 danni alla barra di Stagger'],
    'Infiltrate': ['Moves behind a target within 10m and deals 239 (+105% Attack) damage with a 50% chance to inflict Blind for 3s after using [Dodge] or while flying. 100% chance to inflict Blind on NPC targets.\n10 Stagger Gauge Damage', 'dopo [Dodge] o in volo, ti sposta alle spalle di un bersaglio entro 10 m e infligge 239 (+105% Attack) danni, con il 50% di probabilità di accecarlo per 3 s. Contro gli NPC l’accecamento è al 100%.\n10 danni alla barra di Stagger'],
    'Shadow Fall': ['Moves to a target afflicted with Stun within 10m, deals 465 (+204% Attack) damage, and inflicts Knockdown for 3s. Has a 5% chance to trigger on attacking a target with Incapacitated Immunity.\n10 Stagger Gauge Damage', 'raggiunge un bersaglio stordito entro 10 m, infligge 465 (+204% Attack) danni e lo atterra per 3 s. Ha il 5% di probabilità di attivarsi attaccando un bersaglio con Incapacitated Immunity.\n10 danni alla barra di Stagger'],
    'Insignia Explosion': ['Selects a target within 20m and deals 603 (+200% Attack) damage to up to 4 enemies within 4m and inflicts Stun for 3s by consuming Insignia. Resets [Heart Gore] cooldown when 5 Insignias are consumed at once. Stun chance is doubled on NPC targets.\nDamage and Stun chance increase based on Insignia stacks.\n1 stack: 663 (+220% Attack) damage, 10% Stun chance\n2 stacks: 783 (+260% Attack) damage, 20% Stun chance\n3 stacks: 1,061 (+352% Attack) damage, 30% Stun chance\n4 stacks: 1,206 (+400% Attack) damage, 40% Stun chance\n5 stacks: 1,507 (+500% Attack) damage, 50% Stun chance\n7 Stagger Gauge Damage', 'sceglie un bersaglio entro 20 m, infligge 603 (+200% Attack) danni a un massimo di 4 nemici entro 4 m e li stordisce per 3 s consumando le Insignia. Consumandone 5 insieme azzera la ricarica di [Heart Gore]. Contro gli NPC la probabilità di stordire è doppia.\nDanni e probabilità di stordire crescono con le Insignia.\n1 carica: 663 (+220% Attack) danni, 10% di stordire\n2 cariche: 783 (+260% Attack) danni, 20% di stordire\n3 cariche: 1.061 (+352% Attack) danni, 30% di stordire\n4 cariche: 1.206 (+400% Attack) danni, 40% di stordire\n5 cariche: 1.507 (+500% Attack) danni, 50% di stordire\n7 danni alla barra di Stagger'],
    'Defiance': ['Removes Stun, Knockdown, Airborne, Grab, Frost, and Fear from the caster and grants Tenacity for 5s.\nTenacity: Grants Status Effect Immunity\nUnaffected by cooldown reduction effects from skills.', 'ti libera da stordimento, atterramento, sollevamento, presa, gelo e paura e ti dà Tenacity per 5 s.\nTenacity: immunità agli effetti di stato\nLe skill che riducono la ricarica non hanno effetto.'],
    'Heightened Sixth Sense': ['Increases the caster\'s Evasion by 200 and HP by 200. Increases Max HP by an extra 6% and restores 85-102 HP on Evasion. Cooldown: 3s', 'aumenta la tua Evasion di 200 e gli HP di 200. Quando schivi, aumenta gli HP massimi di un altro 6% e recupera 85-102 HP. Ricarica: 3 s'],
    'Exploit Weakness': ['Increases the caster\'s Critical Hit by 100. Has a 25% chance to increase Attack by 5.5% for 10s and a 7% chance to summon up to 5 clones on landing a Critical Hit. Each clone deals 17 (+13.8% Attack) damage and grants 1 Insignia for 15s. (Up to 5 Insignia stacks)\nClone Cooldown: 1s\nAttack Increase Cooldown: 1s', 'aumenta il tuo Critical Hit di 100. Con un colpo critico hai il 25% di probabilità di aumentare l’Attack del 5,5% per 10 s e il 7% di evocare fino a 5 cloni. Ogni clone infligge 17 (+13,8% Attack) danni e dà 1 Insignia per 15 s. (Fino a 5 cariche di Insignia)\nRicarica dei cloni: 1 s\nRicarica dell’aumento di Attack: 1 s'],
    'Apply Poison': ['Has a 15% chance to reduce the target\'s Incoming Heal by 25%, HP Potion Recovery by 25%, HP absorption by 12.5%, and inflict Poison for 10s on landing an attack. Poison deals 233 (+138% Attack) Damage over Time every 1s.\nCooldown: 1s', 'colpendo, ha il 15% di probabilità di ridurre Incoming Heal del 25%, HP Potion Recovery del 25% e assorbimento di HP del 12,5% del bersaglio, e di avvelenarlo per 10 s. Il veleno infligge 233 (+138% Attack) danni ogni 1 s.\nRicarica: 1 s'],
    'Rear Smite': ['Increases the caster\'s Back Attack Damage Boost by 3%, PvE Damage Boost by 3%, and PvP Damage Boost by 1.5%.', 'aumenta il tuo Back Attack Damage Boost del 3%, il PvE Damage Boost del 3% e il PvP Damage Boost dell’1,5%.'],
    'Assault Stance': ['Increases the caster\'s Critical Damage Boost by 6%.', 'aumenta il tuo Critical Damage Boost del 6%.'],
    'Impact Hit': ['Increases the caster\'s Impact-type Chance by 11.2% and Double Chance by 0.3%.', 'aumenta la probabilità dei tuoi effetti di tipo Impact dell’11,2% e la Double Chance dello 0,3%.'],
    'Ambush Stance': ['Grants Ambush Stance for 10s when using skills that rush or involve movement. Ambush Stance: Has a 50% chance to deal 152 (+39% Attack) damage on landing an attack. Cooldown: 1s', 'usando skill di scatto o di movimento ottieni Ambush Stance per 10 s. Ambush Stance: colpendo, hai il 50% di probabilità di infliggere 152 (+39% Attack) danni. Ricarica: 1 s'],
    'Defense Break': ['Reduces the target\'s Defense by 12% and Status Effect Resist by 11% for 10s when landing an attack on a target afflicted with Stagger or an Impact-type status. Cooldown: 20s', 'colpendo un bersaglio in stato di Stagger o di tipo Impact, ne riduce la Defense del 12% e la Status Effect Resist dell’11% per 10 s. Ricarica: 20 s'],
    'Revitalization Contract': ['Increases the caster\'s Status Effect Resist by 17%. Increases Status Effect Resist by 10% for 5s when hit while afflicted with Stun, Knockdown, Airborne, Frost, or Fear (up to 10 stacks). Immediately restores 35% Max HP when HP is 10% or less.\nHealing Cooldown: 60s\nStatus Effect Resist Cooldown: 1s', 'aumenta la tua Status Effect Resist del 17%. Se ti colpiscono mentre subisci stordimento, atterramento, sollevamento, gelo o paura, la aumenta del 10% per 5 s (fino a 10 cariche). Con il 10% di HP o meno recupera subito il 35% degli HP massimi.\nRicarica della cura: 60 s\nRicarica della Status Effect Resist: 1 s'],
    'Determination': ['Deals 228 (+37.5% Attack) damage when landing an attack on a target with 30% HP or less. Cooldown: 1s', 'colpendo un bersaglio con il 30% di HP o meno, infligge 228 (+37,5% Attack) danni. Ricarica: 1 s']
  };
  for (const [name, [en, it]] of Object.entries(SKILL)) TEXT[name] = [`At level 1: ${en}`, `Al livello 1: ${it}`];

  // Famiglie di statistiche scritte dal gioco con la stessa frase
  const block = (en, it) => [`Increases Parry Chance and Shield Block Chance${en}.\nCan Parry after blocking with shield.\nAffected by target's Accuracy and Block Penetration.\n※ Block Damage Reduction Rate varies based on Gear Grade.`,
    `Aumenta la probabilità di parare con l’arma e con lo scudo${it}.\nSi può parare con l’arma dopo aver bloccato con lo scudo.\nDipende da Accuracy e Block Penetration del bersaglio.\n※ La riduzione dei danni varia con il grado del pezzo.`];
  Object.assign(TEXT, {
    'Block': block('', ''),
    'PvE Attack': ['Increases Damage when attacking Monster.', 'Aumenta i danni quando attacchi un mostro.'],
    'PvE Defense': ['Reduces Damage taken when attacked by Monster.', 'Riduce i danni subiti quando ti attacca un mostro.'],
    'PvE Accuracy': ['Accuracy added when attacking monsters.\nOffset by monsters\' Evasion and Block.', 'Accuracy aggiunta quando attacchi i mostri.\nLa contrastano Evasion e Block dei mostri.'],
    'PvE Evasion': ['Additional Evasion against Monster.', 'Evasion aggiuntiva contro i mostri.'],
    'PvE Damage Boost': ['Boosts Damage on Monster.\nAffected by target\'s PvE Damage Tolerance.', 'Amplifica i danni ai mostri.\nDipende dalla PvE Damage Tolerance del bersaglio.'],
    'PvE Damage Tolerance': ['Weakens Damage taken when attacked by Monster.', 'Attenua i danni subiti quando ti attacca un mostro.'],
    'Boss Attack': ['Increases Damage when attacking Boss Monster.', 'Aumenta i danni quando attacchi un boss.'],
    'Boss Defense': ['Reduces Damage taken when attacked by Boss Monster.', 'Riduce i danni subiti quando ti attacca un boss.'],
    'Boss Damage Boost': ['Boosts Damage on Boss.\nAffected by target\'s Boss Damage Tolerance.', 'Amplifica i danni ai boss.\nDipende dalla Boss Damage Tolerance del bersaglio.'],
    'Boss Damage Tolerance': ['Weakens Damage taken from Boss.', 'Attenua i danni subiti dai boss.'],
    'PvP Attack': ['Increases Damage when attacking Character.', 'Aumenta i danni quando attacchi un altro personaggio.'],
    'PvP Defense': ['Reduces Damage taken when attacked by Character.', 'Riduce i danni subiti quando ti attacca un altro personaggio.'],
    'PvP Damage Boost': ['Boosts damage when attacking characters.\nAffected by the target\'s PvP Damage Tolerance.', 'Amplifica i danni quando attacchi altri personaggi.\nDipende dalla PvP Damage Tolerance del bersaglio.'],
    'PvP Damage Tolerance': ['Weakens Damage taken when attacked by Character.', 'Attenua i danni subiti quando ti attacca un altro personaggio.'],
    'PvP Accuracy': ['Accuracy added when attacking characters.\nOffset by the character\'s Evasion and Block.', 'Accuracy aggiunta quando attacchi altri personaggi.\nLa contrastano la loro Evasion e il loro Block.'],
    'PvP Evasion': ['Evades Character\'s Attack. Max Evasion Rate is 30%.', 'Schiva gli attacchi degli altri personaggi. La probabilità massima di schivata è 30%.'],
    'PvP Critical Hit': ['Increases Critical Hit Rate when attacking Character.', 'Aumenta la probabilità di colpo critico quando attacchi un altro personaggio.'],
    'PvP Critical Hit Resist': ['Reduces target\'s Critical Hit Rate when attacked by Character.', 'Riduce la probabilità di colpo critico di un altro personaggio quando ti attacca.'],
    'PvP Block Penetration': ['Ignores player Block Chance.', 'Ignora la probabilità di Block dei giocatori.'],
    'PvP Block': block(' against players', ' contro i giocatori')
  });
  for (const g of ['Cogni', 'Fera', 'Natura', 'Varian']) Object.assign(TEXT, {
    [`${g} Attack`]: [`Increases Damage when attacking ${g}.`, `Aumenta i danni quando attacchi un ${g}.`],
    [`${g} Defense`]: [`Reduces Damage taken from ${g}.`, `Riduce i danni subiti dai ${g}.`],
    [`${g} Accuracy`]: [`Accuracy added when attacking ${g}.\nOffset by the ${g}'s Evasion and Block.`, `Accuracy aggiunta quando attacchi un ${g}.\nLa contrastano Evasion e Block del ${g}.`],
    [`${g} Evasion`]: [`Increases chance to evade incoming attacks when attacked by ${g}.`, `Aumenta la probabilità di schivare gli attacchi dei ${g}.`],
    [`${g} Critical Hit`]: [`Increases Critical Hit Rate when attacking ${g}.`, `Aumenta la probabilità di colpo critico quando attacchi un ${g}.`],
    [`${g} Critical Hit Resist`]: [`Reduces Critical Hit Rate when attacked by ${g}.`, `Riduce la probabilità di colpo critico quando ti attacca un ${g}.`],
    [`${g} Block Penetration`]: [`Ignores ${g} Block Chance when attacking ${g}.`, `Ignora la probabilità di Block dei ${g} quando li attacchi.`],
    [`${g} Block`]: [`Increases Block Chance when attacked by ${g}.`, `Aumenta la probabilità di Block quando ti attacca un ${g}.`],
    [`${g} Damage Boost`]: [`Boosts Damage when attacking ${g}.\nAffected by target's ${g} Damage Tolerance.`, `Amplifica i danni quando attacchi un ${g}.\nDipende dalla ${g} Damage Tolerance del bersaglio.`],
    [`${g} Damage Tolerance`]: [`Weakens Damage taken when attacked by ${g}.`, `Attenua i danni subiti quando ti attacca un ${g}.`]
  });
  for (const [e, it] of Object.entries({ Water: 'd’acqua', Fire: 'di fuoco', Wind: 'di vento', Earth: 'di terra' })) Object.assign(TEXT, {
    [`${e} Attack`]: [`Increases Damage when attacking with ${e}.`, `Aumenta i danni degli attacchi ${it}.`],
    [`${e} Defense`]: [`Reduces Damage taken from ${e}.`, `Riduce i danni ${it} subiti.`],
    [`${e} Boost`]: [`Boosts Damage when attacking with ${e}.\nAffected by target's ${e} Tolerance.`, `Amplifica i danni degli attacchi ${it}.\nDipende dalla ${e} Tolerance del bersaglio.`],
    [`${e} Tolerance`]: [`Weakens Damage taken when attacked by ${e}.`, `Attenua i danni subiti dagli attacchi ${it}.`]
  });
  const STATUS = { 'Status Effect': 'con effetti di stato', Stun: 'di stordimento', Airborne: 'di sollevamento', Grab: 'di presa', Fear: 'di paura', Sleep: 'di sonno', Polymorph: 'di trasformazione',
    Taunt: 'di provocazione', Seal: 'di sigillo', Frost: 'di gelo', Paralyze: 'di paralisi', Root: 'di immobilizzazione', Blind: 'di accecamento', Lethargy: 'di letargia', Slow: 'di rallentamento', Poison: 'di veleno', Bleed: 'di sanguinamento' };
  for (const [s, it] of Object.entries(STATUS)) Object.assign(TEXT, {
    [`${s} Chance`]: [`Increases the chance of landing ${s} skills by a certain rate.`, `Aumenta di una certa percentuale la riuscita delle skill ${it}.`],
    [`${s} Resist`]: [`Reduces the target's chance of landing ${s} skills by a certain rate.`, `Riduce di una certa percentuale la riuscita delle skill ${it} del bersaglio.`]
  });
  // "Natural … Regen" da solo compare sui pezzi ma non nel glossario del gioco
  for (const [when, en, it] of [['', '', ''], ['Combat ', ' during combat', ' in combattimento'], ['Out-of-Combat ', ' when out of combat', ' fuori dal combattimento']])
    for (const what of ['HP', 'MP', 'Stamina', 'Flight Power', 'Rage']) TEXT[`${when}Natural ${what} Regen`] = [`Restores ${what} at set intervals${en}.`, `Recupera ${what} a intervalli regolari${it}.`];
  // Altri modi in cui il gioco scrive gli stessi nomi
  for (const s of ['Attack', 'Defense', 'Accuracy', 'Evasion']) TEXT[`${s} Bonus`] = TEXT[s];
  for (const s of Object.keys(TEXT)) if (s.endsWith(' increase')) TEXT[s.replace(/i(ncrease)$/, 'I$1')] = TEXT[s];
  // Senza un testo del gioco: queste due sono scritte per il sito
  TEXT['Item Level'] = ['Level of the piece. In brackets, what enhancement and other upgrades add.', 'Livello del pezzo. Tra parentesi quanto aggiungono potenziamento e altre migliorie.'];
  TEXT['Effect Activation Cooldown'] = ['Minimum time between two activations.', 'Tempo minimo tra due attivazioni dell’effetto.'];

  // Voci del sito: valgono come etichette, non dentro le frasi. [nome inglese, nome italiano, testo inglese, testo italiano]
  const LABEL = [
    ['Combat Power', 'Combat Power', 'Overall strength of the character, calculated by the game. It decides which dungeons you can enter.', 'Forza totale del personaggio, calcolata dal gioco. Decide in quali dungeon puoi entrare.'],
    ['Gear Score', 'Gear Score', 'Overall level of your equipment, called Item Level in the game. Better and more enhanced pieces raise it.', 'Livello complessivo dell’equipaggiamento, nel gioco Item Level. Sale con pezzi migliori e potenziati.'],
    ['Build gap', 'Alla build mancano', 'Skill levels still missing, in total, to reach the build from the video.', 'Livelli di skill che mancano, in totale, per arrivare alla build del video.'],
    ['Daevanion', 'Daevanion', 'Nodes unlocked on the Daevanion boards. They give stats and skill levels.', 'Nodi sbloccati sulle tavole Daevanion. Danno statistiche e livelli alle skill.'],
    ['Titles', 'Titoli', 'Titles you own. Many give a permanent bonus even when not worn.', 'Titoli ottenuti. Molti danno un bonus permanente, anche senza indossarli.'],
    ['Data from', 'Dati del', 'Last reading from the official site. The online version repeats it every 6 hours.', 'Ultima lettura dal sito ufficiale. La versione online la ripete ogni 6 ore.'],
    ['Enhancement', 'Potenziamento', 'Enhancement level, out of the maximum. Each level raises the main stats.', 'Livello di potenziamento, sul massimo possibile. Ogni livello alza le statistiche principali.'],
    ['Enhance Level', 'Enhance Level', 'Enhancement of the card. Each level also adds one level to a skill.', 'Potenziamento della carta. Ogni livello aggiunge anche un livello a una skill.'],
    ['Breakthrough', 'Breakthrough', 'Extra levels beyond the maximum enhancement, obtained with Amplify Stones.', 'Livelli extra oltre il potenziamento massimo, ottenuti con le Amplify Stone.'],
    ['Soul bind', 'Soul bind', 'How close the soul bind lines are to their highest value.', 'Quanto le righe del soul bind sono vicine al loro valore massimo.'],
    ['Free slots', 'Slot liberi', 'Slots still empty for magic stones.', 'Spazi ancora vuoti per le pietre magiche.'],
    ['Base', 'Base', 'Levels from skill points and Daevanion.', 'Livelli ottenuti con i punti skill e la Daevanion.'],
    ['Arcana', 'Arcana', 'Levels added by the Arcana cards.', 'Livelli aggiunti dalle carte Arcana.'],
    ['Gear', 'Gear', 'Levels added by the soul bind of your equipment.', 'Livelli aggiunti dal soul bind dell’equipaggiamento.'],
    ['Rings', 'Anelli', 'Levels added by the soul bind of the two rings.', 'Livelli aggiunti dal soul bind dei due anelli.'],
    ['Total', 'Totale', 'Skill level: the sum of the other columns.', 'Livello della skill: la somma delle altre colonne.'],
    ['Any skill', 'Skill a scelta', 'One more level on any skill: the build does not need a specific one.', 'Un livello in più a una skill qualsiasi: alla build non ne serve una precisa.'],
    ...['Parchment', 'Compass', 'Bell', 'Mirror', 'Chalice', 'Scales'].map(c => [c, c, `Levels added by the ${c} card.`, `Livelli aggiunti dalla carta ${c}.`])
  ];
  const all = new Map(Object.entries(TEXT));
  for (const [en, it, ...text] of LABEL) { all.set(en, text); all.set(it, text); }
  // Prima i nomi lunghi: "Ambush Stance" non deve fermarsi ad "Ambush"
  const list = Object.keys(TEXT).sort((a, b) => b.length - a.length).map(s => s.replace(/[[\]]/g, '\\$&'));
  return { about: name => { const text = all.get(name); return text && T(text[1], text[0]); }, names: new RegExp(`(?<!\\w)(${list.join('|')})(?!\\w)`, 'g') };
})();
