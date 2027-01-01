// Baut das maßstäbliche Mikdash als Mesh3D. Wo die Quellen schweigen, ist es im Kommentar
// als »Modell« bezeichnet; diese Annahmen stehen gesammelt in QUELLEN.md.
import { Mesh3D } from '../scene/mesh3d.js';
import {
  ALTAR,
  AMMA,
  ASARA,
  BERG,
  HEICHAL,
  HOEHE,
  LEITER,
  LEUCHTER,
  KELIM,
  KIDRON,
  LOECHER,
  MAARACHA,
  MOKED,
  NASHIM,
  REIHE,
  SCHOFAROT,
  TOR,
  TORE_NORD,
  TORE_SUED,
  ULAMSTUFEN,
  WAND,
  bergboden,
  talboden,
  talhoehe,
} from './masse.js';
import { baueMikwen, freiVonBaeumen } from './mikwen.js';
import { baueFeld, freiFuersFeld } from './feld.js';
import {
  baueChuldatreppe,
  baueSchiloach,
  baueStrasse,
  baueTekiahaus,
  freiFuersWasser,
  imSchiloach,
} from './schiloach.js';
import { RESTORT, SCHALEN } from './blutdienst.js';
import { KIJOR } from './geraetekarten.js';
import { ORTE } from './orte.js';
import { BAD, SCHIR, baueKammern, imNorden, kammeroeffnungen, schiroeffnungen } from './kammern.js';
import {
  BODEN,
  BRONZE,
  F,
  GOLDM,
  HOLZ,
  KALK,
  LAGEN,
  LEUCHT,
  MARMOR,
  PFLASTER,
  QUADER,
  SILBER,
  STOFF,
  WASSER,
} from './stoffe.js';
import { PFORTE, istOffen } from './tore.js';
import { FLUEGELDICKE, SPALT, nikanorAngel } from './torzeiten.js';

const M = ASARA.mitte;

/** Mauer entlang x (oder y, wenn quer) mit Öffnungen [mitte, breite, unterkante, oberkante]. */
function mauer(m, quer, a, b, fest, dicke, z0, z1, tore = [], farbe = F.stein, mat = QUADER, sims = true) {
  const box = (u0, u1, h0, h1, c = farbe, k = mat, rand = 0) => {
    if (u1 - u0 < 0.01 || h1 - h0 < 0.01) return;
    if (quer) m.box(fest - rand, u0, h0, dicke + 2 * rand, u1 - u0, h1 - h0, c, k);
    else m.box(u0, fest - rand, h0, u1 - u0, dicke + 2 * rand, h1 - h0, c, k);
  };
  let u = a;
  for (const [t, w, h0, h1] of [...tore].sort((p, q) => p[0] - q[0])) {
    box(u, t - w / 2, z0, z1);
    box(t - w / 2, t + w / 2, z0, h0);
    box(t - w / 2, t + w / 2, h1, z1);
    u = t + w / 2;
  }
  box(u, b, z0, z1);
  if (sims) box(a - 0.4, b + 0.4, z1, z1 + 1, F.sims, MARMOR, 0.5);
}
/** Tor mit Rahmen und geöffneten, vergoldeten Flügeln (20 × 10). innen: Richtung, in die sich die Flügel öffnen. */
function tor(
  m,
  quer,
  mitte,
  fest,
  dicke,
  z,
  innen,
  { mat = GOLDM, farbe = F.gold, b = TOR.b, h = TOR.h, offen = true, pforte = null, leer = false } = {},
) {
  const kasten = (u, v, zz, du, dv, dz, c, k) =>
    quer ? m.box(v, u, zz, dv, du, dz, c, k) : m.box(u, v, zz, du, dv, dz, c, k);
  for (const s of [-1, 1]) {
    // Flügel 5 breit, an der Laibung stehend (Middot 4:1: die Flügel decken die Mauerdicke)
    if (leer);
    else if (offen)
      kasten(
        s < 0 ? mitte - b / 2 : mitte + b / 2 - 0.35,
        innen > 0 ? fest : fest + dicke - b / 2,
        z,
        0.35,
        b / 2,
        h,
        farbe,
        mat,
      );
    else {
      const a = s < 0 ? mitte - b / 2 : mitte + SPALT,
        e = s < 0 ? mitte - SPALT : mitte + b / 2,
        v = fest + dicke / 2;
      if (pforte && s < 0) {
        kasten(a, v, z, pforte.x0 - a, 0.35, h, farbe, mat);
        kasten(pforte.x1, v, z, e - pforte.x1, 0.35, h, farbe, mat);
        kasten(pforte.x0, v, z + pforte.h, pforte.x1 - pforte.x0, 0.35, h - pforte.h, farbe, mat);
      } else kasten(a, v, z, e - a, 0.35, h, farbe, mat);
      // Querleisten zu beiden Seiten; innen liegt über der mittleren der Riegel (»neger«, Eruwin 10:11; Lage: Annahme)
      if (h > 10)
        for (const u of [0.05, 0.5, 0.92])
          for (const w of [v - 0.1, v + 0.35])
            kasten(a + 0.25, w, z + h * u + (pforte && u < 0.1 ? pforte.h : 0), e - a - 0.5, 0.1, 0.7, farbe, mat);
    }
    for (const v of [fest - 0.35, fest + dicke])
      kasten(mitte + (s < 0 ? -b / 2 - 1.2 : b / 2), v, z, 1.2, 0.35, h + 1.2, farbe, mat);
  }
  if (!offen && h > 10 && !leer) {
    const v = fest + dicke / 2 + (innen > 0 ? 0.45 : -0.45);
    kasten(mitte - b / 2, v, z + h * 0.42, b, 0.35, 0.8, F.zeder, HOLZ);
  }
  kasten(mitte - b / 2, fest - 1, z - 1.5, b, dicke + 2, 1.5, F.sims, PFLASTER); // Schwelle
  for (const v of [fest - 0.35, fest + dicke]) kasten(mitte - b / 2 - 1.2, v, z + h, b + 2.4, 0.35, 1.4, farbe, mat);
}
/**
 * Die ehernen Flügel von Nikanor (Middot 2:3; Joma 3:10), wie sie sich drehen; auf = 0 (zu) … 1. Offen decken sie die Dicke
 * der Mauer wie die anderen; die Angel rückt dabei von der Mitte der Mauer an ihre innere Kante (Annahme).
 */
export function zeichneNikanor(m, auf) {
  const z = HOEHE.jisrael,
    w = (auf * Math.PI) / 2,
    lang = TOR.b / 2 - SPALT;
  for (const s of [-1, 1]) {
    const [ax, ay] = nikanorAngel(auf, s);
    // u = von der Angel zur Kante, v = nach außen (Osten, wenn geschlossen)
    const u = [Math.sin(w), -s * Math.cos(w)],
      n = [Math.cos(w), s * Math.sin(w)],
      P = (a, b, h) => [ax + u[0] * a + n[0] * b, z + h, ay + u[1] * a + n[1] * b],
      tafel = (a0, a1, b0, b1, h0, h1, farbe, mat) => {
        const e = [[a0, b0], [a1, b0], [a1, b1], [a0, b1]]; // prettier-ignore
        const seiten = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // prettier-ignore
        e.forEach((p, i) => {
          const q = e[(i + 1) % 4],
            [a, b] = seiten[i];
          m.quad(P(...p, h0), P(...q, h0), P(...q, h1), P(...p, h1), farbe, mat, [u[0] * a + n[0] * b, 0, u[1] * a + n[1] * b]); // prettier-ignore
        });
        m.quad(...e.map((p) => P(...p, h1)), farbe, mat, [0, 1, 0]);
      };
    tafel(0, lang, 0, FLUEGELDICKE, 0, TOR.h, F.bronze, BRONZE);
    for (const h of [0.05, 0.5, 0.92])
      for (const v of [-0.1, 0.35]) tafel(0.25, lang - 0.25, v, v + 0.1, TOR.h * h, TOR.h * h + 0.7, F.bronze, BRONZE);
    // Griff an der Außenseite, auf Brusthöhe (Annahme)
    for (const h of [2, 3.2]) tafel(lang - 0.8, lang - 0.62, 0.45, 0.62, h, h + 0.14, F.bronze, BRONZE);
    tafel(lang - 0.8, lang - 0.62, 0.55, 0.7, 2, 3.34, F.bronze, BRONZE);
  }
  if (auf === 0) m.box(189.05, M - TOR.b / 2, z + TOR.h * 0.42, 0.35, TOR.b, 0.8, F.zeder, HOLZ); // Riegel
}
/** Das Pförtchen im geschlossenen Tor zum Beit HaMoked, in die Asara hinein geöffnet; auf = 0 … 1. Es bewegt sich. */
export function zeichnePforte(m, auf) {
  const { x0, x1, y, h } = PFORTE,
    w = auf * 1.45,
    [c, s] = [Math.cos(w), Math.sin(w)],
    P = (u, v, z) => [x0 + c * u - s * v, HOEHE.kohanim + z, y + s * u + c * v],
    tafel = (u0, u1, v0, v1, z0, z1, farbe, mat) => {
      const e = [
        [u0, v0],
        [u1, v0],
        [u1, v1],
        [u0, v1],
      ];
      e.forEach(([u, v], i) => {
        const [a, b] = e[(i + 1) % 4],
          n = [b - v, u - a],
          l = Math.hypot(...n);
        m.quad(P(u, v, z0), P(a, b, z0), P(a, b, z1), P(u, v, z1), farbe, mat, [
          (c * n[0] - s * n[1]) / l,
          0,
          (s * n[0] + c * n[1]) / l,
        ]);
      });
      m.quad(...e.map(([u, v]) => P(u, v, z1)).reverse(), farbe, mat, [0, 1, 0]);
    };
  tafel(0.03, x1 - x0 - 0.03, 0.02, 0.3, 0.03, h - 0.03, F.zeder, HOLZ);
  for (const z of [0.6, 2.9, 5]) tafel(0.03, x1 - x0 - 0.3, -0.04, 0.36, z, z + 0.35, F.gold, GOLDM);
}
function saeule(m, x, y, z, r, h, mat = MARMOR, farbe = F.marmor, n = 12) {
  m.box(x - r * 1.35, y - r * 1.35, z, r * 2.7, r * 2.7, r * 0.6, farbe, mat);
  m.cylinder(x, y, z + r * 0.6, r, h - r * 1.9, farbe, n, r * 0.86, mat);
  m.cylinder(x, y, z + h - r * 1.3, r * 0.86, r * 0.8, farbe, n, r * 1.3, mat);
  m.box(x - r * 1.45, y - r * 1.45, z + h - r * 0.5, r * 2.9, r * 2.9, r * 0.5, farbe, mat);
}
function treppe(m, x0, x1, y0, y1, zu, zo, richtung, n = 12, farbe = F.sims, mat = PFLASTER) {
  // richtung: 'w','o','n','s' = Seite, nach der es hinaufgeht
  for (let i = 0; i < n; i++) {
    const h = ((zo - zu) * (i + 1)) / n,
      f = i / n;
    if (richtung === 'w') m.box(x0, y0, zu, (x1 - x0) * (1 - f), y1 - y0, h, farbe, mat);
    if (richtung === 'o') m.box(x0 + (x1 - x0) * f, y0, zu, (x1 - x0) * (1 - f), y1 - y0, h, farbe, mat);
    if (richtung === 'n') m.box(x0, y0, zu, x1 - x0, (y1 - y0) * (1 - f), h, farbe, mat);
    if (richtung === 's') m.box(x0, y0 + (y1 - y0) * f, zu, x1 - x0, (y1 - y0) * (1 - f), h, farbe, mat);
  }
}
function prisma(m, punkte, tiefe, farbe, mat) {
  // Viereck in der Senkrechten (y,z) über x-Bereich – für Rampen
  const [x0, x1] = tiefe,
    P = (x, [y, z]) => [x, z, y];
  const n = punkte.length;
  for (let i = 0; i < n; i++) {
    const a = punkte[i],
      b = punkte[(i + 1) % n];
    m.quad(P(x0, a), P(x0, b), P(x1, b), P(x1, a), farbe, mat);
  }
  for (let i = 1; i < n - 1; i++) {
    m.tri(P(x0, punkte[0]), P(x0, punkte[i + 1]), P(x0, punkte[i]), farbe, mat);
    m.tri(P(x1, punkte[0]), P(x1, punkte[i]), P(x1, punkte[i + 1]), farbe, mat);
  }
}
/** Vorhang aus den vier Stoffen, in Falten */
function vorhang(m, x, y0, y1, z0, z1, quer = true) {
  const n = Math.max(12, Math.round((y1 - y0) * 2.4)),
    farben = [0, 1, 0, 2, 0, 1, 0, 3, 0, 1].map((c) => [F.techelet, F.argaman, F.rot, F.schesch][c]);
  for (let i = 0; i < n; i++) {
    const a = y0 + ((y1 - y0) * i) / n,
      b = y0 + ((y1 - y0) * (i + 1)) / n,
      p = 0.22 * Math.sin(i * 1.3),
      q = 0.22 * Math.sin((i + 1) * 1.3);
    for (let k = 0; k < 20; k++) {
      const u = z0 + ((z1 - z0) * k) / 20,
        v = z0 + ((z1 - z0) * (k + 1)) / 20,
        c = farben[k % 10];
      quer
        ? m.quad([x + p, u, a], [x + p, v, a], [x + q, v, b], [x + q, u, b], c, STOFF)
        : m.quad([a, u, x + p], [a, v, x + p], [b, v, x + q], [b, u, x + q], c, STOFF);
    }
  }
  quer
    ? m.beam([x, z1 + 0.2, y0 - 0.5], [x, z1 + 0.2, y1 + 0.5], 0.22, F.gold, 8, GOLDM)
    : m.beam([y0 - 0.5, z1 + 0.2, x], [y1 + 0.5, z1 + 0.2, x], 0.22, F.gold, 8, GOLDM);
}

