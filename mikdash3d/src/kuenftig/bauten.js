// Die Bauten der Hebe: Mauer und Tore des Berges, das Haus, der Schiloach mit seinem Stufenweg, der Übergang für die rote Kuh
// mit der Stätte auf dem Ölberg, die Hallen der Torwächter, Straßen, Brücken und die Felder der Leviim. Maße: hebe.js.
import * as THREE from 'three';
import { Form, farbe } from './formen.js';
import { HAUS, HEILIG } from './masse.js';
import { FELD } from './plan.js';
import {
  BAD,
  BAHNHOF,
  BERGTORE,
  BRUECKEN,
  FREI,
  HALLE,
  HAUPTWEG,
  HOLZSTOSS,
  MAUER,
  NEBENWEGE,
  STAETTE,
  UEBERGANG,
  UMLAND,
  VERSATZ,
  boden,
  bogenreihen,
  deck,
  wegboden,
} from './hebe.js';
import { Mesh3D } from '../scene/mesh3d.js';
import { baueHaus } from '../mikdash/bau.js';
import { baueChuldatreppe, baueSchiloach, baueStrasse } from '../mikdash/schiloach.js';
import { TORSTAND } from '../mikdash/tore.js';
import { bergboden } from '../mikdash/masse.js';
import { GOLDM, LEUCHT, SILBER, WASSER, BRONZE } from '../mikdash/stoffe.js';

const { sin, cos, min, max, abs, PI, sqrt, floor, ceil } = Math,
  H = HEILIG / 2;

// ---------- Aus dem Mikdash übernommen ----------
/** Lässt weg, was weiter östlich liegt: Der Ölberg des Mikdash gehört nicht mit hierher. */
function nurBis(v, bis) {
  if (bis === Infinity) return v;
  const aus = [];
  for (let i = 0; i < v.length; i += 30) if (v[i] < bis) for (let k = 0; k < 30; k++) aus.push(v[i + k]);
  return aus;
}
/** Ein Mesh3D an seinen Ort in der Hebe: Dreiecke mit Farbe; »fuge« sagt, wo Mauerwerk zu zeichnen ist */
function uebernimm(m, { x, y, h }, bis = Infinity) {
  const v = nurBis(m.finish().vertices, bis),
    n = v.length / 10,
    [P, N, C, U] = [3, 3, 3, 1].map((k) => new Float32Array(n * k)),
    c = new THREE.Color();
  for (let i = 0; i < n; i += 3) {
    const o = i * 10,
      a = [0, 1, 2].map((k) => v[o + 10 + k] - v[o + k]),
      b = [0, 1, 2].map((k) => v[o + 20 + k] - v[o + k]),
      kehrt = (a[1] * b[2] - a[2] * b[1]) * v[o + 3] + (a[2] * b[0] - a[0] * b[2]) * v[o + 4] + (a[0] * b[1] - a[1] * b[0]) * v[o + 5] < 0; // prettier-ignore
    for (let j = 0; j < 3; j++) {
      const e = o + (kehrt ? (3 - j) % 3 : j) * 10,
        z = i + j,
        stoff = Math.round(v[e + 9]);
      P.set([v[e] + x, v[e + 1] + h, v[e + 2] + y], z * 3);
      N.set([v[e + 3], v[e + 4], v[e + 5]], z * 3);
      c.setRGB(min(1, v[e + 6]), min(1, v[e + 7]), min(1, v[e + 8]), THREE.SRGBColorSpace);
      if (stoff === GOLDM) c.multiplyScalar(1.25);
      C.set([c.r, c.g, c.b], z * 3);
      U[z] = [0, WASSER, LEUCHT, GOLDM, BRONZE, SILBER].includes(stoff) ? 0 : 1;
    }
  }
  const g = new THREE.BufferGeometry();
  for (const [name, feld, k] of [['position', P, 3], ['normal', N, 3], ['color', C, 3], ['fuge', U, 1]]) g.setAttribute(name, new THREE.BufferAttribute(feld, k)); // prettier-ignore
  return g;
}
/** Das Haus, wie es im Mikdash dieser Ansicht nach Middot steht. Ein Bau nach Jecheskel 40–43 ist ein eigenes Paket. */
export const haus = () => uebernimm(baueHaus({ torOffen: TORSTAND.offen, kammern: 'mischna' }), VERSATZ.haus, 400);
/** Teich, Stufenweg und die 52 Stufen vor beiden Chulda-Toren (Middot 2:3) */
export function schiloach() {
  const m = new Mesh3D();
  baueSchiloach(m);
  baueStrasse(m);
  for (const x of [110, 190]) baueChuldatreppe(m, x);
  return uebernimm(m, VERSATZ.weg);
}

