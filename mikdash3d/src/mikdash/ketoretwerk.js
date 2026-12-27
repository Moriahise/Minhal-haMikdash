// Das Haus Awtinas am Werk: das Ketoret eines Jahres in zehn Schritten, vom Wiegen bis zu »fein vom Feinen« (Keritot 6a–b;
// Rambam, Klei HaMikdasch 2). Gebraucht von Tagesablauf, Rolle (daten/ketoret.js) und Lehrtafel (blutlehre.js).
// Belegt: in der Asara (Rambam 2:6; Raschi zu Keritot 6a), die elf Gewichte, die Reihenfolge, der Ruf, ein Mörser aus Kupfer
// »aus den Tagen Mosches« (Arachin 10b). Das Beit Awtinas selbst ist ein Obergemach, und die sind nicht geheiligt (Rambam,
// Beit HaBechira 6:7).
// ANNAHME: der Platz im Süden des Heichal, Tische, Waage, Bottiche, Schalen, drei Leute, Tag und Stunde, das Tempo. Was in
// Wahrheit Tage und Monate braucht, folgt hier gleich aufeinander.
import { GEWUERZE, WERKBEGINN, WERKER } from '../daten/ketoret.js';
import { addDays, tagesplan } from '../simulation/kalender.js';
import { planen, stelle } from './handlung.js';
import { HOEHE } from './masse.js';
import { BRONZE, F, GOLDM, HOLZ, KALK, MARMOR, SILBER, STOFF, WASSER } from './stoffe.js';
import { GERAETE, NORD, OST, SUED, WEST } from './szene.js';

const { sin, cos, min, max, floor, PI, sqrt } = Math,
  klemme = (v) => max(0, min(1, v)),
  weich = (u) => ((u = klemme(u)), u * u * (3 - 2 * u)),
  Z = HOEHE.kohanim;
/** Orte der Werkstatt in Ellen */
export const WERK = {
  mitte: [66, 119.5],
  tisch: [66, 113.2],
  tafel: Z + 1.62,
  reiben: [71.6, 118.4],
  wein: [74.4, 118.4],
  schalen: [63, 119.3],
  moerser: [66, 119.6],
  rand: Z + 1.52, // Rand des Mörsers
  trog: [59.6, 123.4],
  vorrat: [57.1, 123.3],
  tuch: [66, 126.2],
};
export const JE_GEWUERZ = 2.8; // Sekunden für ein Gewürz auf der Waage und im Mörser
const ELF = GEWUERZE.length,
  WIEGT = ELF * JE_GEWUERZ;

// ---------- Wer wann wo ----------
const HINEIN = [[98.6, 131], [80, 124], [76.8, 116.4], [66, 115.6], [66, 114.65]], // prettier-ignore
  AM_MOERSER = [66, 120.62],
  ZUM_MOERSER = [[70.4, 122.6], [66, 122.4], AM_MOERSER], // prettier-ignore
  AM_TROG = [59.6, 124.6];