function gelaende(m) {
  const X = [],
    Y = [];
  for (let v = -640; v <= 1150; v += 30) X.push(v);
  for (let v = -640; v <= 2060; v += 30) Y.push(v);
  const farbe = (x, y, z) => (z < -45 ? '#b9b281' : '#c4b78a'),
    N = (x, y) => {
      const a = talhoehe(x + 4, y) - talhoehe(x - 4, y),
        b = talhoehe(x, y + 4) - talhoehe(x, y - 4),
        l = Math.hypot(a, 8, b);
      return [-a / l, 8 / l, -b / l];
    };
  for (let i = 0; i < X.length - 1; i++)
    for (let j = 0; j < Y.length - 1; j++) {
      const [x, u, y, v] = [X[i], X[i + 1], Y[j], Y[j + 1]];
      if (x > BERG.x0 + 5 && u < BERG.x1 - 5 && y > BERG.y0 + 5 && v < BERG.y1 - 5) continue;
      if (imSchiloach(x + 1, y + 1)) continue;
      const E = [
          [x, y],
          [x, v],
          [u, v],
          [u, y],
        ],
        p = E.map(([a, b]) => [a, talhoehe(a, b), b]),
        n = E.map(([a, b]) => N(a, b)),
        c = farbe(x, y, p[0][1]);
      for (const [q, r, s] of [
        [0, 1, 2],
        [0, 2, 3],
      ]) {
        const start = m.data.length;
        m.tri(p[q], p[r], p[s], c, BODEN);
        [q, r, s].forEach((e, k) => m.data.splice(start + k * 10 + 3, 3, ...n[e]));
      }
    }
  // Ringsum läuft das Land weit hinaus und dort auf eine Höhe; sonst ragte der Rand als Klippe auf.
  const tief = Math.min(...X.flatMap((x) => Y.map((y) => talhoehe(x, y)))),
    aussen = (x, y) => [255 + (x - 255) * 5, tief, 710 + (y - 710) * 4],
    saum = (x, y, u, v) => {
      const start = m.data.length;
      m.quad(
        [x, talhoehe(x, y), y],
        aussen(x, y),
        aussen(u, v),
        [u, talhoehe(u, v), v],
        farbe(x, y, -50),
        BODEN,
        [0, 1, 0],
      );
      const n = [N(x, y), [0, 1, 0], [0, 1, 0], N(x, y), [0, 1, 0], N(u, v)];
      n.forEach((e, k) => m.data.splice(start + k * 10 + 3, 3, ...e));
    };
  for (let i = 0; i < X.length - 1; i++) {
    saum(X[i + 1], Y[0], X[i], Y[0]);
    saum(X[i], Y.at(-1), X[i + 1], Y.at(-1));
  }
  for (let j = 0; j < Y.length - 1; j++) {
    saum(X[0], Y[j], X[0], Y[j + 1]);
    saum(X.at(-1), Y[j + 1], X.at(-1), Y[j]);
  }
  baueFeld(m);
  baueSchiloach(m);
  baueStrasse(m);
  let s = 5;
  const z = () => ((s = (s * 16807) % 2147483647), s / 2147483647);
  for (let i = 0; i < 300; i++) {
    const x = 560 + z() * 480,
      y = -420 + z() * 1050;
    const baum = {
      art: z() < 0.86 ? 'olive' : 'zeder',
      x,
      y,
      z: talhoehe(x, y) - 0.3,
      seed: i,
      k: 1.9 + z() * 1.1,
    };
    if (!freiVonBaeumen(x, y) && !freiFuersFeld(x, y)) m.fuege('baeume', baum);
  }
  for (let i = 0; i < 90; i++) {
    const x = -560 + z() * 900,
      y = z() < 0.5 ? 470 + z() * 330 : -240 - z() * 300;
    const baum = {
      art: z() < 0.7 ? 'olive' : 'rund',
      x,
      y,
      z: talhoehe(x, y) - 0.3,
      seed: 400 + i,
      k: 1.8 + z() * 0.9,
    };
    if (!freiVonBaeumen(x, y) && !freiFuersWasser(x, y)) m.fuege('baeume', baum);
  }
  // Auf den Hängen zu beiden Seiten des Tals, das zum Schiloach hinabführt
  for (let i = 0; i < 150; i++) {
    const x = -420 + z() * 1150,
      y = 800 + z() * 1120,
      baum = { art: z() < 0.8 ? 'olive' : 'rund', x, y, z: talhoehe(x, y) - 0.3, seed: 500 + i, k: 1.8 + z() };
    if (!freiFuersWasser(x, y)) m.fuege('baeume', baum);
  }
}

function tempelberg(m, { torOffen }) {
  const auf = (id) => istOffen(torOffen, id);
  const B = BERG,
    S = 20; // Tiefe der doppelten Halle: Modell
  // Bergboden: Westteil 10 Ellen höher; Fläche in Streifen, die Höfe ausgespart
  const streifen = [-100, 40, 90, 140, 188, 226, 263, 300, 338, 400];
  for (let i = 0; i < streifen.length - 1; i++) {
    const a = streifen[i],
      b = streifen[i + 1];
    for (const [c, d] of a >= 338 || b <= -20
      ? [[B.y0, B.y1]]
      : [
          [B.y0, 0],
          [135, B.y1],
        ])
      m.quad(
        [a, bergboden(a), c],
        [a, bergboden(a), d],
        [b, bergboden(b), d],
        [b, bergboden(b), c],
        F.boden,
        PFLASTER,
        [0, 1, 0],
      );
  }
  m.quad([-100, 10, 0], [-100, 10, 135], [0, 10, 135], [0, 10, 0], F.boden, PFLASTER, [0, 1, 0]);
  // Umfassungsmauern; die Ostmauer ist niedrig (Middot 2:4)
  mauer(m, false, B.x0 - 6, B.x1 + 6, B.y1, 6, -60, 44, [
    [110, 10, 6, 26],
    [190, 10, 6, 26],
  ]);
  mauer(m, false, B.x0 - 6, B.x1 + 6, B.y0 - 6, 6, -60, 44, [[150, 10, 9, 29]]);
  mauer(m, true, B.y0, B.y1, B.x0 - 6, 6, -60, 44, [[M, 10, 10, 30]]);
  mauer(m, true, B.y0, B.y1, B.x1, 6, -70, 21.5, [[M, 10, 0, 20]]);
  for (const x of [110, 190]) {
    tor(m, false, x, B.y1, 6, bergboden(x), -1, { offen: auf(x < 150 ? 'chulda-west' : 'chulda-ost') });
    baueChuldatreppe(m, x);
  }
  baueTekiahaus(m);
  tor(m, true, M, B.x0 - 6, 6, 10, 1, { offen: auf('kiponos') });
  tor(m, true, M, B.x1, 6, 0, -1, { offen: auf('schuschan') });
  // Tadi: zwei aneinander lehnende Steine statt eines Sturzes (Middot 2:3)
  for (const s of [-1, 1]) m.beam([150 + s * 6, 27.5, B.y0 - 3], [150, 34, B.y0 - 3], 1.6, F.sims, 4, MARMOR);
  tor(m, false, 150, B.y0 - 6, 6, 9, 1, { offen: false });
  // Bild der Burg Schuschan über dem Osttor (Middot 1:3)
  for (let i = -3; i <= 3; i++) m.box(B.x1 + 6, M + i * 1.6 - 0.6, 20.8, 0.25, 1.2, i % 2 ? 1.2 : 2, F.gold, GOLDM);
  // »Stoa innerhalb der Stoa«: zwei Schiffe rings um den Berg (Pessachim 13b; Rambam 5:1)
  const halle = (quer, a, b, fest, r) => {
    const h = 20;
    for (let u = a + 6; u <= b - 6; u += 12)
      for (const d of [S / 2, S]) {
        const x = quer ? fest + r * d : u,
          y = quer ? u : fest + r * d;
        saeule(m, x, y, bergboden(x), 1, h - 1, MARMOR, F.marmor, 9);
      }
    const n = quer ? 1 : 10;
    for (let i = 0; i < n; i++) {
      const p = a + ((b - a) * i) / n,
        q = a + ((b - a) * (i + 1)) / n,
        z = bergboden(quer ? fest : (p + q) / 2) + h - 0.6;
      const w = r > 0 ? fest : fest - S - 1.5;
      if (quer) {
        m.box(w, p, z, S + 1.5, q - p, 1.4, F.zeder, HOLZ);
        m.box(w, p, z + 1.4, S + 1.5, q - p, 0.8, F.sims, PFLASTER);
      } else {
        m.box(p, w, z, q - p, S + 1.5, 1.4, F.zeder, HOLZ);
        m.box(p, w, z + 1.4, q - p, S + 1.5, 0.8, F.sims, PFLASTER);
      }
    }
  };
  halle(false, B.x0, B.x1, B.y1, -1);
  halle(false, B.x0, B.x1, B.y0, 1);
  halle(true, B.y0 + S, B.y1 - S, B.x0, 1);
  for (const [a, b] of [
    [B.y0 + S, M - 12],
    [M + 12, B.y1 - S],
  ])
    halle(true, a, b, B.x1, -1);
  // Soreg: Gitter von zehn Tefachim (Middot 2:3)
  const R = [-16, -40, 352, 165],
    gitter = (x0, y0, x1, y1) => {
      const l = Math.hypot(x1 - x0, y1 - y0),
        n = Math.round(l / 4),
        h = 10 / 6;
      for (let i = 0; i < n; i++) {
        const p = [x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n],
          q = [x0 + ((x1 - x0) * (i + 1)) / n, y0 + ((y1 - y0) * (i + 1)) / n],
          zp = bergboden(p[0]),
          zq = bergboden(q[0]);
        m.box(p[0] - 0.13, p[1] - 0.13, zp, 0.26, 0.26, h + 0.1, F.sims, MARMOR);
        m.beam([p[0], zp + h, p[1]], [q[0], zq + h, q[1]], 0.1, F.zeder, 4, HOLZ);
        m.beam([p[0], zp + 0.15, p[1]], [q[0], zq + h, q[1]], 0.05, F.zeder, 3, HOLZ);
        m.beam([p[0], zp + h, p[1]], [q[0], zq + 0.15, q[1]], 0.05, F.zeder, 3, HOLZ);
      }
    };
  const [a, b, c, d] = R;
  gitter(a, b, c, b);
  gitter(a, d, c, d);
  gitter(a, b, a, d);
  gitter(c, b, c, M - 6);
  gitter(c, M + 6, c, d);
}

/** Schmale Schlitze im Pflaster über dem Kanal: Hier läuft ab, womit man den Hof spült (Pessachim 5:8). Zahl: Annahme */
function ablaeufe(m) {
  const z = HOEHE.kohanim,
    { x, y } = AMMA;
  for (const v of [33, 45, 57, 104]) m.box(x + 0.32, v, z, 0.36, 1.6, 0.012, '#4a4038', 0);
  for (const u of [139, 151, 163]) m.box(u, y + 0.32, z, 1.6, 0.36, 0.012, '#4a4038', 0);
}
/**
 * Der Hof ohne die Platten über dem Kanal. Belegt: Blut und Wein mischen sich im Kanal und laufen zum Kidron (Middot 3:2;
 * Joma 5:6). ANNAHME ist sein Verlauf: von Norden am Altar vorbei bis zur Südmauer und dort nach Osten.
 */
function offenerBoden(m) {
  const z = HOEHE.kohanim,
    { x, y, breit: b, tief } = AMMA,
    platte = (x0, y0, x1, y1, oben = z) => m.box(x0, y0, 2, x1 - x0, y1 - y0, oben - 2, F.boden, PFLASTER),
    [k0, k1] = [KIJOR.y - 0.36, KIJOR.y + 0.36],
    kx = KIJOR.x + KIJOR.rinne[1];
  platte(0, 0, x, k0);
  platte(0, k1, x, 135);
  platte(0, k0, kx, k1);
  platte(x + b, 0, 172.2, y);
  platte(x, y + b, 172.2, 135);
  // Grund des Kanals und das Wasser darin
  platte(kx, k0, x, k1, z - 0.7);
  platte(x, 0, x + b, y + b, z - tief);
  platte(x + b, y, 172.2, y + b, z - tief);
  const wasser = (x0, y0, x1, y1, farbe, h = z - tief + 0.55) =>
    m.box(x0, y0, h - 0.02, x1 - x0, y1 - y0, 0.02, farbe, WASSER);
  wasser(x, 0, x + b, RESTORT.y - 0.6, '#6fa3ad');
  wasser(x, RESTORT.y - 0.6, x + b, y + b, '#8d4a45');
  wasser(x + b, y, 172.2, y + b, '#8d4a45');
  wasser(kx, k0, x, k1, '#6fa3ad', z - 0.5);
  // Schitin: von den beiden Löchern hinab in den Kanal
  for (const d of [0, 0.37])
    m.beam([LOECHER[0][0], z + 0.05, RESTORT.y + d - 0.2], [x + b - 0.05, z - tief + 0.7, RESTORT.y + d - 0.2], 0.12, '#6b5a4c', 9); // prettier-ignore
}
/** Der Kanal tritt unten an der Ostmauer aus und fließt zum Bach Kidron (Middot 3:2). Stelle: Annahme */
function kidronausfluss(m) {
  const { y } = KIDRON,
    x0 = BERG.x1 + 6,
    z0 = talboden(x0 + 1, y) + 2.2;
  for (const s of [-1, 1]) m.box(x0 - 0.2, y + (s > 0 ? 1 : -2), z0 - 2.4, 1.4, 1, 4.6, F.sims, MARMOR);
  m.box(x0 - 0.2, y - 2, z0 + 2.2, 1.4, 4, 1, F.sims, MARMOR);
  m.box(x0 + 0.02, y - 1, z0 - 0.4, 0.1, 2, 2.6, '#1d1712', 0);
  m.box(x0, y - 1, z0 - 0.6, 2.4, 2, 0.4, F.sims, MARMOR);
  // Anfangs trüb, weiter unten vom Bach verdünnt
  const mische = (u) =>
    '#' + [0x7e6a66, 0x6f9097].map((c) => [c >> 16, (c >> 8) & 255, c & 255]).reduce((a, b) => a.map((v, i) => Math.round(v + (b[i] - v) * Math.min(1, u)))).map((v) => v.toString(16).padStart(2, '0')).join(''); // prettier-ignore
  const weg = [];
  for (let x = x0 + 3; x <= x0 + 150; x += 3)
    weg.push([x, y + 5 * Math.sin((x - x0) / 19) * Math.min(1, (x - x0) / 40)]);
  weg.unshift([x0 + 0.1, y]);
  for (let i = 1; i < weg.length; i++) {
    const [a, b] = [weg[i - 1], weg[i]],
      h = ([x, v], j) => (j < 2 ? [z0 - 0.15, z0 - 0.9][j] : talboden(x, v) + 0.25),
      br = (j) => (j < 2 ? 0.9 : 1 + Math.min(2.2, j * 0.05)),
      [p, q] = [h(a, i - 1), h(b, i)];
    m.quad([a[0], p, a[1] - br(i - 1)], [a[0], p, a[1] + br(i - 1)], [b[0], q, b[1] + br(i)], [b[0], q, b[1] - br(i)], mische(i / 34), WASSER, [0.25, 0.97, 0]); // prettier-ignore
  }
}

