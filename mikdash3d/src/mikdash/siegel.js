// Siegel und Kasse (Schekalim 5:3–5; Rambam, Klei HaMikdasch 7:10–13): Am Tag zahlt man bei Jochanan die Begleitopfer und
// bekommt ein Siegel; Achija gibt dafür Mehl, Öl und Wein. »Am Abend kommen sie zueinander«: Achija legt die Siegel vor,
// Jochanan legt das Geld dagegen. Bleibt etwas übrig, gehört es dem Heiligtum; fehlt etwas, zahlt Jochanan aus Eigenem.
// ANNAHME: der Platz in der Halle beim Osttor, die Tische, Form und Farbe der Siegel, Zahl der Käufer, Stunde und Tempo.
import { addDays } from '../simulation/kalender.js';
import { hoehe, planen, stelle, zufall } from './handlung.js';
import { CHULDA_O, HEREIN, HERUM, INS_OSTTOR, NORD, SUED, T, WEST, m, male, max, min, reihe, strom } from './szene.js';
import { krug } from './unterkunft.js';

const { ceil, floor } = Math;
/** Mitte der beiden Tische, am Rand der Halle; Käufer stehen im Süden, die beiden im Norden */
export const SIEGELTISCH = [376.5, 115];
const [X, Y] = SIEGELTISCH,
  JOCHANAN = [X - 2.6, Y - 1.7],
  ACHIJA = [X + 2.6, Y - 1.7],
  TAFEL = 1.64, // Höhe der Tischplatte
  FARBEN = ['#c8a04a', '#b9bcc0', '#8c5a3a', '#7a4b6a'];
/** Die vier Aufschriften (Schekalim 5:3) */
export const SIEGEL = ['עֵגֶל', 'זָכָר', 'גְּדִי', 'חוֹטֵא'];

/** Die Tische; ware = es liegt etwas darauf: Siegel in vier Arten, Öl, Wein und Mehl */
function zeichneTische(ware) {
  const z = hoehe(X, Y);
  for (const dx of [-2.6, 2.6]) {
    m.box(X + dx - 1.3, Y - 0.7, z + 1.5, 2.6, 1.4, 0.14, '#7b5836', 0);
    for (const a of [-1.1, 1]) m.box(X + dx + a, Y - 0.5, z, 0.16, 1, 1.5, '#5a3f27', 0);
  }
  if (!ware) return;
  FARBEN.forEach((farbe, i) => m.cylinder(X - 3.4 + i * 0.5, Y - 0.35, z + TAFEL, 0.16, 0.2, farbe, 12));
  krug(m, X + 1.9, Y, z + TAFEL, 0.7, '#8d8f58');
  krug(m, X + 2.7, Y, z + TAFEL, 0.75, '#7a3040');
  m.cylinder(X + 3.4, Y, z + TAFEL, 0.26, 0.22, '#a98555', 14, 0.36);
  m.ellipsoid(X + 3.4, Y, z + 1.86, 0.33, 0.33, 0.11, '#f3ead0', 12, 5);
}
/** Das Siegel, das man im Fahrplan selbst bekommt (opfergang.js) */
export function zeichneMeinSiegel(netz, i) {
  const [x, y, z] = [X - 3.4 + i * 0.5, Y + 0.45, hoehe(X, Y)];
  netz.cylinder(x, y, z + TAFEL, 0.2, 0.05, FARBEN[i], 12);
  netz.label('siegel', `Siegel »${SIEGEL[i]}«`, x, y, z + 2.5, 'mikdash', 'altar');
}

/** Was der Tag ergab: Zahl der Siegel und das Geld dagegen, +1 übrig, −1 zu wenig. Welcher Tag wie ausgeht: Annahme. */
export function abrechnung(iso) {
  const tag = Date.parse(`${addDays(iso, 0)}T00:00:00Z`) / 864e5,
    siegel = 9 + floor(zufall(tag, 5) * 5);
  return { siegel, rest: [0, 1, 0, -1][floor(zufall(tag, 6) * 4)] };
}
const TAKT = 1.2; // Sekunden je Siegel und je Münze
/** Wann die beiden abends beginnen; eine knappe halbe Stunde später schließen die Tore */
export const abendbeginn = (nacht) => nacht - 1500;

/**
 * Der Tag der beiden. ab = sie kommen; verkauf = [von, bis] der Korbanot der Einzelnen; nacht = die Tore schließen.
 * kaeufer = false, solange jemand selbst den Fahrplan geht und an den Tischen steht.
 */
