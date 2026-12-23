# Bande-son du reel, entièrement synthétisée (numpy) : aucune musique ni échantillon sous licence.
#   python3 promo/reel/audio.py  →  promo/audio/reel.wav
import os, wave
import numpy as np
SR, D, B = 48000, 29.5, .6
N = int(SR * D); mus = np.zeros((N, 2)); fx = np.zeros((N, 2)); duck = np.ones(N); rng = np.random.default_rng(7)
T = lambda d: np.arange(int(SR * d)) / SR
def put(bus, x, t, g=1., pan=0.):
    i = int(round(t * SR)); x = x[:max(0, N - i)]
    bus[i:i + len(x), 0] += x * g * np.cos((pan + 1) * np.pi / 4) * 1.41; bus[i:i + len(x), 1] += x * g * np.sin((pan + 1) * np.pi / 4) * 1.41
def bruit(d, lo, hi):
    n = int(SR * d); F = np.fft.rfft(rng.standard_normal(n)); f = np.fft.rfftfreq(n, 1 / SR); F *= 1 / (1 + (lo / np.maximum(f, 1)) ** 4) / (1 + (f / hi) ** 4); x = np.fft.irfft(F, n); return x / np.abs(x).max()
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def kick(d=.34): t = T(d); return np.sin(2 * np.pi * (48 * t + 5.2 * (1 - np.exp(-t * 32)))) * np.exp(-t * 9) + .25 * np.exp(-t * 400)
def clap(): t = T(.22); return bruit(.22, 900, 7000) * (np.exp(-t * 26) + .6 * np.exp(-np.abs(t - .012) * 300))
def hat(d=.05): return bruit(.12, 7500, 16000) * np.exp(-T(.12) / d * 3)
def basse(m, d): t = T(d); f = hz(m); return np.tanh(1.8 * (np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t))) * np.minimum(1, t * 200) * np.exp(-t * 2.2) * np.minimum(1, (d - t) * 60)
def pince(m, d=.5, br=6.): t = T(d); f = hz(m); return sum(np.sin(2 * np.pi * f * k * t) / k * np.exp(-t * (br + k * 5)) for k in (1, 2, 3, 4, 5)) * np.minimum(1, t * 600)
def nappe(ms, d): t = T(d); return sum(np.sin(2 * np.pi * hz(m) * (1 + e) * t + k) + .3 * np.sin(4 * np.pi * hz(m) * (1 + e) * t) for m in ms for k, e in enumerate((-.0022, .0022))) / len(ms) * np.minimum(1, t * 8) * np.minimum(1, (d - t) * 5)
def pop(f0, f1): t = T(.13); return np.sin(2 * np.pi * (f0 * t + (f1 - f0) * t ** 2 / .26)) * np.exp(-t * 26) * np.minimum(1, t * 900)
def tic(): t = T(.03); return bruit(.03, 1800, 6000) * np.exp(-t * 220)
def tap(): t = T(.07); return .8 * np.sin(2 * np.pi * 190 * t) * np.exp(-t * 60) + .5 * bruit(.07, 1500, 7000) * np.exp(-t * 160)
def souffle(d, inv=False): t = T(d); x = bruit(d, 300, 5000) * np.sin(np.pi * t / d) ** 2; return x[::-1] if inv else x
def coup(): t = T(1.3); return np.sin(2 * np.pi * (36 * t + 6 * (1 - np.exp(-t * 14)))) * np.exp(-t * 3.2) + .4 * bruit(1.3, 60, 900) * np.exp(-t * 9)
def cloche(m): t = T(1.1); f = hz(m); return (np.sin(2 * np.pi * f * t) + .4 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6)) * np.exp(-t * 4.5) * np.minimum(1, t * 500)
def frappe(t0, g=1.):
    put(mus, kick(), t0, .85 * g); i = int(t0 * SR); n = min(N - i, int(.3 * SR)); duck[i:i + n] = np.minimum(duck[i:i + n], 1 - .6 * np.exp(-np.arange(n) / SR * 11))

