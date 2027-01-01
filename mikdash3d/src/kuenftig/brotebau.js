// Zeichnet das Backen im künftigen Haus: Tisch, Ofen und Herd, Teig und Brote, die eigenen Hände und wer daneben mitbäckt.
// Ablauf und Plätze: brote.js. Gezeichnet wird auf dem Maß des Backplatzes: Mitte des Tisches (0, 0), y nach Süden, Boden 0.
//
// Was auf dem Tisch liegt, ändert sich nur von Handgriff zu Handgriff; es wird nur dann neu gebaut. Jedes Bild neu sind allein
// Hände, Güsse und was sich gerade bewegt.
import * as THREE from 'three';
import { Mesh3D } from '../scene/mesh3d.js';
import { Feuer } from '../scene/three/feuer.js';
import { Figuren } from '../scene/three/figuren.js';
import { geladen, uhr } from '../scene/three/materialien.js';
import { Netz } from '../scene/three/umsetzung.js';
import { guss } from '../mikdash/blutdienst.js';
import { arme } from '../mikdash/haende.js';
import { zweibrot } from '../mikdash/schawuot.js';
import { GOLDM, HOLZ, KALK, LEUCHT, SILBER, STOFF } from '../mikdash/stoffe.js';
import { AUGE, erzeugeDienst } from './dienst.js';
import { schattenfleck, spiegel } from './dienstbau.js';
import { LEUTE, BACKPLATZ, HERD, OFEN, SCHRITTE, TISCH, griff, nummer } from './brote.js';

/** Bronze ohne die Platten der Tore: derselbe Glanz wie Silber, in eigener Farbe */
const METALL = SILBER;
const { PI, sin, cos, max, min, hypot, floor, abs } = Math,
  T = TISCH.hoch,
  VORN = 0.35, // so weit vor der Mitte des Tisches arbeitet man
  klemme = (v) => max(0, min(1, v)),
  weich = (u) => ((u = klemme(u)), u * u * (3 - 2 * u)),
  /** 0 bis a, dann in b − a auf 1 */
  ab = (u, a, b) => weich((u - a) / (b - a)),
  misch = (p, q, u) => p.map((v, i) => v + (q[i] - v) * u),
  zufall = (i) => (sin(i * 127.1 + 3.7) * 43758.5453) % 1;

// ---------- Farben ----------
const zahl = (f) => [1, 3, 5].map((i) => parseInt(f.slice(i, i + 2), 16)),
  farbe = (a, b, u) => '#' + misch(zahl(a), zahl(b), max(0, min(1.4, u))).map((v) => Math.round(max(0, min(255, v))).toString(16).padStart(2, '0')).join(''); // prettier-ignore
/** roh und gebacken, Halbmesser und Dicke in Ellen; Größe aus dem Maß des Mehls: Chametz braucht dreimal so viel */
const ART = {
  chametz: { roh: '#d2bb86', gar: '#a86f33', r: 0.3, dick: 0.17 },
  challa: { roh: '#d8c698', gar: '#c0904c', r: 0.25, dick: 0.07 },
  rakik: { roh: '#dccba0', gar: '#c99f5e', r: 0.28, dick: 0.026 },
  rewucha: { roh: '#cdb47c', gar: '#98602a', r: 0.24, dick: 0.075 },
  weich: { roh: '#d6c08a', gar: '#bb8740', r: 0.27, dick: 0.1 },
};
const OEL = '#e8ad2e',
  MEHL = '#ddd0ad';

// ---------- Brote und Geräte ----------
/** Ein Viereck, dessen Ecken jede ihre eigene Richtung haben, auf Wunsch auch ihre eigene Farbe: So wirkt Gedrehtes rund */
function rund(m, ecken, richtungen, ton, stoff) {
  const ab = m.data.length,
    bunt = Array.isArray(ton);
  m.quad(...ecken, bunt ? ton[0] : ton, stoff, richtungen[0]);
  [0, 1, 2, 0, 2, 3].forEach((e, i) => {
    for (let k = 0; k < 3; k++) m.data[ab + i * 10 + 3 + k] = richtungen[e][k];
    if (bunt) zahl(ton[e]).forEach((v, k) => (m.data[ab + i * 10 + 6 + k] = v / 255));
  });
}
/**
 * Ein rundes Brot in jeder Lage: c = Mitte der Unterseite [x, y, h], n = wohin seine Oberseite zeigt; gar 0 … 1. Die Kruste ist
 * ungleich braun; sie hängt an nr, damit sie von Bild zu Bild gleich bleibt.
 */
