// Das Land in dreizehn Streifen nach Jecheskel 47:13–48:29. Karte in Kilometern, Nullpunkt am Berg des Hauses;
// x = Osten, y = Süden. Die Lage der alten Grenzorte ist nicht sicher; Küste und Jordan sind vereinfacht.
import { ELLE, HAUS, HALB, STREIFEN, TIEFE } from './masse.js';

const MITTE = [35.2354, 31.778];
export const karte = ([lon, lat]) => [(lon - MITTE[0]) * 94.6, (MITTE[1] - lat) * 110.9];
export const km = (ellen) => (ellen * ELLE) / 1000;

// Küste, Seen und Jordan aus denselben Daten wie das Relief (Copernicus, ESA WorldCover; staedtebau/land.py)
// prettier-ignore
export const KUESTE = [[35.95, 36.47], [35.76, 36.31], [35.97, 36.03], [35.86, 35.87], [35.82, 35.74], [35.73, 35.55], [35.89, 35.43], [35.93, 35.2], [35.87, 35.11], [35.86, 34.89], [35.923, 34.754], [35.981, 34.627], [35.989, 34.533], [35.907, 34.467], [35.809, 34.456], [35.819, 34.411], [35.772, 34.382], [35.74, 34.379], [35.722, 34.316], [35.706, 34.305], [35.679, 34.314], [35.653, 34.278], [35.658, 34.237], [35.627, 34.152], [35.65, 34.086], [35.621, 34.026], [35.642, 33.996], [35.613, 33.987], [35.568, 33.902], [35.534, 33.911], [35.465, 33.895], [35.481, 33.874], [35.479, 33.789], [35.447, 33.748], [35.444, 33.71], [35.415, 33.692], [35.418, 33.658], [35.397, 33.647], [35.399, 33.615], [35.362, 33.554], [35.36, 33.523], [35.278, 33.448], [35.246, 33.333], [35.217, 33.282], [35.19, 33.275], [35.214, 33.243], [35.188, 33.173], [35.103, 33.099], [35.103, 33.052], [35.066, 32.925], [35.082, 32.912], [35.072, 32.865], [35.042, 32.824], [35.027, 32.831], [35.024, 32.813], [34.984, 32.838], [34.955, 32.826], [34.913, 32.569], [34.82, 32.231], [34.71, 31.94], [34.662, 31.852], [34.643, 31.848], [34.643, 31.819], [34.599, 31.74], [34.411, 31.498], [34.281, 31.374], [34.155, 31.278], [34.009, 31.205], [33.837, 31.151], [33.642, 31.113], [33.544, 31.12]].map(karte);
// prettier-ignore
export const JORDAN_OBEN = [[35.62, 33.19], [35.617, 33.17], [35.609, 33.159], [35.623, 33.118], [35.623, 33.055], [35.625, 33.028], [35.631, 33.023], [35.631, 33.005], [35.625, 32.999], [35.625, 32.924], [35.62, 32.893]].map(karte);
// prettier-ignore
export const JORDAN = [[35.572, 32.699], [35.578, 32.697], [35.578, 32.69], [35.57, 32.674], [35.572, 32.645], [35.564, 32.625], [35.57, 32.602], [35.578, 32.597], [35.578, 32.557], [35.562, 32.537], [35.559, 32.509], [35.575, 32.489], [35.567, 32.473], [35.572, 32.453], [35.559, 32.426], [35.559, 32.404], [35.554, 32.399], [35.559, 32.386], [35.557, 32.327], [35.562, 32.318], [35.559, 32.302], [35.564, 32.291], [35.562, 32.264], [35.567, 32.25], [35.567, 32.189], [35.562, 32.185], [35.559, 32.16], [35.546, 32.14], [35.549, 32.117], [35.541, 32.108], [35.543, 32.079], [35.52, 32.034], [35.525, 32.007], [35.546, 31.968], [35.543, 31.932], [35.527, 31.921], [35.525, 31.912], [35.525, 31.905], [35.538, 31.894], [35.538, 31.883], [35.543, 31.878], [35.543, 31.849], [35.549, 31.842], [35.546, 31.822], [35.541, 31.817], [35.541, 31.808], [35.549, 31.802], [35.546, 31.763], [35.541, 31.759]].map(karte);
// prettier-ignore
export const KINNERET = [[35.605, 32.896], [35.579, 32.88], [35.547, 32.874], [35.518, 32.831], [35.526, 32.806], [35.542, 32.797], [35.547, 32.77], [35.568, 32.747], [35.568, 32.723], [35.582, 32.707], [35.605, 32.709], [35.634, 32.743], [35.642, 32.833], [35.65, 32.842], [35.627, 32.889]].map(karte);
// prettier-ignore
export const JAM_HAMELACH = [[35.508, 31.767], [35.486, 31.722], [35.447, 31.686], [35.444, 31.65], [35.412, 31.602], [35.418, 31.564], [35.397, 31.514], [35.391, 31.431], [35.405, 31.411], [35.399, 31.399], [35.418, 31.386], [35.412, 31.356], [35.42, 31.35], [35.405, 31.325], [35.426, 31.329], [35.442, 31.314], [35.405, 31.266], [35.41, 31.253], [35.389, 31.235], [35.357, 31.23], [35.365, 31.154], [35.389, 31.131], [35.402, 31.075], [35.352, 31.005], [35.368, 30.978], [35.415, 30.982], [35.431, 31.063], [35.447, 31.077], [35.494, 31.081], [35.523, 31.106], [35.502, 31.127], [35.529, 31.163], [35.521, 31.199], [35.51, 31.21], [35.492, 31.205], [35.468, 31.217], [35.42, 31.26], [35.436, 31.287], [35.471, 31.311], [35.473, 31.32], [35.457, 31.332], [35.463, 31.359], [35.492, 31.384], [35.521, 31.363], [35.513, 31.323], [35.542, 31.341], [35.545, 31.395], [35.563, 31.413], [35.566, 31.467], [35.576, 31.474], [35.558, 31.501], [35.553, 31.568], [35.563, 31.62], [35.574, 31.627], [35.574, 31.686], [35.592, 31.744], [35.574, 31.76]].map(karte);
/**
 * Die Orte der Grenze (47:15–19; 48:1, 28) mit dem Platz, den die Forschung heute meist vorschlägt.
 * sicher: 'gut' = Name und Lage passen, 'offen' = Vorschlag, dem andere widersprechen
 */
