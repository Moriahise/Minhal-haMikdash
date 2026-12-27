// Lehrtafeln am Mizbeach: Wählt man unter den Orten eine Opferart, so werden ihre Gaben an ihrer Stelle gezeigt, eine nach
// der anderen; ebenso Tenufa, Mincha und Weinopfer. Text und Quelle stehen in orte.js, hier nur Orte und Zeichnen.
//
// Belegt sind Ort, Zahl und Reihenfolge (Sewachim 5–6; Menachot 5; Joma 5). ANNAHME sind Größe und Umriss der Spuren.
import { ALTAR, AMMA, ASARA, BERG, HOEHE, KIDRON } from './masse.js';
import { WASSER } from './stoffe.js';
import {
  ECKEN,
  HOERNER,
  HORNFOLGE,
  RESTORT,
  STAND,
  WEINORT,
  WEINROT,
  blickZu,
  guss,
  hornspur,
  rest,
  wandspur,
  wurfspur,
} from './blutdienst.js';

const A = ALTAR,
  M = ASARA.mitte,
  NAME = { suedost: 'Südost', nordost: 'Nordost', nordwest: 'Nordwest', suedwest: 'Südwest' },
  ID = 5200; // Nummern der gezeigten Kohanim
const schild = (m, i, text, x, y, z) => m.label('gabe' + i, text, x, y, z, 'mikdash', 'altar');

