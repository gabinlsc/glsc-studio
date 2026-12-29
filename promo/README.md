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

## Spot vertical « Ça fuit. » (`spot/`)

Dessin animé de 30 s (1080 × 1920, 30 i/s) pour Instagram, TikTok et YouTube Shorts, conçu pour tourner en boucle. Tout est dessiné sur un canvas par `spot/spot.js` (`render(t)`, déterministe) et la bande-son est synthétisée par `spot/audio.py`. Les prix viennent de `assets/offres.js`, les dessins de métiers de `assets/apercu.js`.

```
python3 -I promo/spot/audio.py promo/dist/ca-fuit.wav
CHROMIUM_PATH=… node promo/spot/render.mjs promo/dist/studioglsc-ca-fuit.mp4 --audio promo/dist/ca-fuit.wav
CHROMIUM_PATH=… node promo/spot/render.mjs --frames 2.5,9,15,24,28 planche.jpg   # images de contrôle
```