const plaene = new Map();
/** Am Tag vor Jom Kippur nur die drei Mane: Zwei kommen, der eine stößt, der andere ruft; dauer = wie lange, in Sekunden */
function erewplan(ab, dauer) {
  const schluessel = `erew ${ab} ${dauer}`;
  if (plaene.has(schluessel)) return plaene.get(schluessel);
  const her = [[98.6, 131], [80, 124], [70.4, 122.6]], // prettier-ignore
    heim = [...her].reverse().concat([GERAETE]);
  const stoesst = planen(GERAETE, [
      { w: [...her, [66, 122.4], AM_MOERSER], v: 2.6, prop: 'gefaess' },
      { h: dauer, min: dauer, d: NORD, starr: true, clip: 'Stossen', prop: 'stoessel', n: 'feinst' },
      { h: 5, d: NORD, prop: undefined, n: 'fertig' },
      { w: [[66, 122.4], ...heim], v: 2.6, prop: 'gefaess' },
    ], ab), // prettier-ignore
    ruft = planen(GERAETE, [
      { w: [...her, [68.7, 120.2]], v: 2.6 },
      { b: stoesst.zeit.fertig, d: WEST, clip: 'Point', starr: true },
      { h: 1, d: WEST },
      { w: heim, v: 2.6 },
    ], ab + 3); // prettier-ignore
  const p = { leute: [stoesst, ruft], z: stoesst.zeit, dauer, ende: max(stoesst.ende, ruft.ende) };
  if (plaene.size > 20) plaene.clear();
  plaene.set(schluessel, p);
  return p;
}
/** Die Pläne der drei Leute; ab = Sekunde des Beginns */
export function werkplan(ab) {
  if (plaene.has(ab)) return plaene.get(ab);
  if (plaene.size > 20) plaene.clear();
  const arbeit = (n, h, clip = 'Work', mehr = {}) => ({ h, min: h, d: NORD, starr: true, clip, prop: undefined, n, ...mehr }), // prettier-ignore
    stossen = (n, h) => arbeit(n, h, 'Stossen', { prop: 'stoessel' }),
    geh = (...w) => ({ w, prop: undefined, v: 2.4 });
  const erster = planen(
    GERAETE,
    [
      { w: HINEIN, v: 2.6, prop: 'korb' },
      arbeit('heiligtum', 9, 'Point'),
      arbeit('wiegen', WIEGT + 1),
      geh([66, 116.2], [69.6, 116.6], [69.6, 120.3], [71.6, 119.8]),
      arbeit('abreiben', 11),
      geh([72, 121.6], [74.4, 121.6], [74.4, 119.8]),
      arbeit('einlegen', 7, 'Pour', { prop: 'wein', einmal: 5 }),
      geh([74.4, 121.8], ...ZUM_MOERSER),
      stossen('stossen', WIEGT + 2),
      geh([66, 122.4], [62.4, 125.4], AM_TROG),
      arbeit('mischen', 12),
      arbeit('zusaetze', 12),
      geh([59, 125.4], [57.1, 124.45]),
      arbeit('teilen', 12),
      geh([57.4, 126.4], [61.6, 128.4], [66, 127.65]),
      arbeit('ausbreiten', 16),
      geh([70.4, 127.8], ...ZUM_MOERSER),
      stossen('feinst', 18),
      { h: 5, d: NORD, prop: undefined, n: 'fertig' },
      { w: [[66, 122.4], [70.4, 122.6], [80, 124], [98.6, 131], GERAETE], v: 2.6 }, // prettier-ignore
    ],
    ab,
  );
  const z = erster.zeit,
    bis = (b, d, mehr) => ({ b, d, prop: undefined, ...mehr });
  const zweiter = planen(
    GERAETE,
    [
      { w: [[98.6, 131], [80, 124], [76.8, 117], [62.6, 116.4], [62.2, 115.2]], v: 2.7, prop: 'korb' }, // prettier-ignore
      bis(z.wiegen, OST),
      bis(z.wiegen + WIEGT + 1, NORD, { clip: 'Work' }),
      { h: 1.5, d: NORD, prop: 'korb', n: 'traegt' },
      { w: [[61.2, 116.6], [61.2, 119.3]], v: 1.8, prop: 'korb' }, // prettier-ignore
      { h: 1.5, d: OST, prop: 'korb', n: 'stellt' },
      bis(z.stossen, OST),
      bis(z.mischen - 8, OST, { clip: 'Work' }),
      { h: 1, d: OST, prop: 'korb', n: 'holt' },
      { w: [[60, 121.4]], prop: 'korb' },
      bis(z.mischen + 1, SUED, { prop: 'korb' }),
      bis(z.fertig + 2, SUED),
      { w: [[60, 117], [76.8, 117], [80, 124], [98.6, 131], GERAETE], v: 2.7 }, // prettier-ignore
    ],
    ab + 2.4,
  );
  const vorsteher = planen(
    GERAETE,
    [
      { w: [[98.6, 131], [80, 124], [76.8, 117.2], [69, 115.6]], v: 2.7 }, // prettier-ignore
      bis(z.stossen - 14, WEST),
      { w: [[69.4, 117], [68.7, 120.2]] }, // prettier-ignore
      bis(z.stossen, WEST),
      bis(z.stossen + WIEGT + 2, WEST, { clip: 'Point', starr: true }),
      bis(z.feinst, WEST),
      bis(z.feinst + 18, WEST, { clip: 'Point', starr: true }),
      { h: 3, d: WEST },
      { w: [[70.4, 122.6], [80, 124], [98.6, 131], GERAETE], v: 2.7 }, // prettier-ignore
    ],
    ab + 4.8,
  );
  const p = { leute: [erster, zweiter, vorsteher], z: { ...z, traegt: zweiter.zeit.traegt, stellt: zweiter.zeit.stellt, holt: zweiter.zeit.holt }, ende: max(zweiter.ende, vorsteher.ende, erster.ende) }; // prettier-ignore
  plaene.set(ab, p);
  return p;
}
export const WERKDAUER = werkplan(0).ende;

