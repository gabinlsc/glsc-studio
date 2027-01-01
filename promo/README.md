# Film promotionnel StudioGLSC

> **Ces films citent l'ancienne offre (590 €, 29 € par mois).** Elle n'est plus vendue : ne pas les publier tels quels. Les anciens prix sont figés dans `promo/offres.js`, qui ne suit plus le site.

Film de 47 s (1920 × 1080, 30 i/s) construit comme une page web animée, puis enregistré image par image.

- `index.html`, `promo.css`, `promo.js` : la « scène ». `promo.js` ne contient aucune animation CSS : `render(t)` place tout à l'instant `t`, donc le rendu est identique à chaque passage (déterministe).
- `capture.mjs` : prend les écrans de téléphone **réels** (site et démos) dans `promo/img/`.
- `audio.py` : bande-son de synthèse (numpy), sans échantillon ni musique sous licence.
- `court.html`, `court.css`, `court.js` : film court (≈ 17 s), monté à part (quatre scènes lentes), pas une version accélérée du film complet.
- `render.mjs` : enregistre les images avec Chromium et assemble en MP4 avec ffmpeg.

```
CHROMIUM_PATH=… node promo/capture.mjs                 # écrans (à refaire si le site change)
python3 promo/audio.py                                  # bande-son → promo/audio/bande-son.wav
CHROMIUM_PATH=… node promo/render.mjs promo/dist/studioglsc-promo.mp4 --audio promo/audio/bande-son.wav
python3 promo/audio.py short                            # bande-son du film court
CHROMIUM_PATH=… node promo/render.mjs promo/dist/studioglsc-court.mp4 --audio promo/audio/bande-son-courte.wav --short   # + --vertical pour le 9:16
CHROMIUM_PATH=… node promo/render.mjs --frames 5,12.5,41 /tmp/controle   # images fixes pour vérifier
```

Pour changer un texte, un prix ou une durée : modifier `index.html` / `promo.js` (les instants des scènes sont dans l'objet `T`, les coupes de la musique dans `audio.py`). Les prix des films sont dans `promo/offres.js`.

## Spots verticaux (`spot/`)

Dessins animés 1080 × 1920, 30 i/s, pour Instagram, TikTok et YouTube Shorts, conçus pour tourner en boucle.

| Spot | Fichier | Durée | L'idée |
|---|---|---|---|
| `fuite` | `fuite.js` | 30 s | « Ça fuit. » : 23 h 47, un robinet explose |
| `chameau` | `chameau.js` | 20 s | Le bouche-à-oreille : des gâteaux aux chameaux |
| `ouvert` | `ouvert.js` | 20 s | « Vous êtes ouvert ? », au bain, au mariage, sur la Lune |
| `dino` | `dino.js` | 20 s | Votre vieux site est un dinosaure : il rame, il plante |
| `cookies` | `cookies.js` | 18 s | Une boutique qui se comporte comme certains sites |
| `neveu` | `neveu.js` | 18 s | « Mon neveu va me faire le site », de 2019 à 2319 |
| `pigeon` | `pigeon.js` | 18 s | Pour vous contacter : pigeon, bouteille, signaux de fumée… ou un bouton |
| `alien` | `alien.js` | 19 s | Quatre galaxies pour un croissant, et c’est fermé |
| `camion` | `camion.js` | 18 s | Une adresse web si longue que le camion n’en finit pas |
| `voyante` | `voyante.js` | 18 s | Sans site, il faut être devin |
| `chat` | `chat.js` | 17,5 s | Le chat pousse les boutons du site hors de la table |
| `escargot` | `escargot.js` | 19 s | Votre site contre un escargot |
| `yeti` | `yeti.js` | 18,5 s | La boutique que certains disent avoir vue |
| `fantome` | `fantome.js` | 18 s | Sans site, sur internet, vous êtes un fantôme |

`atelier.js` contient les outils et les personnages communs ; chaque spot dessine l'instant `t`, toujours à l'identique. Les bandes-son sont synthétisées par `audio.py`. Les prix viennent de `promo/offres.js`.

```
python3 -I promo/spot/audio.py dino promo/dist/dino.wav
CHROMIUM_PATH=… node promo/spot/render.mjs promo/dist/dino.mp4 --spot dino --audio promo/dist/dino.wav
CHROMIUM_PATH=… node promo/spot/render.mjs --frames 1.7,5,9,13 planche.jpg --spot dino   # images de contrôle
```