function hoefe(m, o) {
  const offen = (id) => istOffen(o.torOffen, id);
  const W = WAND,
    zK = HOEHE.kohanim,
    oben = zK + 25; // Mauer innen 25 Ellen (Josephus, Bell. 5,5,2; Middot nennt keine Höhe)
  // Unterbau und Pflaster
  if (o.amma) offenerBoden(m);
  else {
    m.box(0, 0, 2, 172.2, 135, zK - 2, F.boden, PFLASTER);
    ablaeufe(m);
  }
  // Eine Stufe von einer Elle und der Duchan mit drei Stufen zu je einer halben Elle (Middot 2:6)
  m.box(175, 0, 2, 1, 135, 12.5, F.sims, PFLASTER);
  m.box(173.6, 0, 2, 1.4, 135, 13, F.sims, PFLASTER);
  m.box(176, 0, 2, SCHIR.x - 176, 135, HOEHE.jisrael - 2, '#ddd0b5', PFLASTER);
  // Darunter liegen die Kammern der Instrumente, »offen zur Ezrat Naschim« (Middot 2:6).
  let ab = 0;
  for (const [y, b, unten, oben] of [...schiroeffnungen(), [135 + SCHIR.breite / 2, SCHIR.breite, 0, 0]]) {
    m.box(SCHIR.x, ab, 2, 187 - SCHIR.x, y - b / 2 - ab, HOEHE.jisrael - 2, '#ddd0b5', PFLASTER);
    ab = y + b / 2;
    if (!oben) continue;
    m.box(SCHIR.x, y - b / 2, 2, 187 - SCHIR.x, b, unten - 2, F.boden, PFLASTER);
    m.box(SCHIR.x, y - b / 2, oben, 187 - SCHIR.x, b, HOEHE.jisrael - oben, '#ddd0b5', PFLASTER);
  }
  m.box(172.2, 0, 2, 1.4, 135, 13.5, F.sims, PFLASTER);
  // Pflaster der Ezrat Naschim, ausgespart für das Tauchbad der Mezoraim
  const [nx0, nx1, nz] = [NASHIM.x0 - W, NASHIM.x1 + W, HOEHE.nashim];
  for (const [x0, x1, y0, y1, h] of [
    [nx0, nx1, 0, BAD.y0, nz],
    [nx0, nx1, BAD.y1, 135, nz],
    [nx0, BAD.x0, BAD.y0, BAD.y1, nz],
    [BAD.x1, nx1, BAD.y0, BAD.y1, nz],
    [BAD.x0, BAD.x1, BAD.y0, BAD.y1, nz - BAD.tief],
  ])
    m.box(x0, y0, 0, x1 - x0, y1 - y0, h, F.boden, PFLASTER);
  const auf = (l) => l.map(([, , x]) => [x, TOR.b, zK, zK + TOR.h]);
  mauer(m, false, -W, 187 + W, -W, W, 4, oben, [...auf(TORE_NORD), ...kammeroeffnungen(o.kammern, true)]);
  // Über dem Wassertor ist die Mauer offen: Dort steht das Becken des Kohen Gadol (Joma 31a; mikwen.js).
  const sued = auf(TORE_SUED).map((t) => (t[0] === 122 ? [122, TOR.b, zK, oben] : t));
  mauer(m, false, -W, 187 + W, 135, W, 4, oben, [...sued, ...kammeroeffnungen(o.kammern, false)], F.stein, QUADER, false); // prettier-ignore
  for (const [a, b] of [[-W - 0.4, 117], [127, 187 + W + 0.4]]) m.box(a, 134.5, oben, b - a, W + 1, 1, F.sims, MARMOR); // prettier-ignore
  mauer(m, true, 0, 135, -W, W, 4, oben);
  // Ostmauer der Asara mit Nikanor und zwei Pförtchen (Middot 2:6)
  mauer(m, true, 0, 135, 187, W, 4, oben, [
    [M, 10, HOEHE.jisrael, HOEHE.jisrael + 20],
    [M - 13, 3, HOEHE.jisrael, HOEHE.jisrael + 7],
    [M + 13, 3, HOEHE.jisrael, HOEHE.jisrael + 7],
    ...schiroeffnungen(),
  ]);
  tor(m, true, M, 187, W, HOEHE.jisrael, -1, {
    mat: BRONZE,
    farbe: F.bronze,
    offen: offen('nikanor'),
    leer: o.nikanorBewegt,
  });
  for (const s of [-13, 13])
    tor(m, true, M + s, 187, W, HOEHE.jisrael, -1, {
      b: 3,
      h: 7,
      offen: offen(s < 0 ? 'nikanor-nord' : 'nikanor-sued'),
    });
  // Torbauten mit Obergemach über Wassertor (Awtinas) und Nizoz
  for (const [liste, y, innen] of [
    [TORE_NORD, -W, 1],
    [TORE_SUED, 135, -1],
  ])
    for (const [id, , x] of liste) {
      tor(m, false, x, y, W, zK, innen, { offen: offen(id), pforte: id === 'moked' ? PFORTE : null });
      if (id === 'moked') continue;
      const aus = innen > 0 ? y - 6 : y + W;
      if (id === 'majim') {
        for (const u of [x - 10, x + 5]) m.box(u, y - 0.6, oben, 5, W + 1.2, 3, F.stein, QUADER);
        m.box(x - 5, y - 0.6, oben + 2, 10, W + 1.2, 1, F.stein, QUADER);
      } else m.box(x - 10, y - 0.6, oben, 20, W + 1.2, 3, F.stein, QUADER);
      treppe(m, x - 9, x + 9, aus, aus + 6, bergboden(x), zK, innen > 0 ? 's' : 'n');
      if (id === 'majim' || id === 'nizoz') {
        const h0 = oben + 3,
          yy = innen > 0 ? -W - 9 : 135;
        // Exedra: Pfeiler tragen das Obergemach
        for (const px of [x - 11, x + 9.6])
          m.box(px, innen > 0 ? -W - 9 : 135 + W + 7.4, 6, 1.6, 1.6, h0 - 6, F.stein, QUADER);
        m.box(x - 12, yy, h0, 24, W + 9, 1.2, F.sims, MARMOR);
        // Zum Hof hin offene Fenster: Die hier wachen (Tamid 1:1), sehen das Feuer auf dem Altar. Ihre Maße sind Annahme.
        const zumHof = innen > 0 ? yy + W + 7.6 : yy;
        mauer(
          m,
          false,
          x - 12,
          x + 12,
          zumHof,
          1.4,
          h0 + 1.2,
          h0 + 12.2,
          [-5.5, 0, 5.5].map((u) => [x + u, 5, h0 + 1.9, h0 + 9]),
          F.stein2,
          QUADER,
          false,
        );
        for (const [bx, by, bw, bd] of [
          [x - 12, innen > 0 ? yy : yy + W + 7.6, 24, 1.4],
          [x - 12, yy, 1.4, W + 9],
          [x + 10.6, yy, 1.4, W + 9],
        ])
          m.box(bx, by, h0 + 1.2, bw, bd, 11, F.stein2, QUADER);
        m.box(x - 12.6, yy - 0.6, h0 + 12.2, 25.2, W + 10.2, 1.2, F.sims, MARMOR);
      } else m.box(x - 11, y - 1.2, oben + 3, 22, W + 2.4, 1, F.sims, MARMOR);
    }
  moked(m, o);
  baueKammern(bauhelfer(m, offen), o);
  baueMikwen(bauhelfer(m, offen), o.kammern);
  // Ezrat Naschim
  const N = NASHIM,
    zn = HOEHE.nashim,
    no = zn + 25;
  mauer(m, false, N.x0, N.x1 + W, -W, W, 0, no);
  mauer(m, false, N.x0, N.x1 + W, 135, W, 0, no);
  mauer(m, true, 0, 135, N.x1, W, 0, no, [[M, 10, zn, zn + 20]]);
  tor(m, true, M, N.x1, W, zn, -1, { offen: offen('nashim-ost') });
  treppe(m, 332, 338, 0, 135, 0, zn, 'w'); // zwölf Stufen im Chel (Middot 2:3)
  // Fünfzehn halbrunde Stufen (Middot 2:5)
  for (let i = 0; i < 15; i++) halbrund(m, 192, M, 17 - i * 0.5, zn + i * 0.5, 0.5);
  // vier ungedeckte Kammern 40 × 40
  for (const [x, y] of [
    [192, 0],
    [287, 0],
    [192, 95],
    [287, 95],
  ]) {
    const h = 11,
      innenY = y ? y : y + 38.6;
    m.box(x, innenY, zn, 40, 1.4, h, F.stein2, QUADER);
    const innenX = x === 192 ? x + 38.6 : x;
    mauer(m, true, y, y + 40, innenX, 1.4, zn, zn + h, [[y ? 104 : 31, 4, zn, zn + 8]], F.stein2, QUADER, false);
    m.box(x, innenY - 0.3, zn + h, 40, 2, 0.6, F.sims, MARMOR);
    m.box(innenX - 0.3, y, zn + h, 2, 40, 0.6, F.sims, MARMOR);
  }
  // Empore (Gesustra) für die Frauen (Middot 2:5; Sukka 51b): Höhe Modell
  const ez = zn + 12.5;
  for (const [x, y, w, d] of [
    [232, 0, 55, 9],
    [232, 126, 55, 9],
    [318, 40, 9, 22],
    [318, 73, 9, 22],
  ]) {
    m.box(x, y, ez, w, d, 0.8, F.zeder, HOLZ);
    const lang = w > d,
      n = Math.round((lang ? w : d) / 7.8);
    for (let i = 0; i <= n; i++) {
      const px = lang ? x + 1 + ((w - 2) * i) / n : x + 0.6,
        py = lang ? (y ? y + 0.6 : y + d - 0.6) : y + 1 + ((d - 2) * i) / n;
      saeule(m, px, py, zn, 0.55, 12.5, HOLZ, F.zeder, 8);
      m.box(px - 0.12, py - 0.12, ez + 0.8, 0.24, 0.24, 2.2, F.zeder, HOLZ);
    }
    if (lang) {
      m.box(x, y ? y + 0.45 : y + d - 0.7, ez + 2.8, w, 0.25, 0.25, F.zeder, HOLZ);
      for (let i = 0; i < w; i += 1) m.box(x + i, y ? y + 0.52 : y + d - 0.64, ez + 0.8, 0.1, 0.1, 2, F.zeder, HOLZ);
    } else {
      m.box(x + 0.45, y, ez + 2.8, 0.25, d, 0.25, F.zeder, HOLZ);
      for (let i = 0; i < d; i += 1) m.box(x + 0.52, y + i, ez + 0.8, 0.1, 0.1, 2, F.zeder, HOLZ);
    }
  }
  // Dreizehn Schofarot (Schekalim 6:5) an den Mauern der beiden westlichen Kammern, fern von Stufen und Türen
  for (const [x, y] of SCHOFAROT) {
    m.box(x - 0.6, y - 0.6, zn, 1.2, 1.2, 1.2, F.zeder, HOLZ);
    m.cylinder(x, y, zn + 1.2, 0.5, 1.1, F.bronze, 10, 0.16, BRONZE);
  }
}
/** Bauhelfer für kammern.js: zeichnet; was keine Farbe hat, ist dort nur ein Hindernis. */
export function bauhelfer(m, offen) {
  return {
    kasten: (x, y, z, w, d, h, farbe, stoff) => farbe && m.box(x, y, z, w, d, h, farbe, stoff),
    rund: (x, y, z, r, h, farbe, stoff, name, { n = 12, oben = r } = {}) =>
      farbe && m.cylinder(x, y, z, r, h, farbe, n, oben, stoff),
    mauer: (name, quer, a, b, fest, dicke, z0, z1, oeffnungen, farbe, stoff) =>
      mauer(m, quer, a, b, fest, dicke, z0, z1, oeffnungen, farbe, stoff, false),
    tor: (id, name, quer, mitte, fest, dicke, z, innen, { b, h }) =>
      tor(m, quer, mitte, fest, dicke, z, innen, { b, h, mat: HOLZ, farbe: F.zeder, offen: offen(id) }),
    treppe: (name, ...r) => treppe(m, ...r),
    platte: () => {},
    zeichne: (fn) => fn(m),
  };
}
const SCHATTENFUGE = '#a89c84';
function halbrund(m, x, y, r, z, h) {
  const n = 28,
    c = '#e9dfc8',
    fuss = h * 0.2; // Schattenfuge, sonst verschwimmen die Stufen aus Augenhöhe zu einer Fläche
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (i / n) * Math.PI,
      b = -Math.PI / 2 + ((i + 1) / n) * Math.PI,
      P = (w, zz) => [x + Math.cos(w) * r, zz, y + Math.sin(w) * r],
      stirn = (u, o, farbe) =>
        m.quad(P(a, u), P(a, o), P(b, o), P(b, u), farbe, MARMOR, [Math.cos((a + b) / 2), 0, Math.sin((a + b) / 2)]);
    stirn(z, z + fuss, SCHATTENFUGE);
    stirn(z + fuss, z + h, c);
    m.tri([x, z + h, y], P(b, z + h), P(a, z + h), c, MARMOR, [0, 1, 0]);
  }
}
/** Beit HaMoked (Middot 1:6–9), innen wie außen; die Maße stehen in masse.js */
function moked(m, { torOffen }) {
  const { x0, x1, y0, y1, wand: d, z, h, saal, grenze, tueren, tuer, tor: t, feuer, tafel, stufen, abstieg: a } = MOKED,
    dach = z + h,
    innen = [x0 + d, x1 - d],
    nord = y0 + d;
  // Unterbau; über dem Abstieg bleibt der Boden offen.
  const tief = z - a.n * 0.5;
  m.box(x0, y0, 8, x1 - x0, y1 - y0, tief - 8, F.stein2, QUADER);
  for (const [ax, bx, ay, by] of [
    [x0, a.x0, y0, y1],
    [a.x0, a.x1, y0, a.y0],
    [a.x0, a.x1, a.y1, y1],
    [a.x1, x1, y0, y1],
  ])
    m.box(ax, ay, tief, bx - ax, by - ay, z - tief, F.boden, PFLASTER);
  // Außenmauern; im Süden schließt die Mauer der Asara den Raum.
  mauer(m, false, x0, x1, y0, d, z, dach, [[t.x, t.b, z, z + t.h]], F.stein2, QUADER, false);
  for (const x of [x0, x1 - d]) mauer(m, true, nord, y1, x, d, z, dach, [], F.stein2, QUADER, false);
  // Dach mit der Kuppel über dem Saal; vom Kreis bis zum Quadrat reicht ein Kranz
  const [kx, ky, r] = [35, -16, 9.9];
  for (const [ax, bx, ay, by] of [
    [x0 - 0.6, x1 + 0.6, y0 - 0.6, ky - r],
    [x0 - 0.6, x1 + 0.6, ky + r, y1 + 0.6],
    [x0 - 0.6, kx - r, ky - r, ky + r],
    [kx + r, x1 + 0.6, ky - r, ky + r],
  ])
    m.box(ax, ay, dach, bx - ax, by - ay, 1, F.sims, MARMOR);
  const kreis = (i, eckig) => {
    const w = (i / 28) * 2 * Math.PI,
      [c, s] = [Math.cos(w), Math.sin(w)],
      l = eckig ? r / Math.max(Math.abs(c), Math.abs(s)) : r;
    return [kx + c * l, dach + 0.98, ky + s * l];
  };
  for (let i = 0; i < 28; i++)
    m.quad(kreis(i, true), kreis(i), kreis(i + 1), kreis(i + 1, true), F.stein2, QUADER, [0, 1, 0]);
  kuppel(m, kx, ky, dach + 0.98, r, F.stein, QUADER);
  // Tür zum Chel und die Stufen davor
  tor(m, false, t.x, y0, d, z, 1, {
    h: t.h,
    b: t.b,
    mat: HOLZ,
    farbe: F.zeder,
    offen: istOffen(torOffen, 'moked-chel'),
  });
  treppe(m, t.x - 9, t.x + 9, y0 - 6, y0, bergboden(t.x), z, 's');
  // Vier Kammern (Middot 1:6): Trennwände mit Türen zum Saal
  const oeffnungen = tueren.map((y) => [y, tuer.b, z, z + tuer.h]);
  for (const x of [saal[0] - 1, saal[1]]) {
    mauer(m, true, nord, y1, x, 1, z, dach, oeffnungen, F.stein, QUADER, false);
    for (const y of tueren)
      for (const [ay, by, h0, h1] of [
        [y - tuer.b / 2 - 0.5, y - tuer.b / 2 + 0.08, 0, tuer.h + 0.5],
        [y + tuer.b / 2 - 0.08, y + tuer.b / 2 + 0.5, 0, tuer.h + 0.5],
        [y - tuer.b / 2, y + tuer.b / 2, tuer.h - 0.08, tuer.h + 0.5],
      ])
        m.box(x - 0.1, ay, z + h0, 1.2, by - ay, h1 - h0, F.zeder, HOLZ);
  }
  for (const [ax, bx] of [
    [innen[0], saal[0] - 1],
    [saal[1] + 1, innen[1]],
  ])
    m.box(ax, grenze - 0.5, z, bx - ax, 1, h, F.stein, QUADER);
  // »Und Köpfe von Mosaiksteinen trennen zwischen Heiligem und Profanem« (Middot 1:6). Bartenura versteht Balkenköpfe, der
  // Rambam im Mischnakommentar ein Gitter.
  const steine = [F.techelet, F.marmor, F.rot, F.marmor];
  for (let i = 0; i < 36; i++) m.box(saal[0] + i * 0.5, grenze - 0.25, z, 0.5, 0.5, 0.03, steine[i % 4], MARMOR);
  // Stufen aus Stein ringsum, auf ihnen schlafen die Ältesten des Beit Aw (Middot 1:8; Tamid 1:1)
  for (const [ax, bx, ay, by, hoch] of stufen) m.box(ax, ay, z, bx - ax, by - ay, hoch, F.sims, PFLASTER);
  // Feuerstelle, an der sich die Kohanim wärmen
  m.cylinder(feuer[0], feuer[1], z, 1.7, 0.6, F.stein2, 14, 1.6, QUADER);
  m.cylinder(feuer[0], feuer[1], z + 0.6, 1.3, 0.06, '#2c211b', 14, 1.3);
  for (let i = 0; i < 6; i++) {
    const w = (i / 6) * Math.PI;
    const [c, s] = [Math.cos(w) * 1.1, Math.sin(w) * 1.1];
    m.beam(
      [feuer[0] - c, z + 0.72 + i * 0.05, feuer[1] - s],
      [feuer[0] + c, z + 0.9, feuer[1] + s],
      0.16,
      '#5a3d28',
      6,
      HOLZ,
    );
  }
  m.fuege('flammen', { x: feuer[0], y: feuer[1], z: z + 0.6, breite: 1.9, hoehe: 1.9, licht: 1, raum: MOKED.innen });
  // »Ein Ort war dort, eine Elle auf eine Elle, eine Marmortafel, und ein Ring war daran befestigt und eine Kette, an der
  // die Schlüssel hingen« (Middot 1:9). Die Kette mit den Schlüsseln hängt unter der Platte und ist deshalb nicht zu sehen.
  m.box(tafel[0] - 0.7, tafel[1] - 0.7, z, 1.4, 1.4, 0.015, '#5b5348', PFLASTER);
  m.box(tafel[0] - 0.5, tafel[1] - 0.5, z, 1, 1, 0.05, F.marmor, MARMOR);
  const ringpunkt = (i) => {
    const w = (i / 8) * 2 * Math.PI;
    return [tafel[0] + Math.cos(w) * 0.2, z + 0.08, tafel[1] + Math.sin(w) * 0.2];
  };
  for (let i = 0; i < 8; i++) m.beam(ringpunkt(i), ringpunkt(i + 1), 0.03, F.bronze, 5, BRONZE);
  // Kleine Pforte im westlichen Flügel des Tors zur Asara; durch sie geht man, den Hof zu prüfen (Middot 1:7 nach Bartenura)
  // Hier ist sie auf dem offenen Flügel angedeutet; im geschlossenen Tor ist sie eine Tür, siehe zeichnePforte.
  const fluegel = 35 - TOR.b / 2 + 0.35;
  for (const [ay, by, h0, h1] of !istOffen(torOffen, 'moked')
    ? []
    : [
        [-3.6, -3.45, 0.3, 5.3],
        [-1.55, -1.4, 0.3, 5.3],
        [-3.6, -1.4, 5.15, 5.3],
        [-3.6, -1.4, 0.3, 0.45],
        [-1.95, -1.8, 2.6, 2.9],
      ])
    m.box(fluegel, ay, z + h0, 0.08, by - ay, h1 - h0, F.bronze, BRONZE);
  // Südwesten: Lämmer für das Korban, in Hürden mit Stroh (Arachin 2:5: nie weniger als sechs geprüfte)
  m.box(innen[0], -14.5, z, 6, 9.5, 0.04, '#cdb478', 0);
  m.box(innen[0], -6.2, z, 3, 1.1, 0.7, F.eiche, HOLZ);
  // Südosten: die das Lechem HaPanim bereiten; Tisch, Backofen und Regal
  m.box(47.2, -13.9, z + 1.7, 3.6, 1.5, 0.15, F.marmor, MARMOR);
  for (const x of [47.4, 50.4]) m.box(x, -13.7, z, 0.25, 1.1, 1.7, F.marmor, MARMOR);
  m.cylinder(49.4, -6.7, z, 1.4, 1.9, '#a5714d', 14, 0.9);
  for (const k of [1.2, 2.4, 3.6]) m.box(50.4, -11.4, z + k, 0.6, 3, 0.12, F.zeder, HOLZ);
  // Nordosten: Dort verwahrten die Chaschmonaim die Steine des Altars, den die Könige Jawans entweiht hatten.
  for (const [i, [x, y, k]] of [
    [47.2, -24.6, 0],
    [48.9, -24.7, 0],
    [49.2, -23, 0],
    [47.7, -22.9, 0],
    [48, -24.4, 1],
    [49.1, -23.7, 1],
  ].entries())
    m.box(x, y, z + k * 1.1, 1.5 + (i % 3) * 0.1, 1.4, 1.1, i % 2 ? '#cbbfa6' : '#bfb39a', QUADER);
  // Nordwesten: Hier steigt man zum Tauchbad hinab, Lichter zu beiden Seiten des Gangs (Middot 1:9; Tamid 1:1)
  const tritt = (a.x1 - a.x0 - 1.6) / a.n;
  for (let i = 1; i < a.n; i++)
    m.box(a.x1 - i * tritt, a.y0, tief, tritt, a.y1 - a.y0, (a.n - i) * 0.5, F.sims, PFLASTER);
  m.box(a.x0 - 0.02, a.y0 + 0.3, tief, 0.12, 1.8, 3.4, '#171310', 0);
  m.fuege('flammen', {
    x: a.x0 + 0.5,
    y: a.y1 + 0.35,
    z: z + 1.9,
    breite: 0.3,
    hoehe: 0.5,
    licht: 0.35,
    raum: MOKED.innen,
  });
  m.cylinder(a.x0 + 0.5, a.y1 + 0.35, z, 0.09, 1.9, F.bronze, 8, 0.2, BRONZE);
  // »und ein Feuer war dort«, an dem man sich nach dem Tauchbad wärmt (Tamid 1:1; Kammer nach Bartenura zu Middot 1:6)
  const [wx, wy] = MOKED.waerme;
  m.cylinder(wx, wy, z, 1, 0.5, F.stein2, 12, 0.95, QUADER);
  m.cylinder(wx, wy, z + 0.5, 0.75, 0.05, '#2c211b', 12, 0.75);
  m.fuege('flammen', { x: wx, y: wy, z: z + 0.5, breite: 1.1, hoehe: 1.1, licht: 0.7, raum: MOKED.innen });
}
function kuppel(m, x, y, z, r, farbe, mat) {
  const n = 28,
    k = 9,
    P = (i, j) => {
      const a = (i / n) * 2 * Math.PI,
        b = (j / k) * Math.PI * 0.5;
      return [x + Math.cos(a) * Math.cos(b) * r, z + Math.sin(b) * r * 0.8, y + Math.sin(a) * Math.cos(b) * r];
    };
  for (let i = 0; i < n; i++)
    for (let j = 0; j < k; j++) m.quad(P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), farbe, mat);
}
function holzstoss(m, x, y, z, l, b, lagen, farbe = '#9a7550') {
  for (let k = 0; k < lagen; k++)
    for (let i = 0; i < b; i++) {
      const h = z + 0.4 + k * 0.72;
      if (k % 2) m.beam([x + (i + 0.5) * (l / b), h, y], [x + (i + 0.5) * (l / b), h, y + b], 0.38, farbe, 6, HOLZ);
      else m.beam([x, h, y + i + 0.5], [x + l, h, y + i + 0.5], 0.38, i % 2 ? farbe : '#8b6846', 6, HOLZ);
    }
}