// ---------- Zeichnen ----------
const TON = '#b98a5c',
  MISCHUNG = '#8a5a35',
  LAUGE = '#c9c08a',
  WEIN = '#d8b75a';
/** Fester Streuwert je Körnchen */
const streu = (i, k = 0) => {
  const x = sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return x - floor(x);
};
/** Ein Häufchen Gewürz, ganz oder zerstoßen; r = Halbmesser, h = Höhe */
function haufen(m, g, x, y, z, r, h, fein = 0) {
  if (r < 0.02) return;
  m.ellipsoid(x, y, z, r, r, h, fein > 0.5 ? g.pulver : g.farbe, 12, 6, KALK);
  if (fein > 0.85) return;
  const n = 9;
  for (let i = 0; i < n; i++) {
    const a = i * 2.4,
      w = sqrt((i + 0.4) / n) * r * 0.85,
      px = x + cos(a) * w,
      py = y + sin(a) * w,
      pz = z + h * sqrt(max(0, 1 - (w / r) ** 2)) * 0.95,
      k = 1 - 0.7 * fein,
      d = streu(i, 1) * 6;
    if (g.form === 'harz')
      m.ellipsoid(px, py, pz, 0.05 * k, 0.042 * k, 0.038 * k, i % 3 ? g.farbe : g.pulver, 6, 4, KALK);
    else if (g.form === 'klaue') m.ellipsoid(px, py, pz, 0.075 * k, 0.05 * k, 0.018, i % 2 ? '#8f6a54' : g.farbe, 8, 4);
    else {
      const [l, dick] = { rinde: [0.13, 0.024], aehre: [0.1, 0.03], faden: [0.07, 0.008], wurzel: [0.08, 0.034] }[g.form]; // prettier-ignore
      m.beam([px - cos(d) * l * k, pz + 0.01, py - sin(d) * l * k], [px + cos(d) * l * k, pz + 0.03, py + sin(d) * l * k], dick, i % 2 ? g.farbe : g.pulver, 6); // prettier-ignore
    }
  }
}
const schale = (m, x, y, z, r = 0.3, farbe = F.silber, stoff = SILBER) => {
  m.cylinder(x, y, z, r * 0.55, 0.04, farbe, 14, r * 0.6, stoff);
  m.cylinder(x, y, z + 0.04, r * 0.6, 0.15, farbe, 18, r, stoff);
};
/** Pulver als Fläche mit Höhe: hoch(u, v) und farbe(u, v) für u, v von −1 bis 1; unter null liegt nichts */
function decke(m, x, y, z, bx, by, hoch, farbe, nu = 44, nv = 20) {
  const p = (i, j) => {
    const u = (2 * i) / nu - 1,
      v = (2 * j) / nv - 1;
    return [x + (u * bx) / 2, z + max(0, hoch(u, v)), y + (v * by) / 2];
  };
  for (let i = 0; i < nu; i++)
    for (let j = 0; j < nv; j++) {
      const u = (2 * i + 1) / nu - 1,
        v = (2 * j + 1) / nv - 1;
      if (hoch(u, v) <= 0) continue;
      const [a, b, c, d] = [p(i, j), p(i, j + 1), p(i + 1, j + 1), p(i + 1, j)],
        n = [(a[1] - d[1]) / (bx / nu), 1, (a[1] - b[1]) / (by / nv)],
        l = Math.hypot(...n);
      m.quad(a, b, c, d, farbe(u, v), KALK, n.map((q) => q / l)); // prettier-ignore
    }
}
const groesse = (g) => 0.12 + 0.13 * sqrt(g.mane / 70); // Halbmesser des Haufens: je schwerer, desto größer
function tisch(m, x, y, bx, by, h = 1.62) {
  m.box(x - bx / 2, y - by / 2, Z + h - 0.12, bx, by, 0.12, F.marmor, MARMOR);
  for (const a of [-1, 1]) m.box(x + a * (bx / 2 - 0.35) - 0.2, y - by / 2 + 0.15, Z, 0.4, by - 0.3, h - 0.12, F.marmor, MARMOR); // prettier-ignore
}
/** Balkenwaage; neigt: −1 = das Gewürz (links, Westen) liegt unten, 1 = das Gewicht */
function waage(m, neigt, g, menge) {
  const [x, y] = WERK.tisch,
    z = WERK.tafel,
    oben = z + 1.75,
    w = neigt * 0.13;
  m.cylinder(x, y, z, 0.3, 0.08, F.gold, 18, 0.26, GOLDM);
  m.cylinder(x, y, z + 0.08, 0.05, 1.7, F.gold, 10, 0.04, GOLDM);
  m.ellipsoid(x, y, oben + 0.06, 0.08, 0.08, 0.08, F.gold, 10, 6, GOLDM);
  const arm = (s) => [x + s * 1.15 * cos(w), oben - s * 1.15 * sin(w), y];
  m.beam(arm(-1), arm(1), 0.045, F.gold, 8, GOLDM);
  for (const s of [-1, 1]) {
    const [ax, az] = arm(s),
      unten = az - 1.25;
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * 2 * PI + 0.5;
      m.beam([ax, az, y], [ax + cos(a) * 0.36, unten + 0.06, y + sin(a) * 0.36], 0.009, F.gold, 4, GOLDM);
    }
    m.cylinder(ax, y, unten, 0.2, 0.07, F.gold, 18, 0.39, GOLDM);
    if (s < 0 && g) haufen(m, g, ax, y, unten + 0.07, 0.3 * sqrt(menge * (0.25 + 0.75 * (g.mane / 70))), 0.13 * menge + 0.02); // prettier-ignore
    // Gewichte aus Stein, je nach Mane mehr oder weniger
    if (s > 0 && g)
      for (let i = 0; i < (g.mane === 70 ? 4 : g.mane === 16 ? 2 : 1); i++)
        m.cylinder(ax + [-0.12, 0.12, 0, 0][i], y + [0.08, 0.08, -0.12, 0.05][i], unten + 0.07 + (i === 3 ? 0.14 : 0), 0.1 - (g.mane < 10 ? 0.03 : 0), 0.14, '#6f6a62', 12, 0.09 - (g.mane < 10 ? 0.03 : 0)); // prettier-ignore
  }
}
function bottich(m, [x, y], fluessig, stand) {
  m.cylinder(x, y, Z, 0.72, 1.12, TON, 22, 0.86);
  m.cylinder(x, y, Z + 1.12, 0.9, 0.08, '#a87c50', 22, 0.9);
  m.cylinder(x, y, Z + 1.201, 0.79, 0.006, '#5f452c', 22, 0.79);
  if (stand > 0) m.cylinder(x, y, Z + 1.208, 0.79 * min(1, 0.4 + stand), 0.008, fluessig, 22, 0.79 * min(1, 0.4 + stand), WASSER); // prettier-ignore
}
const klaue = (m, x, y, z, d, sauber) => {
  m.ellipsoid(x, y, z, 0.1 + 0.02 * sin(d), 0.075, 0.025, sauber ? '#d8b59a' : '#7d5f4b', 9, 4);
  m.ellipsoid(x + 0.03 * cos(d), y + 0.03 * sin(d), z + 0.018, 0.05, 0.04, 0.012, sauber ? '#ecd2bd' : '#93735c', 7, 4);
};
/** Der kupferne Mörser auf seinem Stein; inhalt = { farbe, stand 0–1, g, fein } */
function moerser(m, inhalt, schlag = 0) {
  const [x, y] = WERK.moerser;
  m.box(x - 0.62, y - 0.62, Z, 1.24, 1.24, 0.42, F.stein2);
  m.cylinder(x, y, Z + 0.42, 0.42, 0.14, F.bronze, 22, 0.32, BRONZE);
  m.cylinder(x, y, Z + 0.56, 0.32, 0.84, F.bronze, 24, 0.52, BRONZE);
  m.cylinder(x, y, Z + 1.4, 0.58, 0.12, '#b67c3f', 24, 0.58, BRONZE);
  m.cylinder(x, y, Z + 1.521, 0.47, 0.004, '#4a2f19', 24, 0.47);
  for (const s of [-1, 1]) m.ellipsoid(x + s * 0.55, y, Z + 1.14, 0.1, 0.05, 0.12, F.bronze, 10, 6, BRONZE);
  if (!inhalt) return;
  const { g, fein, stand = 1 } = inhalt;
  m.cylinder(x, y, Z + 1.526, 0.44 * stand, 0.006, g.pulver, 22, 0.44 * stand, KALK);
  if (fein < 0.85)
    for (let i = 0; i < 16; i++) {
      const a = i * 2.4 + floor(fein * 12) * 0.7,
        r = 0.4 * sqrt((i + 0.5) / 16) * stand,
        k = 1 - 0.8 * fein;
      m.ellipsoid(x + cos(a) * r, y + sin(a) * r, Z + 1.535 + 0.05 * schlag * streu(i), 0.055 * k, 0.045 * k, 0.03 * k, g.farbe, 6, 4, KALK); // prettier-ignore
    }
  // Staub, der beim Stoßen aufsteigt
  if (schlag > 0)
    for (let i = 0; i < 8; i++)
      m.ellipsoid(x + cos(i * 2.4) * 0.45, y + sin(i * 2.4) * 0.45, Z + 1.56 + 0.3 * schlag * streu(i, 3), 0.02, 0.02, 0.015, g.pulver, 4, 3); // prettier-ignore
}
const teil = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const PULVER = GEWUERZE.map((g) => teil(g.pulver));
const mische = (c1, c2, u) => {
  const b = teil(c2);
  return '#' + teil(c1).map((q, i) => Math.round(q + (b[i] - q) * u).toString(16).padStart(2, '0')).join(''); // prettier-ignore
};
/** Der Trog: eins nach dem anderen hinein, dann wird aus den elf Farben eine */
function trog(m, drin, gemischt, salz, voll) {
  const [x, y] = WERK.trog;
  m.box(x - 1.25, y - 0.62, Z, 2.5, 1.24, 0.95, F.stein2);
  m.box(x - 1.35, y - 0.72, Z + 0.95, 2.7, 1.44, 0.36, F.silber, SILBER);
  m.box(x - 1.24, y - 0.61, Z + 1.312, 2.48, 1.22, 0.004, '#777c82', SILBER);
  if (voll <= 0) return;
  // Elf Flecken, einer je Gewürz; beim Rühren wandern sie ineinander
  const ort = (n) => [((n % 4) - 1.5) * 0.52 + 0.26 * (floor(n / 4) % 2), (floor(n / 4) - 1) * 0.62];
  const welches = (u, v) => {
    let best = 0,
      nah = 9;
    for (let n = 0; n < ELF; n++) {
      const [a, b] = ort(n),
        d = Math.hypot(u - a + 0.12 * sin(v * 9 + n), (v - b) * 0.6);
      if (d < nah) [best, nah] = [n, d];
    }
    return best;
  };
  // Am Rand gehen die Farben ineinander über
  const bunt = (u, v) => {
    const c = [0, 0, 0];
    let summe = 0;
    for (let n = 0; n < max(1, drin); n++) {
      const [a, b] = ort(n),
        w = Math.exp(-30 * ((u - a + 0.12 * sin(v * 9 + n)) ** 2 + ((v - b) * 0.6) ** 2)) + 1e-9;
      PULVER[n].forEach((q, i) => (c[i] += q * w));
      summe += w;
    }
    return '#' + c.map((q) => Math.round(q / summe).toString(16).padStart(2, '0')).join(''); // prettier-ignore
  };
  decke(m, x, y, Z + 1.316, 2.4, 1.14,
    (u, v) => (welches(u, v) < drin ? voll * (0.1 + 0.05 * sin(u * 7 + 2 * v) * cos(v * 5) + 0.05 * (1 - u * u)) : 0),
    (u, v) => mische(bunt(u, v), MISCHUNG, weich(gemischt * 1.25 - 0.12 * (1 + sin(u * 8 + v * 5)))), 44, 20); // prettier-ignore
  if (salz > 0)
    for (let i = 0; i < 36 * salz; i++)
      m.ellipsoid(x + (streu(i, 9) - 0.5) * 2, y + (streu(i, 10) - 0.5) * 0.8, Z + 1.44, 0.02, 0.02, 0.014, i % 6 ? '#fbf9f2' : i % 12 ? '#6d7c46' : '#b8a68a', 4, 3); // prettier-ignore
}
/** Links das Gefäß für die Tage, rechts das kleine für Jom Kippur */
function vorrat(m, tage, jk) {
  const [x, y] = WERK.vorrat;
  tisch(m, x + 0.1, y, 2.2, 1.2, 0.8);
  const b = Z + 0.8;
  m.cylinder(x - 0.32, y, b, 0.34, 0.75, F.silber, 20, 0.5, SILBER);
  m.cylinder(x - 0.32, y, b + 0.751, 0.44, 0.004, '#565b61', 20, 0.44);
  if (tage > 0)
    m.ellipsoid(x - 0.32, y, b + 0.72, 0.44 * sqrt(tage), 0.44 * sqrt(tage), 0.14 * tage, MISCHUNG, 16, 6, KALK);
  m.cylinder(x + 0.72, y, b, 0.15, 0.36, F.gold, 16, 0.23, GOLDM);
  m.cylinder(x + 0.72, y, b + 0.361, 0.2, 0.004, '#6a4a16', 16, 0.2);
  if (jk > 0) m.ellipsoid(x + 0.72, y, b + 0.35, 0.19, 0.19, 0.07 * jk, MISCHUNG, 12, 5, KALK);
}
/** Sommer: dünn ausgebreitet; Regenzeit: zum Haufen geschoben */
function tuch(m, da, haeuft) {
  const [x, y] = WERK.tuch;
  m.box(x - 2.1, y - 0.95, Z + 0.62, 4.2, 1.9, 0.08, F.zeder, HOLZ);
  for (const a of [-1.9, 1.6]) m.box(x + a, y - 0.8, Z, 0.3, 1.6, 0.62, F.eiche, HOLZ);
  m.box(x - 1.95, y - 0.82, Z + 0.7, 3.9, 1.64, 0.015, '#f2ecdc', STOFF);
  if (da <= 0) return;
  const wellig = (u, v) => 0.012 * (sin(u * 13 + 3 * v) + cos(v * 9 - 4 * u));
  decke(m, x, y, Z + 0.717, 3.5, 1.42,
    (u, v) => {
      const flach = (u + 1) / 2 < da && Math.hypot(u, v) ** 4 < 1 + 0.4 * sin(u * 8 + v * 5) ? 0.045 + wellig(u, v) : 0,
        kegel = 0.52 * (1 - Math.hypot(u / 0.52, v / 0.86)) + wellig(u, v);
      return flach + (kegel - flach) * haeuft;
    },
    (u, v) => mische(MISCHUNG, '#a8784c', 0.3 + 0.25 * sin(u * 9 + 5 * v) * cos(v * 7 - u * 4)), 44, 20); // prettier-ignore
}

