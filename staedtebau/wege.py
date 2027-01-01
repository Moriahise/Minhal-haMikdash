"""Straßen und Wanderwege durch das ganze Land, auf dem gemessenen Gelände.

Quellen: Höhen Copernicus GLO-90, Bodenbedeckung ESA WorldCover 2021; Kartenraum wie in land.py (km um den Berg des Hauses,
x nach Osten, y nach Süden). Breite der Wege: öffentlicher Weg 16 Ellen, Weg zu den Zufluchtsstädten 32, Weg des Einzelnen 4
(Bawa Batra 6,7; 100a-b). Das Land der Kohanim und Leviim und der freie Raum um jede Stadt bleiben frei, wie bei der Bahn.

  python -m staedtebau wege      schreibt blaupause/data/land/wege.hoehe; braucht bahn.hoehe
"""
from __future__ import annotations

import json
import os
import zlib
from pathlib import Path

import numpy as np

from . import bahn as B
from .land import DEM, KX, KY, MITTE, WC, _lesen, _mosaik

ZELLE = {"strasse": 0.15, "pfad": 0.1}      # km, Gitter der Suche
SCHRITT = 50                                # m zwischen zwei Punkten
STEIGUNG = 0.078                            # Straßen höchstens 8 %
ENGSTE = 160                                # m, kleinster Halbmesser einer Straße
UEBER, UNTER = 9.5, 9.0                     # m zwischen Schiene und Straße, wo sie sich kreuzen
WEIT = 5.0                                  # km Gelände zu jeder Seite


def _k(lon, lat):
    return (lon - MITTE[0]) * KX, (MITTE[1] - lat) * KY


# Ziele an der Straße, die keine Stadt sind. Lage nach der heutigen Karte
ORTE = {
    "levanon": _k(35.742, 33.668), "dan": _k(35.648, 33.246), "kinneret": _k(35.5085, 32.833), "tawor": _k(35.372, 32.692),
    "karmel": _k(35.112, 32.664), "meer": _k(34.9545, 32.675), "schechem": _k(35.2735, 32.2145), "schilo": _k(35.268, 32.052),
}
# Reihenfolge des Baus: Was später kommt, mündet in das, was schon liegt
STRASSEN = [
    ("lewo_chamat", "berotai"), ("berotai", "neu_naftali"), ("neu_naftali", "awel_bet_maacha"), ("awel_bet_maacha", "chazor"),
    ("chazor", "kinneret"), ("kinneret", "tawor"), ("tawor", "jisreel"), ("jisreel", "schechem"), ("schechem", "schilo"),
    ("schilo", "baal_hazor"), ("baal_hazor", "stadt"), ("stadt", "beerscheba"), ("beerscheba", "ramot_negev"),
    ("ramot_negev", "jerachmeel"), ("jerachmeel", "neu_arava"), ("neu_arava", "kadesch"), ("ramot_negev", "kadesch"),
    ("beerscheba", "jerachmeel"), ("jisreel", "karmel"), ("karmel", "meer"), ("awel_bet_maacha", "dan"),
    ("neu_naftali", "levanon"), ("baal_hazor", "jericho"),
]
STEIL = {"jericho": (0.05, 0.045, 3)}        # Abstieg zum Jordantal: geplante Steigung, feineres Gitter, Rand in km; engere Kehren
# Wanderwege: Name, Anfang an der Straße, dann die Punkte
PFADE = {
    "levanon": ("levanon", [_k(35.694, 33.692)]), "dan": ("dan", [_k(35.694, 33.2485)]),
    "arbel": ("kinneret", [_k(35.488, 32.824), _k(35.479, 32.811), _k(35.4985, 32.8215)]), "tawor": ("tawor", [_k(35.3906, 32.6865)]),
    "karmel": ("karmel", [_k(35.0883, 32.6726)]), "gilboa": ("jisreel", [_k(35.357, 32.5506), _k(35.392, 32.5215)]),
    "ewal": ("schechem", [_k(35.2735, 32.2335), _k(35.2875, 32.2394)]), "schilo": ("schilo", [_k(35.2895, 32.0555)]),
    "machtesch": ("jerachmeel", [_k(34.9755, 30.948), _k(34.99, 30.935)]), "akrabim": ("neu_arava", [_k(35.1356, 30.908)]),
    "kadesch": ("kadesch", [_k(34.4222, 30.6483)]),
}


