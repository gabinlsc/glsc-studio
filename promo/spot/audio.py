#!/usr/bin/env python3
"""Bandes-son des spots : tout est synthétisé (numpy), aucun échantillon, aucune musique sous licence.
   120 à la minute, stéréo 48 kHz.  python3 -I promo/spot/audio.py fuite|chameau|ouvert|dino|cookies|neveu|pigeon|alien|camion|voyante|chat|escargot|yeti|fantome sortie.wav"""
import sys, wave, numpy as np
SR = 48000; SPOT = sys.argv[1]; DUR = {'fuite': 30.0, 'chameau': 20.0, 'ouvert': 20.0, 'dino': 20.0, 'alien': 19.0, 'chat': 17.5, 'escargot': 19.0, 'yeti': 18.5}.get(SPOT, 18.0); N = int(SR * DUR); T = 0.5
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

# ================ les dix spots courts : accompagnements types, répliques en charabia, bruitages
def syllabes(txt):
    out = ''; txt = txt.lower().replace('’', '').replace("'", ''); i = 0
    while i < len(txt):
        for s, v in (('eau', 'o'), ('ou', 'u'), ('au', 'o'), ('oi', 'a'), ('ai', 'e'), ('ei', 'e'), ('eu', 'e'), ('on', 'o'), ('an', 'a'), ('en', 'a'), ('in', 'e'), ('un', 'e'), ('ui', 'i')):
            if txt.startswith(s, i): out += v; i += len(s); break
        else:
            c = txt[i]; v = {'a': 'a', 'à': 'a', 'e': 'e', 'é': 'e', 'è': 'e', 'ê': 'e', 'i': 'i', 'o': 'o', 'ô': 'o', 'u': 'y', 'y': 'i'}.get(c, ' ' if c == ' ' else '')
            if c == 'e' and (i + 1 == len(txt) or txt[i + 1] in ' .,?!s…'): v = ''
            out += v; i += 1
    return ' '.join(out.split()) or 'e'
def cause(a, txt, f0=170, gain=.8, pan=0.0, vite=.1, **k):
    if txt.rstrip().endswith('?'): k.setdefault('monte', .6)
    pose('air', voix(syllabes(txt), f0, vite, **k), a, gain, pan)
