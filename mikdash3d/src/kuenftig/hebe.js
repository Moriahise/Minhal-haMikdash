// Die Hebe (Jecheskel 45:1–8; 48:8–22): Berg des Hauses, Schiloach, Übergang für die rote Kuh, Städte der Kohanim und
// der Leviim, die Wege dazwischen und die Höhe des Bodens. Reine Rechnung in Ellen; x = Osten, y = Süden, h = Höhe.
//
// Belegt: der Berg 500 Ruten im Geviert, »sehr hoch« (40:2; 42:20); seine Mauer eine Rute dick und nur eine Rute hoch (40:5);
// 50 Ellen freier Raum darum (45:2); bei den Kohanim nur Häuser, keine Felder (45:4; Malbim); bei den Leviim zwanzig
// Städte (45:5; Malbim) und zwanzig Hallen der Torwächter am Rand der Kohanim (Raschi, Radak, Metzudat David);
// der Übergang mit »Bögen über Bögen« zum Ölberg (Para 3:6). ANNAHME: jede Höhe, jede Lage im Streifen, jeder Straßenlauf.
import { HALB, HAUS, HEILIG, MIGRASCH, NORDRAND, STREIFEN, TIEFE, TORE } from './masse.js';
import { FELD, VIERTEL, imHaus, steht } from './plan.js';
import {
  ASARA,
  BERG,
  SCHILOACH,
  STRASSE as STUFENWEG,
  bergboden,
  schiloachtiefe,
  standhoehe,
  strassenhoehe,
  talhoehe,
} from '../mikdash/masse.js';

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
 * Das Haus steht einstweilen so da, wie es im Mikdash dieser Ansicht nach Middot gebaut ist; auch der Schiloach mit seinem
 * Stufenweg kommt von dort. mx, my = Lage im Mikdash. Das Haus rückt in die Mitte des Berges, der Weg an dessen Südmauer.
 */
export const VERSATZ = {
  haus: { x: HAUS.x - 150, y: HAUS.y - 135, h: GIPFEL - 10 },
  weg: { x: HAUS.x - 150, y: HAUS.y + H - BERG.y1, h: GIPFEL - 10 },
};
/** Die Achse des Hauses von Westen nach Osten; auf ihr liegen das Osttor, der Übergang und die Stätte auf dem Ölberg. */
export const ACHSE = VERSATZ.haus.y + ASARA.mitte;