# 1 · avant : la mineur, retenu, un peu inquiet
for k in range(19):
    t0 = k * B
    if t0 > 10.7: break
    frappe(t0, .75 if k % 2 == 0 else .0001)
    if k % 4 == 2: put(mus, clap(), t0, .22)
    for h in (0, .5): put(mus, hat(.03), t0 + h * B, .07 + .04 * (h > 0), .3)
    m = (33, 33, 29, 31)[k // 4 % 4]; put(mus, basse(m, .5), t0 + (0 if k % 2 == 0 else .3), .3)
    for j, n in enumerate(((57, 60), (64, 60), (57, 65), (64, 62))[k % 4]): put(mus, pince(n + (0 if k // 4 % 4 < 2 else -2)), t0 + j * B / 2, .13, -.35 + .7 * j)
# 2 · silence, choc, rembobinage
put(fx, coup(), 11, .95); put(fx, clap(), 11, .3)
t = T(1.5); ph = 2 * np.pi * np.cumsum(260 + 900 * np.sin(np.pi * t / 1.5) ** 2 + 160 * np.sin(2 * np.pi * 11 * t)) / SR
put(fx, (np.sign(np.sin(ph)) * .12 + bruit(1.5, 700, 5000) * .3 * (.6 + .4 * np.sin(2 * np.pi * 17 * t))) * np.sin(np.pi * t / 1.5) ** .5, 11.9, .5)
put(fx, bruit(.9, 1000, 9000) * T(.9) ** 2, 12.5, .35)
# 3 · après : la majeur, plein
ACC = [(57, 61, 64, 68), (54, 57, 61, 64), (50, 57, 61, 66), (52, 56, 59, 66)]; BAS = [33, 30, 26, 28]
for k in range(21):
    t0 = 13.4 + k * B; c = k // 4 % 4; plein = k < 18
    if plein or k == 18: frappe(t0)
    if plein:
        if k % 2: put(mus, clap(), t0, .38)
        for h in range(4): put(mus, hat(.03 if h != 2 else .07), t0 + h * B / 4, (.09, .05, .14, .05)[h], .3)
        if k % 4 == 1: frappe(t0 + .75 * B, .6)
    for h, g in ((0, .4), (.5, .3), (.75, .26)):
        if plein: put(mus, basse(BAS[c] + (12 if h == .75 else 0), .26), t0 + h * B, g)
    if k % 4 == 0: put(mus, nappe(ACC[c], min(4 * B, 26 - t0)), t0, .12)
    for h in range(4): put(mus, pince(ACC[c][(h * 3 + k) % 4] + 12, .4, 7), t0 + h * B / 4, .1 if plein else .13, (-.5, .5, -.2, .2)[h])
for m in (45, 57, 61, 64, 68, 73): put(mus, nappe((m,), 3.4), 26, .06); put(mus, pince(m + 12, 1.6, 1.6), 26, .12)
frappe(26); put(mus, basse(33, 1.4), 26, .4)
for k in range(5): put(mus, pince((73, 76, 80, 76, 73)[k], .7, 4), 26.6 + k * B, .1, (-.4, .4)[k % 2])
# 4 · bruitages, calés sur reel.js
for a, moi in [(.03, 0), (1.3, 0), (2.9, 1), (9.7, 1), (10.2, 0), (10.6, 0), (10.85, 0), (19.65, 1), (20.2, 0), (20.6, 0), (29, 0)]: put(fx, pop(*((420, 760) if moi else (760, 1180))), a, .42, .15 if moi else -.15)
for i in range(20): put(fx, tic(), 5 + i * 1.05 / 20 + rng.uniform(-.01, .01), .2 + .1 * rng.random())
for a in (7.25, 14.6, 17.2, 17.4, 17.65, 18.0, 18.25, 18.7): put(fx, tap(), a, .5)
for a in (4.55, 7.3, 9.25, 13.4, 14.65, 15.7, 16.95, 19.3, 20.95, 22.35, 22.95, 23.55, 24.15): put(fx, souffle(.36), a - .05, .16)
for m, a in ((81, 18.75), (88, 18.85)): put(fx, cloche(m), a, .2)
for m, a in ((76, 21.5), (81, 21.6), (85, 21.7)): put(fx, cloche(m), a, .24)
put(fx, coup(), 24.2, .45)

x = mus * duck[:, None] * .8 + fx
x[int(29.45 * SR):] *= np.linspace(1, 0, N - int(29.45 * SR))[:, None]
x = np.tanh(x / np.percentile(np.abs(x), 99.7) * .85) * .89
out = os.path.join(os.path.dirname(__file__), '..', 'audio'); os.makedirs(out, exist_ok=True)
with wave.open(os.path.join(out, 'reel.wav'), 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes())
