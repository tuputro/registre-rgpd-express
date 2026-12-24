/* Réglages du site. Remplir editeur avant l'ouverture, puis : node tools/lancer.mjs https://domaine.fr */
window.CONFIG = {
  id: 'registre-rgpd', marque: 'Registre RGPD Express', url: '',
  lancement: false,
  editeur: { nom: '', statut: '', siret: '', adresse: '', email: '', telephone: '', directeur: '' },
  hebergeur: { nom: 'GitHub, Inc.', adresse: '88 Colin P Kelly Jr St, San Francisco, CA 94107, États-Unis' },
  offres: [{ id: 'complet', nom: 'Dossier RGPD complet', prix: 59, description: 'Votre dossier PDF, la politique de confidentialité en PDF, page web et texte, le registre en tableur. Modifiable et téléchargeable pendant 12 mois.' }]
};