/**
 * Ein Horn: eine Elle im Geviert, fünf Tefachim hoch, innen hohl (Rambam, Beit HaBechira 2:8). Weiß auf Weiß sähe man es
 * nicht; darum hat es einen Fuß, scharfe Kanten in einem Ton dunkler und oben die Höhlung.
 */
function horn(m, x, y, z, h) {
  const w = 0.2, // Wandstärke
    kante = '#cfc5ae';
  m.box(x - 0.05, y - 0.05, z, 1.1, 1.1, 0.07, kante, KALK);
  for (const [dx, dy, b, l] of [
    [0, 0, 1, w],
    [0, 1 - w, 1, w],
    [0, w, w, 1 - 2 * w],
    [1 - w, w, w, 1 - 2 * w],
  ])
    m.box(x + dx, y + dy, z + 0.07, b, l, h - 0.07, F.kalk, KALK);
  m.box(x + w, y + w, z + h * 0.45, 1 - 2 * w, 1 - 2 * w, 0.02, '#8f8672', 0);
  for (const [dx, dy] of [
    [0, 0],
    [1, 0],
    [0, 1],
    [1, 1],
  ])
    m.beam([x + dx, z + 0.05, y + dy], [x + dx, z + h, y + dy], 0.028, kante, 5);
  for (const [a, b] of [
    [
      [0, 0],
      [1, 0],
    ],
    [
      [1, 0],
      [1, 1],
    ],
    [
      [1, 1],
      [0, 1],
    ],
    [
      [0, 1],
      [0, 0],
    ],
  ])
    // prettier-ignore
    m.beam([x + a[0], z + h, y + a[1]], [x + b[0], z + h, y + b[1]], 0.028, kante, 5);
}
function altar(m, offen) {
  const A = ALTAR,
    z = A.z,
    e = A.einzug,
    k = F.kalk;
  // Jesod: ganz im Norden und Westen, im Süden und Osten nur eine Elle (Middot 3:1)
  m.box(A.x0, A.y0, z, 32, e, A.jesod, k, KALK);
  m.box(A.x0, A.y0, z, e, 32, A.jesod, k, KALK);
  m.box(A.x0, A.y1 - e, z, 1, e, A.jesod, k, KALK);
  m.box(A.x1 - e, A.y0, z, e, 1, A.jesod, k, KALK);
  // Zwei Löcher »wie feine Nasenlöcher« im Südwesten (Middot 3:2)
  for (const [x, y] of LOECHER) {
    m.box(x - 0.13, y - 0.13, z + A.jesod, 0.26, 0.26, 0.008, '#a89c84', KALK);
    m.box(x - 0.08, y - 0.08, z + A.jesod, 0.16, 0.16, 0.02, '#2a211c', 0);
  }
  // Darunter im Pflaster eine Marmorplatte, eine Elle im Geviert, mit Ring: Hier steigt man zu den Schitin hinab und
  // reinigt sie (Middot 3:3). Liegt der Kanal offen, ist sie zur Seite gelegt.
  const [tx, ty] = offen ? [128.6, 93.6] : [AMMA.x, RESTORT.y - 0.5];
  m.box(tx, ty, z, 1, 1, offen ? 0.2 : 0.04, F.marmor, MARMOR);
  for (let k = 0; k < 10; k++) {
    const [a, b] = [(k / 10) * 2 * Math.PI, ((k + 1) / 10) * 2 * Math.PI],
      h = z + (offen ? 0.23 : 0.07),
      p = (w) => [tx + 0.5 + Math.cos(w) * 0.17, h, ty + 0.5 + Math.sin(w) * 0.17];
    m.beam(p(a), p(b), 0.025, F.bronze, 5, BRONZE);
  }
  const q = (rand, z0, z1, c = k) =>
    m.box(A.x0 + rand, A.y0 + rand, z + z0, 32 - 2 * rand, 32 - 2 * rand, z1 - z0, c, KALK);
  q(e, 0, A.sowew);
  q(e - 0.03, A.faden - 0.07, A.faden + 0.07, F.rot); // Chut HaSikra
  q(2 * e, A.sowew, A.maaracha);
  // vier Hörner, hohl gegossen, 1 × 1 (Middot 3:1)
  for (const x of [A.x0 + 2 * e, A.x1 - 2 * e - 1])
    for (const y of [A.y0 + 2 * e, A.y1 - 2 * e - 1]) horn(m, x, y, z + A.maaracha, A.hoerner - A.maaracha);
  // Zwei silberne Schalen am südwestlichen Horn: westlich Wasser, östlich Wein (Sukka 4:9)
  for (const { x, y } of [SCHALEN.wasser, SCHALEN.wein]) {
    m.cylinder(x, y, SCHALEN.z, 0.16, 0.12, F.silber, 14, 0.12, SILBER);
    m.cylinder(x, y, SCHALEN.z + 0.12, 0.14, 0.24, F.silber, 18, 0.31, SILBER);
    m.ellipsoid(x, y, SCHALEN.z + 0.345, 0.25, 0.25, 0.012, '#6f7478', 14, 3);
    m.box(x - 0.05, y + 0.26, SCHALEN.z + 0.1, 0.1, 0.12, 0.07, F.silber, SILBER); // die »Nase«
    m.box(x - 0.06, y + SCHALEN.loch - 0.06, SCHALEN.z, 0.12, 0.12, 0.012, '#2a211c', 0); // das Loch im Altar (Raschi, Sukka 48b)
  }
  // Rampe und die beiden kleinen Rampen (Middot 3:3; Rambam 2:13–14)
  const R = A.rampe,
    yo = A.y1 - 2 * e;
  prisma(
    m,
    [
      [yo, z],
      [yo, z + A.maaracha],
      [R.y1, z + 0.02],
      [R.y1, z],
    ],
    [R.x0, R.x1],
    k,
    KALK,
  );
  prisma(
    m,
    [
      [A.y1 - e, z],
      [A.y1 - e, z + A.sowew],
      [A.y1 + 20, z],
    ],
    [R.x1 + 0.1, R.x1 + 3.1],
    k,
    KALK,
  );
  prisma(
    m,
    [
      [A.y1, z],
      [A.y1, z + A.jesod],
      [A.y1 + 5, z],
    ],
    [R.x0 - 3.1, R.x0 - 0.1],
    k,
    KALK,
  );
  // Rewuwa: Vertiefung 1 × 1 westlich in der Rampe (Middot 3:3)
  m.box(R.x0 - 0.02, 104, z + 1.2, 0.05, 1, 1, '#4a4038', 0);
  // Maarachot: Tapuach in der Mitte, große Maaracha im Osten, zweite im Südwesten (Tamid 2:2–5)
  const top = z + A.maaracha;
  m.ellipsoid(147, 76.5, top, 4, 4, 1.8, '#a59d92', 16, 7);
  holzstoss(m, MAARACHA[0], MAARACHA[1], top, MAARACHA[2] - MAARACHA[0], MAARACHA[3] - MAARACHA[1], 4, '#7d5a3a');
  holzstoss(m, 139.5, 84, top, 4, 4, 3, '#7d5a3a');
  holzstoss(m, 141, 64.5, top, 3, 3, 2, '#7d5a3a');
  // Marmortisch für die Glieder, Silbertisch für die Geräte, westlich der Rampe (Schekalim 6:4)
  tisch(m, 135.5, 108, z, 4, 2, 2, F.marmor, MARMOR);
  tisch(m, 135.5, 113, z, 4, 2, 2, F.silber, SILBER);
  // Ort der Asche, zehn Ellen vom Fuß der Rampe entfernt (Tamid 1:4)
  m.ellipsoid(160.5, 122, z, 1.4, 1.4, 0.35, '#8d867d', 12, 5);
}
function tisch(m, x, y, z, w, d, h, farbe, mat) {
  m.box(x, y, z + h - 0.3, w, d, 0.3, farbe, mat);
  for (const [a, b] of [
    [0.15, 0.15],
    [w - 0.45, 0.15],
    [0.15, d - 0.45],
    [w - 0.45, d - 0.45],
  ])
    m.box(x + a, y + b, z, 0.3, 0.3, h - 0.3, farbe, mat);
}
function nordseite(m) {
  const z = HOEHE.kohanim;
  // 24 Ringe, sechs Reihen zu vier (Middot 3:5), y 28,5–52,5
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 4; j++) {
      const x = 137.5 + i * 4.6,
        y = 31.5 + j * 6;
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI,
          b = ((k + 1) / 8) * Math.PI;
        m.beam(
          [x + Math.cos(a) * 0.55, z + Math.sin(a) * 0.75, y],
          [x + Math.cos(b) * 0.55, z + Math.sin(b) * 0.75, y],
          0.07,
          F.bronze,
          5,
          BRONZE,
        );
      }
      m.box(x - 0.9, y - 0.3, z, 1.8, 0.6, 0.06, F.sims, MARMOR);
    }
  // Acht Marmortische und acht Zwergsäulen mit Zedernblock und je drei Reihen Haken
  for (let i = 0; i < 8; i++) {
    const x = 129 + i * 5.2;
    tisch(m, x, 23, z, 3, 1.6, 1.8, F.marmor, MARMOR);
    m.cylinder(x + 1.5, 10, z, 0.7, 2.6, F.marmor, 12, 0.6, MARMOR);
    m.box(x + 0.5, 9, z + 2.6, 2, 2, 1.6, F.zeder, HOLZ);
    for (let r = 0; r < 3; r++)
      for (const s of [-1, 1])
        m.beam(
          [x + 1.5 + s, z + 2.9 + r * 0.45, 10],
          [x + 1.5 + s * 1.4, z + 3 + r * 0.45, 10],
          0.05,
          '#4a4a4c',
          4,
          SILBER,
        );
  }
  // Kijor mit zwölf Hähnen (Joma 3:10)
  const kx = 121,
    ky = 104;
  m.cylinder(kx, ky, z, 1.5, 1.2, F.bronze, 20, 0.9, BRONZE);
  m.cylinder(kx, ky, z + 1.2, 0.9, 1.4, F.bronze, 20, 2.1, BRONZE);
  m.cylinder(kx, ky, z + 2.6, 2.1, 1.1, F.bronze, 24, 2.1, BRONZE);
  m.cylinder(kx, ky, z + 3.72, 1.9, 0.03, '#5d99a8', 24, 1.9, WASSER);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 2 * Math.PI;
    m.beam(
      [kx + Math.cos(a) * 2, z + 2.75, ky + Math.sin(a) * 2],
      [kx + Math.cos(a) * 2.5, z + 2.6, ky + Math.sin(a) * 2.5],
      0.09,
      F.gold,
      6,
      GOLDM,
    );
  }
  // Rinne ringsum für das Wasser aus den Hähnen; sie läuft zum Kanal (Annahme)
  const ring = (r0, r1, h, farbe, mat) => {
    for (let i = 0; i < 36; i++) {
      const [a, b] = [(i / 36) * 2 * Math.PI, ((i + 1) / 36) * 2 * Math.PI],
        p = (r, w) => [kx + Math.cos(w) * r, z + h, ky + Math.sin(w) * r];
      m.quad(p(r0, a), p(r0, b), p(r1, b), p(r1, a), farbe, mat, [0, 1, 0]);
    }
  };
  const [r0, r1] = KIJOR.rinne;
  ring(r0 - 0.2, r1 + 0.22, 0.03, F.sims, MARMOR);
  ring(r0, r1, 0.045, '#7f8f8c', WASSER);
  m.box(kx + r1 - 0.05, ky - 0.36, z, KIJOR.ablauf - kx - r1 + 0.05, 0.72, 0.03, F.sims, MARMOR);
  m.box(kx + r1 - 0.2, ky - 0.18, z + 0.03, KIJOR.ablauf - kx - r1 + 0.2, 0.36, 0.015, '#7f8f8c', WASSER);
  // Muchni: hölzernes Schöpfwerk über einer Zisterne
  m.box(kx - 1, ky + 3.4, z, 0.4, 0.4, 4.6, F.zeder, HOLZ);
  m.box(kx + 0.6, ky + 3.4, z, 0.4, 0.4, 4.6, F.zeder, HOLZ);
  m.beam([kx - 1, z + 4.4, ky + 3.6], [kx + 1, z + 4.4, ky + 3.6], 0.35, F.zeder, 10, HOLZ);
}