/** Was im Gefäß bleibt, kommt auf den südlichen Jesod (Sewachim 5:3). */
function restguss({ m, steh }, s) {
  if (s <= 0) return;
  const p = RESTORT.stand;
  steh(ID, ...p, { clip: 'Pour', seit: Math.min(5, s), prop: s < 2.4 ? ['misrak', 'blut'] : 'misrak', dreh: blickZu(p, RESTORT) }); // prettier-ignore
  if (s > 1.8) {
    rest(m, (s - 1.8) / 2, 0.3);
    schild(m, 4, 'der Rest: südlicher Jesod', RESTORT.x, RESTORT.y, A.z + 5);
  }
}
/** Zwei Würfe, »zwei, die vier sind«: Nordost, dann Südwest; der Rest auf den südlichen Jesod (Sewachim 5:4) */
function zwei(w, t) {
  const { m, steh } = w;
  ['nordost', 'suedwest'].forEach((e, i) => {
    const s = t - i * 7,
      [x, y] = STAND[e],
      z = A.z + A.faden + 1.6;
    if (s > 0 && s < 7) steh(ID, x, y, { clip: 'Throw', seit: Math.min(2.6, s), prop: ['misrak', 'blut'], dreh: blickZu([x, y], ECKEN[e]) }); // prettier-ignore
    if (s > 1.3) wurfspur(m, e, (s - 1.3) / 1.6, 0.3, 5 + i);
    if (s > 1.3 && s < 7) {
      schild(
        m,
        i,
        `${i + 1} · ${NAME[e]}: zwei Wände auf einmal`,
        ECKEN[e].x + ECKEN[e].sx,
        ECKEN[e].y + ECKEN[e].sy,
        z,
      );
    }
  });
  restguss(w, t - 14);
}
/** Vier Hörner mit dem Finger, vom Sowew aus: Südost, Nordost, Nordwest, Südwest (Sewachim 5:3) */
function vier(w, t) {
  const { m, steh } = w;
  HORNFOLGE.forEach((e, i) => {
    // Auf dem Umgang, vor der Kante des Horns
    const s = t - i * 7,
      h = HOERNER[e],
      x = ECKEN[e].x - h.sx * 0.45,
      y = ECKEN[e].y - h.sy * 0.45;
    if (s > 0 && s < 7) steh(ID, x, y, { z: A.z + A.sowew, clip: 'Smear', seit: s, prop: 'misrak_links', dreh: blickZu([x, y], h) }); // prettier-ignore
    if (s > 2.8) hornspur(m, e, (s - 2.8) / 1.8, 0.2);
    if (s > 2.8 && s < 7) schild(m, i, `${i + 1} · ${NAME[e]}`, h.x, h.y, A.z + A.hoerner + 1.4);
  });
  restguss(w, t - 28);
}
/** Eine einzige Gabe an einer der drei Ecken mit Jesod, hier Nordwest (Sewachim 5:8; Rambam, Maase HaKorbanot 5:17) */
function eine(w, t) {
  const { m, steh } = w,
    x = 136.4,
    y = A.y0 - 3.2;
  if (t < 7) steh(ID, x, y, { clip: 'Pour', seit: Math.min(5, t), prop: ['misrak', 'blut'], dreh: 0 });
  if (t > 2.2) {
    wandspur(m, x, (t - 2.2) / 1.8);
    schild(m, 0, 'eine Gabe, dem Jesod gegenüber', x, A.y0 - 1, A.z + A.faden + 1.6);
  }
}
/** Eine Taube, sitzend oder gehalten; d = wohin sie schaut */
export function zeichneTaube(m, x, y, z, d, art, k = 1) {
  const [f, hals, fluegel] = art === 'tor' ? ['#c9a98c', '#d9b49a', '#9a7458'] : ['#d5d8dc', '#a9b7c4', '#aab0b8'],
    [dx, dy] = [Math.sin(d) * k, Math.cos(d) * k];
  m.ellipsoid(x, y, z + 0.13 * k, 0.17 * k, 0.17 * k, 0.13 * k, f, 12, 7);
  m.ellipsoid(x - dx * 0.2, y - dy * 0.2, z + 0.13 * k, 0.1 * k, 0.1 * k, 0.045 * k, fluegel, 8, 4);
  for (const s of [-1, 1]) m.ellipsoid(x + dy * 0.12 * s, y - dx * 0.12 * s, z + 0.16 * k, 0.09 * k, 0.09 * k, 0.09 * k, fluegel, 8, 5); // prettier-ignore
  m.ellipsoid(x + dx * 0.15, y + dy * 0.15, z + 0.24 * k, 0.07 * k, 0.07 * k, 0.09 * k, hals, 8, 5);
  m.ellipsoid(x + dx * 0.19, y + dy * 0.19, z + 0.33 * k, 0.062 * k, 0.062 * k, 0.058 * k, f, 8, 5);
  m.beam(
    [x + dx * 0.24, z + 0.33 * k, y + dy * 0.24],
    [x + dx * 0.31, z + 0.32 * k, y + dy * 0.31],
    0.014 * k,
    '#4a4038',
    5,
  );
}
/** Ein Kohen mit einer Taube in beiden Händen; o = weitere Haltung für steh() */
export function taube({ m, steh, id = ID, art = 'jona' }, x, y, z, d, o) {
  steh(id, x, y, { z, clip: 'CarryIdle', dreh: d, ...o });
  zeichneTaube(m, x + Math.sin(d) * 0.86, y + Math.cos(d) * 0.86, z + 2.2, d, art, 1.25);
}
/** Wo die Ola vom Vogel geschieht: auf dem Umgang, vor dem Horn im Südosten (Sewachim 6:5) */
export const VOGELORT = { x: ECKEN.suedost.x - 0.42, y: ECKEN.suedost.y - 3.6, d: -Math.PI / 2 + 0.7 };
/** Ihr Blut, an die obere Wand gedrückt, über dem roten Faden (Wajikra 1:15; Kinnim 1:1); u 0 … 1 */
export function olaspur(m, u) {
  const h = A.z + A.sowew + 1.7,
    x = ECKEN.suedost.x - A.einzug + 0.02,
    fleck = ECKEN.suedost.y - 2.5, // zwischen Kohen und Horn
    k = Math.max(0, Math.min(1, u));
  if (!k) return;
  for (const [dy, b, l] of [[-0.34, 0.03, 0.45], [-0.2, 0.09, 0.8], [-0.04, 0.12, 1.1], [0.1, 0.05, 0.6], [0.2, 0.07, 0.95], [0.33, 0.03, 0.5]]) // prettier-ignore
    m.quad([x, h - l * k, fleck + dy - b / 2], [x, h - l * k, fleck + dy + b / 2], [x, h, fleck + dy + b], [x, h, fleck + dy - b], '#7c1415', 0, [1, 0, 0]); // prettier-ignore
}
/** Vogel: Chatat unten im Südwesten, Ola oben im Südosten (Sewachim 6:2–5) */
function vogel(w, t) {
  const { m, steh } = w,
    u = ECKEN.suedwest,
    o = ECKEN.suedost,
    os = VOGELORT;
  if (t < 8) taube(w, STAND.suedwest[0] + 0.6, STAND.suedwest[1] - 0.7, HOEHE.kohanim, blickZu(STAND.suedwest, u));
  if (t > 2) wurfspur(m, 'suedwest', (t - 2) / 3, 0.2, 8, 0.34);
  if (t > 2 && t < 8) {
    schild(m, 0, 'Chatat: unter dem Faden', u.x - 1, u.y + 1, A.z + A.faden + 1.6);
  }
  if (t > 8) taube(w, os.x, os.y, A.z + A.sowew, os.d);
  if (t > 10) {
    olaspur(m, (t - 10) / 3);
    schild(m, 1, 'Ola: oben, über dem Faden', o.x + 1, o.y - 2.5, A.z + A.hoerner + 1.4);
  }
}
/** Die inneren Chatot: der Rest kommt auf den westlichen Jesod (Sewachim 5:1–2; Joma 5:6). */
function innen(w, t) {
  const { m, steh } = w,
    x = A.x0 - 2.6,
    y = M;
  steh(ID, x, y, { clip: 'Pour', seit: Math.min(5, t % 12), prop: 'misrak', dreh: Math.PI / 2 });
  if (t > 1.8 && t < 3.6) guss(m, [x + 1.1, y, HOEHE.kohanim + 1.7], [A.x0 + 0.4, y, A.z + A.jesod]);
  if (t > 2.4) {
    const k = Math.min(1, (t - 2.4) / 2),
      z = A.z + A.jesod + 0.012;
    m.quad([A.x0 + 0.1, z, y - 0.5 * k], [A.x0 + 0.75, z, y - 0.35 * k], [A.x0 + 0.75, z, y + 0.4 * k], [A.x0 + 0.1, z, y + 0.55 * k], '#7c1415', 0, [0, 1, 0]); // prettier-ignore
    schild(m, 0, 'der Rest: westlicher Jesod', A.x0, y, A.z + 5);
  }
}
/** Tenufa im Osten der Asara (Menachot 5:6) */
function tenufa(w, t) {
  w.steh(ID, 169.6, 72, { clip: 'Tenufa', seit: t % 8, prop: 'glied_brust', dreh: -Math.PI / 2 });
  w.steh(ID + 1, 169.6, 76.5, { clip: 'Tenufa', seit: (t + 4) % 8, prop: 'glied_brust', dreh: -Math.PI / 2 });
}
/** Hagascha: Die Mincha wird an die südwestliche Ecke gebracht (Menachot 5:5–6; Sewachim 6:2). */
function mincha(w) {
  const p = STAND.suedwest;
  w.steh(ID, p[0] + 0.7, p[1] - 0.8, { clip: 'CarryIdle', prop: 'solet', dreh: blickZu(p, ECKEN.suedwest) });
}
/** Der Wein, oben im Südwesten: mit erhobener Hand über den Rand auf den Jesod (Sewachim 6:2; Rambam, Maase 2:1) */
function wein(w, t) {
  const [px, py] = WEINORT.stand;
  w.steh(ID, px, py, { clip: 'Pour', seit: Math.min(5, t), prop: 'wein', dreh: blickZu([px, py], WEINORT) });
  if (t > 1.8 && t < 3.9) weinguss(w.m);
}
/** Der Strahl vom Krug auf den Jesod; dort nehmen ihn die Schitin auf. */
export function weinguss(m) {
  const [px, py] = WEINORT.stand,
    d = blickZu([px, py], WEINORT);
  guss(m, [px + Math.sin(d) * 1.15, py + Math.cos(d) * 1.15, A.z + A.maaracha + 1.7], [WEINORT.x, WEINORT.y, A.z + A.jesod], WEINROT, 0.045); // prettier-ignore
}

