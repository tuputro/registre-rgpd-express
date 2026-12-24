/* exemple.js — le dossier fictif, à feuilleter pièce par pièce. */
(function () {
  'use strict';
  const { $, $$, h } = K, s = RGPD.exemple(), pv = K.preview({ el: $('#lecteur'), make: () => RGPD.dossier(s, 'EXEMPLE') }), d = pv.doc, m = RGPD.modele(s);
  const L = [['Couverture', 0], ['Sommaire', 1]].concat(RGPD.pieces(m).map(p => [p.titre, d.sec[p.id]])), ix = $('#index');
  ix.append(...L.map(([t, p]) => h('li', h('button', { type: 'button', onclick: () => { pv.goto(p); suit(); if (innerWidth <= 900) $('.table-l').scrollIntoView({ behavior: K.calm ? 'auto' : 'smooth' }); } }, h('span', t), h('span', String(p + 1))))));
  const page = () => +(($('.k-pg').textContent.match(/\d+/) || [1])[0]) - 1, suit = () => { const p = page(); let n = 0; L.forEach((l, i) => { if (l[1] <= p) n = i; }); $$('button', ix).forEach((b, i) => i === n ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); };
  new MutationObserver(suit).observe($('.k-pg'), { childList: true, characterData: true, subtree: true }); suit();
  addEventListener('keydown', e => { if (/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName) || $('dialog[open]')) return; const b = e.key === 'ArrowRight' ? '[aria-label="Page suivante"]' : e.key === 'ArrowLeft' ? '[aria-label="Page précédente"]' : ''; if (b) { const x = $(b); if (x && !x.disabled) x.click(); } });
  $('#specimen').addEventListener('click', async e => { const b = e.currentTarget; b.setAttribute('aria-busy', 'true'); await new Promise(r => setTimeout(r, 30)); if (await K.download(await RGPD.dossier(s, 'SPÉCIMEN').blob(), 'exemple-dossier-rgpd.pdf')) K.toast('Spécimen téléchargé'); b.removeAttribute('aria-busy'); });
})();
