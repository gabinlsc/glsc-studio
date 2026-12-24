# Bande-son du reel n° 2, entièrement synthétisée : aucune musique ni échantillon sous licence.
#   python3 promo/reel-coiffeur/audio.py  →  promo/audio/reel-coiffeur.wav
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from sons import *
D, B = 27, .6
N = int(SR * D); mus = np.zeros((N, 2)); fx = np.zeros((N, 2)); duck = np.ones(N)
def frappe(t0, g=1.):
    put(mus, kick(), t0, .85 * g); i = int(t0 * SR); n = min(N - i, int(.3 * SR)); duck[i:i + n] = np.minimum(duck[i:i + n], 1 - .6 * np.exp(-np.arange(n) / SR * 11))
def ciseau():
    t = T(.2); lame = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * d) for f, d in ((3150, 30), (4720, 38), (6890, 46))) / 3
    x = .5 * lame + bruit(.2, 2500, 12000) * (np.exp(-t * 55) + .9 * np.exp(-np.abs(t - .085) * 220)); return x
def tonalite(): t = T(.75); return (np.sin(2 * np.pi * 440 * t) + .3 * np.sin(2 * np.pi * 880 * t)) * np.minimum(1, t * 90) * np.minimum(1, (.75 - t) * 60)

# 1 · avant : ré mineur, feutré ; la musique s'arrête quand elle appelle ailleurs
for k in range(14):
    t0 = k * B
    if k % 2 == 0: frappe(t0, .7)
    else: put(mus, clap(), t0, .14)
    put(mus, hat(.03), t0 + B / 2, .1, .3); put(mus, basse((38, 38, 34, 33)[k // 4 % 4], .5), t0 + (.3 if k % 2 else 0), .3)
    for j, n in enumerate(((62, 69), (65, 69), (62, 70), (65, 67))[k % 4]): put(mus, pince(n, .45, 8), t0 + j * B / 2, .14, -.35 + .7 * j)
put(fx, tonalite(), 8.3, .1)
# 2 · deux coups de ciseaux, puis la coupe
for a, g in ((9.0, .5), (9.3, .6), (9.6, .85)): put(fx, ciseau(), a, g)
put(fx, coup(), 9.6, .8); put(fx, souffle(.8), 9.6, .3)
# 3 · après : fa majeur, dansant
ACC = [(65, 69, 72, 76), (62, 65, 69, 72), (58, 62, 65, 69), (60, 64, 67, 72)]; BAS = [29, 38, 34, 36]
for k in range(22):
    t0 = 9.6 + k * B; c = k // 2 % 4; frappe(t0)
    if k % 2: put(mus, clap(), t0, .36)
    for h in range(4): put(mus, hat(.03 if h != 2 else .08), t0 + h * B / 4, (.08, .05, .15, .05)[h], .3)
    for h, g in ((.25, .3), (.5, .36), (.75, .28)): put(mus, basse(BAS[c] + (12 if h == .5 else 0), .2), t0 + h * B, g)
    for h, g in ((.5, .15), (.75, .1)):
        for n in ACC[c]: put(mus, pince(n, .28, 11), t0 + h * B, g * .6, (n % 5 - 2) / 5)
    put(mus, pince(ACC[c][(k * 3) % 4] + 12, .5, 6), t0, .11, -.4); put(mus, pince(ACC[c][(k * 3 + 1) % 4] + 12, .5, 6), t0 + .75 * B, .09, .4)
    if k % 2 == 0: put(mus, nappe(ACC[c], 2 * B), t0, .09)
for m in (41, 53, 60, 65, 69, 76): put(mus, nappe((m,), 4), 22.8, .055); put(mus, pince(m + 12, 1.8, 1.5), 22.8, .11)
frappe(22.8); put(mus, basse(29, 1.6), 22.8, .4)
for k in range(6): put(mus, pince((77, 81, 84, 81, 88, 84)[k], .7, 4), 23.4 + k * B, .1, (-.4, .4)[k % 2])
# 4 · bruitages, calés sur coiffeur.js
for i in range(12): put(fx, tic(), .02 + i * .103 + rng.uniform(-.01, .01), .26 + .1 * rng.random())
put(fx, pop(500, 800), 1.5, .3); put(fx, pop(420, 760), 6.2, .45, .15); put(fx, pop(700, 420), 7.45, .3)
for a in (3.2, 3.85, 4.5): put(fx, tap(), a, .6); put(fx, pop(300, 170), a, .35)
for i in range(14): put(fx, tic(), 6.75 + i * .05, .16)
for a in (2.85, 5.7, 12, 12.6, 13.8, 16.3, 16.6, 17, 17.85): put(fx, tap(), a, .5)
for m, a in ((84, 12.03), (88, 12.63), (81, 17.95), (88, 18.05), (93, 18.15)): put(fx, cloche(m), a, .18)
for a in (2.95, 5.8, 8.1, 11.1, 13.2, 14.7, 15.9, 17.3, 19.15, 20.95, 22.75): put(fx, souffle(.36), a - .05, .16)
put(fx, coup(), 19.2, .45)
ecrire(mus * duck[:, None] * .8 + fx, 'reel-coiffeur.wav')
