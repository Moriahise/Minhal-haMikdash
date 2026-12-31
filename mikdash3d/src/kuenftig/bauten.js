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
  RAMPE,
  FREI,
  HALLE,
  HAUPTWEG,
  TALPLATZ,
  BERGSTRASSE,
  bergbau,
  hangbau,
  wegdamm,
  HOLZSTOSS,
  MAUER,
  NEBENWEGE,
  LANDWEGE,
  X,
  Y,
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

const { sin, cos, min, max, abs, PI, sqrt, floor, ceil, hypot } = Math,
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
  // q zählt vom Weg nach Osten, weil er nach Norden läuft. Der Belag liegt auf einem flachen Damm; die Schultern laufen aus.
  const damm = (x, y) => boden(x, y) + wegdamm(max(-48, min(48, x)), y),
    lang = (q0, q1, hoch, t, bis = W.y1) => band(W.x, W.y0, W.x, bis, q0, q1, hoch, t, 65, damm);
  for (const [a, b] of [[-48, 0], [0, 48]]) lang(a, b, 0, weg); // prettier-ignore
  for (const s of [-1, 1]) {
    lang(s * 5 - 1.7, s * 5 - 1.3, 0.12, gleis);
    lang(s * 5 + 1.3, s * 5 + 1.7, 0.12, gleis);
    lang(min(s * 31, s * 41), max(s * 31, s * 41), 0.1, rad, TALPLATZ);
    // Schulter
    for (let y = W.y0; y > W.y1; y -= 65) {
      const z = max(W.y1, y - 65),
        p = (q, v) => [s * q, v, q > 50 ? boden(s * q, v) - 0.3 : damm(s * q, v)],
        e = [p(48, y), p(53, y), p(53, z), p(48, z)];
      f.viereck(...(s > 0 ? e : e.reverse()), weg);
    }
  }
  // In der Mitte des steilen Stücks greift das Zahnrad der Bahn
  for (const s of [-1, 1]) band(W.x, TALPLATZ, W.x, W.y1 + 30, s * 5 - 0.35, s * 5 + 0.35, 0.16, DUNKEL, 65, damm);
  // Am Berg führt zu beiden Seiten ein Weg mit Stufen hinauf; gezeichnet sind je vier Stufen als ein Streifen
  for (const s of [-1, 1]) {
    const [a, b] = [min(s * 50, s * 82), max(s * 50, s * 82)];
    for (let y = TALPLATZ, k = 0; y > W.y1; y -= 8, k++) {
      const ende = max(W.y1, y - 8);
      band(W.x, y, W.x, ende, a, b, 0.24, k % 2 ? stufe : rand, 60);
    }
    band(W.x, TALPLATZ, W.x, W.y1, min(s * 82, s * 83.4), max(s * 82, s * 83.4), 1.7, DUNKEL, 65);
  }
  // Zwischen den Knicken des Höhenrasters ist jede Fahrbahnhälfte eben. Alle drei
  // Beläge derselben Straße teilen ihre Stützstellen, auch beim schrägen Anstieg.
  const mitten = [],
    asphalt = farbe('#757679'),
    bankett = farbe('#c0b59b'),
    erde = farbe('#be9c71'),
    strich = farbe('#eee3bd');
  function landband(ax, ay, bx, by, breite, alt) {
    const dx = bx - ax,
      dy = by - ay,
      d = hypot(dx, dy),
      ux = dx / d,
      uy = dy / d;
    const werte = [0, 1];
    const teile = (A, v, l) => {
      if (l)
        for (const t of A) {
          const u = (t - v) / l;
          if (u > 0 && u < 1) werte.push(u);
        }
    };
    teile(X, ax, dx);
    teile(Y, ay, dy);
    if (alt && dx === 0)
      for (const b of BRUECKEN)
        if (b.x === ax && b.y > min(ay, by) && b.y < max(ay, by))
          for (const s of [-1, 1])
            for (let i = 0; i <= 10; i++) werte.push((b.y + s * (b.l - (RAMPE / 10) * i) - ay) / dy);
    werte.sort((a, b) => a - b);
    const schnitt = [...werte];
    for (let i = 1; i < werte.length; i++) {
      const lo = werte[i - 1],
        hi = werte[i],
        m = (lo + hi) / 2,
        x = ax + dx * m,
        y = ay + dy * m,
        ix = X.findIndex((a) => a > x),
        iy = Y.findIndex((a) => a > y);
      if (ix <= 0 || iy <= 0) continue;
      const rx = X[ix] - X[ix - 1],
        ry = Y[iy] - Y[iy - 1],
        t = m + (1 - (x - X[ix - 1]) / rx - (y - Y[iy - 1]) / ry) / (dx / rx + dy / ry);
      if (t > lo + 1e-6 && t < hi - 1e-6) schnitt.push(t);
    }
    schnitt.sort((a, b) => a - b);
    const r = breite / 2,
      hoehe = alt ? wegboden : boden;
    for (let i = 1; i < schnitt.length; i++) {
      const a = schnitt[i - 1],
        b = schnitt[i];
      if ((b - a) * d < 0.00001) continue;
      const punkt = (k, q, z) => {
        const x = ax + dx * k - uy * q,
          y = ay + dy * k + ux * q;
        return [x, y, hoehe(x, y) + z];
      };
      const spur = (links, rechts, ton, z) =>
        f.viereck(punkt(a, rechts, z), punkt(b, rechts, z), punkt(b, links, z), punkt(a, links, z), ton);
      const z = alt ? 0.34 : 0.16;
      if (breite >= 7)
        for (const k of [a, b]) {
          const [x, y, h] = punkt(k, 0, 1);
          mitten.push(x, h, y);
        }
      if (breite < 14) spur(-r, r, breite < 8 ? bankett : erde, z);
      else {
        const innen = alt ? 13 : r - 1.6;
        spur(-innen, innen, asphalt, z);
        for (const s of [-1, 1]) {
          const ab = alt ? 18 : r;
          spur(min(s * innen, s * ab), max(s * innen, s * ab), alt ? rad : bankett, z);
          if (alt) spur(min(s * ab, s * r), max(s * ab, s * r), neben, z);
        }
        if (breite >= 22) spur(-0.15, 0.15, strich, z + 0.07);
      }
    }
  }
  for (const linie of NEBENWEGE) landband(...linie, 48, true);
  for (const linie of LANDWEGE) landband(...linie, false);
  // Die Halle der Bahn oben am Schiloach: offen, das Dach trägt Tafeln. Bahnsteige neigen sich mit dem Hang.
  const B = BAHNHOF,
    dach = boden(B.x, B.y - 20) + 24;
  for (const s of [-1, 1]) {
    for (let y = B.y - 20; y < B.y + 100; y += 40) {
      f.walze([B.x + s * 11, y, boden(B.x, y)], [B.x + s * 11, y, dach], 0.8, 0.7, SIMS, 8);
      f.walze([B.x + s * 44, y, boden(B.x, y)], [B.x + s * 44, y, dach], 0.8, 0.7, SIMS, 8);
    }
    band(B.x, B.y + 104, B.x, B.y - 24, min(s * 8.6, s * 20), max(s * 8.6, s * 20), 0.42, rand, 32, damm);
  }
  f.quader({ x: B.x, y: B.y + 40, l: 104, t: 140 }, dach, dach + 2, SIMS, { dach: farbe('#22364f') });
  // Die Bergstraße auf ihrem Damm: Belag, Mittelstrich, Stützmauern und eine niedrige Brüstung
  {
    const { p, H, richtung } = bergbau(),
      r = BERGSTRASSE.breit / 2,
      q = (i, a, h) => [p[i][0] - richtung[i][1] * a, p[i][1] + richtung[i][0] * a, h],
      unten = (i, a) => {
        const [x, y] = q(i, a, 0);
        return [x, y, min(H[i] - 0.4, boden(x, y) - 1.5)];
      };
    for (let i = 1; i < p.length; i++) {
      const [h0, h1] = [H[i - 1], H[i]],
        streif = (a, b, z, ton) =>
          f.viereck(q(i - 1, b, h0 + z), q(i, b, h1 + z), q(i, a, h1 + z), q(i - 1, a, h0 + z), ton);
      streif(-r, -r + 1.5, 0.12, bankett);
      streif(-r + 1.5, r - 1.5, 0.12, asphalt);
      streif(r - 1.5, r, 0.12, bankett);
      if (i % 2) streif(-0.15, 0.15, 0.18, strich);
      mitten.push(p[i - 1][0], h0 + 1, p[i - 1][1], p[i][0], h1 + 1, p[i][1]);
      const amEnde = i < 5 || i > p.length - 6;
      for (const s of [-1, 1]) {
        const a = s * (r + 0.1),
          oben = amEnde ? 0.1 : 1.5,
          w = [unten(i - 1, a), unten(i, a), q(i, a, h1 + oben), q(i - 1, a, h0 + oben)];
        f.viereck(...(s > 0 ? w : [...w].reverse()), SIMS);
        if (amEnde) continue;
        const c = s * (r - 0.7),
          v = [q(i - 1, c, h0), q(i, c, h1), q(i, c, h1 + 1.5), q(i - 1, c, h0 + 1.5)],
          d = [q(i - 1, a, h0 + 1.5), q(i, a, h1 + 1.5), q(i, c, h1 + 1.5), q(i - 1, c, h0 + 1.5)];
        f.viereck(...(s > 0 ? [...v].reverse() : v), SIMS);
        f.viereck(...(s > 0 ? d : [...d].reverse()), rand);
      }
    }
  }
  hangform(f, mitten, { asphalt, bankett, erde, strich, stufe, rand });
  const netz = f.fertig();
  netz.userData.mitten = mitten;
  return netz;
}
/** Straßen in Kehren, Stufen und Rampen am Hang: der Belag, darunter Stützmauern, an hohen Stellen eine niedrige Brüstung */
function hangform(f, mitten, { asphalt, bankett, erde, strich, stufe, rand }) {
  const { alle, strassen } = hangbau(),
    kante = farbe('#bfae86');
  for (const S of alle) {
    const { p, H, s, richtung, art } = S,
      r = S.breit / 2,
      strasse = art === 'strasse',
      hoehe = p.map((_, i) => S.auslauf(s[i])),
      /** Punkt an der Stelle i, a Ellen neben der Mitte: genau die Höhe, auf der man dort steht */
      q = (i, a, z) => {
        const [x, y] = [p[i][0] - richtung[i][1] * a, p[i][1] + richtung[i][0] * a],
          g = hoehe[i] < 1 ? boden(x, y) : 0;
        return [x, y, g + (H[i] - g) * hoehe[i] + z];
      },
      tief = (i, a) => H[i] - boden(p[i][0] - richtung[i][1] * a, p[i][1] + richtung[i][0] * a),
      // Quert hier ein Weg, bleibt die Brüstung offen
      quert = (i, a) => {
        const [x, y] = [p[i][0] - richtung[i][1] * a, p[i][1] + richtung[i][0] * a];
        return alle.some((T) => T !== S && (T.art === 'strasse') !== strasse && nahe(T, x, y, T.breit / 2 + 22));
      };
    // Auf der Kreuzung gilt die Fahrbahn; dort liegen keine Stufen
    const aufStrasse = (i, k) => {
      const [x, y] = [0, 1].map((c) => p[i - 1][c] + (p[i][c] - p[i - 1][c]) * k);
      return strassen.some((T) => nahe(T, x, y, T.breit / 2 - 0.4));
    };
    for (let i = 1; i < p.length; i++) {
      const streif = (a, b, z, ton) => f.viereck(q(i - 1, b, z), q(i, b, z), q(i, a, z), q(i - 1, a, z), ton);
      if (strasse) {
        streif(-r, -r + 1.5, 0.12, bankett);
        streif(-r + 1.5, r - 1.5, 0.12, asphalt);
        streif(r - 1.5, r, 0.12, bankett);
        if (i % 2) streif(-0.15, 0.15, 0.18, strich);
        mitten.push(p[i - 1][0], H[i - 1] + 1, p[i - 1][1], p[i][0], H[i] + 1, p[i][1]);
      } else if (art === 'stufen') {
        // Gezeichnet sind je einige Stufen als ein Streifen, wie am Weg zum Schiloach
        const teile = 5;
        for (let k = 0; k < teile; k++) {
          const m = (a, t) => q(i - 1, a, 0.1).map((w, c) => w + (q(i, a, 0.1)[c] - w) * t),
            [t0, t1] = [k / teile, (k + 1) / teile];
          if (aufStrasse(i, (t0 + t1) / 2)) continue;
          f.viereck(m(r, t0), m(r, t1), m(-r, t1), m(-r, t0), k % 2 ? stufe : kante);
        }
      } else if (!aufStrasse(i, 0.5)) streif(-r, r, 0.12, S.breit < 8 ? bankett : erde);
      for (const v of [-1, 1]) {
        const a = v * (r + 0.1),
          [t0, t1] = [tief(i - 1, a), tief(i, a)];
        if (max(t0, t1) < 0.5 || (!strasse && aufStrasse(i, 0.5))) continue;
        const hoch = strasse && min(t0, t1) > 2.5 && !quert(i, a) && !quert(i - 1, a),
          z = hoch ? 1.5 : 0.1,
          unten = (j, t) => {
            const [x, y, h] = q(j, a, 0);
            return [x, y, h - max(0.4, t * hoehe[j] + 1.5)];
          },
          w = [unten(i - 1, t0), unten(i, t1), q(i, a, z), q(i - 1, a, z)];
        f.viereck(...(v > 0 ? w : [...w].reverse()), SIMS);
        if (!hoch) continue;
        const c = v * (r - 0.7),
          innen = [q(i - 1, c, 0), q(i, c, 0), q(i, c, 1.5), q(i - 1, c, 1.5)],
          deckel = [q(i - 1, a, 1.5), q(i, a, 1.5), q(i, c, 1.5), q(i - 1, c, 1.5)];
        f.viereck(...(v > 0 ? [...innen].reverse() : innen), SIMS);
        f.viereck(...(v > 0 ? deckel : [...deckel].reverse()), rand);
      }
    }
  }
}
/** Liegt der Punkt näher als r an diesem Damm? */
function nahe(T, x, y, r) {
  T.rahmen ??= [0, 1].map((k) => [min(...T.p.map((c) => c[k])), max(...T.p.map((c) => c[k]))]);
  const [[x0, x1], [y0, y1]] = T.rahmen;
  if (x < x0 - r || x > x1 + r || y < y0 - r || y > y1 + r) return false;
  return T.p.some((b, i) => {
    if (!i) return false;
    const a = T.p[i - 1],
      [u, v] = [b[0] - a[0], b[1] - a[1]],
      t = min(1, max(0, ((x - a[0]) * u + (y - a[1]) * v) / (u * u + v * v)));
    return hypot(x - a[0] - t * u, y - a[1] - t * v) < r;
  });
}
/** Pfade und Uferwege: ein festgetretenes Band über dem Boden, breite Ellen breit, durch die Punkte p */
export function pfadform(liste) {
  const f = new Form(),
    [mitte, saum] = ['#d9c79c', '#cdb98b'].map(farbe);
  for (const { p, w } of liste) {
    const q = [];
    for (let i = 1; i < p.length; i++) {
      const [a, b] = [p[i - 1], p[i]],
        n = max(1, ceil(hypot(b[0] - a[0], b[1] - a[1]) / 9));
      for (let k = i > 1 ? 1 : 0; k <= n; k++) q.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
    }
    const quer = q.map((_, i) => {
        const [a, b] = [q[max(0, i - 1)], q[min(q.length - 1, i + 1)]],
          d = hypot(b[0] - a[0], b[1] - a[1]) || 1;
        return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d];
      }),
      punkt = (i, a, hoch) => {
        const [x, y] = [q[i][0] + quer[i][0] * a, q[i][1] + quer[i][1] * a];
        return [x, y, boden(x, y) + hoch];
      };
    for (let i = 1; i < q.length; i++)
      for (const [a, b, h0, h1, ton] of [
        [-w / 2, -w / 4, 0.05, 0.2, saum],
        [-w / 4, w / 4, 0.2, 0.2, mitte],
        [w / 4, w / 2, 0.2, 0.05, saum],
      ])
        f.viereck(punkt(i - 1, b, h1), punkt(i, b, h1), punkt(i, a, h0), punkt(i - 1, a, h0), ton);
  }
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