class Gelaende:
    """Höhen und Wasser in einem Fenster, dazu was die Wege meiden"""

    def __init__(self, hoch, decke, punkte, zelle, rand):
        from scipy import ndimage as ndi
        p = np.asarray(punkte)
        x0, y0 = np.floor((p.min(0) - rand) / zelle) * zelle
        x1, y1 = p.max(0) + rand
        self.a, self.x, self.y = zelle, np.arange(x0, x1, zelle), np.arange(y0, y1, zelle)
        self.z = _lesen(hoch, 1200, self.x, self.y, 1)
        w = _lesen(decke, 1200, self.x, self.y, 0)
        self.nass = ndi.binary_dilation((w == 80) | (w == 0))
        self.xx, self.yy = np.meshgrid(self.x, self.y)

    def zelle(self, p):
        return int(round((p[1] - self.y[0]) / self.a)), int(round((p[0] - self.x[0]) / self.a))

    def abstand(self, punkte, bis):
        from scipy.spatial import cKDTree
        if not len(punkte):
            return np.full(self.xx.shape, np.inf)
        return cKDTree(punkte).query(np.stack([self.xx, self.yy], -1), distance_upper_bound=bis)[0]


def _graph(g: Gelaende, frei, teuer, pfad):
    from scipy import sparse
    h, w = g.z.shape
    nr = np.arange(h * w).reshape(h, w)
    a, b, k = [], [], []
    for di, dj in ((0, 1), (1, 0), (1, 1), (1, -1), (1, 2), (2, 1), (1, -2), (2, -1)):
        o = np.s_[: h - di, max(0, -dj): w - max(0, dj)]
        n = np.s_[di:, max(0, dj): w + min(0, dj)]
        d = np.hypot(di, dj) * g.a
        s = np.abs(g.z[n] - g.z[o]) / (d * 1000)
        if pfad:
            kosten = d * (np.exp(3.5 * s) + 60 * np.maximum(0, s - 0.2))
        else:
            kosten = d * (1 + 6 * np.maximum(0, s - 0.03) + np.minimum(45, 420 * np.maximum(0, s - 0.066)))
        kosten = kosten * (teuer[n] + teuer[o]) / 2
        ok = frei[n] & frei[o]
        a.append(nr[o][ok]), b.append(nr[n][ok]), k.append(kosten[ok])
    a, b, k = map(np.concatenate, (a, b, k))
    return sparse.csr_matrix((np.concatenate([k, k]), (np.concatenate([a, b]), np.concatenate([b, a]))), (h * w, h * w))


STUFEN = np.arange(-2, 3) * 8.0             # m über oder unter dem Gelände
FEIN = np.arange(-4, 5) * 3.0               # dasselbe im feinen Gitter


def _weg_mit_hoehe(g: Gelaende, frei, teuer, a, b, grenze=STEIGUNG * 0.9, stufen=STUFEN):
    """Leichtester Weg der Fahrbahn in Ort und Höhe: Sie darf über Rinnen hinweg und durch Kuppen hindurch, aber nie steiler
    sein als erlaubt. Nur wo es gar nicht anders geht, kommt ein Tunnel (kostet das Dreißigfache)."""
    from scipy import sparse
    from scipy.sparse.csgraph import dijkstra
    h, w = g.z.shape
    m, nr = len(stufen), np.arange(h * w).reshape(h, w)
    o2, bauen = m // 2, 2.8 * (stufen / 16) ** 2     # hohe Dämme und tiefe Einschnitte kosten
    u, v, k = [], [], []
    for di, dj in ((0, 1), (1, 0), (1, 1), (1, -1), (1, 2), (2, 1), (1, -2), (2, -1)):
        o = np.s_[: h - di, max(0, -dj): w - max(0, dj)]
        n = np.s_[di:, max(0, dj): w + min(0, dj)]
        d = np.hypot(di, dj) * g.a
        ok = frei[n] & frei[o]
        x, y, dz, t = nr[o][ok], nr[n][ok], (g.z[n] - g.z[o])[ok], ((teuer[n] + teuer[o]) / 2)[ok]
        for p in range(m):
            for q in range(m):
                s = np.abs(dz + stufen[q] - stufen[p]) / (d * 1000)
                gut = s < (grenze if p != o2 or q != o2 else 9)
                steil = s >= grenze
                u.append((x * m + p)[gut]), v.append((y * m + q)[gut])
                k.append((d * t * (1 + 5 * np.maximum(0, s - 0.03) + (bauen[p] + bauen[q]) / 2 + (30 + 300 * s) * steil))[gut])
    u, v, k = map(np.concatenate, (u, v, k))
    graph = sparse.csr_matrix((np.concatenate([k, k]), (np.concatenate([u, v]), np.concatenate([v, u]))), (h * w * m,) * 2)
    za, zb = g.zelle(a), g.zelle(b)
    _, her = dijkstra(graph, indices=(za[0] * w + za[1]) * m + o2, return_predecessors=True)
    i, weg = (zb[0] * w + zb[1]) * m + o2, []
    while i >= 0:
        weg.append(divmod(int(i) // m, w))
        i = her[i]
    return weg[::-1]


def _glatt(p, sigma):
    """Geglättet, Anfang und Ende bleiben, wo sie sind"""
    from scipy import ndimage as ndi
    n = min(len(p) - 1, int(4 * sigma) + 1)
    v = np.concatenate([2 * p[0] - p[n:0:-1], p, 2 * p[-1] - p[-2:-n - 2:-1]])
    return ndi.gaussian_filter1d(v, sigma, axis=0, mode="nearest")[n:n + len(p)]


def _neu(p, d):
    """Gleich lange Schritte von höchstens rund d; Enden genau"""
    s = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(p, axis=0).T))])
    t = np.linspace(0, s[-1], max(3, int(round(s[-1] / d)) + 1))
    return np.stack([np.interp(t, s, p[:, k]) for k in (0, 1)], 1)


