"""Erzeugt die PBR-Texturen in public/textures/.

Aufruf:  python werkzeuge/texturen.py <Ordner mit entpackten ambientCG-Paketen (1K-JPG)>

Fotovorlagen (CC0, ambientcg.com): Travertine009, Marble021, Metal048A, Wood092,
Ground109, Ground103, Rock051, Fabric036. Quaderwerk, Pflaster und Laub sind
eigene, berechnete Texturen. Farbkarten sind neutral normiert (Mittelwert 0,8),
damit die Farbe der Bauteile aus dem Modell kommt.
"""
import sys, pathlib
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

Q = pathlib.Path(sys.argv[1])
Z = pathlib.Path(__file__).resolve().parent.parent / 'public' / 'textures'
Z.mkdir(parents=True, exist_ok=True)
N = 1024
rng = np.random.default_rng(613)


def foto(name, art, n=N):
    im = Image.open(Q / name / f'{name}_1K-JPG_{art}.jpg')
    im = im.convert('L' if im.mode.startswith('I') or art in ('Displacement', 'Roughness') else 'RGB').resize((n, n), Image.LANCZOS)
    return np.asarray(im, dtype=np.float32) / 255


def grau(a):
    return a @ np.array([.3, .59, .11], dtype=np.float32) if a.ndim == 3 else a


def rauschen(n, skala, okt=5):
    """Kachelbares Rauschen über gefilterte Fourier-Koeffizienten."""
    f = np.fft.fft2(rng.standard_normal((n, n)))
    k = np.hypot(np.fft.fftfreq(n)[:, None] * n, np.fft.fftfreq(n)[None] * n)
    a = np.fft.ifft2(f * np.where(k > 0, 1 / (1 + (k / skala) ** 1.7), 0)).real
    return ((a - a.mean()) / a.std()).astype(np.float32)


def weich(a, r):
    n = a.shape[0]
    k = np.exp(-2 * (np.pi * r) ** 2 * (np.fft.fftfreq(n)[:, None] ** 2 + np.fft.fftfreq(n)[None] ** 2))
    return np.fft.ifft2(np.fft.fft2(a) * k).real.astype(np.float32)


def speichern(name, farbe, hoehe=None, normal=None, rau=None, staerke=3., ao=None):
    f = farbe / farbe.mean() * .8 if farbe.ndim == 3 else np.repeat((farbe / farbe.mean() * .8)[..., None], 3, 2)
    Image.fromarray((np.clip(f, 0, 1) * 255).astype(np.uint8)).save(Z / f'{name}_farbe.webp', quality=76, method=6)
    if normal is None:
        dx = (np.roll(hoehe, -1, 1) - np.roll(hoehe, 1, 1)) * staerke
        dy = (np.roll(hoehe, -1, 0) - np.roll(hoehe, 1, 0)) * staerke
        v = np.dstack([-dx, dy, np.ones_like(dx)])
        normal = v / np.linalg.norm(v, axis=2, keepdims=True) * .5 + .5
    bild = Image.fromarray((np.clip(normal, 0, 1) * 255).astype(np.uint8))
    if name == 'stoff':  # nur an Figuren, dort genügt die halbe Kantenlänge
        bild = bild.resize((512, 512), Image.LANCZOS)
    bild.save(Z / f'{name}_normal.webp', quality=75, method=6)
    r = rau if rau is not None else np.full((N, N), .85, np.float32)
    orm = np.dstack([ao if ao is not None else np.ones_like(r), r, np.zeros_like(r)])
    Image.fromarray((np.clip(orm, 0, 1) * 255).astype(np.uint8)).resize((512, 512), Image.LANCZOS).save(Z / f'{name}_rau.webp', quality=80)


