#!/usr/bin/env bash
# Photos des démos : Unsplash (licence Unsplash : usage commercial libre, sans mention obligatoire), recadrées et converties en webp.
#   bash tools/build-demo-photos.sh        → demos/<démo>/img/*.webp
# Puis : python3 tools/build-demo-avant.py (la façade « avant » de l'artisan), et node tools/build-demo-thumbs.mjs (les vitrines).
set -euo pipefail
cd "$(dirname "$0")/.."
photo() { # démo/nom identifiant largeur hauteur qualité
  curl -sf --retry 3 -o "demos/${1%/*}/img/${1#*/}.webp" "https://images.unsplash.com/photo-$2?w=$3&h=$4&fit=crop&crop=${6:-entropy}&fm=webp&q=$5" && echo "$1"
}
while read -r l; do [ -n "$l" ] && photo $l & done <<'LISTE'
restaurant/hero 1559737558-2f5a35f4523b 1100 1100 72 center
restaurant/terrasse 1559339352-11d035aa65de 1300 780 60 center
restaurant/plat 1467003909585-2f8a72700288 800 900 70 bottom
coiffeur/hero 1522337360788-8b13dee7a37e 1700 1130 74 center
coiffeur/hero-mobile 1522337360788-8b13dee7a37e 800 900 72 center
coiffeur/salon 1521590832167-7bcbfaa6381f 1500 900 68 center
coiffeur/brushing 1580618672591-eb180b1a973f 900 1000 68 center
btp/hero 1513467535987-fd81bc7d62f8 1700 1100 68 center
btp/hero-mobile 1513467535987-fd81bc7d62f8 900 800 66 right
btp/charpente 1589939705384-5185137a7f0f 1300 900 66 center
btp/apres 1570129477492-45c003edd2be 1400 784 56 center
gite/hero 1449844908441-8829872d2607 1800 1118 52 center
gite/hero-mobile 1449844908441-8829872d2607 820 1400 66 right
gite/salon 1502672260266-1c1ef2d93688 1000 1000 66 center
gite/chambre 1540518614846-7eded433c457 1000 700 66 center
gite/cuisine 1484154218962-a197022b5858 1000 700 66 center
gite/plage 1473116763249-2faaef81ccda 1400 900 68 center
photographe/aube 1439405326854-014607f694d7 1600 1066 74 center
photographe/brume 1500534314209-a25ddb2bd429 1000 1400 74 center
photographe/maree-basse 1473116763249-2faaef81ccda 1600 1036 74 center
photographe/ecume 1505118380757-91f5f5632de0 1000 1500 72 center
photographe/crique 1510414842594-a61c69b5ae57 1400 933 52 center
photographe/lande 1470071459604-3b5ec3a7fe05 1600 960 62 center
photographe/moisson 1500382017468-9049fed747ef 1600 900 72 center
photographe/calme 1468581264429-2548ef9eb732 1600 1066 74 center
club/hero 1516450360452-9312f5e86fc7 1800 1200 58 center
club/hero-mobile 1516450360452-9312f5e86fc7 900 1500 66 center
club/platines 1470225620780-dba8ba36b745 1200 900 66 center
club/foule 1540039155733-5bb30b53aa14 1600 900 64 center
LISTE
wait