function brot(m, art, c, { n = [0, 0, 1], gar = 1, nr = 0, k = 1, oel = false, halb = 0 } = {}) {
  const A = ART[art],
    r = A.r * k,
    d = A.dick * k,
    quer = abs(n[2]) > 0.8 ? [1, 0, 0] : [0, 0, 1],
    kreuz = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]],
    eins = (p) => p.map((v) => v / (hypot(...p) || 1)),
    e1 = eins(kreuz(n, quer)),
    e2 = kreuz(n, e1),
    N = 22,
    von = halb ? PI * (halb > 0 ? 0 : 1) : 0,
    bogen = halb ? PI : 2 * PI,
    P = (w, rr, h) => {
      const beule = 1 + 0.05 * sin(w * 3 + nr) + 0.03 * sin(w * 5 + nr * 2),
        p = [0, 1, 2].map((i) => c[i] + (e1[i] * cos(w) + e2[i] * sin(w)) * rr * r * beule + n[i] * h * d);
      return [p[0], p[2], p[1]]; // das Netz ordnet x, Höhe, y
    },
    profil = [[0.86, 0], [1, 0.38], [0.94, 0.75], [0.78, 0.94], [0.56, 1.01], [0.32, 1.04], [0, 1.05]], // prettier-ignore
    eben = [0, 0.2, 0.55, 0.85, 0.97, 1, 1], // so weit zeigt die Richtung schon nach oben
    norm = (w, j) => {
      const e = eben[j],
        q = Math.sqrt(1 - e * e),
        v = [0, 1, 2].map((i) => (e1[i] * cos(w) + e2[i] * sin(w)) * q + n[i] * e);
      return [v[0], v[2], v[1]];
    };
  // Flecken der Kruste, die weich ineinander übergehen
  const ton = (w, j) => {
    const [px, py] = [profil[j][0] * cos(w), profil[j][0] * sin(w)],
      fleck = sin(px * 4.1 + nr * 1.7) * sin(py * 4.7 + nr * 2.9) + 0.5 * sin(px * 9.3 - py * 7.1 + nr);
    return farbe(A.roh, A.gar, gar * (0.92 + 0.16 * fleck) + (gar > 0.6 ? 0.25 * weich((fleck - 0.5) * 2) : 0) + (gar > 0.3 && j === 1 ? 0.12 : 0)); // prettier-ignore
  };
  for (let i = 0; i < N; i++) {
    const [a, b] = [von + (i / N) * bogen, von + ((i + 1) / N) * bogen];
    for (let j = 0; j < profil.length - 1; j++) {
      const [[r0, h0], [r1, h1]] = [profil[j], profil[j + 1]];
      rund(m, [P(a, r0, h0), P(b, r0, h0), P(b, r1, h1), P(a, r1, h1)], [norm(a, j), norm(b, j), norm(b, j + 1), norm(a, j + 1)], [ton(a, j), ton(b, j), ton(b, j + 1), ton(a, j + 1)], KALK); // prettier-ignore
    }
  }
  if (halb) {
    const [a, b] = [P(von, 1, 0), P(von + PI, 1, 0)],
      hoch = [n[0] * d, n[2] * d, n[1] * d];
    m.quad(a, b, b.map((v, i) => v + hoch[i]), a.map((v, i) => v + hoch[i]), farbe(A.roh, '#e0cfa2', 0.5), KALK); // prettier-ignore
  }
  if (oel) for (const s of [-1, 1]) strich(m, [c[0], c[1], c[2] + d * 1.05], r * 0.72, s, 1);
}
/** Einer der zwei Striche des Chi (Menachot 75a), zu einem Teil u gezogen */
function strich(m, [x, y, h], l, s, u) {
  if (u <= 0) return;
  const a = [x - l * 0.7, h + 0.004, y - s * l * 0.7],
    b = [x + l * 0.7, h + 0.004, y + s * l * 0.7];
  for (let i = 0; i < 6; i++) if (i / 6 < u) m.beam(misch(a, b, i / 6), misch(a, b, min(u, (i + 1) / 6)), 0.02, '#c08a2c', 6, KALK); // prettier-ignore
}
/** Ein Stapel: acht bis zehn Brote in zwei Türmen nebeneinander */
function stapel(m, art, x, y, zahl, gar, o = {}) {
  const A = ART[art];
  for (let i = 0; i < zahl; i++) brot(m, art, [x + (i % 2 ? 1 : -1) * A.r * 1.06, y + 0.03 * sin(i * 3), T + floor(i / 2) * A.dick * 1.02 + 0.01], { gar, nr: i + x * 7, ...o }); // prettier-ignore
}
/** Offenes Gefäß; inhalt = Farbe dessen, was darin ist, voll = wie hoch */
function gefaess(m, x, y, h, r, hoch, ton, { oben = r, inhalt = null, voll = 0.85, stoff = 0, n = 22 } = {}) {
  const winkel = (i) => (i / n) * 2 * PI,
    ring = (i, rr, z) => [x + rr * cos(winkel(i)), z, y + rr * sin(winkel(i))],
    weg = (i, s, auf) => [s * cos(winkel(i)), auf, s * sin(winkel(i))];
  for (let i = 0; i < n; i++) {
    const [aussen, innen, hoehe] = [[weg(i, 1, 0.1), weg(i + 1, 1, 0.1), weg(i + 1, 1, 0.1), weg(i, 1, 0.1)], [weg(i, -1, 0.3), weg(i + 1, -1, 0.3), weg(i + 1, -1, 0.3), weg(i, -1, 0.3)], h + hoch]; // prettier-ignore
    rund(m, [ring(i, r, h), ring(i + 1, r, h), ring(i + 1, oben, hoehe), ring(i, oben, hoehe)], aussen, ton, stoff);
    rund(m, [ring(i, oben - 0.03, hoehe), ring(i + 1, oben - 0.03, hoehe), ring(i + 1, r * 0.95, h + 0.03), ring(i, r * 0.95, h + 0.03)], innen, ton, stoff); // prettier-ignore
    m.quad(ring(i, oben, hoehe), ring(i + 1, oben, hoehe), ring(i + 1, oben - 0.03, hoehe), ring(i, oben - 0.03, hoehe), ton, stoff, [0, 1, 0]); // prettier-ignore
  }
  const ri = r + (oben - r) * voll - 0.02;
  scheibe(
    m,
    x,
    y,
    h + (inhalt ? hoch * voll : 0.03),
    inhalt ? ri : r * 0.95,
    inhalt ?? ton,
    inhalt === OEL ? 0 : stoff,
  );
}
function scheibe(m, x, y, h, r, ton, stoff = 0, n = 22) {
  for (let i = 0; i < n; i++) {
    const [a, b] = [(i / n) * 2 * PI, ((i + 1) / n) * 2 * PI];
    m.tri([x, h, y], [x + r * cos(a), h, y + r * sin(a)], [x + r * cos(b), h, y + r * sin(b)], ton, stoff, [0, 1, 0]);
  }
}
function trog(m, x, y) {
  m.box(x - 0.72, y - 0.46, T, 1.44, 0.92, 0.05, '#7d5a34', HOLZ);
  for (const s of [-0.46, 0.4]) m.box(x - 0.72, y + s, T, 1.44, 0.06, 0.25, '#8a653b', HOLZ);
  for (const s of [-0.72, 0.66]) m.box(x + s, y - 0.46, T, 0.06, 0.92, 0.25, '#8a653b', HOLZ);
}
const haufen = (m, x, y, k, h = T) => k > 0.02 && m.ellipsoid(x, y, h, 0.55 * k ** 0.4, 0.42 * k ** 0.4, 0.42 * k ** 0.4, MEHL, 20, 10, KALK); // prettier-ignore
/** Ein gedrehter Körper um eine schräge Achse: profil = [[Halbmesser, Höhe] …] vom Boden p an; achse = Richtung [x, h, y] */
function gedreht(m, p, achse, profil, ton, stoff = 0, n = 20) {
  const [ax, ah, ay] = achse,
    // zwei Richtungen quer zur Achse; sie liegt immer in der Ebene von x und Höhe
    e1 = [ah, -ax, 0],
    e2 = [0, 0, 1],
    P = (i, [r, h]) => [0, 1, 2].map((k) => p[k] + [ax, ah, ay][k] * h + (e1[k] * cos((i / n) * 2 * PI) + e2[k] * sin((i / n) * 2 * PI)) * r); // prettier-ignore
  for (let j = 0; j < profil.length - 1; j++) {
    const [[r0, h0], [r1, h1]] = [profil[j], profil[j + 1]],
      l = hypot(r1 - r0, h1 - h0) || 1,
      norm = (i) => {
        const w = (i / n) * 2 * PI;
        return [0, 1, 2].map((k) => ((e1[k] * cos(w) + e2[k] * sin(w)) * (h1 - h0) + achse[k] * (r0 - r1)) / l);
      };
    for (let i = 0; i < n; i++) rund(m, [P(i, profil[j]), P(i + 1, profil[j]), P(i + 1, profil[j + 1]), P(i, profil[j + 1])], [norm(i), norm(i + 1), norm(i + 1), norm(i)], ton, stoff); // prettier-ignore
  }
}
/** Der Krug, aus dem man gießt: p = Mitte [x, h, y], kipp = Neigung nach links; gibt den Mund und den Griff zurück */
function krug(m, [x, h, y], kipp, ton, stoff = 0) {
  const achse = [-sin(kipp), cos(kipp), 0],
    auf = (v) => [x + achse[0] * v, h + achse[1] * v, y];
  gedreht(m, auf(-0.16), achse, [[0, 0], [0.11, 0], [0.17, 0.1], [0.18, 0.2], [0.13, 0.33], [0.075, 0.4], [0.075, 0.48], [0.11, 0.53], [0.085, 0.53], [0.05, 0.42]], ton, stoff); // prettier-ignore
  // Henkel rechts, wo die Hand liegt
  const q = (a, v) => [x + achse[0] * v + achse[1] * a, h + achse[1] * v - achse[0] * a, y],
    bogen = [[0.08, 0.3], [0.2, 0.3], [0.26, 0.2], [0.24, 0.08], [0.17, 0.02]]; // prettier-ignore
  for (let i = 1; i < bogen.length; i++) m.beam(q(...bogen[i - 1]), q(...bogen[i]), 0.026, ton, 8, stoff);
  const g = q(0.13, 0);
  return [auf(0.37), [g[0], g[1], g[2] + 0.1]];
}
/** Das Maß in den Händen, geneigt um kipp nach seite: gibt den Rand zurück */
function neigemass(m, [x, h, y], kipp, seite, r, inhalt) {
  const achse = [seite * sin(kipp), cos(kipp), 0];
  gedreht(m, [x, h, y], achse, [[0, 0], [r, 0], [r, 0.34], [r - 0.03, 0.34], [r - 0.03, 0.05], [0, 0.05]], '#b98a4a', METALL, 24); // prettier-ignore
  if (inhalt) gedreht(m, [x + achse[0] * 0.3, h + achse[1] * 0.3, y], achse, [[r - 0.03, 0], [r * 0.5, 0.03], [0, 0.04]], MEHL, KALK, 24); // prettier-ignore
  return [x + achse[0] * 0.34 + seite * 0.1, h + achse[1] * 0.34, y];
}
/** Der Ofen: eine Wand mit Innenseite, oben offen; unten Glut */
function ofenwand(m, R, metall) {
  const [aussen, innen] = metall ? ['#9a7440', '#6d4c2a'] : ['#b5815a', '#7c5138'],
    N = 30,
    stoff = KALK,
    P = (i, r, h) => [OFEN.x + r * cos((i / N) * 2 * PI), h, r * sin((i / N) * 2 * PI)];
  for (let i = 0; i < N; i++) {
    const w = ((i + 0.5) / N) * 2 * PI,
      [c, s] = [cos(w), sin(w)];
    m.quad(P(i, R + 0.16, 0), P(i + 1, R + 0.16, 0), P(i + 1, R, OFEN.hoch), P(i, R, OFEN.hoch), aussen, stoff, [c, 0.1, s]); // prettier-ignore
    for (let k = 0; k < 4; k++) {
      const [h0, h1] = [0.3 + k * 0.4, 0.3 + (k + 1) * 0.4];
      m.quad(P(i, R - 0.14, h0), P(i + 1, R - 0.14, h0), P(i + 1, R - 0.14, h1), P(i, R - 0.14, h1), farbe('#c2532a', innen, 0.35 + k * 0.25), KALK, [-c, 0.15, -s]); // prettier-ignore
    }
    m.quad(P(i, R, OFEN.hoch), P(i + 1, R, OFEN.hoch), P(i + 1, R - 0.14, OFEN.hoch), P(i, R - 0.14, OFEN.hoch), farbe(aussen, '#3a2a20', 0.25), stoff, [0, 1, 0]); // prettier-ignore
  }
  scheibe(m, OFEN.x, 0, 0.32, R - 0.14, '#4a2c20', KALK, N);
  for (let i = 0; i < 46; i++) {
    const r = (R - 0.3) * Math.sqrt(i / 46),
      w = i * 2.4;
    m.ellipsoid(OFEN.x + r * cos(w), r * sin(w), 0.38, 0.13, 0.11, 0.08, ['#e0531c', '#f59a33', '#55382c'][i % 3], 7, 4, i % 3 < 2 ? LEUCHT : 0); // prettier-ignore
  }
}
/** Der Platz eines Brotes an der hinteren Wand des Ofens: [Punkt, Richtung ins Innere] */
function wandplatz(i, R) {
  const reihe = i % 2,
    w = -PI / 2 + ((floor(i / 2) - 1) * 0.66) / (R > 1.2 ? 1.5 : 1) + reihe * 0.2;
  return [
    [OFEN.x + (R - 0.15) * cos(w), (R - 0.15) * sin(w), 1.5 - reihe * 0.56],
    [-cos(w), -sin(w), 0.08],
  ];
}
/** Zwei Mauern, dazwischen das Feuer, darauf die Pfanne */
function herd(m, { rand, hoch, gold }) {
  for (const s of [-1, 1]) m.box(HERD.x + (s > 0 ? 0.55 : -1), -0.75, 0, 0.45, 1.5, HERD.hoch - 0.06, '#b9ad97', KALK);
  m.box(HERD.x - 0.55, -0.75, 0, 1.1, 0.3, HERD.hoch - 0.06, '#a89c86', KALK);
  m.box(HERD.x - 0.55, -0.45, 0.2, 1.1, 1.1, 0.06, '#3a2a22', KALK);
  for (let i = 0; i < 22; i++) m.ellipsoid(HERD.x + 0.9 * (abs(zufall(i)) - 0.5), 0.1 + 0.9 * (abs(zufall(i + 40)) - 0.5), 0.3, 0.1, 0.09, 0.07, ['#e0531c', '#f59a33', '#55382c'][i % 3], 7, 4, i % 3 < 2 ? LEUCHT : 0); // prettier-ignore
  const ton = gold ? '#a9793c' : '#7b6049';
  if (rand)
    gefaess(m, HERD.x, 0.1, HERD.hoch - 0.06, 0.84, hoch, ton, { oben: 0.9, inhalt: OEL, voll: 0.3, n: 30, stoff: KALK }); // prettier-ignore
  else m.cylinder(HERD.x, 0.1, HERD.hoch - 0.06, 0.88, 0.06, ton, 30, 0.88, KALK);
}
/** Lechem HaPanim als offene Kiste (Menachot 94b): zehn Handbreit, davon je zwei hochgestellt; fünf breit (11:4) */
function panim(m, x, y, h, { gar = 1, form = false, auf = 1 } = {}) {
  const q = 1 / 6, // eine Handbreit
    b = 2.5 * q,
    d = form ? 0.02 : 0.1 + 0.02 * gar,
    a = (auf * PI) / 2.15,
    L = 2 * q,
    w = form ? 0.05 : 0,
    // Umriss von links oben nach rechts oben, mit runden Ecken
    linie = [[-3 * q - w - L * cos(a), L * sin(a)], [-3 * q - w - 0.03, 0.06], [-3 * q - w + 0.05, 0.005], [0, 0], [3 * q + w - 0.05, 0.005], [3 * q + w + 0.03, 0.06], [3 * q + w + L * cos(a), L * sin(a)]], // prettier-ignore
    ton = form ? '#d9a93a' : farbe('#d8c698', '#bd8a47', gar),
    rand = form ? '#c4922c' : farbe('#cdb985', '#a56f34', gar),
    stoff = form ? GOLDM : KALK,
    tiefe = b + w,
    quer = (i) => {
      const [p, r] = [linie[max(0, i - 1)], linie[min(linie.length - 1, i + 1)]],
        l = hypot(r[0] - p[0], r[1] - p[1]);
      return [-(r[1] - p[1]) / l, (r[0] - p[0]) / l];
    },
    innen = linie.map(([u, v], i) => [u + quer(i)[0] * d, v + quer(i)[1] * d]),
    P = ([u, v], s) => [x + u, h + v, y + s * tiefe];
  for (let i = 0; i < linie.length - 1; i++) {
    const n = quer(i + 0.5 > i ? i : i);
    m.quad(P(innen[i], -1), P(innen[i + 1], -1), P(innen[i + 1], 1), P(innen[i], 1), ton, stoff, [
      n[0],
      n[1] || 0.2,
      0,
    ]);
    m.quad(P(linie[i], -1), P(linie[i + 1], -1), P(linie[i + 1], 1), P(linie[i], 1), rand, stoff, [-n[0], -n[1], 0]);
    for (const s of [-1, 1]) m.quad(P(linie[i], s), P(linie[i + 1], s), P(innen[i + 1], s), P(innen[i], s), rand, stoff, [0, 0, s]); // prettier-ignore
  }
  for (const i of [0, linie.length - 1]) m.quad(P(linie[i], -1), P(linie[i], 1), P(innen[i], 1), P(innen[i], -1), rand, stoff, [0, 1, 0]); // prettier-ignore
}
/** Der Platz eines der vierzig Brote: Spalte 0 … 9, Reihe 0 … 3 von hinten */
const VIERZIG = ['chametz', 'challa', 'rakik', 'rewucha'],
  reihenplatz = (i, r) => [-2.97 + i * 0.66, -0.78 + r * 0.53, T + 0.01];
