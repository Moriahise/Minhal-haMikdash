// Die Hebe (Jecheskel 45:1–8; 48:8–22): Berg des Hauses, Schiloach, Übergang für die rote Kuh, Städte der Kohanim und
// der Leviim, die Wege dazwischen und die Höhe des Bodens. Reine Rechnung in Ellen; x = Osten, y = Süden, h = Höhe.
//
// Belegt: der Berg 500 Ruten im Geviert, »sehr hoch« (40:2; 42:20); seine Mauer eine Rute dick und nur eine Rute hoch (40:5);
// 50 Ellen freier Raum darum (45:2); bei den Kohanim nur Häuser, keine Felder (45:4; Malbim); bei den Leviim zwanzig
// Städte (45:5; Malbim) und zwanzig Hallen der Torwächter am Rand der Kohanim (Raschi, Radak, Metzudat David);
// der Übergang mit »Bögen über Bögen« zum Ölberg (Para 3:6). ANNAHME: jede Höhe, jede Lage im Streifen, jeder Straßenlauf.
import { HALB, HAUS, HEILIG, MIGRASCH, NORDRAND, STREIFEN, TIEFE, TORACHSEN, TORE } from './masse.js';
import { FELD, SYNAGOGE, VIERTEL, imHaus, steht } from './plan.js';
import {
  AM_BERG,
  ACHSE,
  FESTLANG,
  ORT,
  RAHMEN,
  WAECHTER,
  aufFestweg,
  bodenhoehe,
  grund,
  nachHaus,
  nachWelt,
  versperrt,
} from './jecheskel.js';
import { HUEFTE, mitBett, uferbaeume, wassertiefe } from './fluss.js';
import {
  BERG,
  SCHILOACH,
  STRASSE as STUFENWEG,
  schiloachtiefe,
  standhoehe,
  strassenhoehe,
  talhoehe,
} from '../mikdash/masse.js';
import { HANGSTRASSEN } from './hangstrassen.js';

const { sin, min, max, abs, PI, hypot, floor, ceil } = Math;
export const weich = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const von = (a, b, v) => weich((v - a) / (b - a));

// ---------- Höhen ----------
export const GIPFEL = 2600, // »ein sehr hoher Berg« (40:2); wie hoch, ist Annahme
  TIEF = -900;
const RAND = HALB + MIGRASCH,
  H = HEILIG / 2;
export const MAUER = { dick: 6, hoch: 6 }; // eine Rute dick, eine Rute hoch (40:5), ringsum (Malbim; Metzudat David)
export const FREI = 50; // freier Raum um den Berg (45:2)

/**
 * Der Schiloach mit seinem Stufenweg kommt aus dem Mikdash dieser Ansicht und rückt an die Südmauer des Berges. Haus und Höfe
 * stehen nach Jecheskel 40–43 und haben ihr eigenes Blatt (jecheskel.js).
 */
export const VERSATZ = {
  weg: { x: HAUS.x - 150, y: HAUS.y + H - BERG.y1, h: GIPFEL - 10 },
};
/** Die Achse des Hauses von Westen nach Osten; auf ihr liegen das Osttor, der Übergang und die Stätte auf dem Ölberg. */
export { ACHSE };

// ---------- Der Strom ----------
/** Mitte des Stroms, s Ellen vor der Mauer; seite 1 = Osten (47:1–12), −1 = Westen (Secharja 14:8). Verlauf: Annahme */
export const strommitte = (s, seite) => [HAUS.x + seite * (H + s), HAUS.y + 250 + 2600 * sin(s / 21000) * weich(s / 30000)]; // prettier-ignore
/** Halbe Breite: nach viermal tausend Ellen nicht mehr zu durchschreiten (47:3–5) */
export const strombreite = (s, seite) =>
  seite < 0
    ? min(300, 24 + s * 0.046)
    : 1.5 + s * 0.03 + (min(420, 24 + s * 0.046) - 1.5 - s * 0.03) * von(5400, 12000, s);
export const STROMLAENGE = 116000;
/** Nach Westen reicht er bis ins Mittelmeer, »das hintere Meer« (Secharja 14:8) */
export const LAUFLAENGE = { 1: STROMLAENGE, '-1': 121700 };
/** Hier erreicht er das Mittelmeer; dahinter verliert sich das Bett */
export const WESTMUENDUNG = 120600;
/** Spiegel des Mittelmeers im Modell */
export const MEER = -1400;
/** So tief liegt der Strom unter der Mauer: östlich erst hinab ins Tal, dann in der Schlucht durch den Ölberg */
const bett = (s) => -14 - 176 * von(0, 480, s) - 100 * min(1, max(0, s - 480) / 4600);

// ---------- Übergang und Ölberg ----------
/** Der Übergang vom Osttor des Berges zum Ölberg (Para 3:6). Breite wie ein öffentlicher Weg; alle Zahlen sind Annahme. */
export const UEBERGANG = {
  x0: HAUS.x + H + MAUER.dick,
  x1: HAUS.x + 2900,
  y: ACHSE,
  breit: 16,
  joch: 44, // von Pfeiler zu Pfeiler
  pfeiler: 8,
  oben: 34, // Höhe der oberen Bogenreihe
  h0: GIPFEL - 10,
  h1: GIPFEL + 14,
};
export const deck = (x) =>
  UEBERGANG.h0 + ((UEBERGANG.h1 - UEBERGANG.h0) * (x - UEBERGANG.x0)) / (UEBERGANG.x1 - UEBERGANG.x0);
/** Die beiden Bogenreihen: [{ x0, x1 }], oben und unten um ein halbes Joch versetzt (Para 3:6; Rambam, Para Aduma 3:1) */
export function bogenreihen() {
  const { x0, x1, joch } = UEBERGANG,
    n = ceil((x1 - x0) / joch),
    j = (x1 - x0) / n,
    reihe = (ab, zahl) => Array.from({ length: zahl }, (_, i) => ({ x0: ab + i * j, x1: ab + (i + 1) * j }));
  return { oben: reihe(x0, n), unten: reihe(x0 - j / 2, n + 1), joch: j };
}
/** Die Stätte auf dem Ölberg: auch unter ihr ist alles hohl (Rambam, Para Aduma 3:1) */
export const STAETTE = { x0: UEBERGANG.x1, x1: UEBERGANG.x1 + 150, y0: ACHSE - 96, y1: ACHSE + 34, h: UEBERGANG.h1 };
export const BAD = { x0: STAETTE.x0 + 16, x1: STAETTE.x0 + 40, y0: STAETTE.y0 + 14, y1: STAETTE.y0 + 34 }; // Tauchbad (Para 3:7)
export const HOLZSTOSS = { x: STAETTE.x0 + 104, y: ACHSE, l: 14, b: 10, h: 12 };

// ---------- Boden ----------
/** Höhe des Berges und seiner Umgebung gegen den Gipfel; u, v = Abstand von der Mitte des Hauses */
function relief(u, v) {
  const du = u - H - 56,
    dv = v - H,
    d = hypot(max(0, abs(u) - H - 56), max(0, abs(v) - H - 56));
  let z = grund(u) - 60 * von(0, 1200, d);
  if (du > 0) {
    // Das Tal im Osten und gegenüber der Ölberg
    const ost = -10 - 175 * von(0, 430, du) + 200 * von(600, 1230, du) - 290 * von(1900, 3200, du);
    z += (ost - z) * (1 - von(1500, 2700, abs(v)));
  }
  if (dv > 0) {
    // Nach Süden hinab zum Schiloach, in der Mitte dasselbe Tal wie im Mikdash
    const y = BERG.y1 + dv,
      neben = grund(u) - 30 * von(56, 276, dv) - 0.6 * STUFENWEG.gefaelle * max(0, min(y, 1900) - STUFENWEG.y0),
      weit = von(40, 240, dv), // im freien Raum an der Mauer ist nur der Platz der Treppen vertieft
      nah = (1 - von(115 + 55 * weit, 150 + 250 * weit, abs(u))) * (1 - von(1900, 2900, dv)); // weiter unten läuft das Tal aus
    const sued = nah ? (talhoehe(u + 150, y) - 10) * nah + neben * (1 - nah) : neben;
    z += (sued - z) * (1 - von(900, 2200, abs(u)));
  }
  return z;
}
const KERN = [-1900, 4300, -2000, 3000]; // so weit reicht das Gelände des Gipfels; dahinter fällt der Berg zur Ebene ab
/** So breit fällt der Hang rings um die Stadt ab: breit genug, dass keine Straße dort steiler als 8 % wird. Annahme */
const HANG = 17000;
/** Das Gelände ohne Strombett: Stadt erhöht, das Land eine Ebene (Secharja 14:10), der Berg des Hauses darüber */
function gelaende(x, y) {
  const stadt = TIEF * weich((max(abs(x), abs(y)) - RAND) / HANG),
    [u, v] = [x - HAUS.x, y - HAUS.y],
    d = hypot(max(0, KERN[0] - u, u - KERN[1]), max(0, KERN[2] - v, v - KERN[3]));
  if (d >= 11000) return stadt;
  return max(stadt, TIEF + (GIPFEL + relief(u, v) - TIEF) * weich(1 - d / 11000));
}
/** Hier wird das Gelände fein gezeichnet und das Bett des Stroms ausgehoben */
export const FEIN = { x0: HAUS.x - 3600, x1: HAUS.x + 6900, y0: HAUS.y - 2400, y1: HAUS.y + 3600 };
const imFeinen = (s) => 1 - von(5000, 5600, s);
/** Boden ohne das Bett des Stroms: im Kern des Berges genau, sonst eben zwischen den Stützstellen, wie gezeichnet */
export function landboden(x, y) {
  const d = min(x - FEIN.x0, FEIN.x1 - x, y - FEIN.y0, FEIN.y1 - y);
  if (d <= 0) return grobboden(x, y);
  const g = gelaende(x, y);
  return d < 240 ? grobboden(x, y) + (g - grobboden(x, y)) * weich(d / 240) : g;
}
export function boden(x, y) {
  let z = landboden(x, y);
  // Am Strom geht man auf beiden Seiten des Berges entlang und hinein: Bett und Ufer genau
  const seite = x > HAUS.x ? 1 : -1,
    s = abs(x - HAUS.x) - H;
  if (s > 0 && s < LAUFLAENGE[seite]) {
    const ab = abs(y - strommitte(s, seite)[1]),
      breit = strombreite(s, seite);
    if (ab < breit + 714) {
      const imMeer = seite < 0 ? von(WESTMUENDUNG - 100, LAUFLAENGE[-1], s) : 0;
      z += (mitBett(z, stromhoehe(s, seite), ab, breit, wassertiefe(s)) - z) * (1 - imMeer);
    }
  }
  if (x > FEIN.x0 && x < FEIN.x1 && y > FEIN.y0 && y < FEIN.y1) {
    // Unter dem Stufenweg vom Schiloach und den Treppen vor den Chulda-Toren
    const [p, q] = [x - VERSATZ.weg.x, y - VERSATZ.weg.y];
    if (q > BERG.y1 + 6 && q < STUFENWEG.y1) {
      const [a0, a1, h] = q > STUFENWEG.y0 ? [STUFENWEG.x0, STUFENWEG.x1, strassenhoehe(q)] : [80, 220, STUFENWEG.oben + (STUFENWEG.y0 - q) / 9], // prettier-ignore
        weg = max(a0 - p, p - a1) - 5;
      if (weg < 200) z = min(z, VERSATZ.weg.h + h - 2.5 + 0.6 * max(0, weg));
    }
    if (p > 20 && p < 260 && q > STUFENWEG.y1 - 30 && q < 1850) z = min(z, VERSATZ.weg.h - 201.5); // um den Teich
    // Unter dem Übergang bleibt überall Luft
    if (x > UEBERGANG.x0 + 40 && x < UEBERGANG.x1 + 5 && abs(y - ACHSE) < 60) z = min(z, deck(x) - 9 + 0.5 * max(0, abs(y - ACHSE) - 12)); // prettier-ignore
    // Unter der Stätte ist alles hohl: Dort liegt der Boden tiefer.
    const S = STAETTE,
      a = max(S.x0 - x, x - S.x1, S.y0 - y, y - S.y1);
    if (a < 40) z = min(z, S.h - 16 + 0.42 * max(0, a));
  }
  return z;
}

/** So weit misst der Mann mit der Schnur: viermal tausend Ellen, und noch ein Stück */
export const STROMWEG = 5000;
/** Wie tief das Wasser hier steht, im Strom nach Osten oder Westen oder im Mittelmeer; 0 = trocken */
export function stromtiefe(x, y) {
  const seite = x > HAUS.x ? 1 : -1,
    s = abs(x - HAUS.x) - H;
  if (s <= 0) return 0;
  const imStrom = s < LAUFLAENGE[seite] && abs(y - strommitte(s, seite)[1]) < strombreite(s, seite),
    meer = x < -100000 ? MEER - boden(x, y) : 0;
  return max(0, meer, imStrom ? stromhoehe(s, seite) - boden(x, y) : 0);
}
/** Punkt am Strom: s Ellen vor der Mauer, a Ellen neben dem Wasser; seite −1 = Norden, 1 = Süden; lauf 1 = Osten, −1 = Westen */
export const amStrom = (s, a, seite = 1, lauf = 1) => {
  const [x, y] = strommitte(s, lauf);
  return [x, y + seite * (strombreite(s, lauf) + a)];
};
const amUebergang = (x, y) =>
  (x < UEBERGANG.x1 + 40 && x > UEBERGANG.x0 - 200 && abs(y - ACHSE) < 90) ||
  (x > STAETTE.x0 - 40 && x < STAETTE.x1 + 40 && y > STAETTE.y0 - 40 && y < STAETTE.y1 + 40);
/** So weit neben dem Wasser geht der Uferweg. An den Brücken weicht er aus und quert die Straße dort, wo sie auf dem Boden liegt */
export function uferversatz(lauf, s) {
  let a = 14;
  for (const b of BRUECKEN) {
    const d = abs(b.x - lauf * (H + s));
    if (d < 400) a = max(a, 14 + 236 * weich((400 - d) / 300));
  }
  return a;
}
/** Bäume an beiden Ufern (47:7), so weit man die Ellen misst; frei bleiben Übergang und Stätte */
export const UFERBAEUME = uferbaeume({
  von: 60,
  bis: 5300,
  schritt: 25,
  reihen: 3,
  lauf: (s) => [...strommitte(s, 1), 0],
  breite: (s) => strombreite(s, 1),
  frei: (x, y) => !amUebergang(x, y),
});
/** Dieselben Bäume weiter draußen und nach Westen, in Stücken von 1300 Ellen; frei bleiben Brücken und Strand */
export const UFERSTUECK = 1300;
const uferstuecke = new Map();
export function uferstueck(lauf, i) {
  const k = lauf * (i + 1);
  if (!uferstuecke.has(k)) {
    const von = max(lauf > 0 ? 5300 : 60, i * UFERSTUECK),
      bis = min((i + 1) * UFERSTUECK, LAUFLAENGE[lauf] - (lauf > 0 ? 600 : 5200));
    uferstuecke.set(
      k,
      uferbaeume({
        von,
        bis,
        saat: 5000 + i * 977 + (lauf > 0 ? 0 : 400000),
        schritt: 32,
        reihen: 2,
        lauf: (s) => [...strommitte(s, lauf), 0],
        breite: (s) => strombreite(s, lauf),
        frei: (x, y) => {
          if (!BRUECKEN.some((b) => abs(b.x - x) < 420)) return true;
          // Der Uferweg bleibt frei, und unter der Brücke steht kein Baum
          const s = abs(x) - H;
          return !BRUECKEN.some((b) => abs(b.x - x) < 44) && abs(abs(y - strommitte(s, lauf)[1]) - strombreite(s, lauf) - uferversatz(lauf, s)) > 9; // prettier-ignore
        },
      }),
    );
  }
  return uferstuecke.get(k);
}

// ---------- Städte im Streifen der Leviim und der Kohanim ----------
/**
 * Leviim: zwanzig Teile, in jedem eine Stadt (45:5; Malbim), zwei Reihen zu zehn. Jede hat tausend Ellen freien Raum und
 * zweitausend Ellen Felder und Weinberge (Bamidbar 35:4–5; Sota 5:3; Rambam, Schmita weJowel 13:2).
 * Kohanim: 24 Orte, einer für jede Wache (Taanit 4:2). Dass jede Wache ihren Ort hat, ist Annahme; Felder gibt es dort nicht.
 */
