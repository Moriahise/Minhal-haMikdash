// Schabbat, Feste und besondere Tage in wirklicher Zeit; Werkzeuge und Wege aus szene.js. Auch hier gilt: Ort,
// Reihenfolge und Zahl stehen in der Mischna (Stelle am Abschnitt), Dauer, Wege und Kammern sind ANNAHME.
import { laib } from './blutdienst.js';
import { HOEHE } from './masse.js';
import { behalte } from './ringdienst.js';
import { HOLZ } from './stoffe.js';
import { planen, stelle } from './handlung.js';
import {
  AUS_DEM_HAUS,
  CHULDA_O,
  GERAETE,
  HEIM,
  HEREIN,
  HERUM,
  HINAB,
  HINAUF,
  INS_HAUS,
  INS_OSTTOR,
  KAMMER,
  KORBANTOR,
  M,
  MAJIM,
  AUS_MOKED,
  MOKED,
  NORD,
  OST,
  SUED,
  T,
  VOR_GERAETE,
  VOR_KAMMER,
  VOR_MOKED,
  WEST,
  ZUR_KAMMER,
  floor,
  m,
  male,
  max,
  min,
  reihe,
  spur,
  strom,
  zeige,
  zeigeTier,
} from './szene.js';

/** Zwei Kohanim mit silbernen Trompeten auf dem Marmortisch; bei jedem Ruf Tekia, Terua, Tekia. */
export function blaeser(id, rufe, bis) {
  for (const i of [0, 1])
    zeige(id + i, rufe[0] - 24 + i, bis + 60, KAMMER, [
      { w: [VOR_KAMMER, [134.6 - i, 123], [134.6, 109]], v: 3.2, prop: 'chazozra' },
      { w: [[138.6 - i * 2.2, 109]], v: 2, hub: 2 },
      ...rufe.flatMap((r) => [
        { b: r, d: OST, hub: 2 },
        { h: 9, min: 9, d: OST, clip: 'Trumpet', klang: 'tekiot', hub: 2 },
      ]),
      { b: bis, d: OST, hub: 2 },
      { w: [[134.6, 109]], v: 2.4 },
      { w: [[134.6, 123], ...HEIM] },
    ]);
}
/**
 * Ein Tier wird gebracht und steht bis da im Kreis der Umstehenden; danach sieht man nur die Kohanim. ort: Stellplatz,
 * weg: vom Tor dorthin. Der Führer und zwei weitere bleiben am Tier und gehen bis heim zurück.
 */
function opfer(id, art, ab, da, heim, weg, [x, y], blick = SUED) {
  if (T < ab || T > heim + 90) return;
  zeigeTier(art, id - 3000, ab, da, MOKED, [
    { w: [...weg, [x, y]], v: 2.3 },
    { b: da, d: blick },
  ]);
  [
    [-2.1, -1.2],
    [2.1, -1.4],
    [-0.4, -2.6],
  ].forEach(([dx, dy], i) =>
    zeige(id + i, ab - 1.6 + i * 1.6, heim + 90, MOKED, [
      { w: [...weg.map(([a, b]) => [a - 1.5 + i * 1.5, b - 1]), [x + dx, y + dy]], v: 2.35 },
      { b: heim + i * 1.5, d: Math.atan2(-dx, -dy) },
      { w: [...[...weg].reverse().map(([a, b]) => [a + 1, b - 1]), MOKED], prop: 'gefaess' },
    ]),
  );
}
const ZUG_N = [VOR_MOKED, [57, 8], [112, 8], [126.5, 16]];

// ---------- Schabbat ----------
const PLATZ = [76, 77.6, 74.4, 79.2], // am Tisch: zwei für die Brotreihen, zwei für die Schalen
  tischzeit = ({ a, D }) => a + min(75, D * 0.2);
/** Zwei tragen die beiden Schalen mit Lewona hinaus und räuchern sie auf dem äußeren Mizbeach, mit Salz (Rambam, Temidin 4:10–11). */
const schalenplan = (d, i) =>
  behalte(['schale', d.a, d.D, i].join(), () => {
    const x = PLATZ[i];
    return planen(
      KAMMER,
      [
        { w: [VOR_KAMMER, [133, 121], ...INS_HAUS, [82, 64.6], [x, 62.6]] },
        { b: tischzeit(d), d: NORD },
        { h: 8, min: 6, d: NORD, clip: 'Work', n: 'zieht' },
        { h: 1.5, d: NORD, prop: 'kaf' },
        { w: [[82, 64.6], ...AUS_DEM_HAUS, [133, 121], [146, 126.4], ...HINAUF, [152.4, 82], [152.2, 74.1 + (i - 2) * 1.8]], v: 2.6 }, // prettier-ignore
        { h: 4, min: 3, d: OST, clip: 'Work', n: 'salzt' },
        { h: 1.7, min: 1.5, d: OST, clip: 'Throw', einmal: 2.6, n: 'raeuchert' }, // »sie räucherten die Schalen«
        { h: 2, d: OST, prop: undefined },
        { w: [[151.6, 83], [147, 90.4], ...HINAB, ...HEIM] },
      ],
      d.a + i * 1.2,
    );
  });