const KORB = { x: 0, y: 0.15, r: 0.95 };
/** Der Platz eines Brotes im Korb, in drei Lagen */
function korbplatz(i) {
  const lage = floor(i / 7),
    k = i % 7,
    w = k * 1.047 + lage * 0.5,
    r = k === 6 ? 0 : 0.5;
  return [KORB.x + r * cos(w), KORB.y + r * sin(w), T + 0.1 + lage * 0.11];
}

// ---------- Was liegt und steht ----------
/** Roh oder gebacken im Hintergrund des Tisches: [Art, gar, x] je Schritt des Dankopfers */
function hinten(m, nr) {
  const rohe = ['chametz', 'challot', 'rekikin', 'rewucha'].map((id, i) => [VIERZIG[i], nummer(id)]);
  if (nr <= nummer('ofen')) rohe.forEach(([art, n], i) => nr > n && stapel(m, art, -2.9 + i * 1.5, -0.72, 10, 0));
  else if (nr <= nummer('bestreichen'))
    rohe.forEach(([art], i) => (art !== 'rewucha' || nr > nummer('braten')) && stapel(m, art, -2.9 + i * 1.5, -0.72, 10, art === 'rewucha' ? 1 : 0.85)); // prettier-ignore
}
/** Ein Brett rechts vorn, auf dem liegt, was man eben geformt hat */
function brett(m, art, zahl) {
  m.box(0.95, -0.35, T, 2.5, 1.25, 0.05, '#9a7448', HOLZ);
  for (let i = 0; i < zahl; i++) brot(m, art, [1.25 + (i % 4) * 0.62, -0.02 + floor(i / 4) * 0.36, T + 0.05 + floor(i / 8) * 0.01], { gar: 0, nr: i }); // prettier-ignore
}
const KRUG = [-1.25, T + 0.16, 0.25];
/** Alles, was bei diesem Handgriff ruhig daliegt. u = Fortschritt der Handlung, 0 davor und 1 danach */
function liegt(m, a, u) {
  const P = BACKPLATZ[a.ort],
    metall = a.ort === 'kohanim',
    [g] = griff(u, a.n ?? 1),
    tisch = metall ? '#d8cdb6' : '#9a7448';
  m.box(-TISCH.lang, -TISCH.tief, T - 0.14, 2 * TISCH.lang, 2 * TISCH.tief, 0.14, tisch, metall ? KALK : HOLZ);
  for (const sx of [-1, 1]) m.box(sx * (TISCH.lang - 0.5) - 0.3, -TISCH.tief + 0.2, 0, 0.6, 2 * TISCH.tief - 0.4, T - 0.14, metall ? '#c9bda4' : '#85613a', metall ? KALK : HOLZ); // prettier-ignore
  ofenwand(m, P.ofen, metall);
  herd(m, { rand: a.id !== 'machawat', hoch: a.id === 'marcheschet' ? 0.42 : 0.16, gold: metall });
  if (a.folge === 'toda') hinten(m, a.nr);
  const sack = (x, y) => {
    m.ellipsoid(x, y, T + 0.3, 0.46, 0.36, 0.34, '#cbb68a', 18, 10, STOFF);
    m.cylinder(x, y, T + 0.5, 0.3, 0.16, '#bfa877', 18, 0.34, STOFF);
    scheibe(m, x, y, T + 0.665, 0.32, MEHL, KALK);
  };
  const mass = (x, y, inhalt) => gefaess(m, x, y, T, 0.25, 0.4, '#b98a4a', { inhalt, voll: 0.9, stoff: METALL });
  switch (a.id) {
    case 'mehl':
    case 'chawitin': {
      sack(0, -0.35);
      const links = Math.ceil(g / 2) / 3,
        rechts = floor(g / 2) / 3;
      if (a.id === 'mehl') (haufen(m, -1.15, 0.3, links), haufen(m, 1.15, 0.3, rechts));
      else {
        for (const [s, k] of [
          [-1, links],
          [1, rechts],
        ]) {
          // prettier-ignore
          gefaess(m, s * 1.05, 0.3, T, 0.4, 0.3, '#d9a93a', { oben: 0.55, stoff: GOLDM });
          if (k) m.ellipsoid(s * 1.05, 0.3, T + 0.05, 0.42, 0.42, 0.06 + 0.24 * k, MEHL, 20, 8, KALK);
        }
      }
      break;
    }
    case 'sauerteig':
      sack(-1.1, 0.1);
      mass(0, 0.35, u > 0.3 ? MEHL : null);
      if (u < 0.05) m.ellipsoid(0.8, 0.4, T + 0.07, 0.17, 0.14, 0.09, '#d9c594', 14, 7, KALK);
      break;
    case 'nasir-korb':
    case 'auslegen':
    case 'teruma': {
      if (a.id === 'nasir-korb') {
        gefaess(m, KORB.x, KORB.y, T, 0.8, 0.42, '#b08a52', { oben: KORB.r, stoff: HOLZ, n: 30 });
        for (let i = 0; i < 3; i++)
          for (let k = 0; k < 30; k++) {
            const P = (q) => [KORB.x + (0.83 + i * 0.045) * cos((q / 30) * 2 * PI), T + 0.07 + i * 0.13 + 0.02 * (q % 2 ? 1 : -1), KORB.y + (0.83 + i * 0.045) * sin((q / 30) * 2 * PI)]; // prettier-ignore
            m.beam(P(k), P(k + 1), 0.025, '#94713d', 6, HOLZ);
          }
        scheibe(m, KORB.x, KORB.y, T + 0.44 - 0.34, 0.8, '#8a6a3c', HOLZ);
        for (let i = 0; i < 20; i++) {
          if (i < g * 2) brot(m, i % 2 ? 'rakik' : 'challa', korbplatz(i), { nr: i, oel: !!(i % 2) });
          else if (i % 2)
            brot(m, 'rakik', [2.3 + (i % 4 > 1 ? 0.62 : 0), 0, T + floor(i / 4) * 0.03 + 0.01], { nr: i, oel: true }); // prettier-ignore
          else brot(m, 'challa', [-2.3 - (i % 4 > 1 ? 0.6 : 0), 0, T + floor(i / 4) * 0.072 + 0.01], { nr: i });
        }
        break;
      }
      const voll = a.id === 'teruma' ? 10 : u > 0 ? g : 7;
      for (let r = 0; r < 4; r++)
        for (let i = 0; i < voll; i++) {
          if (a.id === 'teruma' && i === 4 && r < g) continue;
          brot(m, VIERZIG[r], reihenplatz(i, r), { nr: i + r * 10, oel: r === 2 });
        }
      if (a.id === 'auslegen' && !u) {
        // Das zerbrochene, vorn in der Mitte
        brot(m, 'challa', [1.9, 0.4, T + 0.01], { nr: 77, halb: 1 });
        brot(m, 'challa', [1.9, 0.3, T + 0.01], { nr: 77, halb: -1 });
      }
      if (a.id === 'teruma') {
        // Das Tablett hält man in der linken Hand
        gefaess(m, TABLETT[0], TABLETT[1], TABLETT[2], 0.5, 0.05, '#d3d8dc', { oben: 0.57, stoff: METALL, n: 30 });
        for (let r = 0; r < g; r++) brot(m, VIERZIG[r], terumaplatz(r), { nr: 4 + r * 10, oel: r === 2, k: 0.85 });
      }
      break;
    }
    case 'bestreichen':
      gefaess(m, 0.85, 0.35, T, 0.16, 0.16, '#b98a4a', { oben: 0.22, inhalt: OEL, stoff: METALL });
      for (let i = 0; i < 10 - g; i++) if (i || g >= 3) brot(m, 'rakik', [-1.5, 0.35, T + i * 0.03 + 0.01], { nr: i }); // prettier-ignore
      for (let i = 0; i < g; i++) brot(m, 'rakik', [1.75, 0.35, T + i * 0.03 + 0.01], { nr: i + 20, oel: true });
      break;
    case 'solet':
      gefaess(m, 0, 0.35, T, 0.42, 0.34, '#d9a93a', { oben: 0.6, stoff: GOLDM, inhalt: u > 0.12 ? OEL : null, voll: 0.25 }); // prettier-ignore
      gefaess(m, -1.3, 0.2, T, 0.25, 0.4, '#b98a4a', { inhalt: u < 0.3 ? MEHL : null, voll: 0.9, stoff: METALL });
      if (u > 0.5) m.ellipsoid(0, 0.35, T + 0.12, 0.46, 0.46, 0.14, farbe(MEHL, '#ddc68a', (u - 0.5) * 3), 22, 8, KALK);
      break;
    case 'petitim': {
      const stuecke = min(44, floor(u * 1.45 * 44));
      gefaess(m, 0.15, 0.35, T, 0.5, 0.3, '#d9a93a', { oben: 0.72, stoff: GOLDM, n: 28 });
      for (let i = 0; i < stuecke; i++) {
        const r = 0.5 * Math.sqrt((i % 22) / 22),
          w = i * 2.4;
        m.ellipsoid(0.15 + r * cos(w), 0.35 + r * sin(w), T + 0.12 + floor(i / 22) * 0.08, 0.085, 0.07, 0.045, farbe('#dfb877', '#c08a42', abs(zufall(i))), 8, 5, KALK); // prettier-ignore
      }
      if (u > 0.86) for (let i = 0; i < 9; i++) m.ellipsoid(0.42 + 0.1 * cos(i * 2.4), 0.5 + 0.1 * sin(i * 2.4), T + 0.3, 0.03, 0.028, 0.026, i % 2 ? '#e8d9a8' : '#d8c284', 6, 4); // prettier-ignore
      for (let i = 0; i < 10 - min(10, floor(u * 1.45 * 10)); i++) brot(m, 'challa', [-1.5 + (i % 2) * 0.55, 0.15, T + floor(i / 2) * 0.072 + 0.01], { nr: i }); // prettier-ignore
      gefaess(m, 1.5, 0.15, T, 0.14, 0.14, '#d9a93a', { oben: 0.2, inhalt: '#e0cf98', stoff: GOLDM });
      break;
    }
    case 'falten':
      for (let i = 0; i < 12; i++) {
        const weg = floor(i / 2) < g;
        if (!weg)
          brot(m, 'rewucha', [-0.28 + (i % 2) * 0.56, -0.25, T + floor(i / 2) * 0.077 + 0.01], { nr: i, gar: 0.75 });
        else for (const s of [-1, 1]) halbes(m, s * (1.15 + (i % 3) * 0.55), -0.3 + floor(i / 3) * 0.3, T + 0.01, i);
      }
      break;
    case 'panim-teig':
    case 'zwei-teig':
      trog(m, 0, VORN);
      sack(-1.9, -0.45);
      if (a.id === 'panim-teig') panim(m, 2.2, 0, T, { form: true });
      break;
    case 'panim-form':
      panim(m, 0, VORN, T + 0.01, { form: true });
      break;
    case 'zwei-hoerner':
      m.box(-0.95, VORN - 0.6, T, 1.9, 1.2, 0.05, '#9a7448', HOLZ);
      break;
    case 'panim-tisch':
      for (let i = 0; i < 12; i++) {
        const [x, y] = panimplatz(i);
        if (i >= 10) panim(m, x, y, T + 0.01, { form: true });
        if (i < 10 || i - 10 < g) panim(m, x, y, T + 0.02);
      }
      break;
    case 'zwei-tisch':
      m.box(-1.5, -0.35, T, 3, 1.4, 0.05, '#9a7448', HOLZ);
      for (let i = 0; i < g; i++) zweibrot(m, -0.72 + i * 1.44, VORN, T + 0.06, 0);
      break;
  }
  if (a.platz === 'ofen') {
    // Neben dem Ofen ein niedriger Tisch für das, was hinein- oder herauskommt
    const [x, y] = ablage(P.ofen);
    m.box(x - 0.55, y - 0.5, 1.5, 1.1, 1, 0.08, '#9a7448', HOLZ);
    for (const s of [-1, 1]) m.box(x + s * 0.42 - 0.06, y - 0.4, 0, 0.12, 0.8, 1.5, '#85613a', HOLZ);
    if (a.id === 'ofen' || a.id === 'tanur') {
      for (let i = 0; i < 6; i++) {
        if (i < g) {
          const [p, n] = wandplatz(i, P.ofen);
          brot(m, a.art, p, { n, gar: 0.15 + 0.4 * klemme((g - i) / 6), nr: i });
        } else brot(m, a.art, [x - 0.24 + (i % 2) * 0.48, y, 1.58 + floor((i - g) / 2) * 0.072], { gar: 0, nr: i });
      }
    }
    if (a.id === 'kruste')
      for (let i = 0; i < 6; i++) {
        const [p, n] = wandplatz(i, P.ofen);
        brot(m, 'challa', p, { n, gar: i === 2 ? 0.05 + 0.85 * ab(u, 0.15, 0.9) : 0.75 + 0.2 * u, nr: i });
      }
    if (a.id === 'panim-ofen')
      for (const i of [0, 1]) {
        const y = -0.62 + i * 0.98;
        panim(m, OFEN.x, y, 0.82, { form: true });
        for (const s of [-1, 1]) m.box(OFEN.x + s * 0.42 - 0.05, y - 0.4, 0.34, 0.1, 0.8, 0.48, '#6d4c2a', METALL);
        if (i < g) panim(m, OFEN.x, y, 0.84, { gar: 0.1 + 0.5 * klemme((u - 0.5 * (i + 1)) * 2) });
      }
    if (a.id === 'zwei-ofen' && g) zweibrot(m, OFEN.x, -0.35, 0.86, 0, { teig: u < 1 ? 1 : 0 });
    if (a.id === 'zwei-ofen') m.cylinder(OFEN.x, -0.35, 0.34, 0.8, 0.5, '#6d4c2a', 24, 0.8, METALL);
  }
  if (a.platz === 'herd' && a.id === 'marcheschet') {
    // Der Deckel liegt daneben auf dem Tisch (Menachot 5:8)
    m.cylinder(-2.7, 0, T, 0.84, 0.05, '#a9793c', 30, 0.8, KALK);
    m.ellipsoid(-2.7, 0, T + 0.05, 0.76, 0.76, 0.14, '#b18343', 30, 8, KALK);
    m.ellipsoid(-2.7, 0, T + 0.24, 0.1, 0.1, 0.07, '#a9793c', 14, 7, KALK);
  }
  if (a.guss) {
    trog(m, 0, VORN);
    if (a.n > 1) brett(m, a.art, floor(ab(u, 0.55, 1) * a.n));
    if (a.id === 'zwoelf') for (let i = 0; i < 12; i++) gefaess(m, -3 + (i % 6) * 0.34, -0.75 + floor(i / 6) * 0.36, T, 0.1, 0.14, '#d9a93a', { oben: 0.13, inhalt: OEL, stoff: GOLDM, n: 14 }); // prettier-ignore
  }
}
const TABLETT = [-0.25, 1.12, T + 0.45],
  terumaplatz = (r) => [
    TABLETT[0] - 0.2 + (r % 2) * 0.4,
    TABLETT[1] - 0.15 + floor(r / 2) * 0.28,
    TABLETT[2] + 0.05 + (r % 2) * 0.03 + floor(r / 2) * 0.05,
  ],
  ablage = (R) => [OFEN.x - R - 0.95, 1.35],
  panimplatz = (i) => [-2.85 + (i >> 1) * 1.14, i % 2 ? 0.5 : -0.5];