def halbmesser(p, k=2):
    a, b, c = p[:-2 * k], p[k:-k], p[2 * k:]
    u, v = b - a, c - b
    kreuz = np.abs(u[:, 0] * v[:, 1] - u[:, 1] * v[:, 0])
    r = np.hypot(*u.T) * np.hypot(*v.T) * np.hypot(*(c - a).T) / np.maximum(2 * kreuz, 1e-9)
    return np.pad(np.minimum(np.where((u * v).sum(1) < 0, 0, r) * 1000, 99000), k, mode="edge")


def zug(p, sigma, engste, d=SCHRITT / 1000):
    from scipy import ndimage as ndi
    p = _neu(_glatt(_neu(np.asarray(p, float), d), sigma / d), d)
    for _ in range(400):
        eng = halbmesser(p) < engste if len(p) > 9 else np.zeros(len(p), bool)
        if not eng.any():
            break
        k = ndi.gaussian_filter1d(ndi.binary_dilation(eng, iterations=6).astype(float), 3)[:, None]
        p = _neu(p * (1 - k) + _glatt(p, 3) * k, d)
    return p


def profil(g, fest, steigung, schritt):
    """Höhe der Fahrbahn: folgt dem Gelände, nie steiler als erlaubt. fest = [(Stelle, unten, oben)]"""
    from scipy import ndimage as ndi
    n, d = np.arange(len(g)), steigung * schritt
    lo, hi = np.full(len(g), -9e9), np.full(len(g), 9e9)
    for i, a, b in fest:
        k = np.maximum(0, np.abs(n - i) - 1) * d
        lo, hi = np.maximum(lo, a - k), np.minimum(hi, b + k)
    z = ndi.gaussian_filter1d(g.astype(float), 3, mode="nearest")
    for _ in range(6):
        z = np.maximum(lo, np.minimum(hi, z))
        oben, unten = z.copy(), z.copy()
        for j in range(1, len(z)):
            oben[j], unten[j] = min(oben[j], oben[j - 1] + d), max(unten[j], unten[j - 1] - d)
        for j in range(len(z) - 2, -1, -1):
            oben[j], unten[j] = min(oben[j], oben[j + 1] + d), max(unten[j], unten[j + 1] - d)
        z = (oben + unten) / 2
    z = _glatt(np.maximum(lo, np.minimum(hi, z)), 1.5) if len(z) > 8 else z
    return z


def lade_bahn(wurzel: Path) -> tuple[dict, np.ndarray]:
    roh = zlib.decompress((wurzel / "blaupause/data/land/bahn.hoehe").read_bytes())
    i = roh.index(10)
    kopf = json.loads(roh[:i])
    q = np.frombuffer(roh, "<i4", kopf["n"] * 3, i + 1).reshape(3, -1)
    return kopf, np.cumsum(q, 1).T / (1000, 1000, 10)      # km, km, m


def schnitte(p, q):
    """Punkte, an denen sich zwei Linienzüge schneiden"""
    from scipy.spatial import cKDTree
    aus = []
    for i, nah in enumerate(cKDTree((q[1:] + q[:-1]) / 2).query_ball_point((p[1:] + p[:-1]) / 2, 0.06)):
        u, v = p[i], p[i + 1]
        for j in nah:
            a, b = q[j], q[j + 1]
            m = np.array([v - u, a - b]).T
            if abs(np.linalg.det(m)) > 1e-12:
                s, t = np.linalg.solve(m, a - u)
                if 0 <= s <= 1 and 0 <= t <= 1:
                    aus.append(u + s * (v - u))
    return aus