export function siegelkasse(ab, verkauf, nacht, iso, kaeufer = true) {
  const abend = abendbeginn(nacht),
    { siegel: n, rest } = abrechnung(iso),
    herein = [...HEREIN.slice(0, -1), [385, 340], [385, 111]],
    heim = [[X, 107], ...HERUM];
  const plan = (start, id) =>
    planen(
      CHULDA_O,
      id
        ? [
            { w: [...herein, start], v: 2.6 },
            { b: abend, d: SUED, n: 'da' },
            { w: [[X - 0.4, Y - 1.7], [X - 0.4, Y]], prop: 'korb' }, // prettier-ignore
            { h: 2, d: WEST, prop: 'korb' },
            { h: n * TAKT + 1, min: n * TAKT, d: WEST, clip: 'Work', prop: undefined, n: 'legt' },
            { h: n * TAKT + 14, min: n * TAKT, d: WEST, n: 'wartet' },
            { h: 7, d: WEST, clip: 'Work', n: 'nimmt' },
            { h: 3, d: WEST, prop: 'korb' },
            { w: [[X - 0.4, Y - 1.7], ...heim], v: 2.5, prop: 'korb', n: 'geht' }, // prettier-ignore
          ]
        : [
            { w: [...herein, start], v: 2.6 },
            { b: abend, d: SUED, n: 'da' },
            { h: 15 + n * TAKT, min: 10, d: SUED },
            { h: n * TAKT + 9, d: SUED, clip: 'Work', n: 'zaehlt' },
            { h: 14, d: SUED },
            { w: heim, v: 2.5 }, // prettier-ignore
          ],
      ab + id * 3,
    );
  const plaene = [plan(JOCHANAN, 0), plan(ACHIJA, 1)],
    Z = { ...plaene[0].zeit, ...plaene[1].zeit },
    bedient = [false, false];
  if (kaeufer) einkauf(verkauf, bedient);
  plaene.forEach((g, i) => {
    const p = stelle(g, T);
    if (!p) return;
    if (p.s.b && bedient[i]) p.s = { ...p.s, clip: 'Work' };
    male(3980 + i, p, { role: 'levi' });
  });
  zeichneTische(T > plaene[1].zeit.da && T < Z.geht);
  if (T > Z.legt && T < Z.geht) gegenrechnen(n, rest, Z);
}
/** Achijas Siegel in einer Reihe, davor je ein Häufchen Münzen; am Ende der Reihe sieht man, ob es aufgeht. */
function gegenrechnen(n, rest, Z) {
  const z = hoehe(X, Y) + TAFEL,
    x = (i) => X - 3.75 + i * 0.165,
    liegen = min(n, ceil((T - Z.legt) / TAKT)),
    muenzen = T < Z.zaehlt ? 0 : ceil((T - Z.zaehlt) / TAKT),
    weg = T > Z.nimmt + 4;
  if (!weg) reihe(liegen, (i) => m.cylinder(x(i), Y + 0.42, z, 0.07, 0.035, FARBEN[[0, 2, 2, 1, 2, 3][i % 6]], 10));
  // Fehlt Geld, legt Jochanan das Letzte nach einer Pause aus Eigenem dazu.
  const eigen = rest < 0 && T > Z.zaehlt + n * TAKT + 5 ? 1 : 0,
    zahl = min(n + rest, muenzen) + eigen;
  reihe(max(0, zahl), (i) => {
    if (weg && i < n) return;
    for (let k = 0; k < 3; k++) m.cylinder(x(i), Y + 0.18, z + k * 0.03, 0.06, 0.026, '#c3c7cb', 10);
  });
}
/** Wer Nesachim braucht: erst zu Jochanan, dann zu Achija, dann mit dem Gefäß hinein (Schekalim 5:4). */
function einkauf([ab, bis], bedient) {
  const herein = [...HEREIN.slice(0, -1), [371, 340], [374, Y + 3]],
    versetzt = (um) => INS_OSTTOR.slice(1).map(([x, y]) => [x, y + um]), // links hinein, rechts heraus: Niemand geht durch den anderen
    hinein = [[371.4, Y + 3], [368, 90], [366, 69.2], ...versetzt(1.7), [184, 69], [176.7, 84]], // prettier-ignore
    heraus = [[184, 66], ...versetzt(-1.7).reverse(), [366, 60], ...HERUM],
    schritte = [
      { w: [...herein, [X - 2.6, Y + 1.8]], v: 2.6 },
      { h: 12, d: NORD, n: 'zahlt' },
      { w: [[X + 2.6, Y + 1.8]] },
      { h: 14, d: NORD, n: 'tauscht' },
      { w: hinein, v: 2.4, prop: 'gefaess' },
      { h: 25, d: WEST, prop: 'gefaess' },
      { h: 60, d: WEST },
      { w: heraus, v: 2.6 },
    ],
    dauer = planen(CHULDA_O, schritte, 0).ende;
  strom(ab, bis, 210, dauer, (j, t0) => {
    const g = planen(CHULDA_O, schritte, t0),
      p = stelle(g, T);
    if (T > g.zeit.zahlt && T < g.zeit.zahlt + 12) bedient[0] = true;
    if (T > g.zeit.tauscht && T < g.zeit.tauscht + 14) bedient[1] = true;
    male(3984 + (j % 10), p, { role: 'visitor', frau: false });
  });
}