// Entwürfe im Freiland. Die Formen entstehen einmal je Standort, relativ zu dessen Hofmitte.
export function landgut(art) {
  const f = new Form();
  const [stein, hell, kante, holz, schatten, glas, metall, dach, pv, wasser, erde, gruen, kupfer, stahl, korn] = [
    '#d4ba91',
    '#f1e4ca',
    '#ae8962',
    '#765039',
    '#423528',
    '#41606a',
    '#283e42',
    '#e7d8be',
    '#293f5a',
    '#53a6a4',
    '#b78e61',
    '#688256',
    '#9f5a32',
    '#bec7c4',
    '#d6ae61',
  ].map(farbe);
  const block = (x, y, l, t, h, z, c, oben = c, w = 0) => f.quader({ x, y, l, t, w }, h, z, c, { dach: oben }),
    saeule = (x, y, r, h, z, c, r2 = r, n = 12) => f.walze([x, y, h], [x, y, z], r, r2, c, n),
    balken = (a, b, r, c) => f.walze(a, b, r, r, c, 8),
    hof = (x, y, l, t, c, z = 0.17) => block(x, y, l, t, -1, z, c),
    sonne = (x, y, l, t, z) => {
      for (let i = -l / 2 + 2; i < l / 2; i += 4)
        for (let j = -t / 2 + 1.6; j < t / 2; j += 3.2) block(x + i, y + j, 3.8, 3, z, z + 0.28, pv);
    };
  // Tragwerk, Geschossbänder und hinter den Lamellen zurückgesetzte Verglasung
  const fluegel = (x, y, l, t, etagen, material = stein) => {
    const h = etagen * 8;
    block(x, y, l, t, 0, h, material, dach);
    for (let i = 0; i < etagen; i++) {
      const z = 8 * i;
      for (const s of [-1, 1]) {
        const v = y + s * (t / 2 + 0.1);
        block(x, v, l - 3, 0.3, z + 1.1, z + 6.6, glas);
        for (let q = x - l / 2 + 1.5; q < x + l / 2; q += 3.2)
          block(q, v + s * 0.32, 0.27, 0.82, z + 0.7, z + 7.3, holz);
        block(x, v, l + 0.6, 1.3, z + 6.7, z + 7.2, hell);
        for (let j = y - t / 2 + 3; j < y + t / 2 - 1; j += 4) {
          block(x + s * (l / 2 + 0.1), j, 0.4, 2.4, z + 1.8, z + 6.3, glas);
          block(x + s * (l / 2 + 0.3), j, 0.7, 2.8, z + 6.2, z + 6.5, kante);
        }
      }
      block(x, y, l + 2, t + 2, z + 7.5, z + 8, kante, hell);
    }
    for (const s of [-1, 1]) block(x, y + (s * t) / 2, l, 0.45, h, h + 0.95, hell);
    sonne(x, y, l - 6, t - 5, h);
  };
  const gang = (x, y, l, t, h, saeulen = false) => {
    const n = Math.round(l / 7);
    for (let i = 0; i <= n; i++) {
      const u = x - l / 2 + (i * l) / n;
      if (saeulen) {
        saeule(u, y, 0.87, 0, h, hell, 0.7);
        saeule(u, y, 1.18, 0, 0.8, kante);
        saeule(u, y, 1, h - 1, h, stein, 1.25);
      } else block(u, y, 0.55, 0.55, 0, h, holz);
    }
    block(x, y, l + 2, 0.85, h, h + 0.65, saeulen ? hell : holz);
    for (let i = -l / 2; i <= l / 2; i += 1.35) block(x + i, y, 0.32, t, h + 0.66, h + 1.1, holz);
  };
  const becken = (x, y, l, t) => {
    block(x, y, l + 1.8, t + 1.8, 0, 0.56, hell);
    block(x, y, l, t, 0.56, 0.63, wasser);
    for (let i = 0; i < 13; i++)
      block(x + l * 0.32 * sin(i * 31), y + t * 0.4 * cos(i * 65), l * 0.11, 0.08, 0.635, 0.65, stahl);
  };
  const ruecke = (x, y, l, t, h) => {
    block(x, y, l + 1, t + 1, h, h + 0.45, schatten);
    for (let j = -t / 2; j <= t / 2; j += 1.3) block(x, y + j, l + 1, 0.7, h + 0.4, h + 0.8, kupfer);
  };
  const randsaum = (x, y, l, t) => {
    block(x, y, l, t, 0, 0.5, stein);
    block(x, y, l - 0.8, t - 0.8, 0.5, 0.95, gruen);
    for (let i = 0; i < max(l, t) / 2; i++)
      f.kugel([x + (l > t ? 2 * i - l / 2 : 0), y + (l > t ? 0 : 2 * i - t / 2), 1], 1.2 + 0.22 * sin(i), gruen, 5);
  };
  // Zufahrt und Vorplatz; im Norden der Kohanim nur ein Wanderweg mit Kalkbänken
  if (art === 'hain') {
    hof(0, 66, 5, 65, erde);
    for (let i = 0; i < 34; i++) {
      const x = 44 * sin(7 * i) + Math.sign(sin(7 * i)) * 16,
        y = 57 * cos(5 * i);
      for (let j = 0; j < 3; j++) {
        const r = 4 + (i % 6) - j * 0.94;
        f.walze(
          [x + j * 0.7, y, j * 1.13 - 1.2],
          [x + j * 0.7 + 0.4, y + 0.6, j * 1.13 + 0.7 + 0.49 * cos(i)],
          r + 1,
          r - 0.6,
          j % 2 ? stein : kante,
          6 + (i % 4),
        );
      }
    }
    return f.fertig();
  }
  const amt = art === 'regierung',
    privat = art === 'residenz';
  hof(0, 72, amt ? 20 : 11, 54, amt ? hell : erde, 0.12);
  if (amt) {
    // Empfangshof, Ratssaal unter einem gefalteten Oberlicht, zwei Verwaltungsflügel
    hof(0, 0, 234, 184, stein);
    for (let s of [-1, 1]) {
      fluegel(78 * s, -6, 36, 125, 2, hell);
      fluegel(72 * s, -64, 58, 25, 2);
      for (let j = -55; j < 57; j += 8) saeule(53 * s, j, 0.86, 0, 14, hell, 0.74);
      block(55 * s, 0, 9, 121, 14, 15.2, hell);
      becken(29 * s, 43, 26, 49);
      randsaum(48 * s, 43, 3, 56);
      for (let j = 0; j < 4; j++) saeule(51 * s, 21 + 15 * j, 2.4, 0.15, 0.27, erde);
      randsaum(104 * s, -5, 4, 125);
      for (let j = -38; j <= 40; j += 13) block(s * 78, j, 40, 1.4, 16.3, 17.1, kante);
    }
    fluegel(0, -40, 106, 42, 3, hell);
    block(0, -28, 34, 26, 0, 23, glas);
    for (let i = -5; i <= 5; i++) block(i * 3, -14.5, 0.4, 1, 0, 22, kupfer);
    for (let i = 0; i < 7; i++) block(0, -6 + i * 1.34, 86 + 2 * i, 14, 0, 0.42 + (6 - i) * 0.37, hell);
    gang(0, -8, 94, 18, 21, true);
    block(0, -8, 100, 19, 21.5, 23, hell);
    for (let i = 0; i < 3; i++)
      saeule(0, -39, 23 - i * 2, 24 + i * 2, 26 + i * 2, i === 1 ? glas : hell, 22 - i * 2, 32);
    saeule(0, -39, 17, 30, 34, glas, 9, 32);
    for (let i = 0; i < 24; i++) {
      const a = (PI * i) / 12;
      balken([17 * cos(a), -39 + 17 * sin(a), 30], [9 * cos(a), -39 + 9 * sin(a), 34.2], 0.18, kupfer);
    }
    saeule(0, -39, 9.3, 34, 34.45, kupfer, 9.3, 32);
    for (let k = -3; k <= 3; k++) block(k * 3.1, 45, 0.26, 83, 0.18, 0.21, kante);
    for (let y = 10; y <= 90; y += 4) block(0, y, 22, 0.13, 0.18, 0.21, kante);
    for (const x of [-14, 14])
      for (let y = 17; y < 85; y += 13) {
        saeule(x, y, 0.4, 0, 3.2, metall);
        saeule(x, y, 0.5, 3.2, 4.15, hell);
      }
  } else if (privat) {
    // Ein niedriger Patio mit schattigen Loggien und getrennten Schlaf- und Wohnflügeln
    hof(0, -6, 145, 124, kante);
    hof(0, 0, 78, 79, hell, 0.22);
    fluegel(0, -36, 116, 22, 1, hell);
    fluegel(-43, -3, 19, 53, 1, hell);
    fluegel(43, -3, 19, 53, 1, stein);
    fluegel(-13, -42, 54, 18, 2, hell);
    for (const s of [-1, 1]) {
      ruecke(s * 43, 0, 22, 54, 8.2);
      for (let i = -22; i < 26; i += 6) saeule(s * 27, i, 0.5, 0, 7.3, stein);
      block(s * 30, 0, 8, 50, 7.2, 8, holz, kupfer);
      block(s * 37, 42, 60, 1.6, 0, 4.3, stein, hell);
      randsaum(s * 35, 46, 46, 3);
      block(s * 8, 42, 2.5, 2.5, 0, 7.8, hell);
      for (let q = -40; q < 42; q += 8) block(s * 65, q, 1.6, 8, 0, 4.4, stein, hell);
    }
    gang(0, -18, 54, 13, 7);
    becken(12, 7, 17, 29);
    randsaum(-4, 7, 2, 30);
    gang(-16, 9, 15, 20, 5);
    block(-16, 9, 16, 20, 5.9, 6.1, holz);
    block(-16, 9, 8, 4, 0, 1.5, stein, hell);
    for (let j = -2; j <= 2; j++) block(-16 + j * 1.45, 12, 0.9, 0.9, 0.2, 1.05, holz);
    for (let i = 0; i < 7; i++) block(0, 41 + i, 14, 1, 0, 0.6, hell);
  } else {
    hof(0, 0, 124, 111, erde);
    hof(0, 14, 105, 66, stein, 0.24);
    fluegel(-9, -32, 75, 20, 1, hell);
    gang(-8, -14, 72, 15, 7);
    for (const s of [-1, 1]) {
      block(39 * s, -11, 1, 22, 0, 7.6, holz);
      block(39 * s, -11, 1.4, 22, 7.6, 8, stein);
    }
    // Rampe für elektrische Lieferfahrzeuge, Schatten- und Solardach
    for (const x of [30, 51]) for (const y of [15, 40]) saeule(x, y, 0.34, 0, 8, metall);
    block(40, 27, 26, 29, 8, 8.5, holz);
    sonne(40, 27, 24, 27, 8.6);
    for (const x of [31, 36]) {
      block(x, 15, 1.6, 1.4, 0, 3.5, metall);
      block(x, 15.8, 1, 0.25, 1.8, 3, glas);
    }
    if (art === 'kelter') {
      // Gillo: Tretfläche, Klärgrube und Sammelbecken, hier mit zeitgenössischer Kelterei daneben.
      for (const [x, y, l, t, fuellung] of [
        [-16, 3, 26, 25, erde],
        [-16, 22, 6, 9, kupfer],
        [-16, 35, 16, 12, farbe('#702e3b')],
      ]) {
        block(x, y, l, t, 0, 1.35, hell);
        block(x, y, l - 2, t - 2, 1.35, 1.41, fuellung);
        for (const s of [-1, 1]) block(x + (s * l) / 2, y, 1.25, t, 1.3, 2.2, kante, hell);
        for (const s of [-1, 1])
          for (const a of [-1, 1]) block(x + a * (l / 4 + 0.5), y + (s * t) / 2, l / 2 - 1, 1, 1.3, 2.2, kante, hell);
      }
      for (const y of [16.5, 27.5]) block(-16, y, 1.3, 4, 1.36, 1.44, kupfer);
      for (const x of [7, 17]) {
        saeule(x, 5, 4.3, 0, 1.4, stein);
        saeule(x, 5, 3.5, 1.4, 5.2, holz);
        for (const z of [1.7, 4.9]) saeule(x, 5, 3.6, z, z + 0.38, metall);
        for (const s of [-1, 1]) block(x + s * 4, 5, 0.65, 1, 0, 9, holz);
        block(x, 5, 10, 1, 8.6, 9.6, holz);
        saeule(x, 5, 0.42, 5, 10, metall);
        balken([x - 3, 5, 10], [x + 3, 5, 10], 0.27, holz);
      }
      for (let j = 0; j < 5; j++)
        for (let k = 0; k < 2; k++) {
          const x = 3 + j * 4.4,
            y = 26 + k * 9;
          balken([x, y, 2.3], [x, y + 5, 2.3], 2, holz);
          for (const u of [1, 4]) balken([x, y + u, 2.3], [x, y + u + 0.3, 2.3], 2.08, metall);
        }
    } else if (art === 'kornmuehle') {
      saeule(-16, 17, 22, 0.2, 0.4, korn, 22, 40);
      for (const x of [-33, -16, 1]) {
        saeule(x, -44, 7.6, 0, 23, stahl, 7.6, 24);
        saeule(x, -44, 7.7, 23, 27, metall, 0.8, 24);
        for (let z = 3; z < 23; z += 3) saeule(x, -44, 7.75, z, z + 0.23, metall, 7.75, 24);
      }
      for (const x of [-17, 3]) {
        saeule(x, 7, 4, 0, 1.6, kante);
        saeule(x, 7, 3.65, 1.65, 3, hell);
        saeule(x, 7, 0.6, 3, 4, holz);
      }
      for (let k = 0; k < 5; k++)
        for (let j = 0; j < 4; j++) block(10 + k * 3.2, 18 + j * 4, 3, 3.8, 0, 2 + (j % 3) * 1.8, korn);
    } else if (art === 'oelmuehle') {
      saeule(-13, 10, 10, 0, 1.5, kante, 10, 24);
      saeule(-13, 10, 9, 1.5, 1.7, stein, 9, 24);
      for (const x of [-19, -10]) f.walze([x, 10, 5.3], [x + 3, 10, 5.3], 3.7, 3.7, hell, 24);
      saeule(-13, 10, 0.5, 0, 9, holz);
      balken([-23, 10, 5.3], [-3, 10, 5.3], 0.47, holz);
      for (const x of [6, 14, 22]) {
        saeule(x, 3, 3.2, 0, 9, stahl);
        saeule(x, 3, 3.25, 9, 10, metall, 1);
      }
    } else {
      becken(-18, 12, 31, 32);
      for (const x of [14, 22]) saeule(x, 5, 3.6, 0, 11, stahl);
    }
    for (let j = 0; j < 8; j++) {
      const x = -43 + (j % 2) * 4.4,
        y = 8 + floor(j / 2) * 5;
      block(x, y, 4, 4, 0, 2.6, holz);
      for (let k = 0; k < 7; k++)
        f.kugel([x + sin(k * 5), y + cos(k * 3), 2.6], 0.56, art === 'kelter' ? farbe('#543456') : gruen, 6);
    }
  }
  return f.fertig();
}
