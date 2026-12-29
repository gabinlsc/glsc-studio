# Bande-son du reel n° 3, entièrement synthétisée : aucune musique ni échantillon sous licence.
#   python3 promo/reel-artisan/audio.py  →  promo/audio/reel-artisan.wav
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from sons import *
D, B = 27, .6
N = int(SR * D); avant = np.zeros((N, 2)); mus = np.zeros((N, 2)); fx = np.zeros((N, 2)); duck = np.ones(N)
def frappe(bus, t0, g=1.):
    put(bus, kick(), t0, .85 * g); i = int(t0 * SR); n = min(N - i, int(.3 * SR)); duck[i:i + n] = np.minimum(duck[i:i + n], 1 - .6 * np.exp(-np.arange(n) / SR * 11))
def goutte(f=900): t = T(.16); return np.sin(2 * np.pi * (f * t + f * 4.5 * t ** 2)) * np.exp(-t * 32) * np.minimum(1, t * 700)
def tonalite(d, f=440): t = T(d); return (np.sin(2 * np.pi * f * t) + .25 * np.sin(4 * np.pi * f * t)) * np.minimum(1, t * 90) * np.minimum(1, (d - t) * 60)
def grince(): t = T(.2); f = 620 + 260 * np.sin(np.pi * t / .2) + 40 * np.sin(2 * np.pi * 47 * t); return np.tanh(2.5 * np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.sin(np.pi * t / .2) ** 1.5 * (.6 + .4 * np.sin(2 * np.pi * 61 * t))
def grave(x, fc): F = np.fft.rfft(x, axis=0); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(F / (1 + (f / fc) ** 4)[:, None], len(x), axis=0)

# 1 · avant : sol mineur ; la musique s'étouffe à mesure que l'eau monte
for k in range(15):
    t0 = k * B; c = k // 4 % 4
    if k % 2 == 0: frappe(avant, t0, .75)
    else: put(avant, clap(), t0, .22)
    for h in (0, .5): put(avant, hat(.03), t0 + h * B, .1, .3)
    for h in (0, .75): put(avant, basse((31, 31, 27, 26)[c], .32), t0 + h * B, .32)
    for j, n in enumerate(((55, 62, 58), (62, 58, 65), (55, 63, 58), (62, 57, 66))[c if k % 4 != 3 else 1]): put(avant, pince(n + 12, .4, 9), t0 + j * B / 3, .13, -.4 + .4 * j)
tt = np.arange(N) / SR; noye = np.clip((tt - 2.5) / 6, 0, 1)[:, None] ** .8
avant = avant * (1 - noye) + grave(avant, 330) * noye * 1.25; avant[tt > 9.25] = 0
# 2 · gouttes de plus en plus rapprochées (comme GOUTTES dans artisan.js), vanne, vidange
for i, g in enumerate((.25, 1.45, 2.65, 3.7, 4.6, 5.4, 6.1, 6.7, 7.2, 7.65, 8.05, 8.4, 8.7)): put(fx, goutte(700 + (i * 137) % 420), g + .84 - .022 * i, .42, -.6)
put(fx, bruit(.9, 90, 700) * np.sin(np.pi * T(.9) / .9), 8.75, .6)
for a in (9.15, 9.4): put(fx, grince(), a, .2)
put(fx, coup(), 9.6, .9); put(fx, tap(), 9.6, .9)
t = T(1.15); put(fx, bruit(1.15, 150, 1800) * np.minimum(1, t * 12) * (1 - t / 1.15) ** 1.2 * (.65 + .35 * np.sin(2 * np.pi * (9 * t + 9 * t ** 2))), 9.65, .55)
for i in range(16): put(fx, goutte(300 + rng.random() * 700), 9.7 + i * .06, .2, rng.uniform(-.7, .7))
# 3 · après : si bémol majeur, franc
ACC = [(58, 62, 65, 69), (55, 58, 62, 65), (51, 58, 62, 67), (53, 57, 60, 65)]; BAS = [34, 31, 27, 29]
for k in range(22):
    t0 = 9.6 + k * B; c = k // 4 % 4; frappe(mus, t0)
    if k % 2: put(mus, clap(), t0, .38)
    if k % 4 == 3: frappe(mus, t0 + .5 * B, .55)
    for h in range(4): put(mus, hat(.03 if h != 2 else .07), t0 + h * B / 4, (.09, .05, .14, .06)[h], .3)
    for h, g in ((0, .38), (.375, .28), (.75, .32)): put(mus, basse(BAS[c] + (12 if h == .375 else 0), .22), t0 + h * B, g)
    for h, g in ((0, .11), (.375, .13), (.75, .11)):
        for n in ACC[c]: put(mus, pince(n + 12, .3, 10), t0 + h * B, g * .6, (n % 5 - 2) / 5)
    if k % 4 == 0: put(mus, nappe(ACC[c], min(4 * B, 22.8 - t0)), t0, .1)
for m in (46, 58, 62, 65, 70, 74): put(mus, nappe((m,), 4), 22.8, .055); put(mus, pince(m + 12, 1.8, 1.5), 22.8, .11)
frappe(mus, 22.8); put(mus, basse(34, 1.6), 22.8, .4)
for k in range(6): put(mus, pince((74, 77, 82, 77, 86, 82)[k], .7, 4), 23.4 + k * B, .1, (-.4, .4)[k % 2])
# 4 · bruitages, calés sur artisan.js
for i in range(17): put(fx, tic(), .02 + i * .074 + rng.uniform(-.01, .01), .24 + .1 * rng.random())
for a in (3.15, 3.75, 4.35): put(fx, tap(), a, .6); put(fx, pop(300, 170), a, .35)
put(fx, tonalite(.85), 6.05, .13); put(fx, tonalite(.28, 1000), 7.62, .12); put(fx, tonalite(.42), 17.5, .1)
put(fx, pop(500, 900), 17.98, .5)
for a in (2.85, 5.65, 8.65, 13.75, 17.3): put(fx, tap(), a, .55)
for m, a in ((82, 13.8), (86, 13.9), (82, 18.05), (86, 18.15), (89, 18.25)): put(fx, cloche(m), a, .18)
for a in (2.95, 5.75, 7.95, 11.1, 12.9, 14.7, 15.8, 16.8, 17.4, 19.15, 20.95, 22.75): put(fx, souffle(.36), a - .05, .16)
put(fx, coup(), 19.2, .45)
ecrire((avant + mus) * duck[:, None] * .8 + fx, 'reel-artisan.wav')
