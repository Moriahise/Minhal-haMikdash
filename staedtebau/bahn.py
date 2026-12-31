"""Die Bahn zwischen den Hauptstädten der zwölf Anteile, mit dem Gelände zu beiden Seiten und den Sonnenfeldern.

Quellen: Höhen Copernicus GLO-90, Bodenbedeckung ESA WorldCover 2021. Kartenraum wie in land.py: Kilometer um den Berg
des Hauses, x nach Osten, y nach Süden. Die Strecke folgt der Reihe der Anteile (Jecheskel 48). Der Streifen der Kohanim
und Leviim und der freie Raum um jede Stadt bleiben frei (Jecheskel 48,14; Bamidbar 35,4; Rambam, Schmita 13,4-5).

  python -m staedtebau bahn      schreibt blaupause/data/land/bahn.hoehe
"""
from __future__ import annotations

import json
import os
import zlib
from pathlib import Path

import numpy as np

from . import config as C
from .land import DEM, KX, KY, MITTE, WC, _lesen, _mosaik

FENSTER = {"x0": -110, "y0": -290, "x1": 130, "y1": 145}
ZELLE = 0.3            # km, Gitter der Suche
SCHRITT = 100          # m zwischen zwei Punkten der Strecke
GITTER = 0.25          # km, Gelände neben der Strecke
WEIT = 6.0             # km zu jeder Seite
BLOCK = 16             # Gitterpunkte je Kachel
ENGSTE = 900           # m, kleinster Halbmesser einer Kurve
STEIGUNG = 0.035       # höchstens
STAEDTISCH = 1000 * 0.48 / 1000   # freier Raum: tausend Ellen
# Hebe in wahrer Größe (land.js HEBE), km
KODESCH = (-36.0, -14.4, 36.0, 43.2)
STADT = (-6.48, 43.92, 6.48, 56.88)
# Bahnhof von Jerusalem: vor dem freien Raum im Westen, die Bahn kommt und geht in einem Bogen auf dem Brotland
JERUSALEM = (-7.9, 50.4)
BOGEN = [(-13.5, 46.6), JERUSALEM, (-13.5, 54.2)]
# Klassen der Bodenbedeckung, wie sie die Ansicht braucht: 0 Wasser, 1 Wald, 2 Busch, 3 Gras, 4 Acker, 5 kahl
KLASSE = {0: 0, 80: 0, 10: 1, 95: 1, 20: 2, 30: 3, 90: 3, 100: 3, 40: 4, 50: 4, 60: 5, 70: 5}


def _glatt(v, sigma):
    from scipy import ndimage as ndi
    return ndi.gaussian_filter1d(v, sigma, axis=0, mode="nearest")


def _neu(p, d):
    """Punkte im Abstand d längs des Zuges"""
    s = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(p, axis=0).T))])
    t = np.linspace(0, s[-1], max(2, int(round(s[-1] / d)) + 1))
    return np.stack([np.interp(t, s, p[:, k]) for k in (0, 1)], 1)


def bogen(zug, halte, kreise=(), sigma=1.1, d=0.1):
    """Glatter Zug durch alle Halte, außen um die kreise (x, y, r). sigma in km; je größer, desto weiter die Kurven."""
    p = _neu(np.asarray(zug, float), d)
    fehl = np.zeros_like(p)
    for _ in range(60):
        q = _glatt(p + fehl, sigma / d)
        weg = 0.0
        for h in halte:
            i = int(np.argmin(np.hypot(*(q - h).T)))
            v = np.asarray(h) - q[i]
            weg = max(weg, float(np.hypot(*v)))
            g = np.exp(-0.5 * ((np.arange(len(p)) - i) * d / (1.2 * sigma)) ** 2)
            fehl += g[:, None] * v
        if weg < 0.002:
            break
    p = _neu(_glatt(p + fehl, sigma / d), SCHRITT / 1000)
    # Zu enge Kurven weiten sich noch; was dabei einer Stadt zu nahe kommt, rückt wieder ab
    from scipy import ndimage as ndi
    for _ in range(900):
        schub = np.zeros_like(p)
        for x, y, r in kreise:
            v = p - (x, y)
            l = np.hypot(*v.T)
            tief = np.maximum(0, r - l)
            schub += v / np.maximum(l, 0.01)[:, None] * tief[:, None]
        eng = halbmesser(p) < ENGSTE
        if not eng.any() and np.abs(schub).max() < 0.01:
            break
        p = p + _glatt(schub, 6) * 1.6
        k = _glatt(ndi.binary_dilation(eng, iterations=8).astype(float), 4)[:, None]
        p = _neu(p * (1 - k) + _glatt(p, 4) * k, SCHRITT / 1000)
    # Hinter dem ersten und dem letzten Bahnhof läuft das Gleis noch ein Stück weiter
    n = np.arange(1, 8)[:, None]
    return np.concatenate([p[0] + (p[0] - p[3]) / 3 * n[::-1], p, p[-1] + (p[-1] - p[-4]) / 3 * n])


