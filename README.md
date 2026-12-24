# Registre RGPD Express

Service privé d'aide à la rédaction : le client répond à un questionnaire selon son métier, voit son dossier RGPD se remplir, paie une fois (59 €) et télécharge ses documents (PDF, page web, texte, tableur). Site statique, sans dépendance, aucune réponse envoyée à un serveur.

## Lancer en local
```
node tools/build.mjs          # régénère les pages .html, assets/pages/*.svg, favicon et robots.txt
python3 -m http.server 8000   # puis http://localhost:8000
```

## Organisation
- `config.js` : marque, éditeur, prix, ouverture du paiement. `functions/_lib/offres.js` doit porter le même prix.
- `js/data.js` : sources, durées, 51 traitements types, 41 outils, 33 métiers, mesures. `js/doc.js` : modèle, politique, mentions, plan d'actions, PDF, CSV.
- `js/creer.js` (questionnaire), `js/outils.js` (test, durées, mention, retrouver), `js/exemple.js`, `js/site.js` (animations).
- `tools/` : `build.mjs` assemble `pages.mjs`, `guides.mjs` et les dessins de `illus.mjs`. Ne pas modifier les .html à la main.
- `tools/og.py` : refait og.png (1200 x 630) après un changement de titre, de police ou de dessin (`python3 tools/og.py`, Playwright requis).
- Police : Instrument Sans (licence OFL), auto-hébergée dans `assets/fonts`. Chasse étroite (80 %) pour les étiquettes, normale ailleurs.
- `kit/` : moteur commun (questionnaire, PDF, paiement). `functions/` : paiement Stripe pour Cloudflare Pages.

## Veille juridique à faire
- **Omnibus IV** (registre facultatif sous 1 000 personnes, hors risque élevé) : adopté le 11/12/2026, pas encore vu au Journal officiel de l'UE le 24/12/2026. À la publication : renseigner `R.omnibus.jo` et `R.omnibus.vigueur` (vingtième jour après publication) dans `js/data.js`, relire `tools/guides.mjs` (guide « registre-rgpd-obligatoire »), puis `node tools/build.mjs`. Tous les textes du site et du PDF suivent ces deux dates.
- **Omnibus numérique** (72 heures, cookies) : non voté. Relire les guides s'il est adopté.
- **États-Unis** : décision d'adéquation de 2023 contestée devant la Cour de justice de l'UE.
- `R.maj` porte la date de dernière vérification affichée partout.

## Ouverture
1. Remplir `editeur` dans `config.js` (nom, statut, SIRET, adresse, courriel, téléphone, directeur de la publication).
2. Héberger sur Cloudflare Pages, ajouter le secret `STRIPE_SECRET_KEY`, mettre à jour `hebergeur` dans `config.js`.
3. `node tools/lancer.mjs https://votre-domaine.fr` : retire le noindex, crée le sitemap, active le paiement.
4. Faire un achat réel, le rembourser, vérifier que l'accès se ferme.