function heichal(m, o) {
  const H = HEICHAL,
    z = HOEHE.kohanim,
    b = H.boden,
    dach = H.dach,
    [y0, y1] = H.innen,
    seite = z + 60; // Höhe der seitlichen Kammerreihen: Josephus, Bell. 5,5,5 (Middot nennt drei Geschosse ohne Höhe)
  const L = F.marmor;
  // Unterbau: sechs Ellen Otem
  m.box(H.x0, H.hinten[0], z, H.ulam[0] - H.x0, 70, 6, L, QUADER);
  m.box(H.ulam[0], H.vorn[0], z, H.x1 - H.ulam[0], 100, 6, L, QUADER);
  // Kern: Mauern 6 dick
  const kern = b + 40, // Mauer innen 40
    schnitt = o.schnitt;
  m.box(22, y0 - 6, b, 6, 32, dach - 4 - b, L, LAGEN); // Westmauer
  m.box(22, y0 - 6, b, 73, 6, dach - 4 - b, L, LAGEN); // Nordmauer
  if (!schnitt)
    m.box(22, y1, b, 73, 6, dach - 4 - b, L, LAGEN); // Südmauer
  else {
    m.box(22, y1, b, 27, 6, dach - 4 - b, L, LAGEN);
    m.box(49, y1, b, 46, 6, 0.35, F.gold, GOLDM);
  }
  // Ostmauer mit dem Tor 20 × 10
  mauer(m, true, y0 - 6, y1 + 6, H.torwand[0], 6, b, dach - 4, [[M, 10, b, b + 20]], L, LAGEN, false);
  // Decke und Obergemach
  if (!schnitt) m.box(28, y0, kern, 61, 20, 5, F.zeder, HOLZ);
  else m.box(28, y0, kern, 21, 20, 5, F.zeder, HOLZ);
  m.box(22, y0 - 6, dach - 5, schnitt ? 27 : 73, 32, 1, F.sims, MARMOR);
  // Maake 3 und Kale Orew 1 (Middot 4:6)
  const kranz = (x, y, w, d, zz) => {
    for (const [a, c, e, f] of [
      [x, y, w, 1],
      [x, y + d - 1, w, 1],
      [x, y, 1, d],
      [x + w - 1, y, 1, d],
    ]) {
      m.box(a, c, zz, e, f, 3, L, LAGEN);
      const lang = e > f,
        n = Math.floor((lang ? e : f) / 2);
      for (let i = 0; i < n; i++) {
        const px = lang ? a + 1 + i * 2 : a + 0.5,
          py = lang ? c + 0.5 : c + 1 + i * 2;
        m.cylinder(px, py, zz + 3, 0.1, 1, F.gold, 4, 0.01, GOLDM);
      }
    }
  };
  if (!schnitt) kranz(21.5, y0 - 6.5, 74, 33, dach - 4);
  // Ta'im, Mesiba und Wasserablauf: hinten 70 breit
  const seitlich = (ya, yb, h) => {
    m.box(H.x0, ya, b, H.ulam[0] - H.x0, yb - ya, h - b, L, LAGEN);
    m.box(H.x0 - 0.5, ya - 0.5, h, H.ulam[0] - H.x0 + 0.5, yb - ya + 1, 1.2, F.sims, MARMOR);
  };
  seitlich(H.hinten[0], y0 - 6, seite);
  if (!schnitt) seitlich(y1 + 6, H.hinten[1], seite);
  else {
    m.box(H.x0, y1 + 6, b, 49 - H.x0, H.hinten[1] - y1 - 6, seite - b, L, LAGEN);
    m.box(49, y1 + 6, b, 46, H.hinten[1] - y1 - 6, 0.3, F.sims, MARMOR);
  }
  m.box(H.x0, y0 - 6, b, 11, 32, seite - b, L, LAGEN);
  m.box(H.x0 - 0.5, y0 - 6, seite, 11, 32, 1.2, F.sims, MARMOR);
  // Fenster »weit und eng« (Melachim I 6:4; Menachot 86b) in der Obermauer, drei Reihen Ta'im-Öffnungen
  for (let i = 0; i < 6; i++)
    for (const y of [y0 - 6.05, ...(schnitt ? [] : [y1 + 6])]) {
      m.box(31 + i * 10, y, seite + 8, 2.4, 0.08, 9, '#3f3a36', 0);
      m.box(30.4 + i * 10, y - 0.03, seite + 7.2, 3.6, 0.1, 0.8, F.sims, MARMOR);
    }
  for (let g = 0; g < 3; g++)
    for (let i = 0; i < 5; i++)
      for (const y of [H.hinten[0] - 0.05, ...(schnitt ? [] : [H.hinten[1]])])
        m.box(20 + i * 15, y, b + 8 + g * 17, 1.6, 0.08, 4, '#3f3a36', 0);

  // Ulam: 100 breit, 100 hoch, innen 11 tief
  const [ua, ub] = H.vorn,
    uo = b + 40;
  // Maltraot: fünf Eichenbalken 22, 24, 26, 28, 30 lang mit Steinlagen dazwischen (Middot 3:7)
  mauer(m, true, ua, ub, H.ulamwand[0], 5, b, dach - 4, [[M, 20, b, uo]], L, LAGEN, false);
  for (let i = 0; i < 5; i++) {
    const w = 22 + i * 2;
    m.box(H.ulamwand[0] - 0.2, M - w / 2, uo + i * 2, 5.7, w, 1, F.eiche, HOLZ);
    if (i < 4) m.box(H.ulamwand[0], M - w / 2 - 1, uo + 1 + i * 2, 5.35, w + 2, 1, F.sims, MARMOR);
  }
  m.box(H.ulam[0], ua, b, 11, 5, dach - 4 - b, L, LAGEN);
  m.box(H.ulam[0], ub - 5, b, 11, 5, dach - 4 - b, L, LAGEN);
  // Die überstehenden Teile stehen auf dem Boden des Hofs, nicht auf dem Unterbau des Hauses.
  m.box(H.ulam[0] - 5, ua, z, 5, H.hinten[0] - ua, dach - 4 - z, L, LAGEN);
  m.box(H.ulam[0] - 5, H.hinten[1], z, 5, ub - H.hinten[1], dach - 4 - z, L, LAGEN);
  // Westwand des Ulam oberhalb der seitlichen Kammern
  m.box(H.ulam[0] - 2, H.hinten[0], seite, 2, y0 - 6 - H.hinten[0], dach - 4 - seite, L, LAGEN);
  m.box(H.ulam[0] - 2, y1 + 6, seite, 2, H.hinten[1] - y1 - 6, dach - 4 - seite, L, LAGEN);
  m.box(H.ulam[0] - 5, ua, dach - 5, 21, 100, 1, F.sims, MARMOR);
  kranz(H.ulam[0] - 5.4, ua - 0.4, 21.8, 100.8, dach - 4);
  for (const zz of [b + 56, b + 74]) m.box(H.x1, ua - 0.4, zz, 0.6, 100.8, 1.2, F.gold, GOLDM);
  m.box(H.x1, ua - 0.5, b - 0.2, 0.7, 40.5, 1.4, F.sims, MARMOR);
  m.box(H.x1, M + 10, b - 0.2, 0.7, 40.5, 1.4, F.sims, MARMOR);
  // Rahmen der Öffnung, Parochet des Ulam (Joma 54a) zur Seite gezogen
  for (const y of [M - 11, M + 10]) m.box(H.x1, y, b, 0.5, 1, 40, F.gold, GOLDM);
  vorhang(m, H.ulamwand[0] + 1, M - 10, M - 6, b, b + 38.6);
  vorhang(m, H.ulamwand[0] + 1, M + 6, M + 10, b, b + 38.6);
  // Zedernbalken (Klonsot) zwischen Heichal- und Ulammauer (Middot 3:8)
  for (let i = 0; i < 4; i++)
    for (const y of [M - 18, M + 18]) m.box(H.ulam[0], y - 0.5, b + 18 + i * 9, 11, 1, 1, F.zeder, HOLZ);
  // Goldene Ketten für die jungen Kohanim (Middot 3:8)
  for (const y of [M - 13, M + 13])
    for (let i = 0; i < 22; i++) m.ellipsoid(100, y, b + 10 + i * 1.3, 0.16, 0.1, 0.5, F.gold, 6, 4, GOLDM);
  // Boden des Ulam: Marmortisch und Goldtisch (Schekalim 6:4)
  tisch(m, 98, M - 9.5, b, 3, 1.6, 2, F.marmor, MARMOR);
  tisch(m, 98, M + 8, b, 3, 1.6, 2, F.gold, GOLDM);
  // Marmorplatte mit Ring, eine Elle im Quadrat: wer in den Heichal tritt, hat sie rechts (Sota 2:2)
  m.box(H.kodesch[1] - 2, M - 8, b, 1, 1, 0.05, F.marmor, MARMOR);
  // Vergoldete Ostwand des Heichal um das Tor, vier Türflügel (Middot 4:1)
  m.box(H.torwand[1], M - 16, b, 0.15, 11, 40, F.gold, GOLDM);
  m.box(H.torwand[1], M + 5, b, 0.15, 11, 40, F.gold, GOLDM);
  m.box(H.torwand[1], M - 5, b + 20, 0.15, 10, 20, F.gold, GOLDM);
  // Die äußeren Flügel decken geöffnet die Dicke der Mauer, die inneren »öffnen sich ins Haus und decken, was hinter den
  // Türen ist; denn das ganze Haus war mit Gold überzogen, außer hinter den Türen« (Middot 4:1, erste Meinung).
  const auf = istOffen(o.torOffen, 'heichal'),
    wand = H.torwand[0];
  for (const s of [-1, 1]) {
    if (auf) {
      m.box(H.torwand[1] - 5, s < 0 ? M - 5 : M + 4.65, b, 5, 0.35, 20, F.gold, GOLDM);
      m.box(wand - 0.35, s < 0 ? y0 : M + 5, b, 0.35, 5, 20, F.gold, GOLDM);
    } else for (const x of [H.torwand[1] - 0.4, wand]) m.box(x, s < 0 ? M - 5 : M, b, 0.35, 5, 20, F.gold, GOLDM);
    if (auf) tuerrelief(m, H.torwand[1] - 2.5, M + s * 4.65, b, 0, -s);
    else tuerrelief(m, H.torwand[1] - 0.05, M + s * 2.5, b, 1, 0);
    tuerrelief(m, auf ? wand - 0.35 : wand, M + s * (auf ? 7.5 : 2.5), b, -1, 0);
  }
  m.box(wand - 0.15, y0, b + 20, 0.15, y1 - y0, 20, F.gold, GOLDM);
  // Zwei Pförtchen: durch das südliche ging nie ein Mensch (Middot 4:2)
  for (const s of [-1, 1]) m.box(H.torwand[1] + 0.12, M + s * 11.5 - 1.5, b, 0.12, 3, 7, '#c99632', GOLDM);
  weinstock(m, H.torwand[1] + 0.7, b);
  haengeleuchte(m, b);
  // Innenraum
  innenraum(m, o);
  // Stufen des Ulam (Middot 3:6)
  let p = 130;
  ULAMSTUFEN.forEach((t, i) => {
    m.box(H.x1, M - 30, z + i * 0.5, p - H.x1, 60, 0.5, i % 2 ? '#ece4d2' : '#f1ebdc', MARMOR);
    m.box(p, M - 30, z + i * 0.5, 0.012, 60, 0.09, SCHATTENFUGE, MARMOR);
    p -= t;
  });
}
// Jecheskel 41,18–20.25. Die zwei Gesichter jedes Keruw blicken zu den Seiten.
// Flügel, Haltung und zwei Bildfelder je Tür sind Modell, offene Blüten nach 1 Kön 6,32.35.
// Nur die im jeweiligen Torstand sichtbare Schauseite. u nach rechts, h nach oben, d zum Betrachter.
function tuerrelief(m, x, y, b, dx, dy) {
  const punkt = (u, h, d) => [x + dx * d + dy * u, b + h, y + dy * d - dx * u],
    grund = '#99541b',
    schatten = '#713712',
    warm = '#d49032',
    hell = '#ffdb77',
    glanz = '#ffe8a3';
  // Die gepunzten Kanten sind echte Facetten. Weder Türblatt noch Anschlag werden versetzt.
  function treiben(rand, mitte, d, farbe, hub = 0.023) {
    const p = punkt(...mitte, d + hub);
    for (let i = 0; i < rand.length; i++) {
      const a = rand[i],
        c = rand[(i + 1) % rand.length];
      const kreuz = (a[0] - mitte[0]) * (c[1] - mitte[1]) - (c[0] - mitte[0]) * (a[1] - mitte[1]);
      if (Math.abs(kreuz) < 1e-8) continue;
      m.tri(p, punkt(...(kreuz > 0 ? a : c), d), punkt(...(kreuz > 0 ? c : a), d), farbe, GOLDM);
    }
  }
  function feld(u, h, r, t, d, farbe, hub = 0.01) {
    treiben(
      [
        [u - r, h - t],
        [u + r, h - t],
        [u + r, h + t],
        [u - r, h + t],
      ],
      [u, h],
      d,
      farbe,
      hub,
    );
  }
  function feder(u, h, v, k, r, d, farbe, bogen = 0) {
    const a = Math.atan2(k - h, v - u),
      s = -Math.sin(a),
      c = Math.cos(a),
      p = (t) => [(u + v) / 2 + s * t, (h + k) / 2 + c * t];
    treiben([[u, h], p(bogen + r), [v, k], p(bogen - r)], p(bogen), d, farbe);
  }
  feld(0, 10, 2.38, 9.87, 0.004, grund, 0);
  for (const s of [-1, 1]) {
    feld(s * 2.35, 10, 0.065, 9.9, 0.009, hell, 0.036);
    feld(s * 2.19, 10, 0.025, 9.6, 0.008, warm);
  }
  for (const h of [0.28, 1.61, 9.32, 10.68, 18.39, 19.72]) feld(0, h, 2.28, 0.055, 0.008, hell, 0.032);
  for (const h of [0.94, 10, 19.06]) {
    for (const u of [-1.4, 0, 1.4]) {
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        feder(u, h, u + 0.54 * Math.cos(a), h + 0.54 * Math.sin(a), 0.103, 0.019, i % 2 ? warm : hell);
      }
      feld(u, h, 0.11, 0.11, 0.044, glanz, 0.035);
    }
  }
  for (const z of [1.73, 10.8]) {
    // Dattelpalme mit den schuppenförmigen Ansätzen der alten Wedel.
    feld(0, z + 2.94, 0.113, 2.7, 0.016, warm);
    for (let i = 0; i < 13; i++) {
      const h = z + 0.3 + i * 0.4;
      feder(0, h, 0, h + 0.59, 0.155, 0.028, hell);
    }
    feder(0, z + 5.52, 0, z + 7.36, 0.15, 0.045, hell);
    for (const s of [-1, 1]) {
      for (let i = 0; i < 5; i++)
        feder(
          0,
          z + 5.62,
          s * [0.85, 1.55, 2.05, 1.98, 1.23][i],
          z + 7.23 - 0.45 * i,
          0.137,
          0.023,
          i % 2 ? warm : hell,
          s * 0.28,
        );
      for (let i = 0; i < 3; i++)
        feder(s * (0.24 + i * 0.13), z + 5.6, s * (0.32 + i * 0.14), z + 4.96 + 0.085 * i, 0.092, 0.048, glanz);
      // Ein Körper mit zwei Profilen. Gestaffelte, nach unten gefächerte Schwungfedern.
      const u = s * 1.25;
      for (const r of [-1, 1]) {
        for (let i = 0; i < 5; i++)
          feder(
            u + r * 0.22,
            z + 3.46 - i * 0.12,
            u + r * (0.87 - i * 0.103),
            z + 3.99 - i * 0.56,
            0.127,
            0.02,
            i % 2 ? warm : hell,
            r * 0.12,
          );
        feder(u + r * 0.14, z + 1.6, u + r * 0.18, z + 0.25, 0.103, 0.022, warm);
        feld(u + r * 0.25, z + 0.24, 0.17, 0.066, 0.026, hell);
        feder(u, z + 3.65, u + r * 0.73, z + 4.14, 0.112, 0.045, glanz);
      }
      treiben(
        [
          [-0.32, 3.54],
          [0, 3.75],
          [0.32, 3.54],
          [0.22, 2.84],
          [0.4, 0.85],
          [0, 0.72],
          [-0.4, 0.85],
          [-0.22, 2.84],
        ].map(([a, h]) => [u + a, z + h]),
        [u, z + 2.8],
        0.044,
        warm,
        0.042,
      );
      for (const r of [-1, 0, 1]) feder(u + r * 0.12, z + 2.84, u + r * 0.28, z + 0.88, 0.067, 0.076, hell);
      feld(u, z + 2.87, 0.23, 0.069, 0.093, glanz);
      feder(u, z + 3.78, u, z + 3.15, 0.26, 0.08, hell);
      // Mensch links, junger Löwe rechts. Die Profile teilen sich Hals und Hinterkopf.
      const profil = (punkte, mitte, d, farbe) =>
        treiben(
          punkte.map(([a, h]) => [u + a, z + 4.39 + h]),
          [u + mitte, z + 4.39],
          d,
          farbe,
          0.03,
        );
      profil(
        [
          [-0.5, 0.19],
          [-0.36, 0.39],
          [-0.09, 0.47],
          [0.18, 0.38],
          [0.37, 0.16],
          [0.2, -0.5],
          [0, -0.76],
          [-0.21, -0.55],
        ],
        0,
        0.035,
        warm,
      );
      profil(
        [
          [-0.055, 0.25],
          [-0.28, 0.32],
          [-0.48, 0.21],
          [-0.5, 0.06],
          [-0.61, -0.085],
          [-0.51, -0.12],
          [-0.52, -0.205],
          [-0.45, -0.33],
          [-0.29, -0.34],
          [-0.14, -0.57],
          [-0.02, -0.49],
        ],
        -0.26,
        0.067,
        hell,
      );
      profil(
        [
          [0.016, -0.47],
          [0.04, 0.19],
          [0.12, 0.42],
          [0.24, 0.43],
          [0.29, 0.26],
          [0.45, 0.17],
          [0.54, -0.01],
          [0.74, -0.14],
          [0.68, -0.3],
          [0.45, -0.39],
          [0.26, -0.37],
          [0.14, -0.54],
        ],
        0.29,
        0.067,
        hell,
      );
      for (const r of [-1, 1]) {
        const a = u + r * 0.382;
        feder(a - 0.078, z + 4.435, a + 0.078, z + 4.435, 0.046, 0.103, schatten);
        feder(a - r * 0.155, z + 4.555, a + r * 0.114, z + 4.52, 0.031, 0.104, warm);
      }
      feder(u + 0.55, z + 4.274, u + 0.753, z + 4.24, 0.071, 0.104, schatten);
      feder(u + 0.31, z + 4.16, u + 0.67, z + 4.122, 0.023, 0.102, schatten);
      feder(u - 0.51, z + 4.196, u - 0.356, z + 4.21, 0.018, 0.103, schatten);
      feder(u + 0.125, z + 4.73, u + 0.204, z + 4.535, 0.05, 0.103, warm);
      for (let i = 0; i < 4; i++)
        feder(u - 0.4 + i * 0.124, z + 4.68, u - 0.21 + i * 0.08, z + 4.8, 0.058, 0.099, warm);
    }
  }
}