/**
 * Der Kanal bei offenem Boden (bau.js, »amma«): Der Rest kommt auf den Jesod und durch die Löcher hinab, dann folgt der
 * Blick dem Wasser bis zum Ausfluss am Kidron.
 */
function amma(w, t) {
  const { m } = w;
  if (t < 9) restguss(w, t + 0.4);
  if (t > 3 && t < 12)
    for (const d of [0, 0.37])
      guss(m, [131.95, RESTORT.y + d - 0.2, A.z - AMMA.tief + 1], [131.7, RESTORT.y + d - 0.2, A.z - AMMA.tief + 0.55], '#7c1415', 0.07); // prettier-ignore
  // Treibende Lichter auf dem Wasser zeigen, wohin es fließt.
  const z = A.z - AMMA.tief + 0.56,
    lang = 172 - AMMA.x;
  for (let i = 0; i < 26; i++) {
    const s = (i * 7.1 + t * 3.2) % (AMMA.y + lang),
      [x, y] = s < AMMA.y ? [AMMA.x + 0.3 + 0.4 * ((i * 0.37) % 1), s] : [AMMA.x + 0.5 + s - AMMA.y, AMMA.y + 0.3 + 0.4 * ((i * 0.37) % 1)]; // prettier-ignore
    m.ellipsoid(
      x,
      y,
      z,
      y > RESTORT.y ? 0.16 : 0.12,
      0.12,
      0.012,
      y > RESTORT.y - 1 ? '#c98f86' : '#d5ecef',
      8,
      3,
      WASSER,
    );
  }
  schild(m, 0, 'zwei Löcher am Jesod', RESTORT.x, RESTORT.y, A.z + 2.6);
  schild(m, 1, 'Marmorplatte mit Ring', 129.1, 94.1, A.z + 1.4);
  schild(m, 2, 'Kanal (Amma)', AMMA.x + 0.5, 112, A.z + 1.2);
  schild(m, 3, 'Ausfluss zum Bach Kidron', BERG.x1 + 8, KIDRON.y, 2);
}

