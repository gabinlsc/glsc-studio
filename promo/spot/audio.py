#!/usr/bin/env python3
"""Bandes-son des spots : tout est synthétisé (numpy), aucun échantillon, aucune musique sous licence.
   120 à la minute, stéréo 48 kHz.  python3 -I promo/spot/audio.py fuite|chameau|ouvert|dino sortie.wav"""
import sys, wave, numpy as np
SR = 48000; SPOT = sys.argv[1]; DUR = 30.0 if SPOT == 'fuite' else 20.0; N = int(SR * DUR); T = 0.5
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

def fuite():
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

VOYELLES = {'a': (760, 1300, 2600), 'e': (480, 1750, 2500), 'i': (300, 2250, 3000), 'o': (460, 850, 2500), 'u': (320, 800, 2300), 'y': (300, 1800, 2300)}
def voix(texte, f0=170, vite=.105, monte=0.0, tel=False, rauque=0.0):
    """Charabia : une syllabe par lettre ; f0 donne le personnage, monte la fin de phrase (question)."""
    out = []; n = len(texte)
    for i, v in enumerate(texte):
        if v == ' ': out.append(np.zeros(int(vite * .5 * SR))); continue
        d = vite * (1.5 if i == n - 1 else 1); t = tps(d); u = i / max(1, n - 1)
        f = f0 * (1 + .1 * np.sin(i * 2.3) + monte * u ** 3) * (1 + .03 * np.sin(2 * np.pi * 6 * t)) * np.linspace(1.05, .97, len(t))
        ph = np.cumsum(f) / SR; s = 2 * (ph % 1) - 1 + rauque * rng.uniform(-1, 1, len(t)); F = np.fft.rfftfreq(len(s), 1 / SR)
        g = sum(k / (1 + ((F - c) / l) ** 2) for c, l, k in zip(VOYELLES[v], (90, 120, 200), (1, .7, .35))); s = np.fft.irfft(np.fft.rfft(s) * g, len(s))
        c = bande(bruit(.02), 1500, 6000) * .12; s = s / (np.abs(s).max() + 1e-9); s[:len(c)] += c[:len(s)]; out.append(fondu(s, .012, .03))
    s = np.concatenate(out); return np.tanh(3 * bande(s, 450, 2900)) * .7 if tel else s
def sonnerie(d=.42):
    t = tps(d); return (np.sin(2 * np.pi * 1320 * t) + .8 * np.sin(2 * np.pi * 1660 * t) + .3 * np.sin(2 * np.pi * 3990 * t)) * (np.sin(2 * np.pi * 21 * t) > 0) * np.exp(-((t * 21) % 1) * 1.5) * .5 * np.minimum(1, (d - t) * 60)
def pas(grave=70): t = tps(.4); return np.tanh(2.4 * chirp(grave * .6 + grave * np.exp(-t * 22)) * np.exp(-t * 9)) + .4 * bande(bruit(.4), 60, 500) * np.exp(-t * 14)
def sabot(f=900): t = tps(.07); return np.sin(2 * np.pi * f * t) * np.exp(-t * 70) + .3 * bande(bruit(.07), 900, 4000) * np.exp(-t * 120)
def mache(): t = tps(.13); return bande(bruit(.13), 500, 3600) * (np.sin(2 * np.pi * 45 * t) > -.2) * np.exp(-t * 22)
def pizz(m, d=.3): t = tps(d); f = hz(m); return fondu(sum(np.sin(2 * np.pi * f * h * t) / h ** 1.2 * np.exp(-t * (9 + 7 * h)) for h in range(1, 8)), .002, .03)
def tuba(m, d=.3): t = tps(d); f = hz(m) * (1 + .06 * np.exp(-t * 40)); return fondu(np.tanh(1.5 * sum(np.sin(2 * np.pi * np.cumsum(f) * h / SR) / h ** 1.3 for h in range(1, 7))) * np.exp(-t * 3), .015, .06)
def rugit(d=1.0):
    t = tps(d); u = t / d; f = 95 * (1 + .9 * np.sin(np.pi * u ** .6)) * (1 + .12 * np.sin(2 * np.pi * 27 * t)); s = 2 * (np.cumsum(f) / SR % 1) - 1 + .9 * bruit(d); return fondu(np.tanh(3 * bande(s, 90, 1900)) * np.sin(np.pi * u ** .5) ** .7, .02, .15)