// ---------- Berg des Hauses ----------
const STEIN = farbe('#ead9b2'),
  SIMS = farbe('#f3e8cd'),
  DUNKEL = farbe('#c8b68e'),
  ZEDER = farbe('#8d5a34'),
  GOLD = farbe('#e0b04a'),
  WASSERTON = farbe('#5aa7c4');
/** Die Mauer: eine Rute dick, eine Rute hoch (40:5), »damit man von außen das ganze Haus sieht« (Malbim); fünf Tore */
export function bergmauer() {
  const f = new Form(),
    { dick, hoch } = MAUER,
    M = H + dick / 2,
    G = (u) => VERSATZ.haus.h + bergboden(u + 150);
  const lege = (seite, u0, u1, h0, h1, t, tief = dick, dach = SIMS) => {
    const m = (u0 + u1) / 2,
      [x, y] = { nord: [m, -M], sued: [m, M], ost: [M, m], west: [-M, m] }[seite],
      quer = seite === 'ost' || seite === 'west';
    f.quader({ x: HAUS.x + x, y: HAUS.y + y, l: quer ? tief : u1 - u0, t: quer ? u1 - u0 : tief }, h0, h1, t, { dach });
  };
  for (const seite of ['nord', 'ost', 'sued', 'west']) {
    const hoehe = (u) => (seite === 'ost' ? G(H) : seite === 'west' ? G(-H) : G(u)),
      tore = BERGTORE.filter((t) => t.seite === seite).sort((a, b) => a.u - b.u);
    let u = -H - dick;
    for (const t of [...tore, null]) {
      const ende = t ? t.u - 11 : H + dick;
      for (let a = u; a < ende; a += 125) {
        const b = min(ende, a + 125),
          g = min(hoehe(a), hoehe(b));
        lege(seite, a, b, g - 34, g + hoch, STEIN);
      }
      if (!t) break;
      // Tore: 10 breit und 20 hoch (Middot 2:3)
      const g = VERSATZ.haus.h + 10 + t.h;
      for (const s of [-1, 1]) lege(seite, t.u + s * 8 - 3, t.u + s * 8 + 3, g - 34, g + 22, SIMS, dick + 4);
      lege(seite, t.u - 5, t.u + 5, g - 34, g, DUNKEL);
      if (t.id === 'tadi') {
        // Zwei Steine lehnen aneinander statt eines Sturzes (Middot 2:3)
        const y = HAUS.y - M;
        for (const s of [-1, 1]) f.walze([HAUS.x + t.u + s * 9, y, g + 21], [HAUS.x + t.u - s * 0.4, y, g + 29], 1.7, 1.7, SIMS, 4); // prettier-ignore
      } else {
        lege(seite, t.u - 11, t.u + 11, g + 20, g + 25, SIMS, dick + 4);
        lege(seite, t.u - 12, t.u + 12, g + 25, g + 26.2, STEIN, dick + 6);
      }
      if (t.id === 'schuschan')
        // Bild der Burg Schuschan über dem Osttor (Middot 1:3)
        for (let i = -3; i <= 3; i++) f.quader({ x: HAUS.x + H + dick + 2.1, y: HAUS.y + t.u + i * 1.6, l: 0.4, t: 1.2 }, g + 21, g + (i % 2 ? 23 : 24), GOLD); // prettier-ignore
      u = t.u + 11;
    }
  }
  return f.fertig();
}
/**
 * Pflaster auf dem Berg: Linien alle 500 Ellen. »Sechsunddreißigmal das alte Maß« (Raschi 42:20); der freie Raum von 50 Ellen
 * um die Mauer (45:2) als heller Streifen.
 */