/** Was im Mörser gerade geschieht: das wievielte Gewürz und wie fein es ist */
const GROB = { ...GEWUERZE[0], farbe: '#7a4f2e', pulver: '#a57247' };
/** 1 = der Stößel trifft gerade auf */
const schlagJetzt = (t) => max(0, 1 - (((t % 1.6) / 1.6 + 0.14) % 1) * 4);
export function imMoerser(t, z) {
  if (t >= z.feinst) return { g: GROB, fein: 0.6 + 0.4 * klemme((t - z.feinst) / 16), stand: 0.6 }; // prettier-ignore
  const i = floor((t - z.stossen) / JE_GEWUERZ);
  if (i < 0 || i >= ELF) return null;
  return { g: GEWUERZE[i], i, fein: klemme(((t - z.stossen) / JE_GEWUERZ - i) * 1.25) };
}
/** Der Tag vor Jom Kippur: Mörser, Gefäß und Tuch, sonst nichts */
function nurFeinst(m, t, { leute, z, dauer }, setze) {
  leute.forEach((p, i) => setze(WERKER + i, stelle(p, t), { role: 'priest' }));
  const [x, y] = WERK.moerser,
    stoesst = t > z.feinst && t < z.fertig;
  if (t < z.feinst) moerser(m, null);
  else
    moerser(m, { g: GROB, fein: 0.6 + 0.4 * klemme((t - z.feinst) / dauer), stand: 0.6 }, stoesst ? schlagJetzt(t) : 0);
  if (stoesst) m.label('werk3', 'Erew Jom Kippur: fein vom Feinen', x, y, Z + 4.4, 'mikdash', 'altar');
}
const RUF = ['Hetew hadek', 'hadek hetew'];
/**
 * Die Werkstatt zur Sekunde t.
 * @param setze (id, stelle, o) => void zeichnet eine Figur, etwa male() aus szene.js
 */