/** Wann beide Schalen brennen; danach erst kommt der Wein des Mussaf (Rambam, Temidin 6:11). */
export const schalenBrennen = (d) => Math.max(...[2, 3].map((i) => schalenplan(d, i).zeit.raeuchert)) + 2;
/** Die Hinaustragenden stehen im Süden, Gesicht nach Norden … */
const traegt = (d, i) =>
  behalte(['traegt', d.a, d.D, i].join(), () =>
    planen(
      KAMMER,
      [
        { w: [VOR_KAMMER, [133, 121], ...INS_HAUS, [82, 64.6], [PLATZ[i], 62.6]] },
        { b: tischzeit(d), d: NORD },
        { h: 8, min: 6, d: NORD, clip: 'Work', n: 'zieht' },
        { h: 1.5, d: NORD, prop: 'brot' },
        {
          w: [
            [82, 64.6],
            [84, M],
            [97, M + 1],
            [98.7 + i * 1.6, 75],
          ],
          v: 2.6,
        },
        { h: 5, min: 3, d: SUED, clip: 'Work', prop: undefined, n: 'goldtisch' }, // auf den goldenen Tisch im Ulam
        { w: [[99, M], [111, M], [131.6, M], [131.6, 100], ...ZUR_KAMMER] },
      ],
      d.a + i * 1.2,
    ),
  );
/** … die Hereinbringenden im Norden, Gesicht nach Süden. Die neuen Brote lagen auf dem Marmortisch im Ulam. */
const bringt = (d, i) =>
  behalte(['bringt', d.a, d.D, i].join(), () => {
    const brot = i < 2;
    return planen(
      KAMMER,
      [
        {
          w: [VOR_KAMMER, [133, 121], ...INS_HAUS.slice(0, 3), ...(brot ? [[98.7 + i * 1.6, 61]] : [])],
          prop: brot ? undefined : 'kaf',
        },
        ...(brot ? [{ h: 4, min: 2, d: NORD, clip: 'Work', n: 'nimmt' }] : []),
        {
          w: [
            [96, M],
            [83.4, M],
            [82.4, 58.4],
            [PLATZ[i], 58.3],
          ],
          ...(brot ? { prop: 'brot' } : {}),
        },
        { b: tischzeit(d) + 3, d: SUED, n: 'steht' },
        { h: 8, min: 6, d: SUED, clip: 'Work', prop: undefined, n: 'legt' }, // »diese ziehen, und jene legen auf«
        { h: 4, d: SUED },
        { w: [[82.4, 58.4], ...AUS_DEM_HAUS, ...ZUR_KAMMER] },
      ],
      d.a + 9 + i * 1.2,
    );
  });
