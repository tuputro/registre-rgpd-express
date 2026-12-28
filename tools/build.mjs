// node tools/build.mjs : assemble toutes les pages .html, les pages d'exemple (assets/pages) et le favicon.
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
import { marque, marqueClaire, favicon, scene } from './illus.mjs'; import { guides as G } from './guides.mjs'; import { pages as P, VUES, final } from './pages.mjs';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), req = createRequire(root + '/js/x.js'); process.chdir(root);
globalThis.Doc = req(root + '/kit/pdf.js'); globalThis.RGPD = req(root + '/js/data.js'); req(root + '/js/doc.js'); const R = globalThis.RGPD, regle = R.regle(), guides = G(R.omnibus, R.fdate);

const esc = s => String(s).replace(/&(?!\w+;|#)/g, '&amp;').replace(/"/g, '&quot;');
/* espaces insécables, sans toucher aux balises, au style ni aux scripts */
const nb = h => h.split(/(<(?:script|style)[\s\S]*?<\/(?:script|style)>|<[^>]+>)/).map((x, i) => i % 2 ? x : R.nb(x)).join('');
/* tableaux comparatifs : chaque case porte le nom de sa colonne, affiché sur téléphone */
const colonnes = h => h.replace(/<table class="compare"[\s\S]*?<\/table>/g, t => { const H = [...t.matchAll(/<th scope="col"[^>]*>([\s\S]*?)<\/th>/g)].map(x => x[1].replace(/<[^>]+>/g, '')); return t.replace(/<tr>(<th scope="row">[\s\S]*?)<\/tr>/g, (_, r) => { let i = 0; return '<tr>' + r.replace(/<td/g, () => `<td data-l="${H[++i]}"`) + '</tr>'; }); });
/* titres : « mot : », « mot ? » et « êtes-vous » ne se coupent pas, même découpés mot à mot par l'animation */
const titres = h => h.replace(/<h[12][ >][\s\S]*?<\/h[12]>/g, x => x.replace(/>([^<]+)</g, (_, t) => '>' + t.replace(/[^\s<>]+(?:\u00a0[?!:;»])+|[\p{L}’]+-(?:il|elle|on|vous|nous)(?![\p{L}-])/gu, '<span class="nw">$&</span>') + '<'));
const lien = s => s.replace(/\{\{(\w+)\|([^}]+)\}\}/g, (_, k, t) => { if (!R.src[k]) throw new Error('source inconnue ' + k); return `<a href="${R.src[k].u}" rel="noopener">${t}</a>`; });
const slug = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48);

const NAV = [['exemple', 'Exemple'], ['outils', 'Outils gratuits'], ['guides', 'Guides'], ['aide', 'Aide']];
const haut = p => `<a class="saut" href="#contenu">Aller au contenu</a>
<header class="haut" data-header><div class="w"><a class="logo" href="index.html" aria-label="Registre RGPD Express, accueil">${marque}<span>Registre RGPD<br>Express</span></a><button class="burger" type="button" data-menu aria-label="Menu" aria-expanded="false" aria-controls="menu"><i></i><i></i><i></i></button><nav class="nav" id="menu" data-nav aria-label="Navigation principale">${NAV.map(([f, l]) => `<a href="${f}.html"${p.onglet === f ? ' aria-current="page"' : ''}>${l}</a>`).join('')}<a class="k-btn" href="creer.html">Créer mon dossier</a></nav></div></header>`;
const pied = `<footer class="pied"><div class="w"><div class="cols"><div><a class="logo" href="index.html">${marqueClaire}<span>Registre RGPD<br>Express</span></a><p style="margin-top:1rem">Service privé d’aide à la rédaction, sans lien avec la CNIL ni l’État. Le responsable de l’entreprise relit, adapte et signe.</p></div>
<div><h2>Le service</h2><ul><li><a href="creer.html">Créer mon dossier</a></li><li><a href="exemple.html">Voir un exemple</a></li><li><a href="index.html#prix">Prix</a></li><li><a href="retrouver.html">Retrouver mon achat</a></li><li><a href="aide.html">Aide</a></li></ul></div>
<div><h2>Guides</h2><ul>${guides.map(g => `<li><a href="${g.f}.html">${g.lien || g.h1}</a></li>`).slice(0, 6).join('')}</ul></div>
<div><h2>Outils gratuits</h2><ul><li><a href="test-rgpd.html">Test en dix questions</a></li><li><a href="durees-conservation.html">Durées de conservation</a></li><li><a href="mention-formulaire.html">Mention de formulaire</a></li></ul></div></div>
<div class="bas"><a href="mentions-legales.html">Mentions légales</a> &nbsp;&nbsp; <a href="cgv.html">Conditions de vente</a> &nbsp;&nbsp; <a href="confidentialite.html">Confidentialité</a></div></div></footer>`;
const tete = p => { if (!p.tete) return ''; const t = p.tete; return `<div class="tete${t.ill ? '' : ' seule'}"><div class="w"><div class="txt"><ol class="fil-a" aria-label="Fil d’Ariane"><li><a href="index.html">Accueil</a></li>${(t.fil || []).map(([f, l]) => `<li><a href="${f}.html">${l}</a></li>`).join('')}</ol><h1${t.split === false ? '' : ' data-split'}>${t.h1}</h1>${t.chapo ? `<p class="chapo">${t.chapo}</p>` : ''}</div>${t.ill ? `<div data-reveal="right">${t.ill}</div>` : ''}</div></div>`; };
const page = p => nb(`<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(p.t)}</title>
<meta name="description" content="${esc(p.d)}">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#1b3fc4">
<style>@view-transition{navigation:auto}</style>
<meta property="og:type" content="${p.article ? 'article' : 'website'}"><meta property="og:locale" content="fr_FR"><meta property="og:site_name" content="Registre RGPD Express"><meta property="og:title" content="${esc(p.t)}"><meta property="og:description" content="${esc(p.d)}"><meta property="og:image" content="og.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="favicon.svg" type="image/svg+xml"><link rel="preload" href="assets/fonts/instrument-sans.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/fonts/fonts.css"><script src="kit/avant.js"></script><link rel="stylesheet" href="kit/kit.css"><link rel="stylesheet" href="css/site.css">
${(p.ld || []).map(l => `<script type="application/ld+json">${JSON.stringify(l).replace(/</g, '\\u003c')}</script>`).join('\n')}</head>
<body data-page="${p.f}">
${haut(p)}
<main id="contenu">${tete(p)}${p.corps}</main>
${pied}
${['config.js', 'kit/pdf.js', 'kit/kit.js', 'js/site.js', ...(p.scripts || [])].filter((s, i) => i !== 1 || (p.scripts || []).includes('js/doc.js')).map(s => `<script src="${s}"></script>`).join('')}
</body></html>
`);