class Netz:
    def __init__(self, wurzel, hoch, decke, log=print):
        from scipy import ndimage as ndi
        # So weich wie das Gelände in der Ansicht (bahn.packen glättet auf hundert Meter)
        self.hoch, self.decke, self.log = (ndi.gaussian_filter(hoch[0], 1.05), *hoch[1:]), decke, log
        self.kopf, self.bahn = lade_bahn(wurzel)
        fein = np.arange(0, len(self.bahn) - 1, 0.2)
        self.gleis = np.stack([np.interp(fein, np.arange(len(self.bahn)), self.bahn[:, k]) for k in range(3)], 1)
        orte = B.staedte(wurzel)
        self.orte = {o["id"]: o for o in orte}
        j = json.loads((wurzel / "blaupause/data/staedte/jericho.json").read_text())
        lon, lat = j["georef"]["zentrum_lonlat"]
        self.orte["jericho"] = {"id": "jericho", "x": (lon - MITTE[0]) * KX, "y": (MITTE[1] - lat) * KY,
                                "r": float(np.sqrt(j["kennzahlen"]["stadtflaeche_ha"] / 100 / np.pi))}
        self.knoten, self.hoehen, self.linien = {}, {}, []
        for o in self.orte.values():
            self._platz(o)
        for k, p in ORTE.items():
            self.knoten[k] = np.array(p)

    def grund(self, p):
        return self.grund_schnell(np.atleast_2d(np.asarray(p, float)))

    def grund_schnell(self, p):
        from scipy import ndimage as ndi
        g, lon0, lat1 = self.hoch
        s, z = (MITTE[0] + p[:, 0] / KX - lon0) * 1200 - 0.5, (lat1 - (MITTE[1] - p[:, 1] / KY)) * 1200 - 0.5
        return ndi.map_coordinates(g, [z, s], order=1, mode="nearest")

    def _platz(self, o):
        """Platz vor dem Bahnhof, auf der Seite der Stadt; dazu das Ende der Straße am Rand der Stadt"""
        m = np.array([o["x"], o["y"]])
        if o["id"] == "jericho":
            # Von Nordwesten, woher die Straße aus dem Bergland kommt
            v = np.array([-0.6, -0.8])
            p = m + v * (o["r"] + B.STAEDTISCH + 0.25)
        else:
            s = next(h["s"] for h in self.kopf["halte"] if h["id"] == o["id"]) // B.SCHRITT
            h, r = self.bahn[s], self.bahn[s + 2] - self.bahn[s - 2]
            q = np.array([-r[1], r[0]]) / np.hypot(r[0], r[1])
            p = h[:2] + q * np.sign(q @ (m - h[:2])) * 0.21
        v = (p - m) / np.hypot(*(p - m))
        self.knoten[o["id"]] = p
        self.knoten["tor-" + o["id"]] = np.array((-6.62, 50.4)) if o["id"] == "stadt" else m + v * (o["r"] + 0.03)

    def bahn_bei(self, p, r):
        from scipy.spatial import cKDTree
        if not hasattr(self, "_baum"):
            self._baum = cKDTree(self.gleis[:, :2])
        d, i = self._baum.query(p)
        return self.gleis[i] if d < r else None

    def hoehe(self, k):
        if k not in self.hoehen:
            p = self.knoten[k]
            ring = [p + 0.06 * np.array((np.cos(w), np.sin(w))) for w in np.arange(0, 6.3, 0.8)]
            self.hoehen[k] = float(np.median(self.grund(ring)))
        return self.hoehen[k]

    def _punkte(self):
        a = [li["p"] for li in self.linien if li["art"] == "strasse"]
        return np.concatenate(a) if a else np.zeros((0, 2))

    def strasse(self, von, nach):
        a, b = self.knoten[von], self.knoten[nach]
        weg = [a, b]
        ring = {("baal_hazor", "stadt"): [B.BOGEN[0]], ("stadt", "beerscheba"): [B.BOGEN[2]]}.get((von, nach), [])
        ziele = [a, *map(np.array, ring), b]
        g = Gelaende(self.hoch, self.decke, ziele + ([(-48, -16), (-44, 30)] if ring else []), *(STEIL[nach][1:] if nach in STEIL else (ZELLE["strasse"], 14)))
        frei = ~g.nass & ~B._im(g.xx, g.yy, B.KODESCH, 0.3) & ~B._im(g.xx, g.yy, B.STADT, 0.72 + 0.1)
        for o in self.orte.values():
            if o["r"]:
                frei &= np.hypot(g.xx - o["x"], g.yy - o["y"]) > o["r"] + B.STAEDTISCH - 0.05
        for p in ziele:
            frei |= np.hypot(g.xx - p[0], g.yy - p[1]) < 0.55
        weit = np.minimum(np.hypot(g.xx - a[0], g.yy - a[1]), np.hypot(g.xx - b[0], g.yy - b[1]))
        teuer = np.ones(g.z.shape)
        teuer[(g.abstand(self.gleis[:, :2], 0.25) < 0.22) & (weit > 0.3)] = 7        # über die Bahn nur quer
        frei &= (g.abstand(self.gleis[:, :2], 0.3) > 0.19) | (weit > 0.6)            # nicht gleich am Bahnhof
        for p in (a, b):
            frei[g.zelle(p)] = True
        da = self._punkte()
        teuer[g.abstand(da, 0.2) < 0.11] = 0.3                                       # was schon liegt, wird mitbenutzt
        teuer[(g.abstand(da, 0.6) < 0.5) & (g.abstand(da, 0.6) >= 0.11) & (weit > 0.6)] *= 2.5
        zellen, klein = [], g.z.size < 170000
        graph = None if klein else _graph(g, frei, teuer, False)
        for p, q in zip(ziele, ziele[1:]):
            w = _weg_mit_hoehe(g, frei, teuer, p, q, *([STEIL[nach][0], FEIN] if nach in STEIL else [])) if klein else B._weg(graph, g.z.shape, g.zelle(p), g.zelle(q))
            if len(w) < 2:
                raise ValueError(f"kein Weg {von}-{nach}")
            zellen += w if not zellen else w[1:]
        weg = np.array([a] + [(g.x[j], g.y[i]) for i, j in zellen][1:-1] + [b])
        for stueck in self._neuer_teil(weg, von, nach):
            self._lege(*stueck)

    def zufahrt(self, name):
        """Vom Platz vor dem Bahnhof durch den freien Raum an den Rand der Stadt"""
        o, a, b = self.orte[name], self.knoten[name], self.knoten["tor-" + name]
        if name == "stadt":
            return self._lege(np.array([a, b]), name, "tor-" + name)
        g = Gelaende(self.hoch, self.decke, [a, b], 0.05, 1.6)
        r = np.hypot(g.xx - o["x"], g.yy - o["y"])
        frei = ~g.nass & (r > o["r"] + 0.02) & (g.abstand(self.gleis[:, :2], 0.2) > 0.07)
        if len(g.nass[g.nass]):
            frei |= np.hypot(g.xx - a[0], g.yy - a[1]) < 0.1
        frei |= (np.hypot(g.xx - b[0], g.yy - b[1]) < 0.12) | (np.hypot(g.xx - a[0], g.yy - a[1]) < 0.08)
        # Das Tor liegt, wo man am leichtesten hinkommt: irgendwo am Rand, der Seite zu, von der man kommt
        from scipy.sparse.csgraph import dijkstra
        graph, za = _graph(g, frei, np.ones(g.z.shape), False), g.zelle(a)
        weit = dijkstra(graph, indices=za[0] * g.z.shape[1] + za[1]).reshape(g.z.shape)
        weit = np.where(np.abs(r - o["r"] - 0.05) < 0.04, weit, np.inf)
        i, j = np.unravel_index(int(np.argmin(weit)), weit.shape)
        weg = B._weg(graph, g.z.shape, za, (i, j))
        self.knoten["tor-" + name] = np.array([g.x[j], g.y[i]])
        self._lege(np.array([a] + [(g.x[q], g.y[p]) for p, q in weg][1:]), name, "tor-" + name)

    def _neuer_teil(self, weg, von, nach):
        """Nur was noch nicht liegt: [(Punkte, Knoten am Anfang, Knoten am Ende)]"""
        from scipy.spatial import cKDTree
        fein = _neu(weg, 0.03)
        da = self._punkte()
        if not len(da):
            return [(weg, von, nach)]
        nah = cKDTree(da).query(fein)[0] < 0.125
        # Am Anfang und Ende laufen alle auf denselben Platz zu
        aus, i, n = [], 0, len(fein)
        stuecke = []
        while i < n:
            if nah[i]:
                i += 1
                continue
            j = i
            while j < n and not nah[j]:
                j += 1
            stuecke.append((i, j))
            i = j
        for i, j in stuecke:
            if (j - i) * 0.03 < 0.25:
                continue
            p = fein[max(0, i - 1):j + 1]
            kn = []
            for ende, name, q in ((i == 0, von, p[0]), (j == n, nach, p[-1])):
                kn.append(name if ende else self._abzweig(q))
            if kn[0] == kn[1]:
                continue
            p = np.concatenate([[self.knoten[kn[0]]], p[2:-2], [self.knoten[kn[1]]]])
            aus.append((p, *kn))
        return aus

    def _abzweig(self, q):
        """Knoten auf einer Straße, die schon liegt; ein naher Knoten wird genommen, sonst wird sie geteilt"""
        d = {k: np.hypot(*(p - q)) for k, p in self.knoten.items() if k in self.hoehen and not k.startswith("tor-")}
        k = min(d, key=d.get)
        if d[k] < 0.45:
            return k
        li = min((li for li in self.linien if li["art"] == "strasse"), key=lambda li: np.hypot(*(li["p"] - q).T).min())
        i = int(np.clip(np.argmin(np.hypot(*(li["p"] - q).T)), 6, len(li["p"]) - 7))
        k = f"x{sum(n.startswith('x') for n in self.knoten) + 1}"
        self.knoten[k], self.hoehen[k] = li["p"][i].copy(), float(li["z"][i])
        self.linien.remove(li)
        for a, b, von, nach in ((0, i + 1, li["von"], k), (i, len(li["p"]), k, li["nach"])):
            self.linien.append({**li, "von": von, "nach": nach, "p": li["p"][a:b], "z": li["z"][a:b], "g": li["g"][a:b]})
        return k

    def _lege(self, weg, von, nach, art="strasse"):
        p = zug(weg, 0.025, 30, 0.02) if nach in STEIL else zug(weg, 0.16, ENGSTE)
        g = self.grund(p)
        s = np.hypot(*np.diff(p, axis=0).T).mean() * 1000
        fest = [(0, self.hoehe(von), self.hoehe(von)), (len(p) - 1, self.hoehe(nach), self.hoehe(nach))]
        for i, h, r, art_b in self._kreuzt(p):
            # Die Straße geht darüber, oder unten durch, wo die Bahn hoch genug liegt
            unten, oben = h - UNTER, h + UEBER
            if art_b == 2 and g[i] > oben + 4:
                continue
            drunter = art_b == 1          # nur unter einer Brücke der Bahn hindurch
            for k in range(-2, 3):
                fest.append((i + k, -9e9, unten) if drunter else (i + k, oben, 9e9))
        z = profil(g, fest, STEIGUNG * (0.94 if nach in STEIL else 1), s)
        self.linien.append({"art": art, "von": von, "nach": nach, "p": p, "z": z, "g": g})

    def _kreuzt(self, p):
        """Wo der Zug p die Schienen quert: (Stelle, Höhe der Schiene, Winkel, Bauart der Bahn)"""
        from scipy.spatial import cKDTree
        aus, baum, letzte = [], cKDTree(self.gleis[:, :2]), -99
        for i in range(len(p) - 1):
            u, v = p[i], p[i + 1]
            for j in baum.query_ball_point((u + v) / 2, 0.13):
                if j + 1 >= len(self.gleis):
                    continue
                a, b = self.gleis[j], self.gleis[j + 1]
                m = np.array([[v[0] - u[0], a[0] - b[0]], [v[1] - u[1], a[1] - b[1]]])
                det = np.linalg.det(m)
                if abs(det) < 1e-12:
                    continue
                s, t = np.linalg.solve(m, a[:2] - u)
                if 0 <= s <= 1 and 0 <= t <= 1 and i - letzte > 2:
                    gr = self.grund(a[:2])[0]
                    w = abs(np.degrees(np.arcsin(det / (np.hypot(*(v - u)) * np.hypot(*(b - a)[:2])))))
                    aus.append((i, float(a[2]), w, 2 if a[2] < gr - 14 else 1 if a[2] > gr + 13 else 0))
                    letzte = i
        return aus

    def pfad(self, name, von, punkte):
        a = self.knoten[von]
        ziele = [a, *map(np.array, punkte)]
        g = Gelaende(self.hoch, self.decke, ziele, ZELLE["pfad"], 2.5)
        frei = ~g.nass
        for o in self.orte.values():
            frei &= np.hypot(g.xx - o["x"], g.yy - o["y"]) > o["r"] + 0.1
        weit = np.hypot(g.xx - a[0], g.yy - a[1])
        for p in ziele:
            frei |= np.hypot(g.xx - p[0], g.yy - p[1]) < 0.2
        # Über die Bahn nur, wo sie auf einer Brücke oder im Tunnel liegt; über Straßen nur, wo sie zu ebener Erde verlaufen
        u = self.gleis[:, 2] - self.grund_schnell(self.gleis[:, :2])
        hoch_ = [li["p"][np.abs(li["z"] - li["g"]) > 1.5] for li in self.linien if li["art"] == "strasse"]
        for q, r in ((self.gleis[(u > -15) & (u < 14)][:, :2], 0.11), (np.concatenate(hoch_), 0.11)):
            frei &= (g.abstand(q, 0.3) > r) | (weit < 0.15)
        teuer = np.ones(g.z.shape)
        for q in (self.gleis[:, :2], self._punkte()):
            teuer[(g.abstand(q, 0.2) < 0.16) & (weit > 0.25)] = 12
        graph, zellen = _graph(g, frei, teuer, True), []
        for p, q in zip(ziele, ziele[1:]):
            w = B._weg(graph, g.z.shape, g.zelle(p), g.zelle(q))
            if len(w) < 2:
                raise ValueError(f"kein Weg {name}")
            zellen += w if not zellen else w[1:]
        weg = np.array([a] + [(g.x[j], g.y[i]) for i, j in zellen][1:-1] + [ziele[-1]])
        p = zug(weg, 0.09, 18)
        h = self.grund(p)
        k = "ziel-" + name
        self.knoten[k] = ziele[-1]
        self.linien.append({"art": "pfad", "id": name, "von": von, "nach": k, "p": p, "z": h, "g": h})

    def bauen(self, nur=None):
        for o in self.orte:
            self.zufahrt(o)
        for a, b in nur or STRASSEN:
            self.strasse(a, b)
        for name, (von, punkte) in ({} if nur else PFADE).items():
            self.pfad(name, von, punkte)
        return self

    def verbinde(self):
        """Abzweige, von denen am Ende doch kein dritter Weg abgeht, fallen weg"""
        for k in [k for k in self.knoten if k.startswith("x")]:
            an = [li for li in self.linien if k in (li["von"], li["nach"])]
            if len(an) != 2:
                continue
            a, b = an
            dreh = {f: lambda v: v[::-1] for f in ("p", "z", "g")}
            A = a if a["nach"] == k else {**a, **{f: dreh[f](a[f]) for f in dreh}, "von": a["nach"], "nach": a["von"]}
            C = b if b["von"] == k else {**b, **{f: dreh[f](b[f]) for f in dreh}, "von": b["nach"], "nach": b["von"]}
            neu = {**A, "nach": C["nach"], **{f: np.concatenate([A[f], C[f][1:]]) for f in ("p", "z", "g")}}
            self.linien = [li for li in self.linien if li is not a and li is not b] + [neu]
            del self.knoten[k]

    def bericht(self):
        str_, pf = ([li for li in self.linien if li["art"] == a] for a in ("strasse", "pfad"))
        for li in self.linien:
            s = np.hypot(*np.diff(li["p"], axis=0).T) * 1000
            st = np.abs(np.diff(li["z"])) / s
            d = li["z"] - li["g"]
            li["km"] = s.sum() / 1000
            self.log(f"{li['art'][:3]} {li['von']:>16} {li['nach']:<20} {li['km']:6.1f} km  {st.max() * 100:5.1f} %  r {halbmesser(li['p']).min() if len(li['p']) > 9 else 0:6.0f}  "
                     f"Brücke {(d > 12).mean() * li['km']:4.1f}  Tunnel {(d < -14).mean() * li['km']:4.1f}  quert {[(round(w), a) for _, _, w, a in self._kreuzt(li['p'])]}")
            n = [(round(float(z - b[2]), 1)) for (x, y), z in zip(li["p"], li["z"]) for b in [self.bahn_bei((x, y), 0.018)] if b is not None]
            auf = [round(float(z - self.hoehe(k)), 1) for z, k in ((li["z"][0], li["von"]), (li["z"][-1], li["nach"]))]
            if li["art"] == "strasse" and max(map(abs, auf)) > 0.3:
                self.log(f"   trifft den Platz nicht: {auf}")
            if li["art"] == "strasse" and any(-7.5 < v < 7.5 for v in n):
                self.log(f"   zu nah an der Bahn: {n}")
        for i, a in enumerate(self.linien):
            for b in self.linien[i + 1:]:
                q = schnitte(a["p"], b["p"])
                q = [p for p in q if min(np.hypot(*(self.knoten[k] - p)) for k in (a["von"], a["nach"], b["von"], b["nach"])) > 0.03]
                if q:
                    self.log(f"   Kreuzung {a['von']}-{a['nach']} mit {b['von']}-{b['nach']}: {np.round(q, 2).tolist()}, "
                             f"Damm {[round(float((a['z'] - a['g'])[np.argmin(np.hypot(*(a['p'] - p).T))]), 1) for p in q]}")
        self.log(f"Straßen {sum(li['km'] for li in str_):.0f} km, Pfade {sum(li['km'] for li in pf):.0f} km")


