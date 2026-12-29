// Kopf der Figuren: Schädel, Gesicht, Augen, Lider, Haar und Bart. Maße in Metern, Ursprung des Schädels bei MITTE.
// Alle Gesichter sind erfunden; niemand Bestimmtes ist gemeint.
import { AUGE, lidpunkt } from '../src/scene/three/augen.js';

const { sin, cos, PI, abs, max, min, sqrt, exp } = Math;
const stufe = (a, b, x) => {
  const t = max(0, min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const glocke = (x, m, s) => exp(-(((x - m) / s) ** 2));
const zufall = (n) => {
  const x = sin(n * 127.1 + 11.7) * 43758.5453;
  return x - Math.floor(x);
};
export const MITTE = [0, 1.635, 0.012];
// Höhe über der Mitte: halbe Breite, Tiefe nach vorn, Tiefe nach hinten
const SCHAEDEL = [
  [-0.121, 0.004, 0.05, -0.034],
  [-0.1185, 0.022, 0.066, -0.012],
  [-0.111, 0.038, 0.077, 0.012],
  [-0.098, 0.05, 0.0835, 0.036],
  [-0.075, 0.0595, 0.0865, 0.06],
  [-0.045, 0.0665, 0.0885, 0.078],
  [-0.012, 0.0725, 0.0905, 0.09],
  [0.02, 0.0765, 0.0925, 0.097],
  [0.05, 0.0765, 0.0905, 0.0975],
  [0.075, 0.069, 0.081, 0.09],
  [0.095, 0.054, 0.063, 0.072],
  [0.108, 0.034, 0.041, 0.048],
  [0.114, 0.003, 0.004, 0.004],
];
/** Glatt durch die Tabelle: [halbe Breite, vorn, hinten] in einer Höhe */
function ring(y) {
  const S = SCHAEDEL;
  y = max(S[0][0], min(S.at(-1)[0], y));
  let i = 0;
  while (i < S.length - 2 && y > S[i + 1][0]) i++;
  const [a, b, c, d] = [S[max(0, i - 1)], S[i], S[i + 1], S[min(S.length - 1, i + 2)]],
    h = c[0] - b[0],
    t = (y - b[0]) / h;
  return [1, 2, 3].map((k) => {
    const mb = c === a ? 0 : ((c[k] - a[k]) / (c[0] - a[0] || 1)) * h,
      mc = ((d[k] - b[k]) / (d[0] - b[0] || 1)) * h;
    return (
      (2 * t ** 3 - 3 * t * t + 1) * b[k] +
      (t ** 3 - 2 * t * t + t) * mb +
      (3 * t * t - 2 * t ** 3) * c[k] +
      (t ** 3 - t * t) * mc
    );
  });
}
/** Relief des Gesichts: wie weit die Haut an einer Stelle vor dem glatten Schädel steht */
function relief(x, y, w) {
  const a = abs(x),
    n = w ? 0.86 : 1;
  // Nase: schmaler Rücken, runde Spitze, Flügel; unter der Spitze steil zurück
  const ruecken = stufe(0.024, -0.03, y) * stufe(-0.0465, -0.037, y),
    breit = 0.0062 + 0.0045 * stufe(0.0, -0.03, y),
    nase =
      glocke(a, 0, breit) * ruecken * (0.0055 + 0.0165 * stufe(0.014, -0.03, y)) * n +
      glocke(a, 0.0125, 0.0055) * glocke(y, -0.0345, 0.0075) * 0.0075 * n +
      glocke(a, 0, 0.02) * glocke(y, -0.026, 0.02) * 0.003;
  const brau = glocke(y, 0.0205, 0.0085) * stufe(0.062, 0.03, a) * (w ? 0.0022 : 0.0048),
    hoehle = glocke(a, 0.0265, 0.0145) * glocke(y, 0.003, 0.0095) * 0.0109 + glocke(a, 0.0135, 0.007) * glocke(y, 0.004, 0.011) * 0.0045, // prettier-ignore
    wange = glocke(a, 0.046, 0.018) * glocke(y, -0.017, 0.014) * 0.0052,
    hohl = glocke(a, 0.044, 0.016) * glocke(y, -0.05, 0.016) * (w ? 0.001 : 0.0026);
  // Mund: Rinne, Ober- und Unterlippe, Spalt, Kinn
  const mund = stufe(w ? 0.0225 : 0.0265, w ? 0.009 : 0.011, a),
    lippe = w ? 1.25 : 1,
    mundform =
      glocke(a, 0, 0.026) * glocke(y, -0.064, 0.018) * 0.0045 +
      mund * (glocke(y, -0.0592, 0.0038) * 0.0032 * lippe + glocke(y, -0.0705, 0.0048) * 0.0038 * lippe) -
      mund * glocke(y, -0.0645, 0.0016) * 0.0022 -
      glocke(a, 0, 0.0035) * glocke(y, -0.05, 0.005) * 0.0012,
    kinn =
      glocke(a, 0, 0.018) * glocke(y, -0.1, 0.013) * 0.0065 - glocke(a, 0, 0.02) * glocke(y, -0.083, 0.006) * 0.0025;
  // Unterlid, Wangenbogen und die Falte vom Nasenflügel zum Mundwinkel
  const lid = glocke(a, 0.032, 0.015) * glocke(y, -0.0065, 0.0045) * 0.0026,
    falte = glocke(a, 0.019 + 0.31 * (-y - 0.037), 0.0033) * glocke(y, -0.049, 0.016),
    nasenloch = glocke(a, 0.008, 0.004) * glocke(y, -0.041, 0.0027);
  // Die Haut am inneren Augenwinkel muss hinter dem beweglichen Lid liegen.
  const knochen = nase + brau - hoehle + wange - hohl + mundform + kinn + lid - 0.0016 * falte - 0.003 * nasenloch,
    auge = Math.hypot(a - AUGE.x, (y - (AUGE.y - MITTE[1])) * 1.48);
  if (auge >= 0.018) return knochen;
  const [breite, tiefe] = ring(y),
    hauttiefe = MITTE[2] + tiefe * sqrt(max(0, 1 - (a / breite) ** 2)),
    hinterLid = AUGE.z + 0.0077 - 0.0045 * (auge / 0.013) ** 2;
  return mische(knochen, hinterLid - hauttiefe, stufe(0.018, 0.01, auge));
}
/** Haut des Gesichts vorn: Tiefe an der Stelle (x, y über der Mitte) */
export function haut(x, y, w = false) {
  const [b, v] = ring(y);
  return v * sqrt(max(0, 1 - (x / b) ** 2)) + relief(x, y, w);
}
/** Umlaufwinkel, vorn doppelt so dicht wie im Mittel */
const umlauf = (u) => {
  const s = ((((u + 0.25) % 1) + 1) % 1) - 0.5,
    w = s * (0.42 + 2.32 * s * s);
  return PI / 2 - w * 2 * PI;
};
const mische = (a, b, t) => a + (b - a) * t;
const hex = (r, g, b) =>
  '#' +
  [r, g, b]
    .map((k) =>
      Math.round(max(0, min(1, k)) * 255)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');

/** @param o.bart Länge des Barts (0 = keiner), o.frau: weichere Züge, Haar bedeckt die Kleidung */
export function kopf(b, { bart = 0, frau = false }) {
  const K = () => [['head', 1]],
    nah = b.detail === 1,
    [, my, mz] = MITTE,
    zeilen = 46,
    // Frauengesicht: unter der Nase kürzer und schmaler
    kurz = (y) => (frau && y < -0.03 ? -0.03 + (y + 0.03) * 0.88 : y),
    lang = (y) => (frau && y < -0.03 ? -0.03 + (y + 0.03) / 0.88 : y),
    schmal = (y) => (frau ? 1 - 0.1 * stufe(-0.02, -0.095, y) : 1),
    // Zeilen: dicht zwischen Kinn und Brauen
    hoehe = (v) => {
      const T = [
          [0, -0.121],
          [0.06, -0.111],
          [0.16, -0.09],
          [0.5, -0.03],
          [0.74, 0.03],
          [0.88, 0.075],
          [1, 0.114],
        ],
        i = max(0, T.findIndex(([t]) => t >= v) - 1),
        [a, ya] = T[i],
        [c, yc] = T[i + 1] ?? T[i];
      return c === a ? ya : ya + ((yc - ya) * (v - a)) / (c - a);
    };
  b.flaeche(
    'haut',
    (u, v) => {
      const y = hoehe(v),
        [br, vo, hi] = ring(y),
        a = umlauf(u),
        c = cos(a),
        s = sin(a),
        x = br * c,
        z = s > 0 ? vo * s + relief(x, nah || y < -0.076 ? y : max(-0.05, y), frau) * stufe(0.02, 0.45, s) : hi * s;
      return [x * schmal(y), my + kurz(y), mz + z];
    },
    48,
    zeilen,
    K,
    ([x, yy, z]) => {
      const y = lang(yy - my),
        a = abs(x),
        vorn = stufe(0.03, 0.07, z - mz),
        // Vertiefungen dunkler, Wangen und Nase durchblutet, Lippen rot
        tief = vorn * ((nah ? 0.2 : 0.5) * glocke(a, 0.03, 0.016) * glocke(y, 0.006, 0.01) + (nah ? 0.3 : 0) * glocke(a, 0.0065, 0.004) * glocke(y, -0.0435, 0.003) + 0.12 * glocke(a, 0, 0.022) * glocke(y, -0.0835, 0.005)) + 0.18 * stufe(-0.1, -0.121, y), // prettier-ignore
        rot = vorn * (0.091 * glocke(a, 0.045, 0.02) * glocke(y, -0.024, 0.017) + 0.084 * glocke(a, 0, 0.012) * glocke(y, -0.03, 0.01)), // prettier-ignore
        breit = frau ? 0.0045 : 0,
        lippe = vorn * stufe(0.027 - breit, 0.02 - breit, a) * stufe(-0.0555, -0.0585, y) * stufe(-0.0765, -0.0735, y),
        spalt = vorn * stufe(0.027 - breit, 0.023 - breit, a) * glocke(y, -0.0645, 0.0016),
        // Kühle Augenhöhlen, wärmere Schläfen, Schatten unter der Kopfbedeckung
        augenring = glocke(a, 0.031, 0.019) * glocke(y, -0.007, 0.006),
        nasenloch = glocke(a, 0.0075, 0.0046) * glocke(y, -0.041, 0.003),
        h = 1 - tief - vorn * (0.1 * augenring + 0.52 * nasenloch + 0.16 * stufe(0.029, 0.063, y));
      const k = [h, h * (1 - rot), h * (1 - rot * 1.1)].map((q, i) =>
        mische(q, [0.8, 0.56, 0.54][i], lippe * (nah ? 0.75 : 0.25)),
      );
      return hex(...k.map((q) => q * (1 - spalt * (nah ? 0.55 : 0))));
    },
    { fern: [16, 14] },
  );
  b.ringe(
    'haut',
    [
      [1.44, 0.06, 0.06, -0.004],
      [1.49, 0.052, 0.054, -0.002],
      [1.54, 0.051, 0.055, 0.001],
      [1.59, 0.052, 0.058, 0.0],
    ],
    16,
    (p) => [
      ['neck', 1 - stufe(1.5, 1.57, p[1])],
      ['head', stufe(1.5, 1.57, p[1])],
    ],
    (p) => (p[1] > 1.49 ? '#e4d8d2' : 'haut'),
  );
  /** Punkt knapp über der Haut des Gesichts */
  const auf = (x, y, d) => [x, my + y, mz + haut(x, y, frau) + d];
  for (const x of [-1, 1]) {
    // Ohr: Muschel mit Rand, leicht nach hinten geneigt; hinter den Schläfen
    b.flaeche(
      'haut',
      (u, v) => {
        const a = -u * 2 * PI,
          h = v * PI,
          p = [cos(a) * sin(h), -cos(h), sin(a) * sin(h)],
          r = Math.hypot(p[1], p[2]),
          mulde = p[0] * x > 0 ? 0.75 * stufe(0.78, 0.35, r) : 0,
          schmal = p[1] < 0 ? 0.72 + 0.28 * (1 + p[1]) : 1;
        return [
          x * 0.0765 + p[0] * 0.0125 * (1 - mulde) + x * 0.006 * stufe(0.4, -1, p[2]),
          my - 0.012 + p[1] * 0.031,
          mz - 0.008 + p[2] * 0.0185 * schmal - p[1] * 0.006,
        ];
      },
      nah ? 14 : 12,
      nah ? 11 : 8,
      K,
      ([px, py, pz]) => (Math.hypot(py - (my - 0.012), pz - (mz - 0.008)) < 0.011 ? '#d2b7ac' : '#f7ebe6'),
    );
    if (!nah) continue;
    // Auge: Pupille, Iris, Rand der Iris, Weiß; die Reihen liegen genau auf den Farbgrenzen
    const RINGE = [
      [0, '#0d0907'],
      [0.18, '#090604'],
      [0.23, '#4d3021'],
      [0.37, '#875e39'],
      [0.43, '#2a1c14'],
      [0.49, '#e0cfbd'],
      [0.9, '#e6d9cf'],
      [1.35, '#d3b9ad'],
    ];
    b.flaeche(
      'auge',
      (u, v) => {
        const i = min(RINGE.length - 2, Math.floor(v * (RINGE.length - 1))),
          w = RINGE[i][0] + (RINGE[i + 1][0] - RINGE[i][0]) * (v * (RINGE.length - 1) - i),
          a = u * 2 * PI,
          r = AUGE.r * (1 + 0.035 * stufe(0.45, 0, w)); // Hornhaut
        return [x * AUGE.x + r * sin(w) * cos(a), AUGE.y - 0.0004 + r * sin(w) * sin(a), AUGE.z + r * cos(w)];
      },
      16,
      RINGE.length - 1,
      K,
      (p, u, v) => {
        const i = Math.round(v * (RINGE.length - 1));
        if (i === 2 && u === 0.125) return '#f2e6d3';
        if (i === 3 && u < 0.5) return '#452c1d';
        return RINGE[i][1];
      },
    );
    for (const oben of [true, false])
      b.flaeche(
        'lid',
        (u, v) => lidpunkt(oben, (u - 0.5) * 2.7, v, 0, x),
        14,
        oben ? 6 : 4,
        K,
        (p, u, v) => (v < 0.01 ? (oben ? '#3a2821' : '#9c7a6c') : v < 0.25 ? '#e8d2c8' : '#e9dad2'),
        { zu: false, umkehr: !oben },
      );
    // Braue: Streifen aus kurzen Haaren
    b.flaeche(
      'haar',
      (u, v) => {
        const s = 0.011 + v * 0.04,
          mitte = (frau ? 0.023 : 0.0178) + (frau ? 0.0042 : 0.0022) * sin(v * PI * 0.72) - 0.0068 * stufe(0.55, 1, v),
          d = (frau ? 0.0018 : 0.0037) * (1 - 0.8 * v ** 2) * stufe(-0.3, 0.3, v);
        return auf(x * s, mitte + (u - 0.5) * 2 * d, 0.001 * sin(u * PI) + 0.00065);
      },
      4,
      14,
      K,
      (p, u, v) => (Math.round(v * 14) % 2 ? '#dcd4cc' : '#e9e2da'),
      { zu: false, umkehr: x > 0 },
    );
  }
  if (bart) {
    const n = nah ? 68 : 20,
      WEIT = 1.62,
      // Stetig zwischen den Strähnen interpolieren, damit die Normalen ihnen folgen.
      strang = (u) => {
        const t = u * n,
          i = Math.floor(t);
        return mische(zufall(i), zufall(i + 1), t - i);
      };
    // Vollbart: folgt der Haut, hängt unter dem Kinn frei; jede Spalte ist eine Strähne
    b.flaeche(
      'haar',
      (u, v) => {
        const welle = sin(17 * u + 13 * v) + 0.4 * sin(85 * u + 17 * v),
          a = (u - 0.5) * 2 * WEIT + 0.027 * welle * v,
          q = abs(a) / WEIT,
          st = strang(u),
          // Oberer Rand: unter der Unterlippe, neben dem Mund hinauf zur Wange, dann zur Schläfe
          oben =
            -0.0795 +
            0.004 * (st - 0.5) +
            0.03 * stufe(0.14, 0.34, q) +
            0.022 * stufe(0.45, 0.8, q) +
            0.036 * stufe(0.8, 1, q),
          unten =
            -0.112 -
            bart * 0.054 * max(0, cos(a * 0.72)) ** 1.55 * (0.84 + 0.21 * st + 0.085 * sin(u * 37)) -
            0.003 * st,
          y = oben + (unten - oben) * v,
          yr = max(y, -0.084),
          frei = max(0, -0.084 - y), // unter dem Kinn
          [br, vo] = ring(yr),
          eng = 1 - 2.95 * frei - 13 * frei * frei,
          dick = 0.00185 + glocke(y,-0.099,0.014)*0.0045 + (0.0105 + 0.006 * bart * (1 - q)) * sin(min(1, v * 1.5) * PI * 0.5) * (1 - 0.55 * q) + (0.0046*(st-0.5)+0.002*sin(94*u+10*v)+0.0015*welle)*stufe(0,0.23,v), // prettier-ignore
          s = sin(a),
          c = cos(a),
          x = s * (br * eng + dick),
          grund = c > 0 ? vo * c + relief(s * br, yr, false) * stufe(0.02, 0.45, c) : 0.03 * c;
        return [x, my + y, mz + grund * (0.35 + 0.65 * eng) + c * dick + 1.6 * frei * frei];
      },
      n,
      nah ? 13 : 7,
      K,
      (p, u, v) => {
        const h = 0.62 + 0.34 * strang(u) - 0.14 * stufe(0.7, 1, v) + 0.08 * sin(u * 113 + 11 * v);
        return hex(h, h * 0.985, h * 0.965);
      },
      { zu: false, umkehr: true, mu: 7, mv: 1.4 },
    );
    // Schnurrbart: zwei Flügel von der Rinne über die Mundwinkel in den Bart
    for (const x of [-1, 1])
      b.flaeche(
        'haar',
        (u, v) => {
          const s = -0.0006 + 0.041 * v,
            mitte = -0.0525 - 0.004 * v - 0.032 * v ** 2.35,
            hoch = 0.009 * (1 - 0.32 * v);
          return auf(
            x * (s + 0.004 * (u - 0.5) * v),
            mitte + (0.5 - u) * 2 * hoch * 0.8,
            0.0014 + 0.0083 * sin(u * PI) ** 0.8 * (1 - 0.35 * v) + 0.0006 * sin(u * 25 + v * 3),
          );
        },
        nah ? 9 : 3,
        nah ? 12 : 5,
        K,
        (p, u, v) => {
          const h = 0.78 + 0.2 * zufall(Math.round(u * 7) * 3 + Math.round(v * 12));
          return hex(h, h * 0.985, h * 0.965);
        },
        { zu: false, umkehr: x < 0, mu: 2, mv: 0.3 },
      );
    // Pejot vor den Ohren (Wajikra 19:27)
    for (const x of [-1, 1])
      b.rohr(
        'haar',
        [
          [x * 0.0735, my + 0.045, mz + 0.012],
          [x * 0.0755, my + 0.005, mz + 0.017],
          [x * 0.0725, my - 0.035, mz + 0.022],
          [x * 0.0665, my - 0.07, mz + 0.026],
        ],
        [0.003, 0.0048, 0.0045, 0.0008],
        K,
        '#d9d0c6',
        nah ? 7 : 5,
        nah ? 8 : 4,
        { flach: 2 },
      );
  }
  if (!frau)
    // Haupthaar unter der Kopfbedeckung bis in den Nacken; die Stirn und die Ohren bleiben frei
    b.flaeche(
      'haar',
      (u, v) => {
        const a = -u * 2 * PI,
          s = sin(a),
          c = cos(a),
          y = 0.119 - v * (0.119 + mische(0.075, -0.065, stufe(0.12, 0.32, s))),
          [br, vo, hi] = ring(y),
          st = zufall(Math.round(u * 36)),
          d = 1.045 + 0.02 * st;
        return [c * br * d, my + y - 0.004 * st * v, mz + (s > 0 ? vo * s * 0.985 : hi * s * d) - 0.001];
      },
      nah ? 36 : 14,
      nah ? 12 : 7,
      K,
      (p, u, v) => {
        const h = 0.8 + 0.18 * zufall(Math.round(u * 36));
        return hex(h, h * 0.985, h * 0.965);
      },
      { umkehr: true, mu: 8, mv: 0.4 },
    );
}
