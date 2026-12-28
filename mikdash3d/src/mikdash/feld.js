// Das Gerstenfeld für den Omer im Tal des Kidron, östlich des Berges.
//
// Belegt:
// - »Woher brachte man ihn? Vom Tal Bet Mikla im Nachal Kidron. Es war ungefähr drei Sea groß, die Sonne ging darauf auf und
//   darüber unter. Die eine Hälfte war gepflügt, die andere besät« (Tosefta Menachot 10:5–6; Rambam, Temidin 7:10).
// - »Die Mizwa des Omer ist, ihn aus der Nähe zu bringen« (Menachot 10:2).
// - Die Boten des Beit Din binden am Tag vor dem Fest Büschel an, während sie noch in der Erde stehen, damit es leicht zu
//   schneiden ist (10:3).
// ANNAHME: die Stelle im Tal, Umriss und Rain; welche Hälfte besät ist (im Jahr darauf die andere); wie viele Büschel. Ein
// Feld von drei Bet Sea hat 7500 Ellen im Geviert (ein Bet Sea ist 50 auf 50, Eruwin 23b).
import { sunlight } from '../simulation/tagesablauf.js';
import { heb } from '../simulation/kalender.js';
import { talboden } from './masse.js';
import { BODEN } from './stoffe.js';

/** Umriss in Ellen; der Rain liegt zwischen den beiden Hälften und ringsum */
export const FELD = { x0: 560, x1: 622, saat: [146, 206], rain: 214, brache: [214, 274] };
const { floor, sin, min, max } = Math,
  RAND = 7;
/** Hier wachsen keine Bäume */
export const freiFuersFeld = (x, y) => x > FELD.x0 - 26 && x < FELD.x1 + 14 && y > FELD.saat[0] - 14 && y < 392 && (y < FELD.brache[1] + 12 || x < FELD.x0 + 12); // prettier-ignore

const streu = (i, k = 0) => {
  const x = sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return x - floor(x);
};
/** Erde der beiden Hälften: rechts und links des Rains Furchen von Westen nach Osten */
export function baueFeld(m) {
  const flaeche = (x0, x1, y0, y1, dy, hoch, farbe) => {
    const nx = Math.round((x1 - x0) / 5),
      ny = Math.round((y1 - y0) / dy),
      P = (i, j) => {
        const x = x0 + ((x1 - x0) * i) / nx,
          y = y0 + ((y1 - y0) * j) / ny;
        return [x, talboden(x, y) + 0.12 + (j % 2 ? hoch : 0), y];
      };
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        const s = (hoch / dy) * (j % 2 ? 1 : -1),
          l = Math.hypot(1, s);
        m.quad(P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), farbe(i, j), BODEN, [0, 1 / l, s / l]);
      }
  };
  const { x0, x1, saat, rain, brache } = FELD,
    erde = ['#8f6f4a', '#86663f', '#957650'];
  flaeche(x0, x1, ...brache, 0.9, 0.3, (i, j) => erde[floor(streu(i, j) * 3)]);
  flaeche(x0, x1, ...saat, 1.5, 0.1, (i, j) => ['#a98d5e', '#a08455'][(i + j) % 2]);
  // Rain und Weg: festgetretene Erde
  const weg = () => '#c9b78c';
  flaeche(x0, x1, saat[1], rain, 2, 0, weg);
  flaeche(x0 - RAND, x0, saat[0], brache[1], 2, 0, weg);
}

/** Drei schneiden, jeder an vier Büscheln; Ort des Büschels k von Schnitter i */
export const SCHNITTER = [579, 588, 597];
export const BUESCHEL = 4;
export const bueschel = (i, k) => [SCHNITTER[i] + (k - 1.5) * 1.15, FELD.saat[1] - 1.1];