// prettier-ignore
export const GRENZORTE = [
  ['Lewo Chamat', 'לְבוֹא חֲמָת', 36.3524, 34.1973, 'gut', 'Labweh an den Quellen des Orontes'],
  ['Zedad', 'צְדָד', 36.9242, 34.3135, 'gut', 'Sadad'],
  ['Chazar Enan', 'חֲצַר עֵינָן', 37.2406, 34.2289, 'offen', 'Oase el-Qarjatein'],
  ['Chawran', 'חַוְרָן', 36.6, 32.75, 'gut', 'Bergland des Hauran'],
  ['Tamar', 'תָּמָר', 35.246, 30.7986, 'offen', 'En Chazewa in der Arava'],
  ['Meriwat Kadesch', 'מְרִיבַת קָדֵשׁ', 34.4222, 30.6483, 'gut', 'Quellen bei Tell el-Qudeirat'],
  ['Nachal', 'נַחֲלָה', 33.837, 31.151, 'offen', 'Mündung des Wadi el-Arisch'],
].map(([name, he, lon, lat, sicher, heute]) => ({ name, he, sicher, heute, x: karte([lon, lat])[0], y: karte([lon, lat])[1] }));
/** Grenze ohne die Küste: vom Norden am Meer nach Osten, den Jordan hinab, bis zum Bach Ägyptens (47:15–20) */
// prettier-ignore
const GRENZE = [
  ...[[35.989, 34.533], [36.35, 34.35], [36.924, 34.313], [37.241, 34.229], [36.95, 33.3], [36.3, 32.72], [35.85, 32.62], [35.634, 32.743]].map(karte),
  ...JORDAN,
  // Durch das Salzmeer, über Tamar südlich an Kadesch vorbei (Bamidbar 34:4) zum Bach
  ...[[35.5, 31.55], [35.48, 31.25], [35.38, 30.98], [35.246, 30.799], [34.42, 30.62], [34.1, 30.85], [33.837, 31.151]].map(karte),
];
const stelle = ([x, y]) => KUESTE.findIndex((p) => p[0] === x && p[1] === y);
export const UMRISS = [...GRENZE, ...KUESTE.slice(stelle(GRENZE[0]) + 1, stelle(GRENZE.at(-1))).reverse()];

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
export const STAEDTE = [["schaarajim", "Scha'arajim", 34.9712, 31.6942, 26952], ["neu_negev_nord", "Ir David ha-Negev (Arbeitstitel)", 35.0051, 31.3304, 30379], ["adullam", "Adullam", 35.003, 31.6431, 17793], ["keila", "Keila", 34.9944, 31.625, 15392], ["gat", "Gat", 34.8343, 31.6912, 21082], ["neu_lachisch", "Kirjat Lachisch (Arbeitstitel)", 34.8482, 31.5483, 33354], ["sif", "Sif", 35.1322, 31.4853, 16701], ["ziklag", "Ziklag", 34.8276, 31.5796, 18843], ["maon", "Maon", 35.1201, 31.4027, 15255], ["beerscheba", "Be'er Scheva ha-Atika", 34.8501, 31.2339, 23236], ["tekoa", "Tekoa", 35.223, 31.6262, 15003], ["neu_arava", "Neve Arava (Arbeitstitel)", 35.1125, 30.8504, 15540], ["baal_hazor", "Baal-Hazor", 35.2761, 31.9729, 12105], ["engedi", "En Gedi", 35.375, 31.4646, 6569], ["jericho", "Ebene von Jericho (Arbeitstitel)", 35.4133, 31.9143, 19326], ["massada", "Massada", 35.3562, 31.3327, 14505], ["jisreel", "Jisreel", 35.2956, 32.5565, 27742], ["chazor", "Chazor", 35.5515, 32.9971, 22453], ["awel_bet_maacha", "Awel Bet Maacha", 35.59, 33.2563, 20102], ["ramot_negev", "Ramot Negev (Arbeitstitel)", 34.6887, 31.0716, 18550], ["jerachmeel", "Ir ha-Jerachmeeli (Arbeitstitel)", 34.9274, 30.9718, 18239], ["neu_naftali", "Ir Naftali (Arbeitstitel)", 35.7846, 33.5962, 18780], ["berotai", "Berotai", 36.1701, 33.9265, 18902], ["lewo_chamat", "Lewo Chamat", 36.3143, 34.1963, 19819], ["kadesch", "Kadesch Barnea", 34.4151, 30.6744, 13110]].map(([id, name, lon, lat, ew]) => { const [x, y] = karte([lon, lat]); return { id, name, x, y, ew }; });

