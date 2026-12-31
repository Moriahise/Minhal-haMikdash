// Die eigenen Fahrzeuge für Reisen durch die Hebe, von innen und von außen. x = nach vorn, y = nach rechts, h = Höhe (Ellen).
// Alle fahren mit Strom. Formen und Maße: Annahme.
import { Form, farbe } from './formen.js';
import { wagenform } from './bahnform.js';
import { ZUG } from './bahn.js';

const { PI, cos, sin, max } = Math;
const T = Object.fromEntries(
  Object.entries({ weiss: '#f1eee4', innen: '#e4dcc8', dunkel: '#2f3133', gold: '#c9a24a', sitz: '#4a6277', boden: '#8d8472', glas: '#27394a', tafel: '#22364f', haut: '#c99a74', tuch: '#f2ecdc', rot: '#a4563f' }).map(([k, v]) => [k, farbe(v)]), // prettier-ignore
);
const KLEID = ['#e9e2cf', '#8b6f4e', '#3f5a7d', '#6d7f5b', '#cbb58a'].map(farbe);
/** Jemand sitzt, Blick nach vorn; h = Höhe der Sitzfläche */
function sitzt(f, x, y, h, ton) {
  f.walze([x, y, h], [x + 0.05, y, h + 1.25], 0.45, 0.42, ton, 8);
  for (const s of [-1, 1]) {
    f.walze([x, y + s * 0.22, h + 0.2], [x + 0.85, y + s * 0.22, h + 0.2], 0.22, 0.18, ton, 6);
    f.walze([x + 0.85, y + s * 0.22, h + 0.2], [x + 0.85, y + s * 0.22, h - 0.7], 0.17, 0.14, ton, 6);
  }
  f.kugel([x + 0.08, y, h + 1.65], 0.31, T.haut, 8);
  f.kugel([x + 0.02, y, h + 1.76], 0.31, T.tuch, 8);
}
function raeder(f, stellen, b, r) {
  for (const x of stellen)
    for (const s of [-1, 1]) {
      f.walze([x, s * (b / 2 - 0.45), r], [x, s * (b / 2 + 0.05), r], r, r, T.dunkel, 14);
      f.walze([x, s * (b / 2), r], [x, s * (b / 2 + 0.08), r], r * 0.5, r * 0.5, T.weiss, 10);
    }
}
/**
 * Bus und Shuttle: ein Kasten mit Fenstern ringsum. l, b = Länge und Breite; unten, dach; fenster [von, bis]; reihen = Plätze
 * [längs]; leute = welche davon besetzt sind
 */