def packen(wurzel: Path, hoch, decke, log=print) -> bytes:
    """Eine Zeile JSON, dann alles zlib-gepackt: je Linie x, y und Fahrbahn in Dezimetern (int32, Differenzen), dann die
    Kacheln des Geländes wie in bahn.hoehe, aber nur die, die dort fehlen."""
    from scipy import ndimage as ndi
    netz = Netz(wurzel, hoch, decke, log).bauen()
    netz.verbinde()
    netz.bericht()
    linien, daten = [], []
    for li in netz.linien:
        s = float(np.hypot(*np.diff(li["p"], axis=0).T).mean() * 1000)
        linien.append({"art": li["art"], **({"id": li["id"]} if "id" in li else {}), "von": li["von"], "nach": li["nach"],
                       "n": len(li["p"]), "schritt": round(s, 3)})
        q = np.stack([li["p"][:, 0] * 10000, li["p"][:, 1] * 10000, li["z"] * 10 if li["art"] == "strasse" else li["z"] * 0], 1)
        daten.append(np.diff(np.round(q).astype("<i4"), axis=0, prepend=np.zeros((1, 3), "<i4")).astype("<i4").T.tobytes())
    b, da, noetig = B.BLOCK * B.GITTER, {tuple(q) for q in netz.kopf["kacheln"]}, set()
    for x, y in np.concatenate([li["p"][::5] for li in netz.linien]):
        for i in range(int((x - WEIT) // b), int((x + WEIT) // b) + 1):
            for j in range(int((y - WEIT) // b), int((y + WEIT) // b) + 1):
                noetig.add((i, j))
    kacheln = sorted(noetig - da, key=lambda q: (q[1], q[0]))
    hz, hw = [], []
    art = np.zeros(256, np.uint8)
    for k, v in B.KLASSE.items():
        art[k] = v
    for i, j in kacheln:                # mit Rand geglättet, damit die Kacheln zu denen der Bahn passen
        r, h = 6, B.GITTER / 2
        fx, fy = (k * b + np.arange(-r, 2 * B.BLOCK + r) * h for k in (i, j))
        z = ndi.gaussian_filter(_lesen(hoch, 1200, fx, fy, 1), 0.8)[r:-r:2, r:-r:2]
        w = art[_lesen(decke, 1200, fx[r:-r:2], fy[r:-r:2], 0).astype(np.uint8)]
        q = np.round(z * 2).astype(np.int32)
        d = np.diff(q, axis=1, prepend=0)
        d[1:, 0] = np.diff(q[:, 0])
        hz.append(d.astype("<i2").tobytes()), hw.append(w.tobytes())
    kopf = {"quelle": "Copernicus GLO-90, ESA WorldCover 2021", "linien": linien, "block": B.BLOCK,
            "knoten": {k: [round(float(v) * 1000) for v in p] for k, p in netz.knoten.items()},
            "kacheln": [list(map(int, q)) for q in kacheln]}
    log(f"[wege] {len(linien)} Linien, {len(kacheln)} neue Kacheln")
    return zlib.compress(json.dumps(kopf, separators=(",", ":")).encode() + b"\n" + b"".join(daten) + b"".join(hz) + b"".join(hw), 9)


def schreiben(wurzel: Path, log=print) -> None:
    os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR", GDAL_HTTP_MAX_RETRY="4", GDAL_HTTP_RETRY_DELAY="2")
    hoch = _mosaik(B.FENSTER, 1, 1200, lambda la, lo: DEM.format(
        n=f"Copernicus_DSM_COG_30_N{la:02d}_00_E{lo:03d}_00_DEM"), True)
    decke = _mosaik(B.FENSTER, 3, 1200, lambda la, lo: WC.format(n=f"N{la:02d}E{lo:03d}"), False)
    (wurzel / "blaupause/data/land/wege.hoehe").write_bytes(packen(wurzel, hoch, decke, log))
