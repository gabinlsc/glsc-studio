#!/usr/bin/env python3
"""Bande-son du spot « Ça fuit. » : tout est synthétisé (numpy), aucun échantillon, aucune musique sous licence.
   120 à la minute, 30 s, stéréo 48 kHz.  python3 -I promo/spot/audio.py sortie.wav"""
import sys, wave, numpy as np
SR = 48000; DUR = 30.0; N = int(SR * DUR); T = 0.5
rng = np.random.default_rng(3)
pistes = {k: np.zeros((N, 2)) for k in ('batterie', 'basse', 'accords', 'air', 'effets')}
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
tps = lambda d: np.arange(int(d * SR)) / SR

def pose(piste, son, a, gain=1.0, pan=0.0):
    i = int(a * SR); son = son[:max(0, N - i)]
    pistes[piste][i:i + len(son), 0] += son * gain * np.sqrt((1 - pan) / 2) * 1.41
    pistes[piste][i:i + len(son), 1] += son * gain * np.sqrt((1 + pan) / 2) * 1.41
def bande(x, bas, haut):  # filtre par transformée de Fourier, pentes douces
    f = np.fft.rfftfreq(len(x), 1 / SR); g = 1 / (1 + (f / haut) ** 6)
    if bas: g = g * (1 - 1 / (1 + (f / bas) ** 6))
    return np.fft.irfft(np.fft.rfft(x, axis=0) * (g if x.ndim == 1 else g[:, None]), len(x), axis=0)
bruit = lambda d: rng.uniform(-1, 1, int(d * SR))
def fondu(x, a=.003, r=.01):
    n, m = max(1, int(a * SR)), max(1, int(r * SR)); x = x.copy(); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m); return x
chirp = lambda f: np.sin(2 * np.pi * np.cumsum(f) / SR)

# ---------------- instruments
def kick():
    t = tps(.32); return np.tanh(1.7 * chirp(46 + 130 * np.exp(-t * 34)) * np.exp(-t * 9)) + .25 * bande(bruit(.32), 1500, 7000) * np.exp(-t * 160)
def clap():
    t = tps(.26); e = np.exp(-t * 22) + sum(np.exp(-np.abs(t - d) * 420) for d in (.0, .011, .022)); return bande(bruit(.26), 900, 6500) * e * .8
def charley(ouvert=False):
    d = .2 if ouvert else .05; t = tps(d); return bande(bruit(d), 7000, 16000) * np.exp(-t * (18 if ouvert else 75))
def claquement():  # claquement de doigts
    t = tps(.12); return bande(bruit(.12), 1500, 3800) * np.exp(-t * 60) * 1.6
def basse(m, d=.23):
    t = tps(d); f = hz(m); s = sum(np.sin(2 * np.pi * f * h * t) / h * np.exp(-t * h * 2.6) for h in range(1, 9)); return fondu(np.tanh(1.2 * s) * np.exp(-t * 2.2), .004, .03)
def cuivre(notes, d=.3, vif=1.0):
    t = tps(d); s = np.zeros(len(t))
    for m in notes:
        for det in (-.004, 0, .004): s += sum(np.sin(2 * np.pi * hz(m) * (1 + det) * h * t + h * det * 500) / h * np.exp(-t * h * .9 / vif) for h in range(1, 12))
    return fondu(s / len(notes) / 3 * np.exp(-t * 4.5), .006, .05)
def touche(m, d=.5):  # clochette ronde
    t = tps(d); f = hz(m); return fondu((np.sin(2 * np.pi * f * t + 1.8 * np.exp(-t * 9) * np.sin(2 * np.pi * f * 2 * t)) + .3 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 18)) * np.exp(-t * 6), .003, .05)

# ---------------- bruitages
def ploc(f=520):
    t = tps(.2); return chirp(f + 900 * np.minimum(t / .05, 1) ** 2) * np.exp(-t * 26) + .3 * bande(bruit(.2), 2000, 9000) * np.exp(-t * 130)
