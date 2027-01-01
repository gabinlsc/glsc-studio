// Petits outils HTML communs au gabarit et aux pages.
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Typographie française : espace insécable avant ? ! : ; » % €, après «, dans les nombres et entre un nombre et son unité.
export const insecable = (t) => t
  .replace(/(?<=\d) (?=\d{3}(?!\d)|€|h\b|heures|pages|minutes|min\b|mois|ans?\b|Mo\b)/g, '\u00a0')
  .replace(/ (?=[?!:;»%€](?:[\s.,)]|$))/g, '\u00a0')
  .replace(/« /g, '«\u00a0');
// Appliquée au texte d'une page, jamais aux balises, aux scripts ni aux styles.
export const typographie = (html) => html
  .split(/(<script[\s\S]*?<\/script>|<[^>]+>)/)
  .map((bout, i) => (i % 2 ? bout : insecable(bout)))
  .join('');

export const dateFr = (iso) => new Date(iso + 'T12:00:00Z').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).replace(/^1 /, '1er ');
export const slugify = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const questions = (faq) => `<div class="questions">${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>`;