def lagen(n, reihen, minb, maxb, randschlag, fuge):
    """Quaderverband: Höhe, Blocknummer, Abstand zum Blockrand (in Pixeln)."""
    rand = np.zeros((n, n), np.float32); nummer = np.zeros((n, n), np.int32); z = 0
    y0 = np.linspace(0, n, reihen + 1).astype(int); x = np.arange(n)
    for r in range(reihen):
        breiten = []
        while sum(breiten) < 1: breiten.append(rng.uniform(minb, maxb))
        b = np.cumsum(np.array(breiten) / sum(breiten)) * n; versatz = rng.uniform(0, n)
        kanten = np.concatenate([[0], b]); xx = (x + versatz) % n
        i = np.clip(np.searchsorted(kanten, xx, 'right') - 1, 0, len(b) - 1)
        dx = np.minimum(xx - kanten[i], kanten[i + 1] - xx); yy = np.arange(y0[r], y0[r + 1]); dy = np.minimum(yy - y0[r], y0[r + 1] - 1 - yy)
        rand[y0[r]:y0[r + 1]] = np.minimum(dx[None], dy[:, None]); nummer[y0[r]:y0[r + 1]] = z + i; z += len(b)
    h = np.clip(rand / fuge, 0, 1) * .55 + np.clip((rand - randschlag) / 5, 0, 1) * .45
    return h, nummer, rand


kalk = grau(foto('Travertine009', 'Color')); kalk = kalk / weich(kalk, 60)
korn, fleck, fein = rauschen(N, 90), rauschen(N, 7), rauschen(N, 300)

# Kalksteinquader mit Randschlag (herodianischer Typ): 8 Lagen je Kachel
h, nr, rand = lagen(N, 8, .10, .26, 9, 2.5)
hell = rng.normal(0, .045, nr.max() + 1)[nr]; warm = np.abs(rng.normal(0, .02, nr.max() + 1))[nr] - .008
boss = np.clip((rand - 9) / 5, 0, 1)
f = (.80 + hell + korn * .018 + fleck * .022 + (kalk - 1) * .30) * np.where(rand < 2.2, .62, 1)
farbe = np.dstack([f * (1 + warm + .012), f, f * (1 - warm * 1.6 - .012)])
speichern('quader', farbe, h + boss * (korn * .055 + fein * .03) + fein * .012, rau=np.clip(.86 + korn * .03, 0, 1), staerke=3.2, ao=np.clip(.55 + rand / 10, 0, 1))

# Bodenplatten: große, eng gefugte Platten, leicht abgetreten
h, nr, rand = lagen(N, 5, .16, .34, 3, 2)
hell = rng.normal(0, .04, nr.max() + 1)[nr]
f = (.80 + hell + korn * .014 + fleck * .02 + (kalk - 1) * .22) * np.where(rand < 1.8, .66, 1)
speichern('pflaster', np.dstack([f * 1.012, f, f * .985]), np.clip(rand / 3, 0, 1) * .6 + fleck * .03 + korn * .02, rau=np.clip(.62 + fleck * .05 + korn * .02, .4, 1), staerke=2.4, ao=np.clip(.6 + rand / 8, 0, 1))