export function werkstatt(m, t, ab, setze, erew = 0) {
  if (erew) return nurFeinst(m, t, erewplan(ab, erew), setze);
  const { leute, z } = werkplan(ab);
  leute.forEach((p, i) => setze(WERKER + i, stelle(p, t), { role: 'priest' }));
  const u = (n, dauer) => klemme((t - z[n]) / dauer),
    schild = (id, text, [x, y], hoch) => m.label('werk' + id, text, x, y, Z + hoch, 'mikdash', 'altar');

  // ---- Der Tisch mit den elf Gewürzen und der Waage ----
  const [tx, ty] = WERK.tisch;
  tisch(m, tx, ty, 14.6, 1.7);
  const n = floor((t - z.wiegen) / JE_GEWUERZ),
    s = (t - z.wiegen) / JE_GEWUERZ - n,
    wiegt = n >= 0 && n < ELF;
  GEWUERZE.forEach((g, i) => {
    const x = tx + (i < 6 ? -7 + i * 0.88 : -1.72 + i * 0.88 - (i > 5 ? 0.02 : 0)),
      r = groesse(g),
      weg = i < n || (i === n && s > 0.6);
    schale(m, x, ty - 0.42, WERK.tafel, 0.33);
    haufen(m, g, x, ty - 0.42, WERK.tafel + 0.16, r * (weg ? 0.75 : 1.08), 0.12);
    // Davor, was gewogen ist, bis man es zum Mörser trägt
    if (i < n && t < z.traegt) {
      schale(m, x, ty + 0.4, WERK.tafel, 0.29, F.gold, GOLDM);
      haufen(m, g, x, ty + 0.4, WERK.tafel + 0.15, r, 0.1);
    }
  });
  waage(m, wiegt ? 1 - weich(s * 1.7) + 0.12 * sin(s * 14) * max(0, 1 - s) : 0.02 * sin(t), wiegt ? GEWUERZE[n] : null, wiegt ? weich(s * 1.7) : 0); // prettier-ignore
  if (wiegt) schild(0, `${GEWUERZE[n].name} · ${GEWUERZE[n].mane} Mane`, WERK.tisch, 4.1);

  // ---- Die Ziporen: abreiben, dann einlegen ----
  const rein = u('abreiben', 10),
    gelegt = t > z.einlegen - 2,
    fertigEin = t > z.stossen;
  bottich(m, WERK.reiben, LAUGE, 1);
  bottich(m, WERK.wein, WEIN, u('einlegen', 5) > 0.3 ? klemme((u('einlegen', 5) - 0.3) * 1.8) : 0);
  if (!fertigEin && t > z.wiegen + 2 * JE_GEWUERZ) {
    const [bx, by] = gelegt ? WERK.wein : WERK.reiben;
    for (let i = 0; i < 22; i++) {
      const a = i * 2.4 + (t > z.abreiben && !gelegt ? 0.12 * sin(t * 5 + i) : 0),
        r = 0.66 * sqrt((i + 0.5) / 22);
      klaue(m, bx + cos(a) * r, by + sin(a) * r, Z + 1.222 + 0.02 * streu(i), i * 1.7, i / 22 < rein);
    }
  }
  if (t > z.abreiben && t < z.abreiben + 11) schild(1, 'Borit Karschina: abreiben', WERK.reiben, 3.1);
  if (t > z.einlegen && t < z.einlegen + 7) schild(2, 'Jein Kafrisin: einlegen', WERK.wein, 3.1);

  // ---- Mörser, daneben die elf Schalen ----
  const im = imMoerser(t, z),
    schlag = im && (t < z.stossen + WIEGT || t > z.feinst) && t < z.feinst + 18 ? schlagJetzt(t) : 0; // prettier-ignore
  moerser(m, im, schlag);
  const [sx, sy] = WERK.schalen;
  tisch(m, sx, sy, 1.5, 3.7, 1.1);
  if (t > z.stellt)
    GEWUERZE.forEach((g, i) => {
      const x = sx + (i % 2 ? 0.36 : -0.36),
        y = sy - 1.55 + floor(i / 2) * 0.62,
        leer = im?.i === i || t > z.holt;
      schale(m, x, y, Z + 1.1, 0.27, F.gold, GOLDM);
      if (!leer) haufen(m, g, x, y, Z + 1.24, groesse(g) * 0.92, 0.1, im?.i > i || t > z.stossen + WIEGT ? 1 : 0);
    });
  if (im && t < z.stossen + WIEGT) schild(3, `${im.g.name}: »${RUF[floor(t / 1.6) % 2]}«`, WERK.moerser, 4.4);
  if (t > z.feinst && t < z.feinst + 18) schild(3, 'Erew Jom Kippur: fein vom Feinen', WERK.moerser, 4.4);

  // ---- Trog, Zusätze, Vorrat, Tuch ----
  const drin = floor(u('mischen', 5) * (ELF + 0.99)),
    raus = u('teilen', 10);
  trog(m, t > z.mischen ? drin : 0, u('mischen', 11), u('zusaetze', 9), t > z.mischen ? 1 - raus : 0);
  const [gx, gy] = [WERK.trog[0] + 2.15, WERK.trog[1]];
  tisch(m, gx, gy, 0.9, 1.9, 1.1);
  [
    ['#fbf9f2', 1],
    ['#6d7c46', 0.55],
    ['#b8a68a', 0.55],
  ].forEach(([farbe, k], i) => {
    // prettier-ignore
    schale(m, gx, gy - 0.6 + i * 0.6, Z + 1.1, 0.25);
    const da = 1 - 0.85 * klemme(u('zusaetze', 9) * 3 - i);
    m.ellipsoid(
      gx,
      gy - 0.6 + i * 0.6,
      Z + 1.25,
      0.19 * k * sqrt(da),
      0.19 * k * sqrt(da),
      0.07 * k * da,
      farbe,
      10,
      5,
    );
  });
  vorrat(m, klemme(raus * 1.4) * (t > z.ausbreiten ? 1 - 0.7 * u('ausbreiten', 5) : 1), t < z.feinst ? klemme(raus * 3 - 2) : 0); // prettier-ignore
  tuch(m, u('ausbreiten', 5), u('ausbreiten', 15) > 0.55 ? weich((u('ausbreiten', 15) - 0.55) / 0.4) : 0);
  if (t > z.mischen && t < z.zusaetze) schild(4, 'alle elf zusammen', WERK.trog, 3.3);
  if (t > z.zusaetze && t < z.zusaetze + 12)
    schild(4, ['Salz aus Sedom · ein Viertel Kab', 'Kipat HaJarden · ein wenig', 'Maale Aschan · ein wenig'][min(2, floor(u('zusaetze', 9) * 3))], WERK.trog, 3.3); // prettier-ignore
  if (t > z.teilen && t < z.teilen + 12) schild(5, raus < 0.67 ? '365 Mane für die Tage' : '3 Mane für Jom Kippur', WERK.vorrat, 3.3); // prettier-ignore
  if (t > z.ausbreiten && t < z.ausbreiten + 16)
    schild(6, u('ausbreiten', 15) < 0.5 ? 'im Sommer ausgebreitet' : 'in der Regenzeit gehäuft', WERK.tuch, 2.6);
}

