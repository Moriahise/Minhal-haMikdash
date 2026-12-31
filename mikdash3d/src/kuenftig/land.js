// Das Land in dreizehn Streifen nach Jecheskel 47:13–48:29. Karte in Kilometern, Nullpunkt am Berg des Hauses;
// x = Osten, y = Süden. Die Lage der alten Grenzorte ist nicht sicher; Küste und Jordan sind vereinfacht.
import { ELLE, HAUS, HALB, STREIFEN, TIEFE } from './masse.js';

const MITTE = [35.2354, 31.778];
export const karte = ([lon, lat]) => [(lon - MITTE[0]) * 94.6, (MITTE[1] - lat) * 110.9];
export const km = (ellen) => (ellen * ELLE) / 1000;

// prettier-ignore
export const KUESTE = [[35.93, 35.6], [35.75, 35.45], [35.77, 35.2], [35.92, 34.95], [35.87, 34.7], [35.98, 34.52], [35.82, 34.45], [35.66, 34.25], [35.64, 34.1], [35.48, 33.9], [35.37, 33.56], [35.19, 33.27], [35.1, 33.09], [35.07, 32.93], [35.03, 32.82], [34.95, 32.83], [34.91, 32.62], [34.89, 32.5], [34.85, 32.33], [34.76, 32.06], [34.64, 31.8], [34.55, 31.67], [34.42, 31.5], [34.22, 31.32], [33.8, 31.14], [33.2, 31.1]].map(karte);
// prettier-ignore
export const JORDAN = [[35.68, 33.25], [35.62, 33.05], [35.62, 32.89], [35.57, 32.7], [35.56, 32.4], [35.55, 32.1], [35.54, 31.76]].map(karte);
// prettier-ignore
export const KINNERET = [[35.6, 32.89], [35.64, 32.84], [35.63, 32.75], [35.58, 32.71], [35.55, 32.78], [35.53, 32.86]].map(karte);
// prettier-ignore
export const JAM_HAMELACH = [[35.5, 31.77], [35.56, 31.74], [35.58, 31.55], [35.56, 31.33], [35.5, 31.25], [35.47, 31.0], [35.39, 31.02], [35.4, 31.2], [35.42, 31.35], [35.4, 31.5], [35.46, 31.7]].map(karte);
/** Grenze ohne die Küste: vom Norden am Meer nach Osten, den Jordan hinab, bis zum Bach Ägyptens (47:15–20) */
// prettier-ignore
const GRENZE = [[35.98, 34.52], [36.35, 34.35], [36.93, 34.31], [37.24, 34.23], [36.95, 33.3], [36.3, 32.72], [35.85, 32.62], [35.57, 32.7], [35.56, 32.4], [35.55, 32.1], [35.54, 31.76], [35.56, 31.4], [35.47, 31.0], [35.3, 30.85], [34.42, 30.62], [34.1, 30.85], [33.8, 31.14]].map(karte);
const anfang = KUESTE.findIndex(([x, y]) => x === GRENZE[0][0] && y === GRENZE[0][1]);
export const UMRISS = [...GRENZE, ...KUESTE.slice(anfang + 1, -2).reverse()];

/** Von Norden nach Süden (48:1–7; 48:23–28) */
export const NOERDLICH = [
  ['Dan', 'דָּן'],
  ['Ascher', 'אָשֵׁר'],
  ['Naftali', 'נַפְתָּלִי'],
  ['Menasche', 'מְנַשֶּׁה'],
  ['Efrajim', 'אֶפְרַיִם'],
  ['Reuven', 'רְאוּבֵן'],
  ['Jehuda', 'יְהוּדָה'],
];
export const SUEDLICH = [
  ['Binjamin', 'בִּנְיָמִן'],
  ['Schimon', 'שִׁמְעוֹן'],
  ['Jissachar', 'יִשָּׂשכָר'],
  ['Sevulun', 'זְבוּלֻן'],
  ['Gad', 'גָּד'],
];
/** Der Anteil der Hebe um den Berg des Hauses, in wahrer Größe (48:8–22) */
export const HEBE = (() => {
  const y = (e) => km(e - HAUS.y),
    unten = TIEFE.stadt / 2;
  return {
    x: km(STREIFEN) / 2,
    kohanim: [y(HAUS.y - TIEFE.kohanim / 2), y(HAUS.y + TIEFE.kohanim / 2)],
    leviim: [y(HAUS.y + TIEFE.kohanim / 2), y(-unten)],
    stadt: [y(-unten), y(unten)],
    mitte: y(0),
    halb: km(HALB),
  };
})();
export const BREITE = km(STREIFEN); // 25.000 Ruten = 75 Mil je Streifen (Sifrei, bei Raschi 48:1)