export function bergfeld() {
  const f = new Form(),
    [linie, rand] = [farbe('#cbb78a'), farbe('#e6d8b6')],
    h = (u) => VERSATZ.haus.h + bergboden(u + 150),
    K = [38, 188]; // Hier knickt der Boden: im Westen zehn Ellen höher
  const streifen = (u0, u1, v0, v1, hoch, t) => {
    const s = [u0, ...K.filter((k) => k > u0 && k < u1), u1];
    for (let i = 0; i < s.length - 1; i++) {
      const [a, b] = [s[i], s[i + 1]],
        p = (u, v) => [HAUS.x + u, HAUS.y + v, h(u) + hoch];
      f.viereck(p(a, v1), p(b, v1), p(b, v0), p(a, v0), t);
    }
  };
  for (let k = -H; k <= H; k += 500) {
    if (abs(k) === H) continue;
    streifen(-H, H, k - 1.5, k + 1.5, 0.25, linie);
    streifen(k - 1.5, k + 1.5, -H, H, 0.25, linie);
  }
  const A = H + MAUER.dick,
    B = A + FREI;
  // Im Süden unterbrechen ihn die Treppen vor den Chulda-Toren (Middot 2:3)
  for (const q of [-1, 1]) streifen(min(q * 150, q * B), max(q * 150, q * B), A, B, 0.4, rand);
  streifen(-B, B, -B, -A, 0.4, rand);
  streifen(-B, -A, -A, A, 0.4, rand);
  streifen(A, B, -A, A, 0.4, rand);
  return f.fertig();
}
/** Von fern: das Haus nur als Baukörper */
export function hausFern() {
  const f = new Form(),
    { x, y, h } = VERSATZ.haus,
    kasten = (x0, x1, y0, y1, h0, h1, t) => f.quader({ x: x + (x0 + x1) / 2, y: y + (y0 + y1) / 2, l: x1 - x0, t: y1 - y0 }, h + h0, h + h1, t); // prettier-ignore
  kasten(-5, 192, -5, 140, 0, 36, STEIN);
  kasten(192, 327, -5, 140, 0, 27, STEIN);
  kasten(11, 100, 32, 103, 16, 116, farbe('#fbf5e6'));
  kasten(95, 111, 17, 118, 16, 116, farbe('#fbf5e6'));
  return f.fertig();
}