def halbmesser(p):
    """Halbmesser der Kurve an jedem Punkt, in Metern"""
    k = 4
    a, b, c = p[:-2 * k], p[k:-k], p[2 * k:]
    u, v = b - a, c - b
    kreuz = np.abs(u[:, 0] * v[:, 1] - u[:, 1] * v[:, 0])
    r = np.hypot(*u.T) * np.hypot(*v.T) * np.hypot(*(c - a).T) / np.maximum(2 * kreuz, 1e-9)
    # Wo die Strecke auf sich selbst zurückläuft, liegen a und c aufeinander: keine Gerade, sondern die engste Kurve
    r = np.where((u * v).sum(1) < 0, 0, r)
    return np.pad(np.minimum(r * 1000, 99000), k, mode="edge")


def gradiente(g, halte, eben=5, steigung=STEIGUNG, schritt=SCHRITT):
    """Höhe der Schienen über dem Gelände g: nie steiler als erlaubt, an den Bahnhöfen eben. »Jedes Tal wird sich heben,
    jeder Berg und Hügel sich senken« (Jeschajahu 40,4)."""
    z = _glatt(g.astype(float), 3)
    d, n = steigung * schritt, np.arange(len(g))
    for i in halte:                    # vor und hinter jedem Bahnhof so hoch und so tief, wie die Steigung erlaubt
        h = float(np.median(g[max(0, i - eben): i + eben + 1]))
        k = np.maximum(0, np.abs(n - i) - eben - 4) * d
        z = np.clip(z, h - k, h + k)
    oben, unten = z.copy(), z.copy()
    for j in range(1, len(z)):
        oben[j], unten[j] = min(oben[j], oben[j - 1] + d), max(unten[j], unten[j - 1] - d)
    for j in range(len(z) - 2, -1, -1):
        oben[j], unten[j] = min(oben[j], oben[j + 1] + d), max(unten[j], unten[j + 1] - d)
    r = (oben + unten) / 2
    for i in halte:
        h = float(np.median(g[max(0, i - eben): i + eben + 1]))
        k = np.maximum(0, np.abs(n - i) - eben - 4) * d
        r = np.clip(r, h - k, h + k)
    r = _glatt(r, 2)
    return r


def _suchgitter(hoch, decke):
    bx = np.arange(FENSTER["x0"], FENSTER["x1"] + 1e-6, ZELLE)
    by = np.arange(FENSTER["y0"], FENSTER["y1"] + 1e-6, ZELLE)
    from scipy import ndimage as ndi
    fx, fy = (np.arange(b[0], b[-1] + 1e-6, 0.1) for b in (bx, by))
    z = ndi.uniform_filter(_lesen(hoch, 1200, fx, fy, 1), 3)[::3, ::3]
    nass = _lesen(decke, 1200, fx, fy, 0)
    nass = ndi.maximum_filter((nass == 80) | (nass == 0), 3)[::3, ::3]
    return bx, by, z[:len(by), :len(bx)], nass[:len(by), :len(bx)]


def _im(xx, yy, r, rand=0.0):
    return (xx > r[0] - rand) & (xx < r[2] + rand) & (yy > r[1] - rand) & (yy < r[3] + rand)


def _graph(z, frei):
    """Nachbarn in sechzehn Richtungen; Steigung kostet. Was steiler ist, als eine Bahn fährt, wird umfahren, oder es braucht einen Tunnel"""
    from scipy import sparse
    h, w = z.shape
    nr = np.arange(h * w).reshape(h, w)
    a, b, k = [], [], []
    for di, dj in ((0, 1), (1, 0), (1, 1), (1, -1), (1, 2), (2, 1), (1, -2), (2, -1)):
        o = np.s_[: h - di, max(0, -dj): w - max(0, dj)]
        n = np.s_[di:, max(0, dj): w + min(0, dj)]
        d = np.hypot(di, dj) * ZELLE
        s = np.abs(z[n] - z[o]) / (d * 1000)
        kosten = d * (1 + 60 * np.maximum(0, s - 0.012) + np.minimum(30, 700 * np.maximum(0, s - 0.028)))
        ok = frei[n] & frei[o]
        a.append(nr[o][ok]), b.append(nr[n][ok]), k.append(kosten[ok])
    a, b, k = map(np.concatenate, (a, b, k))
    return sparse.csr_matrix((np.concatenate([k, k]), (np.concatenate([a, b]), np.concatenate([b, a]))), (h * w, h * w))