// Nevreschet (Joma 3:10, 37b). Aufhängung, Silhouette und Zahl der Schalen sind Modellannahmen.
// Lage der Schalenränder zugleich Bezug für die Glanzlichter. Maße in Ellen ab Mitte und Boden des Tors.
const LEUCHTE_X = HEICHAL.torwand[1] + 2.45;
const LEUCHTENSCHALEN = [
  [-3.05, 32.65],
  [-1.52, 31.52],
  [1.52, 31.52],
  [3.05, 32.65],
];
const POLIERT = '#ffdf86',
  ALTGOLD = '#b47524';

// Kleine, zusammenhängende Goldschmiedearbeiten in der Ebene der Torwand.
function goldarbeit(m, x, b) {
  const ort = (u, h, tiefe = 0) => [x + tiefe, b + h, M + u];
  function bogen(punkt, n, radius, farbe = F.gold) {
    let von = punkt(0);
    for (let i = 1; i <= n; i++) {
      const bis = punkt(i / n);
      m.beam(von, bis, radius, farbe, 5, GOLDM);
      von = bis;
    }
  }
  return { ort, bogen };
}
function haengeleuchte(m, b) {
  const x = LEUCHTE_X,
    { ort, bogen } = goldarbeit(m, x, b);
  const ring = (u, h, r, hoehe, oben, farbe) => m.cylinder(x, M + u, b + h, r, hoehe, farbe, 16, oben, GOLDM);
  const perle = (u, h, r, lang = r) => m.ellipsoid(x, M + u, b + h, r, r, lang, POLIERT, 8, 5, GOLDM);

  // Wandkonsole, Öse und drei Ketten, die den Korpus tragen.
  m.beam(ort(0, 37.6, -2.3), ort(0, 37.6), 0.14, ALTGOLD, 8, GOLDM);
  m.beam(ort(0, 38.55, -2.3), ort(0, 37.6), 0.08, F.gold, 6, GOLDM);
  ring(0, 37.22, 0.56, 0.38, 0.19, F.gold);
  ring(0, 37.13, 0.57, 0.1, 0.57, POLIERT);
  bogen((t) => ort(0.23 * Math.cos(t * 2 * Math.PI), 36.88 + 0.32 * Math.sin(t * 2 * Math.PI)), 12, 0.065);
  for (const s of [-1, 0, 1]) {
    const kette = (t) => ort(s * (0.12 + 1.51 * t), 36.65 - (s ? 6.7 : 3.35) * t, s ? -1.02 * t : -0.07);
    bogen(kette, 1, 0.046, ALTGOLD);
    const n = s ? 13 : 7;
    for (let i = 0; i < n; i++) {
      const [a, h, y] = kette((i + 0.5) / n);
      m.ellipsoid(a, y, h, 0.075, 0.084, 0.12, POLIERT, 5, 3, GOLDM);
    }
  }
  // Gedrehte Spindel, abgesetzte Ränder, getriebene Schale und hängender Tropfen.
  ring(0, 29.8, 0.37, 3.55, 0.12, ALTGOLD);
  perle(0, 32.58, 0.44, 0.7);
  for (const h of [31.3, 31.75, 33.25]) ring(0, h, 0.36, 0.13, 0.36, POLIERT);
  ring(0, 28.88, 0.36, 0.9, 1.92, F.gold);
  ring(0, 29.78, 1.92, 0.2, 1.99, ALTGOLD);
  ring(0, 29.98, 2.03, 0.105, 2.03, POLIERT);
  for (let i = 0; i < 20; i++) {
    const a = (i * Math.PI) / 10;
    const rippe = (t) => ort((0.36 + 1.56 * t) * Math.sin(a), 28.88 + 0.9 * t, (0.36 + 1.56 * t) * Math.cos(a));
    bogen(rippe, 1, 0.046, POLIERT);
  }
  perle(0, 28.79, 0.42, 0.27);
  ring(0, 27.42, 0.05, 0.75, 0.33, POLIERT);
  ring(0, 28.17, 0.33, 0.43, 0.12, F.gold);
  for (const [u, h] of LEUCHTENSCHALEN) {
    const aussen = Math.abs(u) > 2;
    bogen(
      (t) => ort(u * Math.sin((t * Math.PI) / 2), 30.27 + (h - 30.86) * t * t - 0.42 * Math.sin(Math.PI * t)),
      13,
      aussen ? 0.12 : 0.09,
    );
    perle(u, h - 0.64, 0.18);
    ring(u, h - 0.56, 0.16, 0.42, 0.6, F.gold);
    ring(u, h - 0.14, 0.61, 0.15, 0.63, POLIERT);
    ring(u, h + 0.01, 0.56, 0.02, 0.52, ALTGOLD);
  }
}

