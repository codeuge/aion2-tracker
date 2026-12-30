// Lingua del sito. T('testo italiano', 'English text') restituisce quello giusto: i due testi stanno sempre uno accanto all'altro.
// Nomi di statistiche, skill, set e pezzi restano come nel gioco. Nell'HTML fisso l'inglese sta in data-en.
window.Lang = (() => {
  const root = document.documentElement, fixed = [...document.querySelectorAll('[data-en]')];
  const attr = el => el.tagName === 'META' ? 'content' : el.hasAttribute('aria-label') ? 'aria-label' : 'textContent';
  const read = (el, a) => a === 'textContent' ? el.textContent : el.getAttribute(a);
  const italian = new Map(fixed.map(el => [el, read(el, attr(el))]));
  const en = () => root.lang === 'en';
  function set(lang) {
    root.lang = lang;
    for (const el of fixed) {
      const a = attr(el), text = en() ? el.dataset.en : italian.get(el);
      if (a === 'textContent') el.textContent = text; else el.setAttribute(a, text);
    }
  }
  set(root.lang);
  return {
    set, en,
    num: n => Number(n).toLocaleString(en() ? 'en-US' : 'it-IT', { useGrouping: 'always' }),
    date: (d, options) => new Date(d).toLocaleString(en() ? 'en-GB' : 'it-IT', options)
  };
})();
window.T = (it, en) => Lang.en() ? en : it;