const out = [];
for (const p of P(R, regle, guides)) out.push(p);
for (const g of guides) {
  let c = lien(g.c); const h2 = []; c = c.replace(/<h2>([\s\S]*?)<\/h2>/g, (_, x) => { const id = slug(x.replace(/<[^>]+>/g, '')); h2.push([id, x]); return `<h2 id="${id}">${x}</h2>`; });
  const autres = guides.filter(x => x !== g), i = guides.indexOf(g), voir = [autres[i % autres.length], autres[(i + 3) % autres.length]];
  out.push({ f: g.f, t: g.t, d: g.d, onglet: 'guides', article: 1, tete: { h1: g.h1, fil: [['guides', 'Guides']], ill: scene(g.sc) },
    corps: `<div class="w corps"><article class="texte"><div class="reponse" data-reveal="left"><p>${lien(g.rep)}</p></div>${c}
<section class="sources"><h2>Sources</h2><ul>${g.src.map(k => { if (!R.src[k]) throw new Error(k); return `<li><a href="${R.src[k].u}" rel="noopener">${R.src[k].o} : ${R.src[k].t}</a></li>`; }).join('')}</ul><p>Vérifié le ${R.fdate(R.maj)}. Information générale, qui ne remplace pas un conseil juridique.</p></section></article>
<aside class="cote"><nav aria-label="Dans ce guide" data-somm><h2>Dans ce guide</h2><ul>${h2.map(([id, x]) => `<li><a href="#${id}">${x}</a></li>`).join('')}</ul></nav><div class="encart cobalt"><p>Registre, politique, mentions et procédures, rédigés selon votre métier. Vous voyez tout avant de payer.</p><a class="k-btn beurre" href="creer.html">Commencer mon dossier</a></div><nav aria-label="À lire aussi"><h2>À lire aussi</h2><ul>${voir.map(v => `<li><a href="${v.f}.html">${v.h1}</a></li>`).join('')}</ul></nav></aside></div>`,
    ld: [{ '@context': 'https://schema.org', '@type': 'Article', headline: g.h1, description: g.d, inLanguage: 'fr', datePublished: R.maj, dateModified: R.maj, author: { '@type': 'Organization', name: 'Registre RGPD Express' }, publisher: { '@type': 'Organization', name: 'Registre RGPD Express' } }, { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: [{ '@type': 'Question', name: g.h1, acceptedAnswer: { '@type': 'Answer', text: g.rep.replace(/\{\{\w+\|([^}]+)\}\}/g, '$1') } }] }] });
}
for (const p of out) { if (p.f !== 'index' && !p.sansFin && !/^(mentions-legales|cgv|confidentialite|retrouver)$/.test(p.f)) p.corps += final('Votre dossier, prêt à relire', 'Choisissez votre métier et regardez les pages se remplir. Vous décidez à&nbsp;la&nbsp;fin.'); fs.writeFileSync(p.f + '.html', titres(colonnes(page(p)))); }
fs.writeFileSync('favicon.svg', favicon); fs.writeFileSync('robots.txt', 'User-agent: *\nDisallow: /\n');

/* vraies pages du dossier d'exemple, en SVG */
const d = R.dossier(R.exemple()); d.finish(); fs.mkdirSync('assets/pages', { recursive: true });
const decal = { registre: 1, affichette: 0 }; const vues = { couverture: 0, ...Object.fromEntries(VUES.map(k => [k, d.sec[k] + (decal[k] || 0)])) };
for (const k in vues) fs.writeFileSync(`assets/pages/${k}.svg`, d.svg(vues[k]).replace(' role="img"', ''));
console.log(out.length, 'pages,', Object.keys(vues).length, 'vues ;', d.pages.length, 'pages dans le dossier d’exemple');