// ---------- Wann im Jahr ----------
const frei = (iso) => {
  const { fest } = tagesplan(iso);
  return !fest.shabbat && !fest.yomTov;
};
/**
 * »Jedes Jahr« (Rambam 2:1) aus der neuen Teruma, die mit Rosch Chodesch Nissan beginnt (Schekalim 4:5). ANNAHME: am ersten
 * Werktag danach, und am Tag vor Jom Kippur nur das Letzte.
 */
export function werktag(iso) {
  const { heb } = tagesplan(iso);
  if (heb.month === 'Tishri' && heb.day === 9) return 'erew';
  if (heb.month !== 'Nisan' || heb.day < 2 || heb.day > 4 || !frei(iso)) return null;
  for (let d = heb.day - 1; d >= 2; d--) if (frei(addDays(iso, d - heb.day))) return null;
  return 'jahr';
}
const STUNDEN = 2.4; // so lange sieht man sie an diesem Tag arbeiten, Gang für Gang
/**
 * Der Gang, der zur Sekunde t läuft: { ab, erew } für werkstatt(), oder null; f = Bildsekunden je Stunde.
 * mit = jemand geht die Schritte selbst.
 */
export function werkgang(iso, t, f, mit) {
  const los = WERKBEGINN * f;
  if (t < los) return null;
  if (mit) return t < los + WERKDAUER + 600 ? { ab: los, erew: 0 } : null;
  const art = werktag(iso);
  if (art === 'erew') return t < erewplan(los, f).ende ? { ab: los, erew: f } : null; // eine Stunde lang
  const g = floor((t - los) / WERKDAUER);
  return art && g * WERKDAUER < STUNDEN * f ? { ab: los + g * WERKDAUER, erew: 0 } : null;
}
