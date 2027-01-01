// Pages « sites pour … » : un contenu propre à chaque métier. Une idée par ligne, des mots simples.
// points : ce qu'on met sur le site [titre, phrase] ; faq : [question, réponse] ; related : articles de blog.mjs.
export const METIERS = [
  {
    slug: 'artisans-btp', name: 'Artisans du bâtiment', short: 'Plombiers, électriciens, couvreurs, maçons, peintres', h1: 'Site internet pour artisan',
    title: 'Site internet pour artisan du bâtiment',
    desc: 'Site internet pour plombier, électricien, couvreur, maçon ou peintre en Bretagne : téléphone, photos de chantiers, zone. {{site}} par mois, un an minimum.',
    points: [
      ['Votre numéro', 'En haut de chaque page. On appuie, ça appelle.'],
      ['Votre zone', 'Les communes où vous vous déplacez.'],
      ['Vos chantiers', 'Une dizaine de photos suffit.'],
      ['Vos garanties', 'Assurance décennale, labels, années de métier.'],
      ['Une demande de devis', 'Nom, téléphone, travaux à faire.'],
      ['Vos mentions légales', 'SIRET, adresse, assurance.'],
    ],
    faq: [
      ['Je n’ai pas de photos. C’est grave ?', 'Non. Vous pouvez en prendre avec votre téléphone, je vous dis lesquelles.'],
      ['J’ai déjà du bouche-à-oreille. Un site sert à quoi ?', 'Les gens vérifient souvent sur internet avant d’appeler. Le site leur donne votre numéro et montre votre travail.'],
    ],
    related: ['que-mettre-sur-un-site-artisan', 'cout-site-vitrine-artisan'],
  },
  {
    slug: 'commercants', name: 'Commerçants', short: 'Boutiques, cavistes, fleuristes, librairies', h1: 'Site internet pour commerçant',
    title: 'Site internet pour commerçant et boutique',
    desc: 'Site internet pour boutique, caviste, fleuriste ou librairie en Bretagne : horaires, adresse, produits. {{site}} ou {{boutique}} par mois, un an minimum.',
    points: [
      ['Vos horaires', 'Avec les congés et les jours fériés.'],
      ['Votre adresse', 'Et l’itinéraire en un clic.'],
      ['Vos produits', 'Quelques belles photos.'],
      ['Vos nouveautés', 'Arrivages, promotions, animations.'],
      ['Votre numéro', 'Pour demander si un article est en stock.'],
      ['La vente en ligne', 'Avec une boutique, à {{boutique}} par mois, un an minimum.'],
    ],
    faq: [
      ['Dois-je vendre en ligne ?', 'Pas forcément. Un site simple suffit pour faire venir les gens en boutique.'],
      ['Qui change les horaires ?', 'Moi. Vous m’appelez ou vous m’écrivez. C’est compris.'],
    ],
    related: ['site-vitrine-ou-reseaux-sociaux', 'informations-que-vos-clients-cherchent'],
  },
  {
    slug: 'restauration', name: 'Restaurants et bars', short: 'Restaurants, crêperies, bars, traiteurs', h1: 'Site internet pour restaurant',
    title: 'Site internet pour restaurant, bar et traiteur',
    desc: 'Site internet pour restaurant, crêperie, bar ou traiteur en Bretagne : carte, horaires, réservation par téléphone. {{site}} par mois, un an minimum.',
    points: [
      ['Votre carte', 'Lisible sur un téléphone, sans zoomer.'],
      ['Vos horaires', 'Midi, soir et jour de repos.'],
      ['La réservation', 'Par téléphone ou par WhatsApp.'],
      ['Vos photos', 'La salle, la terrasse, deux ou trois plats.'],
      ['L’accès', 'Adresse, parking, accès en fauteuil.'],
      ['Les allergènes', 'L’information est obligatoire en restauration.'],
    ],
    faq: [
      ['Ma carte change souvent. Comment faire ?', 'Vous m’envoyez une photo de la nouvelle carte et je la mets en ligne.'],
      ['Et si j’utilise déjà un outil de réservation ?', 'On ajoute un bouton vers cet outil.'],
    ],
    related: ['informations-que-vos-clients-cherchent', 'site-rapide-mobile'],
  },
  {
    slug: 'sante-bien-etre', name: 'Santé et bien-être', short: 'Kinés, ostéopathes, sophrologues, coachs', h1: 'Site internet pour cabinet',
    title: 'Site internet pour professionnel de santé',
    desc: 'Site internet pour kiné, ostéopathe, sophrologue ou coach en Bretagne : présentation, séances, accès, rendez-vous. {{site}} par mois, un an minimum.',
    points: [
      ['Votre présentation', 'Une photo, votre parcours, vos diplômes.'],
      ['Vos séances', 'Ce que vous faites, combien de temps ça dure.'],
      ['Le rendez-vous', 'Par téléphone, ou vers votre agenda en ligne.'],
      ['L’accès', 'Adresse, parking, accès en fauteuil.'],
      ['Vos tarifs', 'Et les moyens de paiement.'],
      ['La discrétion', 'Aucune question de santé dans le formulaire.'],
    ],
    faq: [
      ['Puis-je écrire ce que je veux ?', 'Non, certaines professions ont des règles sur la publicité. Vérifiez auprès de votre ordre avant la mise en ligne.'],
      ['J’utilise déjà un agenda en ligne. On le garde ?', 'Oui. Un bouton y mène depuis le site.'],
    ],
    related: ['mentions-legales-site-professionnel', 'informations-que-vos-clients-cherchent'],
  },
  {
    slug: 'beaute', name: 'Coiffure et beauté', short: 'Coiffeurs, barbiers, esthéticiennes, ongleries', h1: 'Site internet pour salon',
    title: 'Site internet pour salon de coiffure et institut',
    desc: 'Site internet pour coiffeur, barbier, esthéticienne ou onglerie en Bretagne : photos, tarifs, horaires, rendez-vous. {{site}} par mois, un an minimum.',
    points: [
      ['Vos réalisations', 'Vos meilleures photos.'],
      ['Vos tarifs', 'Les prestations principales.'],
      ['Le rendez-vous', 'Par téléphone, ou vers votre outil de réservation.'],
      ['Votre salon', 'Le lieu et l’équipe.'],
      ['Vos horaires', 'Et l’adresse, avec l’itinéraire.'],
      ['Votre Instagram', 'Un lien vers vos dernières photos.'],
    ],
    faq: [
      ['Puis-je montrer mes clientes et mes clients ?', 'Oui, si ces personnes sont d’accord.'],
      ['Mes tarifs changent. Comment faire ?', 'Vous me les envoyez et je les mets à jour. C’est compris.'],
    ],
    related: ['site-vitrine-ou-reseaux-sociaux', 'site-rapide-mobile'],
  },
  {
    slug: 'associations-clubs', name: 'Associations et clubs', short: 'Clubs de sport, associations culturelles, collectifs', h1: 'Site internet pour association',
    title: 'Site internet pour association et club',
    desc: 'Site internet pour club de sport, association culturelle ou collectif en Bretagne : horaires, inscriptions, événements. {{site}} par mois, un an minimum.',
    points: [
      ['Les horaires', 'Jour par jour, avec le lieu.'],
      ['L’inscription', 'Le prix, les papiers à fournir.'],
      ['Les événements', 'Les prochaines dates.'],
      ['Le contact', 'Une adresse et un numéro qui restent, même si le bureau change.'],
      ['Des photos', 'Avec l’accord des membres, et des parents pour les enfants.'],
      ['Les documents', 'Fiche d’inscription, règlement.'],
    ],
    faq: [
      ['Qui met le site à jour ?', 'Moi. Un membre du bureau m’envoie les changements.'],
      ['Peut-on payer l’adhésion en ligne ?', 'Oui, avec un lien vers un service d’adhésion, ou avec une boutique à {{boutique}} par mois, un an minimum.'],
    ],
    related: ['cout-site-vitrine-artisan', 'site-rapide-mobile'],
  },
];
