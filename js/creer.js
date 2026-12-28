/* creer.js — questionnaire en sept étapes, aperçu en direct, livraison des fichiers. */
(function () {
  'use strict';
  const { $, $$, h, calm } = K, R = RGPD, OFFRE = 'complet';
  const store = K.store('rgpd-dossier', R.vide()), etat = () => store.s, has = (a, x) => Array.isArray(a) && a.includes(x);
  const nomf = x => x + '-' + (R.modele(etat()).nom.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'entreprise');
  const ok = el => { const w = el.closest('.k-field'); if (w) { w.classList.remove('bad'); const e = $('.k-err', w); if (e) e.textContent = ''; } };
  let wiz, pv;

  /* ---------- métier ---------- */
  const prendre = async (id, force) => {
    const s = etat(), avant = s.metier; if (avant === id && !force) return; const p = R.prefill(id);
    if (avant && avant !== id && s.touche && !(await K.confirm('Repartir des réponses de ce métier ?', h('p', `Les usages et les outils cochés vont être remplacés par ceux de « ${R.metier(id).nom} ». Vos coordonnées ne changent pas.`), 'Remplacer'))) { store.set('metier', id); return; }
    Object.assign(s, { metier: id, trait: p.trait, outils: p.outils, touche: false }); store.touch();
  };
  const metier = (el, st, fini) => {
    const q = h('input', { type: 'search', class: 'champ-m', placeholder: 'Coiffure, garage, kiné…', 'aria-label': 'Chercher un métier', autocomplete: 'off', maxlength: 40, onkeydown: e => { if (e.key === 'Enter') { e.preventDefault(); const v = $$('.met', box).filter(x => !x.hidden); if (v.length === 1) $('input', v[0]).click(); } }, oninput: () => filtre() }), vide = h('p.k-help', { role: 'status' }), box = h('div', { role: 'radiogroup', 'aria-label': 'Votre métier' });
    const plat = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const L = R.metiers.filter(m => m.id !== 'autre').sort((a, b) => a.nom.localeCompare(b.nom, 'fr')).concat(R.metier('autre'));
    box.append(h('div.metiers', L.map(m => { const c = h('input', { type: 'radio', name: 'metier', value: m.id, 'aria-label': `${m.nom} : ${m.ex}`, onchange: async () => { await prendre(m.id); ok(el); coche(); fini(); }, onclick: e => { if (e.detail) avance(); } }), l = h('label.met', c, h('span', h('b', m.nom.replace('bien-être', 'bien-\u2060être')), h('small', m.ex))); l._t = plat(m.nom + ' ' + m.ex + ' ' + m.fam); return l; })));
    let minut; const avance = () => { clearTimeout(minut); minut = setTimeout(() => { if (el.isConnected && !$('dialog[open]') && etat().metier) el.closest('form').requestSubmit(); }, calm ? 0 : 520); };
    const coche = () => $$('input', box).forEach(c => { c.checked = c.value === etat().metier; });
    const filtre = () => { const mots = plat(q.value).split(/\s+/).filter(Boolean); let n = 0; $$('.met', box).forEach(l => { l.hidden = !mots.every(x => l._t.includes(x.replace(/s$/, ''))); if (!l.hidden) n++; }); vide.textContent = mots.length && !n ? 'Aucun métier ne correspond. Effacez la recherche et choisissez « Autre activité ».' : mots.length ? `${n} métier${n > 1 ? 's' : ''}` : ''; };
    el.append(h('div.cherche', q, vide), box); coche();
  };

  /* ---------- usages, rangés dans les tiroirs ---------- */
  const carte = (id, x, coche, chg, sous, bis) => { const c = h('input', { type: 'checkbox', id, onchange: e => chg(e.target.checked) }); c.checked = coche; return h('label.k-opt', { for: id }, c, h('span.k-opt-t', h('b', x), sous ? h('small', { class: bis ? 'bis' : null }, sous) : null), h('i.k-tick', { 'aria-hidden': 'true' })); };
  const usages = (el, st, fini) => {
    const m0 = R.metier(etat().metier), base = m0 ? m0.trait : []; let tout = false;
    const dessine = () => {
      const s = etat(); el.replaceChildren(...Object.keys(R.tiroirs).map(k => {
        let L = Object.values(R.T).filter(t => t.tir === k && t.court && !t.always && !t.auto); if (!L.length) return null; let reste = 0;
        if (k === 'metier') { const p = L.filter(t => has(base, t.id) || has(s.trait, t.id)); reste = L.length - p.length; if (!tout) L = p; }
        const nb = h('span.nb'), compte = () => { const n = Object.values(R.T).filter(t => t.tir === k && has(etat().trait, t.id)).length; nb.textContent = n ? `${n} coché${n > 1 ? 's' : ''}` : 'vide'; }; compte();
        return h('details.bloc-t', { open: L.some(t => has(s.trait, t.id)) || (k === 'metier' && tout), 'data-k': k }, h('summary', h('span.etiq', R.tiroirs[k]), nb), h('div.k-opts', { role: 'group', 'aria-label': R.tiroirs[k] }, L.map(t => carte('u-' + t.id, t.court.replace(/ \(.*\)$/, ''), has(s.trait, t.id), v => { const n = new Set(etat().trait); v ? n.add(t.id) : n.delete(t.id); etat().touche = true; store.set('trait', [...n]); ok(el); compte(); fini(); }, (t.court.match(/\((.*)\)$/) || [])[1] || t.but[0], !/\)$/.test(t.court)))), reste && !tout ? h('button.bt-l', { type: 'button', onclick: () => { tout = true; dessine(); const x = $('[data-k=metier] input', el); x && x.focus(); } }, `Voir ${reste} usages d’autres métiers`) : null);
      }).filter(Boolean));
      if (+s.sal > 0) el.append(h('p.k-help', `Vous avez ${s.sal} salarié${s.sal > 1 ? 's' : ''} : le personnel, la paie, les horaires et la santé au travail sont ajoutés d’office.`));
    K.insecables(el); }; dessine();
  };

  /* ---------- outils : un tiroir par famille ; seuls ceux qui servent sont ouverts, et chaque outil tient sur une ligne ---------- */
  const outils = (el, st, fini) => {
    const s0 = etat(), b = new Set(['papier', 'tableur', 'mail', 'ia', 'cloud', 'messagerie'].concat((R.metier(s0.metier) || { outils: [] }).outils)), large = ['contacts', 'clients', 'compta', 'fournisseurs', 'cb', 'site', 'rdv', 'impayes', 'photos'], pris = o => has(etat().outils, o.id), det = o => (etat().det || {})[o.id] || {};
    Object.values(R.T).filter(t => !large.includes(t.id) && (has(s0.trait, t.id) || (t.id === 'paie' && +s0.sal > 0))).forEach(t => t.st.forEach(x => b.add(x)));
    const flou = o => pris(o) && o.r !== 'int' && !['ue', 'hors'].includes(det(o).lieu), LIEU = { ue: 'dans l’UE', hors: 'hors UE' };
    const ligne = (o, maj) => {
      const id = 'o-' + o.id, note = h('small'), coche = h('input', { type: 'checkbox', id, 'aria-describedby': id + '-d', onchange: e => { const n = new Set(etat().outils); e.target.checked ? n.add(o.id) : n.delete(o.id); etat().touche = true; store.set('outils', [...n]); ok(el); if (!e.target.checked) ouvre(false); dit(); fini(); } });
      const nom = h('input', { type: 'text', id: id + '-n', maxlength: 60, autocomplete: 'off', value: det(o).nom || '', placeholder: 'Nom du produit', oninput: e => { store.set(`det.${o.id}.nom`, e.target.value); dit(); fini(); } });
      const suite = o.r === 'int' ? null : h('div.suite', { id: id + '-s', hidden: true }, h('div', h('label.l', { for: id + '-n' }, 'Lequel ? ', h('span.k-optl', '(facultatif)')), nom), h('fieldset.seg', h('legend', 'Données stockées'), R.lieux.map(l => { const c = h('input', { type: 'radio', name: id + '-l', onchange: () => { store.set(`det.${o.id}.lieu`, l.v); dit(); fini(); } }); c.checked = (det(o).lieu || 'nsp') === l.v; return h('label', c, l.v === 'ue' ? 'Dans l’UE' : l.v === 'hors' ? 'Hors UE' : 'Je ne sais pas'); })));
      const bt = suite && h('button.prec', { type: 'button', 'aria-expanded': 'false', 'aria-controls': id + '-s', onclick: () => ouvre(suite.hidden, true) });
      const ouvre = (v, anime) => { if (!suite) return; suite.hidden = !v; bt.setAttribute('aria-expanded', v); dit(); if (v && anime && !calm) suite.animate([{ opacity: 0, transform: 'translateY(-4px)' }, { opacity: 1, transform: 'none' }], { duration: 200, easing: 'cubic-bezier(.23,1,.32,1)' }); };
      const dit = () => { const p = pris(o), d = det(o), f = flou(o); note.className = f ? 'flou' : ''; note.id = id + '-d'; note.textContent = !p ? 'Ex. ' + o.ex : o.r === 'int' ? 'Chez vous' : [(d.nom || '').trim(), f ? ((d.nom || '').trim() ? 'lieu à préciser' : 'Lieu à préciser') : (d.nom || '').trim() ? LIEU[d.lieu] : 'Données ' + LIEU[d.lieu]].filter(Boolean).join(', '); if (bt) { bt.hidden = !p; bt.textContent = suite.hidden ? (f ? 'Préciser' : 'Modifier') : 'Replier'; bt.setAttribute('aria-label', `${bt.textContent} : ${o.nom}`); } maj(); };
      coche.checked = pris(o); const c = h('div.carte', h('label.k-opt', { for: id }, coche, h('i.k-tick', { 'aria-hidden': 'true' }), h('span.k-opt-t', h('b', o.nom), note)), bt, suite); c._dit = dit; return c;
    };
    el.replaceChildren(...[...new Set(Object.values(R.outils).map(o => o.g))].map(g => {
      const L = Object.values(R.outils).filter(o => o.g === g), A = L.filter(pris), Z = L.filter(o => !pris(o)).sort((x, y) => b.has(y.id) - b.has(x.id)), nb = h('span.nb');
      const maj = () => { const n = L.filter(pris).length, f = L.filter(flou).length; nb.replaceChildren(n ? `${n} coché${n > 1 ? 's' : ''}` : 'vide', f ? h('em', h('span', ', '), `${f} à préciser`) : ''); };
      const C = A.map(o => ligne(o, maj)), autres = Z.map(o => ligne(o, maj)); C.concat(autres).forEach(c => c._dit()); if (A.length) autres.forEach(c => { c.hidden = true; });
      const plus = A.length && Z.length ? h('button.bt-l', { type: 'button', onclick: () => { autres.forEach(c => { c.hidden = false; }); plus.remove(); $('input', autres[0]).focus(); } }, `Ajouter un autre outil (${Z.length} au choix)`) : null;
      return h('details.bloc-t', { open: A.length > 0 }, h('summary', h('span.etiq', g), nb), h('div.ot', { role: 'group', 'aria-label': g }, C, autres), plus);
    })); K.insecables(el);
  };

  /* ---------- relecture et fichiers ---------- */
  const occupe = async (b, f) => { b.setAttribute('aria-busy', 'true'); await new Promise(r => setTimeout(r, 30)); try { await f(); } catch (e) { console.error(e); K.toast('Le fichier n’a pas pu être préparé. Réessayez.', 'bad'); } b.removeAttribute('aria-busy'); };
  const pdf = (only, nom, eco) => K.buy({ offre: OFFRE, filename: nomf(nom), make: k => only === 'affichette' ? R.affichette(etat(), k, { eco }) : R.dossier(etat(), k, { only, eco }) });
  const texte = (type, ext, nom, f) => { if (!K.access(OFFRE)) return pdf(undefined, 'dossier-rgpd'); return K.download(new Blob([f(R.modele(etat()))], { type: type + ';charset=utf-8' }), nomf(nom) + ext).then(v => v && K.toast('Fichier téléchargé')); };
  const cases = s => s.replace(/\[ {2}\]/g, '☐');
  const mentionsTxt = m => R.mentions(m).map(x => `${x.titre.toUpperCase()}\r\n(${x.ou})\r\n\r\n${cases(x.texte)}\r\n`).join('\r\n\r\n');
  const FICH = m => [
    ['Dossier complet', 'Toutes les pièces, à relire et à signer', [['PDF', b => occupe(b, () => pdf(undefined, 'dossier-rgpd'))], ['PDF économe en encre', b => occupe(b, () => pdf(undefined, 'dossier-rgpd-econome', true))]]],
    ['Politique de confidentialité', 'À imprimer, à publier ou à coller sur votre site', [['PDF', b => occupe(b, () => pdf('politique', 'politique-confidentialite'))], ['Page web', b => occupe(b, () => texte('text/html', '.html', 'politique-confidentialite', R.politiqueHTML))], ['Texte', b => occupe(b, () => texte('text/plain', '.txt', 'politique-confidentialite', x => R.politiqueTexte(x).replace(/\n/g, '\r\n')))]]],
    ['Mentions à recopier', 'Formulaires, fiches, signature de courriel', [['PDF', b => occupe(b, () => pdf('mentions', 'mentions'))], ['Texte', b => occupe(b, () => texte('text/plain', '.txt', 'mentions', mentionsTxt))]]],
    ['Registre des traitements', 'Le tableur s’ouvre dans Excel ou LibreOffice', [['PDF', b => occupe(b, () => pdf('registre', 'registre-rgpd'))], ['Tableur', b => occupe(b, () => texte('text/csv', '.csv', 'registre-rgpd', R.csv))]]],
    m.a('video') && ['Affichette caméras', 'Format A4, à poser à chaque entrée filmée', [['PDF', b => occupe(b, () => pdf('affichette', 'affichette-cameras'))], ['PDF économe en encre', b => occupe(b, () => pdf('affichette', 'affichette-cameras-econome', true))]]],
    m.sal > 0 && ['Note aux salariés', 'Avec la feuille de signature', [['PDF', b => occupe(b, () => pdf('equipe', 'note-salaries'))]]],
    ['Procédure des 72 heures', 'À imprimer et à garder hors de l’ordinateur', [['PDF', b => occupe(b, () => pdf('violation', 'procedure-72-heures'))]]]
  ].filter(Boolean);
  const verrou = '<svg viewBox="0 0 54 62" aria-hidden="true"><g class="o-anse"><path d="M14 28V18a13 13 0 0 1 26 0v10" fill="none" stroke="#CDEBDD" stroke-width="6" stroke-linecap="round"/></g><rect x="5" y="26" width="44" height="33" rx="6" fill="#FFE07A"/><circle cx="27" cy="40" r="4.500" fill="#0F2378"/><path d="M27 40v9" stroke="#0F2378" stroke-width="4" stroke-linecap="round"/></svg>';
  const bilan = (el) => {
    let sig; const dessine = () => {
      const s = etat(), m = R.modele(s), P = R.pieces(m), A = R.actions(m), acc = K.access(OFFRE), g = JSON.stringify([m.nom, m.T.length, P.length, A.length, m.nsp.length, m.date, !!acc, m.mail, m.resp]); if (g === sig) return; const neuf = !sig; sig = g;
      const nsp = m.nsp.length, manque = [!s.metier && 'Votre métier n’est pas choisi.', !(s.ent || {}).nom && 'Le nom de l’entreprise est vide.', !m.adr && 'L’adresse est vide : elle doit figurer dans la politique.', !m.mail && !m.tel && 'Aucun contact pour les demandes : ajoutez un courriel.', m.a('site') && !m.site && 'L’adresse de votre site est vide : les mentions ne peuvent pas renvoyer vers votre politique.', m.a('video') && !m.tel && 'L’affichette caméras demande un numéro de téléphone.', m.a('video') && +(s.video || {}).jours > 31 && `Vos images sont gardées ${s.video.jours} jours, au-delà d’un mois. Réglez l’enregistreur, puis corrigez cette réponse : l’affichette laisse la durée vide en attendant.`, nsp && `${nsp} outil${nsp > 1 ? 's' : ''} sans lieu de stockage : la politique signale la phrase à compléter avant publication.`].filter(Boolean);
      const fete = h('div.fete', { html: verrou }); fete.append(h('p', h('b', acc ? 'Votre dossier est ouvert jusqu’au ' + K.date(new Date(acc.expire)) + '.' : 'Votre dossier est prêt à relire.'), ' ', acc ? 'Changez une réponse, puis téléchargez une nouvelle version quand vous voulez.' : `Feuilletez l’aperçu : tout y est, avec un filigrane. Le télécharger sans filigrane coûte ${K.money(K.offer(OFFRE).prix)}, une seule fois.`));
      el.replaceChildren(h('div.bilan', fete, h('dl.chiffres', [['Fiches au registre', m.T.length], ['Pièces', P.length], ['Actions à mener', A.length]].map(x => h('div', h('dt', x[0]), h('dd', String(x[1]))))),
        manque.length ? h('div', h('h3', 'À vérifier'), h('ul.manque', manque.map(x => h('li', x)))) : null,
        h('div', h('h3', acc ? 'Vos fichiers' : 'Ce que vous téléchargerez'), !acc && !(window.CONFIG || {}).lancement ? h('p.k-help', { style: 'margin:.3rem 0 0' }, 'Avant l’ouverture du paiement, chaque bouton donne un spécimen PDF.') : null, h('ul.fichiers', FICH(m).map(f => h('li', h('div', h('b', f[0]), h('small', f[1])), h('div.bts', f[2].map(b => h('button', { type: 'button', class: 'k-btn ghost', 'aria-label': `${f[0]} : ${b[0]}`, onclick: e => b[1](e.currentTarget) }, b[0]))))))),
        acc ? h('div', h('h3', 'Votre référence de paiement'), h('p', { style: 'overflow-wrap:anywhere;margin:.2rem 0' }, acc.id), h('p.k-help', 'Gardez-la : elle réactive votre accès sur un autre appareil.'), h('button.bt-l', { type: 'button', onclick: () => copier(acc.id) }, 'Copier la référence')) : null));
      K.insecables(el); if (neuf) requestAnimationFrame(() => setTimeout(() => fete.classList.add('on'), 80)); else fete.classList.add('on');
    }; dessine(); const stop = store.on(() => el.isConnected ? dessine() : stop());
  };
  const copier = async t => { try { await navigator.clipboard.writeText(t); K.toast('Copié'); } catch (e) { K.toast('Copie impossible : sélectionnez le texte.', 'bad'); } };

  /* ---------- étapes ---------- */
  const T = k => s => has(s.trait, k), site = s => has(s.trait, 'site');
  const steps = [
    { id: 'metier', short: 'Métier', title: 'Quel est votre métier ?', intro: 'Ce choix coche les usages, les durées et les outils les plus courants. Vous pourrez tout changer.', fields: [{ k: 'metier', t: 'custom', req: 1, reqMsg: 'Choisissez votre métier, ou « Autre activité ».', render: metier }] },
    { id: 'entreprise', short: 'Entreprise', title: 'Votre entreprise', intro: 'Ces informations figurent sur les documents que vos clients liront.', fields: [
      { k: 'ent', t: 'company', label: 'Retrouver mon entreprise', help: 'Recherche dans l’annuaire public. Vous pouvez aussi tout écrire à la main.' },
      { k: 'ent.nom', label: 'Nom ou enseigne', req: 1, maxlength: 120, auto: 'organization' }, { k: 'ent.adresse', label: 'Adresse', maxlength: 120, auto: 'street-address' }, { k: 'ent.cp', label: 'Code postal', half: 1, maxlength: 10, auto: 'postal-code' }, { k: 'ent.ville', label: 'Ville', half: 1, maxlength: 60, auto: 'address-level2' }, { k: 'ent.siret', t: 'siret', label: 'SIRET', half: 1, maxlength: 20, help: '14 chiffres' }, { k: 'sal', t: 'number', label: 'Nombre de salariés', half: 1, req: 1, def: 0, min: 0, max: 249, help: '0 si vous travaillez seul', validate: v => !Number.isInteger(+v) || +v < 0 ? 'Indiquez un nombre entier.' : +v > 249 ? 'Ce service est prévu pour moins de 250 personnes. Au-delà, faites-vous accompagner.' : '' },
      { k: 'resp', label: 'Qui dirige l’entreprise ?', half: 1, req: 1, maxlength: 70, ph: 'Prénom et nom', auto: 'name' }, { k: 'fonction', label: 'Sa fonction', half: 1, maxlength: 50, list: ['Gérant', 'Gérante', 'Président', 'Présidente', 'Entrepreneur individuel', 'Praticien', 'Praticienne', 'Directeur', 'Directrice'] },
      { k: 'mail', t: 'email', label: 'Courriel pour les demandes', half: 1, req: 1, maxlength: 90, help: 'Vos clients y écriront au sujet de leurs données.' }, { k: 'tel', t: 'tel', label: 'Téléphone', half: 1, maxlength: 24, help: 'Nécessaire sur l’affichette si vous filmez.' }, { k: 'site', label: 'Site internet', maxlength: 90, ph: 'www.mon-entreprise.fr', auto: 'url' }] },
    { id: 'usages', short: 'Usages', title: 'Que faites-vous avec des données ?', intro: 'Une donnée, c’est tout ce qui permet de reconnaître une personne : un nom, un numéro, une image. Ouvrez chaque tiroir et cochez ce qui vous correspond.', fields: [{ k: 'trait', t: 'custom', req: 1, reqMsg: 'Cochez au moins un usage.', render: usages }] },
    { id: 'precisions', short: 'Précisions', title: 'Quelques précisions', intro: 'Seulement les questions utiles à votre cas.', fields: s => {
      const m = R.modele(s); return [
        { k: 'canaux', t: 'chips', label: 'Comment envoyez-vous vos offres ?', when: T('prospection'), opts: [{ v: 'mail', label: 'Courriel' }, { v: 'sms', label: 'SMS' }, { v: 'tel', label: 'Téléphone' }, { v: 'courrier', label: 'Courrier' }], def: ['mail'] },
        { k: 'cible', t: 'cards', label: 'À qui ?', when: T('prospection'), req: 1, def: 'part', opts: [{ v: 'part', label: 'Des particuliers', desc: 'Accord préalable le plus souvent' }, { v: 'pro', label: 'Seulement des professionnels', desc: 'Sur leur activité' }] },
        { k: 'cookies', t: 'cards', label: 'Votre site mesure-t-il ses visites ?', when: s => site(s) || has(s.trait, 'audience'), help: 'Dans le doute, demandez à la personne qui a créé le site.', req: 1, def: has(s.trait, 'audience') ? 'stats' : 'aucun', opts: [{ v: 'aucun', label: 'Non', desc: 'Aucun outil de statistiques' }, { v: 'exempt', label: 'Oui, sans bandeau', desc: 'Outil réglé selon les conditions de la CNIL' }, { v: 'stats', label: 'Oui, avec bandeau', desc: 'Google Analytics, par exemple' }, { v: 'pub', label: 'Statistiques et publicité', desc: 'Pixels de réseaux sociaux ou de publicité' }] },
        { k: 'video.nb', t: 'number', label: 'Nombre de caméras', help: 'Intérieur et extérieur', when: T('video'), half: 1, min: 1, max: 200, validate: v => +v < 1 || !Number.isInteger(+v) ? 'Indiquez un nombre entier, 1 ou plus.' : '' }, { k: 'video.jours', t: 'number', label: 'Images gardées (jours)', when: T('video'), half: 1, min: 1, max: 365, help: '30 jours au plus en principe', validate: v => +v < 1 || +v > 365 || !Number.isInteger(+v) ? 'Indiquez un nombre de jours, de 1 à 365.' : '' },
        { k: 'video.zones', label: 'Que filment-elles ?', when: T('video'), maxlength: 110, ph: 'entrée, caisse, réserve' }, { k: 'video.public', t: 'yesno', req: 1, label: 'Filment-elles un endroit où entrent les clients ?', when: T('video'), def: true }, { k: 'video.autor', t: 'cards', req: 1, label: 'Avez-vous l’autorisation de la préfecture ?', when: s => T('video')(s) && (s.video || {}).public !== false, def: 'non', opts: [{ v: 'oui', label: 'Oui' }, { v: 'encours', label: 'Demande en cours' }, { v: 'non', label: 'Non, ou je ne sais pas' }] }, { k: 'video.ref', label: 'Référence de l’autorisation', when: s => T('video')(s) && (s.video || {}).autor === 'oui' && s.video.public !== false, maxlength: 60 }, { k: 'video.affiche', t: 'yesno', req: 1, label: 'Une affiche prévient-elle déjà les personnes ?', when: T('video'), def: false },
        { k: 'groupe', t: 'yesno', req: 1, label: 'Exercez-vous à plusieurs avec un logiciel ou des dossiers communs ?', when: s => T('dossierpatient')(s) || T('dossierjur')(s), def: false }, { k: 'gros', t: 'yesno', req: 1, label: 'Le cabinet suit-il plus de 10 000 patients par an ?', when: s => T('dossierpatient')(s) && s.groupe === true, def: false },
        { k: 'dpo', t: 'yesno', req: 1, label: 'Avez-vous désigné un délégué à la protection des données ?', help: 'C’est rare dans une petite structure. Répondez non si le nom ne vous dit rien.', def: false }, { k: 'dpoNom', label: 'Son nom ou son cabinet', half: 1, when: s => s.dpo === true, maxlength: 70 }, { k: 'dpoMail', t: 'email', label: 'Son courriel', half: 1, when: s => s.dpo === true, maxlength: 90 },
        { k: 'ajuster', t: 'yesno', req: 1, label: 'Voulez-vous changer certaines durées ?', help: 'Quand aucun texte ne fixe de durée, nous en proposons une. Vous pouvez la remplacer.', def: false }
      ].concat(m.durees.filter(d => d.n === 'choix').map(d => ({ k: 'durees.' + d.id, label: d.q, half: 1, maxlength: 90, ph: R.duree(d.id).a, when: s => s.ajuster === true }))); } },
    { id: 'outils', short: 'Outils', title: 'Quels outils utilisez-vous ?', intro: 'Décochez ce que vous n’utilisez pas, ajoutez ce qui manque. « Préciser » indique le nom de l’outil et le lieu où il garde les données.', fields: [{ k: 'outils', t: 'custom', req: 1, reqMsg: 'Cochez au moins un outil. Un carnet papier compte aussi.', render: outils }] },
    { id: 'securite', short: 'Sécurité', title: 'Où en êtes-vous ?', intro: 'Soyez franc : ce que vous ne cochez pas entre dans votre plan d’actions, avec la marche à suivre.', fields: s => [{ k: 'mesures', t: 'multi', label: 'Déjà en place chez vous', opts: () => R.mesures.filter(x => !x.si || x.si(s)).map(x => ({ v: x.id, label: x.nom })) }, { k: 'orga', t: 'multi', label: 'Déjà fait ou décidé', opts: R.orga.map(x => ({ v: x.id, label: x.nom })) }] },
    { id: 'relecture', short: 'Relecture', title: 'Votre dossier', fields: [{ k: '_bilan', t: 'custom', render: bilan }, { k: 'date', t: 'date', label: 'Date inscrite sur le dossier', half: 1, req: 1, def: K.today }] }
  ];

  /* ---------- montage ---------- */
  store.on(s => { if (s.ent && s.ent.dirigeant && !s.resp) s.resp = s.ent.dirigeant.toLowerCase().replace(/(^|[\s-])(\p{L})/gu, (_, a, b) => a + b.toUpperCase()); });
  const ap = $('.apercu'); pv = K.preview({ el: $('#apercu'), make: () => R.dossier(etat(), K.access(OFFRE) ? null : 'APERÇU'), store, onDoc: d => { ap.dataset.t = `Mon dossier, ${d.pages.length} pages`; } });
  const VERS = { metier: () => 0, entreprise: d => d.sec.synthese, usages: d => d.sec.registre, precisions: d => d.sec.politique, outils: d => d.sec.prestataires, securite: d => d.sec.securite, relecture: d => d.sec.plan };
  const conf = { el: $('#questions'), store, steps, onStep: (i, s) => { K.ls.set('rgpd-etape', i); queueMicrotask(() => K.insecables($('#questions'))); const na = $('.k-steps'), on = $('.on', na); if (on) na.scrollLeft = on.offsetLeft - na.offsetLeft - 40; const f = VERS[s.id]; if (pv && pv.doc) { pv.goto(f(pv.doc) || 0); clearTimeout(conf.t); conf.t = setTimeout(() => pv.goto(f(pv.doc) || 0), 320); } }, onFinish: () => { const b = $('#questions .k-foot .k-btn[type=submit]'); return occupe(b, () => pdf(undefined, 'dossier-rgpd')); }, get finishLabel() { return K.access(OFFRE) ? 'Télécharger mon dossier' : `Obtenir mon dossier, ${K.money(K.offer(OFFRE).prix)}`; } };
  const reprise = K.ls.get('rgpd-etape') || 0; wiz = K.wizard(conf);

  /* questions ou dossier, sur petit écran */
  const at = $('.atelier'); $$('.bascule button').forEach(b => b.addEventListener('click', () => { at.dataset.vue = b.dataset.v; $$('.bascule button').forEach(x => x.setAttribute('aria-pressed', x === b)); scrollTo({ top: Math.min(scrollY, at.offsetTop - 60), behavior: calm ? 'auto' : 'smooth' }); }));

  /* sauvegarde, exemple, remise à zéro */
  const fich = $('#fichier'), entame = () => !!(etat().ent || {}).nom;
  const act = {
    exemple: async () => { if (entame() && !(await K.confirm('Charger l’exemple ?', h('p', 'Vos réponses actuelles seront remplacées par celles d’un salon de coiffure fictif. Enregistrez une copie avant si vous voulez les garder.'), 'Charger l’exemple'))) return; store.replace(R.exemple()); wiz.go(steps.length - 1); K.toast('Exemple chargé'); },
    sauver: () => store.exportFile(nomf('reponses-rgpd') + '.json').then(v => v && K.toast('Copie enregistrée')),
    ouvrir: () => fich.click(),
    vider: async () => { if (await K.confirm('Tout effacer ?', h('p', 'Vos réponses seront supprimées de cet appareil. Votre achat éventuel reste valable.'), 'Tout effacer')) { store.reset(); wiz.go(0); K.toast('Réponses effacées'); } }
  };
  $$('[data-a]').forEach(b => b.addEventListener('click', () => act[b.dataset.a]()));
  fich.addEventListener('change', async () => { const f = fich.files[0]; fich.value = ''; if (!f) return; try { await store.importFile(f); wiz.render(); K.toast('Réponses rechargées'); } catch (e) { K.toast(/service/.test(e.message) ? e.message : 'Ce fichier n’est pas une copie de vos réponses.', 'bad'); } });

  /* arrivée depuis un métier, retour de paiement */
  const u = new URL(location.href), choisi = u.searchParams.get('metier'); if (choisi) { u.searchParams.delete('metier'); history.replaceState(null, '', u); }
  (async () => { if (choisi && R.metier(choisi) && choisi !== etat().metier) { const neuf = !etat().metier; await prendre(choisi); if (neuf) wiz.go(1); else wiz.render(); K.toast(`Métier : ${R.metier(etat().metier).nom}`); } else if (choisi && etat().metier === choisi && !entame()) wiz.go(1); else if (!choisi && !u.searchParams.has('session_id') && reprise > 0 && entame()) { wiz.go(Math.min(reprise, steps.length - 1)); K.toast('Vous reprenez là où vous étiez'); } const p = await K.returning(); if (p) { wiz.go(steps.length - 1); pv.draw(); } })();
})();
