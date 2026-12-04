/* ReezTech — bahasa ID (default) / EN. Teks statis diganti lewat kamus EN→ID; teks dinamis memakai ReezLang.pick(en, id). */
(() => {
  'use strict';
  const DICT = window.REEZ_DICT || {};
  const ATTR = ['alt', 'aria-label', 'placeholder', 'content', 'data-msg', 'data-t', 'data-d', 'data-alt'];
  const KEY = 'reez-lang';
  let lang = 'id';
  try {
    const q = new URLSearchParams(location.search).get('lang');
    const s = localStorage.getItem(KEY);
    lang = (q === 'id' || q === 'en') ? q : (s === 'id' || s === 'en' ? s : 'id');
  } catch (e) { /* storage tidak tersedia */ }

  const recs = [];
  const lookup = (str) => DICT[str.trim()];
  const withSpace = (orig, tr) => orig.slice(0, orig.length - orig.trimStart().length) + tr + orig.slice(orig.trimEnd().length);

  // Kumpulkan teks statis & atribut
  const walker = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => /^(SCRIPT|STYLE|NOSCRIPT)$/.test(n.parentNode.nodeName) || !n.data.trim() ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
  });
  for (let n; (n = walker.nextNode());) {
    const id = lookup(n.data);
    if (id !== undefined) recs.push({ n, en: n.data, id: withSpace(n.data, id) });
  }
  document.querySelectorAll('*').forEach((el) => {
    if (el.tagName === 'META' && !/^(description|og:title|og:description)$/.test(el.getAttribute('name') || el.getAttribute('property') || '')) return;
    ATTR.forEach((a) => {
      if (!el.hasAttribute(a)) return;
      const v = el.getAttribute(a), id = DICT[v];
      if (id !== undefined) recs.push({ el, a, en: v, id });
    });
  });

  const btns = [...document.querySelectorAll('[data-lang]')];
  function apply() {
    recs.forEach((r) => {
      const v = lang === 'id' ? r.id : r.en;
      if (r.n) r.n.data = v; else r.el.setAttribute(r.a, v);
    });
    document.documentElement.lang = lang;
    btns.forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  }
  function set(l, silent) {
    if (l !== 'en' && l !== 'id') return;
    lang = l;
    try { localStorage.setItem(KEY, l); } catch (e) { /* abaikan */ }
    apply();
    if (!silent) document.dispatchEvent(new CustomEvent('langchange', { detail: l }));
  }
  btns.forEach((b) => b.addEventListener('click', () => set(b.dataset.lang)));

  window.ReezLang = { get lang() { return lang; }, set, pick: (en, id) => (lang === 'id' ? id : en) };
  apply();
})();
