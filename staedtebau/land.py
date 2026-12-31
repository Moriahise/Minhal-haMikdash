"""Relief des ganzen Landes für die 3D-Karte (Jecheskel 47–48).

Quellen: Höhen Copernicus GLO-90, Bodenbedeckung ESA WorldCover 2021. Kartenraum in Kilometern um den
Berg des Hauses, x nach Osten, y nach Süden, wie in mikdash3d/src/kuenftig/land.js.

  python -m staedtebau land      schreibt blaupause/data/land/{land.hoehe,nah.jpg,fern.jpg,muendung.hoehe}
"""
from __future__ import annotations

import concurrent.futures as cf
import heapq
import json
import os
import zlib
from pathlib import Path

import numpy as np

MITTE = (35.2354, 31.778)
KX, KY = 94.6, 110.9            # km je Grad auf der Breite des Berges
DEM = "https://copernicus-dem-90m.s3.amazonaws.com/{n}/{n}.tif"
WC = "https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_{n}_Map.tif"
# Ausschnitte: x0, y0, x1, y1 in km; schritt = Gitter der Höhen, punkt = ein Bildpunkt
NAH = {"x0": -160, "y0": -330, "x1": 200, "y1": 150, "schritt": 1, "punkt": 0.25}
FERN = {"x0": -700, "y0": -800, "x1": 700, "y1": 700, "schritt": 7, "punkt": 1.75}
# Der Strom: zwei Läufe vom Haus zum östlichen und zum hinteren Meer (47,8; Secharja 14,8)
HAUS = (0.0, 0.0)
FARBE = {10: (92, 116, 70), 20: (140, 142, 92), 30: (170, 164, 112), 40: (178, 172, 108), 50: (176, 168, 120),
         60: (206, 184, 142), 70: (238, 240, 240), 90: (110, 138, 96), 95: (110, 138, 96), 100: (150, 150, 110)}
MEER, SEE = np.array((74, 122, 146)), np.array((70, 134, 156))


def _kachel(url: str, px: int, mittel: bool):
    import rasterio
    from rasterio.enums import Resampling
    try:
        with rasterio.open(url) as d:
            return d.read(1, out_shape=(px, px), resampling=Resampling.average if mittel else Resampling.nearest)
    except rasterio.errors.RasterioIOError as e:
        if "404" in str(e) or "403" in str(e) or "not recognized" in str(e) or "does not exist" in str(e):
            return None                # offenes Meer: keine Kachel
        raise


def _mosaik(a: dict, grad: int, je_grad: int, url, mittel: bool) -> tuple[np.ndarray, float, float]:
    """Alle Kacheln über dem Ausschnitt -> (Raster von Norden nach Süden, Länge und Breite der linken oberen Ecke)"""
    lon0, lon1 = MITTE[0] + a["x0"] / KX - 0.1, MITTE[0] + a["x1"] / KX + 0.1
    lat1, lat0 = MITTE[1] - a["y0"] / KY + 0.1, MITTE[1] - a["y1"] / KY - 0.1
    los = range(int(np.floor(lon0 / grad)) * grad, int(np.ceil(lon1)), grad)
    las = range(int(np.floor(lat0 / grad)) * grad, int(np.ceil(lat1)), grad)
    px = grad * je_grad
    g = np.zeros((len(las) * px, len(los) * px), np.float32)
    with cf.ThreadPoolExecutor(12) as ex:
        for (la, lo), v in zip([(la, lo) for la in las for lo in los],
                               ex.map(lambda k: _kachel(url(*k), px, mittel), [(la, lo) for la in las for lo in los])):
            if v is not None:
                z, s = (las[-1] - la) // grad * px, (lo - los[0]) // grad * px
                g[z:z + px, s:s + px] = v
    return g, float(los[0]), float(las[-1] + grad)


def _lesen(mosaik, je_grad: int, x: np.ndarray, y: np.ndarray, ordnung: int) -> np.ndarray:
    from scipy import ndimage as ndi
    g, lon0, lat1 = mosaik
    s, z = (MITTE[0] + x / KX - lon0) * je_grad - 0.5, (lat1 - (MITTE[1] - y / KY)) * je_grad - 0.5
    return ndi.map_coordinates(g, np.meshgrid(z, s, indexing="ij"), order=ordnung, mode="nearest")


