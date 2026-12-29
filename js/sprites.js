// Pixel art del sito: ogni lettera è un pixel, il punto è trasparente. Usato da scene.js e per le icone.
window.Sprites = (function () {
  const PAL = { k: '#17131c', w: '#e8edf0', a: '#a9b4bf', d: '#6d7885', D: '#48505c', y: '#f0b94f', Y: '#b97a2c', r: '#b23a3a', R: '#7a2430',
    s: '#e3b08a', S: '#b97d5c', h: '#3b4766', H: '#5a6c95', c: '#8c2f3a', C: '#bb4b4a', b: '#7a4f2e', B: '#a8733f', l: '#553522', L: '#8a5a36',
    v: '#4d3a7a', V: '#7558ad', e: '#a9ecff', p: '#38415a', g: '#4f7a3f', G: '#7da854', o: '#c9713a' };
  const MAPS = {
    assassin: ['....kkkkk...', '...khHHhhk..', '..khHHhhhhk.', '..khHkkkkhk.', '..khksssskk.', '..khksesekk.', '...khkssskk.', '..kCkkkkkck.', '.kCCchhhcck.',
      '.kCchHhhhck.', '.kCchHhhhckw', '.kCkhyyyhkkw', '.kCkhhhhhksw', '.kCchhkhhckl', '.kCchk.khck.', '..kckk.kkk..', '...kllkllk..', '...kkk.kkk..'],
    smith: ['...kkkkkk...', '..ksssssSk..', '..kskssksk..', '..kssssssk..', '..koossook..', '..kooooook..', '.kkkooookkk.', 'ksskLooLkssk', 'ksskLLLLkssk',
      'kSskLLLLksSk', '.kkkLLLLkkk.', '..kkLlLLkk..', '..kpLlLLpk..', '..kpLLLLpk..', '..kppkkppk..', '..kllk.kllk.', '..kkkk.kkkk.'],
    mage: ['.....kk.....', '....kvvk....', '....kvVk....', '...kvvVvk...', '...kyyyyk...', '.kkvvVVvvkk.', '.kkksssskkk.', '..kskssksk..', '..kwsssswk..',
      '..kwwwwwwk..', '.kvkwwwwkvk.', '.kvVkwwkvVk.', 'ksvVvwwvvVsk', '.kkvVvvvvkk.', '..kvVvvvvk..', '..kvVvvvvk..', '.kvvVvvvvvk.', '.kkkkkkkkkk.'],
    knight: ['....rrr...', '...kkkkr..', '..kawaak..', '..kaaadk..', '..kkkkkk..', '..kawadk..', '.kkkkkkkk.', 'kawkyykadk', 'kaakrrkadk', 'kkakrrkakk', '.kkkrrkkk.', '..kaaadk..'],
    legsA: ['..kakkak..', '..kdk.kdk.', '..kkk.kkk.'],
    legsB: ['...kadk...', '...kddk...', '...kkkk...'],
    cat: ['D.D......', 'DDD......', 'yDyDDDD..', 'DDDDDDDD.', '.DDDDDDD.', '.D.D.D.D.'],
    sword: ['............kkkk', '...........kwwwk', '..........kwwdk.', '.........kwwdk..', '........kwwdk...', '.......kwwdk....', '......kwwdk.....', '.kk..kwwdk......',
      '.kyk.kwdk.......', '..kykkdk........', '...kyykk........', '...kkyyk........', '..kbkkkyk.......', '.kbk...kyk......', 'kbk.....kk......', 'kkk.............'],
    card: ['................', '...kkkkkkkkkk...', '..kyyyyyyyyyyk..', '..kyRRRRRRRRyk..', '..kyRRRwwRRRyk..', '..kyRRwyywRRyk..', '..kyRwyyyywRyk..', '..kyRwyyyywRyk..',
      '..kyRRwyywRRyk..', '..kyRRRwwRRRyk..', '..kyRRRRRRRRyk..', '..kyRRryyrRRyk..', '..kyRRRRRRRRyk..', '..kyyyyyyyyyyk..', '...kkkkkkkkkk...', '................'],
    anvil: ['................', '................', '..kkkkkkkkkkkkk.', '.kwwwwwwwwwwwak.', 'kaaddddddddddk..', '.kkdddddddddk...', '...kkdddddkk....', '.....kdddk......', '.....kdddk......',
      '....kkdddkk.....', '...kdddddddk....', '..kwddddddddk...', '..kDDDDDDDDDk...', '..kkkkkkkkkkk...', '................', '................'],
    castle: ['.......kr.......', '.......krrr.....', '.......krr......', '.......k........', '.....kkkkkk.....', '.....kwaadk.....', 'kkkk.kakkdk.kkkk', 'kwdkkkakkdkkkwdk',
      'kaadkkaaddkkaadk', 'kakakaaaaddkakdk', 'kakakaakkadkakdk', 'kaaaaakLLkaaaadk', 'kaaaaakLLkaaaadk', 'kaaaaakLLkaaaddk', 'kkkkkkkkkkkkkkkk', '................'],
    sun: ['................', '.......yy.......', '.......yy.......', '..yy........yy..', '..yy.kkkkkk.yy..', '....kyyyyyyk....', '....kywwyyyk....', '.yy.kywyyyyk.yy.',
      '.yy.kyyyyyyk.yy.', '....kyyyyyYk....', '....kyyyyYYk....', '..yy.kkkkkk.yy..', '..yy........yy..', '.......yy.......', '.......yy.......', '................'],
    moon: ['................', '.....kkkkk......', '...kkwwwkk......', '..kwwwkk........', '..kwwk..........', '.kwwak..........', '.kwwak..........', '.kwwak..........',
      '.kwwwak.....kk..', '.kwwwaakkkkkak..', '..kwwwaaaaaak...', '..kwwwwwwwaak...', '...kkwwwwakk....', '.....kkkkk......', '................', '................'],
    fire: ['................', '.......k........', '......kyk.......', '......kyk..k....', '.....krykkkyk...', '....krryyrryk...', '....kryyyyrrk...', '...krryyyyyrrk..',
      '...kryywwyyrrk..', '...kryywwwyrrk..', '...krrywwwyrrk..', '....krrywyrrk...', '.....kkkkkkk....', '...kbBbbkbBbbk..', '...kkkkkkkkkkk..', '................']
  };
  // mirror = capovolto in orizzontale
  function paint(g, name, x, y, mirror) {
    MAPS[name].forEach((line, j) => { for (let i = 0; i < line.length; i++) {
      const c = PAL[line[mirror ? line.length - 1 - i : i]];
      if (c) { g.fillStyle = c; g.fillRect(x + i, y + j, 1, 1); }
    } });
  }
  function svg(name, mirror) {
    const map = MAPS[name]; let out = '';
    map.forEach((line, y) => { const l = mirror ? [...line].reverse().join('') : line;
      for (const m of l.matchAll(/([a-zA-Z])\1*/g)) out += `<path fill="${PAL[m[1]]}" d="M${m.index} ${y}h${m[0].length}v1h-${m[0].length}z"/>`; });
    return `<svg class="px" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${map[0].length} ${map.length}" shape-rendering="crispEdges" aria-hidden="true">${out}</svg>`;
  }
  return { paint, svg, PAL, MAPS };
})();