def _weg(graph, form, a, b):
    from scipy.sparse.csgraph import dijkstra
    _, her = dijkstra(graph, indices=a[0] * form[1] + a[1], return_predecessors=True)
    k, weg = b[0] * form[1] + b[1], []
    while k >= 0:
        weg.append(divmod(int(k), form[1]))
        k = her[k]
    return weg[::-1]


def _meidet(graph, zug, a, xx, yy):
    """Derselbe Graph, aber der Weg, auf dem die Bahn in den Bahnhof a gekommen ist, kostet ein Vielfaches: Der Zug soll
    durch den Bahnhof fahren und nicht darin wenden."""
    from scipy import sparse
    from scipy.spatial import cKDTree
    if len(zug) < 2:
        return graph
    q = _neu(np.asarray(zug, float), ZELLE)[-int(9 / ZELLE):]
    nah = cKDTree(q).query(np.stack([xx, yy], -1), distance_upper_bound=2.4)[0] < 2.4
    nah &= np.hypot(xx - a[0], yy - a[1]) > 0.7
    k = sparse.diags(np.where(nah, 6.0, 1.0).ravel())
    return (k @ graph @ k).tocsr()


def staedte(wurzel: Path) -> list[dict]:
    """Die zwölf Hauptstädte von Norden nach Süden, dazwischen Jerusalem"""
    aus = []
    for stamm, oid in C.HAUPTSTAEDTE.items():
        p = json.loads((wurzel / "blaupause/data/staedte" / f"{oid}.json").read_text())
        k, (lon, lat) = p["kennzahlen"], p["georef"]["zentrum_lonlat"]
        aus.append({"stamm": stamm, "id": oid, "x": (lon - MITTE[0]) * KX, "y": (MITTE[1] - lat) * KY,
                    "r": float(np.sqrt(k["stadtflaeche_ha"] / 100 / np.pi)),
                    "gwh": k["strombedarf_gwh"] - k["pv_gwh"]})
    aus.insert(7, {"id": "stadt", "x": 0.0, "y": 50.4, "r": 0})
    return aus


def rechnen(wurzel: Path, hoch, decke):
    bx, by, z, nass = _suchgitter(hoch, decke)
    xx, yy = np.meshgrid(bx, by)
    orte = staedte(wurzel)
    frei = ~nass & ~_im(xx, yy, KODESCH, 0.3) & ~_im(xx, yy, STADT, 0.72 + 0.3)
    for o in orte:
        if o["r"]:
            frei &= np.hypot(xx - o["x"], yy - o["y"]) > o["r"] + STAEDTISCH
    hang = np.hypot(*np.gradient(z, ZELLE * 1000))
    # Bahnhof: außerhalb des freien Raumes, wo es am ebensten ist und nicht viel tiefer als die Stadt
    for i, o in enumerate(orte):
        if not o["r"]:
            o["halt"] = JERUSALEM
            continue
        r = np.hypot(xx - o["x"], yy - o["y"])
        oh = float(z[np.argmin(np.abs(by - o["y"])), np.argmin(np.abs(bx - o["x"]))])
        k = np.where(frei & (r < o["r"] + STAEDTISCH + 1.0), hang * 100 + np.abs(z - oh) / 60 + r * 1.2, 1e9)
        j = np.unravel_index(int(np.argmin(k)), k.shape)
        o["halt"] = (float(bx[j[1]]), float(by[j[0]]))
    zelle = lambda p: (int(np.argmin(np.abs(by - p[1]))), int(np.argmin(np.abs(bx - p[0]))))
    ziele = []
    for o in orte:
        ziele += BOGEN if o["id"] == "stadt" else [o["halt"]]
    graph, zug = _graph(z, frei), []
    for a, b in zip(ziele, ziele[1:]):
        if a == JERUSALEM or b == JERUSALEM:
            stueck = [a, b]
        else:
            stueck = [a] + [(float(bx[j]), float(by[i])) for i, j in _weg(_meidet(graph, zug, a, xx, yy), z.shape, zelle(a), zelle(b))][1:-1] + [b]
        zug += stueck if not zug else stueck[1:]
    p = bogen(zug, [o["halt"] for o in orte], [(o["x"], o["y"], o["r"] + STAEDTISCH) for o in orte if o["r"]])
    g = np.array([_lesen(hoch, 1200, np.array([x]), np.array([y]), 1)[0, 0] for x, y in p])
    stellen = [int(np.argmin(np.hypot(*(p - o["halt"]).T))) for o in orte]
    s = gradiente(g, stellen)
    return orte, p, g, s, stellen, halbmesser(p), (bx, by, z, nass, hang)