// ---------- Übergang ----------
/** Ein Bogen zwischen zwei halben Pfeilern, von x0 bis x1; unten(x), oben(x) = Höhen */
function bogen(f, x0, x1, y, breit, pfeiler, unten, oben, t, innen) {
  const [a, b] = [x0 + pfeiler / 2, x1 - pfeiler / 2],
    r = (b - a) / 2,
    m = (a + b) / 2,
    n = 10,
    [v, w] = [y + breit / 2, y - breit / 2], // Süd- und Nordseite
    decke = (x) => max(unten(x), min(oben(x) - 4, oben(m) - 5 - r + sqrt(max(0, r * r - (x - m) ** 2)))),
    seite = (p, q, u0, u1, o0, o1) => {
      f.viereck([p, v, u0], [q, v, u1], [q, v, o1], [p, v, o0], t);
      f.viereck([q, w, u1], [p, w, u0], [p, w, o0], [q, w, o1], t);
    };
  seite(x0, a, unten(x0), unten(a), oben(x0), oben(a));
  seite(b, x1, unten(b), unten(x1), oben(b), oben(x1));
  f.viereck([a, v, unten(a)], [a, w, unten(a)], [a, w, decke(a)], [a, v, decke(a)], innen);
  f.viereck([b, w, unten(b)], [b, v, unten(b)], [b, v, decke(b)], [b, w, decke(b)], innen);
  for (let i = 0; i < n; i++) {
    const [p, q] = [i, i + 1].map((k) => m - r * cos((k / n) * PI));
    seite(p, q, decke(p), decke(q), oben(p), oben(q));
    f.viereck([p, w, decke(p)], [q, w, decke(q)], [q, v, decke(q)], [p, v, decke(p)], innen);
  }
}
export function uebergang() {
  const f = new Form(),
    U = UEBERGANG,
    { oben, unten } = bogenreihen(),
    [hell, tief, innen] = ['#ecdcb6', '#dfcca0', '#b3a27c'].map(farbe),
    dicke = 2.5,
    mitte = (x) => deck(x) - U.oben;
  for (const b of unten) {
    const grund = min(...[0, 0.5, 1].map((k) => boden(b.x0 + (b.x1 - b.x0) * k, U.y))) - 6;
    bogen(f, max(U.x0 - 3, b.x0), min(U.x1 + 3, b.x1), U.y, U.breit + 3, U.pfeiler, () => min(grund, mitte(b.x0) - 20), mitte, tief, innen); // prettier-ignore
  }
  for (const b of oben) bogen(f, b.x0, b.x1, U.y, U.breit, U.pfeiler - 1, mitte, (x) => deck(x) - dicke, hell, innen);
  // Fahrbahn aus Platten, zu beiden Seiten eine Brüstung
  const platte = (y0, y1, h0, h1, t) => {
    const [a, b] = [U.x0 - 6, U.x1],
      p = (x, y, h) => [x, y, deck(max(U.x0, x)) + h];
    f.viereck(p(a, y1, h1), p(b, y1, h1), p(b, y0, h1), p(a, y0, h1), t);
    f.viereck(p(a, y1, h0), p(b, y1, h0), p(b, y1, h1), p(a, y1, h1), t);
    f.viereck(p(b, y0, h0), p(a, y0, h0), p(a, y0, h1), p(b, y0, h1), t);
  };
  platte(U.y - U.breit / 2 - 0.8, U.y + U.breit / 2 + 0.8, -dicke, 0, SIMS);
  for (const s of [-1, 1]) platte(U.y + s * (U.breit / 2) - 0.5, U.y + s * (U.breit / 2) + 0.5, 0, 1.9, hell);
  // Gurt zwischen den beiden Reihen
  for (const b of oben) {
    const y = U.breit / 2 + 1.8;
    for (const s of [-1, 1]) {
      const p = (x, q, h) => [x, U.y + s * q, mitte(x) + h],
        [i, a] = [p(b.x0, y - 1.8, 0), p(b.x1, y - 1.8, 0)],
        [k, l] = [p(b.x0, y, 0), p(b.x1, y, 0)];
      f.viereck(...(s > 0 ? [k, l, a, i] : [l, k, i, a]), SIMS);
    }
  }
  return f.fertig();
}
/** Die Stätte auf dem Ölberg, unterhöhlt; Tauchbad und Holzstoß »wie ein Turm mit Fenstern« (Para 3:7–8) */
export function staette() {
  const f = new Form(),
    S = STAETTE,
    [hell, tief, innen, holz, holz2] = ['#ecdcb6', '#dfcca0', '#b3a27c', '#a9754a', '#8b5c38'].map(farbe),
    flaeche = (x0, x1, y0, y1, h, t) => f.viereck([x0, y1, h], [x1, y1, h], [x1, y0, h], [x0, y0, h], t),
    kasten = (x0, x1, y0, y1, h0, h1, t, o) => f.quader({ x: (x0 + x1) / 2, y: (y0 + y1) / 2, l: x1 - x0, t: y1 - y0 }, h0, h1, t, o); // prettier-ignore
  const grund = S.h - 22;
  // Bögen an der Nord- und der Südseite, dahinter ist es leer
  for (const y of [S.y0 + 3, S.y1 - 3])
    for (let i = 0; i < 6; i++) bogen(f, S.x0 + i * 25, S.x0 + (i + 1) * 25, y, 6, 5, () => grund, () => S.h - 2, tief, innen); // prettier-ignore
  kasten(S.x1 - 5, S.x1, S.y0, S.y1, grund, S.h - 2, tief);
  // Pflaster, ausgespart für das Bad
  for (const [a, b, c, d] of [
    [S.x0, S.x1, S.y0, BAD.y0],
    [S.x0, S.x1, BAD.y1, S.y1],
    [S.x0, BAD.x0, BAD.y0, BAD.y1],
    [BAD.x1, S.x1, BAD.y0, BAD.y1],
  ])
    kasten(a, b, c, d, S.h - 2.4, S.h, SIMS);
  for (let i = 0; i < 8; i++) flaeche(BAD.x0 + i * 1.5, BAD.x0 + (i + 1) * 1.5, BAD.y0, BAD.y1, S.h - 0.5 * (i + 1), i % 2 ? hell : tief); // prettier-ignore
  flaeche(BAD.x0 + 12, BAD.x1, BAD.y0, BAD.y1, S.h - 4.5, tief);
  flaeche(BAD.x0 + 1.5, BAD.x1, BAD.y0, BAD.y1, S.h - 1.1, WASSERTON);
  for (const [a, b, c, d] of [
    [BAD.x0, BAD.x1, BAD.y0 - 1, BAD.y0],
    [BAD.x0, BAD.x1, BAD.y1, BAD.y1 + 1],
    [BAD.x1, BAD.x1 + 1, BAD.y0 - 1, BAD.y1 + 1],
  ]) {
    kasten(a, b, c, d, S.h - 4.6, S.h + 11, hell); // Wände, damit niemand hineinsieht
  }
  // Brüstung ringsum, zum Übergang hin offen
  const U = UEBERGANG,
    halb = U.breit / 2;
  for (const [a, b, c, d] of [
    [S.x0, S.x1, S.y0, S.y0 + 1],
    [S.x0, S.x1, S.y1 - 1, S.y1],
    [S.x1 - 1, S.x1, S.y0, S.y1],
    [S.x0, S.x0 + 1, S.y0, U.y - halb],
    [S.x0, S.x0 + 1, U.y + halb, S.y1],
  ])
    kasten(a, b, c, d, S.h, S.h + 1.9, hell);
  // Holzstoß aus Zedern, Zypressen, Kiefern und Feigenholz; seine Front nach Westen (3:8). Lagen kreuzweise, unten Fenster
  const P = HOLZSTOSS;
  for (let i = 0; i < 12; i++) {
    const h = S.h + 0.5 + i,
      quer = i % 2,
      eng = 1 - i * 0.035,
      [l, b] = [(P.l / 2) * eng, (P.b / 2) * eng];
    for (let k = 0; k < 6; k++) {
      const u = -1 + (k * 2) / 5;
      if (i < 5 && !quer && (k === 2 || k === 3)) continue; // Fenster
      const [p, q] = quer
        ? [[P.x + u * l, P.y - b, h], [P.x + u * l, P.y + b, h]] // prettier-ignore
        : [[P.x - l, P.y + u * b, h], [P.x + l, P.y + u * b, h]]; // prettier-ignore
      f.walze(p, q, 0.52, 0.52, (i + k) % 3 ? holz : holz2, 6);
    }
  }
  return f.fertig();
}
/** Die rote Kuh: ein Tier, ganz rot; sie steht nach Osten */
export function kuhform() {
  const f = new Form(),
    [rot, dunkel, horn, auge] = ['#a4482c', '#7f3421', '#d8c49a', '#1f1a16'].map(farbe),
    leib = (x, y, h, r, k, t, n = 10) => {
      const ab = f.p.length;
      f.kugel([x, y, h], r, t, n);
      for (let i = ab; i < f.p.length; i += 3) {
        f.p[i] = x + (f.p[i] - x) * k[0];
        f.p[i + 1] = h + (f.p[i + 1] - h) * k[2];
        f.p[i + 2] = y + (f.p[i + 2] - y) * k[1];
      }
    };
  leib(0, 0, 2, 0.85, [1.75, 0.8, 0.92], rot, 12);
  leib(-0.95, 0, 2.1, 0.72, [0.9, 0.85, 0.95], rot);
  leib(1.05, 0, 2.15, 0.68, [0.9, 0.78, 1.02], rot);
  f.walze([1.35, 0, 2.3], [2.15, 0, 2.9], 0.5, 0.34, rot, 9);
  leib(2.35, 0, 2.95, 0.4, [1.05, 0.75, 0.85], rot);
  f.walze([2.4, 0, 2.92], [2.98, 0, 2.62], 0.28, 0.2, rot, 8);
  leib(3, 0, 2.6, 0.2, [0.8, 1.05, 0.95], dunkel, 8);
  for (const s of [-1, 1]) {
    leib(2.12, s * 0.42, 3.02, 0.2, [0.55, 1.35, 0.6], rot, 6);
    leib(2.55, s * 0.27, 3.06, 0.06, [1, 1, 1], auge, 6);
    f.walze([2.2, s * 0.2, 3.22], [2.25, s * 0.42, 3.55], 0.075, 0.03, horn, 6);
    for (const x of [-1.05, 1.05]) {
      f.walze([x, s * 0.4, 1.75], [x + 0.06, s * 0.42, 0.95], 0.26, 0.15, rot, 7);
      f.walze([x + 0.06, s * 0.42, 0.95], [x, s * 0.42, 0.18], 0.14, 0.11, rot, 7);
      f.walze([x, s * 0.42, 0], [x, s * 0.42, 0.2], 0.17, 0.14, dunkel, 7);
    }
  }
  f.walze([-1.75, 0, 2.55], [-1.98, 0, 1.2], 0.09, 0.05, rot, 6);
  leib(-1.99, 0, 1.05, 0.13, [1, 1, 1.6], dunkel, 6);
  return f.fertig();
}