// ---------- Der Strom ----------
/** Mitte des Stroms, s Ellen vor der Mauer; seite 1 = Osten (47:1–12), −1 = Westen (Secharja 14:8). Verlauf: Annahme */
export const strommitte = (s, seite) => [HAUS.x + seite * (H + s), HAUS.y + 250 + 2600 * sin(s / 21000) * weich(s / 30000)]; // prettier-ignore
/** Halbe Breite: nach viermal tausend Ellen nicht mehr zu durchschreiten (47:3–5) */
export const strombreite = (s, seite) => min(seite > 0 ? 420 : 300, 24 + s * 0.046);
export const STROMLAENGE = 116000;
/** So tief liegt der Strom unter der Mauer: östlich erst hinab ins Tal, dann in der Schlucht durch den Ölberg */
const bett = (s) => -14 - 176 * von(0, 480, s) - 100 * min(1, max(0, s - 480) / 2900);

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
  let z = bergboden(u + 150) - 10 - 60 * von(0, 1200, d);
  if (du > 0) {
    // Das Tal im Osten und gegenüber der Ölberg
    const ost = -10 - 175 * von(0, 430, du) + 200 * von(600, 1230, du) - 290 * von(1900, 3200, du);
    z += (ost - z) * (1 - von(1500, 2700, abs(v)));
  }
  if (dv > 0) {
    // Nach Süden hinab zum Schiloach, in der Mitte dasselbe Tal wie im Mikdash
    const y = BERG.y1 + dv,
      neben =
        bergboden(u + 150) -
        10 -
        30 * von(56, 276, dv) -
        0.6 * STUFENWEG.gefaelle * max(0, min(y, 1900) - STUFENWEG.y0),
      weit = von(40, 240, dv), // im freien Raum an der Mauer ist nur der Platz der Treppen vertieft
      nah = (1 - von(115 + 55 * weit, 150 + 250 * weit, abs(u))) * (1 - von(1900, 2900, dv)); // weiter unten läuft das Tal aus
    const sued = nah ? (talhoehe(u + 150, y) - 10) * nah + neben * (1 - nah) : neben;
    z += (sued - z) * (1 - von(900, 2200, abs(u)));
  }
  return z;
}
const KERN = [-1900, 4300, -2000, 3000]; // so weit reicht das Gelände des Gipfels; dahinter fällt der Berg zur Ebene ab
/** Das Gelände ohne Strombett: Stadt erhöht, das Land eine Ebene (Secharja 14:10), der Berg des Hauses darüber */
function gelaende(x, y) {
  const stadt = TIEF * weich((max(abs(x), abs(y)) - RAND) / 9000),
    [u, v] = [x - HAUS.x, y - HAUS.y],
    d = hypot(max(0, KERN[0] - u, u - KERN[1]), max(0, KERN[2] - v, v - KERN[3]));
  if (d >= 11000) return stadt;
  return max(stadt, TIEF + (GIPFEL + relief(u, v) - TIEF) * weich(1 - d / 11000));
}
/** Hier wird das Gelände fein gezeichnet und das Bett des Stroms ausgehoben */
export const FEIN = { x0: HAUS.x - 3600, x1: HAUS.x + 5200, y0: HAUS.y - 2400, y1: HAUS.y + 3600 };
const imFeinen = (s, seite) => 1 - von(seite > 0 ? 3000 : 1100, seite > 0 ? 3650 : 2000, s);
function rohhoehe(s, seite) {
  const [x, y] = strommitte(s, seite),
    g = gelaende(x, y),
    k = imFeinen(s, seite);
  if (!k) return g + 14;
  return (seite > 0 ? min(g - 9, GIPFEL - 10 + bett(s)) : g - 9) * k + (g + 14) * (1 - k);
}
/** Höhe des Wassers an der Stelle s; nirgends fließt es bergauf */
const SCHRITT = 40,
  lauf = (seite) => {
    let tief = Infinity;
    return Float64Array.from({ length: STROMLAENGE / SCHRITT + 2 }, (_, i) => (tief = min(tief, rohhoehe(i * SCHRITT, seite)))); // prettier-ignore
  },
  LAUF = { 1: lauf(1), '-1': lauf(-1) };
