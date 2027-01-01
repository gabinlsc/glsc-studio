// Source unique des prix. Pour changer un prix : le modifier ici, lancer `node tools/build-site.mjs` (pages, CGV et données structurées suivent),
// puis `node tools/build-brand.mjs partage` (image de partage) et refaire les vidéos (promo/README.md).
const NB = '\u00a0';
export const eur = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, NB) + NB + '€';

// L'offre : un abonnement mensuel, 12 mois minimum, puis libre. Le client garde son site après la première année.
// `produits` : mis en ligne par le studio (boutique) ; `minutes` : petites modifications par mois ; `heure` : travail au-delà, sur devis.
export const ABO = { site: 49, boutique: 99, mois: 12, pages: 5, produits: 20, minutes: 30, heure: 45 };

// Jetons des textes : {{site}}, {{boutique}}, {{anSite}}…
export const T = { site: eur(ABO.site), boutique: eur(ABO.boutique), anSite: eur(ABO.site * ABO.mois), anBoutique: eur(ABO.boutique * ABO.mois), pages: String(ABO.pages), produits: String(ABO.produits), minutes: String(ABO.minutes), heure: eur(ABO.heure) };
