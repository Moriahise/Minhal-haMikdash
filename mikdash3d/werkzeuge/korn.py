"""Erzeugt public/textures/korn.webp: das feine Korn von Stein aus der Nähe, zugleich die großen Flecken aus der Ferne.

Aufruf:  python werkzeuge/korn.py      Eigene, berechnete Textur, braucht keine Vorlagen.

Rot und Grün: Neigung der Oberfläche; Blau: Helligkeit, von groben bis zu feinen Stufen, Mittelwert 0,5.
"""
import pathlib
import numpy as np
from PIL import Image

N = 512
rng = np.random.default_rng(3761)
k = np.hypot(np.fft.fftfreq(N)[:, None] * N, np.fft.fftfreq(N)[None] * N)


def rauschen(steil, ab=0, bis=1e9):
    a = np.fft.fft2(rng.standard_normal((N, N))) * np.where((k >= ab) & (k <= bis), 1 / np.maximum(k, 1) ** steil, 0)
    a = np.fft.ifft2(a).real
    return (a - a.mean()) / a.std()


# Kalkstein: weiches Korn, dazu kleine Poren in Nestern
nester = np.clip(rauschen(1.6, 2, 24) * .5 + .3, 0, 1)
poren = np.clip((rauschen(.3, 30, 120) - 1.25) / .5, 0, 1) * nester
hoehe = rauschen(1.0, 8) * .5 + rauschen(.2, 50, 200) * .34 - poren * 2.6
dx = (np.roll(hoehe, -1, 1) - np.roll(hoehe, 1, 1)) * .55
dy = (np.roll(hoehe, -1, 0) - np.roll(hoehe, 1, 0)) * .55
l = np.sqrt(dx * dx + dy * dy + 1)
ton = rauschen(1.05, 1) * .12 + rauschen(.15, 60, 220) * .055 - poren * .42
ton += .5 - ton.mean()
bild = np.dstack([-dx / l * .5 + .5, dy / l * .5 + .5, ton])
ziel = pathlib.Path(__file__).resolve().parent.parent / 'public' / 'textures' / 'korn.webp'
Image.fromarray((np.clip(bild, 0, 1) * 255).round().astype(np.uint8)).save(ziel, quality=90, method=6)
print(ziel.name, ziel.stat().st_size // 1024, 'KB')
