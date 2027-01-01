#!/usr/bin/env python3
"""Démo artisan : fabrique la façade « avant » à partir de la photo « après » (murs ternis, toit et pelouse passés).
   python3 tools/build-demo-avant.py        → demos/btp/img/avant.webp"""
import os
import numpy as np
from PIL import Image, ImageFilter

IMG = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "demos", "btp", "img")
im = Image.open(os.path.join(IMG, "apres.webp")).convert("RGB"); a = np.asarray(im, np.float32) / 255
h, w, _ = a.shape; rng = np.random.default_rng(7)
def taches(n, flou):  # bruit doux, 0..1
    g = Image.fromarray((rng.random((n, int(n * w / h))) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC).filter(ImageFilter.GaussianBlur(flou))
    g = np.asarray(g, np.float32); return ((g - g.min()) / (g.max() - g.min()))[..., None]
gris = a @ np.array([.3, .59, .11], np.float32)
b = gris[..., None] * .72 + a * .28                                   # couleurs passées
b = b * np.array([.86, .80, .68], np.float32)                         # crasse jaunie
b *= 1 - .34 * taches(14, 6) * taches(60, 2)                          # salissures
b = np.clip((b - .5) * .92 + .44, 0, 1)
Image.fromarray((b * 255).astype(np.uint8)).save(os.path.join(IMG, "avant.webp"), "WEBP", quality=70, method=6)