export const LEVIM = { spalte: STREIFEN / 10, reihen: [NORDRAND.stadt - 15000, NORDRAND.leviim + 15000] };
export const UMLAND = { migrasch: 1000, felder: 2000 };
export const LEVISTRASSE = NORDRAND.stadt - TIEFE.leviim / 2; // zwischen den beiden Reihen
export const KOHENSTRASSE = NORDRAND.leviim - 3500;
export const KOHENSPALTEN = [-60000, -42000, -24000, 24000, 42000, 60000];
const KOHENREIHEN = [-21500, -9000, 9000, 21500].map((v) => HAUS.y + v);
export const ORTE = [
  ...LEVIM.reihen.flatMap(
    (y) =>
    Array.from({ length: 10 }, (_, i) => ({ stamm: 'levi', art: 'levi', x: (i + 0.5) * LEVIM.spalte - STREIFEN / 2, y })), // prettier-ignore
  ),
  ...KOHENREIHEN.flatMap((y) => KOHENSPALTEN.map((x) => ({ stamm: 'kohen', art: '', x, y }))),
].map((o, k) => ({ ...o, i: VIERTEL.length + k, h: 0, dreh: 0 }));
// Weltkoordinaten der Karte aus land.js, 1 Rasterabstand = 1500 Ellen (720 m).
// GLO-90 N31/E034 und N31/E035. Gauß-Glättung (sigma 4 Pixel), auf 8 m gerundet.
// Die Zukunftsebene vermittelt zu den festgelegten Anschlüssen von Berg, Stadt und Wasser.
// produced using Copernicus WorldDEM-90 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved
const messung = atob(hoehenband());
export function seehoehe(x, y) {
  const u = min(179.99999, max(0, (x + 144000) / 1500)),
    v = min(111.99999, max(0, (y + 144000) / 1500)),
    i = floor(u),
    j = floor(v),
    k = j * 181 + i,
    lese = (p) => messung.charCodeAt(p) * (1 - u + i) + messung.charCodeAt(p + 1) * (u - i);
  return 8 * ((1 - v + j) * lese(k) + (v - j) * lese(k + 181)) - 440;
}

// Freie Standorte der Entwürfe. Der Norden der Hebe bleibt ohne Wirtschaftshöfe.
export const LANDORTE = {
  kelter: [-48000, -51000],
  oelmuehle: [-34500, -34500],
  kornmuehle: [-48000, -3000],
  dattelhain: [78500, -121500],
  residenz: [-93000, -31000],
  regierung: [-84000, -49500],
  hain: [-34500, -91000],
};
// Dezentrale Verarbeitung am Ende ausgewählter Wirtschaftswege. Die Einfahrt liegt 140 Ellen südlich.
export const STANDORTE = [
  ...Object.entries(LANDORTE),
  ['kornmuehle', [-95900, -41360]],
  ['kelter', [-95900, -5560]],
  ['oelmuehle', [-95900, 4940]],
  ['kelter', [-73400, -68760]],
  ['kornmuehle', [-73400, -50460]],
  ['oelmuehle', [-73400, -20460]],
  ['kornmuehle', [-53900, 4940]],
  ['kelter', [-53900, -20460]],
  ['oelmuehle', [-53900, -41360]],
  ['oelmuehle', [-38900, -50460]],
  ['kornmuehle', [-38900, -5560]],
  ['kelter', [-23900, -68760]],
];
const plaetze = STANDORTE.map(([, ort]) => ort);
function reliefanteil(x, y) {
  const d = max(abs(x), abs(y)),
    berg = max(abs(x), abs(y - HAUS.y)),
    ufer = abs(y - strommitte(max(0, abs(x) - H), Math.sign(x))[1]),
    anteil =
      von(27000, 37100, d) *
      von(17500, 26000, berg) *
      von(1400, 6400, ufer) *
      von(800, 17900, abs(x)) *
      von(-144000, -135000, y) *
      (1 - von(16000, 24000, y)) *
      (1 - von(115000, 126000, x)) *
      von(-144000, -135000, x);
  return anteil;
}
/** Nach Westen fällt das Tal des Stroms mit dem Land bis unter den Spiegel des Meeres ab: Höhe je 1000 Ellen */
const TAL = (() => {
  let tief = 0;
  return Array.from({ length: 170 }, (_, i) => {
    const x = -1000 * i,
      y = strommitte(max(0, 1000 * i - H), -1)[1];
    let m = 0;
    for (let k = -3; k <= 3; k++) m += seehoehe(x, y + 1200 * k) / 7;
    if (i > 14) tief = min(tief, (m - 340) * 1.48);
    return i > 122 ? tief - 60 * weich((i - 122) / 8) : tief;
  });
})();
const talgrund = (x) => {
  const u = min(168.999, max(0, -x / 1000)),
    i = floor(u);
  return TAL[i] + (TAL[i + 1] - TAL[i]) * (u - i);
};
function hoehenanteil(x, y) {
  const anteil = reliefanteil(x, y),
    tal = talgrund(x) * (1 - anteil);
  if (!anteil) return tal;
  const h0 = seehoehe(x, y);
  let z = (h0 - 340) * 1.48 * anteil + tal;
  if (x < -90000) z -= 60 * (1 - von(0, 5, h0)) * anteil; // der Grund des Meeres
  for (const o of ORTE) {
    const r = max(abs(o.x - x), abs(o.y - y));
    if (r < 4600) {
      const stadt =
        (seehoehe(o.x, o.y) - 340) * 1.48 * von(27000, 37100, max(abs(o.x), abs(o.y))) * von(800, 17900, abs(o.x));
      z += (stadt - z) * (1 - von(1501, 4600, r));
    }
  }
  for (const [a, b] of plaetze) {
    const r = max(abs(a - x), abs(b - y));
    if (r < 1850) {
      const hof = (seehoehe(a, b) - 340) * 1.48 * reliefanteil(a, b);
      z += (hof - z) * (1 - von(420, 1850, r));
    }
  }

  return z;
}
/** Höhe des Landes; jeder Ort steht auf ebenem Grund, auch am Hang der Stadt */
function landhoehe(x, y) {
  const g = gelaende(x, y);
  let z = g;
  for (const o of ORTE) {
    const r = max(abs(o.x - x), abs(o.y - y));
    if (r < 4600) z += (gelaende(o.x, o.y) - g) * (1 - von(1501, 4600, r));
  }
  return z + hoehenanteil(x, y);
}
const linien = (fest, a, b, fein) => {
    const s = new Set(fest);
    for (let v = -144000; v <= (a === -168000 ? 126000 : 24000); v += 1500) s.add(v);
    for (const q of plaetze) for (const w of [-420, 420]) s.add(q[a === -168000 ? 0 : 1] + w);

    for (let v = a; v <= b; v += abs(v) < 32000 ? fein : 6000) s.add(v);
    return [...s].sort((p, q) => p - q);
  },
  S = STREIFEN / 2,
  fein = Array.from({ length: 57 }, (_, i) => (i - 28) * 550),
  // Um jede kleine Stadt eigene Linien, damit ihre Ränder gerade sind
  um = (o) => (o.stamm === 'levi' ? [1500, 2500, 4500] : [1500]).flatMap((d) => [-d, d]),
  X = linien(
    [
      ...fein,
      -S,
      S,
      -RAND,
      RAND,
      -HALB,
      HALB,
      FEIN.x0,
      FEIN.x1,
      -100,
      100,
      ...ORTE.flatMap((o) => um(o).map((d) => o.x + d)),
    ],
    -168000,
    168000,
    1500,
  ),
  Y = linien(
    [
      ...fein.map((v) => HAUS.y + v),
      NORDRAND.kohanim,
      NORDRAND.leviim,
      NORDRAND.stadt,
      RAND,
      -HALB,
      HALB,
      FEIN.y0,
      FEIN.y1,
      // Am Berg enger, damit die Straße überall aufliegt
      ...Array.from({ length: 86 }, (_, i) => FEIN.y1 + i * 130),
      ...ORTE.flatMap((o) => um(o).map((d) => o.y + d)),
    ],
    -204000,
    114000,
    1500,
  );
export { X, Y };
const raster = Y.map((y) => Float32Array.from(X, (x) => landhoehe(x, y)));
function fach(achse, v) {
  let a = 0,
    b = achse.length - 1;
  while (b - a > 1) {
    const m = (a + b) >> 1;
    if (achse[m] > v) b = m;
    else a = m;
  }
  return a;
}
// Die Diagonale verläuft genau wie beim gezeichneten Boden von Südwest nach Nordost.
function grobboden(x, y) {
  if (max(abs(x), abs(y)) < RAND) return 0;
  if (x <= X[0] || x >= X.at(-1) || y <= Y[0] || y >= Y.at(-1)) return landhoehe(x, y);
  const i = fach(X, x),
    j = fach(Y, y),
    a = (x - X[i]) / (X[i + 1] - X[i]),
    b = (y - Y[j]) / (Y[j + 1] - Y[j]),
    p = raster[j],
    q = raster[j + 1];
  return a + b <= 1
    ? (1 - a - b) * p[i] + a * p[i + 1] + b * q[i]
    : (a + b - 1) * q[i + 1] + (1 - a) * q[i] + (1 - b) * p[i + 1];
}
/** Höhe des Wassers an der Stelle s; nirgends fließt es bergauf */
const SCHRITT = 40,
  rohhoehe = (s, seite) => {
    const [x, y] = strommitte(s, seite),
      g = landboden(x, y) - 9,
      k = seite > 0 ? imFeinen(s) : 0;
    return max(k ? min(g, GIPFEL - 10 + bett(s)) * k + g * (1 - k) : g, seite < 0 ? MEER : -Infinity);
  },
  LAUF = Object.fromEntries(
    [1, -1].map((seite) => {
      let tief = Infinity;
      return [seite, Float64Array.from({ length: LAUFLAENGE[seite] / SCHRITT + 2 }, (_, i) => (tief = min(tief, rohhoehe(i * SCHRITT, seite))))]; // prettier-ignore
    }),
  );
export function stromhoehe(s, seite) {
  const u = max(0, min(LAUFLAENGE[seite], s)) / SCHRITT,
    i = floor(u),
    L = LAUF[seite];
  return L[i] + (L[i + 1] - L[i]) * (u - i);
}
for (const o of ORTE) o.h = boden(o.x, o.y);
/** Alle bewohnten Viertel: 81 in der Stadt, 20 der Leviim, 24 der Kohanim */
export const ALLE = [...VIERTEL.map((v) => ({ ...v, h: 0 })), ...ORTE];
const anteil = (x, y) => ORTE.find((o) => max(abs(x - o.x), abs(y - o.y)) < FELD / 2);
/** Was wächst oder steht hier rund um eine Stadt der Leviim? 'stadt' · 'migrasch' · 'feld' · null */
export function umland(x, y) {
  for (const o of ORTE) {
    const d = max(abs(x - o.x), abs(y - o.y)) - FELD / 2;
    if (d < 0) return 'stadt';
    if (o.stamm === 'levi' && d < UMLAND.migrasch) return 'migrasch';
    if (o.stamm === 'levi' && d < UMLAND.migrasch + UMLAND.felder) return 'feld';
  }
  return null;
}
/** »Zwanzig Hallen«: Hier wohnen die Leviim, die an den Toren wachen, »damit sie nah am Haus sind« (45:5; Raschi, Radak) */
export const HALLE = { l: 260, t: 180, hof: [190, 110], h: 22 };
export const HALLEN = Array.from({ length: 20 }, (_, i) => {
  const k = i < 10 ? i - 10 : i - 9;
  return { x: k * 420 - Math.sign(k) * 60, y: NORDRAND.leviim + 260 };
});

// ---------- Wege ----------
/** Der Weg von der Stadt zum Haus: vom Tor Jehuda gerade nach Norden bis auf die Terrasse am Schiloach */
const JEHUDA = TORE.find((t) => t.id === 'jehuda'),
  TEICH = [SCHILOACH.platz[2], SCHILOACH.platz[3]].map((y) => y + VERSATZ.weg.y);
export const HAUPTWEG = { x: JEHUDA.x, y0: JEHUDA.y - 3000, y1: TEICH[1] + 60, breit: 96 };
/** Am Fuß des Berges enden die Fahrspuren; hinauf führen neben der Zahnradbahn nur Stufen, für Wagen gibt es die Bergstraße */
export const TALPLATZ = HAUS.y + 14600;
export const BAHNHOF = { x: HAUPTWEG.x, y: HAUPTWEG.y1 + 30 };
/** Nebenstraßen: [x0, y0, x1, y1], halbe Breite 24 */
export const NEBENWEGE = [
  [-STREIFEN / 2 + LEVIM.spalte / 2, LEVISTRASSE, STREIFEN / 2 - LEVIM.spalte / 2, LEVISTRASSE],
  ...ORTE.filter((o) => o.stamm === 'levi').map((o) => [o.x, o.y + (o.y > LEVISTRASSE ? -1 : 1) * (FELD / 2), o.x, LEVISTRASSE]), // prettier-ignore
  [KOHENSPALTEN[0], KOHENSTRASSE, KOHENSPALTEN.at(-1), KOHENSTRASSE],
  ...KOHENSPALTEN.flatMap((x) => {
    const y = [...KOHENREIHEN].reverse();
    return [KOHENSTRASSE, ...y].slice(0, -1).map((a, i) => [x, a - (i ? FELD / 2 : 0), x, y[i] + FELD / 2]);
  }),
];
/**
 * Brücken, wo eine Straße den Strom kreuzt. Boote fahren hier keine (Joma 77b), darum genügt eine flache Brücke, und ihre
 * Rampen sind für Bus und Rad nicht zu steil.
 */
export const RAMPE = 215;
export const BRUECKEN = KOHENSPALTEN.map((x) => {
  const [seite, s] = [Math.sign(x), abs(x) - H],
    [, y] = strommitte(s, seite),
    l = strombreite(s, seite) + RAMPE + 15;
  return { x, y, l, h: 11, unten: landboden(x, y) };
});
/** Höhe der Straße: Boden, auf Brücken ein flacher Bogen */
export function wegboden(x, y) {
  const damm = bergstrasse(x, y);
  if (damm !== null) return max(damm, boden(x, y) + wegdamm(x, y));
  if (abs(x) < HAUPTWEG.breit / 2 + 4 && wegdamm(x, y)) return boden(x, y) + wegdamm(x, y);
  const hang = hangstrasse(x, y);
  if (hang !== null) return hang;
  for (const b of BRUECKEN)
    if (abs(x - b.x) < 30 && abs(y - b.y) < b.l) return b.unten + b.h * weich((b.l - abs(y - b.y)) / RAMPE);
  return boden(x, y);
}

/** So hoch liegt der Belag des Hauptwegs über dem Boden; an den Seiten und Enden läuft er aus */
export const WEGHOCH = 1.3;
export function wegdamm(x, y) {
  const W = HAUPTWEG;
  if (y > W.y0 || y < W.y1) return 0;
  return (
    WEGHOCH * min(1, max(0, (W.breit / 2 + 4 - abs(x - W.x)) / 4)) * weich((W.y0 - y) / 40) * weich((y - W.y1) / 25)
  );
}
/** Bahnen und Wagen zwischen Stadt und Haus: [Art, Abstand von der Mitte, Lücke, Versatz, Ellen je Sekunde] */
const LINIEN = [
  ['bahn', 5, 4200, 0, 42],
  ['bus', 24, 3100, 700, 24],
  ['wagen', 15, 900, 100, 24],
  ['liefer', 15, 2700, 550, 24],
  ['rad', 36, 1300, 350, 8],
];
const rest = (a, b) => ((a % b) + b) % b;
/** Alles, was zur Zeit t im Umkreis r auf dem Hauptweg fährt: [{ art, x, y, h, w, steil }]; steil = Neigung nach oben */
export function wegfahrt(t, x, y, r) {
  const W = HAUPTWEG,
    aus = [];
  if (abs(x - W.x) > r + 60 || y - r > W.y0 || y + r < BAHNHOF.y) return aus;
  for (const [art, weg, luecke, versatz, v] of LINIEN) {
    // So weit fährt es, dann wendet es: den steilen Berg hinauf nur die Bahn, mit Zahnrad
    const ende = art === 'bahn' ? BAHNHOF.y + 60 : TALPLATZ,
      lang = W.y0 - ende;
    for (const hin of [1, -1]) {
      const n = floor(lang / luecke);
      for (let k = 0; k < n; k++) {
        const s = rest(versatz + k * (lang / n) + v * t, lang),
          q = hin > 0 ? W.y0 - s : ende + s; // hin = nach Norden zum Haus
        if (abs(q - y) > r) continue;
        const dh = (boden(W.x, q - 20) - boden(W.x, q + 20)) / 40; // Anstieg nach Norden
        aus.push({ art, x: W.x + weg * hin, y: q, h: boden(W.x, q) + WEGHOCH + 0.1, w: hin > 0 ? -PI / 2 : PI / 2, steil: Math.atan(dh) * hin }); // prettier-ignore
      }
    }
  }
  // Busse und Wagen auf der Bergstraße
  const B = bergbau();
  if (x > -r && x < 5200 + r)
    for (let k = 0; k < 34; k++) {
      const hin = k % 2 ? 1 : -1,
        s = rest((k * B.l) / 34 + t * 22, B.l),
        u = hin > 0 ? B.l - s : s,
        o = B.ort(u);
      if (hypot(o.x - x, o.y - y) > r) continue;
      const art = k % 5 === 0 ? 'bus' : k % 7 === 0 ? 'liefer' : 'wagen';
      aus.push({ art, x: o.x + o.ty * 5 * hin, y: o.y - o.tx * 5 * hin, h: o.h, w: Math.atan2(-o.ty * hin, -o.tx * hin), steil: Math.atan(-o.steil * hin) }); // prettier-ignore
    }
  return aus;
}

