# Spots verticaux StudioGLSC (`spot/`)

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

`atelier.js` contient les outils et les personnages communs ; chaque spot dessine l'instant `t`, toujours à l'identique. Les bandes-son sont synthétisées par `audio.py`. Le prix vient de `promo/offres.js`, généré par `node tools/build-site.mjs` : s'il change, refaire les vidéos.

```
python3 -I promo/spot/audio.py dino promo/dist/dino.wav
CHROMIUM_PATH=… node promo/spot/render.mjs promo/dist/dino.mp4 --spot dino --audio promo/dist/dino.wav
CHROMIUM_PATH=… node promo/spot/render.mjs --frames 1.7,5,9,13 planche.jpg --spot dino   # images de contrôle
```