def souffle(d, bas=400, haut=5000, pic=.6):
    t = np.linspace(0, 1, int(d * SR)); e = np.where(t < pic, (t / pic) ** 2, ((1 - t) / (1 - pic)) ** 1.5); return bande(bruit(d), bas, haut) * e
def boum():
    t = tps(1.2); return np.tanh(2 * chirp(34 + 90 * np.exp(-t * 14)) * np.exp(-t * 3.6))
def rate():  # le « ouin ouin » des sites ratés
    out = []
    for m, d in ((58, .16), (53, .34)):
        t = tps(d); f = hz(m) * (1 - .05 * t / d); s = np.tanh(3 * chirp(f * np.ones(len(t)))) + .5 * np.tanh(3 * chirp(f * 1.5)); out.append(fondu(s * (1 + .4 * np.sin(2 * np.pi * 24 * t)), .005, .05))
    return bande(np.concatenate(out), 120, 2600)
def pouet(f=950):  # canard de bain
    t = tps(.2); u = t / .2; s = chirp(f * (1 + .55 * np.sin(np.pi * u))); return fondu(np.tanh(2 * s + .8 * np.roll(s, 40)) * np.sin(np.pi * u) ** .6, .005, .02)
def bulle(f):
    t = tps(.11); return np.sin(2 * np.pi * np.cumsum(f * (1 + 1.6 * t / .11)) / SR) * np.sin(np.pi * t / .11) ** 2

