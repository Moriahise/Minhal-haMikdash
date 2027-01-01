// Lehrtafeln am Mizbeach: Wählt man unter den Orten eine Opferart, so werden ihre Gaben an ihrer Stelle gezeigt, eine nach
// der anderen; ebenso Tenufa, Mincha und Weinopfer. Text und Quelle stehen in orte.js, hier nur Orte und Zeichnen.
//
// Belegt sind Ort, Zahl und Reihenfolge (Sewachim 5–6; Menachot 5; Joma 5). ANNAHME sind Größe und Umriss der Spuren.
import { ALTAR, AMMA, ASARA, BERG, KIDRON } from './masse.js';
import { hoehe } from './handlung.js';
import { restImWesten } from './innenblut.js';
import { WERK, WERKDAUER, werkplan, werkstatt } from './ketoretwerk.js';
import { WASSER } from './stoffe.js';
import { VOGELZEIT, vogelfolge, vogelkohen } from './vogeldienst.js';
import {
  ECKEN,
  HOERNER,
  HORNFOLGE,
  RESTORT,
  restguss,
  STAND,
  WEINMUND,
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
function ausguss({ m, steh }, s) {
  if (s <= 0) return;
  const p = RESTORT.stand;
  steh(ID, ...p, { clip: 'Pour', seit: Math.min(5, s), prop: s < 2.4 ? ['misrak', 'blut'] : 'misrak', dreh: blickZu(p, RESTORT) }); // prettier-ignore
  if (s > 1.8 && s < 3.6) restguss(m);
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
  ausguss(w, t - 14);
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
  ausguss(w, t - 28);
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
/** Vogel: Chatat unten im Südwesten, Ola oben im Südosten (Sewachim 6:2–5) */
function vogel(w, t) {
  const { m, steh } = w,
    u = ECKEN.suedwest,
    o = ECKEN.suedost,
    wer = { steh, id: ID, art: 'jona', zeit: t };
  let ab = 0,
    jetzt = null;
  const beginn = {};
  for (const n of ['hasaa', 'mizui', 'melika2', 'dam', 'rosch', 'mura', 'schissua']) {
    beginn[n] = ab;
    if (t >= ab && t < ab + VOGELZEIT[n]) jetzt = n;
    ab += VOGELZEIT[n];
  }
  if (jetzt) vogelkohen(m, wer, jetzt, t - beginn[jetzt]);
  vogelfolge(m, (n) => t - (beginn[n] ?? Infinity), 'jona', t);
  if (t > 1.6 && t < beginn.melika2) schild(m, 0, 'Chatat: unter dem Faden', u.x - 1, u.y + 1, A.z + A.faden + 1.6);
  if (t > beginn.dam + 1.4) schild(m, 1, 'Ola: oben, über dem Faden', o.x + 1, o.y - 2.5, A.z + A.hoerner + 1.4);
}
/** Die inneren Chatot: der Rest kommt auf den westlichen Jesod (Sewachim 5:1–2; Joma 5:6). */
function innen(w, t) {
  const { m, steh } = w,
    x = A.x0 - 2.6,
    y = M;
  steh(ID, x, y, { clip: 'Pour', seit: Math.min(5, t % 12), prop: 'misrak', dreh: Math.PI / 2 });
  restImWesten(m, [x, y], t);
  if (t > 2.4) schild(m, 0, 'der Rest: westlicher Jesod', A.x0, y, A.z + 5);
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
/** Der Strahl vom Krug in das Loch auf dem Jesod; dort nehmen ihn die Schitin auf. Ringsum bleibt der Stein feucht. */
export function weinguss(m, unten = A.z + A.jesod) {
  guss(m, WEINMUND, [WEINORT.x, WEINORT.y, unten], WEINROT, 0.036, 14);
  m.ellipsoid(WEINORT.x, WEINORT.y, unten + 0.004, 0.15, 0.15, 0.012, WEINROT, 12, 3, WASSER);
}

/**
 * Der Kanal bei offenem Boden (bau.js, »amma«): Der Rest kommt auf den Jesod und durch die Löcher hinab, dann folgt der
 * Blick dem Wasser bis zum Ausfluss am Kidron.
 */
function amma(w, t) {
  const { m } = w;
  if (t < 9) ausguss(w, t + 0.4);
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

/** Das Haus Awtinas bei der Arbeit, alle zehn Schritte (ketoretwerk.js) */
const VOR = 14; // Sekunden: So weit sind sie schon herangekommen, wenn die Tafel beginnt.
function ketoret({ m, steh }, t) {
  werkstatt(m, t + VOR, 0, (id, p, o) => {
    if (!p) return;
    const prop = p.prop ?? undefined;
    steh(id, p.x, p.y, {
      ...o,
      clip: p.geht ? (prop ? 'Carry' : 'Walk') : p.s.clip || (prop ? 'CarryIdle' : 'Idle'),
      ...(p.s.einmal && !p.geht ? { seit: ((p.vor / p.dauer) % 1) * p.s.einmal } : {}),
      prop,
      bewegt: p.geht,
      dreh: p.d,
      z: hoehe(p.x, p.y),
    });
  });
}
const WZ = werkplan(0).z,
  werkblick = (n, [x, y], hoch, abstand, yaw, pitch, um = 0) => ({ ab: Math.max(0, WZ[n] - VOR + um), ziel: [x, A.z + hoch, y], abstand, yaw, pitch }); // prettier-ignore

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
    47,
    vogel,
    [ueberEck(0, 'suedwest', 3, 12, 0.35, 0.75, 0.9), ueberEck(10.6, 'suedost', 8, 10, 0.3, -0.35, 0.9), ueberEck(29.2, 'suedost', 7, 26, 0.5, -0.3, 0.9), ueberEck(35.2, 'suedost', 9, 12, 0.45, 0.2, 0.9)], // prettier-ignore
  ],
  'gaben-innen': [12, innen],
  'ketoret-werk': [
    WERKDAUER - VOR - 14,
    ketoret,
    [
      werkblick('heiligtum', WERK.mitte, 1.5, 24, 0.9, 0.55, -99),
      werkblick('wiegen', WERK.tisch, 2.4, 8.5, 1.25, 0.42, -1),
      werkblick('abreiben', [72.6, 118.8], 1.3, 8, -0.7, 0.62, -3),
      werkblick('stossen', [65.4, 119.8], 1.9, 9, -0.75, 0.5, -3),
      werkblick('mischen', [59.6, 123.6], 1.5, 8, -0.9, 0.62, -3),
      werkblick('ausbreiten', WERK.tuch, 1.1, 9, -0.9, 0.55, -3),
      werkblick('feinst', [65.4, 119.8], 1.9, 9, -0.75, 0.5, -3),
    ],
  ],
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