/** Schneidet einen Umriss auf den Streifen zwischen y0 und y1 zu */
export function schnitt(umriss, y0, y1) {
  const halb = (p, y, unter) => {
    const aus = [],
      drin = (q) => (unter ? q[1] >= y : q[1] <= y);
    p.forEach((a, i) => {
      const b = p[(i + 1) % p.length];
      if (drin(a)) aus.push(a);
      if (drin(a) !== drin(b)) aus.push([a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]), y]);
    });
    return aus;
  };
  return halb(halb(umriss, y0, true), y1, false);
}
/**
 * Die Anteile mit ihren Rändern in y. art 'raschi': die Grenzen wie in der Tora, die Streifen teilen sich den Platz.
 * art 'mass': jeder Streifen 75 Mil; dann reicht das Land weit über die alten Grenzen (Malbim 47:15).
 */
export function anteile(art) {
  const oben = HEBE.kohanim[0],
    unten = HEBE.stadt[1],
    ys = UMRISS.map((p) => p[1]),
    [n, s] =
      art === 'mass'
        ? [BREITE, BREITE]
        : [(oben - Math.min(...ys)) / NOERDLICH.length, (Math.max(...ys) - unten) / SUEDLICH.length];
  return [
    ...NOERDLICH.map(([name, he], i) => {
      const y1 = oben - (NOERDLICH.length - 1 - i) * n;
      return { name, he, y0: y1 - n, y1 };
    }),
    { name: 'Hebe', he: 'תְּרוּמָה', y0: oben, y1: unten, hebe: true },
    ...SUEDLICH.map(([name, he], i) => ({ name, he, y0: unten + i * s, y1: unten + (i + 1) * s })),
  ];
}
/** Die Städte der Blaupause (blaupause/data/welt.json, Koordinaten der Entwürfe) */
// prettier-ignore
export const STAEDTE = [["schaarajim", "Scha'arajim", 34.9712, 31.6942, 26952], ["neu_negev_nord", "Ir David ha-Negev (Arbeitstitel)", 35.0051, 31.3304, 30379], ["adullam", "Adullam", 35.0030, 31.6431, 17793], ["keila", "Keila", 34.9944, 31.6250, 15392], ["gat", "Gat", 34.8343, 31.6912, 21082], ["neu_lachisch", "Kirjat Lachisch (Arbeitstitel)", 34.8482, 31.5483, 33354], ["sif", "Sif", 35.1322, 31.4853, 16701], ["ziklag", "Ziklag", 34.8276, 31.5796, 18843], ["maon", "Maon", 35.1201, 31.4027, 15255], ["beerscheba", "Be'er Scheva ha-Atika", 34.8501, 31.2339, 23236], ["tekoa", "Tekoa", 35.2230, 31.6262, 15003], ["neu_arava", "Neve Arava (Arbeitstitel)", 35.1125, 30.8504, 15540], ["baal_hazor", "Baal-Hazor", 35.2761, 31.9729, 12105], ["engedi", "En Gedi", 35.3750, 31.4646, 6569], ["jericho", "Ebene von Jericho (Arbeitstitel)", 35.4133, 31.9143, 19326], ["massada", "Massada", 35.3562, 31.3327, 14505]].map(([id, name, lon, lat, ew]) => { const [x, y] = karte([lon, lat]); return { id, name, x, y, ew }; });
