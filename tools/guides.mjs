// Guides de fond. {{cle|texte}} = lien vers une source de js/data.js. O = état du règlement Omnibus IV.
export const guides = (O, fdate) => {
  const enVigueur = O.vigueur && O.vigueur <= new Date().toISOString().slice(0, 10), publie = !!O.jo;
  return [
{
  f: 'registre-rgpd-obligatoire', sc: 'registre', h1: 'Le registre RGPD est-il encore obligatoire ?', t: 'Registre RGPD : est-il encore obligatoire en 2027 ?',
  d: 'Un règlement européen adopté en décembre 2026 dispense de registre la plupart des entreprises de moins de 1 000 personnes. Ce qui change, ce qui reste.',
  court: 'La règle change pour les structures de moins de 1 000 personnes. Ce qui s’allège, ce qui reste dû et pourquoi une liste de vos fichiers reste utile.',
  rep: enVigueur ? `Non pour la plupart des petites structures : depuis le ${fdate(O.vigueur)}, sous 1 000 personnes, le registre ne vise plus que les activités à risque élevé. Vos autres obligations n’ont pas changé.` : `Aujourd’hui, oui, pour presque toutes les entreprises. Bientôt non pour la plupart : un règlement européen adopté le 11 décembre 2026 réserve le registre aux activités à risque élevé, sous 1 000 personnes. ${publie ? `Il a été publié le ${fdate(O.jo)} et s’applique vingt jours après.` : 'Au 24 décembre 2026, nous ne l’avions pas encore vu paraître au Journal officiel européen : l’ancienne règle s’applique donc encore.'}`,
  c: `<h2>La règle ${enVigueur ? 'd’avant' : 'd’aujourd’hui'}</h2>
<p>Le RGPD prévoit une dérogation pour les organismes de moins de 250 personnes. Elle est étroite. Il faut quand même inscrire au registre tout ce qui n’est pas occasionnel, tout ce qui présente un risque pour les personnes et tout ce qui touche à des données sensibles, comme la santé. La {{registre|CNIL}} conseille d’inscrire la ligne en cas de doute.</p>
<p>Or tenir un fichier de clients, faire des fiches de paie ou prendre des rendez-vous n’a rien d’occasionnel. Dans les faits, un coiffeur avec un agenda en ligne et un salarié est donc concerné.</p>
<h2>Ce que change le règlement « Omnibus IV »</h2>
<p>Ce {{omnibus|texte européen}} simplifie plusieurs obligations des petites et moyennes entreprises. Le Parlement européen l’a voté le 24 novembre 2026 et le Conseil le 11 décembre. Il s’applique directement en France, sans loi à voter, le vingtième jour après sa publication.</p>
<p>Sous 1 000 personnes, le registre ne sera demandé que dans deux cas : une activité qui peut faire courir un risque élevé aux personnes, ou une activité principale qui oblige à désigner un délégué à la protection des données. Et seulement pour l’activité en question, pas pour toute l’entreprise.</p>
<div class="defil" tabindex="0" role="region" aria-label="Tableau avant et après"><table><thead><tr><th scope="col">Votre fichier</th><th scope="col">Avant</th><th scope="col">Après</th></tr></thead><tbody>
<tr><th scope="row">Clients, factures, rendez-vous</th><td>À inscrire</td><td>Facultatif</td></tr>
<tr><th scope="row">Paie et dossiers des salariés</th><td>À inscrire</td><td>Facultatif, sauf surveillance particulière</td></tr>
<tr><th scope="row">Caméras d’une petite boutique</th><td>À inscrire</td><td>À examiner selon l’ampleur du dispositif</td></tr>
<tr><th scope="row">Dossiers de locataires en agence</th><td>À inscrire</td><td>À examiner : pour la {{locatif|CNIL}}, une analyse d’impact paraît en principe nécessaire</td></tr>
<tr><th scope="row">Dossiers de patients</th><td>À inscrire</td><td>À examiner, surtout en cabinet groupé</td></tr></tbody></table></div>
<h2>Ce qui ne bouge pas</h2>
<p>Le registre était un outil parmi d’autres. Toutes ces obligations restent, quelle que soit votre taille :</p>
<ul><li>dire aux clients et aux salariés ce que vous faites de leurs données ;</li><li>fixer une durée de conservation et la respecter ;</li><li>protéger les fichiers, papier compris ;</li><li>avoir un contrat écrit avec les prestataires qui manipulent vos données ;</li><li>répondre aux demandes sous un mois ;</li><li>noter chaque violation de données, et prévenir la CNIL sous 72 heures quand il y a un risque ;</li><li>pouvoir montrer ce que vous avez fait.</li></ul>
<h2>Faut-il quand même garder un registre ?</h2>
<p>Rien ne vous y obligera pour les fichiers ordinaires. Nous pensons pourtant qu’il reste la façon la plus simple de travailler, pour une raison pratique : sans liste de vos fichiers, vous ne pouvez écrire ni une politique de confidentialité exacte, ni des durées, ni une réponse complète à un client.</p>
<p>Vous pouvez le tenir vous-même. La {{registre|CNIL propose un modèle de tableur gratuit}}, bien fait, à remplir ligne par ligne. Notre service part de votre métier et remplit ces lignes pour vous, puis en tire les autres documents. Chaque ligne indique si elle restera demandée après la réforme.</p>
<h2>Que doit contenir chaque ligne ?</h2>
<p>Le but du fichier, les personnes concernées, les données, ceux qui les reçoivent, les transferts hors de l’Union européenne, la durée avant effacement et, si possible, les mesures de sécurité. En tête : votre nom et votre contact. Le registre reste chez vous : il ne s’envoie à personne, mais la CNIL peut demander à le voir.</p>`,
  src: ['omnibus', 'registre', 'locatif', 'dpo', 'aipdnon']
},
{
  f: 'rgpd-petite-entreprise', sc: 'petite', h1: 'RGPD : ce qu’une petite entreprise doit vraiment faire', t: 'RGPD et petite entreprise : ce qu’il faut vraiment faire',
  d: 'Sept obligations concrètes, ce que vous n’avez pas à faire, les risques réels et l’ordre dans lequel avancer quand on est commerçant, artisan ou libéral.',
  court: 'Sept obligations concrètes, ce que vous n’avez pas à faire, et par où commencer quand on a peu de temps.',
  rep: 'Savoir quelles données vous gardez, le dire aux personnes, ne pas les garder trop longtemps, les protéger, avoir un contrat avec vos prestataires, répondre aux demandes sous un mois et réagir vite en cas de fuite. Pour un fichier clients ordinaire, il n’y a rien à déclarer à la CNIL.',
  c: `<h2>Êtes-vous concerné ?</h2>
<p>Oui, dès que vous gardez de quoi reconnaître une personne : un nom, un numéro de téléphone, une plaque d’immatriculation, une image de caméra. Le {{rgpd|RGPD}} ne fait pas de différence entre un logiciel et un cahier rangé par ordre alphabétique. La taille ne compte pas : un auto-entrepreneur avec un carnet d’adresses est concerné.</p>
<h2>Les sept choses à faire</h2>
<h3>Faire la liste de vos fichiers</h3><p>Clients, devis, factures, agenda, CV, paie, caméras, page Instagram. Écrivez à quoi chacun sert. Cette liste vous évite d’oublier un fichier dans les étapes suivantes.</p>
<h3>Informer</h3><p>Sous chaque formulaire et à l’accueil, dites {{informer|qui vous êtes, à quoi servent les données et quels sont les droits de la personne}}. Le détail va dans une politique de confidentialité.</p>
<h3>Trier</h3><p>Un prospect qui ne répond plus se supprime au bout de trois ans. Une facture se garde dix ans. Un CV, deux ans au plus. Les {{durees|durées}} dépendent de l’usage, pas de la place sur le disque.</p>
<h3>Protéger</h3><p>Un mot de passe par compte, la double authentification sur la messagerie, une sauvegarde débranchée, un placard fermé. Ce sont les {{securite|règles de base}}, et elles vous protègent aussi des pirates.</p>
<h3>Encadrer les prestataires</h3><p>Votre logiciel de caisse, votre comptable ou votre hébergeur manipulent les données de vos clients. Il faut un {{soustraitance|contrat écrit}}. Il existe presque toujours déjà, dans les conditions du logiciel : téléchargez-le.</p>
<h3>Répondre aux demandes</h3><p>Un client peut demander à voir, corriger ou faire effacer ses données. Vous avez {{acces|un mois}}, gratuitement.</p>
<h3>Réagir aux incidents</h3><p>Ordinateur volé, courriel envoyé au mauvais client, piratage : notez l’incident dans un registre, et {{violation|prévenez la CNIL sous 72 heures}} s’il y a un risque pour les personnes.</p>
<h2>Ce que vous n’avez pas à faire</h2>
<ul><li><b>Déclarer vos fichiers.</b> Les anciennes déclarations à la CNIL ont disparu en 2018, sauf cas particuliers en santé. Les caméras tournées vers le public demandent, elles, une autorisation de la préfecture.</li><li><b>Nommer un délégué</b>, sauf dans {{dpo|trois cas}} : organisme public, suivi de personnes à grande échelle, données sensibles à grande échelle.</li><li><b>Obtenir une certification.</b> Personne ne peut vous vendre un certificat qui vous mettrait à l’abri d’un contrôle.</li><li><b>Demander un accord pour tout.</b> Une facture ou une livraison repose sur le contrat, pas sur une case à cocher.</li></ul>
<h2>Que risque-t-on vraiment ?</h2>
<p>Les plafonds impressionnent : {{sanctions|jusqu’à 20 millions d’euros ou 4 % du chiffre d’affaires}} pour les manquements les plus graves. Ils visent surtout les grands groupes. Pour les dossiers simples, la CNIL utilise une procédure simplifiée, plafonnée à 20 000 €, sans publication du nom.</p>
<p>De juin à octobre 2026, elle a prononcé {{sanctions26|38 sanctions de ce type, pour 302 800 € au total}}. Vingt-trois venaient d’une plainte. Les motifs reviennent : cookies, sécurité, publicité non souhaitée, absence de réponse. Autrement dit, plus de la moitié de ces dossiers sont partis d’une personne mécontente : répondre vite et clairement reste votre meilleure protection.</p>
<h2>Par où commencer cette semaine</h2>
<ol><li>Activez la double authentification sur votre messagerie.</li><li>Ajoutez une phrase d’information sous vos formulaires.</li><li>Décidez qui répond aux demandes, et à quelle adresse.</li><li>Publiez une politique de confidentialité qui décrit ce que vous faites vraiment.</li><li>Fixez une date de tri par an.</li></ol>`,
  src: ['rgpd', 'obligations', 'informer', 'durees', 'securite', 'sanctions', 'sanctions26', 'dpo']
},
{
  f: 'politique-de-confidentialite', sc: 'politique', h1: 'Que doit contenir une politique de confidentialité ?', t: 'Politique de confidentialité : que doit-elle contenir ?',
  d: 'La liste des informations à donner, un exemple de formulation pour chacune, où placer la page et les erreurs qui la rendent inutile.',
  court: 'La liste des informations à donner, avec un exemple de formulation pour chacune, et les erreurs qui rendent la page inutile.',
  rep: 'Qui vous êtes, pourquoi vous utilisez les données, ce qui vous y autorise, qui les reçoit, combien de temps vous les gardez, si elles quittent l’Union européenne, quels sont les droits des personnes et comment saisir la CNIL. Le tout en mots simples, et conforme à ce que vous faites réellement.',
  c: `<h2>Les informations attendues, avec un exemple</h2>
<p>La liste vient des articles 13 et 14 du RGPD, {{informer|expliqués par la CNIL}}. Voici comment les écrire sans jargon.</p>
<div class="defil" tabindex="0" role="region" aria-label="Informations attendues et exemples"><table><thead><tr><th scope="col">Information</th><th scope="col">Exemple de formulation</th></tr></thead><tbody>
<tr><th scope="row">Qui est responsable</th><td>Boulangerie Dupin, 4 rue du Four, Rennes. Contact : donnees@…</td></tr>
<tr><th scope="row">À quoi servent les données</th><td>Préparer votre commande et vous prévenir quand elle est prête.</td></tr>
<tr><th scope="row">Ce qui vous y autorise</th><td>Le contrat passé avec vous. Pour la newsletter : votre accord.</td></tr>
<tr><th scope="row">Obligatoire ou facultatif</th><td>Sans numéro de téléphone, nous ne pouvons pas vous prévenir. Le reste est facultatif.</td></tr>
<tr><th scope="row">Qui les reçoit</th><td>L’équipe, notre comptable et notre logiciel de commande.</td></tr>
<tr><th scope="row">Combien de temps</th><td>Trois ans après votre dernière commande. Les factures, dix ans.</td></tr>
<tr><th scope="row">Hors Union européenne</th><td>Notre outil de newsletter est américain. Il est inscrit au Data Privacy Framework.</td></tr>
<tr><th scope="row">Vos droits</th><td>Voir, corriger, effacer, vous opposer, limiter, récupérer vos données : écrivez-nous.</td></tr>
<tr><th scope="row">Réclamation</th><td>Vous pouvez saisir la CNIL sur cnil.fr.</td></tr></tbody></table></div>
<p>Ajoutez les coordonnées du délégué à la protection des données si vous en avez un, l’origine des données quand elles ne viennent pas de la personne, et toute décision prise automatiquement par un logiciel.</p>
<h2>Où la placer ?</h2>
<p>Sur une page à part, avec un lien en bas de chaque page du site. Puis, sous chaque formulaire, une version courte : votre nom, l’usage, les droits, et un lien vers la page complète. La CNIL encourage cette information en deux niveaux.</p>
<p>Pas de site ? L’obligation existe quand même. Imprimez la politique, gardez-la à l’accueil et mettez une phrase d’information sur vos devis, vos fiches et vos bulletins d’adhésion.</p>
<h2>Les erreurs qui la rendent inutile</h2>
<ul><li><b>Copier celle d’un concurrent.</b> Elle décrit ses outils, pas les vôtres. Une politique fausse informe plus mal qu’une politique courte.</li><li><b>Écrire « nous conservons vos données le temps nécessaire ».</b> Donnez une durée ou, à défaut, la façon de la calculer.</li><li><b>Oublier les prestataires.</b> Le logiciel de rendez-vous et l’envoi de SMS comptent.</li><li><b>Demander un accord pour lire la politique.</b> On informe, on ne fait pas signer. Une case « j’accepte la politique de confidentialité » ne vaut pas accord pour recevoir de la publicité.</li><li><b>Ne jamais la relire.</b> Un nouvel outil, une caméra ou un programme de fidélité doivent y entrer.</li></ul>
<h2>Et les cookies ?</h2>
<p>Un site sans statistiques ni publicité n’a pas besoin de bandeau. Pour compter les visites, un outil réglé selon {{audience|les conditions de la CNIL}} peut se passer d’accord : usage réservé à votre site, statistiques anonymes, traceur de treize mois au plus. Dans les autres cas, rien ne se charge avant le choix du visiteur, et {{cookies|refuser doit être aussi simple qu’accepter}}.</p>
<h2>Mentions légales, conditions de vente : est-ce la même chose ?</h2>
<p>Non. Les mentions légales disent qui édite et héberge le site. Les conditions de vente règlent l’achat. La politique de confidentialité parle des données. Trois pages, trois liens en bas du site.</p>`,
  src: ['informer', 'cookies', 'audience', 'dpf', 'durees']
},
{
  f: 'duree-conservation-fichier-client', sc: 'client', h1: 'Combien de temps garder un fichier client ?', t: 'Fichier client : combien de temps le garder (RGPD) ?',
  d: 'Trois ans après le dernier contact pour la publicité, dix ans pour les factures, cinq ans pour les contrats. Le détail, les sources et la méthode de tri.',
  court: 'Trois ans après le dernier contact pour la publicité, dix ans pour les factures. Le détail, les sources et la méthode de tri.',
  rep: 'Trois ans après la fin de la relation commerciale ou le dernier contact, si vous l’utilisez pour votre publicité. Les factures se gardent dix ans et les contrats cinq ans, mais à part : on n’y retourne qu’en cas de contrôle ou de litige.',
  c: `<h2>Un fichier client, plusieurs durées</h2>
<p>La question paraît simple, mais un « fichier client » mélange des informations qui n’ont pas le même usage. Le nom et l’adresse servent à vendre. La facture sert au fisc. Le contrat sert de preuve. Chacune a sa durée.</p>
<div class="defil" tabindex="0" role="region" aria-label="Durées de conservation"><table><thead><tr><th scope="col">Information</th><th scope="col">Durée</th><th scope="col">D’où elle vient</th></tr></thead><tbody>
<tr><th scope="row">Coordonnées et historique d’achats</th><td>Pendant la relation, puis 3 ans pour la prospection</td><td>{{gescom|CNIL}}</td></tr>
<tr><th scope="row">Prospect qui n’a rien acheté</th><td>3 ans après la collecte ou son dernier contact</td><td>{{gescom|CNIL}}</td></tr>
<tr><th scope="row">Compte en ligne inactif</th><td>2 ans, après un message d’avertissement</td><td>{{gescom|CNIL}}</td></tr>
<tr><th scope="row">Factures et pièces comptables</th><td>10 ans après la clôture de l’exercice</td><td>{{docs|Code de commerce}}</td></tr>
<tr><th scope="row">Contrat, devis signé, correspondance</th><td>5 ans</td><td>{{docs|Code de commerce}}</td></tr>
<tr><th scope="row">Contrat en ligne avec un particulier, dès 120 €</th><td>10 ans après la livraison</td><td>{{docs|Code de la consommation}}</td></tr>
<tr><th scope="row">Numéro de carte bancaire</th><td>Jusqu’au paiement ; 13 mois en archive pour les contestations, 15 en débit différé</td><td>{{cb|CNIL}}</td></tr>
<tr><th scope="row">Impayé non réglé</th><td>5 ans au plus ; effacé sous 48 heures une fois payé</td><td>{{impayes|CNIL}}</td></tr></tbody></table></div>
<h2>Qu’est-ce qu’un « dernier contact » ?</h2>
<p>Un geste de la personne : un achat, un appel, une réponse, un clic sur un lien dans un courriel. La simple ouverture d’une newsletter ne compte pas. Et c’est elle qui doit agir : votre dixième relance restée sans réponse ne remet pas le compteur à zéro.</p>
<p>À la fin des trois ans, vous pouvez écrire une dernière fois pour demander si la personne veut rester en contact. Sans réponse claire, vous effacez ou vous archivez ce que la loi vous fait garder.</p>
<h2>Usage courant, archive, suppression</h2>
<p>La CNIL raisonne en {{durees|trois temps}}. D’abord l’usage courant : l’équipe consulte la fiche. Ensuite, si besoin, l’archive : le dossier est mis à part, une ou deux personnes y ont accès, pour un litige ou un contrôle. Enfin, la suppression ou l’anonymisation.</p>
<p>Concrètement, dans une petite entreprise : le client inactif quitte votre logiciel et votre newsletter, tandis que ses factures restent dans un dossier « Comptabilité » protégé.</p>
<h2>Et si aucun texte ne donne de durée ?</h2>
<p>C’est fréquent : agenda de rendez-vous, messages reçus par le site, fiche de couleur chez un coiffeur. C’est à vous de choisir. Demandez-vous combien de temps l’information vous sert vraiment, si un litige est possible, et notez votre raison. Un an pour un agenda se défend bien. « Au cas où » ne se défend pas.</p>
<h2>Trier en une heure par an</h2>
<ol><li>Triez vos contacts par date de dernier échange.</li><li>Supprimez ou recontactez ceux de plus de trois ans.</li><li>Videz la messagerie des pièces jointes qui n’ont plus d’usage : RIB, pièces d’identité, CV.</li><li>Passez les anciens dossiers papier au broyeur, pas à la poubelle.</li><li>Faites la même chose dans vos outils en ligne et leur corbeille.</li><li>Notez la date et ce que vous avez supprimé, sans recopier les noms.</li></ol>
<p>Une personne qui refuse votre publicité mérite une exception : gardez son adresse dans une {{opposition|liste d’opposition}} pendant au moins trois ans, pour ne pas la solliciter de nouveau par erreur.</p>`,
  src: ['gescom', 'docs', 'durees', 'cb', 'impayes', 'opposition']
},
{
  f: 'camera-commerce-regles', sc: 'cameras', h1: 'Caméra dans un commerce : affiche, durée, autorisation', t: 'Caméra dans un commerce : affiche, durée, autorisation',
  d: 'Autorisation de la préfecture, contenu de l’affiche, un mois d’images au plus, ce qu’on ne filme pas et ce qu’il faut dire aux salariés.',
  court: 'Autorisation de la préfecture, contenu de l’affiche, un mois d’images au plus, et ce qu’on ne filme jamais.',
  rep: 'Si la caméra filme un lieu ouvert au public, il faut une autorisation de la préfecture avant de l’allumer. Une affiche visible doit prévenir les personnes. Les images se gardent un mois au plus, quelques jours suffisent souvent. Et l’on ne filme ni les toilettes, ni les cabines, ni un salarié en continu.',
  c: `<h2>L’autorisation de la préfecture</h2>
<p>Elle concerne les caméras tournées vers les zones où entrent les clients : entrée, rayons, comptoir, caisse. La demande se fait {{videosp|auprès de la préfecture du lieu filmé}}, ou de la préfecture de police à Paris. Les commerçants préviennent aussi le maire. Sans autorisation, le préfet peut fermer l’établissement provisoirement.</p>
<p>Une réserve, un bureau ou un atelier fermés au public n’ont pas besoin de cette autorisation. Il n’y a pas non plus de formalité auprès de la CNIL. L’affiche et l’information des salariés restent dues partout.</p>
<h2>Que doit dire l’affiche ?</h2>
<p>D’après la {{videotravail|CNIL}}, au minimum :</p>
<ul><li>un pictogramme de caméra ;</li><li>la raison du dispositif, par exemple la sécurité des biens et des personnes ;</li><li>la durée de conservation des images ;</li><li>le nom ou la fonction du responsable et son téléphone ;</li><li>l’existence des droits sur les données ;</li><li>la possibilité de saisir la CNIL, avec ses coordonnées.</li></ul>
<p>Le reste, comme la base légale ou les destinataires, peut figurer sur votre site. Placez l’affiche avant l’entrée dans la zone filmée, à hauteur des yeux, et laissez-la en permanence.</p>
<h2>Combien de temps garder les images ?</h2>
<p>Un mois au plus en principe. La {{video|CNIL}} estime que quelques jours suffisent le plus souvent pour repérer un vol. La capacité du disque dur n’est pas un argument : réglez l’effacement automatique.</p>
<p>En cas d’incident, extrayez la séquence utile, notez-le, et gardez-la le temps de la procédure. Remettez-la à la police ou à la gendarmerie, pas aux réseaux sociaux : afficher le visage d’un voleur présumé dans sa vitrine ou sur Facebook vous met en tort.</p>
<h2>Ce que l’on ne filme pas</h2>
<ul><li>Les toilettes et les cabines d’essayage, jamais.</li><li>La salle de pause et le local des représentants du personnel.</li><li>Un salarié en continu à son poste. S’il manipule de l’argent, cadrez la caisse plutôt que la personne.</li><li>Les fenêtres et l’entrée des voisins.</li></ul>
<h2>Vos salariés</h2>
<p>Prévenez-les par écrit avant la mise en service : ce que filment les caméras, pourquoi, combien de temps, qui regarde. Si votre entreprise a un comité social et économique, consultez-le d’abord. Une caméra installée contre le vol ne doit pas servir à chronométrer les pauses.</p>
<h2>Qui peut regarder ?</h2>
<p>Une ou deux personnes désignées, pas toute l’équipe. Pour la consultation à distance sur un téléphone, changez le mot de passe d’origine et limitez-la à ces personnes. Demandez aussi à l’installateur ce qu’il peut voir : s’il a un accès, il est votre sous-traitant et il faut un contrat.</p>
<h2>Un client demande à voir les images</h2>
<p>Il en a le droit s’il y apparaît, sauf si elles sont déjà effacées. Demandez-lui le jour et l’heure, vérifiez que c’est bien lui, masquez les autres personnes et répondez sous un mois. Si une enquête est ouverte, laissez les enquêteurs gérer l’accès aux images.</p>
<h2>Faut-il une analyse d’impact ?</h2>
<p>Elle est obligatoire quand on surveille systématiquement et à grande échelle un lieu ouvert au public. Une boutique avec deux caméras n’est pas le cas typique. Un établissement très fréquenté ou couvert de caméras doit se poser la question par écrit.</p>`,
  src: ['videosp', 'videotravail', 'video', 'aipdoui']
},
{
  f: 'repondre-demande-rgpd', sc: 'demande', h1: 'Un client demande ses données : que répondre ?', t: 'Demande RGPD d’un client : que répondre et sous quel délai',
  d: 'Un mois pour répondre, gratuitement. La marche à suivre, ce que vous pouvez refuser et un modèle de réponse à une demande d’accès ou d’effacement.',
  court: 'Un mois pour répondre, gratuitement. La marche à suivre, ce que vous pouvez refuser et un modèle de réponse.',
  rep: 'Répondez par écrit dans un délai d’un mois, gratuitement, avec une copie des données que vous avez sur lui et leur usage. S’il demande l’effacement, supprimez ce que la loi ne vous oblige pas à garder et dites-lui ce que vous conservez. Le pire choix est le silence.',
  c: `<h2>Reconnaître une demande</h2>
<p>La personne n’a pas à citer le RGPD ni à donner de raison. « Qu’est-ce que vous avez sur moi ? », « Supprimez mon compte », « Arrêtez de m’écrire » sont des demandes valables, reçues par courriel, au comptoir ou par message sur un réseau social. Notez la date : le délai part de la réception.</p>
<h2>La marche à suivre</h2>
<ol><li><b>Accusez réception</b> dans les jours qui suivent, avec la date limite de réponse.</li><li><b>Vérifiez l’identité sans excès.</b> Un numéro de client ou une adresse connue suffisent. La {{acces|CNIL}} réserve la pièce d’identité aux cas de doute raisonnable.</li><li><b>Cherchez partout</b> : logiciel, messagerie, téléphone, classeurs, prestataires.</li><li><b>Masquez les autres personnes</b> qui apparaissent dans les documents.</li><li><b>Répondez</b> et gardez une copie de votre réponse.</li></ol>
<h2>Les délais</h2>
<div class="defil" tabindex="0" role="region" aria-label="Délais de réponse"><table><thead><tr><th scope="col">Situation</th><th scope="col">Délai</th></tr></thead><tbody>
<tr><th scope="row">Demande ordinaire</th><td>1 mois</td></tr><tr><th scope="row">Demande complexe ou nombreuse</th><td>2 mois de plus, si vous prévenez pendant le premier mois</td></tr><tr><th scope="row">Dossier de santé</th><td>8 jours au plus, et pas avant 48 heures ; 2 mois si les informations ont plus de cinq ans</td></tr></tbody></table></div>
<h2>Que mettre dans la réponse à une demande d’accès ?</h2>
<p>Une copie des données elles-mêmes, et pas seulement « nous avons votre nom et votre adresse ». Une capture d’écran du logiciel peut suffire. Ajoutez l’usage, les destinataires, la durée, l’origine des données et les droits de la personne.</p>
<div class="note"><p><b>Modèle.</b> Bonjour, voici les informations que nous avons sur vous : [copie jointe]. Elles servent à suivre vos commandes et sont gardées trois ans après votre dernier achat. Votre facture du 12 mars est conservée dix ans pour notre comptabilité. Vous pouvez demander leur correction ou leur effacement en répondant à ce message. Si cette réponse ne vous convient pas, vous pouvez saisir la CNIL.</p></div>
<h2>Effacer, mais pas tout</h2>
<p>Le droit à l’effacement a des limites. Vous gardez les factures, les bulletins de paie, le dossier d’un litige en cours et tout ce que la loi impose de conserver. Effacez le reste : la fiche, l’historique, l’inscription à la newsletter. Prévenez vos prestataires pour qu’ils effacent aussi.</p>
<p>Pour la publicité, pas de discussion : quand quelqu’un dit stop, vous arrêtez. Inscrivez son adresse sur une {{opposition|liste d’opposition}} pour ne pas la réimporter par erreur.</p>
<h2>Peut-on refuser ou faire payer ?</h2>
<p>La gratuité est la règle. Vous pouvez refuser ou demander des frais raisonnables seulement si la demande est manifestement infondée ou excessive, par exemple la même demande chaque semaine sans rien de nouveau. Expliquez votre refus par écrit et indiquez que la personne peut se tourner vers la CNIL ou un juge.</p>
<h2>Et si vous ne répondez pas ?</h2>
<p>Après un mois sans réponse, la personne peut {{plainte|porter plainte auprès de la CNIL}}. Parmi les 38 sanctions simplifiées annoncées en novembre 2026, {{sanctions26|23 venaient de plaintes}} et six punissaient un défaut de coopération avec la CNIL. Une réponse courte et honnête, même incomplète, vaut toujours mieux que rien.</p>
<h2>Un salarié a les mêmes droits</h2>
<p>Un salarié ou un ancien salarié peut demander une copie de son dossier, de ses évaluations et des courriels qui le concernent. Prenez le temps de masquer ce qui touche à ses collègues. Si la demande arrive au milieu d’un conflit, faites-vous conseiller avant de répondre.</p>`,
  src: ['acces', 'droits', 'opposition', 'plainte', 'sanctions26']
},
{
  f: 'fuite-de-donnees-72-heures', sc: 'fuite', h1: 'Vol, piratage, erreur d’envoi : que faire en 72 heures ?', t: 'Fuite de données : que faire dans les 72 heures ?',
  d: 'Les gestes des premières heures, quand prévenir la CNIL et les clients, comment remplir le registre des violations et déposer plainte à temps.',
  court: 'Les gestes des premières heures, quand prévenir la CNIL et les clients, et comment garder une trace.',
  rep: 'Arrêtez la fuite, notez l’heure et ce qui s’est passé, puis évaluez le risque pour les personnes. S’il y en a un, prévenez la CNIL en ligne dans les 72 heures. S’il est élevé, prévenez aussi les personnes. Dans tous les cas, inscrivez l’incident dans votre registre des violations.',
  c: `<h2>Qu’est-ce qu’une violation de données ?</h2>
<p>Une donnée perdue, détruite, modifiée ou vue par quelqu’un qui n’aurait pas dû. Le piratage n’est qu’un cas parmi d’autres. Un téléphone de chantier volé, un cahier de réservations égaré, une facture envoyée au mauvais client ou une newsletter partie avec toutes les adresses visibles en sont aussi.</p>
<h2>Tout de suite</h2>
<ul><li>Notez l’heure. Le délai de 72 heures part du moment où vous êtes {{violation|raisonnablement certain}} qu’un incident a touché des données.</li><li>Débranchez l’appareil du réseau, sans l’éteindre.</li><li>Changez les mots de passe depuis un autre appareil, en commençant par la messagerie.</li><li>Bloquez le téléphone volé, rappelez le courriel, coupez le lien de partage.</li><li>Prévenez le prestataire concerné. De son côté, il doit vous alerter vite s’il découvre un problème.</li></ul>
<h2>Le jour même : évaluer</h2>
<p>Quatre questions suffisent : quelles données, combien de personnes, qui a pu les voir, étaient-elles illisibles ? Un ordinateur volé dont le disque est chiffré, avec une sauvegarde à jour, ne fait courir presque aucun risque. Une liste de noms avec des RIB, si.</p>
<div class="defil" tabindex="0" role="region" aria-label="Qui prévenir"><table><thead><tr><th scope="col">Risque pour les personnes</th><th scope="col">Registre</th><th scope="col">CNIL</th><th scope="col">Personnes</th></tr></thead><tbody>
<tr><th scope="row">Aucun</th><td>Oui</td><td>Non</td><td>Non</td></tr><tr><th scope="row">Un risque</th><td>Oui</td><td>Oui, 72 heures</td><td>Non</td></tr><tr><th scope="row">Un risque élevé</th><td>Oui</td><td>Oui, 72 heures</td><td>Oui, au plus tôt</td></tr></tbody></table></div>
<h2>Prévenir la CNIL</h2>
<p>La déclaration se fait sur son {{notifier|téléservice}}. Il vous manque des éléments ? Envoyez ce que vous savez, puis complétez. Si les 72 heures sont dépassées, déclarez quand même et expliquez le retard. Déclarer n’est pas s’accuser : c’est ne pas déclarer qui constitue un manquement.</p>
<h2>Prévenir les personnes</h2>
<p>Quand le risque est élevé, dites-leur simplement ce qui s’est passé, quelles informations sont touchées, ce que cela peut entraîner, ce que vous avez fait et ce qu’elles peuvent faire : changer un mot de passe, surveiller un compte, se méfier d’un appel qui cite votre nom. Donnez un contact.</p>
<h2>Porter plainte, et vite si vous êtes assuré</h2>
<p>Si votre contrat couvre les cyberattaques, l’indemnisation suppose une {{plainte72|plainte dans les 72 heures}} après la découverte. Ce délai-là s’ajoute à celui de la CNIL et il ne se prolonge pas. Pour un diagnostic et une mise en relation avec un policier ou un gendarme, {{cyber17|17Cyber}} répond en ligne à toute heure, gratuitement.</p>
<h2>Tenir le registre des violations</h2>
<p>Il est demandé à toutes les structures, même minuscules, et la réforme du registre des traitements n’y change rien. Une ligne par incident : date, faits, personnes et données touchées, conséquences probables, mesures prises, et la raison pour laquelle vous n’avez pas prévenu si c’est le cas.</p>
<h2>Se préparer avant</h2>
<p>Le jour où l’ordinateur est bloqué, la procédure rangée dedans ne sert à rien. Imprimez-la avec les numéros utiles : prestataire informatique, assureur, banque. Et vérifiez une fois par an que la sauvegarde débranchée peut vraiment être restaurée.</p>
<div class="note"><p><b>Une évolution à suivre.</b> L’Union européenne discute d’un texte, l’« omnibus numérique », qui pourrait allonger ce délai et réserver la déclaration aux cas les plus graves. Au 24 décembre 2026, il n’est pas adopté : les 72 heures s’appliquent.</p></div>`,
  src: ['violation', 'notifier', 'plainte72', 'cyber17', 'dns']
},
{
  f: 'newsletter-sms-demarchage', sc: 'prospection', h1: 'Newsletter, SMS, appels : faut-il un accord ?', t: 'Newsletter, SMS, appels commerciaux : faut-il un accord ?',
  d: 'Particulier ou professionnel, client ou inconnu, courriel ou téléphone : la règle change. Le tableau, les phrases à utiliser et la preuve à garder.',
  court: 'Particulier ou professionnel, client ou inconnu, courriel ou téléphone : la règle change. Le tableau et les phrases à utiliser.',
  rep: 'Pour écrire à un particulier qui n’est pas encore client, par courriel ou SMS, il faut son accord avant. Pour un client, vous pouvez proposer des produits semblables s’il a pu refuser. Et depuis le 11 août 2026, appeler un particulier pour lui vendre quelque chose est interdit sans accord préalable, sauf contrat en cours.',
  c: `<h2>La règle selon le cas</h2>
<div class="defil" tabindex="0" role="region" aria-label="Règles de prospection"><table><thead><tr><th scope="col">Vous contactez</th><th scope="col">Courriel ou SMS</th><th scope="col">Téléphone</th></tr></thead><tbody>
<tr><th scope="row">Un particulier inconnu</th><td>Accord préalable</td><td>Accord préalable, un an au plus</td></tr><tr><th scope="row">Un client particulier</th><td>Possible pour un produit semblable, avec refus simple et gratuit</td><td>Possible si l’appel concerne le contrat en cours ; sinon, accord préalable</td></tr><tr><th scope="row">Un professionnel</th><td>Possible si le message concerne son métier, avec refus simple</td><td>Possible, avec information et droit de refus</td></tr></tbody></table></div>
<p>Sources : {{prospection|CNIL pour les messages électroniques}}, {{tel|Service-Public pour le téléphone}}.</p>
<h2>Un accord valable</h2>
<p>La personne fait un geste clair : elle coche une case vide ou elle écrit « oui ». Une case déjà cochée ne vaut rien. Accepter les conditions de vente n’est pas accepter la publicité. L’accord doit être aussi simple à retirer qu’à donner.</p>
<div class="note"><p><b>Phrase à utiliser.</b> ☐ J’accepte de recevoir les nouvelles et les offres de [votre enseigne] par courriel. Je peux me désinscrire à tout moment par le lien présent dans chaque message.</p></div>
<p>Gardez la preuve : la date, le formulaire utilisé et la phrase affichée. Votre outil d’envoi le fait en général pour vous.</p>
<h2>L’exception pour vos clients</h2>
<p>Quelqu’un vous a acheté un vélo ? Vous pouvez lui proposer une révision par courriel sans case à cocher, à trois conditions : la vente a vraiment eu lieu, votre offre ressemble à son achat, et il a pu refuser au moment où il a donné son adresse, puis dans chaque message. Un compte créé sans achat ne suffit pas.</p>
<h2>Le téléphone, depuis le 11 août 2026</h2>
<p>La logique s’est inversée. Avant, un particulier devait s’inscrire sur Bloctel pour être tranquille. Bloctel a fermé, et c’est désormais au professionnel d’obtenir l’accord d’abord. Cet accord précise les produits concernés, vaut un an au plus et ne se renouvelle pas tout seul. Un contrat vendu lors d’un appel interdit n’est pas valable.</p>
<p>Quand l’appel est permis, il se fait du lundi au vendredi, de 10 h à 13 h et de 14 h à 20 h, hors jours fériés, sauf rendez-vous demandé par la personne.</p>
<h2>Ce que chaque message doit contenir</h2>
<ul><li>votre nom, sans déguisement ;</li><li>un moyen simple de dire non : lien de désinscription, ou STOP pour un SMS ;</li><li>un lien vers votre politique de confidentialité, au moins lors de la collecte de l’adresse.</li></ul>
<h2>Et les fichiers achetés ?</h2>
<p>Méfiance. Vous devez pouvoir prouver que chaque personne a accepté de recevoir des offres de partenaires, dont vous. Le vendeur du fichier promet souvent cette preuve sans pouvoir la montrer. Pour une petite entreprise locale, un panneau à la caisse et une case sur le devis donnent de bien meilleurs contacts.</p>
<h2>Combien de temps garder un abonné ?</h2>
<p>Jusqu’à ce qu’il se désinscrive, ou {{gescom|trois ans après son dernier contact}}. Une désinscription ne veut pas dire tout oublier : gardez l’adresse dans une {{opposition|liste d’opposition}} pour ne pas la réintégrer par erreur.</p>
<h2>Le risque</h2>
<p>La publicité non souhaitée est un motif régulier de plainte. Six des {{sanctions26|38 sanctions simplifiées}} prononcées par la CNIL de juin à octobre 2026 portaient sur la prospection commerciale.</p>`,
  src: ['prospection', 'tel', 'gescom', 'opposition', 'sanctions26']
},
{
  f: 'arnaque-rgpd', sc: 'arnaque', h1: 'Arnaque au RGPD : reconnaître un démarchage abusif', t: 'Arnaque au RGPD : reconnaître un faux démarchage',
  d: 'Courriers alarmants, faux organismes, « mise en conformité obligatoire sous 48 heures » : les signes, les bons réflexes et les questions à poser, à nous aussi.',
  court: 'Courriers alarmants, faux organismes, urgence inventée : les signes, les réflexes et les questions à poser, à nous aussi.',
  rep: 'Personne ne vous appelle au nom de la CNIL pour vous vendre une mise en conformité. Si l’on vous annonce une amende imminente, un organisme « mandaté par l’État » ou un certificat à acheter tout de suite, raccrochez. Aucun texte n’impose de payer un prestataire.',
  c: `<h2>À quoi ressemble l’arnaque ?</h2>
<p>La {{arnaques|CNIL et la répression des fraudes}} alertent depuis plusieurs années sur des sociétés qui appellent ou écrivent aux petites entreprises, avec un ton qui imite un service public. Certaines se disent mandatées par l’État : c’est faux. D’autres vendent très cher une simple documentation. D’autres encore cherchent surtout à obtenir des informations sur votre entreprise pour préparer une fraude.</p>
<h2>Les signes qui doivent vous arrêter</h2>
<ul><li>Un logo bleu, blanc, rouge, un nom proche d’une administration, un « numéro de dossier ».</li><li>Une date limite très courte et une amende chiffrée.</li><li>Une demande de paiement pour « éviter une procédure ».</li><li>Un certificat ou un label qui vous mettrait « en règle » d’un coup.</li><li>Des questions sur votre banque, vos mots de passe ou vos logiciels.</li><li>Un contrat à signer tout de suite, sans devis ni conditions.</li></ul>
<h2>Les bons réflexes</h2>
<ol><li>Ne payez rien et ne donnez aucune information au téléphone.</li><li>Demandez le nom exact et le SIRET, puis cherchez l’entreprise vous-même.</li><li>Parlez-en à votre comptable ou à votre organisation professionnelle.</li><li>Prévenez l’équipe, surtout la personne qui répond au téléphone.</li><li>Si vous avez signé, relisez le contrat. La CNIL rappelle que les entreprises de moins de cinq salariés bénéficient de protections du Code de la consommation pour les contrats signés hors établissement. Contactez la direction départementale de la protection des populations.</li></ol>
<h2>Comment la CNIL procède vraiment</h2>
<p>Elle ne vend rien et ne passe pas par un intermédiaire commercial. Un contrôle, une mise en demeure ou une demande d’explications viennent d’elle, par des voies que vous pouvez vérifier sur cnil.fr. Au moindre doute, appelez le numéro affiché sur son site, pas celui du courrier.</p>
<h2>Alors, faut-il payer quelqu’un ?</h2>
<p>Pas forcément. La CNIL met à disposition un {{registre|modèle de registre}}, des guides et des exemples de mentions, gratuitement. Avec du temps, une petite entreprise simple peut tout faire seule.</p>
<p>Payer peut se justifier dans deux cas. Pour gagner du temps : c’est ce que propose un service de rédaction comme le nôtre. Pour être accompagné : un délégué externe ou un avocat, si vous traitez beaucoup de données sensibles, si vous lancez un projet délicat ou si la CNIL vous a écrit.</p>
<h2>Les questions à nous poser, à nous aussi</h2>
<p>Vous avez raison d’être méfiant, y compris ici. Voici nos réponses aux questions que nous conseillons de poser à n’importe quel vendeur.</p>
<ul><li><b>Êtes-vous un service de l’État ?</b> Non. Nous sommes un service privé, sans lien avec la CNIL.</li><li><b>Me garantissez-vous d’être en règle ?</b> Non. Nous écrivons un dossier à partir de vos réponses. C’est vous qui appliquez, vérifiez et signez.</li><li><b>Puis-je voir avant de payer ?</b> Oui, le document complet s’affiche pendant que vous le remplissez.</li><li><b>Combien, et combien de fois ?</b> <span data-prix="complet">59 €</span>, une seule fois. Pas d’abonnement.</li><li><b>Que faites-vous de mes réponses ?</b> Elles restent dans votre navigateur.</li><li><b>Et si je me suis trompé ?</b> Vous êtes remboursé sur simple demande pendant 30 jours.</li></ul>
<p>Un vendeur sérieux répond à ces questions sans changer de sujet. Et il ne vous appelle pas pour vous faire peur.</p>`,
  src: ['arnaques', 'registre', 'dpo', 'sanctions']
}
  ];
};
