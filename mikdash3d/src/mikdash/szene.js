// Werkzeuge für den Dienst in wirklicher Zeit: Figuren mit Schrittfolge zeichnen, Tore, Kammern und gemeinsame Wege.
// T, f, m und w gelten jeweils für das Bild, das gerade gezeichnet wird; gespeichert wird nichts.
import { ASARA } from './masse.js';
import { hoehe, planen, schau, stelle } from './handlung.js';
import { fackelflamme } from '../scene/fackel.js';

const M = ASARA.mitte,
  OST = Math.PI / 2,
  WEST = -Math.PI / 2,
  NORD = Math.PI,
  SUED = 0,
  { min, max, floor, round } = Math;

// Zugänge: Hier kommen Figuren herein und hier gehen sie hinaus. Der erste Punkt liegt in Tor oder Kammertür.
const KAMMER = [172.2, 142.4], // östliche Kammer im Süden: Lischkat HaGasit, im Heiligen (Middot 5:4; Joma 25a), nach Rambam Madichin
  VOR_KAMMER = [169.8, 130.5],
  GERAETE = [98.6, 141.4], // Lischkat HaKelim: Lage nicht überliefert (Tamid 3:4)
  VOR_GERAETE = [100, 129],
  VOR_HOLZ = [131.6, 130.8], // Vorrat an der Südmauer, siehe kammern.js
  MOKED = [22.5, -9], // Kammer der Lämmer, im Südwesten des Beit HaMoked (Middot 1:6)
  AUS_MOKED = [
    [28.5, -9],
    [33.2, -5.5],
  ],
  VOR_MOKED = [35, 6],
  KORBANTOR = [80, -4],
  NIZOZ = [122, -4],
  MAJIM = [122, 139.5],
  CHULDA_O = [190, 392],
  CHULDA_W = [110, 392],
  KIPONOS = [-104, M],
  SCHUSCHAN = [404, M];
const HINAUF = [
    [153, 126],
    [153, 92],
  ], // rechts, also im Osten hinauf …
  HINAB = [
    [145, 92],
    [145, 126],
  ], // … und links hinab (Sewachim 6:3; Joma 4:5)
  HEIM = [[148, 129], VOR_KAMMER, KAMMER];

// Für das Bild, das gerade gezeichnet wird: Werkzeuge aus dienst.js, Netz, Zeit in Bildsekunden, Bildsekunden je Stunde
let w,
  m,
  T,
  f,
  weiter = false, // zeichnet gerade die, deren Zeit nicht stehen bleibt
  verneigung = 0; // Stand des Niederwerfens im Hof Jisraels, 0 = keines
/**
 * Was in diesem Bild zu hören ist: Ein Schritt mit klang: 'tekiot' | 'tekia' | 'magrefa' meldet hier, dass er läuft. Das Spiel
 * lässt es erklingen (oberflaechen/erleben/torklang.js); wer nicht zu Fuß unterwegs ist, hört nichts.
 */
const KLAENGE = [];
/**
 * Jemand sieht den Dienst mit den Augen eines Kohen (oberflaechen/erleben/tamid.js): id = wessen Platz er einnimmt, der wird
 * nicht gezeichnet; stand = wo jener gerade ist und was er tut; steht = die Uhr wartet auf ihn, alle halten inne; versatz =
 * Sekunden, die für die Pilger draußen trotzdem vergangen sind.
 */
const AUGE = { id: null, stand: null, steht: false, versatz: 0 };
function beginne(zeug, uhr) {
  KLAENGE.length = 0;
  AUGE.stand = null;
  w = zeug;
  m = zeug.m;
  f = uhr.speed / 24;
  T = uhr.h * f;
  verneigung = 0;
}

