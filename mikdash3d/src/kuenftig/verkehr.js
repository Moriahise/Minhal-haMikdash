// Wer in der künftigen Stadt unterwegs ist: elektrische Bahnen, Busse, Wagen und Räder, dazu Menschen zu Fuß.
// Reine Rechnung: Ort und Richtung folgen allein aus der Zeit. Alle fahren auf einer grünen Welle: Wer von Norden nach
// Süden fährt, kreuzt zu anderen Zeiten als wer von Osten nach Westen fährt; darum begegnet sich nie etwas im Weg.
import { HALB, TORACHSEN } from './masse.js';
import { FELD, STRASSE } from './plan.js';

export const TEMPO = 24; // Ellen je Sekunde: rund 41 km/h; Räder ein Drittel davon
const WEITE = HALB + 3000, // so weit vor die Tore reicht die gezeichnete Fahrt
  UMLAUF = 2 * WEITE;
/** Länge, Breite und Höhe in Ellen */
export const FAHRZEUG = {
  bahn: { name: 'Stadtbahn', l: 75, b: 5.6, h: 7.4 },
  bus: { name: 'Bus', l: 25, b: 5.3, h: 6.6 },
  wagen: { name: 'Wagen', l: 8.6, b: 3.8, h: 3.3 },
  liefer: { name: 'Lieferwagen', l: 11.5, b: 4.2, h: 5 },
  rad: { name: 'Fahrrad', l: 3.8, b: 1.2, h: 3.7 },
};
// [Art, Abstand von der Straßenmitte, Augenblick im Umlauf der Welle 0 … 0,42]
const TORSTRASSE = [
  ['bahn', 5, 0.21],
  ['wagen', 15, 0.02],
  ['wagen', 15, 0.09],
  ['liefer', 15, 0.24],
  ['wagen', 15, 0.33],
  ['bus', 24, 0.12],
  ['wagen', 24, 0.28],
  ['liefer', 24, 0.38],
  ['rad', 34, 0.04],
  ['rad', 34, 0.07],
  ['rad', 34, 0.19],
  ['rad', 34, 0.31],
  ['rad', 34, 0.36],
];
const RINGSTRASSE = [
  ['bus', 5, 0.2],
  ['wagen', 5, 0.05],
  ['liefer', 5, 0.33],
  ['rad', 13.5, 0.1],
  ['rad', 13.5, 0.27],
];
export const GRENZEN = Array.from({ length: 8 }, (_, i) => (i + 1) * FELD - HALB); // zwischen den Vierteln
const LINIEN = [
  ...TORACHSEN.flatMap((a) => [
    { quer: false, a, welle: 0, spuren: TORSTRASSE, tor: true },
    { quer: true, a, welle: 0.5, spuren: TORSTRASSE, tor: true },
  ]),
  ...GRENZEN.flatMap((a) => [
    { quer: false, a, welle: 0.5, spuren: RINGSTRASSE },
    { quer: true, a, welle: 0, spuren: RINGSTRASSE },
  ]),
];
const rest = (a, b) => ((a % b) + b) % b;

/** Alles, was zur Zeit t (Sekunden) im Umkreis r um (x, y) fährt: [{ art, x, y, w }]; w = Fahrtrichtung */
export function fahrende(t, x, y, r) {
  const aus = [];
  for (const { quer, a, welle, spuren, tor } of LINIEN) {
    const [nah, laengs] = quer ? [y, x] : [x, y];
    if (Math.abs(a - nah) > r + 50) continue;
    const ende = tor ? WEITE : HALB - 40;
    for (const [art, weg, phi] of spuren)
      for (const hin of [1, -1]) {
        const rad = art === 'rad',
          v = rad ? TEMPO / 3 : TEMPO,
          // Bei jedem Vielfachen von FELD kommt es im Augenblick welle + phi an.
          start = (-(welle + phi) * FELD) / (rad ? 3 : 1);
        for (let k = 0; k < UMLAUF / FELD; k++) {
          const u = rest(start + k * FELD + v * t + WEITE, UMLAUF) - WEITE,
            s = u * hin;
          if (Math.abs(s) > ende || Math.abs(s - laengs) > r) continue;
          // Rechtsverkehr: Wer nach Osten fährt, fährt im Süden der Mitte, wer nach Süden fährt, im Westen.
          aus.push(
            quer
              ? { art, x: s, y: a + weg * hin, w: hin > 0 ? 0 : Math.PI }
              : { art, x: a - weg * hin, y: s, w: (hin * Math.PI) / 2 },
          );
        }
      }
  }
  return aus;
}

const zufall = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const pendel = (s, l) => {
  const u = rest(s, 2 * l);
  return u < l ? [u, 1] : [2 * l - u, -1];
};
/**
 * Menschen im Viertel v zur Zeit t, in Stadtkoordinaten: [{ x, y, w, geht, art: 'gross'|'kind'|'alt', farbe }].
 * Werktags gehen sie auf den Fußwegen; am Schabbat gehört ihnen die ganze Straße.
 */
export function menschen(v, plan, aus, t, schabbat) {
  const reihe = [],
    n = schabbat ? 190 : 110;
  for (let i = 0; i < n; i++) {
    const z = (j) => zufall(v.i * 1013 + i * 17 + j),
      achse = i % 4,
      breit = plan.tor.includes(achse % 2 ? 'y' : 'x'),
      halb = (breit ? STRASSE.tor : STRASSE.achse) / 2,
      [u, hin] = pendel(z(1) * 2300 + t * (2 + z(2) * 1.3), 1180),
      quer = breit && !schabbat ? halb - 2 - z(3) * 6 : (z(3) * 2 - 1) * (halb - 3),
      seite = breit && !schabbat && i % 8 > 3 ? -1 : 1,
      w = (achse * Math.PI) / 2,
      [c, s] = [Math.round(Math.cos(w)), Math.round(Math.sin(w))],
      [a, b] = [(230 + u) * c - quer * seite * s, (230 + u) * s + quer * seite * c],
      [x, y] = aus(v, a, b),
      [px, py] = aus(v, a + c * hin, b + s * hin);
    reihe.push({ x, y, w: Math.atan2(py - y, px - x), geht: true, art: z(4) < 0.16 ? 'kind' : 'gross', farbe: z(5) });
  }
  // »Greise und Greisinnen sitzen auf den Plätzen, und die Plätze sind voll spielender Kinder« (Secharja 8:4–5)
  for (const block of plan.bloecke) {
    if (block.zone !== 'platz') continue;
    const mitte = block.p.reduce((q, p) => [q[0] + p[0] / block.p.length, q[1] + p[1] / block.p.length], [0, 0]);
    for (let i = 0; i < 26; i++) {
      const z = (j) => zufall(v.i * 733 + i * 29 + block.sektor * 7 + j),
        kind = i < 18,
        r = kind ? 6 + z(1) * 34 : 52,
        w = kind ? z(2) * 6.3 + ((i % 2 ? 1 : -1) * t * 5) / r : (i / 8) * 6.3,
        [x, y] = aus(v, mitte[0] + r * Math.cos(w), mitte[1] + r * Math.sin(w)),
        [px, py] = kind
          ? aus(v, mitte[0] + r * Math.cos(w + (i % 2 ? 0.1 : -0.1)), mitte[1] + r * Math.sin(w + (i % 2 ? 0.1 : -0.1)))
          : aus(v, mitte[0], mitte[1]);
      reihe.push({ x, y, w: Math.atan2(py - y, px - x), geht: kind, art: kind ? 'kind' : 'alt', farbe: z(5) });
    }
  }
  return reihe;
}
