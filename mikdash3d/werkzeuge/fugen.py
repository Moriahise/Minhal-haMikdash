"""Macht die Fugen in den Farbkarten von Quaderwerk und Pflaster um zwei Bildpunkte schmaler und hellt einen Block auf.

Einmal auf das Ergebnis von texturen.py anwenden:  python werkzeuge/fugen.py
"""
import pathlib
import numpy as np
from PIL import Image, ImageFilter

Z = pathlib.Path(__file__).resolve().parent.parent / 'public' / 'textures'
for name in ('quader', 'pflaster'):
    p = Z / f'{name}_farbe.webp'
    bild = Image.open(p).convert('RGB')
    a = np.asarray(bild, float).copy()
    if name == 'quader':  # Lage 2: ein Block, der so dunkel war, dass man ihn überall wiedererkannte
        block = a[2 * 128 + 3:3 * 128 - 3, 131:250]
        block *= 197 / block.mean()
    n = np.pad(a, ((4, 4), (4, 4), (0, 0)), 'wrap')
    gross = Image.fromarray(np.clip(n, 0, 255).astype(np.uint8))
    breit = np.asarray(gross.filter(ImageFilter.MaxFilter(3)), float)[4:-4, 4:-4]
    mitte = np.asarray(gross.filter(ImageFilter.MedianFilter(9)), float)[4:-4, 4:-4]
    # Übergang weich, sonst sieht man aus der Nähe einzelne Bildpunkte
    fuge = np.clip((.97 - a.mean(2) / mitte.mean(2)) / .12, 0, 1)[..., None]
    a = a * (1 - fuge) + breit * fuge
    Image.fromarray(np.clip(a, 0, 255).round().astype(np.uint8)).save(p, quality=84, method=6)
    print(name, p.stat().st_size // 1024, 'KB')