/** Eine halbe Challa, noch einmal gefaltet */
function halbes(m, x, y, h, nr) {
  brot(m, 'rewucha', [x, y, h], { nr, gar: 0.75, halb: 1, k: 0.85 });
  brot(m, 'rewucha', [x, y - 0.02, h + 0.06], { nr, gar: 0.75, halb: 1, k: 0.8 });
}

// ---------- Was sich bewegt, und die eigenen Hände ----------
/** @param k.auge [x, h, y], k.d Blickrichtung; u = Fortschritt, s = Sekunden, zeit = Uhr der Seite */
function regt(m, a, k, u, s, zeit) {
  const P = BACKPLATZ[a.ort],
    [g, c] = griff(u, a.n ?? 1),
    da = u < 1,
    /** Die Hände, locker vor einem */
    ruhe = (i) => [k.auge[0] + i * 0.42, k.auge[1] - 1.25, k.auge[2] - 0.75],
    haende = (l, r, griffig = [true, true]) => arme(m, k, l, r, false, { griff: griffig }),
    // Knetende Hände: die Ballen drücken von einem weg
    knetet = (x, y) => [-1, 1].map((i) => {
      const w = sin(zeit * 4.6 + (i > 0 ? 0 : 0.9));
      return [x + i * 0.2 + 0.03 * w, T + 0.3 - 0.07 * w, y + 0.06 - 0.13 * w];
    }); // prettier-ignore
  /** Ein Ding von p nach q tragen und mit leeren Händen zurück: Lage und Anteil */
  const trage = (p, q, hoch = 0.35) => {
    const hin = ab(c, 0.12, 0.62),
      zurueck = ab(c, 0.7, 1);
    return {
      ort: [...misch(p, q, hin).slice(0, 2), p[2] + (q[2] - p[2]) * hin + hoch * sin(hin * PI)],
      hand: misch([p[0], p[2], p[1]], [q[0], q[2], q[1]], hin * (1 - zurueck)).map((v, i) => (i === 1 ? v + hoch * sin(hin * PI) * (zurueck ? 0.4 : 1) : v)), // prettier-ignore
      haelt: c < 0.66,
    };
  };
  const streut = (von, bis, n = 26) => {
    for (let i = 0; i < n; i++) {
      const w = (zeit * 1.9 + i / n) % 1;
      m.ellipsoid(von[0] + (bis[0] - von[0]) * w + 0.05 * sin(i * 4), von[2] + (bis[2] - von[2]) * w + 0.05 * cos(i * 3), von[1] + (bis[1] - von[1]) * w * w, 0.02, 0.02, 0.022, MEHL, 5, 3, KALK); // prettier-ignore
    }
  };
  // Kneten und formen: gießen, kneten, Brot für Brot
  if (a.guss) {
    const einzeln = a.n === 1,
      bis = einzeln ? 0.95 : 0.56,
      w = klemme((u - 0.26) / (bis - 0.26)),
      roh = ART[a.art]?.roh ?? '#d8c698',
      rest = einzeln ? 1 : 1 - ab(u, 0.55, 1);
    if (rest > 0.03 && u < 1) {
      const sx = u > 0.26 && u < bis ? 0.05 * sin(zeit * 4.6) : 0;
      m.ellipsoid(sx, VORN, T + 0.1, (0.55 - 0.1 * w) * rest ** 0.4 + sx * 0.6, (0.36 - 0.03 * w) * rest ** 0.4, (0.13 + 0.09 * w) * rest ** 0.4, farbe(MEHL, roh, w), 22, 10, KALK); // prettier-ignore
    } else if (einzeln) m.ellipsoid(0, VORN, T + 0.1, 0.45, 0.33, 0.22, roh, 22, 10, KALK);
    const ton = { oel: '#b98a4a', wasser: '#a8683f', kochend: '#8a6a4a' }[a.guss],
      stoff = a.guss === 'wasser' ? KALK : METALL;
    if (u < 0.26) {
      const hebt = ab(u, 0.01, 0.08) * (1 - ab(u, 0.21, 0.26)),
        p = misch(KRUG, [0.55, T + 0.7, VORN], hebt),
        kipp = 1.5 * ab(u, 0.08, 0.11) * (1 - ab(u, 0.19, 0.22)),
        [mund, griffort] = krug(m, p, kipp, ton, stoff);
      if (kipp > 1.2) guss(m, [mund[0], mund[2], mund[1]], [0.05 + 0.12 * sin(zeit * 2), VORN, T + 0.2], a.guss === 'oel' ? OEL : '#bcd6df', 0.035, 9); // prettier-ignore
      if (s > 0) haende([-0.5, T + 0.28, VORN], griffort, [false, true]);
    } else krug(m, KRUG, 0, ton, stoff);
    if (u >= 0.26 && u < bis) haende(...knetet(0, VORN), [false, false]);
    if (!einzeln && u >= 0.55 && da) {
      // Abnehmen, rund drücken, auf das Brett legen
      const [nr, q] = griff(ab(u, 0.55, 1) * 0.999, a.n),
        ziel = [1.25 + (nr % 4) * 0.62, T + 0.16, -0.02 + floor(nr / 4) * 0.36],
        p = misch([0.1, T + 0.35, VORN], ziel, ab(q, 0.25, 0.75));
      brot(m, a.art, [p[0], p[2], p[1] - 0.06], { gar: 0, nr, k: 0.7 + 0.3 * ab(q, 0, 0.5) });
      haende([p[0] - 0.24, p[1] + 0.02, p[2] + 0.1], [p[0] + 0.24, p[1] + 0.02, p[2] + 0.1], [false, false]);
    }
    return;
  }
  switch (a.id) {
    case 'mehl':
    case 'chawitin': {
      const seite = g % 2 ? 1 : -1,
        schoepft = ab(c, 0, 0.3) * (1 - ab(c, 0.34, 0.6)),
        kipp = ab(c, 0.6, 0.68) * (1 - ab(c, 0.88, 0.98)),
        ueber = [seite * (a.id === 'mehl' ? 0.72 : 0.62), T + 0.8, 0.3],
        p = da && s > 0 ? misch(misch([0.1, T + 0.95, 0.35], ueber, ab(c, 0.34, 0.6)), [0, T + 0.6, -0.3], schoepft) : [0.85, T + 0.02, 0.75]; // prettier-ignore
      if (!da || s <= 0) return gefaess(m, 0.5, 0.85, T, 0.2, 0.32, '#b98a4a', { stoff: METALL });
      const oben = neigemass(m, p, kipp * 1.7, seite, 0.2, c > 0.3 && c < 0.88);
      if (kipp > 0.7) streut(oben, [seite * (a.id === 'mehl' ? 1.1 : 1.02), T + 0.2, 0.3], 34);
      return haende([p[0] - 0.22, p[1] + 0.08, p[2] + 0.08], [p[0] + 0.22, p[1] + 0.08, p[2] + 0.08]);
    }
    case 'sauerteig': {
      if (!da || s <= 0) return;
      const ziel = [0, T + 0.5, 0.35],
        nimmt = ab(u, 0, 0.1),
        p = u < 0.3 ? misch(misch(ruhe(1), [0.8, T + 0.14, 0.42], nimmt), ziel, ab(u, 0.12, 0.26)) : null;
      if (p) {
        if (u > 0.05) m.ellipsoid(p[0], p[2], p[1] - 0.06 - 0.3 * ab(u, 0.26, 0.3), 0.15, 0.13, 0.09, '#d9c594', 14, 7, KALK); // prettier-ignore
        return haende([-0.34, T + 0.3, 0.45], p);
      }
      const [, q] = griff((u - 0.3) / 0.7, 3),
        holt = ab(q, 0, 0.3) * (1 - ab(q, 0.34, 0.6)),
        h = misch([0.1, T + 0.72, 0.4], [-1.05, T + 0.75, 0.15], holt);
      m.ellipsoid(h[0], h[2], h[1] - 0.05, 0.14, 0.12, 0.06, MEHL, 14, 6, KALK);
      if (q > 0.62 && q < 0.95) streut([h[0], h[1] - 0.05, h[2]], [0, T + 0.4, 0.35], 20);
      return haende([h[0] - 0.12, h[1] - 0.04, h[2] + 0.06], [h[0] + 0.12, h[1] - 0.04, h[2] + 0.06]);
    }
    case 'ofen':
    case 'tanur':
    case 'panim-ofen':
    case 'zwei-ofen': {
      if (!da || s <= 0) {
        if (s <= 0 && a.id === 'panim-ofen') panim(m, ...ablage(P.ofen), 1.59, { gar: 0 });
        if (s <= 0 && a.id === 'zwei-ofen') zweibrot(m, ...ablage(P.ofen), 1.59, 0, { teig: 1 });
        return;
      }
      const [x, y] = ablage(P.ofen),
        rund = a.id === 'ofen' || a.id === 'tanur',
        [ziel, n] = rund ? wandplatz(g, P.ofen) : [[OFEN.x, a.id === 'zwei-ofen' ? -0.35 : -0.62 + g * 0.98, 0.86]],
        start = [x, y, rund ? 1.8 : 1.6],
        t = trage(start, ziel, 0.75);
      if (t.haelt) {
        const dreht = ab(c, 0.3, 0.62);
        if (rund)
          brot(m, a.art, t.ort, { n: misch([0, 0, 1], n, dreht).map((v, _, q) => v / (hypot(...q) || 1)), gar: 0, nr: g }); // prettier-ignore
        else if (a.id === 'zwei-ofen') zweibrot(m, ...t.ort, 0, { teig: 1 });
        else panim(m, ...t.ort, { gar: 0 });
      }
      const b = rund ? 0.2 : 0.5;
      return haende([t.hand[0] - b, t.hand[1] + 0.06, t.hand[2] + 0.1], [t.hand[0] + b, t.hand[1] + 0.06, t.hand[2] + 0.1], [!rund, !rund]); // prettier-ignore
    }
    case 'braten':
    case 'machawat':
    case 'marcheschet':
    case 'roesten': {
      const n = 5,
        tief = { marcheschet: 0.1, machawat: 0.02 }[a.id] ?? 0.05,
        platz = (i) => [HERD.x + 0.47 * cos(i * 1.257 + 0.94), 0.1 + 0.47 * sin(i * 1.257 + 0.94)],
        weiche = a.id === 'marcheschet' ? 0.025 * sin(zeit * 7) : 0;
      for (let i = 0; i < n; i++) {
        const [x, y] = platz(i),
          wende = (i + 0.5) / n, // dann wird dieses gewendet
          q = s > 0 && da ? klemme((u - wende + 0.08) / 0.16) : u >= 1 ? 1 : 0,
          w = q * PI,
          hoch = 0.34 * sin(w),
          vorher = a.id === 'machawat' || a.id === 'marcheschet' ? 0.1 : 0.45,
          ziel = a.id === 'roesten' ? 0.8 : 1;
        brot(m, a.art, [x, y, HERD.hoch + tief + hoch + (w > PI / 2 ? ART[a.art].dick : 0) * 0 + weiche * sin(i * 2)], { n: [0, sin(w) * 0.9, abs(cos(w)) + 0.05].map((v, _, t) => v / hypot(...t)), gar: q > 0.5 ? ziel * 0.95 : vorher + 0.25 * u, nr: i }); // prettier-ignore
      }
      // Blasen im heißen Öl
      if (a.id !== 'machawat') for (let i = 0; i < 26; i++) {
        const q = (zeit * 1.6 + abs(zufall(i))) % 1,
          w = i * 2.4;
        m.ellipsoid(HERD.x + 0.8 * Math.sqrt(i / 26) * cos(w), 0.1 + 0.8 * Math.sqrt(i / 26) * sin(w), HERD.hoch - 0.01 + tief * 0.3, 0.03 * q, 0.03 * q, 0.02 * q, '#ecd27a', 6, 4); // prettier-ignore
      } // prettier-ignore
      // Ein langer Löffel in der rechten Hand
      const i = min(n - 1, floor(u * n)),
        [x, y] = platz(i),
        q = (u * n) % 1,
        drunter = s > 0 && da ? ab(q, 0.05, 0.4) * (1 - ab(q, 0.75, 1)) : 0,
        spitze = misch([HERD.x + 0.75, HERD.hoch + 0.55, 0.9], [x + 0.1, HERD.hoch + tief + 0.05 + 0.34 * sin(klemme((u - (i + 0.5) / n + 0.08) / 0.16) * PI), y + 0.16], drunter), // prettier-ignore
        hand = [spitze[0] * 0.55 + (HERD.x + 0.45) * 0.45, HERD.hoch + 0.95, 1.05];
      if (s <= 0 || !da) {
        m.beam(
          [HERD.x + 1.1, HERD.hoch + 0.02, 0.6],
          [HERD.x + 1.05, HERD.hoch + 0.02, -0.5],
          0.03,
          '#8a653b',
          8,
          HOLZ,
        );
        return;
      }
      m.beam(hand, spitze, 0.028, '#8a653b', 8, HOLZ);
      m.ellipsoid(spitze[0], spitze[2], spitze[1], 0.17, 0.12, 0.025, '#8a653b', 14, 6, HOLZ);
      return haende(null, hand, [false, true]);
    }
    case 'bestreichen': {
      if (!da) return;
      const ort = [0, 0.35, T + 0.01],
        r = ART.rakik.r * 1.25;
      brot(m, 'rakik', ort, { nr: g, k: 1.25 });
      const h = T + 0.045,
        [e1, e2] = [ab(c, 0.28, 0.46), ab(c, 0.66, 0.84)];
      strich(m, [0, 0.35, h], r * 0.72, 1, e1);
      strich(m, [0, 0.35, h], r * 0.72, -1, e2);
      if (s <= 0) return;
      const l = r * 0.5,
        oel = [0.85, T + 0.22, 0.35],
        p1 = (q) => [-l + 2 * l * q, h + 0.03, 0.35 - l + 2 * l * q],
        p2 = (q) => [-l + 2 * l * q, h + 0.03, 0.35 + l - 2 * l * q],
        folge = [[0, oel], [0.14, oel], [0.28, p1(0)], [0.46, p1(1)], [0.54, oel], [0.58, oel], [0.66, p2(0)], [0.84, p2(1)], [1, oel]], // prettier-ignore
        i = max(
          1,
          folge.findIndex(([t]) => t >= c),
        ),
        p = misch(folge[i - 1][1], folge[i][1], weich((c - folge[i - 1][0]) / (folge[i][0] - folge[i - 1][0])));
      p[1] += 0.14 * ((c > 0.14 && c < 0.28) || (c > 0.46 && c < 0.66) || c > 0.84 ? 1 : 0) * abs(sin(c * 40)) * 0.3;
      const hand = [p[0] + 0.1, p[1] + 0.17, p[2] + 0.24];
      haende([-0.42, T + 0.08, 0.45], hand, [false, true]);
      m.beam(hand, p, 0.03, '#c99a75', 8);
      return;
    }
    case 'auslegen':
    case 'nasir-korb':
    case 'teruma':
    case 'panim-tisch':
    case 'zwei-tisch': {
      if (a.id === 'panim-tisch' && s <= 0) for (const i of [0, 1]) panim(m, panimplatz(10 + i)[0], 1.5 + i, 2.6 + i * 30, {}); // prettier-ignore
      if (!da || s <= 0) return;
      let p, q;
      const vorn = [0, 1.15, T + 0.3];
      if (a.id === 'auslegen') ((p = vorn), (q = [...reihenplatz(g, 1).slice(0, 2), T + 0.06]));
      if (a.id === 'nasir-korb') ((p = [-2.1, 0.1, T + 0.5]), (q = korbplatz(g * 2)));
      if (a.id === 'teruma') ((p = reihenplatz(4, g)), (q = terumaplatz(g)));
      if (a.id === 'panim-tisch') ((p = [0, 1.2, T + 0.5]), (q = [...panimplatz(10 + g), T + 0.05]));
      if (a.id === 'zwei-tisch') ((p = [0, 1.2, T + 0.4]), (q = [-0.72 + g * 1.44, VORN, T + 0.06]));
      const t = trage(p, q);
      if (t.haelt) {
        if (a.id === 'auslegen') VIERZIG.forEach((art, r) => brot(m, art, [t.ort[0] + (r - 1.5) * 0.05, t.ort[1], t.ort[2] + r * 0.1], { nr: g + r * 10, oel: r === 2 })); // prettier-ignore
        if (a.id === 'nasir-korb') brot(m, 'challa', t.ort, { nr: g });
        if (a.id === 'teruma') brot(m, VIERZIG[g], t.ort, { nr: 4 + g * 10, oel: g === 2 });
        if (a.id === 'panim-tisch') panim(m, ...t.ort);
        if (a.id === 'zwei-tisch') zweibrot(m, ...t.ort, 0);
      }
      if (a.id === 'teruma') return haende([TABLETT[0] - 0.5, TABLETT[2], TABLETT[1] + 0.1], [t.hand[0] + 0.22, t.hand[1] + 0.05, t.hand[2] + 0.06]); // prettier-ignore
      const b = { 'panim-tisch': 0.55, 'zwei-tisch': 0.56, auslegen: 0.3 }[a.id] ?? 0.24;
      return haende([t.hand[0] - b, t.hand[1] + 0.05, t.hand[2] + 0.08], [t.hand[0] + b, t.hand[1] + 0.05, t.hand[2] + 0.08]); // prettier-ignore
    }
    case 'solet': {
      const ruht = [1.25, T + 0.16, 0.2];
      if (!da || s <= 0) return void krug(m, ruht, 0, '#b98a4a', METALL);
      // Öl, Mehl, Öl, dann mit der Hand mischen
      const gisst = (von, bis) => {
        const q = klemme((u - von) / (bis - von)),
          hebt = ab(q, 0, 0.3) * (1 - ab(q, 0.8, 1)),
          p = misch(ruht, [0.5, T + 0.75, 0.35], hebt),
          kipp = 1.5 * ab(q, 0.3, 0.42) * (1 - ab(q, 0.68, 0.8)),
          [mund, griffort] = krug(m, p, kipp, '#b98a4a', METALL);
        if (kipp > 1.2) guss(m, [mund[0], mund[2], mund[1]], [0.05, 0.35, T + 0.1], OEL, 0.03, 9);
        haende([-0.55, T + 0.25, 0.45], griffort);
      };
      if (u < 0.25) return gisst(0, 0.25);
      if (u > 0.5 && u < 0.72) return gisst(0.5, 0.72);
      krug(m, ruht, 0, '#b98a4a', METALL);
      if (u <= 0.5) {
        const q = (u - 0.25) / 0.25,
          p = misch([-1.3, T + 0.2, 0.2], [-0.45, T + 0.85, 0.35], ab(q, 0, 0.3) * (1 - ab(q, 0.85, 1))),
          kipp = 1.7 * ab(q, 0.32, 0.45) * (1 - ab(q, 0.75, 0.85));
        if (q > 0.1) {
          const oben = neigemass(m, p, kipp, 1, 0.24, q < 0.8);
          if (kipp > 1.3) streut(oben, [0, T + 0.15, 0.35], 40);
        }
        if (q > 0.45) m.ellipsoid(0, 0.35, T + 0.1, 0.44, 0.44, 0.16 * ab(q, 0.45, 0.8), MEHL, 20, 8, KALK);
        return haende([p[0] - 0.26, p[1] + 0.1, p[2] + 0.06], [p[0] + 0.26, p[1] + 0.1, p[2] + 0.06]);
      }
      const w = zeit * 4;
      return haende([-0.58, T + 0.3, 0.45], [0.24 * cos(w), T + 0.34, 0.35 + 0.2 * sin(w)], [true, false]);
    }
    case 'petitim': {
      if (!da || s <= 0) return void krug(m, [2.2, T + 0.16, 0.2], 0, '#b98a4a', METALL);
      if (u < 0.69) {
        krug(m, [2.2, T + 0.16, 0.2], 0, '#b98a4a', METALL);
        const [nr, q] = griff(u / 0.69, 4),
          holt = ab(q, 0, 0.18),
          p = misch([-1.3, T + 0.5, 0.3], [-0.05, T + 0.72, 0.5], holt),
          offen = 0.14 + 0.1 * ab(q, 0.5, 0.6);
        for (const i of [-1, 1]) if (q < 0.9) brot(m, 'challa', [p[0] + i * offen * ab(q, 0.2, 0.4), p[2], p[1]], { nr, halb: i, k: 1 - 0.35 * ab(q, 0.5, 0.8) }); // prettier-ignore
        if (q > 0.5) for (let i = 0; i < 9; i++) {
          const f = (q * 3 + i / 9) % 1;
          m.ellipsoid(p[0] + 0.25 * sin(i * 3), p[2] - 0.1 + 0.1 * cos(i * 5), p[1] - 0.5 * f * f, 0.07, 0.06, 0.04, '#d6ab69', 7, 4, KALK);
        } // prettier-ignore
        return haende([p[0] - 0.2 - offen * 0.6, p[1] + 0.02, p[2] + 0.08], [p[0] + 0.2 + offen * 0.6, p[1] + 0.02, p[2] + 0.08]); // prettier-ignore
      }
      if (u < 0.86) {
        const q = (u - 0.69) / 0.17,
          p = misch([2.2, T + 0.16, 0.2], [0.68, T + 0.75, 0.4], ab(q, 0, 0.3) * (1 - ab(q, 0.85, 1))),
          kipp = 1.5 * ab(q, 0.3, 0.42) * (1 - ab(q, 0.72, 0.82)),
          [mund, griffort] = krug(m, p, kipp, '#b98a4a', METALL);
        if (kipp > 1.2) guss(m, [mund[0], mund[2], mund[1]], [0.15, 0.35, T + 0.2], OEL, 0.03, 9);
        return haende([-0.45, T + 0.25, 0.5], griffort);
      }
      krug(m, [2.2, T + 0.16, 0.2], 0, '#b98a4a', METALL);
      const p = misch([1.5, T + 0.35, 0.25], [0.45, T + 0.5, 0.5], ab(u, 0.88, 0.97));
      return haende([-0.45, T + 0.25, 0.5], p);
    }
    case 'falten': {
      if (!da || s <= 0) return;
      const p = misch([0, T + 0.55, 0.05], [0, T + 0.45, 0.55], ab(c, 0, 0.2)),
        weit = ab(c, 0.25, 0.4) * 0.2 + ab(c, 0.6, 0.85) * 0.75,
        faltet = ab(c, 0.42, 0.58);
      if (c < 0.9)
        for (const i of [-1, 1]) {
          brot(m, 'rewucha', [p[0] + i * weit, p[2], p[1]], { nr: g, halb: i, gar: 0.75 });
          if (faltet > 0.5)
            brot(m, 'rewucha', [p[0] + i * weit, p[2], p[1] + 0.07], { nr: g, halb: i, gar: 0.75, k: 0.85 });
        }
      return haende([p[0] - 0.2 - weit, p[1] + 0.03, p[2] + 0.1], [p[0] + 0.2 + weit, p[1] + 0.03, p[2] + 0.1]);
    }
    case 'panim-form': {
      // Der Teig liegt flach daneben; man hebt ihn hinüber, die Enden steigen, dann drückt man ihn an
      const auf = ab(u, 0.08, 0.42),
        x = -2 * (1 - ab(u, 0.08, 0.42)),
        hoch = 0.55 * ab(u, 0.02, 0.2) * (1 - ab(u, 0.44, 0.6));
      panim(m, s <= 0 ? -2 : x, VORN, T + 0.02 + hoch, { gar: 0, auf: 0.03 + 0.97 * auf });
      if (!da || s <= 0) return;
      const druck = u > 0.62 ? 0.16 * abs(sin(zeit * 2.4)) : 0,
        am = (i) => [x + i * (u > 0.62 ? 0.34 : 0.62 + 0.2 * (1 - auf)), T + 0.14 + hoch + druck, VORN + 0.16 + (u > 0.62 ? 0.2 * sin(zeit * 1.2) : 0)]; // prettier-ignore
      return haende(am(-1), am(1), [false, false]);
    }
    case 'zwei-hoerner': {
      const w = s <= 0 ? 0 : ab(u, 0.05, 0.45);
      if (u < 0.5)
        m.ellipsoid(0, VORN, T + 0.14, 0.42 + 0.16 * w, 0.32 + 0.02 * w, 0.2 - 0.1 * w, '#d8c698', 24, 10, KALK); // prettier-ignore
      else zweibrot(m, 0, VORN, T + 0.06, 0, { teig: 1 });
      if (!da || s <= 0) return;
      const hinter = ab(u, 0.72, 0.78),
        zieht = u > 0.5 ? 0.08 * abs(sin(zeit * 2.6)) : 0,
        druck = u < 0.5 ? 0.06 * abs(sin(zeit * 4)) : 0,
        am = (i) => [
          i * (u < 0.5 ? 0.25 : 0.56),
          T + 0.22 + zieht + druck,
          VORN + (u < 0.5 ? 0.1 : 0.34 - 0.6 * hinter),
        ];
      return haende(am(-1), am(1), [u > 0.5, u > 0.5]);
    }
  }
}