# 0 à 2 : le silence, la goutte, la pendule
for a, f in ((.5, 520), (1, 560), (1.5, 610), (29, 520), (29.5, 560)): pose('air', ploc(f), a, .8, -.25)
for i in range(4): pose('air', claquement(), i * T, .10, .5)
g = bande(bruit(.62), 60, 700); pose('effets', g * np.linspace(0, 1, len(g)) ** 2 * (1 + np.sin(2 * np.pi * 22 * tps(.62))), 1.38, .5)
pose('air', bande(bruit(2.1), 40, 160), 0, .25)
# 2 : ça explose, et ça coule jusqu'à la noyade
pose('effets', boum(), 2, .95); pose('effets', bande(bruit(.9), 300, 12000) * np.exp(-tps(.9) * 5), 2, .8); pose('effets', cuivre([57, 60, 63, 69], .9), 2, .75)
g = bande(bruit(10.2), 500, 5200); pose('effets', fondu(g * np.interp(np.linspace(2, 12.2, len(g)), [2, 2.6, 4.2, 5, 10, 11.6, 12.2], [.6, .5, .32, .13, .16, .42, .1]), .02, .3), 2, .62)
# la poursuite : basse d'espion, doigts qui claquent
LIGNE = [45, 45, 48, 45, 50, 45, 51, 50]
for k in range(40):
    a = 2 + k * T / 2
    if a >= 12: break
    pose('basse', basse(LIGNE[k % 8] - (0 if (k // 16) % 2 == 0 else 5) - 12 + 12 * (k % 8 in (2, 6))), a, .62)
    pose('batterie', charley(), a, .2 if k % 2 else .3, .25)
    if k % 2 == 0: pose('batterie', kick(), a, .72 if k % 4 == 0 else .5)
    if k % 4 == 2: pose('batterie', claquement(), a, .75, -.2); pose('batterie', clap(), a, .28)
for a, n in ((3.75, [69, 72, 75]), (5.75, [69, 72, 76]), (7.75, [64, 67, 70]), (9.75, [69, 72, 75]), (11.0, [64, 67, 70]), (11.25, [65, 68, 71]), (11.5, [66, 69, 72]), (11.75, [67, 70, 73])): pose('accords', cuivre(n, .22), a, .5)
pose('effets', souffle(.9, 300, 6000, .75), 3.9, .55)
for i in range(8): pose('air', bande(bruit(.03), 1800, 6000) * np.exp(-tps(.03) * 160), 4.8 + i * .0937, .55, .2)
for a in (6, 8, 10): pose('effets', souffle(.26, 900, 9000, .4), a - .04, .5); pose('effets', rate(), a + .3, .42)
pose('air', pouet(), 9.1, .22, -.6); pose('air', pouet(1050), 10.5, .18, .4)

# 12 à 16 : sous l'eau
for m, d in ((45, 0), (52, .3), (57, .6), (60, .9), (64, 1.2)):
    t = tps(4.1 - d); pose('air', fondu(np.sin(2 * np.pi * hz(m) * t + .6 * np.sin(2 * np.pi * .7 * t)) * (.8 + .2 * np.sin(2 * np.pi * .5 * t + m)), .5, .25), 12 + d, .13, (m - 54) / 14)
for i in range(46): pose('air', bulle(180 + 520 * rng.random()), 11.9 + rng.random() * 3.6 * rng.random() ** .4, .25 * rng.random() + .06, rng.uniform(-.7, .7))
for a, f in ((12.36, 190), (12.52, 150), (12.7, 210)): pose('air', bulle(f), a, .8)
for i in range(7): pose('batterie', kick(), 12.5 + i * T, .34)
for i, m in enumerate((69, 72, 76, 81, 84)): pose('air', touche(m + 0, .9), 13.5 + i * .11, .28, -.4 + i * .2)
for a, m in ((14, 76), (14.25, 79), (14.5, 81), (14.75, 84), (15, 81), (15.25, 84)): pose('air', touche(m), a, .22, .2)
pose('effets', bande(bruit(.03), 1200, 5000) * np.exp(-tps(.03) * 140), 15.5, 1.2)
for a in (15.5, 15.58, 15.66, 15.74, 15.82, 15.9): pose('air', touche(88 if int(round(a * 100)) % 16 else 93, .16), a, .3)
g = souffle(.9, 300, 9000, .98); pose('effets', g, 15.1, .7)

# 16 à 18 : tout s'en va par le siphon
pose('effets', boum(), 16, .9)
t = tps(1.75); v = np.linspace(4, 17, len(t)); g = bande(bruit(1.75), 250, 4200) * (.55 + .45 * np.sin(2 * np.pi * np.cumsum(v) / SR)); pose('effets', fondu(g, .02, .08), 16, .75)
pose('effets', fondu(chirp(np.geomspace(620, 90, len(t)) * (1 + .1 * np.sin(2 * np.pi * np.cumsum(v) / SR))), .05, .1), 16, .3)
for i in range(16): pose('batterie', clap(), 16 + i * T / 4, .12 + .035 * i, 0)
for i in range(4): pose('batterie', kick(), 16 + i * T, .75)
for f, a in ((300, 17.55), (220, 17.64), (160, 17.73)): pose('effets', bulle(f), a, .8)

# 18 à 28 : la fête
SUITE = [(18, 41, [65, 69, 72, 76]), (20, 43, [67, 71, 74, 79]), (22, 45, [69, 72, 76, 79]), (23, 48, [67, 72, 76, 79]), (24, 41, [65, 69, 72, 77]), (25, 43, [67, 71, 74, 79]), (26, 48, [67, 72, 76, 79])]
def accord(a): return [s for s in SUITE if s[0] <= a + 1e-6][-1]
for k in range(40):
    a = 18 + k * T / 2; _, f, notes = accord(a)
    pose('basse', basse(f - 12 + (12 if k % 2 else 0), .22), a, .62)
    pose('batterie', charley(k % 2 == 1), a, .34 if k % 2 else .16, .2); pose('batterie', charley(), a + T / 4, .13, -.3)
    if k % 2 == 0: pose('batterie', kick(), a, .95)
    if k % 4 == 2: pose('batterie', clap(), a, .72)
    if k % 2 == 1 and not 23 <= a < 26: pose('accords', cuivre(notes, .2), a, .5, -.15)
for i in range(6):  # une boutique par temps
    a = 23 + i * T; _, f, notes = accord(a); pose('accords', cuivre([n + (12 if i % 2 else 0) for n in notes], .34, 1.6), a, .82); pose('effets', bande(bruit(.12), 2500, 12000) * np.exp(-tps(.12) * 30), a, .35)
AIR = [(18, 76), (18.25, 77), (18.5, 81), (18.75, 84), (19.25, 81), (19.5, 77), (20, 79), (20.25, 83), (20.5, 86), (21, 83), (21.25, 79), (21.5, 74), (22, 76), (22.25, 81), (22.5, 84), (22.75, 88), (23, 91), (23.5, 88), (24, 89), (24.5, 93), (25, 91), (25.5, 95), (26, 96), (26.5, 91), (26.75, 88), (27, 91), (27.25, 93), (27.5, 96)]
for a, m in AIR: pose('air', touche(m, .6), a, .34, .15); pose('air', touche(m - 12, .5), a, .16, -.2)
pose('effets', pouet(), 18.05, .45, .4); pose('effets', pouet(1100), 18.3, .4, .4)
pose('effets', souffle(1.1, 300, 7000, .35), 19.4, .6)
for a, m in ((20.6, 72), (21, 74), (21.4, 76), (21.8, 79), (22.2, 81)): pose('effets', bulle(hz(m) / 1.4), a, .5, rng.uniform(-.6, .6))
for a in (23, 26): pose('effets', boum(), a, .6); pose('effets', bande(bruit(1.3), 4000, 14000) * np.exp(-tps(1.3) * 4), a, .4)
pose('effets', cuivre([60, 64, 67, 72], .5, 2), 26.5, .75)  # le prix
pose('accords', cuivre([60, 67, 72, 76, 84], 1.4, 2.4), 28, 1.0); pose('basse', basse(36, 1.2), 28, .8); pose('batterie', kick(), 28, 1); pose('effets', bande(bruit(1.2), 4000, 14000) * np.exp(-tps(1.2) * 5), 28, .35)
pose('effets', pouet(), 29.08, .3, .3)

# ---------------- mixage
tt = np.arange(N) / SR
creux = np.ones(N)  # la grosse caisse fait respirer le reste
for a in np.arange(18, 28.01, T): i = int(a * SR); n = int(.24 * SR); creux[i:i + n] = np.minimum(creux[i:i + n], np.linspace(.35, 1, min(n, N - i)))
for k in ('basse', 'accords'): pistes[k] *= creux[:, None]
musique = pistes['batterie'] * .8 + pistes['basse'] * .62 + pistes['accords'] * .42
sourd = bande(musique + pistes['effets'] * .6, 0, 420)  # sous l'eau, les aigus disparaissent
noye = np.interp(tt, [10.8, 12, 15.85, 16], [0, 1, 1, 0])[:, None]
sec = (musique + pistes['effets'] * .6) * (1 - noye) + sourd * noye * 1.15 + pistes['air'] * .62
n = int(1.3 * SR); ri = rng.normal(0, 1, (n, 2)) * np.exp(-np.arange(n) / SR * 5.5)[:, None]; ri = bande(ri, 250, 5000)  # petite réverbération
envoi = pistes['air'] * .5 + pistes['accords'] * .22 + pistes['effets'] * .16; L = 1 << int(np.ceil(np.log2(N + n)))
reverb = np.stack([np.fft.irfft(np.fft.rfft(envoi[:, c], L) * np.fft.rfft(ri[:, c], L), L)[:N] for c in (0, 1)], 1); reverb *= .16 / (np.sqrt(np.mean(reverb ** 2)) + 1e-9) * np.sqrt(np.mean(envoi ** 2)) * 2.2
mix = sec + reverb; mix = np.tanh(mix * 1.25) * .64
q = int(.012 * SR); mix[:q] *= np.linspace(0, 1, q)[:, None]; mix[-q:] *= np.linspace(1, 0, q)[:, None]
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype('<i2').tobytes())
for a in range(0, 30, 2): s = mix[a * SR:(a + 2) * SR]; print(f'{a:2d}-{a + 2:2d} s  rms {20 * np.log10(np.sqrt(np.mean(s ** 2)) + 1e-9):6.1f} dB  crête {np.abs(s).max():.2f}')