// Nur Reflexe auf den nach Osten gewandten Rändern. Keine Lichtquelle, keine Änderung der Tageszeit.
// Licht und Blick müssen zwischen den zurückgezogenen Vorhängen und unter dem Sturz hindurchgehen.
export function leuchtenglanz(m, sonne, auge) {
  if (!sonne || sonne.x <= 0 || sonne.y <= 0 || sonne.y >= 0.115) return;
  const x = LEUCHTE_X + 0.64,
    ost = auge[0] - x;
  if (ost <= 0) return;
  for (const [u, h] of LEUCHTENSCHALEN) {
    const y = M + u,
      z = HEICHAL.boden + h - 0.07;
    const frei = (hoch, quer) => {
      const vorhang = HEICHAL.ulamwand[0] + 1 - x,
        aussen = HEICHAL.x1 - x;
      return Math.abs(u + quer * vorhang) < 6 && Math.abs(u + quer * aussen) < 10 && h + hoch * aussen < 40;
    };
    if (!frei(sonne.y / sonne.x, sonne.z / sonne.x) || !frei((auge[1] - z) / ost, (auge[2] - y) / ost)) continue;
    // Wandernder Lichtpunkt auf dem gewölbten Rand, je nach Sonnenhöhe und Blickwinkel.
    const winkel = (Math.atan2(sonne.z, sonne.x) + Math.atan2(auge[2] - y, ost)) / 2;
    const maximum = 0.043 + u * 0.009;
    const glanz = Math.sin((Math.PI * sonne.y) / 0.115) * Math.exp(-(((sonne.y - maximum) / 0.026) ** 2));
    if (glanz < 0.03) continue;
    const punkt = (du, dh) => [LEUCHTE_X + 0.67 * Math.cos(winkel + du), z + dh, y + 0.67 * Math.sin(winkel + du)];
    m.quad(
      punkt(-0.39 * glanz, 0),
      punkt(0, 0.075 * glanz),
      punkt(0.39 * glanz, 0),
      punkt(0, -0.075 * glanz),
      '#fff4bd',
      LEUCHT,
    );
  }
}