# Ränder der Anteile, y in km, wie LAND.anteile('raschi') in land.js
NORD, SUED, HEBE_N, HEBE_S = -305.53, 128.42, -14.4, 57.6
SONNE_JERUSALEM = 57.8          # km², Rest nach den Dächern (plan.js bilanz); die zwölf Anteile teilen ihn sich
ERTRAG, HA_JE_MWP = 1700, 1.2   # kWh je kWp und Jahr, Hektar Freifläche; wie plan.js RICHTWERTE


def rand(stamm: str) -> tuple[float, float]:
    i = list(C.HAUPTSTAEDTE).index(stamm)
    n, s = (HEBE_N - NORD) / 7, (SUED - HEBE_S) / 5
    return (NORD + i * n, NORD + (i + 1) * n) if i < 7 else (HEBE_S + (i - 7) * s, HEBE_S + (i - 6) * s)


def sonnenfelder(o: dict, p, hoch, decke, orte) -> list[list[float]]:
    """Kacheln von 500 m für den Strom eines Anteils: kahles Land oder Weide, eben, nahe an der Bahn. Höchstens ein
    Viertel einer Kachel ist Acker, Wald oder Wasser; nie der freie Raum einer Stadt (Rambam, Schmita 13,4-5)."""
    from scipy import ndimage as ndi
    from scipy.spatial import cKDTree
    a = 0.5
    y0, y1 = rand(o["stamm"])
    km2 = o["gwh"] / ERTRAG * HA_JE_MWP * 10 + SONNE_JERUSALEM / 12
    gx, gy = np.arange(o["x"] - 30, o["x"] + 30, a) // a * a + a / 2, np.arange(np.ceil(y0 / a) * a, y1 - a, a) + a / 2
    fx, fy = (np.concatenate([v + d for d in (-0.17, 0, 0.17)]) for v in (gx, gy))
    fx, fy = np.sort(fx), np.sort(fy)
    z = _lesen(hoch, 1200, fx, fy, 1).reshape(len(gy), 3, len(gx), 3)
    w = _lesen(decke, 1200, fx, fy, 0).reshape(len(gy), 3, len(gx), 3)
    hang = (z.max((1, 3)) - z.min((1, 3))) / 480
    schlecht = np.isin(w, (0, 10, 40, 50, 80, 90, 95)).mean((1, 3))
    kahl = np.isin(w, (60, 20)).mean((1, 3))
    xx, yy = np.meshgrid(gx, gy)
    weit = cKDTree(p).query(np.stack([xx, yy], -1))[0]
    nein = (weit < 0.45) | (weit > 6) | (hang > 0.14) | (schlecht > 0.25) | _im(xx, yy, KODESCH, 0.4) | _im(xx, yy, STADT, 1.2)
    for q in orte:
        if q["r"]:
            nein |= np.hypot(xx - q["x"], yy - q["y"]) < q["r"] + STAEDTISCH + 0.5
    wert = np.where(nein, 9.0, hang * 14 + schlecht * 4 + (1 - kahl) + weit * 0.22)
    dicht = ndi.uniform_filter(wert, 9, mode="constant", cval=9) + np.where(nein, 9, 0)
    m = np.unravel_index(int(np.argmin(dicht)), dicht.shape)
    k = np.argsort((wert + np.hypot(xx - gx[m[1]], yy - gy[m[0]]) * 0.9).ravel())[:int(round(km2 / a / a))]
    if (nein.ravel()[k]).any():
        raise ValueError(f"zu wenig Platz für Sonnenfelder: {o['stamm']}")
    return [[round(float(xx.ravel()[i]), 2), round(float(yy.ravel()[i]), 2)] for i in k]


def feldhalt(o: dict, p, g, s, kacheln, stellen, decke) -> int:
    """Stelle, an der man im Anteil auf dem Feld aussteigt: auf ebener Erde, in Sichtweite der Sonnenfelder"""
    y0, y1 = rand(o["stamm"])
    k = np.asarray(kacheln)
    i = np.arange(20, len(p) - 20)
    naechste = np.hypot(p[i, None, 0] - k[None, :, 0], p[i, None, 1] - k[None, :, 1]).min(1)
    rau = np.array([np.abs((s - g)[j - 6:j + 7]).max() for j in i])
    fern = np.min([np.abs(i - q) for q in stellen], 0)
    wert = np.abs(naechste - 0.75) * 3 + rau * 0.45 + np.where((p[i, 1] > y0 + 1) & (p[i, 1] < y1 - 1) & (fern > 18), 0, 99)
    return int(i[np.argmin(wert)])


