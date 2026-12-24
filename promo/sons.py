# Instruments et bruitages synthétisés (numpy), partagés par les reels.
import os, wave
import numpy as np
SR = 48000
rng = np.random.default_rng(7)
T = lambda d: np.arange(int(SR * d)) / SR
def put(bus, x, t, g=1., pan=0.):
    i = int(round(t * SR)); x = x[:max(0, len(bus) - i)]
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
def ecrire(x, nom):
    n = len(x) - int(.05 * SR); x[n:] *= np.linspace(1, 0, len(x) - n)[:, None]
    x = np.tanh(x / np.percentile(np.abs(x), 99.7) * .85) * .89
    out = os.path.join(os.path.dirname(__file__), 'audio'); os.makedirs(out, exist_ok=True)
    with wave.open(os.path.join(out, nom), 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes())