// ---------- Bergstraße ----------
/**
 * Der Berg ist so steil, dass dort nur eine Zahnradbahn gerade hinauffährt. Für Busse, Wagen und Räder windet sich eine Straße in
 * Kehren hinauf, nirgends steiler als zwölf von hundert. Sie liegt auf einem Damm mit Stützmauern. Lauf und Maße: Annahme.
 */
export const BERGSTRASSE = { breit: 22, gefaelle: 0.095, hoechstens: 0.12, oben: [130, -101935] };
let bergteile = null;
function bergbau() {
  if (bergteile) return bergteile;
  const { gefaelle: G, hoechstens, breit, oben } = BERGSTRASSE,
    D = 30,
    p = [oben];
  let [x, y] = oben,
    ost = 1,
    h = landboden(x, y);
  while (h > TIEF + 1 && p.length < 3000) {
    if (ost > 0 ? x > 4600 : x < 560) {
      const R = 60;
      for (let k = 1; k <= 12; k++) p.push([x + ost * R * sin((k * PI) / 12), y + R * (1 - Math.cos((k * PI) / 12))]);
      [x, y] = p.at(-1);
      ost = -ost;
      h = landboden(x, y);
    }
    let w = -0.15;
    while (w < 1.4 && landboden(x + ost * D * Math.cos(w), y + D * sin(w)) > h - G * D) w += 0.02;
    [x, y] = [x + ost * D * Math.cos(w), y + D * sin(w)];
    h = landboden(x, y);
    p.push([x, y]);
  }
  // Oben ohne Knick aus der Vorfahrt heraus
  for (let k = 0; k < 6; k++)
    for (let i = 1; i < 9; i++) p[i] = [0, 1].map((c) => (p[i - 1][c] + 2 * p[i][c] + p[i + 1][c]) / 4);
  // Unten im Bogen zum Talplatz am Hauptweg
  p.push([x - 300, TALPLATZ - 120], [900, TALPLATZ - 60], [300, TALPLATZ], [0, TALPLATZ]);
  const l = p.slice(1).map((q, i) => hypot(q[0] - p[i][0], q[1] - p[i][1])),
    s = [0];
  for (const a of l) s.push(s.at(-1) + a);
  const richtung = p.map((_, i) => {
      const [a, b] = [p[max(0, i - 1)], p[min(p.length - 1, i + 1)]],
        d = hypot(b[0] - a[0], b[1] - a[1]);
      return [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
    }),
    // Der Damm: an jeder Stelle über dem Boden, und nirgends zu steil
    H = p.map(([a, b], i) => max(...[-1, -0.5, 0, 0.5, 1].map((q) => landboden(a - (richtung[i][1] * q * breit) / 2, b + (richtung[i][0] * q * breit) / 2))) + 0.35); // prettier-ignore
  for (let i = 1; i < p.length; i++) H[i] = max(H[i], H[i - 1] - hoechstens * l[i - 1]);
  for (let i = p.length - 2; i >= 0; i--) H[i] = max(H[i], H[i + 1] - hoechstens * l[i]);
  const faecher = new Map();
  p.slice(1).forEach((b, i) => {
    const a = p[i];
    for (let u = floor((min(a[0], b[0]) - 14) / 100); u <= (max(a[0], b[0]) + 14) / 100; u++)
      for (let v = floor((min(a[1], b[1]) - 14) / 100); v <= (max(a[1], b[1]) + 14) / 100; v++) {
        const k = u * 10000 + v;
        if (!faecher.has(k)) faecher.set(k, []);
        faecher.get(k).push(i);
      }
  });
  const ort = (u) => {
    let i = min(l.length - 1, floor(u / D));
    while (i > 0 && s[i] > u) i--;
    while (i < l.length - 1 && s[i + 1] < u) i++;
    const k = min(1, max(0, (u - s[i]) / l[i])),
      m = (a, b) => a + (b - a) * k,
      [a, b] = [p[i], p[i + 1]];
    return { x: m(a[0], b[0]), y: m(a[1], b[1]), h: m(H[i], H[i + 1]), tx: (b[0] - a[0]) / l[i], ty: (b[1] - a[1]) / l[i], steil: (H[i + 1] - H[i]) / l[i] }; // prettier-ignore
  };
  return (bergteile = { p, H, s, l: s.at(-1), richtung, faecher, ort });
}
export { bergbau };
/** Höhe der Bergstraße an dieser Stelle, oder null daneben */
export function bergstrasse(x, y) {
  if (x < -20 || x > 4800 || y > TALPLATZ + 20 || y < -102100) return null;
  const B = bergbau();
  let [nah, h] = [BERGSTRASSE.breit / 2 + 0.6, null];
  for (const i of B.faecher.get(floor(x / 100) * 10000 + floor(y / 100)) ?? []) {
    const [a, b] = [B.p[i], B.p[i + 1]],
      [u, v] = [b[0] - a[0], b[1] - a[1]],
      t = min(1, max(0, ((x - a[0]) * u + (y - a[1]) * v) / (u * u + v * v))),
      d = hypot(x - a[0] - t * u, y - a[1] - t * v);
    if (d < nah) [nah, h] = [d, B.H[i] + (B.H[i + 1] - B.H[i]) * t];
  }
  // Oben am Vorplatz läuft der Damm sanft aus
  if (h !== null && hypot(x - B.p[0][0], y - B.p[0][1]) < 60 && nah > 8.5)
    h += (boden(x, y) - h) * min(1, (nah - 8.5) / 2.5);
  return h;
}

// ---------- Straßen am Hang ----------
/**
 * Wo eine Straße geradeaus zu steil wäre, windet sie sich in Kehren den Hang entlang; den Lauf sucht werkzeuge/hangstrassen.mjs
 * und legt ihn in hangstrassen.js ab. Geradeaus führen dort Stufen. Feldwege, die eine solche Straße kreuzen, steigen auf
 * Rampen zu ihr hinauf. Alles liegt auf Dämmen mit Stützmauern. Lauf und Maße: Annahme.
 */
export const HANG_BREIT = 22;
const RAMPEN = { feldweg: 0.15, stufen: 0.65 }, // höchste Steigung; bei Straßen steht sie beim Lauf
  AUSLAUF = 100;
/** Ein Damm durch die Punkte: nirgends unter dem Boden und nirgends steiler als hoechstens; hoch = [[Stelle, Höhe]…] */
export function dammbau(art, roh, breit, hoechstens, hoch = []) {
  const D = art === 'stufen' ? 20 : 40,
    p = [roh[0]];
  for (let i = 1; i < roh.length; i++) {
    const [a, b] = [roh[i - 1], roh[i]],
      n = ceil(hypot(b[0] - a[0], b[1] - a[1]) / D);
    for (let k = 1; k <= n; k++) p.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
  }
  const s = [0];
  for (let i = 1; i < p.length; i++) s.push(s[i - 1] + hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const l = s.at(-1),
    richtung = p.map((_, i) => {
      const [a, b] = [p[max(0, i - 1)], p[min(p.length - 1, i + 1)]],
        d = hypot(b[0] - a[0], b[1] - a[1]);
      return [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
    }),
    // An beiden Enden geht der Damm sanft in den Boden über
    auslauf = (u) => weich(min(u, l - u) / AUSLAUF),
    H = p.map(([a, b], i) => {
      const mitte = landboden(a, b),
        quer = max(...[-1, -0.5, 0, 0.5, 1].map((q) => landboden(a - (richtung[i][1] * q * breit) / 2, b + (richtung[i][0] * q * breit) / 2))) + 0.35; // prettier-ignore
      return mitte + (quer - mitte) * auslauf(s[i]);
    });
  for (const [u, h] of hoch)
    for (let i = 0; i < p.length; i++) H[i] = max(H[i], h - hoechstens * max(0, abs(s[i] - u) - D));
  for (let i = 1; i < p.length; i++) H[i] = max(H[i], H[i - 1] - hoechstens * (s[i] - s[i - 1]));
  for (let i = p.length - 2; i >= 0; i--) H[i] = max(H[i], H[i + 1] - hoechstens * (s[i + 1] - s[i]));
  return { art, p, H, s, l, richtung, breit, hoechstens, auslauf };
}
/** Wo schneiden sich zwei Strecken? [Teil der ersten, Teil der zweiten] oder null */
function schnitt([ax, ay], [bx, by], [cx, cy], [dx, dy]) {
  const [ux, uy, vx, vy] = [bx - ax, by - ay, dx - cx, dy - cy],
    det = ux * vy - uy * vx;
  if (abs(det) < 1e-6) return null;
  const t = ((cx - ax) * vy - (cy - ay) * vx) / det,
    w = ((cx - ax) * uy - (cy - ay) * ux) / det;
  return t >= 0 && t <= 1 && w >= 0 && w <= 1 ? [t, w] : null;
}
let hangteile = null;
/** Alle Dämme am Hang: zuerst die Straßen, dann Stufen und Rampen, die sich nach ihnen richten */
export function hangbau() {
  if (hangteile) return hangteile;
  const strassen = HANGSTRASSEN.map((q) => dammbau('strasse', q.p, HANG_BREIT, q.hoechstens)),
    alle = [...strassen];
  /** Wo quert die Strecke a–b eine Straße am Hang? [[Stelle, Höhe der Straße]…] */
  const querungen = (a, b) => {
    const aus = [],
      l = hypot(b[0] - a[0], b[1] - a[1]);
    for (const S of strassen)
      for (let i = 1; i < S.p.length; i++) {
        const q = schnitt(a, b, S.p[i - 1], S.p[i]);
        if (q) aus.push([q[0] * l, S.H[i - 1] + (S.H[i] - S.H[i - 1]) * q[1]]);
      }
    return aus.sort((u, v) => u[0] - v[0]);
  };
  for (const { p } of HANGSTRASSEN)
    if (p.length > 2) alle.push(dammbau('stufen', [p[0], p.at(-1)], 8, RAMPEN.stufen, querungen(p[0], p.at(-1)))); // prettier-ignore
  for (const [x0, y0, x1, y1, w] of LANDWEGE) {
    if (w >= 11) continue;
    const l = hypot(x1 - x0, y1 - y0),
      an = (u) => [x0 + ((x1 - x0) * u) / l, y0 + ((y1 - y0) * u) / l],
      stuecke = [];
    for (const [u, h] of querungen([x0, y0], [x1, y1])) {
      const ende = (z) => {
          let d = 60;
          while (u + z * d > 0 && u + z * d < l && h - RAMPEN.feldweg * (d - 40) > landboden(...an(u + z * d))) d += 20;
          return min(l, max(0, u + z * (d + AUSLAUF)));
        },
        [a, b] = [ende(-1), ende(1)],
        zuvor = stuecke.at(-1);
      if (zuvor && a <= zuvor.b) {
        zuvor.b = max(b, zuvor.b);
        zuvor.hoch.push([u, h]);
      } else stuecke.push({ a, b, hoch: [[u, h]] });
    }
    // Ist er selbst zu steil, liegt er ganz auf einem niedrigen Damm
    let steil = 0;
    for (let u = 30; u <= l; u += 30) steil = max(steil, abs(landboden(...an(u)) - landboden(...an(u - 30))) / 30);
    if (steil > RAMPEN.feldweg) {
      const hoch = stuecke.flatMap((q) => q.hoch);
      stuecke.splice(0, stuecke.length, { a: 0, b: l, hoch });
    }
    for (const { a, b, hoch } of stuecke)
      alle.push(dammbau('feldweg', [an(a), an(b)], w, RAMPEN.feldweg, hoch.map(([u, h]) => [u - a, h]))); // prettier-ignore
  }
  const faecher = new Map();
  alle.forEach((S, n) => {
    const r = S.breit / 2 + 1;
    for (let i = 1; i < S.p.length; i++) {
      const [a, b] = [S.p[i - 1], S.p[i]];
      for (let u = floor((min(a[0], b[0]) - r) / 100); u <= (max(a[0], b[0]) + r) / 100; u++)
        for (let v = floor((min(a[1], b[1]) - r) / 100); v <= (max(a[1], b[1]) + r) / 100; v++) {
          const k = u * 10000 + v;
          if (!faecher.has(k)) faecher.set(k, []);
          faecher.get(k).push([n, i - 1]);
        }
    }
  });
  return (hangteile = { alle, strassen, faecher });
}
/** Höhe der Straße, der Stufen oder der Rampe am Hang an dieser Stelle, oder null daneben */
export function hangstrasse(x, y) {
  const { alle, faecher } = hangbau(),
    hier = faecher.get(floor(x / 100) * 10000 + floor(y / 100));
  if (!hier) return null;
  let [h, nah, rang] = [null, Infinity, 9];
  for (const [n, i] of hier) {
    const S = alle[n],
      [a, b] = [S.p[i], S.p[i + 1]],
      [u, v] = [b[0] - a[0], b[1] - a[1]],
      t = min(1, max(0, ((x - a[0]) * u + (y - a[1]) * v) / (u * u + v * v))),
      d = hypot(x - a[0] - t * u, y - a[1] - t * v),
      r = S.art === 'strasse' ? 0 : 1; // auf der Kreuzung gilt die Straße
    if (d > S.breit / 2 + 0.6 || r > rang || (r === rang && d >= nah)) continue;
    const g = boden(x, y),
      k = S.auslauf(S.s[i] + (S.s[i + 1] - S.s[i]) * t);
    [h, nah, rang] = [g + (S.H[i] + (S.H[i + 1] - S.H[i]) * t - g) * k, d, r];
  }
  return h;
}

/**
 * Das Gerstenfeld für den Omer im Land neben der Stadt, dessen »Ertrag denen zum Brot dient, die an der Stadt arbeiten« (Jecheskel
 * 48:18). Gebaut wie im Zweiten Tempel (mikdash/feld.js); x, y = seine Ecke im Nordwesten. ANNAHME: diese Stelle.
 */
export const OMERFELD = { x: 16170, y: -12060, lang: 62, tief: 128 };
/** Hier wächst sonst nichts */
export const imOmerfeld = (x, y, luft = 12) =>
  x > OMERFELD.x - luft && x < OMERFELD.x + OMERFELD.lang + luft && y > OMERFELD.y - luft && y < OMERFELD.y + OMERFELD.tief + luft; // prettier-ignore

// ---------- Menschen und die rote Kuh ----------
const zufall = (n) => {
  const s = sin(n * 127.1 + 311.7) * 43758.5453;
  return s - floor(s);
};
/** Wer am Schiloach und auf dem Stufenweg unterwegs ist: [{ x, y, h, w, geht, art, farbe }] */
export function pilger(t) {
  const V = VERSATZ.weg,
    aus = [],
    oben = BERG.y1 + 8,
    unten = SCHILOACH.platz[2] + 6,
    lang = unten - oben;
  for (let i = 0; i < 150; i++) {
    const z = (j) => zufall(i * 19 + j),
      hin = i % 3 ? 1 : -1, // zwei von drei gehen hinauf
      s = rest(z(1) * lang + t * (1.6 + z(2) * 0.9), lang),
      y = hin > 0 ? unten - s : oben + s,
      x = (STUFENWEG.x0 + STUFENWEG.x1) / 2 + (hin > 0 ? 1.4 + z(3) * 5 : -1.4 - z(3) * 5);
    aus.push({ x: x + V.x, y: y + V.y, h: standhoehe(x, y) + V.h, w: (-hin * PI) / 2, geht: true, art: z(4) < 0.18 ? 'kind' : 'gross', farbe: z(5) }); // prettier-ignore
  }
  for (let i = 0; i < 40; i++) {
    const z = (j) => zufall(i * 31 + 900 + j),
      x = SCHILOACH.x0 + 24 + z(1) * (SCHILOACH.x1 - SCHILOACH.x0 - 40),
      y = SCHILOACH.y0 - 14 + z(2) * 22; // am Rand und auf den oberen Stufen
    aus.push({ x: x + V.x, y: y + V.y, h: standhoehe(x, y) + V.h, w: PI / 2 + (z(3) - 0.5), geht: false, art: z(4) < 0.2 ? 'kind' : 'gross', farbe: z(5) }); // prettier-ignore
  }
  return aus;
}
/**
 * In den Höfen: wer durch das Nordtor kommt, geht zum Südtor hinaus, und umgekehrt (46:9); in den Zellen die Torwächter (40:7,
 * Raschi). Wer hier wie Dienst tut, folgt als eigenes Paket.
 */
export function hofleute(t) {
  const aus = WAECHTER.map(([x, y, w], i) => {
    const [a, b] = nachWelt(x, y);
    return {
      x: a,
      y: b,
      h: stand(a, b),
      w,
      geht: false,
      art: 'gross',
      farbe: zufall(i + 7000),
      wacht: max(abs(x), abs(y)) > 150,
    };
  });
  for (let i = 0; i < 90; i++) {
    const z = (j) => zufall(i * 23 + 5000 + j),
      hin = i % 2 ? 1 : -1,
      s = rest(z(1) * FESTLANG + t * (1.4 + z(2) * 0.7), FESTLANG),
      [x, y, w] = aufFestweg(hin > 0 ? s : FESTLANG - s, -hin * (0.35 + z(3) * 0.8)),
      [a, b] = nachWelt(x, y);
    aus.push({ x: a, y: b, h: stand(a, b), w: hin > 0 ? w : w + PI, geht: true, art: z(4) < 0.15 ? 'kind' : 'gross', farbe: z(5) }); // prettier-ignore
  }
  return aus;
}
/**
 * Der Zug über den Übergang: der Kohen, die Kuh allein, ohne ein zweites Tier (Para 3:7), und alle, die helfen. Die Ältesten sind
 * zu Fuß vorausgegangen und stehen schon auf dem Ölberg (3:7). Mehr zeigt diese Ansicht nicht; das Verbrennen steht nur im Text.
 */
export function kuhzug(t) {
  const U = UEBERGANG,
    s = 60 + rest(t * 2.2, U.x1 - U.x0 - 120),
    p = (ds, quer) => ({ x: U.x0 + s + ds, y: U.y + quer, h: deck(U.x0 + s + ds), w: 0, geht: true, art: 'gross' });
  const S = STAETTE;
  return {
    kuh: p(0, 0),
    leute: [
      { ...p(8, 0), farbe: 0.36 },
      { ...p(-8, -2.5), farbe: 0.1 },
      { ...p(-9, 2.5), farbe: 0.95 },
      { ...p(-13, 0), farbe: 0.2 },
      ...Array.from({ length: 12 }, (_, i) => ({ x: S.x0 + 46 + (i % 6) * 5, y: S.y0 + 24 + floor(i / 6) * 6, h: S.h, w: PI * 0.8, geht: false, art: 'gross', farbe: zufall(i + 40) })), // prettier-ignore
    ],
  };
}

// ---------- Zu Fuß ----------
const WEG = VERSATZ.weg,
  HOEFE = { x0: ORT.x + RAHMEN.x0, x1: ORT.x + RAHMEN.x1, y0: ORT.y + RAHMEN.y0, y1: ORT.y + RAHMEN.y1 };
const beiHoefen = (x, y) => x > HOEFE.x0 && x < HOEFE.x1 && y > HOEFE.y0 && y < HOEFE.y1;
const imLauf = (x, y) => x >= UEBERGANG.x0 - 8 && x <= UEBERGANG.x1 + 2 && abs(y - UEBERGANG.y) < UEBERGANG.breit / 2 - 1.2; // prettier-ignore
const inStaette = (x, y) => x > STAETTE.x0 && x < STAETTE.x1 && y > STAETTE.y0 && y < STAETTE.y1;
const imWegfeld = (x, y) => abs(x - HAUS.x) < 200 && y > HAUS.y + H + 6.01 && y < WEG.y + SCHILOACH.platz[3] + 4;
/** Höhe, auf der jemand steht */
export function stand(x, y) {
  const [u, v] = [x - HAUS.x, y - HAUS.y];
  if (max(abs(u), abs(v)) < H + 6.02)
    return GIPFEL + ((beiHoefen(x, y) ? bodenhoehe(...nachHaus(x, y)) : null) ?? grund(u));
  if (inStaette(x, y)) {
    const B = BAD,
      tief = x > B.x0 && x < B.x1 && y > B.y0 && y < B.y1;
    return STAETTE.h - (tief ? 4 : 0);
  }
  if (imLauf(x, y)) return deck(max(UEBERGANG.x0, x));
  if (imWegfeld(x, y)) return standhoehe(x - WEG.x, y - WEG.y) + WEG.h;
  if (max(abs(x), abs(y)) < HALB) return 0;
  const [a, b] = LANDORTE.regierung;
  if (y - b >= -13 && y - b < 9.04) {
    const i = max(0, Math.ceil((y - b - 1) / 1.34));
    if (abs(x - a) < 43 + i) return boden(x, y) + 0.42 + (6 - i) * 0.37;
  }
  return wegboden(x, y);
}
/** Tore des Berges: zwei im Süden, je eines im Osten, Westen und Norden (Middot 1:3; Zurat Beit HaMikdasch 75) */
export const BERGTORE = [
  { id: 'chulda-west', name: 'Chulda', seite: 'sued', u: -40, h: 0 },
  { id: 'chulda-ost', name: 'Chulda', seite: 'sued', u: 40, h: 0 },
  { id: 'schuschan', name: 'Schuschan', seite: 'ost', u: ACHSE - HAUS.y, h: -10 },
  { id: 'kiponos', name: 'Kiponos', seite: 'west', u: ACHSE - HAUS.y, h: 0 },
  { id: 'tadi', name: 'Tadi', seite: 'nord', u: 0, h: 0 },
];
function inMauer(x, y) {
  const [u, v] = [x - HAUS.x, y - HAUS.y],
    d = max(abs(u), abs(v)) - H;
  if (d < -0.8 || d > MAUER.dick + 0.8) return false;
  const seite = abs(u) > abs(v) ? (u > 0 ? 'ost' : 'west') : v > 0 ? 'sued' : 'nord',
    laengs = abs(u) > abs(v) ? v : u;
  return !BERGTORE.some((t) => t.seite === seite && abs(t.u - laengs) < 4.2);
}
/** Kann jemand von a nach b gehen? Häuser, Mauern, Wasser und jähe Abhänge halten auf. */
// Nur die neuen Baukörper und Wasserbecken sperren, die Zugänge und Höfe bleiben begehbar.
const hindernisse = {
  regierung: [
    [0, -40, 106, 42],
    [0, -28, 34, 26],
    ...[-1, 1].flatMap((s) => [
      [s * 78, -6, 36, 125],
      [s * 72, -64, 58, 25],
      [s * 29, 43, 26, 49],
    ]),
  ],
  residenz: [
    [0, -36, 116, 22],
    [-13, -42, 54, 18],
    [12, 7, 17, 29],
    [-16, 9, 8, 4],
    ...[-1, 1].flatMap((s) => [
      [s * 43, -3, 19, 53],
      [s * 37, 42, 60, 1.6],
      [s * 65, 0, 1.6, 86],
    ]),
  ],
  kelter: [
    [-16, 3, 26, 25],
    [-16, 28, 8, 24],
    [-16, 35, 16, 12],
    [12, 5, 20, 9],
    [12, 33, 22, 14],
  ],
  kornmuehle: [
    [-16, -44, 50, 16],
    [-17, 7, 8, 8],
    [3, 7, 8, 8],
    [16, 24, 16, 16],
  ],
  oelmuehle: [
    [-13, 10, 20, 20],
    [14, 3, 23, 7],
  ],
  dattelhain: [
    [-18, 12, 31, 32],
    [18, 5, 16, 8],
  ],
};
for (const art of ['kelter', 'oelmuehle', 'kornmuehle', 'dattelhain'])
  hindernisse[art].push([-9, -32, 75, 20], [-41, 16, 9, 20]);
function amBau(x, y) {
  for (const [art, [a, b]] of STANDORTE) {
    const rechtecke = hindernisse[art];
    if (!rechtecke) continue;
    if (abs(x - a) > 110 || abs(y - b) > 90) continue;
    if (rechtecke.some(([u, v, l, t]) => abs(x - a - u) < l / 2 + 0.6 && abs(y - b - v) < t / 2 + 0.6)) return true;
  }
  return false;
}
/** Die Synagoge am Berg: quer gestellt, darum ist ihre Länge von Westen nach Osten */
const anSynagoge = (a, b) => abs(a - AM_BERG.x) < SYNAGOGE.t / 2 + 1 && abs(b - AM_BERG.y) < SYNAGOGE.b / 2 + 1;
let mauerSteht = true;
/** Ohne Mauer (Secharja 2:8) geht man überall aus der Stadt */
export const setzeMauer = (steht) => (mauerSteht = steht);
export function frei(x, y, vx = x, vy = y) {
  const weit = max(abs(x), abs(y));
  if (mauerSteht && weit > HALB - 24 && weit < HALB + 40) {
    // Durch die Mauer geht es nur in den zwölf Toren
    const quer = abs(x) > abs(y) ? y : x,
      ab = min(...TORACHSEN.map((a) => abs(quer - a)));
    if (ab > 47.5 && (ab < 90 || (weit > HALB - 2 && weit < HALB + 18))) return false;
  }
  if (weit < HALB) return !imHaus(x, y);
  const o = anteil(x, y);
  if (amBau(x, y) || (o && steht(o, x, y))) return false;
  if (inMauer(x, y)) return false;
  if (beiHoefen(x, y) && versperrt(...nachHaus(x, y))) return false;
  if (anSynagoge(...nachHaus(x, y))) return false;
  const P = HOLZSTOSS;
  if (abs(x - P.x) < P.l / 2 + 1 && abs(y - P.y) < P.b / 2 + 1) return false;
  if (imWegfeld(x, y)) {
    const tief = schiloachtiefe(x - WEG.x, y - WEG.y);
    if (tief !== null && tief > SCHILOACH.wasser + 1.4) return false; // weiter als bis zur Hüfte geht es nicht hinein
  }
  const s = abs(x - HAUS.x) - H;
  // Man geht in den Strom hinein, so weit das Wasser bis zu den Hüften reicht (Jecheskel 47:3–5; Joma 77b)
  if (s > 0 && stromtiefe(x, y) >= HUEFTE && !BRUECKEN.some((b) => abs(b.x - x) < 24 && abs(b.y - y) < b.l))
    return imLauf(x, y);
  return abs(stand(x, y) - stand(vx, vy)) < 1.2 + 0.9 * hypot(x - vx, y - vy);
}

// GLO-90, zeilenweise von Nordwesten nach Südosten.
function hoehenband() {
  return `
Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzg5ODg5Ojs8PT4+PD0+QEBAPz8/Pz8/Pz8+Pj9CRUdJS01OS0xNTVBUVl5jYWJlaGlqbW5xcnZ9hY2Qjo6V
lpaZnJ6ioZyenp6cm5mcmJKKhoaGhX1uaF5OOjEsKiglIiAeGxgWFRQSEhAPDgoLDxATFhogJiwxNDtBSFFJSktJTFJcZWl1gIqRlZWSnJyamJaiqqqpqKqs
rDc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzg4ODg4OTs7PD4+PTw9Pj9AQEBAQEBAQD8+Pz8/QUNFR0lMTk9QTk9SVlhdX15gY2JnbW5xdnZ2fIaKi4mM
kZibnZ6ho6CjoZ6empWVmJOOi4iEgX+Aal9URDYvKygmIyEhIh0YFhUTEhIQDg4KCg4QExUZHSMpLDM+QklMRD9ET1plamhseIGJjpCMiJGTj5Kco6anqKep
qao3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzg5ODg4ODk6Ojw9PDw8PD0+P0BBQkFAQEA/P0BAQEJDRUdIS01QUlBSU1RWWlxcXV5hZGdobHFycXh9fH+E
ho+Ymp2goqOipaShnZyTmJePjIqKiYV4emZWRzs0LionJSQkJSMeGBYUExIQDw8OCQoOEBIVGBsgJiswOENKRjw/TFhhaWVibHiBh4aJh4GIjpScoZ6foaWn
p6emNzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzg5OTk4OTg5OTo7PDs7PD0+P0BBQkJBQUBAPz9BQUBCREZISktNT1JSUlNUVllZWltdYmdrcG9ubHN6eHt/
gYiLk5edoaKipKWkoJmVkJaSjYiIhoSAdm5kUEA3Mi4rKCYlJyYfHBgWFRQSEA4NDAkMDxASFBcZHSQsMTlBOzg6SVJZYGNcYWp2gIWDgH+Ej5mfoJqZnJ+k
qqmnpDc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc4OTo5OTk5OTk5Ojo6Ozs8Pj4/QEJCQUFAPz9AQEBBQkVGSEpMTU5QUlRWVldaV1hZW19kbHBzdXR2eHyC
hoeQkJCZoKKgoKCiop6Xj4qMiIaChIF9eHJpWk1ANzMvLCknJigkIB0aGBYUEhAOCgoLDg8QEhQWGBogKC01OS80QExYWVVUVGFmcnqAe3eAjpmenpiTm6Ck
p6ypqKg3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3OTk6OTk5OTk5OTo6PDw8PD09PkBAQUFBQUBAQEFBQkNHSUtMS0xOUFRXWVlaXFpZXF5eYmhuc3N2enuC
jI2MkZaTl6CioKGfoaGdmJGLhoB+fH17fHdvZVZJRUM8NC0pJyYlIyMgHBkWExEQDQkMDg4PEBIUFRcZHSIoLjAvOT5IVVJJTFJfYmxzeW9xg5SbnZSSmJ6k
q6urqKusNzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3ODk6OTk5OTk5OTk7PD09PT4+Pj4/P0FCQkFAQEFBQUBAR0pMSktNUFJVWFlaWlxbXF9gYGFma29vdnx/
g46RkpKTmJ2io6KhnaCemZWTjoaAenh5dnRuZFxaVlJORj4xKignJygmIBwYFRIREAwJCgwODhASExUWGBseIiUmLDE2PkpIREhSXFtlb3ZpbX2QlJSLkZuf
pq2sqqirrDc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzg5Ojk5OTk5OTk5Ojw8PDw+Pz9APz9BQkJBQUFCQkJCQkVISElKTFBTVFVYWVlcXV5gYmVkZ251d3uA
hoaLj5WYlpugo6GhopqcnJWSkYuEgHx3dnNuZ1tSVlZRTEZANispKisrJh4ZFhQSEA8OCggKDA4PERMUFhgaHB4iKCwwMjY/Pj9HUlNWY21zZmh2hIF/h5KZ
naarq6mqrKw3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc4Ojo5Ojo6Ojk5OTo7Ozs8Pj4/P0BBQkJCQUJCQkNDQ0NERkhKTE5QUlVXWFhYWlteX2JkZmdscXZ8
gIWIjJGXmZudoKKfnp2WlpSQjpCLhoN/enRsZl9VTE1MR0NAOjYyKSoqKCMcFxUSERAODQsICQsNDxASFBYYGRocHiQqMzk7OTo+SE9MVl9la2JgbXJtdIOC
iZimqqqqrK2rNzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc4OTo5Ojs7Ojo5OTo6Ojs7PT4+P0BAQkNCQkJDQkJDRERFRUZKSk1RUVRXWVpZWVhZXFxgY2Rob3R5
d32JjpCUmJiam56fnZ2blZGMiY2PiISCf317cWleVlNORkRAPDxAPi4lIyEeGhcVEhAPDgwKCAgKDA4QEhQVFxgZGhwgJy41PTw7QUpKRk5SVFxeV2BiZG1z
doOWpKirrK6sqjc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3ODo6OTo7Ozo6Ojo6Ojo7Oz0+P0BAQEJCQkJCQ0NDREVFRkZGSEpNUFJTVFdZWllVV1ldX2JkaHB3
fn9+iI2QkZaXl5icm5ucnJqUiYaKiIWCgIGAfHNsY11YUkpLRkNHSkU8KCEeGxkXFRMRDw4MCwkICQsOEBITFBUWFxkbISkrLTU2NT1CPj1CREhPU1BXY3Jx
cIKOlZ2lq6ysq6o3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3ODk6OTk6PDw7Ojo6Ojo7PDw+Pz8/P0BBQkFBQkREREZGR0dHR0dJS05QUVNWV1lWVFZZWl5iZ2lu
eX6Bg4SHiY2Sk5SVmZmYmZeTjYeCgoCCgHx9fXdvZ2FcWFVSUVJOTk1IQSwgHBoYFxUTEhAODQsJCAgKDQ8REhMUFRYYHCQnJikyMDA0NjlAR0pIS01UYneF
fn6MnZ6gqKqqqqqoNzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzg5Ojk6Ozw7Ojo7Ojo6Ozw9Pz8+PkBAQEFAQUJERUZISElISUhJSEpMT1BSVFVVUlNVV1peZXBy
c3N6foOHjIyQlpWUlJmYlpaVjoqFf3x6fn96eXt4cWZgWldVVFRTUE1JRD0rHhoYFxYVExEQDg0LCQgICg0PEBITFBUWGBsgICIoMiwsMjhASE9XXF1ZYnaJ
koyRmKKkp6qqqKmppzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc5Ojk5Ojs7Ojo7Ojo6Ojs8Pj8+PT8/P0BAQEFCREVHSUxNSkpKSklJSkxOT1BRUVJUVlhcYWlx
eH12eH+AhIeJj5SVlJOXmJaVlJGRjIWAfHt+e3h6d25lYFpXV1ZSUExJRD0zJBwaGBcVFBMREA4NCwkHCAoNDxARExQVFhcaHB0fJSspLjc/RkpOWGRsbHOE
lJeSlZyjp6mqqaeop6Y3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc4Ojo5Ojs8Ozo7PDs6Ojs7PD4+PT0+Pj9AP0BBQ0RGSEtOT0xMS0pKSktMTU5QUFFTVVdaYGVs
c3yBgX6AhoyNko6TlJOSlJeWlZWVlZGLh4R+end0cm5nZGBXUFRUUk1GQjs0LCAbGRgWFRQSERAODQsJBwgLDQ8QERIUFRYXGRocHiMoKC84P0JGRk9fbXuD
jJeYlpiepqioqKenp6amNzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3OTo6OTo7PDs7PDw7Ojo7Oz0+PD09PT4+Pz9AQkNFR0lMUFJQUE5MS0xMTlBTVlZTVFZYXmVp
bnZ+hYeJhoaLj5iWlJOTkpSWlpSTlJKPiYaFgHpxamRgXF1aUkhHSkhGQjw2MSogGxkYFhUUEhEPDg0MCggICw0OEBESExUWFxkaHB4iJicwNzs+QERNXG6B
i4+VlZeboKWmpqempaalpzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3ODo7Ojo7PDs7Oz09Ozs7Ozw9PDw9PT0+Pj4/QUJDRUdJTFBSU1FOTUxMTlBUWF5eWVhXW2Js
cHR6g4iNj5GRkpKZmJSTk5STlJOSk5WQhoJ/fXp4dG9kWVRTUUxGQUFAPTo2Mi8sIhsZFxYUExIRDw4MCwoIBwsNDhAREhMVFhcZGhweICIlMDY5PD9ETmBz
hIqKkJSVmZ2ho6SlpaSko6U3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzg6Ojo7PDw7Ozw9PTw8Ozs8PDw9PT4+Pj4/QEJDREZISEtNTk9NTE1NTVBTWF1gY2JfW2Fo
am50fYiLjZCSl5yampmYmZublJKQkpWUjYWCgHx2c29pX1tVUExNSkQ9OTc1NTQwKiIbGRcWFBMSEA8ODAsKCAcKDQ4PERITFBYXGRocHh8hJS4zNjtAR1Be
cYODh4+UkZOYnKCjpKSjpKKiNzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzg4OTk6Ozw7Ozw9Pj09PDs7PDw8PT4+Pj4/QEFCREVGSEhKSkpKSktNT09QVFdaXGBiYWFl
a3B0eHuDhouPk5uenZuam5ycmZKOj5OWlZCIgn58enhyZ19bWVdWVE1GQz8+PDw4MSojGxgXFhQTEhAPDgwKCQgICw0ODxASExQWFxgaHB4gIiYsMDU8RU5Z
ZXJ7fYWKkI6SnaKkpKSko6KioDc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc4ODg4OTo8Ozw8PT4+Pjw8PD08PD09Pj8/QEBBQ0RFRkdJSEhISEpLTE9QUlRVV1pbXGBm
aW1xd36Ci5CRkZifnJqblZWalpiTjY2SmJaQioSBgX54cWhjZGFeWlNOT1BMSEVANy8oIxwZFxYUExEQDg0LCQkHCAsMDQ4QERMUFRcYGhweICImKzA2PUVL
VV5maXF5foiKjp2np6ako6KgoJ43Nzc3Nzc3Nzc3Nzc3Nzc3Nzc4ODg5OTk6PDs8PT4+Pj49PT4+PT09PT4+P0BBQkNEREVFR0ZHR0lMTU5OUldbWlleX11i
am5ydHh8gIeOlJaYm5qWmJiQl5KUlI+NlZmYlI6Ih4R+dm5oZmNeWVZTVVZUUkxJPzUtJyMdGRcWFBMRDw4MCgkIBwgKDA0ODxETFBUXGBocHiAjJy40NzxC
RkxRWGJudX2BhYycpaenpqWioJ+cNzc3Nzc3Nzc3Nzc3Nzc3Nzc3OTo5OTk5Ojw8PD09Pj4+Pj4/QD4+Pj4+Pj9AQEFCQ0NDREVGR0hKTk9QUVJWXF5cXWBi
Z25zdnl+goSHjZCPjpGUk5aVjI6MjI+Lj5eam5iRjYiDfHFpZGBcWVZUUVVWVlJJRT80LSgkHxoYFhQSEA8NCwkICAcICgsMDQ8QEhQVFhgaHB8hJCoyOT1C
SVNYWmBuf4SJiIyVnaOkpaampaWinDc3Nzc3Nzc3Nzc3Nzc3Nzc3ODo6OTo5Ojw8PDw9PT0+Pz8/QEA/Pz8/Pj9AQUJCQ0REQ0RGR0hKS05NTlBRVVxgYV5g
Zm1zdXZ9gIKHio2PioiKjZKUkYmFiIiKjJCTl5uYko2HgXtzaGFeWlhWVFFQUVJRTEI6NC4qJiIbGBYTEhAODAoICAgHBwkKDAwOEBETFBYYGh8jJSctNTtC
S1hkaGt0eoSMk42Rm6KipKSjpKSmo543Nzc3Nzc3Nzc3Nzc3Nzc3Nzk7Ojo6OTo8PDw9Pj4+Pj9AQEFBQEBAPz9AQEFCQ0RGR0ZERUZISkpMTU9QUlRaYWRi
YWp0e319hIeDgIKHiYeFiY+Uj4mEiI+NjpSWl5iZmZKKhYB7cmZiX1tXVVVUTkxPU1FFPTUuKickHBgVExEPDAsKCAcICAYICgsMDQ8QEhMVGB4jKC4vMjg+
RVNganF2foSMk5eSlJyhoqOjoaChpKGdNzc3Nzc3Nzc3Nzc3Nzc3Nzc5Ozo6Ojo6Ozs8PT4+Pj4/QEBAQEBBQEA/QEFBQkNERkhJR0ZGR0lLTVBUVFhYWmFj
ZGJsdnx8foGBfICFg4WFiI2Sk4yCg5CUl5mcnJmXlpiVioR+eG1nZmZgWVRUU1BMS0xLQz02LysoJx8YFRIQDgwKCQcHBwcGBwkKCwwODxEUFhshJiwyNjpA
QURNVVxodH6EjZSXl5ieoKGgoJ+en5+dmzc3Nzc3Nzc3Nzc3Nzc3Nzc4Ojo6Ojo6Ojo7PD08PT0+Pj8/P0BAQEFAQEBBQUJDREZISkpKR0dKTE5UWVtgXVxg
XV5faHJ0dHd5eX2FioqMjY6Pko+EgIaSlpmanJybmJWWloqCeHBqbWxrZFtVU1BOS0dFR0E7My4rKCQeFxMRDw0LCQgHBgcHBgcICQoLDA8RFBkeJCs0ODo9
QkZITVZdZHR/hIqQlZqbnp6enZycm5qamZk3Nzc3Nzc3Nzc3Nzc3Nzc4OTo6Ojo6Ojo6Ojs7PD09PT4/Pz4/P0BAQUFBQUJDREVHSUxMTUlHSUxOU1hdY2Rh
X1lZW2NqcHt/hIeHi4+MiIuMioyKf3+IkZeYmJmbmpeTlZOLgHZybXNwbGZfWFVSUlBJSEc9NS8rKScmIhgSDw4LCQgHBgYGBgYGBwgJCgwOERUbIScvNjw/
QURJTlVja2hzfYWKkJmcm5ubmpqamZmYl5eXNzc3Nzc3Nzc3Nzc3Nzc3ODo6Ojs7Ojo6Ojo7Ozw8PD0+Pj4+Pz8/QEFBQkJCQ0RGSEpMTU5MSUlKTlFUWmFi
XllWWVxlbnV+hISFjZCQhYiQi4F+gn+CjZabl5WWmJiUjo6NioF8dnR1cGlkX1pXWFhRTE1LPDIxMi0vMSscEQ4MCggHBQUFBQYGBgYGBwkLDREWHSUuMjY8
QURHTVhkcHt6foSGi5Scm5qZmZiYmJmYl5aWljc3Nzc3Nzc3Nzc3Nzc3ODk6Ojs7Ozo6Ojo6Ozs7PDw8PT09Pj4+P0BAQUJDQ0RFR0hJS01OT05MSktNT1JX
VlRTVVdYYGhsbnZ1cYCCgXyCiH99gYWLi5GYm5iSlZaVk4qHiIiEf3x5dG5pZ2NdW1pXUlNRSD40NTc0NzgyIhAMCgoIBQMEBAQFBQUEBAYICQwSGSEqNDg6
P0FGS1RkcnqEh42TkpSanJqZmZiYl5iYmJeXlpY3Nzc3Nzc3Nzc3Nzc3Nzg5Ojs7Ozs6Ojo6Ozs7Ozw8PDw9PT0+Pj4/QEFCQ0RFRkdISEpLTE1PUU5MTU1O
T1BRUlNUWGJpbmxrcW95dHV3eHt9goqQlpeXlpaUkJSTlZSOiISHhHx7dnBraWZjYF5aWlpXUEU8NjQ2ODs4LyAPCgkIBwQCAgICAgMCAgIDBggMEhojLjY6
PkFFSE1VYmpwfYqRl5ibnJybmpmYmJeYl5eYl5eWNzc3Nzc3Nzc3Nzc3Nzc5Ojo7PDs7Ozo7Ozw8PDw8PDw9PT4+Pj4/P0BBQkNERUdJSUhJSktMTlBRUlNR
UE9SVlhWV15pdn96dXtxdnR2gICAio2XmpmTlZKRjo6Rk5eXlJCFhIF5d3Jyb2xoZmJgX2FeVktBOjY0NTk7Ny4dDQkHBwUCAgICAgICAgICAgQHDRUeJjE5
PEBGTFJTWF1haHeCiZKXmpucmpqZmJeXlpeYmZmYmDc3Nzc3Nzc3Nzc3Nzc4ODo7PDw8Ozw7Ozs8PD09PT09PT4+Pj4/QEBAQEFCQ0VHSkpKS0xNTU9QUlVX
VlZSU1hbWVhhbnqBg4eIfXiBeHx+hoeIlZaQio2Oj4+QkpWYlJCOhX+CenZ1d3RuaWVnZmVhWU5EPTk2NDMzMi8qGAsIBgUEAgICAgICAgICAgICBg4XICoz
OT5FTVRgYWJpbm50eIGOl5qcm5qbm5qZl5aYmZuamZg3Nzc3Nzc3Nzc3Nzc3ODg6Ozw8PDw8Ozs7Ozw9PT4+Pj4+Pj8/P0BAQEFCQ0RGSUtLTExNT09QUlVX
WVpZVVVYW1paY253fYGGiIiCh4CAgYB/gYuNiY+Pj5iXlpeYmZSPioV+fHp1dHRycGpnbG5pYVhKQjs4NjU0MS4sJxMIBgUEAgICAgICAgICAgICAgUPGiIs
Nj9GTFRaZ3BvdoKEhYWEj5uenZybm5ubmZaWmJqampiYNzc3Nzc3Nzc3Nzc3ODk5Ojo7Ozw9PDs7Ozw8PD0+Pz8+Pj4/QEBAQUFCQ0RGSEtNTE1PT1FRUVJV
V1lcWldYV1pcW2NveX2BhYiMjIuLjI6IhoOGh4+WmZObnZuYlZOPjIiEf3l4bmxsa2xnZmtuaWJWSD46NzU1MzExMCcNBgUEAwICAgICAgICAgICAgIHEx0o
ND5GTlFYXWVud4KNlJSRkJecn56cnJuampiVlZiYmpqYlzc3Nzc3Nzc3Nzc3ODo6OTo6Ojw9Pjw8PDw8PDw9Pj8/Pz8/P0BBQUJCQkNFRklMTU1OT1BSU1JT
VllcYFxaXlpdYV5kb3Z8g4SHio2PkJCTkpCJjo6RmqGal5qZlo+PioeGg3p2c3FybGhmYmBlaGVcTkQ9Ojc2Njc3NzEfCQUFBAICAgICAgICAgICAgICCRUi
MjxDSlBVXGFlbHV/i5aalpacnp6cm5yamZeWlJWWmJqZl5Y3Nzc3Nzc3Nzc3Nzk7Ojk6Ojs8PT09Pj08PDw8PT4+Pz9AQEBAQUFCQ0NERkhKTExMTU1OUFNR
UlZaX2BcXGBfYmZiZ3F4fH+ChIiLjpGTlJSVjpOWlZado5yVlZSMiYaEhIJ7dHZ8enVxaWRdYGJfVkxBPDo4ODo/PTYvFgYEBAMCAgICAgICAgICAgICBQ0Z
KTdARUxRVFlcY251gIqSmZeanp6dm5qbmpiVlJSVlpiamZeVNzc3Nzc3Nzc3Nzg6Ozo6Ojo7Ozw8Pj49PTw8PT0+Pj4/QEFBQUFBQkNEREZISElJSktMTVBQ
UVJWWF1gXl9gYWVnYmhudXp/gYOFio2OkY6SlpSXnKCem6GelpSSioSDgYF/fn5+enh1c21mXV1dVU1HQDw6Ojw+QDs0LxYFBAMCAgICAgICAgICAgICAgYQ
ISoyPEZNUFRXXGRrcnuCipCXnp6enZybmpiWlJSUlpeZmpiWlTc3Nzc3Nzc3Nzg6Ojs6Ojo6Ojo7PD4+Pj49PT09Pj4/P0BBQkJCQkNDREVGR0hISUpMTUxO
UFJUVFVYXV9hZGVlZmVob3h+gH6Ag4iKjouLkJaXmqGmoZ6inpeWlIyGg4B+fH+DgH10c3JuY1xYVUxGQj8+PT1AQkE6Mi0VBAICAgICAgICAgICAgICAgII
Fiw5PEFJT1JVWmJqcHJ3fYWNmZ+dnJ2cmpmWlJSTlJWXmZqXlZQ3Nzc3Nzc3Nzc5Ozs6Ozs6Ozs7PD0+P0BAPj09Pj4+P0BBQkJDQkNEREVGR0hLS0tKTE5O
TlBTVlhYV1teYWRnaGlmZm52eHh8goeIiYeHi42SlJqkqqKgoZ2ZlZGMh4OAfXuBhH96cXBubmRYUk9JQ0E+PT0/PD9AOjQrEQICAgICAgICAgICAgICAgIC
Cx0wP0dNUVRWWV5pcXp+goWNlp6fnZubmpmXlZOTkpSWl5mZl5WUNzc3Nzc3Nzc4Ojw7Ozw8PDw7Ozw+P0BBQD49PT4+Pj9AQUFCQ0NEREVGSUpJSkxLTE1O
T1BSVFZbWFhZW11gY2ZoY2RqcHR9gYSIhoOChYeLjpKdqKqkn56bmJKRjIaCgH14fYB6dm9sampnXFBLSERAPj08Ozc2NzYzJAsCAgICAgICAgICAgICAgIC
Aw8iN0RLUFRXWl1ibHiEjZKUmZ6gn56bmZeWlpSTkpOVlpiZmJaUkzc3Nzc3Nzc3OTs8Ozw8PD08PDw9Pj9AQkE/Pj4+Pj8/QEBBQkNERUVGSEtMSktMTExN
T1BSU1VYXFpYWlxcW15hYGBka3B1d3p/goB+gIKEh42WoKyrpJ6alpSPjo2HhoaAeXl7dnNwa2ZkZF9XTkxHQD48PDo5NTMzLBcFAgICAgICAgICAgICAgIC
AgcVKD1KUFNWWl5iaHB8ipaZmpugoJ6cm5iVlJSUkpKUlZaXmJeWlJM3Nzc3Nzc3ODo8PDs8PT09PDw8PT4/QUNCQD4+Pj4/QEBAQUJDREZHSEpMTExMTU5P
Tk5QUlRXWl5cWVxhYl9eXV5gZGltcXJ0enx7fYKJiouRnKStqqSgmpqak4uJiYyIgoB6dnRwbmpmYF5bWVVTSkI/QD8/OzYzLx0LAwICAgICAgICAgICAgIC
AgILGio+TFJVWV1iaXJ8ho+WmZqboKCdmpiYlZKSkpKSlJWWlpiYl5WUNzc3Nzc3ODo8PDs8PD0+PTw9PT4+P0JCQUA/Pz8/QEBAQUFCQ0RFR0lMTExMTU5P
UE9QUlJUV11eW1peYWZmZmBfYWNobnN3dnh9gYSGipCUnZ+nq6aioaCgmpeOhoWIioeDfnVwb21qZ2NgWlZTUktEQkVGRDw3NCsQCAQCAgICAgICAgICAgIC
AgICDSM2QU5SVVldZXN+i5SVlJmYmZ6cmpmXmJWRkpKSk5WWl5iYl5eVlDc3Nzc3Nzk8PTw7PDw9PT09Pj8/QEFCQUBAPz8/P0BBQUFCQkNERkhJSkpLTU5P
UFFQUVNVVVlfXFxcYGJlZ2poYmFlaWxvdXh5fH+Dh46WnqanqqmkpKakoJqVjoaCgoeJg354cGpqbGtpZF5ZVU9MRkpMTEU6NTIhCgYDAgICAgICAgICAgIC
AgICAxEqQUtPUldaX2p7ipKVkpSWlpaZmJeZlpWSkJOTkZOUlpeYl5aVlJQ3Nzc3Nzg7PT08PDw9Pj09PT5AQEFDQkJBQEBAQEBAQEFCQkNDRUdHSElKS01P
UFFSUVJUVlhcYV1eX2BjZWhqbGhiZWtubnJ0dnp+hIuVnqWrqqqopaempKCblo+IgoCDiIN7d3ZtZWdoaGZhX1xTTktQUE1EODIsFgcEAgICAgICAgICAgIC
AgICAgQVLkRNUFNYX2ZvgIyRko6Tk5GTk5WXmJSSkJGTkpGTlZeYmZeVk5SUNzc3Nzg6PD08PD09Pj49PT4/QEFBQkJDQkFAQEBAQUFCQkNDREVGR0hJSkxO
UFJTVFNTVVdaYGJfYGBiY2RmaGpoY2VpbnJ0dXh6f4eSmKKqrK2qp6mnpqainpePioSGgIJ/eXNzcWhjYWBhZGVhV1FMS05OQjgyIwwGAwICAgICAgICAgIC
AgICAgIEFjFGTE9SWWZyeoaPjo+Mj4uHjpKVlpWRj4+TkpKRk5aYmJeWlJOUlDc3Nzc5Ozw8Ozw9Pj4+PT4/P0BAQUFCRENCQUFAQUJCQkJDRERFRkdISUtM
TU9QU1VVVVZYXGNiYmJhYmRmZ2pra2Zmam50enl6foSNl6Coq6urqqmpqKmmop6ZlY6IioB/fHZxbG9ubGZiXFxgX1lTTEdFRz82LhYHBAICAgICAgICAgIC
AgICAgICBBMqRExPU1lndXuIjY2Lioh9d4WRkpSSkI+RkpGQkZOUlpaVlJKTlJM3Nzc4Ojw8Ozs8PT4+PT4+Pz9AQUFCQ0RDQkJBQUFCQ0NDRERFRkZISEpM
TE1OUFNUVVZYWl5kZGRlZWRlaGlsbW1oZ2xxdHh8fYOKkpulq6mnp6qqqaamo56al5eTjIyAeXZxb2lpbG5qaGBZWFpWUkxIQD05MyQMBQMCAgICAgICAgIC
AgICAgICAgMVKUFLT1ZdY212hoeJh4F3cnaBjI+PkY+Oj5GQkpSWl5aWlJKRkpKSNzc3ODo8Ozs8PT4+PT0+Pj4/QUJCQkNERENCQkFCQkNERERFRkZHSElK
S0xOT1BSU1VWWFtgY2RlZmhoZmlrbW9vaWhscHN3e4CJk5mhqKuopKOqqqmmpKGdmZaXmJKNhHtybGtnZmlqZmNfWVVWVU9JR0VAOjQeCQQCAgICAgICAgIC
AgICAgICAgIEGzdGS1FeamxteIWAgoRzbHB6foaLjI2OjI6QkJOWlpaWlZORkZCRkTc3ODo8Ozo7PD0+PT09Pj4/QEFCQ0JDRUVEQ0JCQkJDRERERUZHSUlK
SktMTU5QUVJTVFdbX19iY2Zpamhoam1vbmlpbnJ1eH6Ei5Ocoamqp6OiqKqqqKShnZmUlZaVkIeAd2xlYmNmZWVeWldSU1JOTE5MRDszGAYEAgICAgICAgIC
AgICAgICAgICBR49SU9YYXF+foGGen2AbXKCioOChYeIiouNjpGVlpSUk5KRkJCPkI83ODk7PDo6Ozw9PTw9Pj9AQEFBQkNEREVFRENCQkNDQ0RERUVGR0hI
SktMTk5PUVJTVFVYW1xdXmBkaGloaWtsb25qa290d3mAiZGWlp6prKmmpKKkqKmkoJ2alJSXl5OLgXxzamNgYGJiX1hUUExLTlBQS0Y8MA4EAwICAgICAgIC
AgICAgICAgICAgsfOUdRXGJxfYCAe3RzeGp6jZGOiomMi4yOkJCSlZWUkY+Pj4+Ojo+NNzg6PDo5Ojs8PTw8PT5AQEFCQ0RERUVFRERDQkNERERERkZGRkdH
SEpMTlBSUlNTVVZWWFpaXF1fYWJkZ2lrbW9ubm9xdXh8g42TmJifqqupqKajoaKln5qamJWTlJaTi4N9eXJqZ15cX2NbVVFIREZLUEY9NysKAwICAgICAgIC
AgICAgICAgICAgQYIis2QUlPYWtubmpnam1oeoKIjY+SkpCOjpCQkJKRkI6MjI6MjYyMjDc4Ojo5Ojo6PD08PD4+P0BCREVFRUVFRUVERENEREVFRkZHR0ZH
SElKS05QUlRUVFZYWFhZW15gY2RlY2VoamxwcHJzc3d7gIeQmJycnqmsq6qop6Ofn52bmJecmY+Wk4qCfnl0cG1mXVtgX1lVS0Q+QEZFPDUeBgICAgICAgIC
AgICAgICAgICAgIIJC4sMjc4PExYXV9eXV9iZXJ4gImQkpCPjYuLi4yMjIuLiomKiouKi4w4ODk5OTo6Oz08PD0/QD9BQ0RFRUVERERGRURERUZGRkdISEdH
SEhJSktOUVJUVVZXWVlZW1xeYGNlZ2dlaGptb3FzdXd4fYSMk5edpKKnra2rp6empqajn5qgpp6Ql5GIgX15dG5sZ2FaW1xVUEtGPjk/RD0zEwQCAgICAgIC
AgICAgICAgICAgICCiA0PUZJSElKUFZZXWFjZmt9iY2QkZKRj42LiYiIiYiKioqHhoeJiYmKOTo5OTk6Ojw9PDw+QEBAQkNERENDQkNERkVEREZGR0dISEhI
SElJS0xMTlBRU1VXWFlbXF1fYmNlZmpqZmpscHFzdHZ4e3+GkZifpKWoq6uqq66tqqyoo56dp6eej5GPh398enNsa2RgWVhYUEtGQz04PEA7LhADAgICAgIC
AgICAgICAgICAgICAgsbMEBOUFNXWFtbYGd0eH5/iI+RkI2QkY+MjIuIh4eHiYqIhYSGh4eGhjs7OTo6Ojs8PDw9P0FBQkNEQ0NCQUJDRERFRkZGR0hJSUlJ
SEhJSkxOTk5PUFNVVlhaW1xeX2JiZGhpamhoa3Bzc3R2en6CiZGZoaepra6trK+vrKqpp6SgpKmln5SJiYd/fXlzbWdjXVlTU0xGQj07ODg5Ni0VBAICAgIC
AgICAgICAgICAgICAgQOGyg6UlheYmJqbW93gouQj42MjoyKj46KiYyMioeGiYuLioaChISHhIE7Ojo7Ojo6Ozs9PkBAQkJCQkJBQEBCQ0NDREZHR0hJSkpK
SUlJSUpMTk9PT1BTVFVXWVpbXF1gYmVlZmpsbGpub3BydHmAg4qRmJ+mqq+xsa+vrqyoqqumpaenopyViYaFfXx6dG5lYFpWUU1KREA/PDw7NSonFQUCAgIC
AgICAgICAgICAgICAgIGFB8qNkdZaHB0enp8gYiQko+KiYqIiYyJhYiKiYaEhYiKiomFgoSFh4OAOzo6PDs8Ojo7PT8/P0FBQEFBQEBAQUFCQ0RGRkdISkpK
SkpKSkpKTE5QUVFSUlNVWFlbXV5fYGJmZ2dpbG1rbXB0dHR5gYiMkZSanaSssrKwsK2sra2rp6eloZyXk4qCgXp6d3ZyaGBdWVJLSERCRkNCRUMsHBEJAgIC
AgICAgICAgICAgICAgICCBcjLTM8TmJ0gYeDgoiMkI+Nh4SFgoWBgH+BgoOAgoWIiYKCgIKDhIaCgTo6Ozw9PTs6Ozw9Pj4+Pj5AQD8/QEBCQkNERUZHSEpK
S0tLS0pLS01PUFJTVFNVWFpbXF9hYmBjZmhqaWtubm5xcnJ2fYSMk5Wan6ClrrKxsbGwr66tq6mnpaKck42If354d3RycG1pZ2JYUE5KSk5LSktMPB8QCAMC
AgICAgICAgICAgICAgICAgobLj0+R1Jmd4KMjYeKkI6Li4V/f318cnJ3eXp+f4KGgn58foOEhIKEg4U6Ojs9Pjw7Ozs7PD09PT09Pj4/P0BCQ0JDQ0RFRkdJ
SkpLTEtLTExMTlBSVFZVVVhZXF1fYmRiZGhpbG1ucHBydnV0eoGKkpmbnqOnqq2xsrCwr7CvrKqnpKKioJSMhX54eXd0cW9tamhmYFhXUlNTUE5MSTgbDAYD
AgICAgICAgICAgICAgICAgIKHTFASllocnqFjpCMjpKOiYmGfnx6dmxucXd3fH2Agnt8fIKHiYmGiImKOjs8Pjw7PD09PDw8PT4+PT4+P0BBQUJCQkJDREVG
SEhJS0xMTE1OTk5QUlRWVlZXWFpbXmFmZ2RmaGtucXFxcnR1eX+IkZeYm6CmrK+xsrOyr66vr6umpKGcmZqTi4R8dXd5dnVybmpnZWNeXVhWVFJQUE0/GAgE
AgICAgICAgICAgICAgICAgICCBonMUFVZXB4hZCTkJGUkIyLh4ODfXpucHNzcnV3e3p9hYSBgoWGhomLjDs7PT07PD0+PT09PT5APz4+Pj8/QEBBQkNDRERF
RkZHSEpLTExNT1BQUVNVVlhZWlpaWlxeY2RkZmpqbG1ucHJ0eH6Ah46SlJmepaqtr7Gzsa+trq6ppqSjo5uWjoaAeHJ0eHl2cm5qaGViYF1ZWVlYVVVSOhME
AgICAgICAgICAgICAgICAgICAgcWJzlKXWZ0gYiTmJWVlJKRkoyIhH5ya3p+f3Z8e3Z7homKiIKGiIaHiow7PD48PD0+Pj4/QEBAQD8+Pj4/P0BAQkNERUZH
R0dHSEhJS0xNTk9RUlNTVFZYWVtcXV1eXWBgY2ZoZ2hqbXBzc3qBg4WLkJeZnqKnq6yusbCvrK6vrKqoqKeimI6Ee3VubXJ2dHBsaGZkYl9dXF9gYFtYUzIN
AgICAgICAgICAgICAgICAgICAgIFFCMzRlBaboaOl5mXl5OPk5WPjIyEbXSIjId6g4Z+foWKjIyJioyMioqLPD09PD0+Pz9AQUJCQUBAPz9AQUBBQUJERUZH
SUlJR0hKSkpMTU9QUlNUVVZXWFpcXV9iYV5gYWFjZGZoa25xdXmAiY6IjpOWmp6kqaurra+uraqsrayrqaSinpaNhH11bmlscXFtamZlZGNgYGFkZ2VeWVMu
CgICAgICAgICAgICAgICAgICAgICBRMpMDdGXHGEj5aUlpeUjouSkY+QgGV1jI+If4KKiIOJi42OjY6Oj42MjD0+PD0+P0BAQUJEQ0FBQkBAQkNCQkNDREVI
SUpLSkhISktMTU1OUFBSU1VXWFlaXF5hZGRjY2NhY2VnaWtvcnV+ho6VkY2PlZugp6yuqqqtrKysraqpq6umoZmQioJ7c25oZ2lramhnZ2ZmY2JlZmhkXlhT
MQsCAgICAgICAgICAgICAgICAgICAgUUL0BFUGNvgZCRj5WWk5GKhoqHgXJga4uPioSBio2Ii42OkI+QkZGRj44+PTw9P0BBQkNERURCQ0JAQUNERERFRUZH
SUtLS0pJSUpMTU5OTk9QUVNUVVdYWl1eYWNkZWZlY2VmaGtsbnN4gYqRmpmQj5acoqWrrayqqKirrKyqqayrqKSYjIR+eHRyb2ljY2dnZmhoaGVkZmJhXlpW
US4LAgICAgICAgICAgICAgICAgICAgIHFyg5RUxWW3GLio+Xk4ySi355dGZdXHCNj4yIhoyOjIyNkJGRkZKSk5KRPj09P0BBQkRFRkZERERDQUFCQkNERUZH
SUpMTUxLSkpKS01OT1BQUVFTVVVWWFpcXmBiZWdnaGZnaWptb29ye4OMkpualpeVmJ2kqKqrqaimqainp6qurKaglop/e3p3d3RuZGBgYmNmZmlnZmZhXlpY
VUomCgICAgICAgICAgICAgICAgICAgICCBsnLTM4P09shYWMk46EgHVsZ2NYVmN8kJCPjYqMj4+Pj5CQkJGSkpOTkj09PkBAQUJERUVEREVFQ0JCQkJDREVG
SEpLTE1NTUxMS0tMTlBRUlNSU1RWV1lbXV9hZGRkZWloamtsb3Jydn+GjJObn6Cgn5qcoaWoqKWjo6WlpamsrqqhmJCHfXh3dXNwbWhkXlxeYF9maGhmZWFc
WFRDIgoCAgICAgICAgICAgICAgICAgICAgUaJCUrMjtOZHZ2hoyGdm1hV1RTUlZohJKSkI6OjpCQkZGSkpOTkpKUlJM9Pj8/QEFCRERDQ0RGRkREQ0NDRERF
RkhJSktMTU1NTUxNTU9RUlNUU1NVVlhZWlxdX2FiYmVoaWprbW90dnyEi5KUmaCioKCgpKSlpKakoaGhoqSoqqmknpKKg314dXJwbWppZmJeW1pbYWhoZWRg
XVtYUSwKAgICAgICAgICAgICAgICAgICAgIDEiMhKzU5RV1mZXqCgW5eUU1SVFlfcIqTkpCQkI6Oj5CRkZKTlZSTlJWUPj4+P0BAQUJCQkNERUZGRkREREVF
RkdKSUpLTE5OT01NTk5PUVJTVFRUVVdZW1tbXV9iY2JkZmZoa21wcnh/h46Ump6go6OgoKKhoqOko6Khn6GjpqimnpaOh4F9enh0cG1saGRkYl5cWl5mZ2Nf
XltbXFY2DQICAgICAgICAgICAgICAgICAgICAgsbHywzNkZZWFhuenlrV0lTYmhseYWQk5KRkI+OkJCRkZCRk5SVlJWWlT4+Pz9AQEBBQkJERUZGR0dGRUVG
R0hISUpKS0xOT05NTk5OT1BRUlRVVVZXWVtcXWBiZWZlZ2hnaGptcHN6gYqOkpifoqCgoJ2enaCgoKGgnp+ipaWkoZyTioSAfXx6dXJxbWlmYl9eXVtaX2Ng
XFpXVlhWRBcDAgICAgICAgICAgICAgICAgICAgIEEB0oMj9OVE5OYWlnYlVIUmV8hZGVlpSTk5KRkJCSlJSSkpSVlpWWl5U+P0BBQUBAQUJDREVHSEhIR0dG
R0hKSklJSkxNTk9OTk5PT09QUVJTVFZWWFpbXmBhZGdpZmhramprbXB0fIGIi5OZnaCenJuYmZyenJ6fnJyeoaOjn5qXkYuFgHp5eHRxcG1qaGRhX1xaWFhc
W1lWU1JVUkEZAwICAgICAgICAgICAgICAgICAgICAgcZJzVEUUpARFRWU09OQktef5WZmpeSk5WUk5KSlJWWk5OUlpeWlpeVQEBBQ0NCQUFCQ0RGR0dHR0hJ
SEhISktLSktMTU5QUE5PUFBQUFFSVFVWWFhaXF9iZWZnamloamtsbW5xd4CIi42TmpyenJycmJaYmZmcnZqanZ+gnZiTko6KhH95dnVzcG1saWdkY2JeWVVT
U1JSU1FQUUo7FgMCAgICAgICAgICAgICAgICAgICAgIDFCg3RUg6MjpEQzw7Pz9QYH6Yl5KJgIaNi46RkpSWlpSUlpeXlZaWlEBBQ0REQkFCQkJERUVGRkZH
SElKSktMTExMTU5QUVBPUFFRUFFSVFVWV1hZWlxgY2Zoam1uampub29wdHqDi5GWl5iZmZiam5aTlpaWmpmYmJ2fnpqWk4+LhoJ+end5eHNuampnZWJhXllW
Uk5OTkxOTks6KhACAgICAgICAgICAgICAgICAgICAgICBBUoO0U4KygtMTI2PEBGVmiFj351bGl0c252foSIhIiOkpaXlpSVlZJBQkRFREJCQ0NDQ0RERUZG
R0hJSktNTU1NTk5PUFFRUFFSUlJSU1RWV1hZW1tcX2JkaGxub2xqbW5wcXV8g4yUmJiVlJOSlpeUkZSTlZaVlpqdnZ6cmZiRi4eDgHx8fXlybWloZmRiYF5c
WFVST0xAP0hKOhwJAgICAgICAgICAgICAgICAgICAgICAgcZKDIwKCk1Ozo6RVJUVl9te3ZmXlhYZGFbX2ZvbWZrd4CHj5SSlJOPQkNERURDQ0RERUVFREZH
R0hISUpMTk5NTU1OT1BRUlJSU1NTUlRVVlhZWlxdXF9iZmlrbG5ua21ucHR4fISLkJOTkJCOjo+PkI+QkZOWmJmbnJyenpyXkYuJhYF9fn12cWxqampnZGFd
XF1cVlJRRDAuNCUPBgICAgICAgICAgICAgICAgICAgICAgIJHSEkIy47Q0hKS09WXGJlaWJeVkxGSlNQS0xVXVhTWmRqb3qHiJGSjEJERERDREVFRkdHRkVG
R0hISUpLTU1NTUxNT09QUVJTU1NUVFNUVldYWltdXl5gY2ZoaWtvcHJ0dHV1e3+Ch42RkI+QjYyLjY6OkpSWmpybmpqanJ2blI+KiIWCgH15c3BtbG1saWRg
XFpcXVdUUk5FMSYWDAUCAgICAgICAgICAgICAgICAgICAgIDDx4iICIzOjc7QUFDSlBWVFZORUE8PUJEREZKSkxMTU9VW19nbnWJj4lDQ0JCQ0RGRkdISEdG
R0dISUpLTE1MTExMTk9QUFFSU1RUVVVVVFZXWFpbXV9hYGNkZ2tubnB1eXh7eXt/goaLjoyLjYuLjI+QkpSXmpuampiYmpqampWPi4mGhoWAe3dzcnBua2Zi
XltaWVhXVVNRT0gxEgkDAgICAgICAgICAgICAgICAgICAgICAxMkLS0iIyUkJissMT1GSkRDOjU7QEhSUlJXWVRTWF1TT1FVWl9odIKGQ0JBQkNERkdISEhI
SEdISUpLTExMS0tLTE5OT1BSUlJTVFVWVlVWV1laW11gYmJhZGhsbWxxdnt7fX19gISHiouIhoeIjI6RkpKVmJiYl5eWl5qYl5iUkIuJi4qGgH57dnNxbmpl
YV9eXVpYVVRTUlJMKQwGAgICAgICAgICAgICAgICAgICAgICAgMVJDE8Li4xMCooLCovPUA0MjZAS1RYW2JobnBpbHV1ZFdQVFVXWmJyfEJBQUJDREZHR0dH
SElISElLTExMS0pLS0xNTk9QUVFRUlRVVldWV1haW1xeYGNkY2ZnaGlscnh+f36AgYGFiIqKiISGh4qOkJCSlZaUlJWVlJeZmJWUkY6Mjo+KhH57eHRyb21p
ZGJiYWBdW1ZOSEtPTCUJBAICAgICAgICAgICAgICAgICAgICAgIGGiY3TEJDSkY+OUA6MC0xNkBGS1ZlcXFyfY2Qi4+UkHZiVFpkYV5aZnJBQEBCQ0VGRkZG
R0lKSklKS0tMTEtKS0xMTU5PUFFQUFJUVVZXV1haWlxeX2FmZmRkZGZobXV5foKBg4SDhoiJiomGhIiJjI2Qk5OSkZOUlJWYm5uWkZCQkI+NiYR8enZ1dG9s
aWVmZ2RiX1xXT0I1PUghBwMCAgICAgICAgICAgICAgICAgICAgICBxooPFJSVFxWUU9VTT05NERUWVlcan6LjI6ZnqCgnpqEaVhYa25vZGBrQD9AQkNERERF
RkhJSkpKS0pKSktKSUtMTU1OT1BQT1BSU1RVVldYWVtcXV9iZmlnZWVnanB4fn+Dg4SFhoaGh4iGg4WLjIyPkJKRj4+RkpSWmZyalpKTlZONiYaBfHp6eHZw
amhnamplYl9cWFRHLy47HwcDAgICAgICAgICAgICAgICAgICAgICAggdKjVEUl9saGNjZFZQTkxRYGhvdXeBl5ydoKKkpaGdjnFcVF9mdnZkZj8/QEJDQ0NE
RUZHSElJSkpKSUlKSUlLS0xMTk5OTk9QUlJTVFVWWFlbXF1eYmRoaWhnaGxze4KDhYSCgoSFhoWFg4KIi4uNjo6Ojo6QkpOVl5mcmpaUlpaSjomFgH5+fXp2
cW5tbm1qZWJfW1hTRTcuJBkJBAICAgICAgICAgICAgICAgICAgICAgIKIi02Pk1idnl1eHBjZGJhXGt8iZOQipigoqSmqKejn5R2YlhZXGt4a2g+P0BBQkJE
RUZGR0hISUpJSEhISklJSkpLTExNTU5PUFFSU1RWV1hZWlxdXmFiZGVnaWludn2ChISCgYCDhYWBgICFiIiKi4uKiouOkJOVl5manJuamZiWk5CMhYB/fnx5
dHFvbm1qaGViXlxaVlNNRCkVDAcEAgICAgICAgICAgICAgICAgICAgIDDiMuQk5SXmtxfYl+eH18cmp4hpyhoJmXoKSmqammoqCVfGhmZFxnenV4Pj9AQUFD
RERFRUZGR0hJSEdHSElJSElKS0xLTE1OUFBRUlRVVldYWltcXV9gY2VmZ2prcXh9gIKCgH+Bg4OCfYGDhYWGiYiJiYuNjpGTlZianJucnpqXlZGOiIJ+fXt5
dnNwbWtoaGViYF1cWVVTRTQjEgsIBAICAgICAgICAgICAgICAgICAgIDCBcoMTxAQ0pUY3aLj5KWkHx/jpOgpaemo6OkpqmnpKKfmIFweW9haXZ9gT4/QEFC
QkNDREVFRkZHSEdGRkdISEhISkpKS0xNT09QUlNVVlZXWFpbXF5gYmZqbGtrbXN6foCAgH1+gIGAgXx+gYKDhoiIjIyOkJGSlZaYmpydn5+YlZGNiYSAfn58
enZxb2poZWVkYl9cWlZRUUgxGA4JBgQCAgICAgICAgICAgICAgICAgICBA0cJCouND1AR1xxhJGQlpiKjZ6ipaisraqopqanpqSinpR8gJB8ZWt3hYY/P0BA
QUJCQ0RERUVFRkZGRUZGR0dISElKSktMTU5OUFJTVFRVV1hZW1xeYWRna25vbG50en6Af358fX1/fn58en2AgoWGiYqLjpGUlZaYmZqdoKKelJCNiYeEgoKA
fHl2cm9rZ2RkY2JgW1hSQkE6KRMLCAYEAwICAgICAgICAgICAgICAgICAgQUJC43O0FSVlNXZXSHhIiSlJeipqirr7GwrKqnpaSjoZ6Se46Xg2todoqLPz9A
QEBBQkNDQ0REREVFRUVGRkhISElJSktMTE1OTlBSU1RUVldYWVtdX2JnbHBwcG5vdHl8f3x7enx6fXp4eXp+gYGEhIaIi42PkpWXmZucoaOgl5CLh4aHhoWB
fnp3dXFtaWdlYmFgX1pZVUc0Kh8SDAgGBAQCAgICAgICAgICAgICAgICAgIEGzJFVVhWZ3FrYGJndnqCipCWn6eprLC1tbCrp6SioZ+bjn6TmYxwY2uEjj4/
P0BAQEFCQkJDQ0NEREVGRkdISUlJSkpMTE1OT09RUlNUVVZYWVpcXmBjaW9zcm9ucHR4e3x8eHd3eXh2eHp+gIF/f4KEiYyPkJKUlpmcnqKjnJCKh4SDhIaF
gH58eHZybGhlY2JfXl1YWVdOQC8aEAsIBgUEAwICAgICAgICAgIDAwICAgICBh40UGxwbXqAfHZ6dXeBiZOZnp6mqauus7SsqKWjoqCdmIyDlpiSe2tnfZA/
Pz9AQEBBQUFCQ0JDRERFRkdISUpKSktLTE1OT1BQUVJSVFVWWFlaXF5iZWltcnJubnB0d3l5eXd0c3RydHh8fX6Afnx/g4mNkJGTlJWYnaGjn5SKhoWDgICC
hIKBfnhycGtmY19gX1xYTFBUTD4oFQ4LCAYFBAMCAgICAgICAgICBAQDAgICAgkeMk5yfoCFhYOHk4qBjZOdoqejpamqra+uqaako6KfmJGJjpqYk4hyaHmN
Pz9AQEBAQEFBQkJDQ0RERUZISUpKS0xMTU1OT1BRUVFRUlRVVldYWlxfY2hrcHBwbW1vdHd1dXRycG9wcnV5enp7e3t8gIWJjI+PkZOVmZ+joJeMhoSDgX59
f4KEgHx2bm5qZmJcXmJeVUU+QUA4IBYRDQkGBQQDAgICAgICAgIDAwQFBAICAgIIHDlYb3yAg357g5aOipieoqqsqKeqq6ysqqelpKKhnpaNi5icmpiMcmpt
gUBAQEBAQUFBQkJCQ0NEREZHSEhJSkxMTExNTk9RUlJSUlNUVlZXWVpcYGRobHBvbmxsb3NzcXBvbW1ucHR2d3Z3eXx/goOGiIuNjo+SlpqenJaOhoOEhIF/
fXx/goB5cGpraWJeWl1jXUo/OzktKR0XEw8LCAYEAwICAgICAgIDBAQFBQQCAgICCCA+UGV1dnhxdH2NjZKdp6uurampqqqqqaimpKOioaCdkpacnJmWhnty
a3pAQEBBQUFCQkJCQkNDRERFRkdISUpKS0tMTU9QUFJTU1NTVVZYWFpcXmFmam1xb21ramxwcG5tbGtsbm9zdHV3e32Bg4KChIaJi4yPkpaanJSMh4OAgoOC
goB7fH16cmxnZ2VgW1ddYE9ITVJOOy0bFBIPDAkGBQQCAgICAgICBAQFBgYEAgICAgghPFFga29tanB5jZWTmqKqrayqqqqpqKempaSjo6KgnpidnpyXkYaN
em16QEBBQUJCQkJCQkNDREREREZGR0hJSUpMTU5OT1BSU1RUVFVWWFlaXF9iZmpvcnBta2trbWxra2tqa21ucXJ1enp8gIF/gIKEiImMj5OXnJqPh4SBf3+A
gIKAfHh2c3BsamZjYF5YU1RMVlhaVEg4HRMQDgsJBwUEAgICAgICAgQFBgcGAwICAgIIIj1SW2JkZGNqeoudnKCoqqysq6uqqainpqWkpKOioJ6coKCdlo6L
knxwekFBQUFCQkJCQkNDRERERUVFRkdISEpLTE1OT1BRUVJUVVZWV1hZW11gZGdscHFwbGppaWppaWlqaGpsb3BydXZ3eHt8e3+Dg4aJjJCUmZ2WioSDgX18
fX6AfXp2dHVzbGtnY2JgWFRUWl1cW1lKMhwSDgwKCQcFAwICAgICAgMFBQcIBQICAgICCSU4R05SVVldbIGPoqenqqarrKuqqaioqKempKSjoqCen6GhnpeR
jpF5eIBBQUJCQkNDQ0NDRERERUVFRkZHSEhKSktNTlBQUlJUVVVWV1hZWlxeYmZobW9vbmpoaGdnZ2hoaGhqbHBvcXJ0dHV3eHl+gIOFiIyQlpuakIWCgoB7
ent7fHp4eHh5cWhnZWNoZV9fZGJgXl1ZSTQeEg0LCggGBAICAgICAgIEBQcJBwQCAgICAwwkNj9ETVVbYG5/kKGlqKuhpquqqqajqKmop6Wko6KhoKGiop2X
kZGQe32NQkJCQkJDQ0NERERFRUZGRkZGR0hISUpLTU5PUFFSVFVUVldYWltcX2NnbG1tb21pZ2ZmZWZmZmZoam5xb25wcnJ0dXZ4en+EhIiMkZWUj4aBgIF/
enh4eXl5e3x4dGxnaGdoamdhYmhmY15bVkg9KxYOCwkHBgMCAgICAgMEBQYJCgYDAgICAgQRKDE4Qk9bYGVxfomPkJakn5icm5+doaeqqaimpaOioaKioaCa
lJGUk4V8jEJCQkJDQ0REREVFRkZGR0dHR0dISElKS0xNTk9QUlNTVFVXWFpbXWBjZ2xra21raGZlZWRkZWVmaGtucG9tb3Bxc3R1dnl9goSIi5CPi4WAfoCB
fHh3d3l4d3t4cmxpa21sbGpmYGBnZmFcVlJGPDMhEAwIBgUDAwMCAgQFBgYGCgoGAwICAgQGFScqMEBLUlhganh7fH2Dk5aHhY6XmqanqqqqqKajoqKjo6Ce
mJSTlpSHfohCQkNDQ0NEREVFRUZHSEhISUhISElJSkpLTE1OT1BRUlRVV1haXF5gY2dpaGpqaGZlZGRjY2RkZmlsb29tbG5vcHFzdXh8f4GGiIiKhoR/fH+C
f3p3dnZ5end4c21rbG9ycmxnYl5eY2RfWVROQjo1JxMMCAYFBAMDAwQFBgYGCAoKBQMCAgQGCxYgJiw1PUBHSlpoaGZreYeHe3yPpKKmqaqrq6mmpKOkpKKf
m5aVl5iVg4iSQkNDQ0NEREVFRkZGR0hJSUpJSElJSkpKS0xMTU5PUFNVVldYWlteYWRnaGZnZmRkY2NiYmJkZWdqbG5vbGttbm9xdHd6f3+DhYSBgYB+e3t/
gHx4dnV1eHp2dG9ucXBydXRsZmBdW2BkX1dPSD40My4UCwgGBQQEBAQFBgYGBwoLCgUEAwQGCA4WHiQmKi4xNjpJT1FRW294eXV+jaWppqmqqqupp6SlpKSj
n5qYmZqZloWPmUNDQ0NERERFRkZHR0hJSkpKSUlJSktMTExMTU1OT1BTVldXWFpbXWJlZ2hmZWVkYmJiYWJiZGVnam1tbWxrbG5wcnZ6e32AgoF+fHt6enl8
fnx5d3V1dXR2c3Bvc3V0dnh4bmVgXVpeZF5TSUE6MzAsFgwJBgUEBAQFBgYGCAoLDAoGBAQFBwoQGh4fIig3QUVFRk5XXF9la293hJKorauqqqqqqaempqWj
op+cnJybl5KFk5lDQ0RERERERUZHR0hISUpKS0pKSktNTU1NTU1OTk9QUlVWVlhZW11gZGVoZmNkZGJhYGFhY2RmaGpsa2pqa25wcXV6ent/gH57eXh4eHd4
eXl5d3Z2d3d0cnBwcXV6ent+enBnYWBbXGBcUEI6NDIuKhkOCQYFBAQFBgYGCAoLDAwKBgUFBQcKEBsgICQqPFFbXFtncHZ3d3NwdoCOpK6urayrqqmnp6em
pKKgoJ+enZmXiI2VRERERERERUVGRkdISElKS0tLSkpMTk5PT05OTk5QUFJTVFVYWltcYGJlZ2ViYmJgYGBgYmNlZmhqamloamxucHR4enh9f3x5d3Z2d3Z2
dnZ3eXh3d3h2c3Fyc3R1en1/gHxzaGNhXFpaVEg8NzItKikeDgcFBQQFBQYGCAoMDA0MCQYGBgYHChAYGx8kKjpUYGltdn+GjIh/d3d8hZilra6tq6qpp6in
pqSioqGgoJ6dnpSKiERERERFRUVGRkZHSEhJSktMTExMTE5PUFBQT09PUFFRUlNVWFlaXF5gZGViYGBgX19gYWJkZWZmaGdnaGttbnF1dXV2enp3dXR0dXZ2
dXR1d3l5d3d3dXNydXZ4eHl7foB8cmlkYFlZWFBDOjY0Ly4sIQsGBQUEBQYGBwoMDQ4ODAkHBwgICQwTGR0iJig0RVBcaXmHkJqYi4CAho6YnKWurqyqqaio
p6ako6Oio6KhoaCdk4dERERFRUVFRkZGR0hISUpKS0xNTk5OT1BRUlFRUFBRUlNUVldYWlxeX2JjYV9gX15fYGFiY2RlZWVmZ2psbm9zcnJ0dnh2c3JydHZ1
dHRzdHZ3d3Z2dnZ0dHd6fn5+fH19e3JqZmFbVU1FPjo2NjMxLSELBgUFBQUGBgoLDQ4ODgwKCAgJCgsQFx0fIiMlKzQ8RlRsfoiVoJeLipSipqSjrq+uq6qq
qqinpaSkpKWkoqGgnJKKRUVFRUVFRkZGR0dISElKS0tMTk9PT09RUlNTUVBRU1JTVFZXWFpcXV1gYF9eX15eX2BgYmJkZGRkZWdqbG5ub29ydXd2cnBxcnR1
dXNyc3R1dXZ2dXZ3dnZ4e3+BgoJ/e3ZuaGVgWk9FQT47OTg0MCscCwYFBQUGBgcKDA4ODg4NCgkJCgwOFBkbHSAjKDE4NzhGWGN3iZihk5Scp66pqK+wrqys
rKypqaelpKOjoaCgn5qVjkVFRUVGRkZGR0dISElJSktMTU5PUFBQUVJTUlFRUlRUVFVWV1haW1xcXV5eXV1dXl9fYGJjY2JjZGZnaWtsbG1ucXV3dG9vcHJy
dHNycnJ0dHR1dXR2d3d4eXt+gYKCgH11a2ZiXlZNSklDPjw5NC4mEggFBQUFBgYICgwNDQ4ODAsJCgsNEBYZHCAjJy9AS05ISUpRbIGNm5mZoqqurKiusK6s
ra6tq6qopaSko6GfnpyYlI5FRkZGRkZGR0dISElKSkpLTE1OT1BRUVFSU1JSUlNUVVZXWFhZWltaW1xcXFxcXV5eX2BiYmFiY2RlZ2hqamxucHJ2dnBtbnBw
cXFxcHJzc3R0dHR0dnd4eXt8foCAfnt3bmdiYFpUUU5LR0RCPDYxIwsGBQUFBgYGBwkLDAwMDQ0MCgoMDhEWGh4iJioyRVJgZ2dcUVxsfpGhoKOtsbGwrbCw
rq+wrq2rqaalpqSioJyamZKPRkZGRkZHR0dISElKS0tLTE1OUFBRUlJSU1RTU1RUVVZXWFhZWVpaWlpbW1pbXFxdXl9gYWBhYmRlZmdoaWtsbnJ2dnJubG5v
bm9wcHBydHNzc3N0dXZ3eXt8fX5+fHp2b2hjX1xaWlZQSkdGQz43Lx4IBQUFBQYGBgYGCAoKCw0ODQoKDA4SFxoeIicsNktbbXp8cGBYWGmGnKaorrK0s7Cx
sbCwsK+tq6mnpaakoJ6dnJiSjkVGRkdHR0dISElJSktLTE1OT1BQUVJSU1RUVFRVVVVWWFlaWlhYWFhZWVpaW1tcXF1eX19gYWNkZmZmaGtsbW9ydXJubGxs
bW1tbm9xcnNycnJzdHZ3eHp8fn9/fnt4c21nY15cXFxWUEpGQ0I+NSYUBwUFBQUFBgYGBgYICQoNDg0LDAwNERUZHiMnLT1KWnSEioF2cGRhe4+kr7KztrS0
tLKxsbKwraupp6ampJ6cnJmVkI1GRkdHR0dISEhJSkpLTE1OT09QUVJSU1NUU1RUVFRUVVZXWVlXV1hYWVlaW1xcXV1dXl5fYGFiZGRlZmlsa2xubm9tbGtq
amtsbW5ucXJxcXJyc3R2d3l7fH6AgIB+fXp1bGJeXVpYVFBLRkI/PToqEAYGBgYFBQYGBgYGBggKDAwLCwwLCw4UGR0gJS9GXGR4iZSNh4V1Y3CLn7K2t7e2
trW0srKzsK2rqaalpaSempqYlI+OR0ZHR0hISEhJSktLS0xOTk5PUFFRUlJTU1NTU1NUVFVWVldXV1hYWFlaW1xcXV5eX19fX19gYmNjZGdoaWhoaWlqampp
aWlqa2xtbnBwcHBzc3R0dnd5enx9foCCg4KAeWthXlxXVFJOSkZCQD47KAsGBgYGBgUGBgYGBgYHCAoKCgoLCQkNEhcbHyY1TGFufYmUmJeUhXJqg5aquLq5
t7a1tLSztLCtqqimpaSinpuZmZORkEdHR0dHSElJSktMTExNTU5PUFBRUVJSUlJSUlJUVVZXWFdWWFlZWlpaWltcXV1eX2BgYGBgYGFiYmRmZ2dmZmZnZ2ho
aGhpamtrbG5ub29wc3R2dnd3eXh5e36AgoKCfXRnYmBeWlVRTUlGQkE/OykNBgYGBgYGBQYGBgYGBgYICAgJCggICxAUGiEqPVNbZ3uKkp+mnZGDcX2Rore4
trW1tbW1tLKvrKqopqSjoZ6bm5mUkpA=
`;
}
// Freiland der Hebe. Einheiten in Ellen wie beim Stadtplan. Eine Zelle entspricht 240 m.
// Kulturen und heutige Bodenarten sind Entwurfsannahmen, keine Kataster- oder Bohrdaten.
export const SCHLAG = 500;
export const KULTUR = [
  'frei',
  'weizen',
  'gerste',
  'rebe',
  'olive',
  'feige',
  'granatapfel',
  'dattel',
  'hain',
  'fels',
  'steppe',
  'salz',
  'meer',
  'strand',
];
export function nutzung(x, y) {
  if (y < NORDRAND.kohanim || y >= RAND || x < -135000 || x >= 105000 || max(abs(x), abs(y)) < RAND) return 0;
  const h = seehoehe(x, y),
    ost = x > 17000,
    innen = abs(x) < S,
    norden = y < NORDRAND.leviim;
  const u = umland(x, y);
  if (u === 'stadt' || u === 'migrasch' || max(abs(x), abs(y - HAUS.y)) < 5500) return 0;
  if ((abs(x) < 530 && y < NORDRAND.stadt) || (abs(x) < 5000 && abs(y - NORDRAND.leviim) < 650)) return 0;
  if (x < -104000) {
    const ueber = landboden(x, y) - MEER;
    if (ueber < -2) return 12;
    if (ueber < 16) return 13;
  }
  if (abs(y - strommitte(abs(x) - H, Math.sign(x))[1]) < 1100) return 0;
  if (h < -390) return 11; // heutiger Seeboden. Im Zukunftsmodell bleibt der Siedlungsplan maßgebend.
  const hang = hypot(seehoehe(x + 500, y) - seehoehe(x - 500, y), seehoehe(x, y + 500) - seehoehe(x, y - 500)) / 480;
  const z = zufall(floor(x / 1100) * 157 + floor(y / 850) * 29),
    trocken = ost && h < 390;
  if (innen && norden) return trocken ? (z < 0.7 ? 10 : 9) : hang > 0.14 || z < 0.3 ? 9 : 8;
  for (const [art, [a, b]] of STANDORTE) {
    const d = max(abs(x - a), abs(y - b));
    if (d > 1480 || u === 'feld') continue;
    if (art === 'kelter') return x < a - 500 ? 4 : 3;
    if (art === 'oelmuehle') return x > a + 500 ? 5 : 4;
    if (art === 'dattelhain') return 7;
    if (art === 'residenz') return x < a ? 4 : y < b ? 5 : 6;
    if (art === 'regierung') return x < a ? 4 : 8;
    if (art === 'kornmuehle') return x < a ? 1 : 2;
  }
  // Den bestehenden Anbauring der Leviim in trockenen Lagen nur auf flacheren Böden bestellen.
  if (u === 'feld' && hang < 0.12) return trocken ? (z < 0.48 ? 7 : 4) : z < 0.36 ? 3 : z < 0.6 ? 4 : z < 0.82 ? 1 : 2;
  if (hang > 0.22) return 9;
  if (trocken) {
    if (h < -150 && h > -355 && hang < 0.08 && z > 0.63 && y < -99000) return 7;
    return z < 0.75 ? 10 : 9;
  }
  if (hang > 0.12) return z < 0.46 ? 9 : 8;
  if (innen && y > NORDRAND.stadt) return z < 0.5 ? 1 : z < 0.93 ? 2 : 4;
  if (hang > 0.06) return z < 0.45 ? 4 : z < 0.8 ? 3 : 5;
  return z < 0.21 ? 1 : z < 0.38 ? 2 : z < 0.56 ? 3 : z < 0.79 ? 4 : z < 0.89 ? 5 : z < 0.97 ? 6 : 8;
}

// Kurze Zubringer zu vorhandenen Querstraßen, danach Ortsstraßen, Wirtschaftswege und Fußpfade.
// Die sechs bestehenden Brücken bleiben die einzigen Querungen des Stroms.
export const LANDWEGE = [];
function verbindung(breite, ...linie) {
  for (let i = 1; i < linie.length; i++) LANDWEGE.push([...linie[i - 1], ...linie[i], breite]);
}
for (const s of [-1, 1]) {
  const bis = s < 0 ? -108000 : 27000,
    k = s < 0 ? -30000 : 27000;
  for (const y of [-9000, 0, 9000]) verbindung(y === 0 ? 32 : 18, [s * 16500, y], [s * 25500, y], [bis, y]);
  verbindung(26, [s * 25500, 9000], [s * 25500, -13500], [k, -21400], [k, LEVISTRASSE], [k, KOHENSTRASSE]);
  verbindung(18, [s * 15000, LEVISTRASSE], [s * 15000, -70000], [s * 18500, -75000], [s * 18500, KOHENSTRASSE]);
  // Der Weg im Norden läuft oberhalb der Quellschlucht und bindet die nördlichen Ortsachsen an.
  for (const x of [24000, 42000, 60000]) verbindung(18, [s * x, HAUS.y - 23000], [s * x, -132000]);
  verbindung(16, [s * 24000, -132000], [s * 60000, -132000]);
  verbindung(16, [s * 24000, -90000], [s < 0 ? -60000 : 39000, -90000]);
}
// Bis an den Strand des Mittelmeers und im Osten bis an das Ufer vor dem Abstieg zur Arawa
verbindung(22, [-99000, -78500], [-108000, -84000], [-118000, -99500], [-120700, -104200]);
verbindung(22, [60000, -78500], [84000, -78500], [100000, -90000], [115600, -104900]);
// Vor der Mauer verbindet eine Straße die Tore, die sonst nur auf den freien Raum führten
for (const s of [-1, 1]) {
  verbindung(22, [-16500, s * 9000], [-16500, s * 14500], [-14500, s * 16500], [-9000, s * 16500], [9000, s * 16500], [14500, s * 16500], [16500, s * 14500], [16500, s * 9000]); // prettier-ignore
}
// Im Westen liegen beide Sitze des Fürsten außerhalb der Hebe, mit eigenen Zufahrten.
verbindung(36, [-67500, LEVISTRASSE], [-84000, LEVISTRASSE], [-102000, LEVISTRASSE]);
verbindung(30, [-60000, KOHENSTRASSE], [-84000, KOHENSTRASSE], [-99000, KOHENSTRASSE]);
verbindung(26, [-102000, 9000], [-102000, -45000], [-99000, -78500]);
verbindung(24, [-79500, 9000], [-79500, -78500]);
verbindung(24, [-60000, 9000], [-60000, -45000], [-60000, -78500]);
verbindung(24, [-45000, 9000], [-45000, -45000], [-45000, -78500]);
verbindung(26, [-84000, -45000], [-84000, -49360]);
verbindung(13, [-79500, -55200], [-88100, -55200], [-89900, -50700], [-89900, -45000]);
verbindung(15, [-102000, -26200], [-97600, -26200], [-94500, -29100], [-93000, -29800], [-93000, -30860]);
verbindung(16, [-60000, -132000], [-84500, -132000], [-89200, -122000], [-89200, -112500]);
verbindung(
  19,
  [60000, -132000],
  [74000, -132000],
  [78000, -129000],
  [80500, -125500],
  [80500, -120300],
  [78500, -120300],
  [78500, -121360],
);
verbindung(14, [-34500, -90000], [-34500, -90860]);
verbindung(17, [-48000, -45000], [-48000, -50860]);
verbindung(17, [-30000, -33200], [-34500, -33200], [-34500, -34360]);
verbindung(18, [-48000, 0], [-48000, -2860]);
// Schmale Feldwege in den Anbauringen. Die Innenkante liegt jenseits des freien Raums.
for (const o of ORTE.filter((p) => p.stamm === 'levi')) {
  const { x, y } = o;
  if (o.x > 30000) continue;
  const ring = (r, b) => verbindung(b, [x - r, y - r], [x + r, y - r], [x + r, y + r], [x - r, y + r], [x - r, y - r]);
  ring(2950, 10);
  ring(4250, 7);
  for (const s of [-1, 1]) verbindung(6, [x + s * 2950, y], [x + s * 4250, y]);
}
for (const x of [-102000, -79500, -60000, -45000, -30000, 27000]) {
  for (const y of [-68500, -50200, -41100, -20200, -5300, 5200]) {
    if (((x === -30000 || x === 27000) && y > -21400) || (x === -102000 && y < -45000)) continue;
    const s = x > 0 ? -1 : 1;
    verbindung(11, [x, y], [x + 2300 * s, y + 360], [x + 4280 * s, y - 120], [x + 6100 * s, y - 120]);
    verbindung(5, [x + 2300 * s, y + 360], [x + 2300 * s, y + 2270], [x + 3700 * s, y + 2800]);
  }
}
for (const [id, [x, y]] of STANDORTE) {
  const r = id === 'regierung' ? 190 : 165;
  verbindung(12, [x, y + 140], [x, y + 98]);
  verbindung(7, [x, y + 125], [x - r, y + 125], [x - r, y - 150], [x + r, y - 150], [x + r, y + 125], [x, y + 125]);
  for (const s of [-1, 1]) verbindung(4, [x + s * r, y], [x + s * 360, y], [x + s * 630, y - 160]);
}
// Wo eine Straße am Hang in Kehren führt, entfällt ihr gerades Stück.
function ohneHang(liste) {
  for (const { p } of HANGSTRASSEN) {
    const [a, b] = [p[0], p.at(-1)];
    for (let i = 0; i < liste.length; i++) {
      const [x0, y0, x1, y1, ...rest] = liste[i],
        l = hypot(x1 - x0, y1 - y0),
        [ux, uy] = [(x1 - x0) / l, (y1 - y0) / l],
        lage = ([x, y]) => [(x - x0) * ux + (y - y0) * uy, abs((y - y0) * ux - (x - x0) * uy)],
        [[s, d], [t, e]] = [lage(a), lage(b)].sort((q, r) => q[0] - r[0]);
      if (d > 2 || e > 2 || s < -2 || t > l + 2) continue;
      const stueck = (v, w) => [x0 + ux * v, y0 + uy * v, x0 + ux * w, y0 + uy * w, ...rest];
      liste.splice(i, 1, ...(s > 2 ? [stueck(0, s)] : []), ...(t < l - 2 ? [stueck(t, l)] : []));
      break;
    }
  }
}
ohneHang(NEBENWEGE);
ohneHang(LANDWEGE);
// Räumlicher Index hält die Prüfung einer Baumposition unabhängig von der Länge des Netzes.
const wegteile = new Map(),
  fachweg = (x, y) => floor(x / 1000) * 1000 + floor(y / 1000);
export function wegmerken(linie) {
  const [x, y, a, b] = linie;
  for (let i = floor((min(x, a) - 140) / 1000); i <= floor((max(x, a) + 140) / 1000); i++)
    for (let j = floor((min(y, b) - 140) / 1000); j <= floor((max(y, b) + 140) / 1000); j++) {
      const k = i * 1000 + j;
      if (!wegteile.has(k)) wegteile.set(k, []);
      wegteile.get(k).push(linie);
    }
}
for (const linie of [...NEBENWEGE, ...LANDWEGE, [0, HAUPTWEG.y0, 0, HAUPTWEG.y1, 180]]) wegmerken(linie);
for (let i = 0, p = bergbau().p; i < p.length - 6; i += 6) wegmerken([...p[i], ...p[i + 6], 26]);
for (const { p } of HANGSTRASSEN) {
  for (let i = 1; i < p.length; i++) wegmerken([...p[i - 1], ...p[i], HANG_BREIT + 4]);
  wegmerken([...p[0], ...p.at(-1), 10]);
}
export function amWeg(x, y, r = 0) {
  for (const [a, b, c, d, w = 48] of wegteile.get(fachweg(x, y)) || []) {
    const u = c - a,
      v = d - b,
      t = min(1, max(0, ((x - a) * u + (y - b) * v) / (u * u + v * v)));
    if ((x - a - t * u) ** 2 + (y - b - t * v) ** 2 < (w / 2 + r) ** 2) return true;
  }
  return false;
}
