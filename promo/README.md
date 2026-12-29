# Film promotionnel StudioGLSC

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

Pour changer un texte, un prix ou une durée : modifier `index.html` / `promo.js` (les instants des scènes sont dans l'objet `T`, les coupes de la musique dans `audio.py`). Les prix des films suivent le site : ils sont lus dans `assets/offres.js`, généré par `node tools/build-site.mjs` depuis `tools/content/offres.mjs`. Après un changement de prix, relancer le build puis refaire les films.

## Reel Instagram

`reel/` contient un reel vertical de 29,5 s : une table de quatre perdue faute de site, puis la même soirée rejouée avec un site. Le restaurant et la conversation sont fictifs ; les écrans sont ceux des vraies démos.

```
CHROMIUM_PATH=… node promo/reel/capture.mjs             # écrans (heure figée sur celle de l'histoire)
python3 promo/reel/audio.py                             # bande-son → promo/audio/reel.wav
CHROMIUM_PATH=… node promo/reel/render.mjs promo/dist/reel.mp4 --audio promo/audio/reel.wav
```

Le prix et le délai affichés à la fin sont écrits dans `reel/index.html` : à corriger si l'offre Express change.

### Reel n° 2 : coiffeur

`reel-coiffeur/` (27 s) reprend le style et le rendu du premier. Le salon est fictif, et la vidéo porte la mention « Concept ». `sons.py` contient les instruments communs aux deux bandes-son.

```
CHROMIUM_PATH=… node promo/reel-coiffeur/capture.mjs
python3 promo/reel-coiffeur/audio.py
CHROMIUM_PATH=… node promo/reel/render.mjs promo/dist/reel-coiffeur.mp4 --audio promo/audio/reel-coiffeur.wav --reel reel-coiffeur
```

### Reel n° 3 : artisan

`reel-artisan/` (27 s). Aucune démo du site ne parle de plomberie : `reel-artisan/site/` est une page « concept » créée pour le film (entreprise, tarifs et avis fictifs), réalisable dans l'offre Express.

```
CHROMIUM_PATH=… node promo/reel-artisan/capture.mjs
python3 promo/reel-artisan/audio.py
CHROMIUM_PATH=… node promo/reel/render.mjs promo/dist/reel-artisan.mp4 --audio promo/audio/reel-artisan.wav --reel reel-artisan
```

### Reel n° 4 : gîte

`reel-gite/` (27,6 s), avec les écrans réels de la démo Ty Mor (gîte fictif, mention « Concept » à l'image).

```
CHROMIUM_PATH=… node promo/reel-gite/capture.mjs
python3 promo/reel-gite/audio.py
CHROMIUM_PATH=… node promo/reel/render.mjs promo/dist/reel-gite.mp4 --audio promo/audio/reel-gite.wav --reel reel-gite
```