function kasten({ l, b, unten, dach, fenster: [F0, F1], ton, felder, reihen, leute, rad, achsen }) {
  const f = new Form(),
    [L, B] = [l / 2, b / 2],
    i = B - 0.12,
    seite = (x0, x1, h0, h1) => {
      for (const s of [-1, 1]) {
        f.viereck([x0, s * B, h0], [x1, s * B, h0], [x1, s * B, h1], [x0, s * B, h1], ton);
        f.viereck([x0, s * i, h0], [x1, s * i, h0], [x1, s * i, h1], [x0, s * i, h1], T.innen);
      }
    },
    stirn = (x, h0, h1, y0 = -B, y1 = B) => {
      f.viereck([x, y0, h0], [x, y1, h0], [x, y1, h1], [x, y0, h1], ton);
      const d = x - Math.sign(x) * 0.12;
      f.viereck([d, y0, h0], [d, y1, h0], [d, y1, h1], [d, y0, h1], T.innen);
    };
  seite(-L, L, unten - 0.35, F0);
  for (const s of [-1, 1]) f.viereck([-L, s * (B + 0.02), F0 - 0.45], [L, s * (B + 0.02), F0 - 0.45], [L, s * (B + 0.02), F0 - 0.2], [-L, s * (B + 0.02), F0 - 0.2], T.gold); // prettier-ignore
  seite(-L, L, F1, dach - 0.1);
  for (let k = 0; k <= felder; k++) {
    const x = -L + (k * l) / felder;
    seite(max(-L, x - 0.14), Math.min(L, x + 0.14), F0, F1);
  }
  stirn(-L, unten - 0.35, F0);
  stirn(-L, F1, dach - 0.1);
  stirn(L, unten - 0.35, F0 - 0.3);
  stirn(L, F1 + 0.15, dach - 0.1);
  for (const x of [-L, L]) for (const s of [-1, 1]) stirn(x, F0 - 0.3, F1 + 0.15, s > 0 ? B - 0.22 : -B, s > 0 ? B : -B + 0.22); // prettier-ignore
  f.viereck([-L, -B, unten], [L, -B, unten], [L, B, unten], [-L, B, unten], T.boden);
  f.viereck([-L, -B, unten - 0.35], [L, -B, unten - 0.35], [L, B, unten - 0.35], [-L, B, unten - 0.35], T.dunkel);
  f.quader({ x: 0, y: 0, l, t: b }, dach - 0.1, dach, T.weiss, { dach: T.tafel });
  f.viereck([-L, -i, dach - 0.12], [L, -i, dach - 0.12], [L, i, dach - 0.12], [-L, i, dach - 0.12], T.innen);
  // Ablage hinter der Scheibe; gesteuert wird von selbst, darum kein Lenkrad
  f.quader({ x: L - 0.45, y: 0, l: 0.8, t: b - 0.3 }, unten, F0 - 0.35, T.dunkel);
  f.quader({ x: L - 0.7, y: 0, l: 0.12, t: 1.5 }, F0 - 0.35, F0 + 0.2, T.glas);
  reihen.forEach((x, n) => {
    for (const s of [-1, 1]) {
      const y = s * (B - 1.05);
      f.quader({ x, y, l: 0.95, t: 1.7 }, unten + 0.45, unten + 0.95, T.sitz);
      f.quader({ x: x - 0.52, y, l: 0.2, t: 1.7 }, unten + 0.7, unten + 2.35, T.sitz);
      const k = n * 2 + (s > 0 ? 1 : 0);
      if (leute.includes(k)) sitzt(f, x - 0.05, y + (k % 3 ? 0.2 : -0.2), unten + 0.95, KLEID[k % KLEID.length]);
    }
  });
  // Haltestangen
  for (let k = 1; k < reihen.length; k += 2) for (const s of [-1, 1]) f.walze([reihen[k] - 0.55, s * (B - 1.95), unten], [reihen[k] - 0.55, s * (B - 1.95), dach - 0.12], 0.05, 0.05, T.gold, 6, false); // prettier-ignore
  raeder(f, achsen, b, rad);
  return f;
}
/** Auto und Taxi: Haube, vier Plätze, Dach mit Tafeln */
function auto(ton, taxi) {
  const f = new Form(),
    [L, B] = [4.6, 1.95],
    P = [[-4.6, 0.75], [-4.6, 1.75], [-4.2, 1.95], [-3.4, 1.95], [-2.1, 3.05], [0.55, 3.1], [2.05, 1.95], [4.1, 1.62], [4.6, 1.3], [4.6, 0.75]]; // prettier-ignore
  // Umriss von der Seite, unten herum geschlossen
  for (const s of [-1, 1]) {
    const v = (x, h, y = B) => [x, s * y, h];
    f.viereck(v(-4.6, 0.75), v(4.6, 0.75), v(4.6, 1.3), v(-4.6, 1.75), ton);
    f.viereck(v(-4.6, 1.75), v(4.6, 1.3), v(4.1, 1.62), v(-4.2, 1.95), ton);
    f.viereck(v(-4.2, 1.95), v(4.1, 1.62), v(2.05, 1.95), v(-3.4, 1.95), ton);
    f.viereck(v(-3.4, 0.8, B - 0.1), v(2.05, 0.8, B - 0.1), v(2.05, 1.93, B - 0.1), v(-3.4, 1.93, B - 0.1), T.innen);
    // Holme
    for (const [x0, h0, x1, h1, d] of [[2.05, 1.95, 0.55, 3.1, 0.045], [-0.55, 1.95, -0.55, 3.1, 0.07], [-3.4, 1.95, -2.1, 3.05, 0.09]]) f.walze([x0, s * (B - 0.08), h0], [x1, s * (B - 0.3), h1], d, d, ton, 6, false); // prettier-ignore
    f.quader({ x: 1.45, y: s * (B + 0.22), l: 0.18, t: 0.4 }, 1.95, 2.25, ton);
    f.quader({ x: 4.55, y: s * 1.45, l: 0.14, t: 0.6 }, 1.12, 1.32, T.weiss);
    f.quader({ x: -4.6, y: s * 1.45, l: 0.1, t: 0.6 }, 1.35, 1.6, T.rot);
  }
  const quer = ([x0, h0], [x1, h1], t, b = B) => f.viereck([x0, -b, h0], [x1, -b, h1], [x1, b, h1], [x0, b, h0], t);
  for (const k of [0, 1, 2, 6, 7, 8]) quer(P[k], P[k + 1], ton);
  quer(P[4], P[5], T.tafel, B - 0.28);
  quer([-2.1, 3.0], [0.55, 3.04], T.innen, B - 0.3);
  quer([-4.4, 0.75], [4.5, 0.75], T.dunkel);
  quer([-3.4, 0.82], [2.05, 0.82], T.boden, B - 0.1);
  // Armaturen und Lenkrad (links)
  f.quader({ x: 1.65, y: 0, l: 0.9, t: 2 * B - 0.2 }, 1.2, 1.97, T.dunkel);
  f.quader({ x: 1.24, y: 0, l: 0.06, t: 0.75 }, 1.66, 2.08, T.glas);
  if (!taxi) {
    const m = [0.88, -0.85, 1.78],
      r = 0.36;
    for (let k = 0; k < 16; k++) {
      const p = (w) => [m[0] + 0.32 * r * sin(w), m[1] + r * cos(w), m[2] + 0.95 * r * sin(w)];
      f.walze(p((k / 8) * PI), p(((k + 1) / 8) * PI), 0.035, 0.035, T.dunkel, 5, false);
    }
    f.walze([1.25, -0.85, 1.65], m, 0.05, 0.05, T.dunkel, 6);
    f.walze([m[0], m[1] - r, m[2]], [m[0], m[1] + r, m[2]], 0.03, 0.03, T.dunkel, 5);
  }
  for (const [x, y] of [[-0.35, -0.85], [-0.35, 0.85], [-2.5, -0.85], [-2.5, 0.85]]) {
    f.quader({ x, y, l: 1, t: 1.15 }, 0.85, 1.3, T.sitz);
    f.quader({ x: x - 0.55, y, l: 0.22, t: 1.1 }, 1.2, 2.55, T.sitz);
  } // prettier-ignore
  if (taxi) f.quader({ x: -0.7, y: 0, l: 0.35, t: 1.3 }, 3.1, 3.45, T.gold);
  raeder(f, [-2.9, 2.95], 2 * B, 0.7);
  return f;
}
/** Was man auf dem Fahrrad vor sich sieht: Lenker, Klingel, Unterarme, Vorderrad */
function lenker() {
  const f = new Form(),
    h = 2.72,
    x = 1.45;
  f.walze([x - 0.1, 0, h - 0.15], [x + 0.25, 0, 1.2], 0.06, 0.06, farbe('#3c8c6a'), 8);
  f.walze([x, -0.5, h], [x, 0.5, h], 0.045, 0.045, T.dunkel, 8);
  for (const s of [-1, 1]) {
    f.walze([x, s * 0.5, h], [x - 0.32, s * 0.66, h - 0.02], 0.06, 0.06, T.dunkel, 8);
    f.kugel([x - 0.22, s * 0.62, h + 0.03], 0.11, T.haut, 8);
    f.walze([x - 0.26, s * 0.63, h + 0.02], [x - 1.05, s * 0.72, h - 0.05], 0.1, 0.15, KLEID[2], 8);
  }
  f.kugel([x + 0.02, 0.27, h + 0.06], 0.045, T.gold, 8);
  f.quader({ x: x + 0.16, y: 0, l: 0.1, t: 0.14 }, h - 0.1, h + 0.04, T.weiss);
  for (let k = 0; k < 18; k++) {
    const p = (w) => [x + 0.55 + 0.72 * cos(w), 0, 0.72 + 0.72 * sin(w)];
    f.walze(p((k / 9) * PI), p(((k + 1) / 9) * PI), 0.06, 0.06, T.dunkel, 5, false);
  }
  return f;
}
/** Pult hinter der Scheibe der Bahn */
function pult() {
  const f = new Form(),
    v = ZUG.l / 2;
  f.quader({ x: v - 3.4, y: 0, l: 3.2, t: 4.6 }, 2.3, 3.75, T.dunkel);
  f.quader({ x: v - 1.2, y: 0, l: 1.6, t: 3.5 }, 2.3, 3.7, T.dunkel);
  f.quader({ x: v - 4.6, y: 0, l: 0.12, t: 1.8 }, 3.75, 4.2, T.glas);
  return f.fertig();
}
const mensch = (x, y, h) => {
  const f = new Form();
  sitzt(f, x, y, h, KLEID[2]);
  return f.fertig();
};
/**
 * Alles über ein Gefährt: teile = [{ form, von }] (Teil und sein Abstand hinter der Mitte des ersten), lang = Achsabstand für die
 * Neigung, sitz = [längs, quer, hoch] der Augen, weit = Abstand der Kamera außen, selbst = nur von außen zu sehen
 */