export function stromhoehe(s, seite) {
  const u = max(0, min(STROMLAENGE, s)) / SCHRITT,
    i = floor(u),
    L = LAUF[seite];
  return L[i] + (L[i + 1] - L[i]) * (u - i);
}
export function boden(x, y) {
  let z = gelaende(x, y);
  if (x > FEIN.x0 && x < FEIN.x1 && y > FEIN.y0 && y < FEIN.y1) {
    const seite = x > HAUS.x ? 1 : -1,
      s = abs(x - HAUS.x) - H;
    if (s > 0 && imFeinen(s, seite)) {
      const weg = abs(y - strommitte(s, seite)[1]) - strombreite(s, seite) - 14;
      if (weg < 400) z = min(z, stromhoehe(s, seite) - 6 + 1.5 * max(0, weg));
    }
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
].map((o, k) => ({ ...o, i: VIERTEL.length + k, h: boden(o.x, o.y), dreh: 0 }));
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
/** Brücken, wo eine Straße den Strom kreuzt */
export const BRUECKEN = KOHENSPALTEN.map((x) => {
  const [seite, s] = [Math.sign(x), abs(x) - H],
    [, y] = strommitte(s, seite),
    l = strombreite(s, seite) + 150;
  return { x, y, l, h: 44, unten: boden(x, y) };
});
/** Höhe der Straße: Boden, auf Brücken ein flacher Bogen */
export function wegboden(x, y) {
  for (const b of BRUECKEN)
    if (abs(x - b.x) < 30 && abs(y - b.y) < b.l) return b.unten + b.h * weich((b.l - abs(y - b.y)) / 130);
  return boden(x, y);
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
  const lang = W.y0 - BAHNHOF.y - 60; // so weit fährt alles, dann wendet es
  for (const [art, weg, luecke, versatz, v] of LINIEN)
    for (const hin of [1, -1]) {
      const n = floor(lang / luecke);
      for (let k = 0; k < n; k++) {
        const s = rest(versatz + k * (lang / n) + v * t, lang),
          q = hin > 0 ? W.y0 - s : BAHNHOF.y + 60 + s; // hin = nach Norden zum Haus
        if (abs(q - y) > r) continue;
        const dh = (boden(W.x, q - 20) - boden(W.x, q + 20)) / 40; // Anstieg nach Norden
        aus.push({ art, x: W.x + weg * hin, y: q, h: boden(W.x, q) + 5, w: hin > 0 ? -PI / 2 : PI / 2, steil: Math.atan(dh) * hin }); // prettier-ignore
      }
    }
  return aus;
}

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
  BAUTEN = { x0: HAUS.x - 260, x1: HAUS.x + 200, y0: HAUS.y - 200, y1: HAUS.y + 70 }; // die Höfe; hinein führt das Mikdash
const imLauf = (x, y) => x >= UEBERGANG.x0 - 8 && x <= UEBERGANG.x1 + 2 && abs(y - UEBERGANG.y) < UEBERGANG.breit / 2 - 1.2; // prettier-ignore
const inStaette = (x, y) => x > STAETTE.x0 && x < STAETTE.x1 && y > STAETTE.y0 && y < STAETTE.y1;
const imWegfeld = (x, y) => abs(x - HAUS.x) < 200 && y > HAUS.y + H + 6.01 && y < WEG.y + SCHILOACH.platz[3] + 4;
/** Höhe, auf der jemand steht */
export function stand(x, y) {
  const [u, v] = [x - HAUS.x, y - HAUS.y];
  if (max(abs(u), abs(v)) < H + 6.02) return VERSATZ.haus.h + bergboden(u + 150);
  if (inStaette(x, y)) {
    const B = BAD,
      tief = x > B.x0 && x < B.x1 && y > B.y0 && y < B.y1;
    return STAETTE.h - (tief ? 4 : 0);
  }
  if (imLauf(x, y)) return deck(max(UEBERGANG.x0, x));
  if (imWegfeld(x, y)) return standhoehe(x - WEG.x, y - WEG.y) + WEG.h;
  if (max(abs(x), abs(y)) < HALB) return 0;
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
export function frei(x, y, vx = x, vy = y) {
  if (max(abs(x), abs(y)) < HALB - 3) return !imHaus(x, y);
  if (max(abs(vx), abs(vy)) < HALB - 3) return false; // aus der Stadt hinaus führt das Menü
  const o = anteil(x, y);
  if (o && steht(o, x, y)) return false;
  if (inMauer(x, y)) return false;
  if (x > BAUTEN.x0 && x < BAUTEN.x1 && y > BAUTEN.y0 && y < BAUTEN.y1) return false;
  const P = HOLZSTOSS;
  if (abs(x - P.x) < P.l / 2 + 1 && abs(y - P.y) < P.b / 2 + 1) return false;
  if (imWegfeld(x, y)) {
    const tief = schiloachtiefe(x - WEG.x, y - WEG.y);
    if (tief !== null && tief > SCHILOACH.wasser + 1.4) return false; // weiter als bis zur Hüfte geht es nicht hinein
  }
  const s = abs(x - HAUS.x) - H;
  if (s > 0 && abs(y - strommitte(s, Math.sign(x - HAUS.x))[1]) < strombreite(s, Math.sign(x - HAUS.x)) && !BRUECKEN.some((b) => abs(b.x - x) < 24 && abs(b.y - y) < b.l)) return imLauf(x, y); // prettier-ignore
  return abs(stand(x, y) - stand(vx, vy)) < 1.2 + 0.9 * hypot(x - vx, y - vy);
}