// Gefen schel Sahav (Middot 3:8). Verlauf der Ranken und Verteilung der Gaben sind Modell.
// Die Standfläche bleibt innerhalb des vorhandenen Hindernisses am jeweiligen Türpfosten.
function weinstock(m, x, b) {
  const { ort, bogen } = goldarbeit(m, x, b);
  function blatt(u, h, winkel, r) {
    const c = Math.cos(winkel) * r,
      s = Math.sin(winkel) * r;
    const p = (a, v, d) => ort(u + c * a - s * v, h + s * a + c * v, d);
    const herz = p(0, 0.31, 0.46);
    m.beam(ort(u, h), herz, 0.042, POLIERT, 4, GOLDM);
    for (const seite of [-1, 1]) {
      let vor = p(0, 0, 0.25);
      for (const [a, v] of [
        [0.24, -0.12],
        [0.48, -0.06],
        [0.61, 0.16],
        [0.41, 0.24],
        [0.68, 0.32],
        [0.78, 0.53],
        [0.54, 0.61],
        [0.51, 0.73],
        [0.28, 0.64],
        [0.34, 0.87],
        [0.16, 1.02],
        [0, 1.22],
      ]) {
        const rand = p(seite * a, v, 0.27 + 0.09 * v);
        m.tri(herz, vor, rand, seite < 0 ? '#dca438' : '#f6c75c', GOLDM);
        if (a === 0.78 || a === 0.61 || (!a && seite === 1)) m.beam(herz, rand, 0.029, POLIERT, 4, GOLDM);
        vor = rand;
      }
    }
  }
  function traube(u, h, r) {
    m.beam(ort(u, h), ort(u, h - 0.58 * r, 0.27), 0.065, ALTGOLD, 5, GOLDM);
    let i = 0;
    for (const [reihe, n] of [3, 4, 3, 2, 1].entries())
      for (let j = 0; j < n; j++) {
        const v = (j - (n - 1) / 2) * 0.4 * r;
        const farbe = [POLIERT, F.gold, '#d89934', '#f2bf57'][i++ % 4];
        m.ellipsoid(
          x + 0.22 + 0.11 * Math.cos(2.4 * i) - 0.1 * Math.abs(v),
          M + u + v + 0.046 * r * Math.sin(i + u),
          b + h - (0.63 + 0.35 * reihe + 0.04 * Math.sin(i - u)) * r,
          0.23 * r,
          0.222 * r,
          0.255 * r,
          farbe,
          r < 0.8 ? 5 : 7,
          r < 0.8 ? 3 : 4,
          GOLDM,
        );
      }
  }
  function ranke(u, h, s) {
    bogen(
      (t) => {
        const a = 2.8 * Math.PI * t,
          r = 0.73 - 0.64 * t;
        return ort(u + s * r * Math.sin(a), h + 0.73 - r * Math.cos(a), 0.13);
      },
      21,
      0.048,
      POLIERT,
    );
  }
  const stamm = (h) => 6.65 + 0.47 * Math.sin(h * 0.76);
  for (const s of [-1, 1]) {
    const y = M + 6.65 * s;
    m.cylinder(x - 0.2, y, b, 0.45, 0.63, ALTGOLD, 10, 0.29, GOLDM);
    m.cylinder(x - 0.2, y, b + 0.63, 0.16, 23.55, F.zeder, 9, 0.16, HOLZ);
    for (const h of [0.6, 7, 14, 21, 24]) m.cylinder(x - 0.2, y, b + h, 0.265, 0.19, POLIERT, 10, 0.265, GOLDM);
    const seite = (h) => s * stamm(h);
    bogen((t) => ort(seite(24 * t), 0.1 + 23.9 * t, 0.12 * Math.cos(24 * t * 0.76)), 58, 0.21, ALTGOLD);
    bogen(
      (t) => ort(seite(24 * t) + 0.15 * Math.sin(37 * t), 0.1 + 23.9 * t, 0.15 + 0.12 * Math.cos(24 * t * 0.76)),
      72,
      0.075,
      POLIERT,
    );
    for (let i = 0; i < 8; i++) {
      const h = 3 + 2.6 * i + (s > 0 ? 0.35 : 0),
        d = i % 2 ? s : -s;
      blatt(seite(h), h, -d * 1.04, 0.68);
      if (i % 2 === 1) traube(seite(h), h, 0.68);
      else if (i > 0) m.ellipsoid(x + 0.25, M + seite(h), b + h - 0.18, 0.18, 0.18, 0.21, POLIERT, 6, 4, GOLDM);
    }
    const a = seite(24);
    bogen((t) => ort(a + s * 4.4 * t, 24 + 2.3 * t + 0.38 * Math.sin(2 * Math.PI * t)), 18, 0.14);
    ranke(a + s * 1.8, 25.15, s);
    blatt(a + s * 3.9, 25.8, -s * 0.7, 1);
  }
  const stammEnde = stamm(24);
  const krone = (u) => 25.25 + 0.42 * Math.cos(u * 1.78) - 1.35 * (u / stammEnde) ** 2;
  bogen(
    (t) => {
      const u = (2 * t - 1) * stammEnde;
      return ort(u, krone(u));
    },
    52,
    0.21,
    ALTGOLD,
  );
  bogen(
    (t) => {
      const u = (2 * t - 1) * stammEnde;
      return ort(u, krone(u) + 0.14 * Math.sin(44 * t), 0.15);
    },
    64,
    0.074,
    POLIERT,
  );
  for (const u of [-5.4, -2.8, 0, 2.8, 5.4]) {
    const h = krone(u),
      r = 1.48 - 0.095 * Math.abs(u);
    traube(u, h, r);
    for (const s of [-1, 1]) blatt(u + 0.13 * s, h, -s * 0.88, 1.06);
  }
  for (const u of [-4.25, -1.35, 1.35, 4.25]) ranke(u, krone(u), Math.sign(u));
}
function innenraum(m, o) {
  const H = HEICHAL,
    b = H.boden,
    [y0, y1] = H.innen,
    [k0, k1] = H.kodesch;
  m.box(k0, y0, b, 40, 20, 0.08, '#ead9b5', MARMOR);
  // Wände mit Gold überzogen (Middot 4:1), Fries aus Palmen und Blüten nach Melachim I 6:29
  const tafel = (y, r) => {
    m.box(k0, r > 0 ? y : y - 0.2, b, 40, 0.2, 40, F.gold, GOLDM);
    for (let i = 0; i < 9; i++) {
      const x = k0 + 2.4 + i * 4.4,
        yy = y + r * 0.25;
      m.beam([x, b + 8, yy], [x, b + 15, yy], 0.16, '#f2ca66', 6, GOLDM);
      for (let k = -3; k <= 3; k++)
        m.beam([x, b + 15, yy], [x + k * 0.55, b + 16.8 - Math.abs(k) * 0.42, yy], 0.1, '#f2ca66', 5, GOLDM);
    }
    for (const zz of [7, 18, 38.6]) m.box(k0, r > 0 ? y + 0.2 : y - 0.5, b + zz, 40, 0.3, 0.5, '#f0c55c', GOLDM);
  };
  tafel(y0, 1);
  if (!o.schnitt) tafel(y1, -1);
  // Zwei Parochot mit einer Elle Zwischenraum (Joma 5:1); 40 × 20 (Schekalim 8:5)
  vorhang(m, H.traksin[1] - 0.15, y0, y1, b, b + 39.4);
  vorhang(m, H.traksin[0] + 0.15, y0, y1, b, b + 39.4);
  if (o.schnitt) m.box(28, y1, b, 21, 0.3, 40, F.gold, GOLDM);
  menora(m, 76, y1 - 2.5, b);
  schulchan(m, 76, y0 + 2.5, b);
  // Goldener Altar, 1 × 1 × 2 mit Hörnern und Kranz
  const x = 78;
  m.box(x - 0.5, M - 0.5, b, 1, 1, 1.75, F.gold, GOLDM);
  m.box(x - 0.6, M - 0.6, b + 1.6, 1.2, 1.2, 0.14, '#f3cc68', GOLDM);
  for (const a of [-0.5, 0.32])
    for (const c of [-0.5, 0.32]) m.box(x + a, M + c, b + 1.75, 0.18, 0.18, 0.25, F.gold, GOLDM);
  m.ellipsoid(x, M, b + 1.76, 0.3, 0.3, 0.1, '#c9441a', 9, 5, LEUCHT);
}
function menora(m, x, y, b) {
  const T = 1 / 6,
    g = F.gold,
    B = (a, c, r) => m.beam(a, c, r, g, 8, GOLDM),
    kelch = (px, zz, k = 1) => m.cylinder(px, y, zz, 0.06 * k, 0.14 * k, g, 8, 0.12 * k, GOLDM),
    knauf = (px, zz) => m.ellipsoid(px, y, zz, 0.12, 0.12, 0.1, g, 8, 5, GOLDM),
    blume = (px, zz) => m.cylinder(px, y, zz, 0.05, 0.07, g, 8, 0.15, GOLDM);
  const z = b;
  // Lampen Nord–Süd oder Ost–West: Menachot 98b; hier Nord–Süd nach Rambam 3:12
  const P = (d, zz) => [x, zz, y + d];
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * 2 * Math.PI + 0.5;
    m.beam(P(0, z + 3 * T), [x + Math.cos(a) * 0.5, z, y + Math.sin(a) * 0.5], 0.07, g, 6, GOLDM);
  }
  B(P(0, z + 2 * T), P(0, z + 18 * T - 0.12), 0.075);
  const ring = (d, zz, art) => {
    const q = [x, y + d];
    if (art === 'k') m.cylinder(...q, zz, 0.05, 0.13, g, 8, 0.11, GOLDM);
    if (art === 'n') m.ellipsoid(...q, zz, 0.11, 0.11, 0.09, g, 8, 5, GOLDM);
    if (art === 'b') m.cylinder(...q, zz, 0.05, 0.06, g, 8, 0.14, GOLDM);
  };
  // Schaft von unten (Menachot 28b): 3 Tef. Füße und Blüte, 2 glatt, 1 mit Kelch, Knauf, Blüte, 2 glatt, drei Knäufe mit Armen
  ring(0, z + 2.6 * T, 'b');
  ring(0, z + 5.1 * T, 'k');
  ring(0, z + 5.7 * T, 'n');
  ring(0, z + 5.95 * T, 'b');
  const oben = z + 18 * T - 0.12;
  [8.5, 10.5, 12.5].forEach((t, i) => {
    const d = (3 - i) * 0.42,
      zk = z + t * T;
    ring(0, zk, 'n');
    for (const s of [-1, 1]) {
      // gerade, schräg aufsteigende Arme nach der Zeichnung Rambams
      B(P(0, zk), P(s * d, oben), 0.06);
      const an = (u) => [s * d * u, zk + (oben - zk) * u];
      for (const u of [0.5, 0.62, 0.74]) ring(...an(u), 'k');
      ring(...an(0.86), 'n');
      ring(...an(0.93), 'b');
    }
  });
  for (const [t, a] of [
    [15, 'k'],
    [15.7, 'k'],
    [16.3, 'k'],
    [16.9, 'n'],
    [17.2, 'b'],
  ])
    ring(0, z + t * T - 0.05, a);
  for (let i = -3; i <= 3; i++) {
    const d = i * 0.42;
    m.ellipsoid(x, y + d, oben + 0.07, 0.15, 0.12, 0.08, g, 9, 5, GOLDM);
    m.fuege('flammen', {
      x,
      y: y + d,
      z: oben + 0.08,
      breite: 0.16,
      hoehe: 0.34,
      licht: i ? 0 : 0.35,
    });
  }
  // Stein mit drei Stufen (Tamid 3:9)
  for (let i = 0; i < 3; i++) m.box(x + 0.7, y - 0.6, b + i * 0.3, 1.2 - i * 0.4, 1.2, 0.3, F.marmor, MARMOR);
}
export function schulchan(m, x, y, b) {
  const T = 1 / 6,
    g = F.gold,
    l = 2, // 12 Tefachim, Ost–West
    w = 1,
    h = 1.5;
  m.box(x - l / 2, y - w / 2, b + h - 0.08, l, w, 0.08, g, GOLDM);
  m.box(x - l / 2 + 0.08, y - w / 2 + 0.08, b + h - 0.26, l - 0.16, w - 0.16, 0.18, g, GOLDM);
  for (const a of [-1, 1])
    for (const c of [-1, 1])
      m.box(x + a * (l / 2 - 0.09) - 0.06, y + c * (w / 2 - 0.09) - 0.06, b, 0.12, 0.12, h, g, GOLDM);
  for (const s of [-1, 1]) {
    const cx = x + s * (l / 4 + 0.02);
    for (const c of [-1, 1]) m.box(cx - 0.05, y + c * (w / 2 + 0.03) - 0.03, b, 0.1, 0.06, h + 6 * 2.6 * T, g, GOLDM); // Senifim
    for (let i = 0; i < 6; i++) {
      const zz = b + h + 0.03 + i * 2.5 * T;
      // Brot 10 × 5 Tefachim, die Enden hochgebogen (Menachot 11:4)
      m.box(cx - 2.5 * T, y - w / 2, zz, 5 * T, w, 0.12, '#c98f4f', KALK);
      for (const c of [-1, 1])
        m.box(cx - 2.5 * T, y + c * (w / 2) - (c > 0 ? 0.07 : 0), zz, 5 * T, 0.07, 2 * T, '#b87d40', KALK);
      if (i < 5)
        for (const q of [-0.22, 0, 0.22])
          m.beam(
            [cx + q, zz + 2.15 * T, y - w / 2 - 0.02],
            [cx + q, zz + 2.15 * T, y + w / 2 + 0.02],
            0.028,
            '#f1c75f',
            5,
            GOLDM,
          );
    }
    m.cylinder(cx, y, b + h + 6 * 2.5 * T, 0.08, 0.14, g, 10, 0.16, GOLDM); // Bezichin mit Lewona
  }
}

/**
 * Geschlossene Räume [x, y, z je von/bis]: Was darin steht, ist von draußen höchstens durch eine Tür zu sehen und wird
 * erst gezeichnet, wenn man auf »weit« Ellen heran ist. Gemeint ist der Raum zwischen den Wänden: Türen, Rahmen und
 * Bänder an der Mauer gehören zur Außenseite und bleiben immer stehen. Offen stehende Räume (Schnitt, Gasit ohne Dach) fehlen hier.
 */
const WANDSTAERKE = 2.1;
function innenraeume({ schnitt, offen, kammern }) {
  const Z = HOEHE.kohanim,
    z = [Z - 5, Z + 14.5],
    x = [REIHE.x0, REIHE.x1],
    H = HEICHAL,
    aus = [
      { x: [MOKED.x0, MOKED.x1], y: [MOKED.y0, MOKED.y1], z: [Z - 5, Z + MOKED.h], weit: 80 },
      { x: [KELIM.x0, KELIM.x1], y: [ASARA.y1, ASARA.y1 + KELIM.tief], z: [Z - 1, Z + 11.5], weit: 70 },
    ];
  for (const nord of [true, false])
    if (!offen || imNorden('gasit', kammern) !== nord)
      aus.push({ x: [...x], y: nord ? [-REIHE.tief, 0] : [ASARA.y1, ASARA.y1 + REIHE.tief], z, weit: 70 });
  for (const r of aus) for (const a of [r.x, r.y]) a.splice(0, 2, a[0] + WANDSTAERKE, a[1] - WANDSTAERKE);
  if (!schnitt) aus.push({ x: [H.kodaschim[0], H.torwand[0]], y: H.innen, z: [H.boden, H.boden + 38], weit: 330 });
  return aus;
}
/** @param o {schnitt, torOffen, kammern, simcha} */
/** Nur das Haus mit seinen Höfen, ohne Berg und Land: für die Ansicht des künftigen Jerusalem (src/kuenftig/bauten.js) */
export function baueHaus(o) {
  const m = new Mesh3D();
  hoefe(m, o);
  nordseite(m);
  altar(m, o.amma);
  heichal(m, o);
  return m;
}
export function baueMikdash(o) {
  const m = new Mesh3D();
  gelaende(m);
  kidronausfluss(m);
  tempelberg(m, o);
  hoefe(m, o);
  nordseite(m);
  altar(m, o.amma);
  heichal(m, o);
  if (o.simcha) {
    // Goldene Leuchter mit vier Schalen und vier Leitern (Sukka 5:2)
    for (const [x, y] of LEUCHTER) {
      const z = HOEHE.nashim;
      m.cylinder(x, y, z, 1.4, 1, F.gold, 14, 0.7, GOLDM);
      m.cylinder(x, y, z, 0.45, 50, F.gold, 12, 0.32, GOLDM);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * 2 * Math.PI + Math.PI / 4,
          c = Math.cos(a),
          s = Math.sin(a);
        m.beam([x, z + 47, y], [x + c * 3.2, z + 49.5, y + s * 3.2], 0.2, F.gold, 7, GOLDM);
        m.cylinder(x + c * 3.2, y + s * 3.2, z + 49.4, 0.5, 1, F.gold, 14, 1.2, GOLDM);
        m.cylinder(x + c * 3.2, y + s * 3.2, z + 50.4, 1.06, 0.01, '#4a3510', 14, 1.06); // innen
        for (const q of [-0.5, 0.5])
          m.beam(
            [x + c * LEITER.unten - s * q, z, y + s * LEITER.unten + c * q],
            [x + c * LEITER.oben - s * q, z + LEITER.hoch, y + s * LEITER.oben + c * q],
            0.09,
            F.zeder,
            5,
            HOLZ,
          );
        for (let k = 0; k < LEITER.sprossen; k++) {
          const u = (k + 0.5) / LEITER.sprossen,
            r = LEITER.unten - (LEITER.unten - LEITER.oben) * u;
          m.beam(
            [x + c * r - s * 0.5, z + 49.4 * u, y + s * r + c * 0.5],
            [x + c * r + s * 0.5, z + 49.4 * u, y + s * r - c * 0.5],
            0.06,
            F.zeder,
            4,
            HOLZ,
          );
        }
      }
    }
  }
  for (const ort of ORTE) {
    if (o.schnitt ? false : ['menora', 'schulchan', 'ketoret', 'parochet'].includes(ort.id)) continue;
    if (ort.lehre) continue; // Lehrtafeln stehen nur im Menü
    let [x, y, z] = ort.pos;
    if (o.kammern === 'rambam' && ort.id === 'gasit') [x, y] = [168, -10];
    if (o.kammern === 'rambam' && ort.id === 'parwa') [x, y] = [156, 144];
    m.label('mikdash_' + ort.id, ort.name, x, y, z, 'mikdash', ort.id);
  }
  m.einheit = 1.9; // Steinlagen von gut zwei Ellen
  m.schattenradius = 330;
  m.sicht = 1500;
  m.lichteinheit = 1.3;
  m.innenraeume = innenraeume(o);
  return m.finish();
}
