/* doc.js — transforme les réponses en dossier : modèle calculé, politique, mentions, plan d'actions, PDF, page web, tableur.
   Aucun accès au DOM : utilisable dans le navigateur comme dans Node. */
(function (root) {
'use strict';
const R = root.RGPD || (typeof require !== 'undefined' ? require('./data.js') : null);
const has = (a, x) => Array.isArray(a) && a.includes(x);
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const low = s => s ? (/^([A-ZÉÈÀ]{2}|Tracfin|Code d|Livre des)/.test(s) ? s : s[0].toLowerCase() + s.slice(1)) : s;
const suite = a => a.map((x, i) => i ? low(x) : cap(x)).join(' ; ');
const liste = (a, et = 'et') => a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' ' + et + ' ' + a[a.length - 1];
const fdate = d => { const x = new Date(/^\d{4}-\d\d-\d\d$/.test(d || '') ? d + 'T12:00' : (d || Date.now())); return isNaN(x) ? '' : x.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).replace(/^1 /, '1er '); };
const plus = (d, an) => { const x = new Date(/^\d{4}-\d\d-\d\d$/.test(d || '') ? d + 'T12:00' : Date.now()); x.setFullYear(x.getFullYear() + an); return fdate(x.toISOString().slice(0, 10)); };
const sansArt = s => s.replace(/\s*\((?:RGPD, )?(?:art\. ?[\d.a-z]+(?: ou [\d.a-z]+)?)\)/g, '');
const url = s => { s = String(s || '').trim().replace(/^https?:\/\//i, '').replace(/\/+$/, ''); return s; };

/* ---------- valeurs de départ selon le métier ---------- */
R.prefill = id => { const x = R.metier(id); return x ? { trait: x.trait.slice(), outils: x.outils.slice() } : { trait: [], outils: [] }; };
R.vide = () => ({ metier: '', ent: {}, resp: '', fonction: '', mail: '', tel: '', site: '', sal: 0, dpo: false, trait: [], outils: [], det: {}, video: {}, groupe: false, gros: false, mesures: [], orga: [], durees: {} });

/* un incident plausible par métier : sert d'exemple dans la procédure des 72 heures */
const INC = {
  boutique: 'le cahier des commandes spéciales, avec noms et téléphones, disparaît du comptoir', alimentaire: 'la liste des commandes de fêtes, avec noms et numéros, est jetée entière dans la poubelle de rue', ecom: 'une extension de la boutique est piratée et le fichier des commandes est copié',
  occasion: 'le livre de police est volé pendant un cambriolage', resto: 'le cahier de réservations, avec les allergies notées, est emporté par un inconnu', hotel: 'un faux courriel « Booking » donne à un escroc l’accès à vos réservations',
  coiffure: 'la tablette de prise de rendez-vous est volée, sans code de verrouillage', beaute: 'une fiche avec les contre-indications d’une cliente est remise à une autre', tatoueur: 'le classeur des autorisations parentales est oublié dans un salon professionnel',
  sport: 'le fichier des abonnés, avec les coordonnées bancaires, part en pièce jointe au mauvais destinataire', batiment: 'un téléphone de chantier est volé avec les adresses et les codes d’entrée des clients', garage: 'le logiciel d’atelier est bloqué par un rançongiciel',
  depannage: 'un carnet d’interventions avec des codes d’accès est perdu en tournée', medecin: 'un compte rendu est envoyé au mauvais patient', dentiste: 'l’ordinateur de l’accueil est volé avec le logiciel patient ouvert', paramedical: 'la sacoche contenant les dossiers de tournée est volée dans la voiture',
  psy: 'un courriel de rappel part à tous les patients avec les adresses visibles', optique: 'la liste des ordonnances est accessible par une session restée ouverte en magasin', veto: 'la messagerie de la clinique est piratée et envoie de fausses factures aux propriétaires',
  immobilier: 'un lien de partage ouvert donne accès aux dossiers de candidats locataires', avocat: 'des conclusions partent à la mauvaise adresse électronique', comptable: 'un bulletin de paie est déposé dans l’espace d’un autre client', conseil: 'un ordinateur portable non chiffré est oublié dans le train',
  web: 'une sauvegarde de site client reste téléchargeable par tous', coach: 'un tableau de suivi de séances est partagé par erreur avec un groupe', formation: 'la feuille d’émargement et les évaluations sont envoyées à toute la promotion', autoecole: 'des copies de pièces d’identité d’élèves sont retrouvées dans une poubelle',
  creche: 'une photo d’enfants part dans un groupe de messagerie qui ne concerne pas les parents', domicile: 'la feuille de tournée, avec les codes d’entrée, est perdue dans la rue', association: 'la liste des adhérents est envoyée à tous avec les adresses visibles', photographe: 'une galerie privée est indexée par un moteur de recherche',
  transport: 'le téléphone de réservation est volé avec l’historique des courses', autre: 'un courriel contenant un fichier de clients part au mauvais destinataire'
};

/* ---------- état du texte Omnibus IV ---------- */
R.regle = (jour = new Date().toISOString().slice(0, 10)) => {
  const o = R.omnibus;
  if (o.vigueur && jour >= o.vigueur) return { etat: 'vigueur', court: 'Registre : la règle a changé', titre: 'Le registre est devenu facultatif pour la plupart de vos fichiers', texte: `Depuis le ${fdate(o.vigueur)}, le règlement européen « Omnibus IV » réserve le registre aux activités à risque élevé dans les structures de moins de 1 000 personnes. Vos autres obligations n’ont pas changé.` };
  if (o.jo) return { etat: 'publie', court: 'Registre : la règle change bientôt', titre: 'Le registre devient facultatif pour la plupart de vos fichiers', texte: `Le règlement européen « Omnibus IV » a été publié le ${fdate(o.jo)}${o.vigueur ? ` et s’applique à partir du ${fdate(o.vigueur)}` : ''}. Il réserve le registre aux activités à risque élevé dans les structures de moins de 1 000 personnes. Vos autres obligations ne changent pas.` };
  return { etat: 'adopte', court: 'Registre : la règle est en train de changer', titre: 'Le registre va devenir facultatif pour la plupart de vos fichiers', texte: 'Le règlement européen « Omnibus IV » a été adopté le 11 décembre 2026. Il s’appliquera vingt jours après sa publication au Journal officiel de l’Union européenne, qui n’avait pas eu lieu à notre connaissance le 24 décembre 2026. Sous 1 000 personnes, le registre ne visera plus que les activités à risque élevé. Vos autres obligations ne changent pas.' };
};

/* une sauvegarde peut avoir été modifiée à la main : on force les types et on coupe les textes trop longs */
const propre = s => { const T = (x, n = 120) => x == null || typeof x === 'object' ? '' : String(x).slice(0, n), O = x => x && typeof x === 'object' && !Array.isArray(x) ? x : {}, A = x => Array.isArray(x) ? x.filter(y => typeof y === 'string') : []; const r = Object.assign({}, s), e = O(s.ent), v = O(s.video), d = O(s.det); ['trait', 'outils', 'canaux', 'mesures', 'orga'].forEach(k => { r[k] = A(s[k]); }); ['metier', 'resp', 'fonction', 'mail', 'tel', 'site', 'cible', 'cookies', 'date', 'dpoNom', 'dpoMail'].forEach(k => { r[k] = T(s[k]); }); r.ent = {}; ['nom', 'siret', 'adresse', 'cp', 'ville'].forEach(k => { r.ent[k] = T(e[k]); }); r.sal = Math.min(249, Math.max(0, Math.floor(+s.sal) || 0)); r.video = { nb: Math.max(0, Math.floor(+v.nb) || 0), jours: Math.max(0, Math.floor(+v.jours) || 0), zones: T(v.zones), public: v.public, autor: T(v.autor), ref: T(v.ref, 60), affiche: v.affiche === true }; r.det = {}; Object.keys(d).forEach(k => { const x = O(d[k]); r.det[k] = { nom: T(x.nom, 60), lieu: ['ue', 'hors', 'nsp'].includes(x.lieu) ? x.lieu : '' }; }); r.durees = {}; Object.entries(O(s.durees)).forEach(([k, x]) => { r.durees[k] = T(x, 90); }); if (!/^\d{4}-\d\d-\d\d$/.test(r.date) || isNaN(new Date(r.date))) r.date = ''; return r; };
/* ---------- modèle ---------- */
R.modele = s0 => {
  const s = propre(Object.assign(R.vide(), s0 || {})), e = s.ent; if (!s.cookies) s.cookies = has(s.trait, 'audience') ? 'stats' : 'aucun'; if (s.cookies !== 'aucun' && has(s.trait, 'site') && !has(s.trait, 'audience')) s.trait = s.trait.concat('audience'); if (s.cookies === 'aucun') s.trait = s.trait.filter(x => x !== 'audience');
  const me = R.metier(s.metier) || R.metier('autre'), sal = Math.max(0, +s.sal || 0);
  const ids = Object.keys(R.T).filter(k => { const t = R.T[k]; return t.always || (t.auto ? sal > 0 : has(s.trait, k)); });
  const ordre = Object.keys(R.tiroirs), det = s.det || {};
  const outils = (s.outils || []).filter(k => R.outils[k]).map(k => { const o = R.outils[k], d = det[k] || {}; return { id: k, o, nom: (d.nom || '').trim(), lieu: d.lieu || (o.r === 'int' ? 'ue' : 'nsp'), aff: (d.nom || '').trim() || o.nom }; });
  const dur = id => { const d = R.duree(id), x = (s.durees || {})[id]; return x && x.trim() && d.n === 'choix' ? Object.assign({}, d, { a: x.trim(), perso: true }) : d; };
  const m = { s, me, sal, nom: (e.nom || '').trim() || 'Votre entreprise', siret: e.siret || '', cpville: [e.cp, e.ville].filter(Boolean).join(' '), adresse: e.adresse || '', resp: (s.resp || '').trim(), fonction: (s.fonction || '').trim(), mail: (s.mail || '').trim(), tel: (s.tel || '').trim().replace(/(\d) (?=\d)/g, '$1\u00a0'), site: url(s.site), asso: !!me.asso, sante: !!me.sante, date: s.date || new Date().toISOString().slice(0, 10), outils };
  m.adr = [m.adresse, m.cpville].filter(Boolean).join(', ');
  m.contact = m.mail || (m.tel ? 'téléphone ' + m.tel : '') || (m.adr ? 'courrier au ' + m.adr : '') || 'l’adresse de contact de l’entreprise';
  m.ecrire = m.mail ? `par courriel à ${m.mail}` : m.tel ? `au ${m.tel}` : m.adr ? `par courrier au ${m.adr}` : 'à l’adresse de l’entreprise';
  m.dpo = s.dpo ? { nom: (s.dpoNom || '').trim(), mail: (s.dpoMail || '').trim() } : null;
  m.lab = k => k === 'clients' ? (m.sante && me.id !== 'optique' ? 'Patients' : m.asso ? 'Public' : 'Clients') : R.tiroirs[k];
  m.public = m.sante ? 'patients' : m.asso ? 'adhérents' : 'clients';
  m.T = ids.map(k => {
    const t = Object.assign({}, R.T[k]); if (m.sante && k !== 'equipement') { t.pers = t.pers.replace(/^Clients$/, 'Patients').replace(/^Clients et /, 'Patients et '); if (k === 'rdv') { t.base = 'Intérêt légitime (RGPD, art. 6.1.f) : organiser les consultations'; t.sens = 'Le motif de consultation est une donnée de santé : notez-le le moins possible.'; } }
    if (m.asso) t.pers = t.pers.replace(/^Clients$/, 'Adhérents et participants').replace(/^Clients et /, 'Adhérents et ');
    t.tools = outils.filter(o => has(t.st, o.id)); t.durs = t.dur.map(dur);
    if (outils.some(o => o.id === 'papier') && ['clients', 'dossierpatient', 'rdv', 'suivi', 'tatouage', 'occasion', 'contacts', 'sejour', 'enfants', 'adherents'].includes(k)) t.tools = t.tools.concat(outils.filter(o => o.id === 'papier'));
    if (k === 'video' && s.video) { const v = s.video; if (v.jours) t.durs = [Object.assign({}, dur('video'), { a: v.jours + ' jours' })]; if (v.nb) t.data = [`Images de ${v.nb} caméra${v.nb > 1 ? 's' : ''}${v.zones ? ' (' + v.zones.trim() + ')' : ''}`, 'Date, heure et lieu']; }
    if (k === 'dossierpatient') t.exam = s.groupe ? (s.gros ? 'Plus de 10 000 patients par an avec un logiciel commun : pour la CNIL, analyse d’impact et délégué à la protection des données sont nécessaires.' : 'Cabinet groupé : la dispense d’analyse d’impact vaut pour l’exercice individuel. Examinez la question.') : '';
    if (k === 'dossierpatient' && !s.groupe) t.info = 'Exercice individuel : la CNIL vous dispense d’analyse d’impact.';
    if (k === 'dossierjur') { t.exam = s.groupe ? 'La dispense d’analyse d’impact de la CNIL vise l’avocat qui exerce seul. À plusieurs, examinez la question.' : ''; if (!s.groupe) t.info = 'Avocat exerçant seul : la CNIL vous dispense d’analyse d’impact.'; }
    t.apres = k === 'dossierpatient' && s.groupe && s.gros ? 'garder' : t.exam ? 'examiner' : 'facultatif';
    t.lieuHors = t.tools.filter(o => o.lieu === 'hors'); t.lieuNsp = t.tools.filter(o => o.lieu === 'nsp' && o.o.r !== 'int');
    return t;
  }).sort((a, b) => ordre.indexOf(a.tir) - ordre.indexOf(b.tir));
  m.a = k => ids.includes(k); m.tiroirs = ordre.filter(k => m.T.some(t => t.tir === k));
  m.exam = m.T.filter(t => t.apres !== 'facultatif'); m.nsp = outils.filter(o => o.lieu === 'nsp' && o.o.r !== 'int'); m.hors = outils.filter(o => o.lieu === 'hors');
  m.mes = R.mesures.filter(x => !x.si || x.si({ trait: ids, sal })); m.fait = x => has(s.mesures, x); m.org = x => has(s.orga, x);
  const seen = new Set(); m.durees = []; m.T.forEach(t => t.durs.forEach(d => { if (!seen.has(d.id)) { seen.add(d.id); m.durees.push(d); } }));
  m.incident = INC[me.id] || INC.autre; m.regle = R.regle(m.date); m.lienPol = m.site ? m.site.split('/')[0] + '/confidentialite' : '';
  return m;
};

/* ---------- politique de confidentialité, en blocs ---------- */
R.politique = m => {
  const pub = m.T.filter(t => t.pub === 'clients' && t.pc), B = [], P = s => B.push({ t: 'p', s }), H = s => B.push({ t: 'h', s }), L = i => B.push({ t: 'l', i });
  const qui = `${m.nom}${m.siret ? `, SIRET ${m.siret}` : ''}${m.adr ? `, ${m.adr}` : ''}`;
  P(`Cette page explique ce que nous faisons des informations qui vous concernent, combien de temps nous les gardons et comment nous demander des comptes.`);
  H('Qui répond de vos données ?');
  P(`${qui}. ${m.resp ? `Responsable : ${m.resp}${m.fonction ? `, ${low(m.fonction)}` : ''}. ` : ''}Pour toute question sur vos données, contactez-nous ${m.ecrire}.`);
  if (m.dpo) P(`Délégué à la protection des données : ${m.dpo.nom || 'désigné'}, joignable ${m.dpo.mail ? `à ${m.dpo.mail}` : 'à la même adresse'}.`);
  H('Pourquoi nous utilisons vos données, et combien de temps');
  B.push({ t: 't', head: ['Ce que nous faisons', 'Données utilisées', 'Ce qui nous y autorise', 'Combien de temps'], rows: pub.map(t => [t.pc, suite(t.data), cap(sansArt(t.base)), t.durs.filter(d => t.id === 'droits' || d.id !== 'opposition').map(d => clair(d, t.durs.length > 1)).join('. ') + '.']) });
  H('D’où viennent-elles ?');
  P(`Elles viennent de vous${m.outils.some(o => ['resa', 'marketplace', 'santeagenda'].includes(o.id)) ? ' ou de la plateforme par laquelle vous êtes passé' : ''}. Quand un champ est nécessaire pour vous répondre ou vous servir, nous le signalons : sans lui, nous ne pouvons pas traiter la demande. Le reste est facultatif.`);
  const sens = pub.filter(t => t.sens && ['dossierpatient', 'suivi', 'tatouage', 'restauration', 'equipement', 'enfants', 'domicile', 'accompagnement', 'soinsfact'].includes(t.id));
  if (sens.length) P(`Certaines informations touchent à votre santé. Nous n’en gardons que le strict nécessaire, et seules les personnes qui s’occupent de vous y ont accès.`);
  H('Qui peut les voir ?');
  const ext = [...new Set(pub.filter(t => t.id !== 'droits').flatMap(t => t.dest))].filter(x => !/^(La personne|Le personnel|Les personnes|La direction|L’équipe d|L’équipe a|Vous seul|La salle|L’accueil|L’atelier|Les coachs|Les formateurs|Le chauffeur|L’intervenant|Le responsable|Le préparateur|Le tatoueur|Le trésorier|Le bureau|Le secrétariat|L’hébergeur|Le prestataire|Le fournisseur|La plateforme|Les régies|Le comptable|Le transporteur)/.test(x));
  P('Dans l’entreprise : seulement les personnes qui en ont besoin pour leur travail.'.replace('l’entreprise', m.asso ? 'l’association' : m.sante ? 'le cabinet' : 'l’entreprise'));
  if (ext.length) { P('En dehors, et seulement quand c’est nécessaire :'); L(ext.map(cap)); }
  const st = m.outils.filter(o => o.o.r !== 'int' && pub.some(t => t.tools.some(x => x.id === o.id)));
  if (st.length) { P('Pour travailler, nous faisons appel à des prestataires. Ils n’utilisent vos données que pour le service rendu, sauf ceux qui répondent eux-mêmes de leur propre fichier (banque, réseau social, transporteur, plateforme) :'); L(st.map(o => o.nom ? `${o.nom} (${low(o.o.nom)})` : o.o.nom)); }
  H('Vos données sortent-elles de l’Union européenne ?');
  const h = st.filter(o => o.lieu === 'hors'), n = st.filter(o => o.lieu === 'nsp');
  P(h.length ? `Oui, pour ces services : ${liste(h.map(ou))}. Le transfert s’appuie sur une décision de la Commission européenne qui reconnaît le niveau de protection du pays ou du prestataire, ou sur des clauses contractuelles types. Vous pouvez nous en demander une copie.` : n.length ? `Nous privilégions des prestataires établis dans l’Union européenne. [À compléter avant publication : vérifier où sont stockées les données chez ces prestataires : ${liste(n.map(o => o.nom || low(o.o.nom)))}.]` : st.length ? 'Non. Les prestataires cités plus haut stockent vos données dans l’Union européenne.' : 'Non.');
  if (m.a('site')) {
    H('Cookies'); const c = m.s.cookies;
    if (c === 'pub') P('Notre site utilise des cookies pour mesurer sa fréquentation et mesurer ou cibler la publicité. Ils ne se déclenchent qu’après votre accord. Refuser est aussi simple qu’accepter, et votre choix vaut 6 mois. Vous pouvez le changer à tout moment par le lien « Gérer mes cookies » en bas de page.');
    else if (c === 'stats') P('Notre site utilise des cookies pour compter les visites. Ils ne se déclenchent qu’après votre accord, et votre choix vaut 6 mois. Vous pouvez le changer à tout moment par le lien « Gérer mes cookies » en bas de page.');
    else if (c === 'exempt') P('Notre site compte ses visites avec un outil réglé pour ne produire que des statistiques anonymes, à notre seul usage. Ce réglage ne demande pas votre accord. Le traceur dure 13 mois au plus et les statistiques sont gardées 25 mois au plus.');
    else P('Notre site n’utilise que les cookies nécessaires à son fonctionnement. Il n’y a donc pas de bandeau à valider.');
  }
  if (m.a('reseaux')) { H('Nos pages sur les réseaux sociaux'); P('Quand vous visitez nos pages sur un réseau social, la plateforme établit des statistiques. Nous en sommes responsables avec elle pour cette partie. Pour le reste, reportez-vous à la politique de la plateforme.'); }
  H('Vos droits');
  P('Vous pouvez nous demander :'); L(['une copie des données que nous avons sur vous ;', 'de corriger une erreur ;', 'd’effacer vos données, quand rien ne nous oblige à les garder ;', 'd’en limiter l’usage pendant l’examen d’une contestation ;', 'de ne plus recevoir de publicité, sans donner de raison ;', 'de vous opposer à un usage fondé sur notre intérêt légitime ;', 'de récupérer vos données dans un format réutilisable ;', 'de retirer un accord donné, à tout moment.']);
  P(`Écrivez-nous ${m.ecrire}. Nous répondons sous un mois, gratuitement.${m.sante ? ' Pour un dossier médical de moins de cinq ans, la réponse vous parvient sous huit jours.' : ''} Une pièce d’identité n’est demandée qu’en cas de doute réel.`);
  P('Si notre réponse ne vous convient pas, vous pouvez déposer une plainte auprès de la CNIL : cnil.fr/fr/plaintes, ou 3 place de Fontenoy, 75007 Paris.');
  P(`Version du ${fdate(m.date)}.`);
  return B;
};
const e4 = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
R.politiqueHTML = m => { const b = R.politique(m).map(x => x.t === 'h' ? `<h2>${e4(x.s)}</h2>` : x.t === 'p' ? `<p>${e4(x.s)}</p>` : x.t === 'l' ? `<ul>\n${x.i.map(i => `<li>${e4(i)}</li>`).join('\n')}\n</ul>` : `<table>\n<thead><tr>${x.head.map(i => `<th scope="col">${e4(i)}</th>`).join('')}</tr></thead>\n<tbody>\n${x.rows.map(r => `<tr>${r.map((c, i) => `<td data-l="${e4(x.head[i])}">${e4(c)}</td>`).join('')}</tr>`).join('\n')}\n</tbody>\n</table>`).join('\n'); return `<!doctype html>\n<html lang="fr">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>Politique de confidentialité, ${e4(m.nom)}</title>\n<style>\nbody{margin:0 auto;padding:2rem 1.2rem 4rem;max-width:46rem;font:1.05rem/1.6 system-ui,sans-serif;color:#1c2333}\nh1{line-height:1.15}h2{margin-top:2.2rem;line-height:1.25}\ntable{width:100%;border-collapse:collapse}th,td{padding:.6rem .7rem;border-bottom:1px solid #cdd4e2;text-align:left;vertical-align:top}\n@media(max-width:560px){thead{display:none}tr,td{display:block}td{border:0;padding:.2rem 0}td::before{content:attr(data-l) " : ";font-weight:600}tr{padding:.8rem 0;border-bottom:1px solid #cdd4e2}}\n</style>\n</head>\n<body>\n<h1>Politique de confidentialité</h1>\n${b}\n</body>\n</html>\n`; };
R.politiqueTexte = m => 'POLITIQUE DE CONFIDENTIALITÉ\n\n' + R.politique(m).map(x => x.t === 'h' ? `\n${x.s}\n` : x.t === 'p' ? x.s + '\n' : x.t === 'l' ? x.i.map(i => '- ' + i).join('\n') + '\n' : x.rows.map(r => `- ${r[0]}\n` + r.slice(1).map((c, i) => `  ${x.head[i + 1]} : ${c}`).join('\n')).join('\n') + '\n').join('\n').replace(/\n{3,}/g, '\n\n');

/* ---------- mentions prêtes à recopier ---------- */
R.mention = (m, o) => { const fin = m.lienPol ? `En savoir plus : ${m.lienPol}.` : 'Notre politique de confidentialité complète est disponible sur demande.'; return [`${m.nom} utilise ces informations pour ${o.but}.`, o.base ? `Ce qui nous y autorise : ${o.base}.` : '', o.oblig || '', `Elles sont lues par ${o.dest || 'la personne qui vous répond'}${o.st ? ` et par ${o.st}` : ''}.`, `Durée de conservation : ${low(o.dur)}.`, `Vous pouvez demander à voir, corriger ou effacer vos données, ou vous opposer à leur usage, ${m.ecrire}. Vous pouvez aussi saisir la CNIL (cnil.fr).`, fin].filter(Boolean).join(' '); };
R.mentions = m => {
  const M = [], add = (id, titre, ou, texte) => M.push({ id, titre, ou, texte }), d = k => { const t = m.T.find(x => x.id === k); return t ? t.durs[0].a : ''; }, D = id => { const x = (m.s.durees || {})[id]; return x && x.trim() ? x.trim() : R.duree(id).a; };
  const st = (...k) => { const o = m.outils.filter(x => k.includes(x.id) && x.nom); return o.length ? `${o.length > 1 ? 'nos prestataires' : 'notre prestataire'} ${liste(o.map(x => x.nom))}` : ''; };
  const men = o => R.mention(m, o);
  if (m.a('contacts')) add('contact', 'Formulaire de contact ou de devis', m.a('site') ? 'Sous le bouton d’envoi du formulaire' : 'En bas de votre fiche de demande', men({ but: 'répondre à votre demande et préparer un devis si vous le souhaitez', base: 'les étapes avant un contrat', oblig: 'Les champs marqués d’un astérisque sont nécessaires pour vous répondre.', st: st('hebergeur'), dur: D('message') + ', ou ' + low(D('devis')) + ' pour un devis' }));
  if (m.a('prospection')) {
    const c = m.s.canaux || [], par = m.s.cible !== 'pro', can = [has(c, 'mail') || !c.length ? 'courriel' : '', has(c, 'sms') ? 'SMS' : ''].filter(Boolean);
    if (can.length) add('news', par ? 'Case à cocher pour vos offres' : 'Information des contacts professionnels', par ? 'À côté du champ courriel ou téléphone. La case reste vide au départ.' : 'Sous le champ courriel et dans le premier message', par ? `[  ] J’accepte de recevoir les nouvelles et les offres de ${m.nom} par ${liste(can, 'ou')}. Je peux me désinscrire à tout moment : lien dans chaque courriel${can.includes('SMS') ? ', réponse STOP par SMS' : ''}, ou demande ${m.ecrire}. Durée de conservation : ${low(D('news'))}.` : `${m.nom} peut vous écrire à votre adresse professionnelle au sujet de votre métier. Pour ne plus rien recevoir, utilisez le lien présent dans chaque message ou écrivez-nous ${m.ecrire}.`);
    if (par) add('clientexistant', 'Offres à vos clients existants', 'Au moment de la vente, près du champ courriel', `Nous pouvons vous écrire au sujet de produits ou de services semblables à votre achat. [  ] Je ne souhaite pas recevoir ces messages. Vous pourrez aussi les refuser plus tard, sans frais, dans chaque envoi.`);
    if (par && has(c, 'tel')) add('tel', 'Accord pour un appel commercial', 'Sur le formulaire, à part des autres accords', `[  ] J’accepte que ${m.nom} m’appelle au sujet de [précisez les produits ou services]. Cet accord vaut un an au plus, sans renouvellement automatique. Je peux le retirer à tout moment, y compris pendant l’appel.`);
  }
  if (m.a('rdv')) add('rdv', m.sante ? 'Prise de rendez-vous' : 'Réservation ou rendez-vous', 'Sur la page de réservation et dans le message de confirmation', men({ but: 'organiser votre rendez-vous et vous le rappeler', base: m.sante ? 'notre intérêt légitime à organiser les consultations' : 'votre demande de réservation', st: st('agenda', 'resa', 'santeagenda', 'sms'), dest: m.sante ? 'le soignant et le secrétariat' : 'l’équipe concernée', dur: D('rdv') }));
  if (m.a('restauration')) add('allergie', 'Allergies à la réservation', 'Sous le champ « remarque » de la réservation', `Signalez une allergie seulement si vous le souhaitez : en l’écrivant ici, vous acceptez que la salle et la cuisine en tiennent compte. L’information est effacée ainsi : ${low(D('allergie'))}.`);
  if (m.a('clients')) add('client', 'Création d’une fiche client', 'Au comptoir, sur le bon de commande ou le devis', men({ but: 'suivre votre commande ou votre prestation, la facturer et assurer le service après-vente', base: 'le contrat passé avec vous', dest: 'l’équipe et notre comptable pour les factures', dur: D('client') + ' ; factures 10 ans' }));
  if (m.a('ecommerce')) add('commande', 'Commande en ligne', 'Sur la page de paiement, avant la validation', men({ but: 'préparer, livrer et suivre votre commande', base: 'le contrat de vente', dest: 'l’équipe et le transporteur', st: st('boutique', 'paiement', 'livraison'), dur: 'le temps de la commande, puis 3 ans pour vous proposer nos offres si vous ne vous y opposez pas ; contrat de 120 € et plus : 10 ans' }));
  if (m.a('fidelite')) add('fidelite', 'Adhésion au programme de fidélité', 'Sur le bulletin d’adhésion', men({ but: 'calculer vos avantages et gérer votre carte', base: 'votre adhésion au programme', dest: 'le personnel de caisse', st: st('fidelite', 'caisse'), dur: D('fidelite') }));
  if (m.a('dossierpatient')) add('patient', 'Affiche pour la salle d’attente', 'Affichée à l’accueil et en salle d’attente', `Votre dossier est informatisé ou tenu sur papier pour assurer vos soins et leur facturation. Il est couvert par le secret professionnel. Il est conservé 20 ans après votre dernière venue : 5 ans en usage courant, puis 15 ans en archive. Seuls les soignants qui vous prennent en charge y accèdent ; le secrétariat ne voit que l’administratif. Vous pouvez consulter votre dossier et demander sa correction ${m.ecrire}. Réponse sous huit jours, ou sous deux mois pour des informations de plus de cinq ans. En cas de désaccord : cnil.fr.`);
  if (m.a('suivi') || m.a('accompagnement')) add('suivi', 'Accord pour noter une information de santé', 'Sur la fiche de suivi, avant la première séance', `J’accepte que ${m.nom} note les informations de santé que je signale (allergie, grossesse, blessure, traitement), dans le seul but d’adapter la prestation. Elles ne sont transmises à personne d’autre. Je peux retirer cet accord à tout moment. Durée : ${low(D('suivi'))}. Date et signature :`);
  if (m.a('tatouage')) add('tatouage', 'Fiche avant tatouage ou perçage', 'En bas de la fiche d’information signée avant l’acte', `Les réponses servent à vérifier l’absence de contre-indication et à retrouver les produits utilisés. J’accepte que mes informations de santé soient notées dans ce but. Pour une personne mineure, l’accord écrit des parents est gardé 3 ans. Droits d’accès, de correction et de retrait : ${m.ecrire}.`);
  if (m.a('locatif')) add('locataire', 'Dossier de candidat locataire', 'Avant l’envoi des pièces, jamais avant la visite', men({ but: 'étudier votre candidature à la location', base: 'les étapes avant un bail', oblig: 'Nous ne demandons que les pièces autorisées par le décret du 5 novembre 2015 : n’envoyez ni relevé de compte, ni carte Vitale.', dest: 'l’agence et le propriétaire du logement', dur: '3 mois si votre dossier n’est pas retenu ; pendant le bail puis en archive s’il l’est' }));
  if (m.a('mandats')) add('mandat', 'Fiche vendeur ou acquéreur', 'Sur le mandat, la fiche de recherche et le bon de visite', men({ but: 'gérer votre mandat ou votre recherche et organiser les visites', base: 'le contrat passé avec vous et la loi du 2 janvier 1970', dest: 'l’agence, puis le notaire si la vente aboutit', dur: 'mandat et registre 10 ans ; recherche sans suite 3 ans après le dernier contact' }));
  if (m.a('adherents')) add('adhesion', 'Bulletin d’adhésion', 'En bas du bulletin', men({ but: 'gérer votre adhésion, vos activités et la vie de l’association', base: 'votre adhésion aux statuts', dest: 'le bureau et la fédération pour les licences', dur: D('adherent') }));
  if (m.a('dons')) add('don', 'Formulaire de don', 'Sous le bouton de don', men({ but: 'enregistrer votre don et vous envoyer un reçu fiscal', base: 'nos obligations comptables et fiscales', dest: 'le trésorier', dur: '6 ans pour les copies de reçus, 10 ans pour les pièces comptables' }));
  if (m.a('stagiaires')) add('stagiaire', 'Inscription à une formation', 'Sur la fiche d’inscription', men({ but: 'organiser votre formation, prouver votre présence et délivrer vos attestations', base: 'la convention de formation et le Code du travail', dest: 'les formateurs, votre employeur et le financeur', dur: 'le temps de la formation, puis 5 ans en archive' }));
  if (m.a('enfants')) add('famille', 'Dossier d’inscription d’un enfant', 'Sur le dossier remis aux parents', men({ but: 'accueillir votre enfant en sécurité et établir vos factures', base: 'le contrat d’accueil et nos obligations sanitaires', dest: 'l’équipe et les organismes qui contrôlent ou financent l’accueil', dur: 'pendant l’accueil, puis 3 ans au plus' }));
  if (m.a('sejour')) add('voyageur', 'Fiche de police d’un voyageur étranger', 'Sur la fiche ou à côté du registre', `Cette fiche est demandée par la loi à tout voyageur de nationalité étrangère, y compris européenne (articles R814-1 à R814-3 du Code de l’entrée et du séjour des étrangers). Elle est gardée 6 mois et remise à la police ou à la gendarmerie sur demande. Droit d’accès et de correction : ${m.ecrire}.`);
  if (m.a('photos') || m.a('prisesvue')) add('image', 'Autorisation d’utiliser une image', 'À faire signer avant toute publication', `Je soussigné(e) ................................ autorise ${m.nom} à publier la photo ou la vidéo prise le ..................... sur les supports suivants : [  ] site internet  [  ] réseaux sociaux  [  ] vitrine et imprimés. Cette autorisation est gratuite et vaut 3 ans. Je peux la retirer ${m.ecrire} ; la publication sera alors supprimée des supports en ligne. Pour un mineur, signature des titulaires de l’autorité parentale. Date et signature :`);
  if (m.a('appels')) add('appel', 'Annonce vocale au début de l’appel', 'Dans le message d’accueil, avant la mise en relation', `Cet appel peut être enregistré pour former nos équipes. L’enregistrement est gardé 6 mois au plus. Pour vous y opposer, dites-le à votre interlocuteur.`);
  if (m.a('wifi')) add('wifi', 'Page d’accueil du Wi-Fi', 'Affichée avant la connexion ou près du code', `${m.nom} vous offre le Wi-Fi. La loi demande de garder un an les données techniques de connexion (identifiant de l’appareil, date et heure). Nous ne regardons pas les sites que vous visitez.`);
  if (m.a('recrutement')) add('candidat', 'Annonce d’emploi ou accusé de réception d’un CV', 'En bas de l’annonce ou dans la réponse au candidat', men({ but: 'étudier votre candidature', base: 'les étapes avant un contrat de travail', dest: 'les personnes chargées du recrutement', st: st('recrut'), dur: 'jusqu’à la fin du recrutement, puis 2 ans au plus après notre dernier contact, sauf si vous demandez l’effacement ; une archive à accès restreint est gardée 5 ans en cas de litige' }));
  add('signature', 'Ligne pour votre signature de courriel', 'Sous votre nom, dans tous vos courriels', `${m.nom} utilise vos coordonnées pour suivre nos échanges.${m.lienPol ? ` Vos droits : ${m.lienPol}.` : ` Vos droits : écrivez-nous ${m.ecrire}.`}`);
  return M;
};

/* ---------- plan d'actions ---------- */
R.actions = m => {
  const A = [], s = m.s, v = s.video || {}, add = (p, t, w, r) => A.push({ p, t, w, r }), noms = a => { const n = [...new Set(a.map(ou))]; return n.length > 7 ? n.slice(0, 6).join(', ') + ` et ${n.length - 6} autres` : liste(n); };
  if (!m.org('politique')) add(1, m.a('site') ? 'Publier la politique de confidentialité sur le site, avec un lien en bas de chaque page.' : 'Imprimer la politique de confidentialité et la garder à l’accueil pour toute personne qui la demande.', 'Les personnes doivent savoir ce que deviennent leurs données.', 'politique');
  if (!m.org('mentions')) add(1, 'Recopier les mentions sur vos formulaires, fiches et bons.', 'L’information se donne au moment où l’on demande les données.', 'mentions');
  if (m.sal > 0) add(1, 'Remettre la note d’information à chaque salarié et garder la feuille signée.', 'Vos salariés ont les mêmes droits que vos clients.', 'equipe');
  if (m.a('video')) {
    if (v.public !== false && v.autor !== 'oui') add(1, v.autor === 'encours' ? 'Suivre la demande d’autorisation de vos caméras et ne pas filmer la partie ouverte au public avant la réponse.' : 'Demander l’autorisation préfectorale pour les caméras qui filment un lieu ouvert au public.', 'Sans autorisation, le préfet peut fermer l’établissement provisoirement.', 'affiche');
    if (!v.affiche) add(1, 'Poser l’affichette à chaque entrée filmée.', 'L’information doit être visible en permanence.', 'affiche');
    if (+v.jours > 30) add(1, `Ramener l’enregistrement de ${v.jours} jours à un mois au plus.`, 'La CNIL retient un mois au maximum ; quelques jours suffisent souvent.', 'affiche');
    if (m.sal > 0) add(2, 'Vérifier qu’aucune caméra ne filme en continu un poste de travail, la salle de pause ou les toilettes. Consulter le comité social et économique (CSE) s’il existe.', 'Une caméra protège les biens, elle ne surveille pas le personnel.', 'affiche');
  }
  if (m.a('prospection')) add(1, 'Trier le fichier de prospection : garder seulement les personnes d’accord et les clients existants.', 'La prospection fait partie des premiers motifs de sanction simplifiée en 2026.', 'mentions');
  if (m.a('prospection') && has(s.canaux, 'tel') && s.cible !== 'pro') add(1, 'Arrêter les appels commerciaux aux particuliers sans accord préalable.', 'Interdits depuis le 11 août 2026, sauf contrat en cours. L’accord vaut un an au plus.', 'mentions');
  if (['stats', 'pub'].includes(s.cookies) && m.a('site')) add(1, 'Vérifier le bandeau cookies : refuser doit être aussi simple qu’accepter, rien ne se charge avant le choix, et un lien « Gérer mes cookies » reste en bas de page.', 'Les cookies sont l’un des premiers motifs de sanction simplifiée en 2026.', 'politique');
  if (m.a('locatif')) add(1, 'Retirer de vos listes de pièces les relevés de compte, la carte Vitale, le livret de famille et tout document interdit.', 'Amende possible : 3 000 € pour une personne, 15 000 € pour une société.', 'mentions');
  if (m.a('suivi') || m.a('accompagnement') || m.a('tatouage')) add(1, 'Faire signer l’accord écrit avant de noter une information de santé.', 'Une donnée de santé demande un accord explicite.', 'mentions');
  if (m.outils.some(o => ['santelog', 'santeagenda'].includes(o.id))) add(1, 'Demander à vos éditeurs leur certificat « hébergeur de données de santé ».', 'Obligatoire dès que les dossiers sont hébergés à distance.', 'prestataires');
  if (m.a('soustraite')) add(1, 'Signer un contrat de sous-traitance avec chaque client qui vous confie des données.', 'Dans ce rôle, c’est aussi à vous de le proposer.', 'prestataires');
  m.mes.filter(x => !m.fait(x.id)).forEach(x => add(x.p, x.act, x.w, 'securite'));
  const st = m.outils.filter(o => ['st', 'mix'].includes(o.o.r));
  if (!m.org('contrats') && st.length) add(2, `Réunir les contrats « données personnelles » de : ${noms(st)}.`, 'Ils se téléchargent souvent dans l’espace client, sous le nom « DPA » ou « accord de sous-traitance ».', 'prestataires');
  if (m.nsp.length) add(2, `Trouver où sont stockées les données chez : ${noms(m.nsp)}.`, 'Votre politique doit dire si les données sortent de l’Union européenne.', 'prestataires');
  if (m.hors.length) add(2, `Vérifier la garantie de transfert de : ${noms(m.hors)}.`, 'Pays reconnu, prestataire inscrit au Data Privacy Framework pour les États-Unis, ou clauses contractuelles types.', 'prestataires');
  if (m.exam.length) add(2, `Examiner si une analyse d’impact s’impose pour : ${liste(m.exam.map(t => low(t.nom)))}.`, 'Ce sont vos fichiers les plus sensibles. Notez votre conclusion et sa raison.', 'synthese');
  if (!m.org('demandes')) add(2, `Désigner la personne qui répond aux demandes${m.mail ? ` reçues à ${m.mail}` : ''}.`, 'Vous avez un mois pour répondre.', 'demandes');
  if (!m.org('incident')) add(2, 'Lire à deux la procédure des 72 heures et garder les numéros utiles hors de l’ordinateur.', 'Le jour d’un piratage, le fichier sera peut-être inaccessible.', 'violation');
  if (m.outils.some(o => o.id === 'ia')) add(2, 'Fixer une règle simple pour l’intelligence artificielle : aucune donnée de client dans une version grand public.', 'Ce que vous collez peut être conservé ou réutilisé.', 'prestataires');
  if (m.a('geoloc')) add(2, 'Vérifier que chaque conducteur peut couper la géolocalisation hors de son temps de travail.', 'La CNIL interdit le suivi permanent.', 'equipe');
  if (m.a('photos')) add(2, 'Retrouver ou faire signer les autorisations des photos déjà publiées, et retirer les autres.', 'Sans accord écrit, vous ne pouvez pas prouver que la personne était d’accord.', 'mentions');
  if (m.a('recrutement')) add(3, 'Supprimer les CV de plus de deux ans, y compris dans la messagerie et les téléchargements.', 'Deux ans au plus après le dernier contact.', 'durees');
  if (!m.org('tri')) add(3, 'Fixer une date de tri annuel dans l’agenda et suivre la liste de contrôle.', 'Une durée écrite mais jamais appliquée ne protège pas.', 'durees');
  if (m.outils.some(o => o.id === 'messagerie')) add(3, 'Rappeler à l’équipe ce qui ne passe pas par messagerie instantanée : identité, santé, banque.', 'Les photos et les messages restent sur les téléphones personnels.', 'prestataires');
  add(3, `Relire ce dossier avant le ${plus(m.date, 1)}, ou dès que vous changez d’outil ou d’activité.`, 'Un dossier à jour vaut mieux qu’un dossier épais.', 'synthese');
  return A.sort((a, b) => a.p - b.p);
};

/* ---------- registre en tableur ---------- */
R.csv = m => {
  const q = v => { let t = String(v == null ? '' : v).replace(/\r?\n/g, ' '); if (/^[=+\-@\t]/.test(t)) t = "'" + t; return '"' + t.replace(/"/g, '""') + '"'; };
  const H = ['Tiroir', 'Traitement', 'Finalités', 'Base légale', 'Personnes concernées', 'Données', 'Données sensibles ou à surveiller', 'Destinataires', 'Outils et prestataires', 'Hors Union européenne', 'Durée d’usage courant', 'Archivage', 'Origine de la durée', 'Sécurité', 'Registre aujourd’hui', 'Registre après Omnibus IV', 'Mise à jour'];
  const rows = m.T.map(t => [m.lab(t.tir), t.nom, t.but.join(' ; '), t.base, t.pers, t.data.join(' ; '), t.sens || '', t.dest.join(' ; '), t.tools.map(o => o.nom ? `${o.nom} (${o.o.nom})` : o.o.nom).join(' ; '), hors(t), t.durs.map(d => d.a).join(' ; '), t.durs.map(d => d.b).filter(Boolean).join(' ; '), t.durs.map(d => R.nature[d.n].l + (d.ref ? ` (${d.ref})` : '')).join(' ; '), secu(m), 'À inscrire', APRES[t.apres], fdate(m.date)]);
  return '\ufeff' + [['Responsable', m.nom], ['Contact', m.contact], [], H, ...rows].map(r => r.map(q).join(';')).join('\r\n') + '\r\n';
};
const APRES = { facultatif: 'Facultatif', examiner: 'À examiner (risque élevé possible)', garder: 'À garder' };
const ou = o => o.nom || low(o.o.nom), hors = t => t.lieuHors.length ? 'Oui : ' + liste(t.lieuHors.map(ou)) : t.lieuNsp.length ? 'À vérifier : ' + liste(t.lieuNsp.map(ou)) : 'Non';
const secu = m => { const f = m.mes.filter(x => m.fait(x.id)); return f.length ? f.map(x => x.reg).join(' ; ') : 'À mettre en place : voir le plan d’actions'; };
R.hors = hors;

/* =====================================================================  PDF  ===================================================================== */
const TH = { ink: '#121C46', muted: '#55608A', accent: '#1B3FC4', soft: '#E4F4EC', line: '#C5D0E6', onAccent: '#FFFFFF' }, BEURRE = '#FFF1BD', MENTHE = '#CDEBDD', NUIT = '#0F2378', METAL = '#8CC9B0';
/* le moteur du kit, avec espaces insécables dans tous les textes */
const MES = new Map(); let ML; const moteur = () => ML || (ML = class extends root.Doc {
  ech(o, def) { const z = this.z || 1; return z === 1 ? o : Object.assign({}, o, { size: ((o && o.size) || def) * z }); }
  str(s, x, y, o) { return super.str(R.nb(s == null ? '' : s), x, y, o); }
  block(s, x, y, w, o) { return super.block(R.nb(s == null ? '' : s), x, y, w, this.ech(o, 10)); }
  measure(s, w, o0) { const o = this.ech(o0, 10) || {}, k = [s, w, o.size, o.bold ? 1 : 0, o.lh].join('\u0001'); let v = MES.get(k); if (v === undefined) { v = super.measure(R.nb(s == null ? '' : s), w, o); if (MES.size > 2e4) MES.clear(); MES.set(k, v); } return v; }
  /* un paragraphe court ne se coupe pas entre deux pages */
  text(s, o0) { const o = this.ech(o0, 10) || {}, h = root.Doc.prototype.measure.call(this, R.nb(s), (o.width || this.W) - (o.indent || 0), { size: o.size, bold: o.bold, lh: o.lh || 1.45 }); if (h < 130) this.ensure(h); return super.text(R.nb(s), o); }
  /* idem pour les listes : pas de point coupé en deux */
  list(a0, o0) { const o = Object.assign({}, this.ech(o0, 10)), a = a0.filter(Boolean).map(R.nb), size = o.size || 10, h = x => root.Doc.prototype.measure.call(this, x, this.W - 16 - (o.indent || 0), { size, lh: o.lh || 1.4 }) + 2.5; let y = this.y; const i = a.findIndex(x => { const f = y + h(x) > this.bottom; y += h(x); return f; }); if (i < 0 || o.ordered || h(a[i]) > 130) return super.list(a, o); if (i) super.list(a.slice(0, i), o); this.addPage({ landscape: this.p.land }); return super.list(a.slice(i), o); }
  table(t) { const z = this.z || 1, n = c => c && typeof c === 'object' ? Object.assign({}, c, { text: R.nb(c.text == null ? '' : c.text) }) : R.nb(c == null ? '' : c); return super.table(Object.assign({}, t, { size: (t.size || 9) * z, py: (t.py || 5) * z, minH: (t.minH || 0) * z, rows: t.rows.map(r => r.map(n)) }, this.eco ? { headFill: TH.soft, headColor: TH.ink } : null)); }
  /* hauteurs exactes d'un tableau, ligne par ligne (mêmes règles que le moteur du kit) */
  hauteurs(t) {
    const z = this.z || 1, size = (t.size || 9) * z, py = (t.py || 5) * z, px = t.px || 6, lh = 1.32 * size, W = t.width || this.W, sum = t.cols.reduce((a, c) => a + c.w, 0), n = (x, w, b) => Math.round(root.Doc.prototype.measure.call(this, R.nb(x == null ? '' : x), w - px * 2, { size, bold: b, lh: 1 }) / size);
    const h = (cells, hd) => { let k = 0, m = 1; cells.forEach(c0 => { const c = c0 && typeof c0 === 'object' ? c0 : { text: c0 }, sp = c.span || 1, w = t.cols.slice(k, k + sp).reduce((a, x) => a + x.w, 0) / sum * W; m = Math.max(m, n(c.text, w, hd || (c.bold === undefined ? (t.cols[k] || {}).bold : c.bold))); k += sp; }); if (!hd && t.minH) m = Math.max(m, Math.ceil((t.minH * z - py * 2) / lh)); return m * lh + py * 2; };
    return { tete: t.cols.some(c => c.label) && !t.plain ? h(t.cols.map(c => c.label || ''), true) : 0, rows: t.rows.map(x => h(x)) };
  }
  /* un tableau long se coupe au moins trois lignes avant la fin : jamais une ou deux lignes seules en haut d'une page */
  tableau(t) {
    const H = this.hauteurs(t), N = t.rows.length, haut = this.m.t + H.tete, c = [0]; let y = this.y + H.tete; if (y + H.rows[0] > this.bottom) y = haut;
    H.rows.forEach((h, i) => { if (y + h > this.bottom && i) { c.push(i); y = haut; } y += h; }); const k = N - 3, av = c[c.length - 2];
    if (c.length > 1 && N - c[c.length - 1] < 3 && k - av > 2) { this.table(Object.assign({}, t, { rows: t.rows.slice(0, k), after: 0 })); this.addPage({ landscape: this.p.land }); return this.table(Object.assign({}, t, { rows: t.rows.slice(k) })); }
    return this.table(t);
  }
  /* nombre de lignes vides qui remplissent la page, entre min et max */
  vides(h, min, max, reserve = 0, tete = 1) { const z = this.z || 1, lh = 1.32 * 9 * z, reel = Math.ceil((h * z - 10 * z) / lh) * lh + 10 * z; return Math.max(min, Math.min(max, Math.floor((this.bottom - this.y - reserve - tete * lh - 10 * z - 1) / reel))); }
});
/* grille de cases : rows = [[{l:'libellé', t:'texte', w:fraction, fill}]] */
const gm = (d, rows, W) => rows.map(r => { const sum = r.reduce((a, c) => a + (c.w || 1), 0); return { h: Math.max(...r.map(c => d.measure(c.t, W * (c.w || 1) / sum - 14, { size: 8.4, lh: 1.29 }) + (c.l ? 10 : 0))) + 8, r, sum }; });
const grille = (d, rows, o = {}) => { const X = d.m.l, W = d.W, g = gm(d, rows, W), pad = o.pad || 0; g.forEach(({ h: h0, r, sum }) => { const h = h0 + pad; d.ensure(h); let x = X; r.forEach(c => { const w = W * (c.w || 1) / sum; if (c.fill) d.rect(x, d.y, w, h, { fill: c.fill }); let y = d.y + 4 + pad / 2; if (c.l) { d.str(c.l, x + 7, y + 6.4, { size: 7.2, bold: true, color: TH.accent }); y += 10; } d.block(c.t, x + 7, y, w - 14, { size: 8.4, lh: 1.29, bold: c.bold }); if (x > X) d.line(x, d.y + 4, x, d.y + h - 4, { lw: .5 }); x += w; }); d.y += h; d.line(X, d.y, X + W, d.y, { lw: .5 }); }); d.y += o.after === undefined ? 12 : o.after; };
const grilleH = (d, rows) => gm(d, rows, d.W).reduce((a, g) => a + g.h, 0);
/* range les fiches page par page : l'ordre des tiroirs reste, l'ordre dans un tiroir s'ajuste pour ne pas laisser de grand blanc */
const ranger = (F, cap0, cap) => {
  const pages = L => { const P = [[]]; let y = 0, c = cap0; L.forEach(f => { if (y + f.h > c && P[P.length - 1].length) { P.push([]); y = 0; c = cap; } P[P.length - 1].push(f); y += f.h; }); return P; };
  const cout = L => { const P = pages(L); return P.reduce((a, p, i) => { const v = Math.max(0, (i ? cap : cap0) - p.reduce((b, f) => b + f.h, 0)); return a + v * v * (i === P.length - 1 ? .1 : 1); }, 0); };
  let L = F.slice(), c = cout(L); for (let tour = 0; tour < 4; tour++) { let mieux = false; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length && L[j].k === L[i].k; j++) { const M = L.slice(); M[i] = L[j]; M[j] = L[i]; const x = cout(M); if (x < c - 1) { L = M; c = x; mieux = true; } } if (!mieux) break; }
  return { P: pages(L), c };
};
/* étiquette de classeur : cadre et deux rivets */
const etiquette = (d, x, y, w, h, s, o = {}) => { d.rect(x, y, w, h, { fill: o.fill || '#FFFFFF', stroke: o.stroke || TH.accent, lw: 1, radius: 2.5 }); if (!o.nu) { d.circle(x + 6, y + h / 2, 1.4, { fill: o.stroke || TH.accent }); d.circle(x + w - 6, y + h / 2, 1.4, { fill: o.stroke || TH.accent }); } const z = d.fit(s, w - (o.nu ? 10 : 24), o.size || 9, true); d.str(s, x + w / 2, y + h / 2 + z * .35, { size: z, bold: true, align: 'center', color: o.color || TH.ink }); };
const cadenas = (d, x, y, k, c1, c2) => { d.path([['M', x + 5 * k, y + 14 * k], ['L', x + 5 * k, y + 9 * k], ['C', x + 5 * k, y - 1 * k, x + 21 * k, y - 1 * k, x + 21 * k, y + 9 * k], ['L', x + 21 * k, y + 14 * k]], { stroke: c1, lw: 3 * k }); d.rect(x, y + 13 * k, 26 * k, 20 * k, { fill: c1, radius: 3 * k }); d.circle(x + 13 * k, y + 21 * k, 2.8 * k, { fill: c2 }); d.rect(x + 11.8 * k, y + 21 * k, 2.4 * k, 7 * k, { fill: c2 }); };

R.pieces = m => {
  const P = [['synthese', 'Synthèse du dossier'], ['plan', 'Plan d’actions'], ['registre', 'Registre des traitements'], m.a('soustraite') && ['soustraitant', 'Registre du sous-traitant'], ['prestataires', 'Outils et prestataires'], ['durees', 'Durées de conservation et tri annuel'], ['securite', 'Mesures de sécurité'], ['politique', 'Politique de confidentialité'], ['mentions', 'Mentions à recopier'], m.sal > 0 && ['equipe', 'Information des salariés'], m.a('video') && ['affiche', 'Affichette et règles des caméras'], ['demandes', 'Répondre à une demande'], ['violation', 'Vol, perte ou piratage : les 72 premières heures'], ['vierges', 'Registres à remplir'], ['sources', 'Validation et sources']].filter(Boolean);
  return P.map((p, i) => ({ id: p[0], titre: p[1], n: i + 1 }));
};

R.dossier = (s0, mark, opt = {}) => {
  const m = s0.T ? s0 : R.modele(s0), eco = !!opt.eco, P = R.pieces(m), ref = id => { const p = P.find(x => x.id === id); return p ? 'Pièce ' + p.n : ''; }, src = new Set(), only = opt.only;
  const d = new (moteur())({
    title: `${only ? P.find(p => p.id === only).titre : 'Dossier données personnelles'}, ${m.nom}`, author: m.nom, subject: 'Protection des données personnelles', watermark: mark, theme: TH, margin: { t: 66, r: 46, b: 56, l: 46 },
    header: (d, p) => { d.str(m.nom.length > 60 ? m.nom.slice(0, 58) + '…' : m.nom, 46, 34, { size: 7.8, bold: true, color: TH.accent }); d.str('Dossier données personnelles', p.w - 46, 34, { size: 7.8, align: 'right', color: TH.muted }); d.line(46, 42, p.w - 46, 42, { lw: .6 }); },
    footer: (d, p, n, t) => { d.str(`Version du ${fdate(m.date)}`, 46, p.h - 28, { size: 7.8, color: TH.muted }); d.str(`${n} / ${t}`, p.w - 46, p.h - 28, { size: 7.8, bold: true, align: 'right', color: TH.accent }); },
    h1: (d, s) => { const p = P.find(x => x.titre === s), h = 44, y = d.y; if (eco) d.rect(d.m.l, y, d.W, h, { stroke: TH.accent, lw: 1.4, radius: 3 }); else { d.rect(d.m.l, y, d.W, h, { fill: TH.accent, radius: 3 }); d.rect(d.m.l, y + h - 5, d.W, 5, { fill: NUIT }); } etiquette(d, d.m.l + 12, y + 10, 62, 20, p ? 'Pièce ' + p.n : '', { stroke: NUIT }); const z = d.fit(s, d.W - 150, 17, true); d.str(s, d.m.l + 88, y + 20 + z * .35, { size: z, bold: true, color: eco ? TH.ink : '#FFFFFF' }); d.rect(d.m.l + d.W - 44, y + 17, 30, 6, { fill: eco ? TH.accent : MENTHE, radius: 3 }); d.y += h + 14; }
  });
  d.sec = {}; d.eco = eco;
  const T = (s, o) => d.text(s, Object.assign({ size: 9.6 }, o));
  const open = (id, land) => { const p = P.find(x => x.id === id); if (!p || (only && only !== id)) return false; if (only) { if (land) { d.pages.length = 0; d.addPage({ landscape: true }); } } else d.addPage({ landscape: !!land }); d.sec[id] = d.pages.length - 1; d.h1(p.titre); return true; };
  /* une pièce ne doit pas finir par une page aux trois quarts blanche : on essaie quelques tailles de texte proches et on garde la meilleure */
  const piece = (id, land, corps) => {
    const n0 = d.pages.length, o0 = d.outline.length, p0 = d.p, y0 = d.y, seule = only && n0 === 1; let fait = false, mieux = { z: 1, f: -1 };
    const pose = z => {
      if (fait) { d.pages.length = n0; d.outline.length = o0; d.p = p0; d.y = y0; if (seule) { d.pages.length = 0; d.addPage(); } }
      d.z = z; if (!open(id, land)) return null; corps(); fait = true; const u = d.pages.slice(d.sec[id]).filter(p => !p.bare).length; return u < 2 || d.p.bare ? 1 : (d.y - d.m.t) / (d.bottom - d.m.t);
    };
    for (const z of [1, .97, .94, 1.04, 1.08, .91]) { const f = pose(z); if (f === null) return; if (f > mieux.f + .05) mieux = { z, f }; if (f >= .5) break; }
    if (mieux.z !== d.z) pose(mieux.z); d.z = 1;
  };
  const v = m.s.video || {};

  /* ---------- couverture ---------- */
  if (!only) {
    const w = d.p.w, h = d.p.h; d.p.bare = true;
    const K = eco ? { t: TH.ink, s: TH.muted } : { t: '#FFFFFF', s: MENTHE };
    if (eco) { d.rect(24, 24, w - 48, h - 48, { stroke: TH.accent, lw: 1.6, radius: 6 }); d.line(46, h - 150, w - 46, h - 150, { color: TH.accent, lw: 1.2 }); } else { d.rect(0, 0, w, h, { fill: TH.accent }); d.rect(0, h - 150, w, 150, { fill: NUIT }); }
    d.block('Dossier données personnelles', 46, 62, 330, { size: 38, bold: true, lh: 1.04, color: K.t });
    d.block('Registre, politique de confidentialité, mentions, procédures et plan d’actions', 46, 158, 300, { size: 12, lh: 1.4, color: K.s });
    /* le classeur, avec les vrais tiroirs de l'entreprise */
    const tr = m.tiroirs.slice(0, 7); while (tr.length < 5) tr.push('');
    const cx = 250, cw = 299, cy = 226, dh = Math.min(64, (h - 150 - 34 - cy) / tr.length - 10), ch = tr.length * (dh + 8) + 18;
    d.rect(cx - 6, cy - 14, cw + 12, 14, eco ? { stroke: METAL, radius: 3, lw: 1.2 } : { fill: METAL, radius: 3 }); d.rect(cx, cy, cw, ch, eco ? { stroke: METAL, lw: 1.2 } : { fill: MENTHE }); [cx + 8, cx + cw - 34].forEach(x => d.rect(x, cy + ch, 26, 12, eco ? { stroke: METAL, lw: 1.2 } : { fill: '#0A1957' }));
    tr.forEach((k, i) => { const y = cy + 12 + i * (dh + 8), n = m.T.filter(t => t.tir === k).length; if (!eco) d.rect(cx + 10, y + 3, cw - 20, dh, { fill: METAL, radius: 3 }); d.rect(cx + 10, y, cw - 20, dh - 1, { fill: eco ? '#FFFFFF' : '#F4FBF8', radius: 3, stroke: METAL, lw: .8 }); etiquette(d, cx + 26, y + dh / 2 - 12, 118, 24, k ? m.lab(k) : 'Libre', { stroke: k ? TH.accent : METAL, size: 11, color: k ? TH.ink : TH.muted }); if (k) d.str(`${n} fiche${n > 1 ? 's' : ''}`, cx + 158, y + dh / 2 + 3.5, { size: 9.5, color: TH.muted }); d.rect(cx + cw - 74, y + dh / 2 - 4, 48, 8, { fill: TH.accent, radius: 4 }); });
    cadenas(d, 60, 300, 4.2, eco ? METAL : '#FFE07A', eco ? '#FFFFFF' : NUIT);
    let y = h - 128; const z = d.fit(m.nom, w - 92, 24, true, 13); const nb = Math.min(2, Math.round(d.measure(m.nom, w - 92, { size: z, bold: true, lh: 1.15 }) / (z * 1.15))); const nl = nb > 1 || d.textWidth(m.nom, z, true) > w - 92; d.block(m.nom.length > 110 ? m.nom.slice(0, 108) + '…' : m.nom, 46, y, w - 92, { size: nl ? 14 : z, bold: true, lh: 1.15, color: K.t }); y += nl ? 36 : z * 1.15 + 8;
    d.block([m.me.id === 'autre' ? '' : m.me.nom, m.adr].filter(Boolean).join(' | '), 46, y, w - 92, { size: 10, color: K.s });
    d.str(`Établi le ${fdate(m.date)}${m.resp ? ` par ${m.resp.slice(0, 60).replace(/\.$/, '')}` : ''}. À relire avant le ${plus(m.date, 1)}.`, 46, h - (eco ? 42 : 34), { size: 9.5, color: K.t });

    /* ---------- sommaire et mode d'emploi ---------- */
    d.addPage(); d.sec.sommaire = 1;
    d.text('Ce que contient ce dossier', { size: 20, bold: true, after: 10 });
    d._som = { page: d.p, y: d.y }; d.y += P.length * 20 + 16;
    d.h2('Que faire de chaque pièce ?');
    d.table({ cols: [{ w: .2, bold: true }, { w: .8 }], plain: true, size: 9.2, rows: [
      ['À faire d’abord', `Suivre le plan d’actions (${ref('plan').toLowerCase()}), ligne après ligne. Cochez, datez, passez à la suivante.`],
      ['À publier', `${m.a('site') ? 'Sur votre site' : 'À l’accueil, sur demande'} : la politique de confidentialité (${ref('politique').toLowerCase()}). Sur vos formulaires et vos fiches : les mentions (${ref('mentions').toLowerCase()}).`],
      m.sal > 0 || m.a('video') ? ['À remettre', [m.sal > 0 ? `Aux salariés, contre signature : la note d’information (${ref('equipe').toLowerCase()})` : '', m.a('video') ? `À afficher aux entrées : l’affichette caméras (${ref('affiche').toLowerCase()})` : ''].filter(Boolean).join('. ') + '.'] : null,
      ['À garder sous la main', `La réponse aux demandes (${ref('demandes').toLowerCase()}) et la procédure des 72 heures (${ref('violation').toLowerCase()}). Imprimez cette dernière.`],
      ['À ne pas publier', `Le registre, la liste des prestataires et les mesures de sécurité restent chez vous. Vous les montrez à la CNIL si elle les demande.`]
    ].filter(Boolean) });
    d.callout('Ce dossier est une aide à la rédaction', 'Il a été établi à partir de vos réponses. Relisez-le, corrigez ce qui ne correspond pas à votre réalité, puis datez et signez la dernière pièce. Il ne vaut ni certification, ni avis juridique, ni garantie en cas de contrôle.');
  }

  /* ---------- 1. synthèse ---------- */
  piece('synthese', false, () => {
    grille(d, [[{ l: 'Responsable du traitement', t: m.nom, w: 1.4, bold: true }, { l: 'SIRET', t: m.siret || 'À compléter' }], [{ l: 'Adresse', t: m.adr || 'À compléter', w: 1.4 }, { l: 'Représentant', t: [m.resp, m.fonction].filter(Boolean).join(', ') || 'À compléter' }], [{ l: 'Contact pour les données', t: [m.mail, m.tel].filter(Boolean).join(' | ') || 'À compléter', w: 1.4 }, { l: 'Site internet', t: m.site || 'Aucun' }], [{ l: 'Activité', t: m.me.id === 'autre' ? 'Autre activité' : m.me.nom, w: 1.4 }, { l: 'Effectif', t: m.sal ? `${m.sal} salarié${m.sal > 1 ? 's' : ''}` : 'Aucun salarié' }], [{ l: 'Délégué à la protection des données', t: m.dpo ? [m.dpo.nom || 'Désigné', m.dpo.mail].filter(Boolean).join(' | ') : 'Aucun désigné. Obligatoire dans trois cas seulement : organisme public, suivi régulier de personnes à grande échelle, données sensibles à grande échelle.' }]].map(x => x));
    d.callout(m.regle.titre, m.regle.texte + ' Nous gardons donc le registre : c’est lui qui sert à écrire tout le reste.');
    d.h2('Vos fichiers, tiroir par tiroir');
    d.table({ size: 9, py: 5, cols: [{ w: .17, label: 'Tiroir', bold: true }, { w: .53, label: `Usage des données (${m.T.length} fiche${m.T.length > 1 ? 's' : ''} au registre)` }, { w: .3, label: 'Registre après Omnibus IV' }], rows: m.tiroirs.map(k => { const g = m.T.filter(t => t.tir === k), x = g.filter(t => t.apres !== 'facultatif'); return [m.lab(k), suite(g.map(t => t.nom)), x.length ? { text: (x.length < g.length ? 'Facultatif, sauf à examiner : ' : 'À examiner : ') + x.map(t => low(t.nom)).join(' ; '), fill: BEURRE } : 'Facultatif']; }) });
    src.add('omnibus').add('registre').add('dpo');
    if (m.exam.length) { d.h2('Points à examiner de près'); T('Une analyse d’impact (AIPD) est un examen écrit des risques. Elle est obligatoire quand un fichier peut présenter un risque élevé pour les personnes. Pour ces lignes, posez-vous la question et notez votre réponse.'); d.list(m.exam.map(t => `${t.nom}. ${t.exam}`), { size: 9.4 }); src.add('aipdoui').add('aipdnon'); }
  });

  /* ---------- 2. plan d'actions ---------- */
  piece('plan', false, () => {
    const A = R.actions(m), N = { 1: 'Cette semaine', 2: 'Ce mois-ci', 3: 'Ce trimestre' };
    T(`${A.length} actions, dans l’ordre d’urgence. Écrivez un nom et une date sur chaque ligne : c’est aussi votre preuve que le travail avance.`, { after: 8 });
    [1, 2, 3].forEach(p => { const a = A.filter(x => x.p === p); if (!a.length) return; d.ensure(110); d.h2(N[p]); const X = d.m.l, W = d.W, c1 = X + 24, w1 = W * .5, c2 = c1 + w1 + 12, w2 = W * .24, c3 = c2 + w2 + 12;
      a.forEach((x, i) => { const h1 = d.measure(x.t, w1, { size: 9.2, bold: true, lh: 1.28 }), h2 = d.measure(x.w, w2, { size: 8.4, lh: 1.35 }), h = Math.max(h1 + 12, h2, 31) + 9; if (!d.space(h)) d.addPage(); const y = d.y; if (i % 2 === 0) d.rect(X, y, W, h, { fill: '#F3FAF6' }); d.check(X + 7, y + 6.5, 10.5, { color: TH.accent }); d.block(x.t, c1, y + 5, w1, { size: 9.2, bold: true, lh: 1.28 }); d.str(ref(x.r), c1, y + 5 + h1 + 8.5, { size: 7.8, color: TH.accent, bold: true }); d.block(x.w, c2, y + 7, w2, { size: 8.4, lh: 1.35, color: TH.muted }); const lx = X + W - 8; d.str('Qui', c3, y + 15, { size: 7.4, color: TH.muted }); d.line(c3 + 26, y + 16, lx, y + 16); d.str('Fait le', c3, y + 33, { size: 7.4, color: TH.muted }); d.line(c3 + 26, y + 34, lx, y + 34); d.y += h; d.line(X, d.y, X + W, d.y, { lw: .5 }); });
      d.y += 10; });
    const libre = d.vides(34, 0, 6, 34, 0); if (libre > 1) { d.h2('Vos propres actions'); const X = d.m.l, W = d.W; for (let i = 0; i < libre; i++) { const y = d.y; d.check(X + 7, y + 11, 10.5, { color: TH.accent }); d.line(X + 24, y + 24, X + W * .72, y + 24, { dash: 1.5 }); d.str('Qui', X + W * .75, y + 23, { size: 7.4, color: TH.muted }); d.line(X + W * .75 + 18, y + 24, X + W - 8, y + 24); d.y += 34; } }
  });

  /* ---------- 3. registre ---------- */
  piece('registre', false, () => {
    T(`Responsable du traitement : ${m.nom}${m.adr ? `, ${m.adr}` : ''}. Contact : ${m.contact}.${m.dpo ? ` Délégué : ${[m.dpo.nom, m.dpo.mail].filter(Boolean).join(', ') || 'désigné'}.` : ''} Chaque fiche décrit un usage des données. L’origine de chaque durée est indiquée : texte, CNIL, ou proposition à valider par vous. Le détail des protections est en ${ref('securite').toLowerCase()}.`, { after: 10 });
    const CIBLE = { clients: ['mfa', 'mdp', 'droits', 'sauv'], argent: ['mfa', 'sauv', 'droits', 'maj'], metier: ['papier', 'mdp', 'chiffre', 'verrou'], web: ['maj', 'mfa', 'sauv', 'mdp'], lieux: ['droits', 'depart', 'wifi', 'mdp'], equipe: ['papier', 'droits', 'depart', 'chiffre'], tiers: ['mfa', 'maj', 'sauv'], partout: ['droits', 'sauv', 'verrou'] };
    const secT = t => { const c = CIBLE[t.tir].map(k => m.mes.find(x => x.id === k)).filter(Boolean), f = c.filter(x => m.fait(x.id)); return (f.length ? suite(f.slice(0, 3).map(x => x.reg)) : 'Prévu : ' + low(suite(c.slice(0, 2).map(x => x.reg)))) + '.'; };
    const F = m.T.map(t => {
      const mult = t.durs.length > 1, lig = f => t.durs.map(x => { const y = f(x); return y ? (mult ? cap(court(x)) + ' : ' + low(y) : y) : ''; }).filter(Boolean).join('\n');
      const rows = [[{ l: 'À quoi ça sert', t: suite(t.but) + '.', w: 1.15 }, { l: 'Ce qui vous y autorise', t: t.base + '.', w: 1.15 }, { l: 'Personnes concernées', t: t.pers + '.', w: .8 }], [{ l: 'Données', t: suite(t.data) + '.', w: 1.5 }, { l: 'Qui y a accès', t: suite(t.dest) + '.', w: 1.2 }], [{ l: 'Outils et prestataires', t: t.tools.length ? suite(t.tools.map(o => o.nom ? `${o.nom} (${low(o.o.nom)})` : o.o.nom)) + '.' : 'Aucun outil extérieur déclaré.', w: 1.2 }, { l: 'Hors Union européenne', t: hors(t) + '.', w: .8 }, { l: 'Sécurité', t: secT(t), w: 1.3 }], [{ l: 'Durée d’usage courant', t: lig(x => x.a), w: 1.15 }, { l: 'Archive à accès restreint', t: lig(x => x.b) || 'Aucune : effacement à la fin de l’usage courant.', w: 1.15 }, { l: 'Origine de la durée', t: lig(x => x.perso ? 'Fixée par vous' : x.n === 'loi' ? x.ref : x.n === 'cnil' ? 'CNIL' + (x.ref ? ' ; ' + x.ref.replace(' (archive)', '') : '') : 'À valider par vous'), w: .95 }]];
      const al = []; if (t.sens) al.push({ l: 'Donnée sensible ou à surveiller', t: t.sens, fill: BEURRE }); if (t.vig || t.info) al.push({ l: 'Point de vigilance', t: [t.vig, t.info].filter(Boolean).join(' '), fill: TH.soft }); if (al.length) rows.push(al); if (t.exam) rows.push([{ l: 'À examiner', t: t.exam, fill: BEURRE }]);
      t.durs.forEach(x => x.s.forEach(k => src.add(k))); (t.src || []).forEach(k => src.add(k)); return { t, k: t.tir, rows };
    });
    /* taille du texte et ordre des fiches choisis pour remplir les pages, puis la place restante est répartie entre les lignes */
    const z0 = d.z, plein = d.bottom - d.m.t + 11, debut = d.bottom - d.y + 11; let best; [1, .97, 1.03, .94].forEach((k, n) => { d.z = z0 * k; F.forEach(f => { f.h = 24 + grilleH(d, f.rows) + 11; }); const x = ranger(F.map(f => Object.assign({}, f)), debut, plein); x.c *= 1 + n * .12; if (!best || x.c < best.c) best = Object.assign(x, { z: d.z }); }); d.z = best.z;
    best.P.forEach((fs, ip) => {
      if (ip) d.addPage(); const fin = ip === best.P.length - 1, reste = fin ? 0 : Math.max(0, d.bottom - d.y + 10 - fs.reduce((a, f) => a + f.h, 0)), nl = fs.reduce((a, f) => a + f.rows.length, 0), pad = Math.min(9, reste * .75 / nl), gap = 11 + (fs.length > 1 ? Math.min(20, (reste - pad * nl) / (fs.length - 1)) : 0);
      fs.forEach(({ t, rows }) => { const y = d.y; d.rect(d.m.l, y, d.W, 24, { fill: MENTHE }); d.rect(d.m.l, y, 5, 24, { fill: TH.accent }); etiquette(d, d.m.l + d.W - 92, y + 4, 84, 16, m.lab(t.tir), { nu: 1, size: 8 }); d.str(t.nom, d.m.l + 14, y + 16, { size: d.fit(t.nom, d.W - 120, 11.5, true), bold: true }); d.y += 24; grille(d, rows, { after: gap, pad }); });
    }); d.z = z0;
    if (d.space(228)) { const y = d.y, W = d.W, L = [['À quoi ça sert', 'Ce qui vous y autorise', 'Personnes concernées'], ['Données', 'Qui y a accès'], ['Outils et prestataires', 'Hors Union européenne', 'Sécurité'], ['Durée d’usage courant', 'Archive à accès restreint', 'Origine de la durée']]; d.rect(d.m.l, y, W, 24, { stroke: METAL }); d.str('Nouvelle fiche :', d.m.l + 14, y + 16, { size: 10.5, bold: true, color: TH.muted }); d.str('un nouvel usage dans l’année ? Notez-le ici, puis mettez le dossier à jour.', d.m.l + 104, y + 16, { size: 8.6, color: TH.muted }); d.y += 24; L.forEach(r => { r.forEach((c, i) => { const w = W / r.length, x = d.m.l + i * w; d.rect(x, d.y, w, 46, { stroke: TH.line, lw: .5 }); d.str(c, x + 7, d.y + 10.5, { size: 7.2, bold: true, color: TH.muted }); }); d.y += 46; }); }
  });

  /* ---------- registre du sous-traitant ---------- */
  piece('soustraitant', true, () => {
    T('Quand vous traitez des données pour le compte d’un client professionnel, vous êtes son sous-traitant. Ce registre-là est le vôtre : une ligne par client. La même règle Omnibus IV s’y applique.', { after: 8 });
    d.table({ size: 8.6, grid: 1, minH: 42, cols: [{ w: 1.1, label: 'Client (nom, contact, délégué éventuel)' }, { w: 1.3, label: 'Ce que vous faites pour lui' }, { w: 1, label: 'Données et personnes concernées' }, { w: 1, label: 'Vos propres prestataires' }, { w: .8, label: 'Hors UE et garantie' }, { w: .8, label: 'Contrat signé le' }, { w: .9, label: 'Fin : rendu ou détruit le' }], rows: Array.from({ length: d.vides(42, 4, 8, 92, 2) }, () => ['', '', '', '', '', '', '']) });
    d.callout('Ce que votre contrat doit prévoir', 'Objet et durée de la mission, types de données et de personnes, travail sur instructions écrites, confidentialité, mesures de sécurité, accord du client avant tout autre sous-traitant, aide aux demandes de droits, alerte rapide en cas d’incident, sort des données à la fin, preuves à la disposition du client.'); src.add('guidest').add('soustraitance');
  });

  /* ---------- prestataires ---------- */
  piece('prestataires', false, () => {
    T('Un sous-traitant travaille sur vos instructions : il vous faut un contrat écrit. Un responsable distinct répond lui-même de son fichier : citez-le dans votre politique, sans contrat de sous-traitance à demander.', { after: 8 });
    const L = { ue: 'Union européenne', hors: 'Hors Union européenne', nsp: 'À vérifier' };
    const libre = ['Autre outil', '................', '................', 'À ajouter à la main si un outil manque.', 'le ...............'], tab = { size: 8.6, cols: [{ w: .24, label: 'Outil ou prestataire', bold: true }, { w: .125, label: 'Rôle' }, { w: .125, label: 'Données' }, { w: .375, label: 'À vérifier' }, { w: .135, label: 'Contrat reçu' }], rows: (m.outils.length ? m.outils : [{ o: { nom: 'Aucun outil déclaré', v: 'Complétez ce tableau si vous en utilisez un.', r: 'int' }, nom: '', lieu: 'ue' }]).map(o => [o.nom ? `${o.nom}\n${o.o.nom}` : o.o.nom, R.role[o.o.r], o.o.r === 'int' ? 'Chez vous' : { text: L[o.lieu], fill: o.lieu === 'ue' ? undefined : BEURRE }, o.o.v, o.o.r === 'st' || o.o.r === 'mix' ? (m.org('contrats') ? 'Oui, ............' : 'le ...............') : 'Sans objet']).concat(m.outils.length < 8 ? Array.from({ length: 3 }, () => libre) : []) };
    /* ce qui suit le tableau : transferts, message type, contenu du contrat */
    const TR = m.hors.length || m.nsp.length ? ['Le pays figure-t-il parmi ceux que la Commission européenne juge protecteurs (Royaume-Uni, Suisse, Canada pour les entreprises, Japon, Brésil depuis janvier 2026, entre autres) ?', 'Pour les États-Unis, le prestataire est-il inscrit au Data Privacy Framework ? La liste est publique : dataprivacyframework.gov.', 'À défaut, le contrat contient-il les clauses contractuelles types de la Commission européenne ?'] : null;
    const contrat = m.outils.some(o => ['st', 'mix'].includes(o.o.r)), msg = contrat && !m.org('contrats') ? `Bonjour,\nNous utilisons votre service et vous confions des données de nos ${m.public}. Pouvez-vous nous envoyer, ou nous dire où télécharger :\n1. votre contrat de sous-traitance (RGPD, article 28) ;\n2. la liste de vos propres prestataires qui accèdent à ces données ;\n3. le pays où elles sont stockées et, hors de l’Union européenne, la garantie appliquée ;\n4. ce qu’elles deviennent si nous arrêtons d’utiliser votre service.\nMerci d’avance.\n${m.resp || '[votre nom]'}, ${m.nom}` : '';
    const hl = A => A.reduce((h, x) => h + d.measure(x, d.W - 16, { size: 9.4, lh: 1.4 }) + 2.5, 40), hm = msg ? d.measure(msg, d.W - 28, { size: 9.3, lh: 1.42 }) + 12 : 0, HR = (TR ? hl(TR) + 20 : 0) + (msg ? hm + 40 : 0) + (contrat ? hl(CONTRAT) : 0);
    const H = d.hauteurs(tab), fin = d.y + H.tete + H.rows.reduce((a, x) => a + x, 0) + 12; let saut = false;
    if (fin <= d.bottom && fin + HR > d.bottom) { saut = true; const hx = d.hauteurs(Object.assign({}, tab, { rows: [libre] })).rows[0]; for (let i = Math.min(6, Math.floor((d.bottom - fin) / hx)); i > 0; i--) tab.rows.push(libre); }
    d.tableau(tab); if (saut) d.addPage();
    if (TR) { d.h2('Données hors de l’Union européenne'); T('Un transfert demande une garantie. Vérifiez dans l’ordre :'); d.list(TR, { ordered: true, size: 9.4 }); src.add('dpf').add('adequat'); }
    if (msg) { d.ensure(hm + 40); d.h2('Message à envoyer aux prestataires sans contrat reçu'); const y = d.y; d.rect(d.m.l, y, d.W, hm, { fill: TH.soft, radius: 3 }); d.rect(d.m.l, y, 4, hm, { fill: TH.accent }); d.block(msg, d.m.l + 16, y + 6, d.W - 28, { size: 9.3, lh: 1.42 }); d.y = y + hm + 8; }
    if (contrat) { d.ensure(hl(CONTRAT)); d.h2('Ce que chaque contrat doit dire'); d.list(CONTRAT, { size: 9.4 }); }
    src.add('soustraitance');
  });

  /* ---------- durées ---------- */
  piece('durees', false, () => {
    T('« Usage courant » : l’équipe y a accès. « Archive » : dossier mis à part, ouvert seulement en cas de litige ou de contrôle. À la fin : suppression définitive ou anonymisation.' + (m.durees.some(x => x.n === 'choix') ? ' Les lignes jaunes ne viennent d’aucun texte : choisissez la durée dont vous avez vraiment besoin, et sachez l’expliquer.' : ''), { after: 8 });
    d.tableau({ size: 8.5, py: 4.4, cols: [{ w: .27, label: 'Document ou fichier', bold: true }, { w: .255, label: 'Usage courant' }, { w: .265, label: 'Archive' }, { w: .21, label: 'D’où vient la durée' }], rows: m.durees.map(x => [x.q, x.a, x.b || 'Aucune', x.perso ? { text: 'Fixée par vous', fill: BEURRE } : x.n === 'choix' ? { text: 'À valider par vous', fill: BEURRE } : x.n === 'loi' ? x.ref : 'CNIL' + (x.ref ? ' ; ' + x.ref : '')]) });
    const q = [m.a('prospection') || m.a('clients') ? 'Supprimer les contacts sans échange depuis 3 ans.' : 'Supprimer les demandes et les messages sans suite.', 'Vider la boîte de réception des pièces d’identité, RIB et CV déjà traités.', m.a('rdv') ? 'Purger l’agenda de plus d’un an.' : '', m.a('recrutement') ? 'Supprimer les candidatures de plus de deux ans.' : '', m.sal ? 'Sortir les dossiers des salariés partis depuis plus de cinq ans, sauf litige en cours.' : '', m.a('dossierpatient') ? 'Passer en archive les dossiers sans visite depuis 5 ans ; détruire ceux de plus de 20 ans.' : '', m.a('locatif') ? 'Détruire les dossiers de candidats locataires de plus de 3 mois.' : '', m.a('sejour') ? 'Détruire les fiches de police de plus de 6 mois.' : '', m.a('video') ? 'Vérifier que l’enregistreur efface bien tout seul.' : '', 'Broyer le papier, vider la corbeille de l’ordinateur et celle du stockage en ligne.', 'Couper les comptes et les partages qui ne servent plus.', 'Noter la date et ce qui a été supprimé, sans recopier les noms.'].filter(Boolean);
    const lieux = m.outils.filter(o => TRI.includes(o.id)).map(o => o.nom || o.o.nom).slice(0, 9).concat('Ordinateurs : bureau et téléchargements', 'Téléphones : photos et messages', m.outils.some(o => o.id === 'papier') ? '' : 'Papier : tiroirs et classeurs').filter(Boolean), minT = q.length * 16 + Math.max(5, lieux.length) * 23 + 92;
    d.ensure(Math.min(minT, d.bottom - d.m.t)); const nl = lieux.length; while (lieux.length < Math.min(10, nl + 3, Math.floor((d.bottom - d.y - q.length * 16 - 92) / 30))) lieux.push('Autre endroit : ....................'); d.h2('La journée de tri annuel'); d.list(q, { check: 1, size: 9.6, after: 6 });
    T('Passez ensuite partout où des données peuvent se cacher :', { after: 6 });
    const hl = Math.max(22, Math.min(36, (d.bottom - d.y - 40) / lieux.length - 6)); d.table({ size: 9, grid: 1, minH: hl, cols: [{ w: .36, label: 'Où chercher', bold: true }, { w: .16, label: 'Fait le' }, { w: .16, label: 'Par' }, { w: .32, label: 'Ce qui a été supprimé' }], rows: lieux.map(x => [x, '', '', '']) });
    src.add('durees').add('docs');
  });

  /* ---------- sécurité ---------- */
  piece('securite', false, () => {
    const nf = m.mes.filter(x => m.fait(x.id)).length;
    T(`${nf} mesure${nf > 1 ? 's' : ''} sur ${m.mes.length} en place d’après vos réponses. Mettez ce tableau à jour à chaque progrès : il prouve que vous protégez les données.`, { after: 8 });
    d.table({ size: 8.9, cols: [{ w: .275, label: 'Mesure', bold: true }, { w: .1, label: 'État' }, { w: .505, label: 'Comment faire' }, { w: .12, label: 'Vérifié le' }], rows: m.mes.map(x => [x.nom, m.fait(x.id) ? 'En place' : { text: 'À faire', bold: true, fill: BEURRE }, m.fait(x.id) ? 'À recontrôler une fois par an : ' + low(x.reg) + '.' : x.act, '................']) });
    d.h2('Règles de la maison'); T('À lire avec toute personne qui touche aux données, même en remplacement.');
    d.list(['Je verrouille mon écran quand je m’éloigne et je ne prête pas mon mot de passe.', 'Je ne laisse ni fiche, ni cahier, ni écran visible depuis l’accueil.', m.sante ? 'Je parle d’un patient seulement avec ceux qui le soignent, jamais devant un autre patient.' : 'Je ne donne pas d’information sur une personne à quelqu’un d’autre, même un proche, sans son accord.', 'J’envoie un message groupé en copie cachée (Cci).', 'Avant un virement demandé par courriel ou un nouveau RIB, je rappelle la personne au numéro que je connais déjà.', m.outils.some(o => o.id === 'ia') ? 'Je ne colle aucune donnée de client dans un assistant d’intelligence artificielle grand public.' : '', 'Je signale tout de suite un vol, une perte ou un courriel mal adressé. Personne ne sera puni pour avoir prévenu.'].filter(Boolean), { size: 9.6 });
    src.add('securite').add('mdp');
  });

  /* ---------- politique ---------- */
  const blocs = (B, z = 9.6) => B.forEach((b, i) => { if (b.t === 'h') d.h2(b.s); else if (b.t === 'p') { if ((B[i + 1] || {}).t === 'l') d.ensure(d.measure(b.s, d.W, { size: z, lh: 1.45 }) + 40); T(b.s, { size: z }); } else if (b.t === 'l') { const w = (d.W - 16) / 2; if (b.i.length > 4 && b.i.every(x => d.measure(x, w - 14, { size: z }) <= z * 1.4 * 2 + 1)) { const k = Math.ceil(b.i.length / 2), H = i => Math.max(...[b.i[i], b.i[i + k]].map(x => x ? d.measure(x, w - 14, { size: z, lh: 1.35 }) : 0)) + 2.5; for (let i = 0; i < k; i++) { const h = H(i); d.ensure(h); [b.i[i], b.i[i + k]].forEach((x, c) => { if (!x) return; const X = d.m.l + c * (w + 16); d.circle(X + 3.5, d.y + z * .68, 1.7, { fill: TH.accent }); d.block(x, X + 14, d.y, w - 14, { size: z, lh: 1.35 }); }); d.y += h; } d.y += 5; } else d.list(b.i, { size: z }); } else d.table({ size: 8.8, cols: b.head.map((l, i) => ({ w: b.head.length > 3 ? [.24, .27, .22, .27][i] : .33, label: l, bold: !i })), rows: b.rows }); });
  piece('politique', false, () => {
    T(m.a('site') ? `Texte à publier sur une page de votre site${m.lienPol ? `, par exemple ${m.lienPol}` : ''}. Il est aussi fourni en page web et en texte à copier.` : 'Texte à tenir à disposition à l’accueil, ou à envoyer à toute personne qui le demande.', { size: 9, color: TH.muted, after: 8 });
    blocs(R.politique(m)); src.add('informer');
    if (m.a('site')) src.add('cookies').add('audience');
  });

  /* ---------- mentions ---------- */
  piece('mentions', false, () => {
    T('Chaque texte est court exprès : il dit l’essentiel au bon endroit et renvoie vers la politique complète. Recopiez-le tel quel ou adaptez les mots entre crochets.', { after: 8 });
    R.mentions(m).forEach(x => { const h = 34 + d.measure(x.texte, d.W - 28, { size: 9.4, lh: 1.42 }) + 14; d.ensure(h + 4); d.str(x.titre, d.m.l, d.y + 11, { size: 11, bold: true }); d.str(x.ou, d.m.l, d.y + 24, { size: 8.4, color: TH.muted }); const y = d.y + 31, hh = h - 34; d.rect(d.m.l, y, d.W, hh, { fill: TH.soft, radius: 3 }); d.rect(d.m.l, y, 4, hh, { fill: TH.accent }); d.block(x.texte, d.m.l + 16, y + 6, d.W - 28, { size: 9.4, lh: 1.42 }); d.y = y + hh + 14; });
    const own = R.mention(m, { but: '[usage : inscription, garantie, jeu…]', base: '[contrat, accord de la personne, obligation légale ou intérêt légitime]', dest: '[qui, dans l’équipe ou au-dehors]', dur: '[durée]' }), ho = d.measure(own, d.W - 28, { size: 9.4, lh: 1.42 }) + 14, verif = ['Chaque champ demandé sert vraiment. Sinon, retirez-le.', 'Les champs obligatoires portent un astérisque, les autres restent libres.', 'Les cases d’accord sont vides au départ, une par usage.', m.lienPol ? 'Le lien vers la politique fonctionne et s’ouvre sur téléphone.' : 'La politique imprimée est à portée de main à l’accueil.', 'La durée écrite ici est la même que dans la politique et le registre.'];
    if (d.space(ho + 40)) { d.str('Un autre formulaire ? Complétez ce modèle', d.m.l, d.y + 11, { size: 11, bold: true }); d.str('Remplacez les crochets par vos mots', d.m.l, d.y + 24, { size: 8.4, color: TH.muted }); const y = d.y + 31; d.rect(d.m.l, y, d.W, ho, { stroke: METAL, lw: 1.1, radius: 3 }); d.block(own, d.m.l + 16, y + 6, d.W - 28, { size: 9.4, lh: 1.42 }); d.y = y + ho + 14; }
    if (d.space(125)) { d.h2('Avant de mettre en ligne ou d’imprimer'); d.list(verif, { check: 1, size: 9.6 }); }
    src.add('informer'); if (m.a('prospection')) src.add('prospection').add('tel');
  });

  /* ---------- salariés ---------- */
  piece('equipe', false, () => {
    const E = m.T.filter(t => t.pub === 'equipe');
    T(`${m.nom} utilise des informations sur vous pour gérer votre contrat de travail. Cette note dit lesquelles, pourquoi, qui y accède et combien de temps elles sont gardées.`, { after: 8 });
    d.table({ size: 8.6, cols: [{ w: .24, label: 'Usage', bold: true }, { w: .28, label: 'Ce qui l’autorise' }, { w: .24, label: 'Qui y accède' }, { w: .24, label: 'Durée' }], rows: E.map(t => [t.nom, cap(sansArt(t.base)), suite(t.dest).replace(/\s;/g, ','), t.durs.map(x => x.a + (x.b ? ` ; archive ${low(x.b)}` : '')).slice(0, 2).join('. ')]) });
    const n = []; if (m.a('video')) n.push(`Caméras : elles protègent les personnes et les biens${v.zones ? ` (${v.zones.trim()})` : ''}. Elles ne servent pas à surveiller votre travail. Images gardées ${v.jours ? v.jours + ' jours' : 'un mois au plus'}.`);
    if (m.a('geoloc')) n.push('Véhicules géolocalisés : pour organiser les tournées et prouver une intervention. Vous pouvez couper le suivi hors de votre temps de travail, pauses comprises.');
    if (m.a('badges')) n.push('Badges : les passages sont effacés après 3 mois.'); if (m.a('appels')) n.push('Appels enregistrés : pour la formation, jamais en continu. Vous êtes prévenu et pouvez écouter vos enregistrements.'); if (m.a('photos')) n.push('Photos : aucune image de vous n’est publiée sans votre accord écrit. Vous pouvez refuser sans conséquence.');
    if (n.length) { d.h2('Cas particuliers'); d.list(n, { size: 9.6 }); }
    d.h2('Vos droits'); T(`Vous pouvez demander à voir votre dossier, à faire corriger une erreur, à faire effacer ce qui n’a plus lieu d’être ou vous opposer à un usage fondé sur l’intérêt légitime. Écrivez ${m.ecrire.replace('par courriel ', '')}. Réponse sous un mois. En cas de désaccord : cnil.fr/fr/plaintes, 3 place de Fontenoy, 75007 Paris.`);
    d.h2('Remise de la note'); const nr = Math.max(Math.min(14, Math.max(3, m.sal)), d.vides(25, 1, m.sal + 6)); d.table({ size: 9, grid: 1, minH: 25, cols: [{ w: .45, label: 'Nom et prénom' }, { w: .2, label: 'Date' }, { w: .35, label: 'Signature' }], rows: Array.from({ length: nr }, () => ['', '', '']) }); src.add('rh');
  });

  /* ---------- caméras ---------- */
  piece('affiche', false, () => {
    const j = +v.jours || 0;
    d.kv([['Nombre de caméras', v.nb ? String(v.nb) : 'À compléter'], ['Zones filmées', (v.zones || '').trim() || 'À compléter'], ['Lieu ouvert au public', v.public === false ? 'Non' : 'Oui'], ['Durée d’enregistrement', j ? j + ' jours' : 'À fixer, un mois au plus'], ['Autorisation préfectorale', v.public === false ? 'Non nécessaire pour un lieu fermé au public' : v.autor === 'oui' ? `Obtenue${v.ref ? `, référence ${v.ref}` : ', référence à noter'}` : v.autor === 'encours' ? 'Demande en cours' : 'À demander avant de filmer']]);
    d.h2('Les règles à respecter'); d.list([v.public === false ? 'Lieu fermé au public : pas d’autorisation à demander. L’affichette et l’information des salariés restent dues.' : 'Lieu ouvert au public : autorisation du préfet avant la mise en service (préfet de police à Paris). Les commerçants préviennent aussi le maire.', 'Filmer les entrées, la caisse, les rayons, la réserve. Jamais les toilettes, les cabines d’essayage, la salle de pause, la voie publique au-delà des abords immédiats.', 'Ne pas filmer un salarié en continu à son poste, sauf circonstance particulière (manipulation d’argent, par exemple, en filmant la caisse plutôt que la personne).', 'Limiter les images à une ou deux personnes désignées. Pas de visionnage libre sur les téléphones.', 'Garder les images un mois au plus. En cas d’incident, extraire la séquence utile et la remettre aux forces de l’ordre.', 'Consulter le comité social et économique avant l’installation, s’il existe.', 'Les caméras sont-elles nombreuses, ou le lieu très fréquenté ? Examinez si une analyse d’impact s’impose.'], { size: 9.5 });
    d.h2('Personnes autorisées à voir les images'); d.table({ size: 9, grid: 1, minH: 26, cols: [{ w: .4, label: 'Nom' }, { w: .35, label: 'Fonction' }, { w: .25, label: 'Autorisée le' }], rows: Array.from({ length: 3 }, () => ['', '', '']) });
    d.ensure(150); d.h2('Images extraites ou remises'); T('Une ligne à chaque fois qu’une séquence sort de l’enregistreur.', { after: 6 }); d.table({ size: 9, grid: 1, minH: 26, cols: [{ w: .17, label: 'Date' }, { w: .38, label: 'Motif et séquence' }, { w: .27, label: 'Remise à' }, { w: .18, label: 'Effacée le' }], rows: Array.from({ length: d.vides(26, 2, 8) }, () => ['', '', '', '']) });
    src.add('video').add('videotravail').add('videosp');
    affiche(d, m);
  });

  /* ---------- demandes ---------- */
  piece('demandes', false, () => {
    T('Un client, un salarié ou un candidat vous écrit au sujet de ses données. Il n’a pas à dire « RGPD » ni à se justifier.', { after: 6 });
    d.list(['Noter la date de réception dans le registre des demandes : le délai part de là.', 'Vérifier l’identité par un moyen simple : numéro de client, adresse connue, rappel téléphonique. Pièce d’identité seulement en cas de doute réel, puis destruction.', 'Chercher partout : logiciel, messagerie, téléphone, papier, prestataires.', 'Masquer ce qui concerne d’autres personnes.', 'Répondre par écrit, gratuitement, et garder une copie de la réponse.'], { ordered: true, size: 9.6 });
    d.table({ size: 8.9, cols: [{ w: .3, label: 'Situation', bold: true }, { w: .7, label: 'Délai' }], rows: [['Cas général', '1 mois à compter de la réception'], ['Demande complexe ou nombreuse', '2 mois de plus, si vous prévenez la personne pendant le premier mois en expliquant pourquoi'], ...(m.sante ? [['Dossier de santé', '8 jours, et pas avant 48 heures ; 2 mois si les informations ont plus de cinq ans']] : []), ['Vous ne répondez pas', 'La personne peut saisir la CNIL']] });
    d.table({ size: 8.7, cols: [{ w: .24, label: 'On vous demande de', bold: true }, { w: .38, label: 'Vous faites' }, { w: .38, label: 'Vous pouvez refuser si' }], rows: [['Voir ses données', 'Envoyer une copie claire, avec l’usage, la durée et les destinataires', 'La demande est manifestement excessive ou répétée sans raison'], ['Corriger', 'Corriger partout, prestataires compris', 'La donnée est exacte et vous pouvez le montrer'], ['Effacer', 'Supprimer ce qui n’a plus de raison d’être gardé', 'La loi vous oblige à garder la pièce (facture, paie, dossier de soins) ou un litige est en cours'], ['Arrêter la publicité', 'Cesser tout envoi, inscrire l’adresse sur la liste d’opposition', 'Jamais'], ['Ne plus utiliser ses données', 'Arrêter l’usage fondé sur votre intérêt légitime', 'Vous démontrez un motif impérieux, ou la donnée sert à défendre un droit en justice'], ['Geler ses données', 'Les garder sans les utiliser pendant que vous examinez une contestation, puis confirmer le gel', 'La personne ne conteste rien et ne prépare aucune action'], ['Récupérer ses données', 'Fournir un fichier réutilisable (tableur) de ce que la personne a donné', 'Le fichier repose sur une obligation légale ou un intérêt légitime']] });
    d.addPage(); d.h2('Six réponses prêtes à adapter');
    const let_ = (t, x) => { const h = 20 + d.measure(x, d.W - 28, { size: 9.3, lh: 1.42 }) + 12; d.ensure(h + 8); d.str(t, d.m.l, d.y + 10, { size: 10.2, bold: true }); const y = d.y + 16; d.rect(d.m.l, y, d.W, h - 20, { fill: TH.soft, radius: 3 }); d.rect(d.m.l, y, 4, h - 20, { fill: TH.accent }); d.block(x, d.m.l + 16, y + 6, d.W - 28, { size: 9.3, lh: 1.42 }); d.y = y + h - 20 + 12; }, sig = `${m.resp || '[votre nom]'}, ${m.nom}`;
    let_('Accusé de réception', `Bonjour,\nNous avons reçu votre demande le [date]. Nous vous répondrons au plus tard le [date + 1 mois]. [Si besoin : pour être certains de vous envoyer vos informations et pas celles d’un autre, pouvez-vous nous indiquer votre numéro de client ou l’adresse de votre dernière facture ?]\n${sig}`);
    let_('Réponse à une demande d’accès', `Bonjour,\nVoici les informations que nous avons sur vous : [liste ou copie jointe]. Nous les utilisons pour [usage]. Elles sont gardées [durée] et lues par [destinataires]. Elles viennent de [vous / votre employeur / autre]. Vous pouvez les faire corriger ou effacer, en limiter l’usage ou vous y opposer, en nous écrivant ${m.ecrire}. Si cette réponse ne vous convient pas, vous pouvez saisir la CNIL (cnil.fr/fr/plaintes).\n${sig}`);
    let_('Effacement accepté, avec une exception légale', `Bonjour,\nVos données ont été supprimées de notre fichier le [date]. Nous gardons seulement [vos factures], parce que la loi nous impose de les conserver [10 ans]. Elles sont archivées et ne servent à rien d’autre.\n${sig}`);
    let_('Demande complexe : deux mois de plus', `Bonjour,\nVotre demande du [date] réclame des recherches plus longues, parce que [raison : nombre de documents, demandes multiples]. Le RGPD nous permet de prolonger le délai de deux mois. Nous vous répondrons au plus tard le [date de réception + 3 mois].\n${sig}`);
    let_('Fin de la publicité', `Bonjour,\nC’est noté : vous ne recevrez plus d’offre de notre part. Nous gardons seulement votre [adresse ou numéro] sur une liste d’opposition, pour être sûrs de ne plus vous écrire. Un message déjà programmé peut encore partir dans les prochains jours.\n${sig}`);
    let_('Refus motivé', `Bonjour,\nNous ne pouvons pas répondre favorablement à votre demande du [date], pour cette raison : [raison précise]. Vous pouvez contester ce refus auprès de la CNIL (cnil.fr/fr/plaintes) ou devant un juge.\n${sig}`);
    src.add('acces').add('droits').add('plainte');
  });

  /* ---------- violation ---------- */
  piece('violation', false, () => {
    T(`Une violation, c’est une donnée perdue, volée, modifiée ou vue par la mauvaise personne. Chez vous, par exemple : ${m.incident}.`, { after: 8 });
    const etape = (t, a) => { d.ensure(60); const y0 = d.y; etiquette(d, d.m.l, d.y, 104, 22, t, { stroke: TH.accent, fill: '#FFE58A' }); const l = d.m.l; d.m.l += 118; const y = d.y; d.list(a, { size: 9.5, after: 0 }); d.m.l = l; d.y = Math.max(d.y, y0 + 28) + 8; d.line(d.m.l, d.y - 4, d.m.l + d.W, d.y - 4, { lw: .5 }); };
    etape('Tout de suite', ['Noter l’heure : le délai de 72 heures part du moment où vous êtes raisonnablement certain qu’un incident a touché des données.', 'Arrêter la fuite : débrancher l’appareil du réseau sans l’éteindre, changer les mots de passe depuis un autre appareil, rappeler le courriel, bloquer le téléphone volé.', 'Prévenir la personne qui dirige et le prestataire concerné.']);
    etape('Le jour même', ['Lister : quelles données, combien de personnes, qui a pu les voir, étaient-elles chiffrées ?', 'Garder les preuves : captures d’écran, courriels, journaux. Ne rien effacer.', 'En cas de piratage : diagnostic et conseils sur 17cyber.gouv.fr, à toute heure.', 'Remplir une ligne du registre des violations, même si l’incident paraît mineur.']);
    etape('Avant 72 heures', ['Décider s’il faut prévenir la CNIL et les personnes, avec le tableau ci-dessous.', 'Notifier en ligne sur cnil.fr. Un dossier incomplet peut être complété ensuite.', 'Assurance cyber : porter plainte dans les 72 heures suivant la découverte, sinon pas d’indemnisation.']);
    etape('Ensuite', ['Corriger la cause et noter ce qui a changé.', 'Compléter la notification si besoin, et répondre aux personnes inquiètes.']);
    d.y += 4; d.h2('Faut-il prévenir ?');
    d.table({ size: 9, cols: [{ w: .4, label: 'Risque pour les personnes', bold: true }, { w: .2, label: 'Votre registre' }, { w: .2, label: 'La CNIL' }, { w: .2, label: 'Les personnes' }], rows: [['Aucun risque. Exemple : ordinateur volé, disque chiffré, sauvegarde disponible.', 'Oui', 'Non', 'Non'], ['Un risque. Exemple : liste de noms et de courriels envoyée au mauvais destinataire.', 'Oui', { text: 'Oui, 72 heures', bold: true }, 'Non, sauf choix de votre part'], ['Un risque élevé. Exemple : ' + (m.sante ? 'dossiers de soins, ' : '') + 'pièces d’identité, RIB, mots de passe ou codes d’accès.', 'Oui', { text: 'Oui, 72 heures', bold: true }, { text: 'Oui, au plus vite', bold: true, fill: BEURRE }]] });
    d.h2('Message aux personnes touchées'); d.callout('', `Bonjour,\nLe [date], [ce qui s’est passé en une phrase simple]. Les informations concernées sont : [liste]. Nous avons [mesures prises]. Ce que cela peut entraîner : [courriels frauduleux, tentative d’usurpation]. Nous vous conseillons de [changer votre mot de passe, surveiller votre compte, vous méfier des messages qui citent notre nom]. Votre contact : ${[m.resp, m.mail || m.tel].filter(Boolean).join(', ') || '[nom et téléphone]'}.\n${m.nom}`);
    src.add('violation').add('notifier').add('cyber17').add('plainte72');
  });

  /* ---------- registres vierges ---------- */
  piece('vierges', true, () => {
    d.h2('Registre des violations de données'); T('À remplir pour chaque incident, même sans notification à la CNIL. Ce registre reste obligatoire quelle que soit votre taille.', { after: 6 });
    d.table({ size: 8.3, grid: 1, minH: 52, cols: [{ w: .8, label: 'Découvert le, à' }, { w: 1.5, label: 'Ce qui s’est passé' }, { w: 1, label: 'Personnes touchées (qui, combien)' }, { w: 1, label: 'Données touchées' }, { w: 1.1, label: 'Conséquences probables' }, { w: 1.2, label: 'Mesures prises' }, { w: 1, label: 'CNIL prévenue le, ou pourquoi non' }, { w: 1, label: 'Personnes prévenues le, ou pourquoi non' }], rows: Array.from({ length: 6 }, () => Array(8).fill('')) });
    d.addPage({ landscape: true }); d.h2('Registre des demandes'); T('Une ligne par demande. L’échéance est la date de réception plus un mois.', { after: 6 });
    d.table({ size: 8.3, grid: 1, minH: 35, cols: [{ w: .8, label: 'Reçue le' }, { w: 1.3, label: 'Demandeur' }, { w: 1.4, label: 'Demande (accès, correction, effacement, opposition…)' }, { w: .8, label: 'Échéance' }, { w: .8, label: 'Répondu le' }, { w: 1.8, label: 'Réponse donnée, pièces gardées et pourquoi' }], rows: Array.from({ length: 9 }, () => Array(6).fill('')) });
  });

  /* ---------- validation ---------- */
  piece('sources', false, () => {
    T(`J’ai relu ce dossier. Il décrit ce que fait réellement ${m.nom}. Je le tiens à jour et je le montre à la CNIL si elle le demande.`, { after: 10 });
    d.signatures([{ title: 'Le responsable', sub: [m.resp, m.fonction].filter(Boolean).join(', ').slice(0, 90) || 'Nom, date et signature' }, { title: 'La personne chargée des données', sub: m.dpo ? (m.dpo.nom || 'Délégué à la protection des données') : 'Si ce n’est pas la même. Nom, date, signature' }], 76);
    ['obligations', 'arnaques'].forEach(k => src.add(k)); const SR = [...src].map(k => R.src[k]).filter(Boolean), cw = (d.W - 18) / 2, SL = z => { const L = []; for (let i = 0; i < SR.length; i += 2) { const duo = SR.slice(i, i + 2); L.push([duo, Math.max(...duo.map(x => d.measure(`${x.o} : ${x.t}`, cw - 10, { size: z, lh: 1.28 }))) + z * .55]); } return L; }, HS = z => SL(z).reduce((a, x) => a + x[1], 0) + 52;
    d.h2('Quand demander l’aide d’un professionnel'); d.list(['Vous traitez des données de santé, d’enfants ou de justice pour un grand nombre de personnes.', 'Vous utilisez la biométrie (empreinte, visage), ou vous notez et classez des personnes automatiquement.', m.exam.length ? 'Une analyse d’impact vous paraît nécessaire et vous ne savez pas la mener.' : 'Vous lancez un projet qui suit des personnes dans le temps.', 'Vous avez reçu un courrier de la CNIL ou d’un avocat.'], { size: 9.5 });
    /* tout sur une page si cela tient lisiblement ; sinon les sources ont la leur, en plus grand */
    const zs = [8.8, 8.2, 7.8].find(z => d.space(150 + HS(z))), versions = n => { d.h2('Suivi des versions'); d.table({ size: 9, grid: 1, minH: 24, cols: [{ w: .2, label: 'Date' }, { w: .55, label: 'Ce qui change' }, { w: .25, label: 'Par' }], rows: Array.from({ length: n }, (_, i) => i ? ['', '', ''] : [fdate(m.date), 'Première version', m.resp.slice(0, 60)]) }); };
    versions(d.vides(24, 4, zs ? 6 : 13, (zs ? HS(zs) : 0) + 30)); if (!zs) d.addPage(); const z = zs || 9.4;
    d.h2('Sources utilisées'); T(`Vérifiées le ${fdate(R.maj)}. Une règle peut changer après cette date : les liens mènent aux pages à jour.`, { size: 8.8, color: TH.muted });
    SL(z).forEach(([duo, hh]) => { d.ensure(hh); duo.forEach((x, k) => { const X = d.m.l + k * (cw + 18); d.circle(X + 2.5, d.y + z * .66, 1.4, { fill: TH.accent }); d.block(`${x.o} : ${x.t}`, X + 10, d.y, cw - 10, { size: z, lh: 1.28, color: TH.accent }); d.link(X + 10, d.y, cw - 10, hh - 3, x.u); }); d.y += hh; });
  });

  /* sommaire, une fois les pages connues */
  if (!only) { const keep = d.p; d.p = d._som.page; let y = d._som.y; P.forEach(p => { const n = String(d.sec[p.id] + 1), t = p.titre, x2 = d.p.w - 46; d.rect(46, y, 46, 15, { stroke: TH.accent, lw: .8, radius: 2, fill: '#FFFFFF' }); d.str('Pièce ' + p.n, 69, y + 10.6, { size: 7.8, bold: true, align: 'center', color: TH.accent }); d.str(t, 102, y + 11, { size: 10.5 }); d.str(n, x2, y + 11, { size: 10.5, bold: true, align: 'right' }); d.line(108 + d.textWidth(t, 10.5), y + 10, x2 - 10 - d.textWidth(n, 10.5, true), y + 10, { dash: 1.5, lw: .6 }); y += 20; }); d.p = keep; }
  return d;
};
const TRI = ['papier', 'tableur', 'mail', 'messagerie', 'cloud', 'caisse', 'factu', 'crm', 'fidelite', 'agenda', 'resa', 'emailing', 'sms', 'boutique', 'planning', 'recrut', 'metier', 'santelog', 'santeagenda'];
const CONTRAT = ['L’objet, la durée et les données concernées.', 'Le prestataire agit seulement sur vos instructions écrites et ses équipes sont tenues au secret.', 'Il protège les données et vous prévient vite en cas d’incident.', 'Il demande votre accord avant de confier le travail à un autre, même par une liste mise à jour.', 'Il vous aide à répondre aux demandes, puis efface ou rend les données à la fin.', 'Il tient à votre disposition la preuve de tout cela.'];
const court = x => ({ message: 'message', devis: 'devis sans suite', client: 'fiche client', contrat: 'contrat', reclam: 'réclamation', facture: 'facture', fiscal: 'pièce fiscale', banque: 'relevé bancaire', cb: 'carte bancaire', news: 'abonné', prospect: 'prospect', opposition: 'liste d’opposition', impaye: 'impayé', contratweb: 'contrat en ligne', comptenet: 'compte en ligne', choixcookies: 'choix cookies', audience: 'audience', dossierrh: 'dossier', rup: 'registre du personnel', prudhommes: 'litige', bulletin: 'bulletin', cotis: 'cotisations', demande: 'demande', incident: 'violation', fse: 'feuille de soins', tatoo: 'accord parental', suivi: 'fiche', chantier: 'chantier', pieceid: 'pièce d’identité', mandat: 'mandat', candloc: 'candidat', locataire: 'locataire', fichepolice: 'fiche de police', badge: 'passages', don: 'reçu', enfant: 'dossier', photo: 'photo', rdv: 'rendez-vous' }[x.id] || low(x.q.split(/[,(:]/)[0]));

const CLAIR = { client: 'le temps de la relation, puis 3 ans', contrat: '5 ans après sa fin', reclam: '5 ans', facture: '10 ans', fiscal: '6 ans', banque: '5 ans', cb: '13 mois après le débit, 15 mois en débit différé', news: 'jusqu’à votre désinscription, ou 3 ans après notre dernier échange', prospect: '3 ans après notre dernier échange', opposition: '3 ans au moins', impaye: '5 ans au plus ; effacé sous 48 heures une fois la dette réglée', contratweb: '10 ans à partir de 120 €, 5 ans en dessous', comptenet: 'supprimé après 2 ans sans connexion', choixcookies: '6 mois', audience: 'traceur 13 mois, statistiques 25 mois', fse: '3 mois', patient: '20 ans après votre dernière venue, dont 15 en archive', chantier: '10 ans après la réception des travaux', pieceid: 'le temps de la vérification', mandat: '10 ans', candloc: '3 mois si votre dossier n’est pas retenu', locataire: 'pendant le bail, puis en archive 3 à 5 ans', lcb: '5 ans après la fin de la relation', don: '6 ans', enfant: '3 ans au plus après le départ', avocat: '5 ans après la fin de la mission', stagiaire: '5 ans après la formation', animal: '5 ans après la dernière consultation', incident: '5 ans', demande: '5 ans', photo: 'la durée écrite dans votre autorisation', fidelite: 'le temps de l’adhésion, puis 3 ans après votre dernier passage', adherent: 'le temps de l’adhésion, puis 3 ans', wifi: '1 an pour les données techniques de connexion', livrepolice: '5 ans après la clôture du registre, 10 ans s’il est électronique' };
const NOMD = { choixcookies: 'votre choix', audience: 'mesure', client: 'fiche client', contrat: 'contrat', demande: 'demande et réponse', incident: 'incident', opposition: 'liste d’opposition' };
const clair = (x, mult) => { const v = x.perso ? low(x.a) : CLAIR[x.id] || low(x.a) + (x.b ? `, puis en archive ${low(x.b)}` : ''); return mult ? `${cap(NOMD[x.id] || court(x))} : ${v}` : cap(v); };

/* affichette pleine page */
function affiche(d, m) {
  const v = m.s.video || {}; d.addPage(); const p = d.p, w = p.w, h = p.h; p.bare = true; d.sec.affichette = d.pages.length - 1;
  const eco = !!d.eco; if (eco) d.rect(26, 26, w - 52, h - 52, { stroke: TH.ink, lw: 2.4, radius: 8 }); else { d.rect(0, 0, w, h, { fill: TH.accent }); d.rect(28, 28, w - 56, h - 56, { fill: '#FFFFFF', radius: 8 }); }
  /* caméra, en aplats ou au trait */
  const x = w / 2, y = 104, k = 1.35, M = (a, b) => [x + a * k, y + b * k], poly = (pts, f) => d.path(pts.map((q, i) => [i ? 'L' : 'M', ...M(...q)]).concat([['Z']]), eco ? { fill: f === NUIT ? TH.ink : '#FFFFFF', stroke: TH.ink, lw: 2.4 } : { fill: f });
  d.rect(...M(-118, 0), 14 * k, 92 * k, eco ? { stroke: TH.ink, lw: 2.4, radius: 3 } : { fill: NUIT, radius: 3 }); d.path([['M', ...M(-104, 52)], ['L', ...M(-62, 52)], ['L', ...M(-40, 30)]], { stroke: eco ? TH.ink : NUIT, lw: (eco ? 4 : 9) * k }); poly([[-78, -8], [84, 22], [74, 78], [-88, 48]], TH.accent); poly([[-92, -22], [104, 14], [101, 28], [-95, -8]], eco ? '#FFFFFF' : NUIT); poly([[84, 22], [112, 27], [102, 83], [74, 78]], '#FFE07A'); d.circle(...M(93, 53), 10 * k, { fill: eco ? TH.ink : NUIT }); d.circle(...M(-60, 24), 4 * k, eco ? { stroke: TH.ink, lw: 2 } : { fill: '#FFE07A' });
  const pub = v.public !== false, L = 64, W = w - 128; let yy = 256;
  const put = (s, o) => { yy += d.block(s, L, yy, W, Object.assign({ align: 'center', lh: 1.18, color: TH.ink }, o)); };
  put(pub ? 'Lieu sous vidéoprotection' : 'Lieu sous vidéosurveillance', { size: 33, bold: true, color: eco ? TH.ink : TH.accent }); yy += 10;
  put('Les caméras protègent les personnes et les biens. Les images peuvent servir en cas de vol, de dégradation ou d’agression.', { size: 14, lh: 1.35 }); yy += 20;
  const B = [['Durée', `Images gardées ${v.jours && v.jours <= 31 ? v.jours + ' jours' : '...... jours'}, puis effacées. Plus longtemps seulement en cas de procédure.`], ['Responsable', `${(m.nom + (m.resp ? ', ' + m.resp : '')).replace(/\.$/, '')}. Téléphone : ${m.tel || '................................'}`], ['Vos droits', `Vous pouvez demander à voir les images où vous apparaissez, les faire effacer ou vous opposer, ${m.ecrire}.`], ['Réclamation', 'CNIL, 3 place de Fontenoy, 75007 Paris. cnil.fr/fr/plaintes'], ['En savoir plus', m.lienPol ? m.lienPol : 'Notice complète disponible à l’accueil.']];
  /* la plus grande taille qui tient, puis la place restante est répartie entre les cadres */
  const fond = h - 28 - (pub ? 50 : 26), haut = z => B.map(b => d.measure(b[1], W - 166, { size: z, lh: 1.38 }) + z * 1.5), z = [15, 14.2, 13.4, 12.5, 11.5, 10.5].find(z => haut(z).reduce((a, x) => a + x + 7, 0) <= fond - yy) || 9.5, hb = haut(z), sup = Math.max(0, Math.min(12, (fond - yy - hb.reduce((a, x) => a + x + 7, 0)) / B.length));
  B.forEach(([t, s], i) => { const bh = hb[i] + sup * .6, y0 = yy + (bh - d.measure(s, W - 166, { size: z, lh: 1.38 })) / 2; d.rect(L, yy, W, bh, eco ? { stroke: TH.ink, lw: .9, radius: 3 } : { fill: TH.soft, radius: 3 }); d.block(t, L + 14, y0, 138, { size: z, lh: 1.38, bold: true, color: eco ? TH.ink : TH.accent }); d.block(s, L + 152, y0, W - 166, { size: z, lh: 1.38 }); yy += bh + 7 + sup * .4; });
  if (pub) { yy += 5; put('Code de la sécurité intérieure, articles L251-1 et suivants. Règlement général sur la protection des données.', { size: 8.5, color: TH.muted }); }
}

R.affichette = (s0, mark, opt = {}) => { const m = s0.T ? s0 : R.modele(s0), d = new (moteur())({ title: `Affichette caméras, ${m.nom}`, author: m.nom, watermark: mark, theme: TH }); d.sec = {}; d.eco = !!opt.eco; affiche(d, m); d.pages.shift(); return d; };

/* ---------- exemple fictif complet ---------- */
R.exemple = () => ({
  metier: 'coiffure', ent: { nom: 'Salon Mirabelle (exemple fictif)', siret: '000 000 000 00000', adresse: '12 rue des Tilleuls', cp: '54000', ville: 'Nancy' }, resp: 'Camille Exemple', fonction: 'Gérante', mail: 'donnees@salon-mirabelle.exemple', tel: '03 00 00 00 00', site: 'salon-mirabelle.exemple', sal: 3, dpo: false,
  trait: ['contacts', 'clients', 'compta', 'cb', 'fournisseurs', 'site', 'rdv', 'suivi', 'fidelite', 'reseaux', 'photos', 'prospection', 'video', 'recrutement', 'audience'],
  outils: ['mail', 'papier', 'factu', 'comptable', 'tpe', 'hebergeur', 'caisse', 'agenda', 'sms', 'emailing', 'social', 'avis', 'stats', 'paie', 'videost', 'messagerie'],
  det: { mail: { lieu: 'ue' }, factu: { lieu: 'ue' }, comptable: { nom: 'Cabinet Exemple', lieu: 'ue' }, hebergeur: { lieu: 'ue' }, agenda: { lieu: 'ue' }, sms: { lieu: 'nsp' }, emailing: { lieu: 'ue' }, stats: { lieu: 'hors' }, paie: { nom: 'Cabinet Exemple', lieu: 'ue' }, caisse: { lieu: 'ue' }, tpe: { lieu: 'ue' }, social: { lieu: 'hors' }, avis: { lieu: 'hors' }, videost: { lieu: 'ue' }, messagerie: { lieu: 'hors' } },
  video: { nb: 2, zones: 'entrée et caisse', public: true, jours: 15, autor: 'encours', affiche: false }, canaux: ['sms', 'mail'], cible: 'part', cookies: 'stats', mesures: ['verrou', 'maj', 'papier', 'sauv'], orga: ['tri'], durees: {}, date: '2026-12-24'
});
R.fdate = fdate; R.liste = liste; R.low = low; R.cap = cap;
})(typeof window !== 'undefined' ? window : globalThis);