def schreiben(wurzel: Path, log=print) -> None:
    os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR", GDAL_HTTP_MAX_RETRY="4", GDAL_HTTP_RETRY_DELAY="2")
    hoch = _mosaik(FENSTER, 1, 1200, lambda la, lo: DEM.format(
        n=f"Copernicus_DSM_COG_30_N{la:02d}_00_E{lo:03d}_00_DEM"), True)
    decke = _mosaik(FENSTER, 3, 1200, lambda la, lo: WC.format(n=f"N{la:02d}E{lo:03d}"), False)
    (wurzel / "blaupause/data/land/bahn.hoehe").write_bytes(packen(wurzel, hoch, decke, log))


def packen(wurzel: Path, hoch, decke, log=print) -> bytes:
    """Eine Zeile JSON, dann alles zlib-gepackt: die Strecke (x, y in Metern, Schiene in Dezimetern; int32, Differenzen),
    die Höhen der Kacheln (halbe Meter, int16, Differenzen je Zeile) und ihre Bodenbedeckung (uint8)."""
    from scipy import ndimage as ndi
    orte, p, g, s, stellen, r, _ = rechnen(wurzel, hoch, decke)
    halte, felder, sonne = [], [], {}
    for o, i in zip(orte, stellen):
        halte.append({"id": o["id"], "s": i * SCHRITT})
        if o["r"]:
            sonne[o["stamm"]] = sonnenfelder(o, p, hoch, decke, orte)
            felder.append({"stamm": o["stamm"], "s": feldhalt(o, p, g, s, sonne[o["stamm"]], stellen, decke) * SCHRITT})
    b = BLOCK * GITTER
    noetig = set()
    for x, y in p[::4]:
        for i in range(int((x - WEIT) // b), int((x + WEIT) // b) + 1):
            for j in range(int((y - WEIT) // b), int((y + WEIT) // b) + 1):
                noetig.add((i, j))
    kacheln = sorted(noetig, key=lambda q: (q[1], q[0]))
    x0, y0 = min(q[0] for q in kacheln), min(q[1] for q in kacheln)
    nx, ny = max(q[0] for q in kacheln) - x0 + 1, max(q[1] for q in kacheln) - y0 + 1
    fx, fy = (np.arange((k0 * BLOCK) * 2, (k0 + n) * BLOCK * 2) * GITTER / 2 for k0, n in ((x0, nx), (y0, ny)))
    z = ndi.gaussian_filter(_lesen(hoch, 1200, fx, fy, 1), 0.8)[::2, ::2]
    w = _lesen(decke, 1200, fx[::2], fy[::2], 0)
    art = np.zeros(256, np.uint8)
    for k, v in KLASSE.items():
        art[k] = v
    w = art[w.astype(np.uint8)]
    strecke = np.stack([np.round(p[:, 0] * 1000), np.round(p[:, 1] * 1000), np.round(s * 10)], 1).astype("<i4")
    hz, hw = [], []
    for i, j in kacheln:
        o = np.s_[(j - y0) * BLOCK:(j - y0 + 1) * BLOCK, (i - x0) * BLOCK:(i - x0 + 1) * BLOCK]
        q = np.round(z[o] * 2).astype(np.int32)
        d = np.diff(q, axis=1, prepend=0)
        d[1:, 0] = np.diff(q[:, 0])
        hz.append(d.astype("<i2").tobytes()), hw.append(w[o].tobytes())
    kopf = {"quelle": "Copernicus GLO-90, ESA WorldCover 2021", "schritt": SCHRITT, "n": len(p), "halte": halte,
            "felder": felder, "sonne": sonne, "gitter": GITTER, "block": BLOCK, "kacheln": [list(map(int, q)) for q in kacheln]}
    log(f"[bahn] {len(p) * SCHRITT / 1000:.0f} km, Tunnel {(s < g - 14).sum() / 10:.0f} km, Brücken {(s > g + 12).sum() / 10:.0f} km, "
        f"engste Kurve {r.min():.0f} m, {len(kacheln)} Kacheln, {sum(map(len, sonne.values())) / 4:.0f} km² Sonnenfeld")
    return zlib.compress(json.dumps(kopf, separators=(",", ":")).encode() + b"\n"
                         + np.diff(strecke, axis=0, prepend=np.zeros((1, 3), "<i4")).astype("<i4").T.tobytes()
                         + b"".join(hz) + b"".join(hw), 9)