// ---------- Hallen, Straßen, Brücken ----------
/** Eine Halle der Torwächter: vier Flügel um einen Hof, ringsum ein Säulengang. Gestalt: Annahme */
export function halle() {
  const f = new Form(),
    { l, t, hof, h } = HALLE,
    [wand, glas, saeule] = ['#efe0ba', '#3f5e78', '#f6eed9'].map(farbe),
    [a, b] = [(l - hof[0]) / 2, (t - hof[1]) / 2],
    DACH = farbe('#b9583a'),
    PV = farbe('#22364f');
  for (const s of [-1, 1]) {
    for (const [r, x, y, w, d] of [
      [0, 0, (s * (t - b)) / 2, l, b],
      [1, (s * (l - a)) / 2, 0, a, hof[1]],
    ]) {
      f.quader({ x, y, l: w, t: d }, 0, h, wand, { dach: DACH });
      f.quader({ x, y, l: w - (r ? 8 : 40), t: d - (r ? 24 : 12) }, h, h + 1.2, PV);
      const lang = r ? d : w;
      for (let u = -lang / 2 + 9; u < lang / 2 - 5; u += 12)
        for (const e of [-1, 1])
          for (const z of [4, 14]) {
            const quer = (e * (r ? w : d)) / 2;
            f.quader(r ? { x: x + quer, y: u, l: 0.5, t: 4 } : { x: u, y: y + quer, l: 4, t: 0.5 }, z, z + 5.5, glas);
          }
    }
    // Säulengang im Hof
    for (let u = -hof[0] / 2 + 6; u <= hof[0] / 2 - 6; u += 11.1) f.walze([u, s * (hof[1] / 2 - 7), 0], [u, s * (hof[1] / 2 - 7), 10], 0.9, 0.75, saeule, 8); // prettier-ignore
    f.quader({ x: 0, y: s * (hof[1] / 2 - 3.8), l: hof[0], t: 7.6 }, 10, 11, saeule);
    f.quader({ x: 0, y: s * (t / 2 + 0.6), l: 14, t: 1.6 }, 0, 13, farbe('#7a5230'));
  }
  return f.fertig();
}
/** Straßen über Land, dem Boden nach; der Hauptweg hat Stufen für die, die zu Fuß hinaufgehen, und Gleise in der Mitte */
export function strassen() {
  const f = new Form(),
    [weg, neben, gleis, rad, stufe, rand] = ['#cbb994', '#c9bb98', '#77736a', '#b78f6b', '#e4d6b2', '#ddcfac'].map(farbe); // prettier-ignore
  const band = (x0, y0, x1, y1, von, bis, hoch, t, schritt = 260, h = boden) => {
    const l = Math.hypot(x1 - x0, y1 - y0),
      n = max(1, ceil(l / schritt)),
      [dx, dy] = [(x1 - x0) / l, (y1 - y0) / l];
    for (let i = 0; i < n; i++) {
      const p = (k, q) => {
        const [x, y] = [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k];
        return [x - dy * q, y + dx * q, h(x, y) + hoch];
      };
      const e = [p(i / n, von), p((i + 1) / n, von), p((i + 1) / n, bis), p(i / n, bis)];
      f.viereck(...e.reverse(), t);
    }
  };
  const W = HAUPTWEG;
  // q zählt vom Weg nach Osten, weil er nach Norden läuft
  const lang = (q0, q1, hoch, t, schritt) => band(W.x, W.y0, W.x, W.y1, q0, q1, hoch, t, schritt);
  lang(-W.breit / 2, W.breit / 2, 4.6, weg, 130);
  for (const s of [-1, 1]) {
    lang(s * 5 - 1.7, s * 5 - 1.3, 5, gleis, 130);
    lang(s * 5 + 1.3, s * 5 + 1.7, 5, gleis, 130);
    lang(min(s * 31, s * 41), max(s * 31, s * 41), 4.8, rad, 130);
  }
  // Am Berg führt zu beiden Seiten ein Weg mit Stufen hinauf; gezeichnet sind je vier Stufen als ein Streifen
  for (const s of [-1, 1]) {
    const [a, b] = [min(s * 50, s * 82), max(s * 50, s * 82)];
    for (let y = HAUS.y + 14600, k = 0; y > W.y1; y -= 8, k++) {
      const ende = max(W.y1, y - 8);
      band(W.x, y, W.x, ende, a, b, 4.9, k % 2 ? stufe : rand, 60);
    }
    lang(min(s * 82, s * 83.4), max(s * 82, s * 83.4), 6.4, DUNKEL, 130);
  }
  for (const [x0, y0, x1, y1] of NEBENWEGE) {
    const uebers = x0 === x1 && BRUECKEN.some((b) => b.x === x0 && (b.y - y0) * (b.y - y1) < 0);
    band(x0, y0, x1, y1, -24, 24, 4.2, neben, uebers ? 60 : 1500, wegboden);
    for (const s of [-1, 1]) band(x0, y0, x1, y1, min(s * 13, s * 18), max(s * 13, s * 18), 4.6, rad, uebers ? 60 : 1500, wegboden); // prettier-ignore
  }
  // Die Halle der Bahn oben am Schiloach: offen, das Dach trägt Tafeln
  const B = BAHNHOF,
    hB = boden(B.x, B.y);
  f.quader({ x: B.x, y: B.y + 40, l: 150, t: 110 }, hB - 30, hB + 5, rand);
  for (const x of [-60, -20, 20, 60]) for (const y of [0, 40, 80]) f.walze([B.x + x, B.y + y, hB + 5], [B.x + x, B.y + y, hB + 23], 1, 0.8, SIMS, 8); // prettier-ignore
  f.quader({ x: B.x, y: B.y + 40, l: 144, t: 104 }, hB + 23, hB + 25, SIMS, { dach: farbe('#22364f') });
  return f.fertig();
}
export function bruecken() {
  const f = new Form();
  for (const b of BRUECKEN) {
    const p = (y) => wegboden(b.x, y),
      n = ceil((2 * b.l) / 30);
    for (let i = 0; i < n; i++) {
      const [y0, y1] = [b.y - b.l + (i * 2 * b.l) / n, b.y - b.l + ((i + 1) * 2 * b.l) / n];
      for (const s of [-1, 1]) {
        const x = b.x + s * 25,
          e = [[x, y0, p(y0) - 5], [x, y1, p(y1) - 5], [x, y1, p(y1) + 7], [x, y0, p(y0) + 7]]; // prettier-ignore
        f.viereck(...e, SIMS);
        f.viereck(...[...e].reverse(), SIMS);
      }
      if (i % 3 === 1) f.quader({ x: b.x, y: y0, l: 46, t: 7 }, b.unten - 10, p(y0) - 2, DUNKEL);
    }
  }
  return f.fertig();
}