/** Acht Kohanim wechseln die Brote: vier gehen voraus und ziehen, vier folgen und legen auf (Menachot 11:7). */
export function lechemHaPanim({ a, D }) {
  // Das neue Brot wartet seit dem Morgen auf dem Marmortisch; das alte bleibt auf dem goldenen, bis man es teilt.
  const auf = (y, i) => {
    for (let k = 0; k < 6; k++) laib(m, 98.7 + i * 1.6, y, HOEHE.heichal + 2 + k * 0.13, 0.95);
  };
  if (T > a - 5 * 3600 && T < a + 3600)
    for (const i of [0, 1]) {
      if (T < bringt({ a, D }, i).zeit.nimmt + 1) auf(M - 8.7, i);
      if (T > traegt({ a, D }, i).zeit.goldtisch + 1 && T < a + D - 20) auf(M + 8.8, i);
    }
  if (T < a - 5 || T > a + 700) return;
  for (const i of [0, 1, 2, 3]) {
    male(3800 + i, stelle((i < 2 ? traegt : schalenplan)({ a, D }, i), T));
    male(3804 + i, stelle(bringt({ a, D }, i), T));
  }
}
/** Die Eintretenden teilen im Norden, die Hinausgehenden im Süden (Sukka 5:8); danach verlässt die alte Mischmar den Hof. */
export function mischmarWechsel({ a, D }) {
  const teilen = a + min(75, D * 0.25);
  if (T < a || T > a + 700) return;
  /** Sechs Brote auf einem kleinen Tisch bei jeder Gruppe; jeder bekommt ein Stück. ANNAHME: Tisch und Stückgröße */
  const gruppe = (id, start, weg, [tx, ty], platz, d, raus) => {
    const liegt = 6 - max(0, floor((T - teilen) / 4.5));
    if (T < teilen + 60) {
      m.box(tx - 0.9, ty - 0.7, HOEHE.kohanim + 1.5, 1.8, 1.4, 0.1, '#8a6a45', HOLZ);
      for (const [x, y] of [[-0.8, -0.6], [0.7, -0.6], [-0.8, 0.5], [0.7, 0.5]]) m.box(tx + x, ty + y, HOEHE.kohanim, 0.1, 0.1, 1.5, '#8a6a45', HOLZ); // prettier-ignore
      for (let i = 0; i < liegt; i++)
        laib(m, tx, ty + (i % 2 ? 0.32 : -0.32), HOEHE.kohanim + 1.6 + floor(i / 2) * 0.14);
    }
    reihe(18, (i) => {
      const p = platz(i);
      zeige(id + i, a + 2 + i * 0.9, Infinity, start, [
        { w: [...weg, p] },
        { b: teilen + i * 1.3, d },
        { h: 3, min: 2, d: i % 6 === 5 ? OST : d, clip: 'Work', n: 'nimmt' },
        { h: 24, min: 12, d, prop: 'brotstueck' },
        { h: (17 - i) * 0.5, d },
        { w: raus, v: 2.7 },
      ]);
    });
  };
  gruppe(
    3820,
    KORBANTOR,
    [
      [80, 7],
      [110, 9],
    ],
    [127, 15.4],
    (i) => [113.4 + (i % 6) * 2.3, 12 + floor(i / 6) * 3.4],
    SUED,
    [[126.4, 26.6], [166, 27.4], [170.4, 31], [170.4, 124], VOR_KAMMER, KAMMER],
  );
  gruppe(
    3840,
    KAMMER,
    [VOR_KAMMER, [128, 128]],
    [120.8, 121.8],
    (i) => [105 + (i % 6) * 2.6, 121.5 + floor(i / 6) * 2.8],
    NORD,
    [[122, 131], MAJIM],
  );
}

