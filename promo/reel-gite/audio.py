# Bande-son du reel n° 4, entièrement synthétisée : aucune musique ni échantillon sous licence.
#   python3 promo/reel-gite/audio.py  →  promo/audio/reel-gite.wav
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from sons import *
D, B, C = 27.6, .6, 10.2
N = int(SR * D); mus = np.zeros((N, 2)); fx = np.zeros((N, 2)); duck = np.ones(N)
def frappe(t0, g=1.):
    put(mus, kick(), t0, .85 * g); i = int(t0 * SR); n = min(N - i, int(.3 * SR)); duck[i:i + n] = np.minimum(duck[i:i + n], 1 - .6 * np.exp(-np.arange(n) / SR * 11))
def clac(): t = T(.18); return bruit(.18, 900, 5000) * np.exp(-t * 60) + .7 * np.sin(2 * np.pi * 130 * t) * np.exp(-t * 28) + .25 * np.sin(2 * np.pi * 2100 * t) * np.exp(-t * 34)
def cordes(m, d=1.1):  # corde pincée (Karplus-Strong)
    p = int(SR / hz(m)); buf = rng.uniform(-1, 1, p); n = int(SR * d); x = np.zeros(n); x[:p] = buf
    for a in range(p, n, p): b = x[a - p:a]; y = .497 * (b + np.roll(b, 1)); x[a:a + p] = y[:len(x[a:a + p])]
    return x * np.minimum(1, (d - T(d)[:n]) * 12) * .8

# 1 · nuit : la mineur, lent, la mer en fond
for d0 in np.arange(0, D, 4.5): put(fx, bruit(5.5, 120, 1400) * np.sin(np.pi * T(5.5) / 5.5) ** 2, d0 - 0, .13 if d0 < 9 else .05, .3 * (-1) ** int(d0))
for k in range(15):
    t0 = k * B
    if k % 4 == 0: put(mus, nappe(((57, 60, 64), (53, 57, 60), (50, 57, 65), (52, 56, 62))[k // 4], min(4 * B, 9 - t0)), t0, .26); put(mus, basse((33, 29, 26, 28)[k // 4], 1.1), t0, .4)
    if k % 2 == 0: frappe(t0, .6)
    else: put(mus, clap(), t0, .13)
    put(mus, hat(.03), t0 + B / 2, .09, .3)
    for j in (0, 1): put(mus, pince(((57, 60, 64, 69), (53, 57, 60, 65), (50, 57, 65, 62), (52, 56, 62, 64))[k // 4][(k * 2 + j) % 4] + 12, .6, 5), t0 + j * B / 2, .12, -.4 + .8 * j)
# 2 · le phare : contacteur, faisceau, éclat
put(fx, clac(), 9.3, .8); put(fx, clac(), 9.45, .6); t = T(.9); put(fx, np.sin(2 * np.pi * 110 * t) * np.minimum(1, t * 20) * t, 9.3, .18)
t = T(.75); put(fx, bruit(.75, 500, 9000) * (t / .75) ** 3, 9.45, .6); put(fx, np.sin(2 * np.pi * np.cumsum(220 + 700 * (t / .75) ** 2) / SR) * (t / .75) ** 2, 9.45, .16)
put(fx, coup(), C, .85); put(fx, bruit(1.6, 3000, 14000) * np.exp(-T(1.6) * 3), C, .3)
# 3 · jour : ré majeur, cordes pincées et danse
ACC = [(62, 66, 69, 74), (59, 62, 66, 71), (55, 59, 62, 67), (57, 61, 64, 69)]; BAS = [38, 35, 31, 33]; MEL = (0, 2, 3, 2, 1, 3, 2, 1)
for k in range(22):
    t0 = C + k * B; c = k // 2 % 4 if k < 16 else (0, 2, 3)[(k - 16) // 2]; frappe(t0)
    if k % 2: put(mus, clap(), t0, .36)
    for h in range(4): put(mus, hat(.03 if h != 2 else .08), t0 + h * B / 4, (.08, .05, .14, .06)[h], .3)
    for h, g in ((0, .36), (.5, .32), (.75, .26)): put(mus, basse(BAS[c] + (12 if h == .75 else 0), .24), t0 + h * B, g)
    for h in range(4): put(mus, cordes(ACC[c][MEL[(k * 4 + h) % 8]] + (12 if h == 1 else 0), .7), t0 + h * B / 4, .17, (-.5, .4, -.2, .5)[h])
    if k % 2 == 0: put(mus, nappe(ACC[c], 2 * B), t0, .1)
for i, m in enumerate((38, 50, 57, 62, 66, 69, 74)): put(mus, cordes(m, 3), 23.4 + i * .03, .2, -.5 + i / 6)
put(mus, nappe((50, 57, 62, 66, 69), 4), 23.4, .2); frappe(23.4); put(mus, basse(26, 1.6), 23.4, .4)
for k in range(6): put(mus, cordes((74, 78, 81, 78, 86, 81)[k], 1), 24 + k * B, .14, (-.4, .4)[k % 2])
# 4 · bruitages, calés sur gite.js
for i in range(16): put(fx, tic(), .02 + i * .078 + rng.uniform(-.01, .01), .24 + .1 * rng.random())
for a in (3.15, 3.75, 4.35): put(fx, tap(), a, .6); put(fx, pop(300, 170), a, .35)
put(fx, pop(420, 760), 6.2, .45, .15); put(fx, pop(700, 420), 7.45, .3)
for i in range(14): put(fx, tic(), 6.75 + i * .05, .16)
for a in (2.85, 5.7, 15.3, 15.75, 17.4): put(fx, tap(), a, .55)
for m, a in ((81, 15.33), (86, 15.78), (81, 17.52), (86, 17.62), (90, 17.72)): put(fx, cloche(m), a, .18)
for a in (2.95, 5.8, 8, 8.95, 11.7, 12.7, 13.7, 14.7, 16.4, 19.75, 21.55, 23.35): put(fx, souffle(.36), a - .05, .16)
put(fx, coup(), 19.8, .45)
ecrire(mus * duck[:, None] * .8 + fx, 'reel-gite.wav')