def triste():  # trombone dépité
    out = [];
    for m, d in ((57, .28), (56, .28), (55, .28), (54, .75)): t = tps(d); f = hz(m) * (1 + .012 * np.sin(2 * np.pi * 6 * t) * (d > .5)) * np.linspace(1, .97, len(t)); ph = np.cumsum(f) / SR; out.append(fondu(np.tanh(1.6 * sum(np.sin(2 * np.pi * ph * h) / h for h in range(1, 9))), .03, .04))
    return bande(np.concatenate(out), 100, 1900)
def fete(debut, fin, suite, air, brillant=.5):  # le final dansant ; suite : (fondamentale, accord) par mesure de 2 s
    for k in range(int((fin - debut) / (T / 2))):
        a = debut + k * T / 2; f, notes = suite[int((a - debut) // 2) % len(suite)]
        pose('basse', basse(f - 12 + (12 if k % 2 else 0), .22), a, .62); pose('batterie', charley(k % 2 == 1), a, .34 if k % 2 else .16, .2); pose('batterie', charley(), a + T / 4, .13, -.3)
        if k % 2 == 0: pose('batterie', kick(), a, .95)
        if k % 4 == 2: pose('batterie', clap(), a, .72)
        if k % 2 == 1: pose('accords', cuivre(notes, .2), a, brillant, -.15)
    for a, m in air: pose('air', touche(m, .6), a, .34, .15); pose('air', touche(m - 12, .5), a, .16, -.2)
def carte(a, f):  # la carte de fin : le prix, l'adresse, l'accord final
    pose('effets', cuivre([f + 24, f + 28, f + 31, f + 36], .5, 2), a + .5, .75); pose('effets', touche(f + 48, .9), a + 1.5, .5); pose('effets', bande(bruit(1.3), 4000, 14000) * np.exp(-tps(1.3) * 4), a, .4); pose('effets', boum(), a, .6)
    pose('accords', cuivre([f + 24, f + 31, f + 36, f + 40, f + 48], 1.1, 2.4), a + 2.5, .9); pose('basse', basse(f, 1), a + 2.5, .8); pose('batterie', kick(), a + 2.5, 1)

def chameau():
    # 0 à 7 : la rumeur, un demi-ton plus haut et plus nerveuse à chaque bouche
    MOTIF = [57, 64, 60, 64, 56, 64, 59, 64]
    for k in range(28):
        a = k * T / 2; n = 0 if a < 2 else 1 if a < 4 else 2 if a < 5.5 else 3
        pose('basse', pizz(MOTIF[k % 8] + n - (12 if k % 2 == 0 else 0), .35), a, .95); pose('accords', pizz(MOTIF[k % 8] + n + 12, .2), a, .8 if k % 2 else .3, .3)
        if k % 4 == 2: pose('batterie', claquement(), a, .8, -.2)
        if n > 0: pose('batterie', charley(), a, .25)
        if n > 1 and k % 2 == 0: pose('batterie', kick(), a, .6)
        if n > 2: pose('batterie', clap(), a + T / 4, .14 + .03 * (k - 22))
    for a, s, f, v in ((.12, 'e e e y e a o', 235, .115), (2.3, 'e i a e a o', 128, .115), (4.3, 'e a e a o', 260, .105), (5.75, 'e e e e a o', 105, .11)): pose('air', voix(s.replace(' ', ''), f, v), a, .75, -.2)
    for a in (2, 4, 5.5): pose('effets', souffle(.36, 700, 7000, .5), a - .05, .4); pose('effets', touche(84, .2), a + .4, .3)
    pose('effets', pouet(700), 6.6, .3); pose('effets', cuivre([57, 60, 63, 66], .3), 6.75, .5)
    # 7 à 11 : le calme, puis le malentendu
    for a in (7.1, 7.35, 7.4, 8.9, 9.4): t = tps(.09); pose('air', chirp(3000 + 900 * np.sin(2 * np.pi * 22 * t)) * np.sin(np.pi * t / .09) * .3, a, .3, .5)
    for i in range(6): pose('effets', sabot(820 if i % 2 else 620), 7.62 + i * .14, .3 + i * .1, .7 - i * .1)
    pose('air', voix('eiiieaao', 165, .115, .75), 8.52, .85, .3)
    pose('effets', souffle(.28, 500, 5000, .9), 9.74, .5); pose('effets', bulle(150), 10, 1.4); pose('effets', bulle(110), 10.1, 1.2); t = tps(.12); pose('effets', chirp(300 + 5000 * t) * np.exp(-t * 30), 10, .8)
    for i in range(5): pose('effets', mache(), 10.35 + i * .25 - (i > 3) * .02, .7, .3)
    pose('effets', touche(45, .5), 10.62, .25)
    for a, n in ((11.05, [57, 60, 64, 69]), (11.5, [59, 62, 65, 69]), (12, [55, 59, 62, 67]), (12.25, [55, 59, 62, 71])): pose('accords', cuivre(n, .3, 1.5), a, .9); pose('batterie', kick(), a, .9)
    pose('effets', souffle(.7, 500, 9000, .97), 11.82, .5)
    S2 = [(41, [65, 69, 72, 76]), (40, [64, 67, 71, 76]), (38, [62, 65, 69, 74]), (36, [64, 67, 72, 76])]
    fete(12.5, 18.5, S2, [(12.5, 81), (12.75, 84), (13, 81), (13.5, 77), (14, 79), (14.25, 81), (15, 83), (15.25, 84), (15.5, 86), (16, 88), (16.25, 86), (16.5, 84), (17, 79), (17.25, 81), (17.5, 84), (18, 83), (18.25, 86)])
    for i in range(5): pose('effets', touche(72 + i * 3, .2), 13 + i * .12, .2)
    pose('effets', boum(), 14.5, .4); pose('effets', rate(), 14.55, .35); carte(16, 36)
    for i in range(5): pose('effets', sabot(820 if i % 2 else 620), 16.5 + i * .22, .4, .4 - i * .1)
    for a in (19.02, 19.3): pose('air', bande(bruit(.2), 3500, 11000) * np.sin(np.pi * tps(.2) / .2) ** .5, a, .45, -.3)

def ouvert():
    LIGNE = [43, 43, 46, 48, 43, 41, 43, 50]
    for k in range(44):  # la même boucle, imperturbable, jusqu'à la Lune
        a = k * T / 2
        if a >= 11 or 8 <= a < 10: continue
        nuit = 4 <= a < 6; pose('basse', basse(LIGNE[k % 8] - 12 + 12 * (k % 4 == 3), .22), a, .35 if nuit else .6)
        if not nuit: pose('batterie', charley(k % 2 == 1), a, .24, .2); (k % 2 == 0) and pose('batterie', kick(), a, .8)
        if k % 4 == 2: pose('batterie', claquement(), a, .7, -.2)
        if k % 8 in (3, 6) and not nuit: pose('accords', cuivre([67, 70, 74, 77], .16), a, .4, -.2)
    for i, a in enumerate((0, 2, 4, 6, 9)):  # ça sonne, la question, la réponse
        pose('air', sonnerie(), a, .62, .2); pose('air', voix('ueeueu'[:3] + 'uea', 225, .1, .7, tel=True), a + .5, .75, .25)
    for a, s, f, v in ((1.2, 'i', 135, .22), (3.2, 'yi', 128, .2), (5.2, 'yiii', 112, .13), (7.15, 'yi', 190, .22)): pose('air', voix(s, f, v), a, .95, -.2)
    g = bande(bruit(2), 1500, 9000); pose('effets', fondu(g, .05, .05), 2, .16); pose('effets', pouet(), 3.6, .3, -.6)
    for i in range(16): t = tps(.05); pose('air', np.sin(2 * np.pi * 4300 * t) * np.sin(np.pi * t / .05), 4.05 + i * .12 + (i // 4) * .02, .06 * (i % 4 != 3), .7)
    g = bande(bruit(2), 250, 1800) * (.7 + .3 * np.sin(2 * np.pi * 1.7 * tps(2))); pose('effets', fondu(g, .08, .05), 6, .7)
    def orgue(n, d): t = tps(d); return fondu(sum(np.sin(2 * np.pi * hz(m) * h * t) / h for m in n for h in (1, 2, 3, 4)) / len(n) * .5, .03, .08)
    for a, n, d in ((8, [48, 60, 64, 67], .5), (8.5, [53, 60, 65, 69], .5)): pose('air', orgue(n, d), a, .5)
    pose('air', orgue([55, 59, 62, 65], 1.0) * np.linspace(1, .5, int(1.0 * SR)), 9, .16); pose('air', voix('ueueue', 150, .12, .4), 8.05, .6)
    pose('air', voix('yi', 200, .3), 10, 1.1, -.2); pose('effets', boum(), 10, .8)
    for a, n in ((10, [60, 64, 67, 72]), (10.25, [60, 64, 67, 72]), (10.5, [65, 69, 72, 77]), (10.75, [67, 71, 74, 79])): pose('accords', cuivre(n, .26, 2), a, .8)
    foule = sum(np.pad(voix('aeaoa', 170 + 40 * i, .14 + .01 * i, .3), (int(i * .02 * SR), SR))[:int(.85 * SR)] for i in range(7)); pose('effets', fondu(foule, .05, .2), 10.08, .2)
    for i in range(6): pose('air', touche([91, 88, 84, 79, 84, 88][i], .7), 10 + i * .16, .25, .4)
    # 11 à 12,5 : sur la Lune, personne ne vous entend… presque
    pose('air', bande(bruit(1.45), 40, 180) * .8, 11, .3); t = tps(1.4); pose('air', fondu(np.sin(2 * np.pi * 110 * t) + .6 * np.sin(2 * np.pi * 165.4 * t), .2, .4), 11.02, .12)
    pose('air', voix('ueuuea', 225, .1, .7, tel=True), 11.22, .3, .25); pose('air', voix('yi', 118, .2), 11.98, .4, -.3); pose('effets', souffle(.45, 500, 9000, .97), 12.07, .5)
    S2 = [(43, [67, 71, 74, 78]), (40, [67, 71, 76, 79]), (36, [64, 67, 71, 76]), (38, [66, 69, 74, 78])]
    fete(12.5, 18.5, S2, [(12.5, 79), (12.75, 83), (13.25, 86), (13.5, 83), (14, 88), (14.25, 86), (14.75, 83), (15, 79), (15.5, 81), (16, 83), (16.25, 86), (16.5, 91), (17, 90), (17.25, 86), (17.5, 83), (18, 81), (18.25, 83)])
    for a in (13.1, 13.45): t = tps(.28); pose('effets', bande(np.tanh(3 * chirp(1500 - 500 * np.sin(np.pi * t / .28))), 900, 5000) * np.sin(np.pi * t / .28), a, .12, .6)
    pose('effets', touche(91, .5), 14, .4); pose('effets', souffle(1.2, 200, 1500, .5), 14.6, .35); carte(16, 43)
    pose('air', sonnerie(), 19, .62, .2); pose('air', voix('uee', 225, .1, .2, tel=True), 19.28, .6)

def dino():
    for a in (0, .5, 1, 19, 19.5): pose('effets', pas(80), a, 1.1); pose('air', touche(96, .1), a + .05, .08, .5)
    t = tps(1.5); pose('air', np.sin(2 * np.pi * 55 * t) * np.linspace(.2, 1, len(t)), 0, .3); pose('effets', souffle(.4, 300, 5000, .97), 1.1, .4)
    pose('effets', rugit(1.15), 1.5, .95); pose('effets', bande(bruit(.7), 3000, 13000) * np.exp(-tps(.7) * 7), 1.5, .7); pose('effets', boum(), 1.5, .9)
    for i in range(9): pose('air', touche(90 + int(12 * rng.random()), .15), 1.52 + .06 * i, .12, rng.uniform(-.6, .6))
    # 3 à 10 : une marche balourde
    for k in range(28):
        a = 3 + k * T / 2; dec = 0 if a < 5.5 else 2 if a < 8 else 4; f = [41, 0, 48, 0, 41, 44, 48, 0][k % 8]
        if f: pose('basse', tuba(f + dec - 5, .27), a, .85)
        if k % 2 == 1: pose('accords', pizz(65 + dec, .16) + pizz(68 + dec, .16) + pizz(72 + dec, .16), a, .55, .3); pose('batterie', charley(), a, .25, .2)
        if k % 4 == 0: pose('batterie', kick(), a, .85)
        if k % 4 == 2: pose('batterie', clap(), a, .5)
    for a, m in ((3, 77), (3.25, 80), (3.5, 84), (4, 82), (4.25, 80), (4.5, 77), (5.5, 79), (5.75, 82), (6, 86), (6.5, 84), (6.75, 82), (7, 79), (8, 81), (8.25, 84)): pose('air', pizz(m, .3), a, .8, -.2)
    for i in range(10): pose('effets', bande(bruit(.16), 500, 4000) * np.sin(np.pi * tps(.16) / .16), 3.05 + i * .25, .3, -.4 if i % 2 else .4)
    pose('effets', rate(), 4.75, .3); g = bande(bruit(2.4), 1800, 8000); pose('effets', fondu(g, .1, .1), 5.55, .13); pose('effets', bulle(260), 6, .9); pose('effets', touche(88, .5), 6.05, .4); pose('effets', rate(), 6.5, .42)
    pose('air', voix('ou', 74, .24, 0, rauque=.25), 8.25, 1.2, -.3)
    cris = sum(np.pad(voix('aaaa' if i % 2 else 'eeaa', 300 + 60 * i, .16, .4), (int(i * .04 * SR), SR))[:int(1.0 * SR)] for i in range(5)); pose('effets', fondu(cris, .03, .3), 8.72, .3, .4)
    for i in range(14): pose('effets', sabot(500 + 60 * (i % 3)), 9.05 + i * .065, .42 * (1 - i / 16), .2 + i * .05)
    for k in ('basse', 'accords', 'batterie'): pistes[k][int(9.75 * SR):int(11 * SR)] *= .12
    pose('effets', triste(), 9.72, .38); pose('air', voix('o', 78, .3, -.2, rauque=.2), 10.15, 1.0, -.2)
    # 11 à 14 : la comète siffle, il prend sa valise
    t = tps(3.0); pose('effets', fondu(chirp(np.geomspace(2600, 260, len(t))) * np.linspace(.15, 1, len(t)), .2, .02), 11, .22, .4); g = bande(bruit(3), 200, 3200) * np.linspace(0, 1, len(t)) ** 2.4; pose('effets', g, 11, .75, .2)
    for i in range(24): pose('batterie', clap(), 11 + i * T / 4, .03 + .016 * i)
    for i in range(6): pose('basse', basse(29 + i // 2, .4), 11 + i * T, .7)
    pose('air', voix('ouiae', 76, .15, 0, rauque=.2), 11.98, 1.1, -.2)
    for i in range(4): pose('effets', pas(80), 12.5 + i * .4, .8 * (1 - i * .2), -.2 - i * .2)
    pose('effets', boum(), 14, 1.2); pose('effets', bande(bruit(1.4), 100, 9000) * np.exp(-tps(1.4) * 4), 14, .9)
    S2 = [(41, [65, 68, 72, 77]), (44, [68, 72, 75, 80]), (39, [67, 70, 75, 79]), (41, [65, 69, 72, 77])]
    fete(14, 18.5, S2, [(14, 84), (14.25, 82), (14.5, 80), (14.75, 77), (15.25, 80), (15.5, 84), (16, 87), (16.25, 84), (16.5, 89), (17, 87), (17.25, 84), (17.5, 82), (18, 84), (18.25, 89)])
    for i in range(3): pose('effets', touche(77 + i * 5, .3), 14.48 + i * .08, .4)
    carte(16, 41)
    for i in range(4): pose('effets', pas(100), 16.75 + i * .5, .3, -.5 + i * .2)

{'fuite': fuite, 'chameau': chameau, 'ouvert': ouvert, 'dino': dino}[SPOT]()
FETE = {'fuite': (18, 28), 'chameau': (12.5, 18.5), 'ouvert': (12.5, 18.5), 'dino': (14, 18.5)}[SPOT]; NOYE = [10.8, 12, 15.85, 16] if SPOT == 'fuite' else [97, 98, 99, 100]

# ---------------- mixage
tt = np.arange(N) / SR
creux = np.ones(N)  # la grosse caisse fait respirer le reste
for a in np.arange(FETE[0], FETE[1] + .01, T): i = int(a * SR); n = int(.24 * SR); creux[i:i + n] = np.minimum(creux[i:i + n], np.linspace(.35, 1, min(n, N - i)))
for k in ('basse', 'accords'): pistes[k] *= creux[:, None]
musique = pistes['batterie'] * .8 + pistes['basse'] * .62 + pistes['accords'] * .42
sourd = bande(musique + pistes['effets'] * .6, 0, 420)  # sous l'eau, les aigus disparaissent
noye = np.interp(tt, NOYE, [0, 1, 1, 0])[:, None]
sec = (musique + pistes['effets'] * .6) * (1 - noye) + sourd * noye * 1.15 + pistes['air'] * .62
n = int(1.3 * SR); ri = rng.normal(0, 1, (n, 2)) * np.exp(-np.arange(n) / SR * 5.5)[:, None]; ri = bande(ri, 250, 5000)  # petite réverbération
envoi = pistes['air'] * .5 + pistes['accords'] * .22 + pistes['effets'] * .16; L = 1 << int(np.ceil(np.log2(N + n)))
reverb = np.stack([np.fft.irfft(np.fft.rfft(envoi[:, c], L) * np.fft.rfft(ri[:, c], L), L)[:N] for c in (0, 1)], 1); reverb *= .16 / (np.sqrt(np.mean(reverb ** 2)) + 1e-9) * np.sqrt(np.mean(envoi ** 2)) * 2.2
mix = sec + reverb; mix = np.tanh(mix * 1.25) * .64
q = int(.012 * SR); mix[:q] *= np.linspace(0, 1, q)[:, None]; mix[-q:] *= np.linspace(1, 0, q)[:, None]
with wave.open(sys.argv[2], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype('<i2').tobytes())
for a in range(0, int(DUR), 2): s = mix[a * SR:(a + 2) * SR]; print(f'{a:2d}-{a + 2:2d} s  rms {20 * np.log10(np.sqrt(np.mean(s ** 2)) + 1e-9):6.1f} dB  crête {np.abs(s).max():.2f}')