/** Stamm → Hauptstadt (staedtebau/config.py HAUPTSTAEDTE); gewählt für die Karte mit den Grenzen der Tora */
// prettier-ignore
export const HAUPTSTADT = { Dan: 'lewo_chamat', Ascher: 'berotai', Naftali: 'neu_naftali', Menasche: 'awel_bet_maacha', Efrajim: 'chazor', Reuven: 'jisreel', Jehuda: 'baal_hazor', Binjamin: 'beerscheba', Schimon: 'ramot_negev', Jissachar: 'jerachmeel', Sevulun: 'neu_arava', Gad: 'kadesch' };
export const STAMM_VON = Object.fromEntries(Object.entries(HAUPTSTADT).map(([s, id]) => [id, s]));

/** Entpackt blaupause/data/land/land.hoehe: eine Zeile JSON, dann Differenzen als int16 in Metern */
export async function entpackeLand(puffer) {
  const strom = new Blob([puffer]).stream().pipeThrough(new DecompressionStream('deflate')),
    roh = new Uint8Array(await new Response(strom).arrayBuffer()),
    ende = roh.indexOf(10),
    kopf = JSON.parse(new TextDecoder().decode(roh.subarray(0, ende))),
    werte = new DataView(roh.buffer, roh.byteOffset + ende + 1);
  let k = 0;
  for (const art of ['nah', 'fern']) {
    const g = kopf[art],
      z = (g.z = new Int16Array(g.nx * g.ny));
    let zeile = 0;
    for (let j = 0; j < g.ny; j++) {
      zeile += werte.getInt16(2 * k++, true);
      let v = (z[j * g.nx] = zeile);
      for (let i = 1; i < g.nx; i++) z[j * g.nx + i] = v += werte.getInt16(2 * k++, true);
    }
    g.x1 = g.x0 + (g.nx - 1) * g.schritt;
    g.y1 = g.y0 + (g.ny - 1) * g.schritt;
  }
  /** Höhe in Metern über dem Meer an einer Stelle der Karte */
  kopf.hoehe = (x, y) => {
    const { nah, fern } = kopf,
      g = x >= nah.x0 && x <= nah.x1 && y >= nah.y0 && y <= nah.y1 ? nah : fern,
      u = Math.max(0, Math.min(g.nx - 1.001, (x - g.x0) / g.schritt)),
      v = Math.max(0, Math.min(g.ny - 1.001, (y - g.y0) / g.schritt)),
      [i, j] = [Math.floor(u), Math.floor(v)],
      [a, b] = [u - i, v - j],
      q = (m, n) => g.z[(j + n) * g.nx + i + m];
    return (q(0, 0) * (1 - a) + q(1, 0) * a) * (1 - b) + (q(0, 1) * (1 - a) + q(1, 1) * a) * b;
  };
  return kopf;
}
export function drin([x, y], p) {
  let ja = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++)
    if (p[i][1] > y !== p[j][1] > y && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0])
      ja = !ja;
  return ja;
}
/** Im vollen Maß: vom Meer nach Osten, wo kein Ende genannt ist; im Süden ab dem Bach */
const OFFEN = [
  ...KUESTE.slice(0, stelle(GRENZE.at(-1)) + 1),
  [KUESTE[stelle(GRENZE.at(-1))][0], 1000],
  [700, 1000],
  [700, KUESTE[0][1]],
];
/** Die Fläche eines Streifens in der gewählten Meinung */
export const flaeche = (art, a) => schnitt(art === 'mass' ? OFFEN : UMRISS, a.y0, a.y1);
/** Welcher Anteil liegt an dieser Stelle? */
export const anteilBei = (art, x, y) =>
  drin([x, y], art === 'mass' ? OFFEN : UMRISS) ? (anteile(art).find((a) => y >= a.y0 && y < a.y1) ?? null) : null;
/** Was das Relief über einen Anteil sagt: höchster und tiefster Punkt, Fläche in km² (nur Grenzen der Tora) */
export function gelaende(land, a) {
  const p = flaeche('raschi', a);
  let [hoch, tief, km2] = [[-9999], [9999], 0];
  for (let y = Math.ceil(a.y0); y < a.y1; y++)
    for (let x = land.nah.x0; x <= land.nah.x1; x++)
      if (drin([x, y], p)) {
        const h = land.hoehe(x, y);
        km2++;
        if (h > hoch[0]) hoch = [h, x, y];
        if (h < tief[0]) tief = [h, x, y];
      }
  return { hoch, tief, km2 };
}