MIN = lambda r: [(r, [r + 24, r + 27, r + 31, r + 34]), (r - 4, [r + 20, r + 24, r + 27, r + 32]), (r + 3, [r + 27, r + 31, r + 34, r + 39]), (r - 2, [r + 22, r + 26, r + 29, r + 34])]
MAJ = lambda r: [(r, [r + 24, r + 28, r + 31, r + 35]), (r - 3, [r + 21, r + 24, r + 28, r + 31]), (r + 5, [r + 29, r + 33, r + 36, r + 40]), (r + 7, [r + 31, r + 35, r + 38, r + 41])]
def melodie(debut, fin, suite, graine):  # un air à partir des notes des accords, toujours le même pour une graine donnée
    g = np.random.default_rng(graine); RY = [(0, .5, .75, 1.25), (0, .25, .75, 1, 1.5), (0, .5, 1, 1.25, 1.5), (0, .25, .5, 1, 1.25, 1.75)]; motif = RY[g.integers(4)], RY[g.integers(4)]; pas_ = g.integers(0, 4, 8); out = []
    for m in range(int(np.ceil((fin - debut) / 2))):
        notes = suite[m % len(suite)][1]
        for i, d in enumerate(motif[m % 2]):
            a = debut + m * 2 + d
            if a < fin: n = notes[(pas_[i] + (m // 2 if i == 3 else 0)) % 4] + 12; out.append((a, n - 12 if n > 93 else n))
    return out
def final(debut, carton, r, majeur=True, graine=1, brillant=.5):
    s = (MAJ if majeur else MIN)(r); fete(debut, carton + 2.5, s, melodie(debut, carton + 2.5, s, graine), brillant); carte(carton, r); globals().update(FETE_=(debut, carton + 2.5))
def groove(a0, a1, genre, r, monte=0):
    n = int(round((a1 - a0) / (T / 2)))
    for k in range(n):
        a = a0 + k * T / 2; q = r + (monte * (k // 8)); pair = k % 2 == 0
        if genre == 'jazz':  # contrebasse qui marche, balais, doigts
            if pair: pose('basse', pizz([0, 3, 7, 10, 12, 10, 7, 5][(k // 2) % 8] + q, .42), a, 1.1)
            pose('batterie', charley(), a + (0 if pair else .04), .3 if k % 4 == 2 else .16, .3)
            if k % 4 == 2: pose('batterie', claquement(), a, .75, -.2)
            if k % 8 in (3, 6): pose('accords', cuivre([q + 24, q + 27, q + 31, q + 34], .14), a, .45, -.2)
        elif genre == 'bossa':
            if k % 8 in (0, 3, 4, 7): pose('basse', pizz(q + (0 if k % 8 < 4 else 7), .4), a, 1.1)
            pose('batterie', charley(), a, .3 if pair else .18, .3)
            if k % 8 in (0, 3, 6): pose('batterie', sabot(1500), a, .3, -.3)
            if k % 8 in (1, 4, 6): pose('accords', sum(pizz(q + x, .3) for x in (24, 28, 31, 35)), a, .42, .2)
        elif genre == 'marche':
            if k % 4 == 0: pose('basse', tuba(q + (0 if k % 8 == 0 else 7), .26), a, .85); pose('batterie', kick(), a, .8)
            if k % 4 == 2: pose('accords', sum(pizz(q + x, .18) for x in (24, 28, 31)), a, .6, .2); pose('batterie', clap(), a, .4)
            if not pair: pose('batterie', charley(), a, .2, .2)
        elif genre == 'suspense':
            if k % 8 in (0, 1, 3, 6): pose('basse', pizz(q + [0, 0, 1, 3][(0, 1, 3, 6).index(k % 8)], .3), a, .9)
            if k % 4 == 0: pose('batterie', kick(), a, .4)
            if not pair: pose('batterie', charley(), a, .1, .4)
        elif genre == 'electro':
            pose('accords', touche(q + 24 + [0, 7, 12, 15, 19, 15, 12, 7][k % 8], .3), a, .42, .5 if pair else -.5); pose('accords', touche(q + 36 + [0, 7, 12, 15][k % 4], .2), a + T / 4, .2)
            pose('basse', basse(q, .2), a, .55); (pair and pose('batterie', kick(), a, .85)); (k % 4 == 2 and pose('batterie', clap(), a, .5)); pose('batterie', charley(not pair), a, .2)
        elif genre == 'sport':
            pose('basse', basse(q - 12 + (12 if k % 4 == 3 else 0), .2), a, .55); (pair and pose('batterie', kick(), a, .85)); (k % 4 == 2 and pose('batterie', clap(), a, .75)); pose('batterie', charley(), a, .28)
            if k % 8 in (0, 3): pose('accords', cuivre([q + 24, q + 31, q + 36], .22, 1.6), a, .55)
def scie(notes, d=.5):  # scie musicale, un peu fantomatique
    f = np.repeat([hz(m) for m in notes], int(d * SR)); k = int(.09 * SR); f = np.convolve(np.pad(f, (k, k), 'edge'), np.ones(k) / k, 'same')[k:-k]; t = np.arange(len(f)) / SR; return fondu(chirp(f * (1 + .012 * np.sin(2 * np.pi * 5.5 * t))) + .15 * chirp(f * 2), .08, .25)
def miaou(f=520, d=.55): u = np.linspace(0, 1, int(d * SR)); p_ = f * (1 + .5 * np.sin(np.pi * u ** .7)); ph = np.cumsum(p_) / SR; s = 2 * (ph % 1) - 1; return fondu(bande(s, 500, 2600) * np.sin(np.pi * u) ** .5, .03, .1)
def roucoule(): t = tps(.55); return fondu(chirp(290 + 60 * np.sin(2 * np.pi * 3 * t)) * (.6 + .4 * np.sin(2 * np.pi * 24 * t)) * np.sin(np.pi * t / .55) ** .6, .03, .1)
def moteur(d, f=52): t = tps(d); ph = f * t + .3 * np.sin(2 * np.pi * 1.3 * t); return fondu(bande(np.tanh(2 * sum(np.sin(2 * np.pi * ph * h) / h for h in range(1, 7))) + .3 * bruit(d), 40, 420), .2, .3)
def klaxon(): t = tps(.42); s = sum(np.tanh(3 * np.sin(2 * np.pi * f * t)) for f in (370, 466)); return fondu(bande(s, 250, 3200) * .5, .01, .05)
def clochette(): return touche(88, 1.0) + np.pad(touche(84, .85), (int(.15 * SR), 0))[:int(1.0 * SR)]
def foule_(d=1.4): return fondu(sum(np.pad(voix('aeaoae', 150 + 35 * i, .16 + .012 * i, .3), (int(i * .02 * SR), 2 * SR))[:int(d * SR)] for i in range(8)) * .3 + bande(bruit(d), 600, 3500) * .3, .08, .4)
def applaudit(d=1.6): t = tps(d); g = np.zeros(len(t)); [g.__setitem__(slice(j, j + 500), g[j:j + 500] + np.exp(-np.arange(len(g[j:j + 500])) / 90)) for j in rng.integers(0, len(t), int(d * 90))]; return fondu(bande(bruit(d), 900, 5000) * np.minimum(g, 2), .1, .5)
def boing(): t = tps(.45); return chirp(180 + 120 * np.sin(2 * np.pi * 9 * t) * np.exp(-t * 6) + 160 * t) * np.exp(-t * 7)
def choc(f=140): t = tps(.3); return np.tanh(2 * chirp(f * .5 + f * np.exp(-t * 30)) * np.exp(-t * 13)) + .7 * bande(bruit(.3), 300, 3000) * np.exp(-t * 40)
def verre(): return sum(np.pad(touche(m, .5), (int(i * .035 * SR), SR))[:int(.8 * SR)] for i, m in enumerate((97, 92, 101, 95, 99))) * .4 + np.pad(bande(bruit(.2), 4000, 14000) * np.exp(-tps(.2) * 25), (0, int(.8 * SR) - int(.2 * SR)))
def frappe(a0, a1, pas_=.09, gain=.4): [pose('air', bande(bruit(.03), 1800, 6000) * np.exp(-tps(.03) * 160), a, gain * rng.uniform(.6, 1), .15) for a in np.arange(a0, a1, pas_)]
def coup(a, notes, g=.8, d=.3): pose('accords', cuivre(notes, d, 1.6), a, g); pose('batterie', kick(), a, .8)
def zip_(a, g=.45): pose('effets', souffle(.3, 800, 9000, .5), a - .1, g)

def cookies():
    groove(0, 5.5, 'bossa', 41); groove(5.5, 9, 'sport', 41, 1); pose('effets', clochette(), 2.4, .45, .5); [pose('effets', sabot(400 + 60 * (i % 2)), .1 + i * .24, .3) for i in range(9)]
    pose('effets', boing(), 2.55, .5, .3); cause(3.02, 'Acceptez-vous les cookies ?', 250, .8, .3); cause(4.27, 'Euh oui ?', 140, .8, -.3)
    for i, a in enumerate((5.5, 6, 6.5, 7, 7.25, 7.5, 7.75)): zip_(a, .5); pose('effets', choc(150 + 20 * i), a + .08, .6, (-.4, .4)[i % 2]); pose('effets', touche(84 + i * 2, .25), a + .08, .4)
    pose('effets', foule_(1.2), 7.7, .3); [pose('effets', sabot(500), 9 + i * .09, .5, .4 - i * .1) for i in range(6)]; pose('effets', choc(90), 9.6, .9); cause(9.7, 'Attendez ! Ne partez pas !', 300, .9, -.3, .085); pose('effets', rate(), 10.5, .35); coup(9.6, [53, 56, 59, 62], .8)
    cause(11.3, 'Bonjour.', 235, .8, .3); cause(12.05, 'Merci.', 140, .8, -.3); final(11, 14, 41, True, 11); pose('effets', boing(), 14.6, .3); cause(17.02, 'Un cookie ?', 250, .8, -.2)

def neveu():
    for i, (a, b, r) in enumerate(((0, 2.5, 41), (2.5, 4.5, 41), (4.5, 6.5, 40), (6.5, 8.5, 38))): groove(a, b, 'jazz', r); (i and pose('effets', touche(96, 1.2), a, .35)); (i and zip_(a, .6))
    frappe(.1, 8.3, .11, .28); [pose('effets', claquement(), 2.5 + i * .5, .18, .5) for i in range(16)]
    cause(.15, 'Mon neveu va me faire le site.', 130, .85, .3); cause(2.95, 'C’est presque fini.', 200, .85, -.3); cause(4.95, 'Presque fini.', 160, .85, -.3, .12); cause(6.95, 'Presque', 125, .9, -.3, .2, rauque=.2); [pose('effets', choc(300), 7.1 + i * .7, .3, .4) for i in range(2)]
    g = bande(bruit(2), 150, 700); pose('effets', fondu(g * (.6 + .4 * np.sin(2 * np.pi * .8 * tps(2))), .1, .2), 8.5, .6); pose('air', scie([69, 68, 65, 62], .45), 8.55, .22); cause(8.98, 'presque', 92, 1.0, -.3, .28, rauque=.5); [pose('effets', sabot(1500 + 200 * (i % 3)), 9.9 + i * .08, .35) for i in range(5)]
    pose('effets', souffle(.7, 400, 9000, .97), 9.85, .5); final(10.5, 14, 43, True, 21); pose('effets', touche(91, .8), 10.9, .4); cause(17.05, 'Presque fini !', 210, .85, .3)

def pigeon():
    groove(0, 3.5, 'marche', 41); pose('air', roucoule(), .3, .5); pose('air', roucoule(), 1.2, .5); [pose('effets', bande(bruit(.07), 400, 3000) * np.sin(np.pi * tps(.07) / .07), 2 + i * .1, .5, -.3 + i * .05) for i in range(15)]
    pose('effets', choc(110), 3.5, 1.2, .4); pose('effets', bande(np.tanh(2 * chirp(np.linspace(900, 500, int(.5 * SR)))), 500, 3000) * np.linspace(.4, 0, int(.5 * SR)), 3.55, .4, .4); pose('effets', touche(100, .4), 3.6, .2); pose('effets', choc(80), 4.3, .7, .3)
    groove(4.5, 6.3, 'bossa', 43); g = bande(bruit(2.5), 200, 1500) * (.5 + .5 * np.sin(2 * np.pi * .7 * tps(2.5))); pose('effets', fondu(g, .1, .1), 4.5, .4); zip_(5.1); pose('effets', bulle(300), 5.6, .8, .5); zip_(5.95); pose('effets', choc(420), 6.3, 1.0); pose('effets', touche(79, .7), 6.32, .5); cause(6.45, 'Aïe', 260, .6)
    groove(7, 9.5, 'suspense', 40); g = bande(bruit(1.7), 900, 6000) * (rng.random(int(1.7 * SR)) > .9985).astype(float); pose('effets', bande(np.convolve(g, np.exp(-np.arange(300) / 40), 'same'), 800, 6000), 7, 1.2); g = bande(bruit(.9), 1500, 9000); pose('effets', fondu(g, .03, .4), 8.5, .5, .3); [pose('effets', touche(76 if i % 2 else 81, .25), 8.0 + i * .12, .3, .5) for i in range(4)]
    pose('air', voix('eooo', 280, .2, .2), 9.65, 1.2, -.3); [pose('air', voix('ooo', 280, .16) * .6 ** i, 10.0 + i * .22, .4, .3) for i in range(2)]; cause(10.55, 'Chut !', 110, 1.0, .5, .3); pose('air', bande(bruit(.4), 2500, 9000) * np.sin(np.pi * tps(.4) / .4), 10.7, .4, .5); pose('effets', souffle(.5, 500, 9000, .97), 11, .5)
    final(11.5, 14, 41, True, 31); pose('effets', bande(bruit(.03), 1200, 5000) * np.exp(-tps(.03) * 140), 13, 1.2); [pose('air', touche(88 if i % 2 else 93, .16), 13.05 + i * .08, .28) for i in range(5)]; pose('air', roucoule(), 17.05, .9)

def alien():
    groove(0, 3.5, 'electro', 45); [zip_(a, .7) for a in (1, 2, 2.75)]; [pose('effets', touche(81 + 4 * i, .5), a, .4) for i, a in enumerate((0, 1, 2, 2.75))]; t = tps(.95); pose('effets', fondu(chirp(np.linspace(900, 220, len(t)) * (1 + .1 * np.sin(2 * np.pi * 9 * t))), .03, .1), 3.5, .35)
    groove(4.5, 6, 'suspense', 45); [pose('effets', chirp(np.linspace(500, 1100, int(.12 * SR))) * np.sin(np.pi * tps(.12) / .12), 4.2 + i * .1, .3) for i in range(2)]; [pose('effets', bulle(400 + 80 * (i % 2)), 4.55 + i * .16, .4) for i in range(6)]
    cause(4.85, 'Croissant !', 380, .9, -.1); pose('effets', choc(90), 6, 1.2); coup(6, [57, 60, 63, 66], .8, .6); pose('air', bande(bruit(4), 3800, 5200) * (np.sin(2 * np.pi * 1.5 * tps(4)) > .4) * .12, 6.3, .5, .5); cause(7.45, 'C’était écrit quelque part ?', 300, .85, -.3); cause(8.6, 'Non.', 390, .9, .2, .25)
    t = tps(2.4); pose('effets', fondu(chirp(np.linspace(140, 520, len(t)) * (1 + .15 * np.sin(2 * np.pi * 7 * t))), .1, .1), 10.1, .5); pose('effets', bande(bruit(1.6), 60, 600) * np.linspace(1, .2, int(1.6 * SR)), 10.6, .9); pose('effets', bulle(200), 11.2, .8); [pose('batterie', clap(), 11.5 + i * T / 4, .08 + .05 * i) for i in range(8)]
    final(12.5, 15, 45, False, 41); t = tps(.9); pose('effets', fondu(chirp(700 + 250 * np.sin(2 * np.pi * 6 * t)), .1, .3), 15.6, .25); pose('effets', chirp(np.linspace(300, 1300, int(.8 * SR))) * np.sin(np.pi * tps(.8) / .8), 18.1, .25)

def camion():
    groove(0, 11, 'marche', 41, 1); pose("effets", moteur(10.6), .05, .42); pose('effets', klaxon(), .15, .5, .3); [pose('effets', choc(95), .55 + i * .47, .28, .3 - (i % 3) * .3) for i in range(21)]
    cause(4.85, 'C’est long.', 130, .9, -.3); cause(6.85, 'Je notais.', 235, .9, .3, .13, rauque=.15); cause(8.7, 'J’en suis à coin.', 235, .9, .3, .13, rauque=.15); pose('effets', klaxon(), 9.9, .3, -.6)
    for a, m in ((5, 77), (5.25, 77), (5.5, 81), (6, 79), (8, 79), (8.25, 79), (8.5, 82), (9, 81)): pose('air', pizz(m, .3), a, .5, -.2)
    final(11, 14, 43, True, 51); t = tps(1.0); s = moteur(1.0, 120); pose('effets', bande(s, 100, 1600) * np.linspace(.4, 1, len(s)), 11, .6, .4); pose('effets', pouet(1200), 11.5, .5); pose('effets', pouet(1200), 11.7, .5); s = moteur(.7, 140); pose('effets', bande(s, 100, 1600), 13.45, .6, -.4); pose('effets', pouet(1200), 17.2, .45); pose('effets', pouet(1200), 17.4, .45)

def voyante():
    groove(0, 11, 'suspense', 45); [pose('air', scie(n, .5), a, .16, .3) for a, n in ((0, [81, 80, 81, 76]), (4, [72, 76, 81]), (6.1, [77, 76, 74]), (8.6, [81, 80, 77, 76]))]; [pose('air', touche(int(m), .7), a, .14, rng.uniform(-.6, .6)) for a, m in zip(np.arange(.2, 11, .37), rng.choice([81, 84, 88, 93, 96], 30))]
    cause(.1, 'La boutique ouvre à quelle heure ?', 150, .8, -.4); cause(3.05, 'Je vois un neuf.', 215, .9, .1, .15); pose('effets', chirp(np.linspace(400, 900, int(.4 * SR))) * np.sin(np.pi * tps(.4) / .4), 4.5, .3); cause(4.95, 'Ah non. Un six.', 225, .9, .1, .11)
    cause(6.15, 'Je vois un parking.', 215, .9, .1, .13); pose('effets', touche(93, .6), 6.3, .3); cause(7.45, 'Et j’ai faim.', 215, .9, .1, .13); pose('effets', bulle(90), 7.7, .7); pose('effets', bulle(70), 7.9, .7); cause(8.65, 'Je vois du brouillard.', 215, .9, .1, .13)
    pose('effets', clochette(), 9.75, .4, -.4); cause(9.9, 'C’est sur leur site.', 150, .85, -.4, .08); cause(10.4, 'Je l’avais dit.', 240, .95, .2, .1); final(11, 14, 45, False, 61); [pose('effets', touche(84 + 3 * i, .5), 11.9 + i * .06, .25) for i in range(5)]; cause(17.05, 'Je vois', 215, .9, 0, .22)

def chat():
    groove(0, 9, 'jazz', 43); pose('air', miaou(), .3, .5, -.3); pose('effets', bande(bruit(1), 200, 900) * np.linspace(.1, .5, SR), 2, .5)
    for a, z in ((2, 3), (4, 5)): pose('effets', bande(bruit(z - a), 150, 700) * (.5 + .5 * np.sin(2 * np.pi * 14 * tps(z - a))), a, .4, .2); pose('effets', chirp(np.linspace(1300, 300, int(.38 * SR))) * np.linspace(.5, .2, int(.38 * SR)), z, .3, .5); pose('effets', choc(120), z + .4, 1.0, .5); pose('effets', verre(), z + .42, .35, .5)
    cause(2.65, 'Non.', 150, .9, .5, .22); cause(4.45, 'Non, non.', 160, .9, .5, .2); [pistes[k].__setitem__(slice(int(6.7 * SR), int(8 * SR)), pistes[k][int(6.7 * SR):int(8 * SR)] * .15) for k in ('basse', 'accords', 'batterie')]; cause(6.85, 'Bien. Gentil', 145, .8, .5, .15); pose('effets', touche(100, .1), 7.25, .15)
    pose('effets', choc(200), 8, .6, .3); cause(8.02, 'NON !', 210, 1.2, .5, .4); pose('effets', chirp(np.linspace(1300, 300, int(.38 * SR))) * .3, 8, .4, .5); pose('effets', choc(100), 8.42, 1.2, .5); pose('effets', verre(), 8.44, .5, .5); frappe(9.05, 10.9, .045, .6); groove(9, 11, 'bossa', 43); pose('air', bande(bruit(1.8), 40, 200) * (.5 + .5 * np.sin(2 * np.pi * 24 * tps(1.8))), 9.1, .9)
    final(11, 13.5, 43, True, 71); pose('air', miaou(560), 11.6, .5); pose('effets', chirp(np.linspace(1300, 300, int(.38 * SR))) * .3, 16.65, .4, .4); pose('effets', choc(110), 17.05, .9, .4); pose('air', miaou(600, .4), 17.08, .5, -.3)

def escargot():
    groove(0, 2, 'sport', 41); pose('effets', foule_(2), 0, .22); [pose('effets', touche(76, .3), a, .9) for a in (2, 2.5, 3)]; pose('effets', touche(88, .7), 3.5, .9); pose('effets', choc(200), 3.5, 1.3); pose('effets', foule_(1.6), 3.5, .4)
    groove(3.5, 8.5, 'sport', 41, 1); cause(4.8, 'Quel départ !', 190, .9, .2, .08); cause(6.8, 'La dame double.', 195, .95, .2, .08); [pose('effets', sabot(700), 6.6 + i * .3, .4, -.5 + i * .12) for i in range(8)]; [pose('effets', bulle(120), 3.8 + i * .6, .3) for i in range(8)]
    pose('air', bande(bruit(1), 4000, 5500) * (np.sin(2 * np.pi * 3 * tps(1)) > .5) * .15, 8.5, .5); cause(8.55, 'Le site charge.', 165, .9, .2, .14); pose('effets', rate(), 9.05, .3); groove(9.5, 11, 'sport', 44); pose('effets', foule_(1.6), 10.25, .6); pose('effets', applaudit(1.8), 10.4, .5); coup(10.25, [60, 64, 67, 72], .9, .5)
    for a, n in ((11, [60, 64, 67]), (11.5, [60, 65, 69]), (12, [62, 67, 71]), (12.5, [64, 67, 72])): coup(a, n, .7, .45)
    cause(11.4, 'Je pense à ma salade.', 115, 1.0, 0, .11); final(13, 15, 41, True, 81); s = souffle(.8, 500, 8000, .4); pose('effets', s, 13, .6); [pose('effets', sabot(600), 13.3 + i * .1, .35, .3) for i in range(16)]; [pose('effets', bulle(120), 15.5 + i * .5, .25) for i in range(6)]

def yeti():
    groove(0, 2.5, 'suspense', 40); pose('air', scie([76, 75, 71, 67], .6), .05, .2); pose('air', bande(bruit(2.5), 3800, 5200) * (np.sin(2 * np.pi * 3 * tps(2.5)) > .3) * .12, 0, .5, .5); t = tps(.7); pose('air', fondu(chirp(420 + 40 * np.sin(2 * np.pi * 5 * t)) * np.sin(np.pi * t / .7), .05, .1), 1.4, .3, -.6)
    groove(2.5, 7, 'marche', 40); [pose('effets', touche(84, .2), a, .3) for a in (2.55, 4.8)]; cause(2.95, 'Elle avait une porte.', 105, 1.0, 0, .12, rauque=.15); cause(5.15, 'Ça sentait le pain chaud.', 225, 1.0, 0, .11, rauque=.1)
    pose('effets', bande(bruit(.12), 1500, 9000) * np.exp(-tps(.12) * 30), 7, 1.2); pose('effets', boum(), 7, .7); coup(7, [52, 55, 58, 61], .8, .8); cause(8.15, 'C’est elle.', 170, .9, .4, .12); pose('effets', touche(88, .4), 8, .4)
    pose('air', bande(bruit(2.7), 40, 200) * .7, 9, .35); [pose('air', bande(bruit(.5), 2500, 9000) * np.sin(np.pi * tps(.5) / .5) * .6, 9.1, .5) for _ in (0,)]; [pose('batterie', kick(), 9 + i * .5, .35) for i in range(4)]; [pose('effets', bande(bruit(.25), 1500, 7000) * np.exp(-tps(.25) * 10), a, .4, .6) for a in (9.75, 9.95, 10.4)]; [pose('effets', pas(90), 10.78 + i * .17, .7, .5 - i * .1) for i in range(4)]
    cause(11.3, 'Coucou !', 260, 1.2, .1, .2); coup(11.25, [57, 61, 64, 69], .7); pose('effets', clochette(), 11.3, .4); final(12, 14.5, 45, True, 91); [pose('effets', pas(130), 14.95 + i * .35, .3, -.4 + i * .1) for i in range(8)]

def fantome():
    groove(0, 9.5, 'suspense', 38); [pose('air', scie(n, .5), a, .17, -.3) for a, n in ((0, [74, 77, 81, 80]), (4.2, [74, 73, 74]))]; cause(2.8, 'Bonjour !', 175, .8, -.3); cause(4.05, 'Hé ho !', 185, .9, -.3, .2)
    [pose('effets', scie([62 + 5 * i, 74 + 5 * i], .2), a, .3) for i, a in enumerate((3.1, 4.4))]; [pose('effets', sabot(420), 2.6 + i * .24, .3, .5 - i * .08) for i in range(12)]; cause(5.65, 'Je suis là !', 190, .9, -.3); groove(5.5, 7.75, 'bossa', 38); [pose('batterie', charley(), 5.5 + i * .125, .5 if i % 4 == 0 else .3, (-.6, .6)[i % 2]) for i in range(18)]
    cause(6.6, 'Il fait froid, non ?', 150, .85, .4); cause(7.95, 'Y a personne.', 230, .85, .5, .1); pose('air', voix('uuu', 165, .3, -.25), 8.8, 1.0, -.3); pose('effets', triste(), 8.75, .16); pose('effets', clochette(), 9.8, .6); t = tps(.5); pose('effets', souffle(.6, 400, 9000, .5), 10.15, .7)
    final(10.5, 14, 43, True, 101); pose('effets', touche(91, .9), 10.25, .5); cause(11.25, 'Ah ! Vous étiez là ?', 215, .95, .4); pose('effets', scie([79, 91], .3), 10.3, .25); pose('air', voix('uu', 190, .25, .5), 17.05, .9, .2)

FETE_ = None
{'fuite': fuite, 'chameau': chameau, 'ouvert': ouvert, 'dino': dino, 'cookies': cookies, 'neveu': neveu, 'pigeon': pigeon, 'alien': alien, 'camion': camion, 'voyante': voyante, 'chat': chat, 'escargot': escargot, 'yeti': yeti, 'fantome': fantome}[SPOT]()
FETE = FETE_ or {'fuite': (18, 28), 'chameau': (12.5, 18.5), 'ouvert': (12.5, 18.5), 'dino': (14, 18.5)}[SPOT]; NOYE = [10.8, 12, 15.85, 16] if SPOT == 'fuite' else [97, 98, 99, 100]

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
