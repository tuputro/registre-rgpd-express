/* site.js — animations du site : classeur d'accueil, rangement au défilement, intercalaires, sommaire des guides. */
(function () {
  'use strict';
  const { $, $$, calm } = K, lerp = (a, b, t) => a + (b - a) * t, clamp = x => Math.max(0, Math.min(1, x)), doux = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const visible = (el, f) => 'IntersectionObserver' in window ? new IntersectionObserver(e => f(e[0].isIntersecting), { threshold: .05 }).observe(el) : f(true);

  /* espaces insécables dans les textes créés par script */
  K.insecables = el => { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const t = n.data.replace(/ ([?!:;»€])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/ (\d)/g, (m, d, i, s) => /\d$/.test(s.slice(0, i)) ? '\u00a0' + d : m); if (t !== n.data) n.data = t; } };

  /* ---------- accueil : la page se compose, puis part dans le tiroir ---------- */
  const scene = $('[data-scene]');
  if (scene) {
    const ill = $('.ill', scene), f = $('[data-feuille]', scene), choix = $('#m'), bt = $('[data-pause]', scene); let pages = ['couverture', 'plan', 'registre', 'politique', 'affichette'].map(p => `<img src="assets/pages/${p}.svg" alt="Page du dossier d’exemple" width="595" height="842">`), i = 0, arret = calm, vu = true, t;
    const compose = () => { if (!calm) f.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 900, easing: 'cubic-bezier(.3,.7,.2,1)' }); };
    const suivante = () => { clearTimeout(t); if (arret || !vu || document.hidden) { t = setTimeout(suivante, 1500); return; } const a = f.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(18%,-14%) scale(.8) rotate(5deg)', opacity: 1, offset: .5 }, { transform: 'translate(46%,2%) scale(.3) rotate(0)', opacity: 0 }], { duration: 760, easing: 'cubic-bezier(.5,0,.5,1)' }); a.onfinish = () => { i = (i + 1) % pages.length; f.innerHTML = pages[i]; compose(); t = setTimeout(suivante, 4600); }; };
    if (!calm) { ill.classList.add('vit'); bt.hidden = false; t = setTimeout(suivante, 4200); visible(scene, v => { vu = v; ill.classList.toggle('fige', !v || arret); }); }
    bt.addEventListener('click', () => { arret = !arret; ill.classList.toggle('fige', arret); $('span', bt).textContent = arret ? 'Relancer l’animation' : 'Arrêter l’animation'; });
    choix.addEventListener('change', () => { const id = choix.value; if (!id || !window.RGPD) return; const s = Object.assign({ metier: id, ent: { nom: 'Votre entreprise' }, sal: 1 }, RGPD.prefill(id)), d = RGPD.dossier(s, 'APERÇU'); pages = ['couverture', 'plan', 'registre', 'politique', 'mentions'].map(k => d.svg(k === 'couverture' ? 0 : d.sec[k])); i = 0; f.innerHTML = pages[0]; compose(); clearTimeout(t); if (!calm) t = setTimeout(suivante, 3200); });
  }

  /* ---------- rangement au défilement (ou une seule fois, au passage, sur petit écran) ---------- */
  const zone = $('[data-range]');
  if (zone && !calm) {
    const obs = $$('.ob', zone).map(e => ({ e, x: +e.dataset.x, y: +e.dataset.y, r: +e.dataset.r, t: +e.dataset.t, s: +e.dataset.s, n: +e.dataset.n })), tr = $$('.tr', zone).map(e => ({ f: $('.tr-f', e), n: $('.tr-n', e), c: $('.tr-c', e), m: e.transform.baseVal.getItem(0).matrix })), et = $$('.etapes li', zone), grand = matchMedia('(min-width:901px) and (min-height:620px)'); let vus = [], etape = -1;
    const D = .19, S = n => .17 + n * .042, fd = $('.fin-d', zone);
    const pose = p => {
      zone.style.setProperty('--p', p.toFixed(4)); const nb = tr.map(() => 0), ouv = tr.map(() => 0);
      obs.forEach(o => { const q = clamp((p - S(o.n)) / D), m = tr[o.t].m, cx = m.e + 230, cy = m.f + 4, k = doux(clamp(q / .8)), z = clamp((q - .8) / .2), arc = Math.sin(k * Math.PI) * -70, x = lerp(o.x, cx, k), y = lerp(o.y, cy - 34, k) + arc + z * 46, s = lerp(o.s, .5, k) * (1 - z * .25); o.e.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${lerp(o.r, 0, k).toFixed(1)}) scale(${s.toFixed(3)})`); o.e.style.opacity = (1 - z).toFixed(2); if (q >= 1) nb[o.t]++; if (q > .3 && q < 1) ouv[o.t] = Math.max(ouv[o.t], q > .95 ? .4 : 1); });
      tr.forEach((d, i) => { d.f.style.transform = `translate(${-14 * ouv[i]}px,${22 * ouv[i]}px)`; if (vus[i] !== nb[i]) { if (vus[i] != null && nb[i] > vus[i]) d.c.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: 320 }); vus[i] = nb[i]; d.n.textContent = nb[i]; } });
      const a = clamp((p - .84) / .1), k = 1 - Math.pow(1 - a, 3); fd.style.opacity = k.toFixed(2); fd.setAttribute('transform', `translate(255 ${(414 + (1 - k) * 90).toFixed(1)}) rotate(${((1 - k) * -9).toFixed(1)}) scale(${(.8 + .2 * k).toFixed(3)})`);
      const e = p < .14 ? 0 : p < .3 ? 1 : p < .85 ? 2 : 3; if (e !== etape) { etape = e; et.forEach((l, i) => l.classList.toggle('la', i === e)); }
    };
    tr.forEach(d => { d.f.style.transition = 'transform .3s cubic-bezier(.2,.8,.2,1)'; d.c.style.transformBox = 'fill-box'; d.c.style.transformOrigin = 'center'; });
    let tick = 0, joue = false; const lire = () => { tick = 0; if (!grand.matches) return; const q = zone.getBoundingClientRect(); if (q.bottom < -200 || q.top > innerHeight + 200) return; pose(clamp(-q.top / (q.height - innerHeight))); };
    const jouer = () => { if (joue || grand.matches) return; joue = true; const t0 = performance.now(), pas = t => { if (grand.matches) return lire(); const p = clamp((t - t0) / 9000); pose(p); if (p < 1) requestAnimationFrame(pas); }; requestAnimationFrame(pas); };
    addEventListener('scroll', () => { if (!tick) tick = requestAnimationFrame(lire); }, { passive: true }); grand.addEventListener('change', () => { joue = false; lire(); if (!grand.matches) pose(1); });
    pose(0); lire(); if (!grand.matches) new IntersectionObserver((x, o) => { if (x[0].isIntersecting) { jouer(); o.disconnect(); } }, { threshold: .5 }).observe($('.plateau', zone));
  }

  /* ---------- pièces : onglets ---------- */
  const on = $('[data-onglets]');
  if (on) {
    const b = $$('button', on), vue = $('#vue'), img = $('img', vue);
    const montre = (x, foc) => { b.forEach(y => { const o = y === x; y.setAttribute('aria-selected', o); y.tabIndex = o ? 0 : -1; }); vue.setAttribute('aria-labelledby', x.id); if (foc) x.focus(); const src = `assets/pages/${x.dataset.p}.svg`; if (img.getAttribute('src') === src) return; const va = () => { img.src = src; img.alt = `Page « ${$('b', x).textContent} » du dossier d’exemple`; if (!calm) img.animate([{ transform: 'translateY(-26px)', opacity: 0, clipPath: 'inset(0 0 60% 0)' }, { transform: 'none', opacity: 1, clipPath: 'inset(0)' }], { duration: 480, easing: 'cubic-bezier(.2,.8,.2,1)' }); }; if (calm) va(); else img.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(22px)', opacity: 0 }], { duration: 150, easing: 'ease-in' }).onfinish = va; };
    b.forEach((x, i) => { x.addEventListener('click', () => { montre(x); if (innerWidth <= 900) vue.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' }); }); x.addEventListener('keydown', e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); montre(b[(i + d + b.length) % b.length], true); } else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); montre(b[e.key === 'Home' ? 0 : b.length - 1], true); } }); });
    b.forEach(x => x.addEventListener('pointerenter', () => { new Image().src = `assets/pages/${x.dataset.p}.svg`; }, { once: true }));
  }

  /* ---------- questions : la fiche glisse hors du tiroir ---------- */
  $$('.faq details').forEach(d => d.addEventListener('toggle', () => { if (d.open && !calm) $('.rep', d).animate([{ transform: 'translateY(-18px)', opacity: 0, clipPath: 'inset(0 0 100% 0)' }, { transform: 'none', opacity: 1, clipPath: 'inset(0)' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' }); }));

  /* ---------- sommaire des guides ---------- */
  const som = $('[data-somm]');
  if (som) { const l = $$('a', som), h = l.map(a => document.getElementById(decodeURIComponent(a.hash.slice(1)))); let k = 0; const suit = () => { k = 0; let n = -1; h.forEach((x, i) => { if (x && x.getBoundingClientRect().top < 160) n = i; }); l.forEach((a, i) => { a.classList.toggle('ici', i === n); i === n ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }); }; addEventListener('scroll', () => { if (!k) k = requestAnimationFrame(suit); }, { passive: true }); suit(); }
})();