export const GEFAEHRT = {
  bus: () => ({
    teile: [{ form: kasten({ l: 25, b: 5.3, unten: 1.15, dach: 6.6, fenster: [2.75, 5.5], ton: farbe('#e7e3d4'), felder: 7, reihen: [-10.4, -7.8, -5.2, -2.6, 0, 2.6, 5.2], leute: [0, 3, 5, 8, 10, 13], rad: 1.05, achsen: [-8, 8] }).fertig(), von: 0 }], // prettier-ignore
    umriss: [25.6, 6],
    lang: 16,
    sitz: [8.4, 0.6, 4.35],
    weit: 78,
  }),
  shuttle: () => ({
    teile: [{ form: kasten({ l: 12, b: 4.4, unten: 0.95, dach: 5.4, fenster: [2.3, 4.6], ton: farbe('#dfe6df'), felder: 4, reihen: [-4.2, -1.6, 1], leute: [1, 2], rad: 0.85, achsen: [-3.9, 3.9] }).fertig(), von: 0 }], // prettier-ignore
    umriss: [12.6, 5],
    lang: 7.8,
    sitz: [2.7, 0.5, 3.45],
    weit: 48,
  }),
  auto: () => ({
    teile: [{ form: auto(farbe('#d9dde0'), false).fertig(), von: 0 }],
    umriss: [9.8, 4.6],
    lang: 5.8,
    sitz: [-0.25, -0.85, 2.5],
    selbst: mensch(-0.3, -0.85, 1.05),
    weit: 40,
  }),
  taxi: () => ({
    teile: [{ form: auto(farbe('#e3c56a'), true).fertig(), von: 0 }],
    umriss: [9.8, 4.6],
    lang: 5.8,
    sitz: [-0.25, 0.85, 2.5],
    selbst: mensch(-0.3, 0.85, 1.05),
    weit: 40,
  }),
  rad: (radform) => ({
    teile: [{ form: lenker().fertig(), von: 0, innen: true }],
    umriss: [3.6, 0.7],
    lang: 2.3,
    sitz: [-0.1, 0, 3.4],
    selbst: radform,
    weit: 24,
  }),
  bahn: () => ({
    teile: [
      { form: wagenform(true), von: 0 },
      { form: pult(), von: 0, innen: true },
      { form: wagenform(true), von: ZUG.l + ZUG.luecke, verkehrt: true },
    ],
    lang: 34,
    sitz: [ZUG.l / 2 - 8.6, 0, 5.8],
    weit: 190,
  }),
};