// ---------- Zeichnen ----------
/** Für alle, die nicht mit dem Dienst innehalten: das Volk und die Pilger */
function laufend(fn) {
  T += AUGE.versatz;
  weiter = true;
  fn();
  weiter = false;
  T -= AUGE.versatz;
}
/** Das Volk im Hof wirft sich nieder; u = Stand der Bewegung (0 bis 1). Gibt den Stand zurück. */
function verneige(u) {
  if (u !== undefined) verneigung = u;
  return verneigung;
}
function male(id, p, o = {}) {
  if (!p) return null;
  const { s } = p,
    prop = p.prop ?? undefined,
    geht = p.geht && (weiter || !AUGE.steht),
    still = !s.clip && !p.geht,
    d = p.d + (still && s.d !== null && !s.starr && p.dauer > 6 ? schau(id, T) : 0);
  if (s.klang)
    KLAENGE.push({ art: s.klang, seit: p.vor - (s.klangNach ?? 0.6), beginn: T - p.vor, x: p.x, y: p.y, z: (o.boden ?? hoehe(p.x, p.y)) + p.hub + 3, laut: s.laut }); // prettier-ignore
  // Gleich wird geblasen oder geworfen: Der Klang wird schon gerechnet.
  else if (prop === 'chazozra') KLAENGE.push({ art: 'tekiot' }, { art: 'tekia' });
  else if (prop === 'schofar') KLAENGE.push({ art: 'schofar' });
  else if (prop === 'magrefa') KLAENGE.push({ art: 'magrefa' });
  if (id === AUGE.id) {
    AUGE.stand = { ...p, prop, t: T, z: (o.boden ?? hoehe(p.x, p.y)) + p.hub };
    return p;
  }
  w.steh(id, p.x, p.y, {
    ...o,
    clip: geht ? (s.gang ?? (prop ? 'Carry' : 'Walk')) : s.clip || (prop ? 'CarryIdle' : 'Idle'),
    ...(s.instrument ? { instrument: s.instrument, clip: undefined } : {}),
    ...(s.phase !== undefined ? { phase: s.phase, takt: 0 } : {}),
    // einmal = Länge der Bewegung: Sie läuft in der Zeit des Schritts genau einmal ab.
    // mal = so oft hintereinander, ab = Sekunde der Bewegung, mit der er anfängt
    ...(s.einmal && !p.geht ? { seit: (((p.vor / p.dauer) * (s.mal ?? 1)) % 1) * s.einmal + (s.ab ?? 0) } : {}),
    prop,
    bewegt: geht,
    dreh: d,
    z: (o.boden ?? hoehe(p.x, p.y)) + p.hub,
  });
  if ([prop].flat().includes('fackel'))
    fackelflamme(m, id, p.x, p.y, (o.boden ?? hoehe(p.x, p.y)) + p.hub, d, 1.13, o.licht ?? 0.9);
  return p;
}
/** Figur mit eigener Schrittfolge. Gibt die Stelle zurück, solange sie zu sehen ist. */
/** Wer aus dem Beit HaMoked kommt oder dorthin geht, nimmt Kammertür und Tor. */
function durchMoked(start, schritte) {
  return schritte.map((s, i) => {
    if (!s.w) return s;
    let weg = s.w;
    if (!i && start === MOKED) weg = [...AUS_MOKED, ...weg];
    if (weg.at(-1) === MOKED) weg = [...weg.slice(0, -1), ...AUS_MOKED.toReversed(), MOKED];
    return weg === s.w ? s : { ...s, w: weg };
  });
}
function zeige(id, ab, bis, start, schritte, o) {
  if (T < ab) return null;
  schritte = durchMoked(start, schritte);
  return male(id, stelle(planen(start, schritte, ab, bis), T), o);
}
function zeigeTier(art, id, ab, bis, start, schritte, k = 1) {
  const p = T < ab ? null : stelle(planen(start, durchMoked(start, schritte), ab, bis), T);
  if (p) w.tier(art, id, p.x, p.y, p.d, p.geht && !AUGE.steht, hoehe(p.x, p.y), { k });
  return p;
}
const reihe = (n, fn) => {
  for (let i = 0; i < n; i++) fn(i);
};
/** Wiederkehrendes: alle takt Sekunden beginnt einer; jeder ist vor bis wieder verschwunden. */
function strom(ab, bis, takt, dauer, fn) {
  const letzter = floor((min(T, bis - dauer) - ab) / takt);
  for (let j = max(0, floor((T - dauer - ab) / takt)); j <= letzter; j++) {
    const t0 = ab + j * takt;
    if (T >= t0 && T < t0 + dauer) fn(j, t0);
  }
}

// ---------- Wege ----------
const INS_HAUS = [
    [131.6, 100],
    [131.6, M],
    [111, M],
    [83, M],
  ],
  AUS_DEM_HAUS = [
    [83, M],
    [111, M],
    [131.6, M],
    [131.6, 100],
  ],
  ZUR_KAMMER = [[133, 121], ...HEIM];
const HEREIN = [
    [188.4, 376],
    [188.4, 362],
    [190, 350],
    [366, 340],
  ],
  HERUM = [[366, -78], [150, -78], [-62, -78], [-62, 150], [-62, 340], [104, 350], [104, 362], [104, 376], CHULDA_W];
const spur = (weg, i) =>
  weg.map(([x, y]) => {
    const eng = y > 355 ? 0.35 : 1;
    return y > 385 ? [x, y] : [x + (((i * 5) % 9) - 4) * 1.3 * eng, y + (((i * 7) % 11) - 5) * 1.1 * eng];
  });
const INS_OSTTOR = [
  [366, M],
  [344, M],
  [329, M],
  [240, M],
  [206, M],
];

export {
  AUGE,
  AUS_DEM_HAUS,
  CHULDA_O,
  CHULDA_W,
  GERAETE,
  HEIM,
  HEREIN,
  HERUM,
  HINAB,
  HINAUF,
  INS_HAUS,
  INS_OSTTOR,
  KAMMER,
  KIPONOS,
  KLAENGE,
  KORBANTOR,
  M,
  MAJIM,
  AUS_MOKED,
  MOKED,
  NIZOZ,
  NORD,
  OST,
  SCHUSCHAN,
  SUED,
  T,
  VOR_GERAETE,
  VOR_HOLZ,
  VOR_KAMMER,
  VOR_MOKED,
  WEST,
  ZUR_KAMMER,
  beginne,
  durchMoked,
  f,
  floor,
  laufend,
  m,
  male,
  max,
  min,
  reihe,
  round,
  spur,
  strom,
  verneige,
  w,
  zeige,
  zeigeTier,
};