/** Schaut von außen über Eck auf eine Ecke, damit beide Wände zugleich zu sehen sind */
const ueberEck = (ab, e, hoch, abstand, pitch, seite = 0, bogen = 0) => ({
  ab,
  ziel: [ECKEN[e].x, A.z + hoch, ECKEN[e].y],
  abstand,
  yaw: Math.atan2(ECKEN[e].sy, ECKEN[e].sx) + seite,
  pitch,
  bogen,
});
const ANFLUG = 1.8; // Sekunden, bis die Kamera da ist
/** id des Ortes: [Dauer des Umlaufs in Sekunden, zeichnen, Blicke der Reihe nach] */
const LEHREN = {
  'gaben-zwei': [
    24,
    zwei,
    [ueberEck(0, 'nordost', 4, 19, 0.3, 0, 1.3), ueberEck(6.2, 'suedwest', 3.5, 19, 0.35, 0, 1.3)],
  ],
  'gaben-vier': [
    36,
    vier,
    [...HORNFOLGE.map((e, i) => ueberEck(Math.max(0, i * 7 - 0.8), e, 9, 8.5, 0.28, -0.7)), ueberEck(27.4, 'suedwest', 3, 17, 0.4)], // prettier-ignore
  ],
  'gaben-eine': [14, eine, [ueberEck(0, 'nordwest', 3.5, 19, 0.35)]],
  'gaben-vogel': [
    20,
    vogel,
    [ueberEck(0, 'suedwest', 3.5, 17, 0.35, 0, 0.9), ueberEck(7.2, 'suedost', 8, 13, 0.3, -0.35, 0.9)],
  ],
  'gaben-innen': [12, innen],
  tenufa: [8, tenufa],
  mincha: [8, mincha],
  nesachim: [9, wein],
  amma: [
    27,
    amma,
    [
      { ab: 0, ziel: [132.4, A.z - 0.6, 92.6], abstand: 15, yaw: 2.2, pitch: 1.12 },
      { ab: 8, ziel: [138, A.z - 1, 116], abstand: 52, yaw: 1.57, pitch: 1.2 },
      { ab: 16, ziel: [BERG.x1 + 26, -14, KIDRON.y], abstand: 78, yaw: 0.55, pitch: 0.3 },
    ],
  ],
};
let gezeigt = null,
  ab = 0;
const uhr = (l, zeit) => ((zeit - ab) % (l[0] + ANFLUG)) - ANFLUG;
/** Zeichnet die gewählte Tafel; w = { m, steh }, zeit in Sekunden. Beginnt bei jeder Wahl von vorn. */
export function zeigeLehre(w, id, zeit) {
  const l = LEHREN[id];
  if (gezeigt !== id) [gezeigt, ab] = [id, zeit];
  if (l) l[1](w, Math.max(0, uhr(l, zeit)));
}
/** Wohin man gerade schauen soll, wenn die Tafel an mehreren Stellen spielt; sonst null */
export function lehrblick(id, zeit) {
  const l = LEHREN[id];
  if (!l?.[2] || gezeigt !== id) return null;
  const t = Math.max(0, uhr(l, zeit));
  return l[2].findLast((b) => b.ab <= t);
}