// ---------- Rund um eine Stadt der Leviim ----------
/**
 * Tausend Ellen freier Raum, dann zweitausend Ellen Felder und Weinberge (Bamidbar 35:4–5; Rambam, Schmita weJowel 13:2). Kein
 * Baum näher als 25 Ellen an der Stadt (Bawa Batra 2:7): Hier steht im ganzen freien Raum keiner.
 */
export function felder() {
  const f = new Form(),
    [rebe, pfahl, oelblatt, stamm, korn, korn2, furche] = ['#5f7f3a', '#8d744e', '#6f8157', '#6b5639', '#d6b95f', '#c9a94e', '#a88f5a'].map(farbe), // prettier-ignore
    [i, a] = [FELD / 2 + UMLAND.migrasch, FELD / 2 + UMLAND.migrasch + UMLAND.felder],
    K = 500;
  const zufall = (n) => ((sin(n * 91.7) * 43758.5453) % 1 + 1) % 1; // prettier-ignore
  let n = 0;
  for (let x = -a; x < a; x += K)
    for (let y = -a; y < a; y += K) {
      const [mx, my] = [x + K / 2, y + K / 2];
      if (max(abs(mx), abs(my)) < i || abs(mx) < K / 2 + 30) continue; // Mitte frei für die Straße
      const z = zufall(++n);
      if (z < 0.36) {
        // Weinberg: Reihen von Norden nach Süden
        for (let u = x + 24; u < x + K - 16; u += 24) f.quader({ x: u, y: my, l: 3.4, t: K - 60 }, 0, 4.4, rebe);
        for (const v of [y + 28, y + K - 28]) f.quader({ x: mx, y: v, l: K - 40, t: 1.2 }, 0, 2.4, pfahl);
      } else if (z < 0.6) {
        for (let u = 0; u < 6; u++)
          for (let v = 0; v < 6; v++) {
            const [p, q] = [x + 45 + u * 82, y + 45 + v * 82],
              g = 8 + zufall(u * 7 + v + n) * 3;
            f.walze([p, q, 0], [p, q, g * 0.6], 1.3, 0.9, stamm, 5, false);
            f.kugel([p, q, g], g * 0.62, oelblatt, 6);
          }
      } else {
        const t = z < 0.82 ? korn : korn2;
        f.quader({ x: mx, y: my, l: K - 30, t: K - 30 }, 0, z < 0.9 ? 2.4 : 0.8, z < 0.9 ? t : furche);
      }
    }
  return f.fertig();
}
/** Ladesäulen, Bäume und Bänke im Park einer Landstadt; Bäume stehen auch in den Höfen */
export function parkgruen(plan) {
  const f = new Form(),
    [rasen, blatt, blatt2, stamm, bank, weg] = ['#8fae63', '#5f8a45', '#7a9a50', '#6d5136', '#a78a5c', '#ddcfac'].map(farbe); // prettier-ignore
  const baum = (x, y, g, t) => {
    f.walze([x, y, 0.4], [x, y, g * 0.55], 0.8, 0.55, stamm, 6, false);
    f.kugel([x, y, g * 0.85], g * 0.42, t, 7);
  };
  plan.bloecke.forEach((b, k) => {
    const m = b.p.reduce((q, p) => [q[0] + p[0] / b.p.length, q[1] + p[1] / b.p.length], [0, 0]);
    if (b.zone === 'park') {
      const innen = b.p.map(([x, y]) => [m[0] + (x - m[0]) * 0.9, m[1] + (y - m[1]) * 0.9]);
      f.flaeche(innen, 0.6, rasen);
      f.walze([...m, 0.6], [...m, 0.75], 34, 34, weg, 24);
      for (let i = 0; i < innen.length; i++) {
        const [x, y] = innen[i];
        baum(m[0] + (x - m[0]) * 0.86, m[1] + (y - m[1]) * 0.86, 20 + ((i * 7) % 9), i % 2 ? blatt : blatt2);
        if (i % 3 === 0) baum(m[0] + (x - m[0]) * 0.55, m[1] + (y - m[1]) * 0.55, 17 + ((i * 5) % 7), blatt);
      }
      for (let i = 0; i < 8; i++) f.quader({ x: m[0] + 28 * cos((i * PI) / 4), y: m[1] + 28 * sin((i * PI) / 4), l: 8, t: 2, w: (i * PI) / 4 + PI / 2 }, 0.7, 1.8, bank); // prettier-ignore
    } else if (b.zone === 'mittel' || b.zone === 'niedrig')
      for (let i = 0; i < 5; i++) {
        // im Hof, wo kein Haus steht
        const w = b.von + ((b.bis - b.von) * (i + 0.5)) / 5,
          l = Math.hypot(...m),
          [x, y] = [l * cos(w), l * sin(w)];
        if (b.luft([x, y]) < 10) continue;
        if (plan.haeuser.some((h) => Math.hypot(h.x - x, h.y - y) < (h.l + h.t) / 2 + 3)) continue;
        baum(x, y, 11 + ((i * 3 + k) % 6), (i + k) % 2 ? blatt : blatt2);
      }
  });
  return f.fertig();
}