# Marmorlagen des Heichal: weiß, bläulich, grünlich im Wechsel, vor- und zurückspringend (Sukka 51b)
h, nr, rand = lagen(N, 8, .14, .30, 3, 2); m = foto('Marble021', 'Color'); lage = (np.arange(N) * 8 // N) % 4
ton = np.array([[1.03, 1.03, 1.0], [.93, .965, 1.01], [1.03, 1.03, 1.0], [.935, .99, .955]], np.float32)[lage][:, None]
f = m * ton * (1 + rng.normal(0, .025, nr.max() + 1)[nr])[..., None] * np.where(rand < 1.6, .72, 1)[..., None]
speichern('marmorlagen', f, np.clip(rand / 2, 0, 1) * .5 + (lage % 2)[:, None] * .8, rau=np.clip(.30 + fleck * .04, .15, 1), staerke=2., ao=np.clip(.6 + rand / 6, 0, 1))
speichern('marmor', m / m.mean(axis=(0, 1), keepdims=True), normal=foto('Marble021', 'NormalGL'), rau=np.clip(foto('Marble021', 'Roughness') * .8 + .1, 0, 1))

# Gold: getriebene Platten (eine Elle auf eine Elle, dünn wie ein Golddinar, vgl. Schekalim 4:4; Middot 4:1)
yy, xx = np.mgrid[0:N, 0:N]; p = 256; rand = np.minimum.reduce([xx % p, p - 1 - xx % p, yy % p, p - 1 - yy % p]).astype(np.float32)
beule = weich(rng.standard_normal((N, N)).astype(np.float32), 9); beule /= beule.std()
speichern('gold', .82 + beule * .012 + korn * .012, np.clip(rand / 5, 0, 1) * 1.1 + beule * .20, rau=np.clip(.27 + fleck * .035 + np.where(rand < 3, .2, 0), .12, 1), staerke=1.3, ao=np.clip(.7 + rand / 12, 0, 1))

w = foto('Wood092', 'Color'); w = w / w.mean(axis=(0, 1), keepdims=True); speichern('holz', w, normal=foto('Wood092', 'NormalGL'), rau=np.clip(foto('Wood092', 'Roughness'), .5, 1))
g = grau(foto('Ground109', 'Color')) * .55 + grau(foto('Ground103', 'Color')) * .45; g = g / weich(g, 90)
speichern('boden', .8 + (g - 1) * .5, normal=foto('Ground103', 'NormalGL') * .5 + foto('Ground109', 'NormalGL') * .5, rau=np.full((N, N), .95, np.float32))
r = grau(foto('Rock051', 'Color')); r = r / weich(r, 80)
speichern('fels', .8 + (r - 1) * .55, normal=foto('Rock051', 'NormalGL'), rau=np.full((N, N), .92, np.float32))
s = grau(foto('Fabric036', 'Color')); speichern('stoff', .8 + (s / s.mean() - 1) * .4, normal=foto('Fabric036', 'NormalGL'), rau=np.full((N, N), .93, np.float32))

# Wasser: kachelbare Wellen
a = weich(rauschen(N, 8), 6) + weich(rauschen(N, 26), 4) * .4; dx = (np.roll(a, -1, 1) - np.roll(a, 1, 1)) * 9; dy = (np.roll(a, -1, 0) - np.roll(a, 1, 0)) * 9
v = np.dstack([-dx, dy, np.ones_like(dx)]); v /= np.linalg.norm(v, axis=2, keepdims=True)
Image.fromarray(((v * .5 + .5) * 255).astype(np.uint8)).resize((512, 512), Image.LANCZOS).save(Z / 'wasser_normal.webp', quality=88)


def laub(name, anzahl, laenge, breite, farben, n=512):
    im = Image.new('RGBA', (n * 2, n * 2), (*farben[0], 0)); d = ImageDraw.Draw(im)
    for zweig in range(20):
        w0 = rng.uniform(0, 2 * np.pi); x, y = n + rng.uniform(-230, 230), n + rng.uniform(-230, 230)
        for i in range(anzahl):
            w0 += rng.normal(0, .16); x += np.cos(w0) * laenge * .30; y += np.sin(w0) * laenge * .30
            if not (90 < x < 2 * n - 90 and 90 < y < 2 * n - 90): break
            for s in (-1, 1):
                w1 = w0 + s * rng.uniform(.5, 1.1); L = laenge * rng.uniform(.75, 1.15); c = farben[rng.integers(len(farben))]
                ex, ey = x + np.cos(w1) * L, y + np.sin(w1) * L; mx, my = (x + ex) / 2, (y + ey) / 2; nx, ny = -np.sin(w1) * breite, np.cos(w1) * breite
                d.polygon([(x, y), (mx + nx, my + ny), (ex, ey), (mx - nx, my - ny)], fill=(*c, 255)); d.line([(x, y), (ex, ey)], fill=tuple(int(v * 1.12) for v in c) + (255,), width=2)
            d.line([(x, y), (x - np.cos(w0) * laenge * .3, y - np.sin(w0) * laenge * .3)], fill=(104, 92, 70, 255), width=5)
    im.resize((n, n), Image.LANCZOS).save(Z / f'{name}.webp', quality=86)


laub('laub_olive', 26, 74, 9, [(124, 138, 104), (142, 154, 122), (103, 119, 86), (160, 169, 140)])
laub('laub_rund', 26, 66, 19, [(92, 118, 62), (108, 134, 72), (78, 102, 52), (120, 143, 84)])
laub('laub_nadel', 34, 62, 4, [(62, 88, 66), (74, 101, 77), (52, 76, 58), (88, 112, 86)])
print(*(f'{p.name} {p.stat().st_size // 1024} KB' for p in sorted(Z.iterdir())), sep='\n')