// ---------- Werkarbeiten und Sammlungen am frühen Nachmittag ----------
/** Nach dem Regel: alle Geräte, die im Mikdash waren, werden untergetaucht (Chagiga 3:8). Ort Beit HaMoked: Annahme. */
export function kelimTewila(ab, bis) {
  strom(ab, bis - 60, 22, 260, (j, t0) =>
    zeige(3950 + (j % 14), t0, t0 + 260, GERAETE, [
      { w: [VOR_GERAETE, [36, 129], [6, 127], [6, 8], VOR_MOKED, MOKED], prop: 'gefaess', v: 3 },
      { h: 30, min: 20, fern: true },
      { w: [...AUS_MOKED, [35, 5], [8, 10], [8, 125], [38, 127.4], [98, 127.4], GERAETE], v: 3 },
    ]),
  );
}
/** Steine von Altar und Rampe werden zweimal im Jahr geweißt, nicht mit eiserner Kelle (Middot 3:4). */
export function kalkpflege(ab, bis) {
  const seiten = [
    [[131.4, 66], [131.4, 74], [131.4, 88], OST],
    [[166.6, 66], [166.6, 76], [166.6, 88], WEST],
    [[139, 58.8], [147, 58.8], [159, 58.8], SUED],
    [[158.6, 119], [158.6, 116], [158.6, 114.4], WEST],
  ];
  reihe(8, (i) => {
    const [p, q, r, d] = seiten[floor(i / 2)],
      seite = floor(i / 2),
      v = i % 2 ? 2.6 : 0,
      stein = (x) => (seite === 2 ? [x[0] + v, x[1]] : [x[0], x[1] - (seite === 3 ? v * 0.9 : v)]),
      hin = [
        [VOR_KAMMER, [131.4, 122], [131.4, 100]],
        [VOR_KAMMER, [168, 122], [168, 95]],
        [VOR_KAMMER, [131.4, 122], [131.4, 100], [131.4, 57.4]],
        [VOR_KAMMER, [160, 127]],
      ][seite],
      streicht = { r: 1, h: 20, min: 8, d, clip: 'Work' },
      schaut = { h: 5, d: d + 0.4 };
    zeige(
      3950 + i,
      ab + i * 1.4,
      bis,
      KAMMER,
      [
        { w: [...hin, stein(p)], prop: i % 2 ? 'sudar' : 'gefaess' },
        { ...streicht, prop: undefined },
        schaut,
        { w: [stein(q)], v: 1.4 },
        streicht,
        schaut,
        { w: [stein(r)], v: 1.4 },
        streicht,
        schaut,
        { w: [...[...hin].reverse(), KAMMER], prop: 'gefaess' },
      ],
      { role: 'priest' },
    );
  });
}
/** Festtag der Holzspender: Familien bringen Holz (Taanit 4:5) in den Hof mit der Lischkat HaEzim (Middot 2:5). */
export function holzspende(ab, bis) {
  strom(ab, bis + 250, 11, 640, (j, t0) => {
    const i = j % 60;
    if (j % 9 === 8) return;
    zeige(
      4400 + i,
      t0,
      t0 + 640,
      CHULDA_O,
      [
        {
          w: [
            ...spur(HEREIN, i),
            ...INS_OSTTOR.slice(0, 3).map(([x, y]) => [x, y - 1 + (i % 3)]),
            [300, 56],
            [294 + (i % 5) * 2, 44 + (i % 3)],
          ],
          prop: i % 3 ? 'holz' : undefined,
          v: 2.7,
        },
        { h: 6, min: 4, d: NORD, clip: 'Work', prop: undefined },
        { h: 25, d: WEST, clip: 'Pray' },
        { w: [[306, 58], ...INS_OSTTOR.slice(0, 3).reverse(), ...spur(HERUM, i)], v: 2.9 },
      ],
      { role: 'visitor', frau: i % 4 === 1 },
    );
  });
}
/** Einer nach dem anderen legt seinen halben Schekel in ein Schofar (Schekalim 1:3; 6:5: »neue Schekalim«). */
export function schekalim(ab, bis) {
  strom(ab, bis + 250, 13, 640, (j, t0) => {
    const i = j % 52,
      nord = j % 2;
    zeige(
      4400 + i,
      t0,
      t0 + 640,
      CHULDA_O,
      [
        {
          w: [
            ...spur(HEREIN, i),
            ...INS_OSTTOR.slice(0, 3).map(([x, y]) => [x, y - 1 + (i % 3)]),
            [226, nord ? 52 : 83],
            [196.6, nord ? 43 : 90.6],
          ],
          v: 2.7,
        },
        { h: 3, min: 2, d: WEST, clip: 'Work' },
        { h: 1, d: WEST },
        { w: [[226, nord ? 57 : 78], ...INS_OSTTOR.slice(0, 3).reverse(), ...spur(HERUM, i)], v: 2.9 },
      ],
      { role: 'visitor', frau: false },
    ); // Männer: »aber nicht Frauen, Knechte und Kinder« werden gepfändet
  });
}
/** Die Hebe der Kammer in drei Körben (Schekalim 3:1–3): »Soll ich abheben?« – »Hebe ab!«, dreimal. Ort: Annahme. */
export function terumatHaLischka(ab, bis) {
  const tuer = [100, 129.6];
  zeige(3970, ab, bis, KAMMER, [
    { w: [VOR_KAMMER, tuer] },
    ...[0, 1, 2].flatMap((k) => [
      { h: 8, min: 4, d: k ? NORD : OST, prop: 'korb', n: 'fragt' + k },
      { w: [GERAETE] },
      { h: 45, min: 14, fern: true },
      { w: [tuer], prop: 'korb' },
      { h: 6, min: 3, d: NORD },
      { w: [[106 + k * 2, 125]] },
      { h: 4, min: 2, d: NORD, clip: 'Work', prop: undefined, n: 'stellt' + k },
      { w: [tuer] },
    ]),
    { w: [[124, 129], VOR_KAMMER, KAMMER] },
  ]);
  reihe(5, (i) =>
    zeige(3971 + i, ab + 1 + i, bis, KAMMER, [
      { w: [VOR_KAMMER, [96 + i * 2.6, 121 + (i % 2)]] },
      { b: ab + min(320, (bis - ab) * 0.8), d: SUED },
      { w: [[124, 128], VOR_KAMMER, KAMMER], prop: i < 3 ? 'korb' : undefined },
    ]),
  );
}