def ausschnitt(a: dict, je_grad: int, aussen: dict | None = None) -> dict:
    """-> Höhengitter und Bild eines Ausschnitts. aussen: das weitere Bild; Meer und Rand gehen darin auf."""
    from scipy import ndimage as ndi
    hoch = _mosaik(a, 1, je_grad, lambda la, lo: DEM.format(
        n=f"Copernicus_DSM_COG_30_N{la:02d}_00_E{lo:03d}_00_DEM"), True)
    decke = _mosaik(a, 3, je_grad, lambda la, lo: WC.format(n=f"N{la:02d}E{lo:03d}"), False)
    p = a["punkt"]
    bx, by = np.arange(a["x0"] + p / 2, a["x1"], p), np.arange(a["y0"] + p / 2, a["y1"], p)
    z, wc = _lesen(hoch, je_grad, bx, by, 1), _lesen(decke, je_grad, bx, by, 0)
    # Farben weich gemischt, die Wasserflächen mit klarem Rand
    wasser = (wc == 80) | (wc == 0)
    meer = wasser & (np.abs(z) < 2)
    land = np.where(wasser, 60, wc)
    bild = np.zeros((*z.shape, 3), np.float32)
    for k, f in FARBE.items():
        bild += ndi.gaussian_filter((land == k).astype(np.float32), 1.3)[..., None] * np.array(f, np.float32)
    # Hohe Lagen heller, dazu Licht von Nordwesten auf überhöhtem Gelände
    bild *= (1 + np.clip(z, 0, 2800) / 2800 * 0.12)[..., None]
    gz, gs = np.gradient(ndi.gaussian_filter(z, 0.7) / 1000 / p * 5)
    licht = (-gs * 0.5 * -1 - gz * 0.5 * -1 + 0.72) / np.sqrt(1 + gs * gs + gz * gz)
    bild *= np.clip(0.42 + 0.8 * licht, 0.45, 1.3)[..., None]
    tief = np.clip(ndi.distance_transform_edt(meer) * p / 60, 0, 1)
    if aussen:                         # Farbe des Meeres nach dem weiten Bild, sonst sieht man die Kante
        zs = np.meshgrid((by - aussen["by"][0]) / aussen["punkt"], (bx - aussen["bx"][0]) / aussen["punkt"], indexing="ij")
        tief = ndi.map_coordinates(aussen["tief"], zs, order=1, mode="nearest")
    tief = tief[..., None]
    bild = np.where(meer[..., None], MEER * (1 - 0.28 * tief), np.where((wasser & (wc == 80))[..., None], SEE, bild))
    if aussen:                         # die letzten 25 km gehen in das weite Bild über
        weit = np.stack([ndi.map_coordinates(aussen["bild"][..., k].astype(np.float32), zs, order=1, mode="nearest")
                         for k in range(3)], -1)
        yy, xx = np.meshgrid(by, bx, indexing="ij")
        rand = np.minimum.reduce([xx - a["x0"], a["x1"] - xx, yy - a["y0"], a["y1"] - yy])
        k = np.clip(rand / 25, 0, 1)[..., None]
        bild = bild * k + weit * (1 - k)
    gx, gy = (np.arange(a[f"{k}0"], a[f"{k}1"] + 0.01, a["schritt"]) for k in "xy")
    return {"z": z, "wasser": wasser, "bild": np.clip(bild, 0, 255).astype(np.uint8), "bx": bx, "by": by, "tief": tief[..., 0], "punkt": p,
            "gitter": _lesen(hoch, je_grad, gx, gy, 1)}


def lauf(z: np.ndarray, bx, by, ziel: np.ndarray, von=HAUS, grob=0.3, stellen=2) -> list[list[float]]:
    """Leichtester Weg des Wassers vom Haus zum Ziel: bergab umsonst, bergauf sehr teuer."""
    p = bx[1] - bx[0]
    start = int(np.argmin(np.abs(by - von[1]))), int(np.argmin(np.abs(bx - von[0])))
    beste, her, haufen = {start: 0.0}, {}, [(0.0, start)]
    while haufen:
        k, (i, j) = heapq.heappop(haufen)
        if k > beste[i, j]:
            continue
        if ziel[i, j]:
            weg = [(i, j)]
            while weg[-1] in her:
                weg.append(her[weg[-1]])
            weg = weg[::-1]
            pkt = [[float(bx[s]), float(by[r])] for r, s in weg]
            return [[round(v, stellen) for v in q] for q in vereinfacht(pkt, grob)]
        for di in (-1, 0, 1):
            for dj in (-1, 0, 1):
                n = i + di, j + dj
                if not (di or dj) or not (0 <= n[0] < z.shape[0] and 0 <= n[1] < z.shape[1]):
                    continue
                w = k + np.hypot(di, dj) * p + max(0.0, float(z[n] - z[i, j])) * 0.6
                if w < beste.get(n, 1e18):
                    beste[n] = w
                    her[n] = (i, j)
                    heapq.heappush(haufen, (w, n))
    return []