const FLECK = 2;
let halme = null; // stehen in jedem Bild gleich
function saatfeld() {
  if (halme) return halme;
  halme = [];
  const { x0, x1, saat } = FELD,
    nx = floor((x1 - x0) / FLECK),
    ny = floor((saat[1] - saat[0]) / FLECK);
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const n = j * nx + i,
        x = x0 + (i + 0.5) * FLECK + (streu(n, 1) - 0.5) * 0.5,
        y = saat[0] + (j + 0.5) * FLECK + (streu(n, 2) - 0.5) * 0.4;
      if (y > saat[1] - 2.6 && SCHNITTER.some((s) => Math.abs(x - s) < 3.2)) continue; // hier stehen die Büschel
      halme.push({ art: 'gerste', x, y, z: talboden(x, y) + 0.05, seed: n, k: 0.92 + streu(n, 3) * 0.2 });
    }
  return halme;
}
/**
 * Was auf dem Feld steht. weg(i, k) = der Schnitter i hat das Büschel k schon geschnitten. Gezeigt im Nissan, wenn die Gerste
 * reif ist; gebunden sind die Büschel vom Tag vor dem Fest an.
 */
export function zeigeFeld(m, iso, weg) {
  const { month, day } = heb(iso);
  if (month !== 'Nisan') return;
  let fort = 0;
  for (const h of saatfeld()) m.fuege('baeume', h);
  for (let i = 0; i < 3; i++)
    for (let k = 0; k < BUESCHEL; k++) {
      const [x, y] = bueschel(i, k),
        ab = day >= 14 && weg(i, k),
        z = talboden(x, y) + 0.08;
      if (ab) fort++;
      m.fuege('baeume', { art: ab ? 'stoppel' : day >= 14 ? 'bueschel' : 'gerste', x, y, z, seed: i * 7 + k, k: day >= 14 ? 1 : 0.6, stand: fort + day }); // prettier-ignore
    }
}
/** Ob die Büschel zu dieser Stunde schon geschnitten sind, wenn man den Schnitt selbst nicht zeigt */
export function istGeschnitten(iso, h) {
  const { day } = heb(iso);
  return day > 15 || (day === 15 && h > sunlight(iso).set + 1.2);
}
/** Eine geschnittene Garbe, liegend; d = Richtung der Ähren */
export function garbe(m, x, y, z, d, k = 1) {
  const c = Math.cos(d),
    s = sin(d);
  for (let i = 0; i < 11; i++) {
    const q = (streu(i, 5) - 0.5) * 0.34 * k,
      h = 0.05 + streu(i, 6) * 0.2 * k,
      r = (streu(i, 7) - 0.5) * 0.5 * k,
      P = (l, quer) => [x + s * l + c * quer, z + h + 0.02 * l, y + c * l - s * quer];
    m.beam(P(-0.75 * k, q), P(0.55 * k, q + r * 0.3), 0.022 * k, i % 2 ? '#d2b063' : '#c29c4c', 4);
    m.beam(P(0.55 * k, q + r * 0.3), P(0.98 * k, q + r * 0.7), 0.05 * k, '#d9b45c', 5);
  }
  m.beam([x - c * 0.2 * k, z + 0.16 * k, y + s * 0.2 * k], [x + c * 0.2 * k, z + 0.16 * k, y - s * 0.2 * k], 0.13 * k, '#a8843f', 7); // prettier-ignore
}
/** Korb (Kuppa) am Boden; voll 0 … 1 = wie viele Garben darin liegen */
export function kuppa(m, x, y, z, voll = 0) {
  m.cylinder(x, y, z, 0.5, 0.66, '#b08a52', 16, 0.66);
  m.cylinder(x, y, z + 0.62, 0.7, 0.08, '#9a7541', 16, 0.7);
  m.cylinder(x, y, z + 0.701, 0.6, 0.004, '#5b452b', 16, 0.6);
  const n = Math.round(min(1, max(0, voll)) * 4);
  for (let i = 0; i < n; i++) garbe(m, x + (i - 1.5) * 0.2, y, z + 0.62 + (i % 2) * 0.1, i % 2 ? 0.25 : -0.2, 0.85);
}