/** @param o.maler WebGLRenderer; o.welt Szene der Stadt; o.ursprung [x, Höhe, y] der Mitte des Altars; o.ruhig ohne Bewegung */
export async function baueBrote({ maler, welt, ursprung, ruhig = false }) {
  const gruppe = new THREE.Group(),
    drinnen = new THREE.Group(),
    d = erzeugeDienst(SCHRITTE),
    steht = new Netz(drinnen),
    laeuft = new Netz(drinnen),
    figuren = new Figuren(drinnen),
    feuer = new Feuer(gruppe),
    umwelt = spiegel(maler),
    fleck = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2).rotateX(-PI / 2),
      new THREE.MeshBasicMaterial({ map: schattenfleck(), transparent: true, depthWrite: false }),
    ),
    flecke = Array.from({ length: 5 }, () => drinnen.add(fleck.clone()) && drinnen.children.at(-1));
  gruppe.add(drinnen);
  for (const l of feuer.lichter) gruppe.remove(l);
  let zuletzt = '',
    leute = [];
  const netz = (male) => {
    const m = new Mesh3D();
    male(m);
    return m.finish().vertices.slice(0, m.count * 10);
  };
  let gezeigt = 0;
  const bau = {
    art: 'brote',
    gruppe,
    dienst: d,
    get an() {
      return gruppe.visible;
    },
    set an(ja) {
      gruppe.visible = !!ja;
      welt.environment = ja ? umwelt.texture : null;
      welt.environmentIntensity = 0.55;
    },
    gezaehlt: () => ({ figuren: leute.length }),
    /** Seit dem letzten Bild kam eine Figur an: Dann muss man neu zeichnen, auch wenn sonst alles ruht */
    nachgeladen: () => gezeigt !== Object.keys(figuren.modelle).length,
    gezeigt: () => gezeigt,
    tu() {
      d.tu();
      if (ruhig && d.z.phase === 'tut') Object.assign(d.z, { phase: 'getan', s: d.schritt.dauer + 2 });
    },
    zeichne({ zeit, geher, gang, kamera, hoehe, nacht }) {
      uhr.value = zeit;
      const a = d.schritt,
        { z } = d,
        { mitte } = BACKPLATZ[a.ort],
        [ox, oh, oy] = ursprung.map((v, i) => v + [mitte[0], mitte[2], mitte[1]][i]),
        u = z.phase === 'da' ? 0 : z.phase === 'getan' ? 1 : klemme(z.s / a.dauer);
      drinnen.position.set(ox, oh, oy);
      // Was sich stetig ändert, in feinen Stufen; sonst nur von Handgriff zu Handgriff
      const fein = ['kruste', 'petitim', 'solet', 'panim-ofen'].includes(a.id) || a.guss ? floor(u * 40) : griff(u, a.n ?? 20)[0], // prettier-ignore
        marke = [z.nr, z.phase, fein].join();
      if (marke !== zuletzt) {
        zuletzt = marke;
        steht.setze(netz((m) => liegt(m, a, u)));
      }
      const k = { auge: [geher.x - ox, geher.fest - oh + AUGE, geher.y - oy], d: PI - geher.w };
      laeuft.setze(netz((m) => regt(m, a, k, u, gang ? 0 : z.phase === 'da' ? 0 : z.s, zeit)));

      const auge = kamera.position,
        pixel = (kamera.projectionMatrix.elements[5] * hoehe) / 2;
      leute = LEUTE[a.ort].map(([modell, x, y, dreh, clip, prop], i) => ({ modell, id: 8600 + i, x, y, z: 0, k: 1.1, clip, dreh, props: [prop ?? []].flat(), weich: 0.35 })); // prettier-ignore
      gezeigt = Object.keys(figuren.modelle).length;
      figuren.setze(leute, zeit, {
        sichtbar: () => true,
        groesse: (x, h, y, hoch) => (hoch * pixel) / max(0.1, hypot(x + ox - auge.x, h + oh - auge.y, y + oy - auge.z)),
        wirft: () => false,
      }, { nah: 190, ab: 60, genau: 5 }); // prettier-ignore
      flecke.forEach((f, i) => {
        f.visible = !!leute[i];
        if (leute[i]) (f.position.set(leute[i].x, 0.04, leute[i].y), f.scale.setScalar(0.8));
      });
      drinnen.traverse((o) => o.isMesh && (o.castShadow = false));
      const R = BACKPLATZ[a.ort].ofen,
        F = (x, y, h, breite, hoch) => ({ x: ox + x, y: oy + y, z: oh + h, breite, hoehe: hoch });
      feuer.setze(
        [F(OFEN.x - 0.2, 0.1, 0.4, 0.5 * R, 0.6), F(OFEN.x + 0.3, -0.15, 0.4, 0.45 * R, 0.5), F(HERD.x - 0.2, 0.15, 0.3, 0.45, 0.7), F(HERD.x + 0.25, 0.35, 0.3, 0.4, 0.6)], // prettier-ignore
        a.guss === 'kochend' && u > 0.1 && u < 0.5 ? [F(0, VORN, T + 0.3, 0.5, 2.4)] : [],
        nacht ? 1 : 0,
        [auge.x, auge.z, auge.y],
        zeit,
      );
    },
    entferne() {
      bau.an = false;
      welt.remove(gruppe);
      gruppe.traverse((o) => o.isMesh && o.geometry.dispose());
      fleck.material.map.dispose();
      fleck.material.dispose();
      umwelt.dispose();
    },
  };
  figuren.sofort = ruhig;
  await Promise.all([figuren.lade(), geladen()]);
  welt.add(gruppe);
  return bau;
}