def vereinfacht(p: list, grob: float) -> list:
    """Douglas-Peucker"""
    if len(p) < 3:
        return p
    a, b, q = np.array(p[0]), np.array(p[-1]), np.array(p)
    d = b - a
    l = np.hypot(*d)
    ab = np.abs(d[0] * (q[:, 1] - a[1]) - d[1] * (q[:, 0] - a[0])) / l if l else np.hypot(*(q - a).T)
    i = int(np.argmax(ab))
    return vereinfacht(p[:i + 1], grob)[:-1] + vereinfacht(p[i:], grob) if ab[i] > grob else [p[0], p[-1]]


def _jpg(pfad: Path, bild: np.ndarray, guete: int) -> None:
    import rasterio
    import warnings
    with warnings.catch_warnings():
        warnings.simplefilter("ignore")        # ohne Georeferenz, das ist gewollt
        with rasterio.open(pfad, "w", driver="JPEG", width=bild.shape[1], height=bild.shape[0], count=3,
                           dtype="uint8", quality=guete) as d:
            d.write(bild.transpose(2, 0, 1))
    pfad.with_suffix(".jpg.aux.xml").unlink(missing_ok=True)


def schreiben(wurzel: Path, log=print) -> None:
    os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR", GDAL_HTTP_MAX_RETRY="4", GDAL_HTTP_RETRY_DELAY="2")
    ziel = wurzel / "blaupause/data/land"
    ziel.mkdir(parents=True, exist_ok=True)
    kopf, teile = {"mitte": MITTE, "km_je_grad": [KX, KY], "quelle": "Copernicus GLO-90, ESA WorldCover 2021"}, []
    fern = ausschnitt(FERN, 60)
    for name, a, r in (("nah", NAH, ausschnitt(NAH, 440, fern)), ("fern", FERN, fern)):
        if name == "nah":
            xx, yy = np.meshgrid(r["bx"], r["by"])
            kopf["strom"] = {"ost": lauf(r["z"], r["bx"], r["by"], r["wasser"] & (r["z"] < -380)),
                             "west": lauf(r["z"], r["bx"], r["by"], r["wasser"] & (np.abs(r["z"]) < 2) & (xx < -30))}
        q = np.round(r["gitter"]).astype(np.int32)
        d = np.diff(q, axis=1, prepend=0)
        d[1:, 0] = np.diff(q[:, 0])
        teile.append(d.astype("<i2").tobytes())
        kopf[name] = {**{k: a[k] for k in ("x0", "y0", "schritt")}, "nx": q.shape[1], "ny": q.shape[0],
                      "tief": int(q.min()), "hoch": int(q.max())}
        _jpg(ziel / f"{name}.jpg", r["bild"], 80)
    (ziel / "land.hoehe").write_bytes(zlib.compress(json.dumps(kopf).encode() + b"\n" + b"".join(teile), 9))
    muendung_schreiben(ziel, kopf["strom"]["ost"][-1])
    for p in sorted(ziel.iterdir()):
        log(f"[land] {p.name:<12} {p.stat().st_size // 1024} kB")


def muendung_schreiben(ziel: Path, ort: list[float]) -> None:
    """Gelände, wo der Strom das Salzmeer erreicht (Jecheskel 47,8-11), gepackt wie die .hoehe der Städte.
    strom = leichtester Weg von Westen durch das feine Fenster zum Meer, Meter um die Mitte, y nach Süden."""
    from . import config as C, gelaende, stadt
    lon, lat = MITTE[0] + ort[0] / KX, MITTE[1] - ort[1] / KY
    fein = gelaende.ausschnitt_um(lon, lat)
    mx, my = fein.x0 + fein.breite * fein.pixel / 2, fein.y1 - fein.hoehe * fein.pixel / 2
    grob = gelaende.Ausschnitt(C.EPSG, mx - 20125, my + 20125, 161, 161, 250.0)
    dem, wc = gelaende.fenster_laden(fein)
    z = gelaende.glaetten(dem, 2)[::2, ::2]
    p = fein.pixel * 2
    bx, by = (np.arange(n) * p + p / 2 - n * p / 2 for n in z.shape[::-1])
    see = ((wc == 80) & (dem < float(dem.min()) + 8))[::2, ::2]   # nur das Meer, keine Teiche am Ufer
    # Eintritt ist die tiefste Rinne am Westrand
    rand = z[:, 0]
    start = float(bx[0]), float(by[int(np.argmin(np.where(np.abs(by) < 1600, rand, 1e9)))])
    weg = lauf(z, bx / 1000, by / 1000, see, (start[0] / 1000, start[1] / 1000), 0.03, 3)
    kopf = {"lage": [fein.x0, fein.y0, mx - fein.x0, my - fein.y0], "lonlat": [round(lon, 5), round(lat, 5)],
            "strom": [[round(x * 1000), round(y * 1000)] for x, y in weg]}
    (ziel / "muendung.hoehe").write_bytes(stadt.hoehen_packen(kopf, fein, grob))
