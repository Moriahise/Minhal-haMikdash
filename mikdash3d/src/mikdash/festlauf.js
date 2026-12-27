// Schabbat, Feste und besondere Tage in wirklicher Zeit; Werkzeuge und Wege aus szene.js. Auch hier gilt: Ort,
// Reihenfolge und Zahl stehen in der Mischna (Stelle am Abschnitt), Dauer, Wege und Kammern sind ANNAHME.
import { SCHALEN, WEINROT, blickZu, guss, laib } from './blutdienst.js';
import { ALTAR, HOEHE } from './masse.js';
import {
  INNENHORN,
  STAENDER,
  altarflaeche,
  innenhornspur,
  parochetflug,
  parochetspur,
  restImWesten,
  vorInnenhorn,
  zeichneStaender,
} from './innenblut.js';
import { behalte } from './ringdienst.js';
import { BODEN, zeichneTuch } from './mikwen.js';
import { HOLZ } from './stoffe.js';
import { WACHT } from './wacht.js';
import { aufWeg, hoehe, laenge, planen, stelle } from './handlung.js';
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
  NIZOZ,
  NORD,
  OST,
  SCHUSCHAN,
  SUED,
  T,
  VOR_GERAETE,
  VOR_KAMMER,
  VOR_MOKED,
  WEST,
  ZUR_KAMMER,
  f,
  floor,
  m,
  male,
  max,
  min,
  reihe,
  spur,
  strom,
  verneige,
  zeige,
  zeigeTier,
} from './szene.js';

/** Zwei Kohanim mit silbernen Trompeten auf dem Marmortisch; bei jedem Ruf Tekia, Terua, Tekia. */
function blaeser(id, rufe, bis) {
  for (const i of [0, 1])
    zeige(id + i, rufe[0] - 24 + i, bis + 60, KAMMER, [
      { w: [VOR_KAMMER, [134.6 - i, 123], [134.6, 109]], v: 3.2, prop: 'chazozra' },
      { w: [[138.6 - i * 2.2, 109]], v: 2, hub: 2 },
      ...rufe.flatMap((r) => [
        { b: r, d: OST, hub: 2 },
        { h: 9, min: 9, d: OST, clip: 'Trumpet', hub: 2 },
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

// ---------- Sukkot ----------
/** Der goldene Krug aus dem Schiloach kommt durch das Wassertor; Gießen am südwestlichen Horn (Sukka 4:9). */
export function nisuchHaMajim({ a, D }) {
  if (T < a - 30 || T > a + 260) return;
  const ruf = a + min(12, D * 0.2);
  for (const i of [0, 1, 2])
    zeige(3862 + i, ruf - 30 + i, Infinity, GERAETE, [
      { w: [VOR_GERAETE, [111 + i * 2, 127.4]], prop: 'chazozra' },
      { b: ruf, d: OST },
      { h: 9, min: 9, d: OST, clip: 'Trumpet' }, // Tekia, Terua, Tekia
      { h: 5, d: OST },
      { w: [VOR_GERAETE, GERAETE] },
    ]);
  const wasser = zeige(3860, ruf - 4, Infinity, MAJIM, [
    { w: [[122, 131.6]], prop: 'wein', v: 2.4 }, // goldener Krug von drei Log
    { b: ruf + 9, d: NORD, n: 'wassertor' },
    {
      w: [[131, 128], [145, 126], [145, 92], [141, 90.3], [139, 88.4], SCHALEN.wasser.stand],
      v: 2.8,
    }, // hinauf und nach links
    { b: ruf + 9 + 31, d: SUED },
    { h: 12, min: 8, d: SUED, clip: 'Pour', einmal: 5, n: 'wasser' }, // »Hebe deine Hand!«
    { h: 4, min: 1, d: SUED, prop: undefined },
    { w: [[139, 88.4], [141, 90.3], [145, 92], [145, 126], ...HEIM] },
  ]);
  // Der Wein in die östliche Schale, zugleich mit dem Wasser
  const wein = zeige(3861, ruf + 2, Infinity, KAMMER, [
    { w: [VOR_KAMMER, [146.4, 126], [146.4, 93], [142, 91], SCHALEN.wein.stand], prop: 'wein', v: 2.8 },
    { b: ruf + 9 + 31, d: SUED },
    { h: 12, min: 8, d: SUED - 0.4, clip: 'Pour', einmal: 5, n: 'wein' },
    { w: [[142, 91], [145, 92], [145, 126], ...HEIM], prop: undefined },
  ]);
  for (const [p, schale, farbe] of [
    [wasser, SCHALEN.wasser, '#a9cfe0'],
    [wein, SCHALEN.wein, WEINROT],
  ]) {
    const u = /^(wasser|wein)$/.test(p?.s.n) ? p.vor / p.dauer : 0,
      [x, y] = schale.stand,
      d = blickZu(schale.stand, schale);
    if (u > 0.36 && u < 0.78)
      guss(m, [x + Math.sin(d) * 1.0, y + Math.cos(d) * 1.0, SCHALEN.z + 1.7], [schale.x, schale.y, SCHALEN.z + 0.35], farbe); // prettier-ignore
  }
}
/** Zweige an den Seiten des Altars, die Spitzen über ihn geneigt; Umgang einmal, am siebten Tag siebenmal (Sukka 4:5). */
export function arawa({ a, D }, runden) {
  const n = 28,
    E = [132.6, 125.4],
    kreis = [E, [131.6, 97], [131.6, 57.2], [168, 57.2], [168, 97], [160, 125.4], E],
    lang = laenge(kreis),
    bogen = (von, bis) => {
      // Weg auf dem Umlauf von Bogenlänge von bis bis, auch über mehrere Runden
      const p = [];
      for (let r = floor(von / lang); r <= floor(bis / lang); r++) {
        let s = r * lang;
        for (let i = 1; i < kreis.length; i++) {
          s += Math.hypot(kreis[i][0] - kreis[i - 1][0], kreis[i][1] - kreis[i - 1][1]);
          if (s > von + 0.01 && s < bis - 0.01) p.push(kreis[i]);
        }
      }
      const e = bis % lang;
      return [...p, aufWeg(kreis, e).slice(0, 2)];
    },
    gelegt = a + min(80, D * 0.25),
    ruf = gelegt + 12,
    los = ruf + 10,
    um = (runden * lang) / 2.6;
  if (T > gelegt - 12)
    for (let i = 0; i < 30; i++) {
      const s = floor(i / 10), // Osten, Norden, Westen; im Süden liegt die Rampe
        u = 62.6 + (i % 10) * 3.05,
        [x, y, dx, dy] = [
          [ALTAR.x1 + 0.5, u, -1, 0],
          [u + 73, ALTAR.y0 - 0.5, 0, 1],
          [ALTAR.x0 - 0.5, u, 1, 0],
        ][s],
        z = HOEHE.kohanim,
        h = 11 * min(1, max(0, (T - gelegt + 12 - (i % 7)) / 5)); // elf Ellen hoch (Sukka 45a)
      if (h < 0.4) continue;
      m.beam([x, z, y], [x + dx * 0.3, z + h * 0.86, y + dy * 0.3], 0.07, '#6d7a45', 5);
      m.beam([x + dx * 0.3, z + h * 0.86, y + dy * 0.3], [x + dx * 1.7, z + h, y + dy * 1.7], 0.13, '#7f9350', 5);
    }
  if (T < a || T > los + um + 200) return;
  blaeser(3866, [ruf], los + 4);
  reihe(n, (i) => {
    const s = 6 + (n - 1 - i) * (lang / n);
    zeige(3870 + i, a + i * 0.9, Infinity, MAJIM, [
      { w: [[122, 131], E, ...bogen(0, s)], prop: 'arawa', v: 3 },
      { b: gelegt - 8, d: aufWeg(kreis, s)[2] },
      { h: 6, min: 6, d: aufWeg(kreis, s)[2] + OST, clip: 'Work', prop: undefined, n: 'stellt' },
      { b: los, d: aufWeg(kreis, s)[2] },
      { w: bogen(s, s + runden * lang), v: 2.6, n: 'umgang' },
      { w: [...bogen(s, lang), VOR_KAMMER, KAMMER], v: 2.6 },
    ]);
  });
}
/** Freude des Wasserschöpfens: die Nacht hindurch in der Esrat Naschim bis zum Hahnenruf (Sukka 5:2–4; 51b). */
export function simchaNacht({ a }, morgen) {
  const ruf = morgen - min(300, f * 0.1), // Hahnenruf vor dem ersten Dienst
    ende = ruf + 78,
    vorher = a - min(400, f * 0.55); // so früh kommen die Ersten, damit der Hof zu Beginn voll ist
  if (T < vorher - 20 || T > ende + 800) return;
  const z = HOEHE.nashim;
  // Vier junge Kohanim mit Ölkrügen an die Leitern der goldenen Leuchter
  reihe(4, (i) =>
    zeige(
      3920 + i,
      a - 60 + i * 2,
      a + 200,
      [184, 91.5],
      [
        {
          w: [
            [180.2, 91.5],
            [180.2, M + 2],
            [189, M + 2],
            [206, M + 2],
            i < 2 ? [240, 60] : [240, 77],
            [i % 2 ? 242 : 246, i < 2 ? 51 : 84],
          ],
          prop: 'gefaess',
          v: 3,
        },
        { h: 26, min: 14, d: i < 2 ? NORD : SUED, clip: 'Work' },
        {
          w: [i < 2 ? [240, 60] : [240, 77], [206, M + 2], [189, M + 2], [180.2, M + 2], [180.2, 91.5], [184, 91.5]],
          prop: undefined,
          v: 3,
        },
      ],
    ),
  );
  // Levi’im auf den fünfzehn Stufen
  reihe(40, (i) => {
    const r = 10.4 + (i % 5) * 1.5,
      w0 = -1.25 + ((i * 0.618) % 1) * 2.5,
      p = [192 + Math.cos(w0) * r, M + Math.sin(w0) * r],
      ins = ['kinor', 'nevel', 'chalil', 'kinor', 'zelazal', null, null, 'chalil'][i % 8],
      weg = [
        [180.2, 43.5],
        [180.2, M - 1.5 + (i % 4)],
        [188, M - 1.5 + (i % 4)],
        [200, M + (p[1] - M) * 0.4],
      ],
      // Lied um Lied, dazwischen eine Pause; dieselben Lieder für alle
      singt = T > a + 20 && T < ruf - 6 && (T - a) % 150 < 126;
    zeige(
      3700 + i,
      a - 50 + i * 1.1,
      Infinity,
      [184, 43.5],
      [
        { w: [...weg, p], v: 3 },
        { b: ruf + 20 + i * 0.6, d: OST, ...(singt ? (ins ? { instrument: ins } : { clip: 'Sing' }) : {}) },
        { w: [...weg.slice().reverse(), [184, 43.5]], v: 3 },
      ],
      { role: ins ? (singt ? 'musician' : 'levi') : 'singer' },
    );
  });
  // Mit dem Hahnenruf: Tekia, Terua, Tekia am oberen Tor, auf der zehnten Stufe, im Hof; blasend bis zum Osttor (5:4)
  for (const s of [-1.6, 1.6])
    zeige(
      s < 0 ? 3930 : 3931,
      ruf - 40,
      Infinity,
      [184, 91.5],
      [
        {
          w: [
            [180.2, 91.5],
            [180.2, M + s],
            [187, M + s],
          ],
          prop: 'chazozra',
          v: 2.8,
        },
        { b: ruf, d: OST },
        { h: 8, min: 8, d: OST, clip: 'Trumpet', n: 'oben' },
        { w: [[206.6, M + s]], v: 2 },
        { h: 8, min: 8, d: OST, clip: 'Trumpet', n: 'stufe' },
        { w: [[216, M + s]], v: 2 },
        { h: 8, min: 8, d: OST, clip: 'Trumpet', n: 'hof' },
        { w: [[270, M + s]], v: 2.8 },
        { h: 4, min: 4, d: OST, clip: 'Trumpet' },
        { w: [[325, M + s]], v: 2.8 },
        { h: 14, min: 14, d: WEST, starr: true, n: 'gewandt' }, // »Unsere Augen sind auf Ihn gerichtet«
        { w: [[333, M + s]], v: 2.4 },
      ],
    );
  // Fromme und Männer der Tat tanzen mit Fackeln in den Händen; nach je drei Minuten ruhen sie eine
  for (const [r, n, richtung, id] of [
    [9, 14, 1, 4000],
    [15, 22, -1, 4020],
  ])
    reihe(n, (i) => {
      const cx = 268,
        v = 1.9,
        takt = 240,
        von = a + 25,
        bogen = (t) => floor((t - von) / takt) * 180 * v + min(180, (t - von) % takt) * v,
        ort = (t) => (i / n) * 2 * Math.PI + (richtung * bogen(t)) / r,
        stelleBei = (q) => [cx + Math.cos(q) * r, M + Math.sin(q) * r],
        p0 = stelleBei(ort(von)),
        p1 = stelleBei(ort(ruf)),
        o = { role: i % 2 ? 'visitor' : 'scholar', frau: false, licht: i % 7 ? 0 : 0.6 },
        fackel = i % 2 ? undefined : 'fackel',
        aussen = (p) => [[cx + 17, p[1] < M ? M - 1 : M + 1]];
      if (T >= von && T < ruf) {
        const tanzt = (T - von) % takt < 180,
          q = ort(T),
          [x, y] = stelleBei(q);
        male(
          id + i,
          {
            x,
            y,
            hub: 0,
            d: tanzt ? (richtung > 0 ? -q : Math.PI - q) : Math.atan2(cx - x, M - y),
            geht: tanzt,
            dauer: 0,
            prop: fackel,
            s: { clip: tanzt || i % 3 ? undefined : 'Sing' },
          },
          o,
        );
        return;
      }
      // Die Fackeln werden am Ort entzündet und vor dem Heimweg gelöscht
      if (T < von)
        zeige(
          id + i,
          vorher - 15 + i * 1.7,
          von,
          CHULDA_O,
          [
            {
              w: [
                ...spur(HEREIN, i),
                ...INS_OSTTOR.slice(0, 3).map(([x, y]) => [x, y + (i % 3) - 1]),
                ...aussen(p0),
                p0,
              ],
              v: 3,
            },
            { b: von, d: Math.atan2(cx - p0[0], M - p0[1]), prop: fackel },
          ],
          o,
        );
      else
        zeige(
          id + i,
          ruf,
          Infinity,
          p1,
          [
            { b: ende - 6 + (i % 9), d: WEST, prop: fackel },
            { w: [...aussen(p1), ...INS_OSTTOR.slice(0, 3).reverse(), ...spur(HERUM, i)], v: 2.9, prop: undefined },
          ],
          o,
        );
    });
  // Männer unten; sie kommen von den Chulda-Toren und gehen nach dem Hahnenruf
  reihe(54, (i) => {
    const s = i % 2,
      p = [232 + ((i * 11) % 80), s ? 85.6 + (i % 4) * 2.2 : 43.2 + (i % 4) * 2.2];
    if (Math.hypot(p[0] - 250, p[1] - (s ? 90 : 45)) < 9) return;
    const schritte = [
      {
        w: [
          ...spur(HEREIN, i),
          ...INS_OSTTOR.slice(0, 3).map(([x, y]) => [x, y + (i % 5) * 0.7 - 1.4]),
          [319, s ? 83.4 : 51.6],
          [p[0], s ? 83.4 : 51.6],
          p,
        ],
        v: 3,
      },
      { b: ende + i * 0.8, d: s ? NORD : SUED, da: true },
      {
        w: [[p[0], s ? 83.4 : 51.6], [319, s ? 83.4 : 51.6], ...INS_OSTTOR.slice(0, 3).reverse(), ...spur(HERUM, i)],
        v: 2.9,
      },
    ];
    const q = T < vorher + i * 1.4 ? null : stelle(planen(CHULDA_O, schritte, vorher + i * 1.4), T);
    if (q?.s.da && i % 3 === 0 && (T - a + i * 7) % 60 < 34) q.s = { ...q.s, clip: 'Sing' };
    male(4100 + i, q, { role: 'visitor', frau: false });
  });
  // Frauen oben auf der Empore (Sukka 51b); die Treppen dorthin liegen in den Eckkammern
  reihe(44, (i) => {
    const s = i % 2,
      x = 234 + floor(i / 2) * 2.4,
      y = s ? 128.4 : 6.6;
    zeige(
      4200 + i,
      a - 40 + i,
      ende + 60 - i,
      [i < 22 ? 232 : 288, y],
      [
        { w: [[x, y]], v: 1.8 },
        { b: ende + 10, d: s ? NORD : SUED },
        { r: 1, d: s ? NORD : SUED },
      ],
      { role: 'visitor', frau: true, boden: z + 13.3 },
    );
  });
}

// ---------- Omer und Schawuot ----------
/** Tenufa: hin und zurück, auf und ab, im Osten (Menachot 5:6). */
const tenufa = (x, y, prop) => [
  { w: [[x, y]], v: 1.6, prop },
  { h: 1.5, min: 1, d: WEST },
  { h: 8, min: 8, d: WEST, clip: 'Tenufa', einmal: 8, n: 'tenufa' },
];
export function omer({ a, D }) {
  if (T < a || T > a + max(D, 240) + 100) return;
  // Öl und Weihrauch, Tenufa im Osten, Hagascha im Westen, Kemiza, aufs Feuer (Menachot 10:4; 5:6)
  zeige(3950, a + 2, a + max(D, 200), KAMMER, [
    { w: [VOR_KAMMER, [168.6, 122], [168.6, 76]], prop: 'gefaess' },
    { h: 12, min: 5, d: WEST, clip: 'Work', n: 'mischt' },
    ...tenufa(168.6, 76, 'gefaess'),
    {
      w: [
        [168.6, 122],
        [160, 126],
        [133, 122],
        [131.6, 93.6],
      ],
    },
    { h: 5, min: 3, d: OST, n: 'hagascha' },
    { h: 6, min: 3, d: OST, clip: 'Work', n: 'kemiza' },
    { w: [[132.4, 122], [146, 126.6], ...HINAUF, [152.4, 82], [151.6, 75]], prop: 'kaf' },
    { h: 5, min: 3, d: OST, clip: 'Work', prop: undefined, n: 'feuer' },
    { w: [[151.6, 83], [147, 90.4], ...HINAB, ...HEIM] },
  ]);
  zeige(3951, a + 4, a + max(D, 200), KAMMER, [
    { w: [VOR_KAMMER, [170.2, 122], [170.2, 78.4]], prop: 'gefaess' },
    { h: 34, min: 12, d: WEST - 0.8 },
    { w: [[170.2, 122], VOR_KAMMER, KAMMER] },
  ]);
}
/** Zwei Brote über den zwei Lämmern, Tenufa im Osten (Menachot 5:6); danach die Lämmer im Norden, die Brote den Kohanim. */
export function schteiHaLechem({ a, D }) {
  if (T < a - 90 || T > a + D + 240) return;
  const da = a + min(40, D * 0.3),
    nord = [
      [150.8, 38],
      [160, 38],
    ];
  reihe(2, (i) => {
    const y = 62 + i * 5,
      weg = [...ZUG_N, [126.5, 27.6], [166, 27.6], [168.4, 40]],
      fort = da + 16 + i;
    zeigeTier('sheep', 860 + i, a - 72 + i * 3, fort + 26, MOKED, [
      { w: [...weg, [168.4, y]], v: 2.4 },
      { b: fort, d: SUED },
      { w: [[168.4, 40], nord[i]], v: 2.4 },
      { b: fort + 26, d: WEST },
    ]);
    zeige(3860 + i, a - 73.5 + i * 3, a + D + 200, MOKED, [
      { w: [...weg.map(([p, q]) => [p + 1.2, q]), [170.6, y - 0.6]], v: 2.4 },
      { b: fort + 0.6, d: WEST },
      {
        w: [
          [169.6, 40],
          [nord[i][0] + 2, nord[i][1] - 1],
        ],
        v: 2.4,
      },
      { b: fort + 32, d: WEST - 0.4 },
      { w: [[nord[i][0] + 3, 28], [166, 26.6], [170.4, 31], [170.4, 124], VOR_KAMMER, KAMMER] },
    ]);
    for (const k of [0, 1])
      zeige(3864 + i * 2 + k, fort - 30 + k, a + D + 200, KAMMER, [
        {
          w: [VOR_KAMMER, [171, 124], [171.4, 40], [nord[i][0] - 1.4 + k * 1.6, nord[i][1] - 2.4 + k * 4.8]],
          v: 4,
        },
        { b: fort + 34, d: k ? NORD : SUED },
        {
          w: [[nord[i][0] + 3, 28], [166, 26.6], [170.4, 31], [170.4, 124], [160, 126.4], ...HINAUF, [152.4, 82 - k]],
          prop: 'gefaess',
        },
        { h: 4, min: 2, d: OST, clip: 'Work', prop: undefined },
        { w: [[147, 90.4], ...HINAB, ...HEIM] },
      ]);
    zeige(3870 + i, a + 2 + i, a + D + 200, KAMMER, [
      {
        w: [VOR_KAMMER, [169.6 + i, 124], [169.6 + i, 70], [168.6, y + 2.2 - i * 0.6]],
        prop: 'brot',
        v: 3,
      },
      { b: da, d: NORD },
      ...tenufa(168.6, y + 2.2 - i * 0.6, 'brot'),
      { b: fort + 4, d: NORD },
      { w: [[170.8, 74], [170.8, 124], VOR_KAMMER, KAMMER] },
    ]);
  });
}

// ---------- Korban Pessach (Pessachim 5:5–7) ----------
/** Drei Gruppen nacheinander; Reihen von Kohanim reichen die Schalen weiter, die Levi’im sagen das Hallel (Tosefta Pessachim 4). */
export function korbanPessach(gruppen, bis) {
  const g = gruppen.map(({ a }, i) => [a, gruppen[i + 1]?.a ?? min(bis, a + (a - gruppen[i - 1].a))]);
  const anfang = g[0][0],
    schluss = g.at(-1)[1];
  const voll = (a, e) => a + min(60, (e - a) * 0.33), // der Hof ist voll, die Tore schließen
    fertig = (a, e) => e - min(70, (e - a) * 0.34),
    hallel = { bis: schluss, teile: g.map(([a, e]) => [voll(a, e) + 10, fertig(a, e)]) }; // wann die Levi’im singen
  if (T < anfang - 45 || T > schluss + 120) return hallel;
  const REIHEN = [139.8, 149, 158.2]; // zwischen den Ringen
  REIHEN.forEach((x, r) =>
    reihe(9, (j) => {
      const y = 29.4 + j * 3.45;
      // Welle: die volle Schale wandert zum Altar, die leere zurück
      const jetzt = g.some(([a, e]) => T > voll(a, e) + 12 && T < fertig(a, e)),
        welle = floor(T / 1.1),
        hat = jetzt && ((welle - j) % 5 === 0 || (welle + j) % 5 === 2),
        letzter = j === 8 && hat;
      zeige(3900 + r * 9 + j, anfang - 40 + (8 - j) * 0.9 + r * 0.3, schluss + 100, KAMMER, [
        {
          w: [VOR_KAMMER, [170.4, 124], [170.4, 57.6 - r * 0.5], [x, 57.6], [x, y]].filter(
            (p, k, l) => !(k === l.length - 1 && j === 8),
          ),
          v: 3.6,
        },
        {
          b: schluss - 6 + j * 0.6,
          d: SUED,
          starr: true,
          prop: hat ? 'gefaess' : undefined,
          clip: letzter ? 'Work' : undefined,
        },
        { w: [[x, 57.6], [170.4, 57.6], [170.4, 124], VOR_KAMMER, KAMMER], prop: undefined },
      ]);
    }),
  );
  g.forEach(([a, e], nr) => {
    const zu = voll(a, e),
      aus = fertig(a, e);
    if (T < a || T > e + 60) return;
    const lang = 24,
      je = max(1, min(6, floor((aus - zu - 14) / lang)));
    reihe(24, (i) => {
      const r = i % 3,
        dran = floor(i / 3), // der Wievielte in seiner Reihe
        tor = i % 2 ? KORBANTOR : NIZOZ,
        rein =
          i % 2
            ? [
                [80, 7],
                [113, 9.4],
              ]
            : [[122, 6]],
        wart = [114.4 + (i % 6) * 2, 13 + floor(i / 6) * 3.9],
        x = REIHEN[r],
        opfert = dran < je,
        t0 = zu + 12 + dran * lang,
        zumPlatz = [
          [126.4, 28.2 - (i % 2)],
          [x - 4.6, 27.2],
          [x - 2.4, 27.8],
        ],
        kommt = a + 1 + floor(i / 2) * 1.2;
      zeigeTier(i % 4 ? 'sheep' : 'goat', 900 + nr * 30 + i, kommt - 0.8, opfert ? t0 + 14 : e + 60, tor, [
        { w: [...rein, [wart[0] - 1.6, wart[1] + 0.5]], v: 3 },
        ...(opfert
          ? [
              { b: t0 - 11, d: OST },
              { w: [...zumPlatz.slice(0, 2), [x - 2.2, 29.6]], v: 3 },
              { b: t0 + 14, d: OST },
            ]
          : [
              { b: aus + i * 0.6, d: OST },
              { w: [...[...rein].reverse(), tor], v: 3 },
            ]),
      ]);
      zeige(
        4300 + nr * 30 + i,
        kommt,
        e + 60,
        tor,
        [
          { w: [...rein, wart], v: 3 },
          ...(opfert
            ? [
                { b: t0 - 11, d: OST },
                { w: zumPlatz, v: 3 },
                { b: t0 + 15, d: OST },
                { w: [[134 + ((i * 5) % 30), 26.4]], v: 2.6 }, // zu den Tischen und Haken im Norden (Middot 3:5)
                { b: aus + i * 0.6, d: NORD, clip: 'Work' },
                { w: [[126.4, 26], [126.4, 16], ...[...rein].reverse(), tor], v: 3.2 },
              ]
            : [
                { b: aus + i * 0.6, d: OST },
                { w: [...[...rein].reverse(), tor], v: 3 },
              ]),
        ],
        { role: 'visitor', frau: false },
      );
    });
    // zwei Kohanim am oberen Ende jeder Reihe
    reihe(6, (i) => {
      const x = REIHEN[floor(i / 2)] + (i % 2 ? 1.9 : -0.2);
      zeige(3930 + (nr % 2) * 6 + i, zu - 24 + i * 0.4, e + 60, KAMMER, [
        { w: [VOR_KAMMER, [171.2, 124], [171.2, 27], [x + 1, 26.6], [x, i % 2 ? 30.8 : 26.9]], v: 4.4 },
        { b: aus + 4 + i * 0.5, d: i % 2 ? -1.9 : SUED },
        { w: [[x + 1.4, 26.6], [171.2, 27], [171.2, 124], VOR_KAMMER, KAMMER], v: 3.4 },
      ]);
    });
  });
  blaeser(
    3866,
    g.map(([a, e]) => voll(a, e)),
    schluss,
  );
  return hallel;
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

// ---------- Jom Kippur (Joma 1–7) ----------
const BRUECKE = [131.6, M],
  VOR_ULAM = [111, M],
  AN_STAENDER = STAENDER.map(([x, y]) => [x + 1.35, y]),
  VOR_PAROCHET = [51.6, M],
  WESTEN = [ALTAR.x0 - 2.6, 78], // vor dem westlichen Jesod
  BLUT = ['misrak', 'blut'],
  PAROCHET = [51.4, 75.6]; // Die äußere Parochet ist von Süden her offen (Joma 5:1); dahinter bleibt alles verhüllt.
/** Tuch aus Byssus zwischen ihm und dem Volk (Joma 3:4, 3:6): zwei Kohanim ziehen es zu und wieder auf. */
function byssus(ort, kammern, ab, bis) {
  if (!WACHT.mikwe) zeichneTuch(m, ort, kammern, min(1, (T - ab) / 4, (bis - T) / 4));
}
/** Alles, was vom Blut im Haus zu sehen ist, nach dem Plan des Kohen Gadol; bis = so lange bleibt es */
function innen(plan, bis) {
  const Z = plan.zeit;
  if (T < Z.nimmt || T > bis) return;
  const [auf1, auf2] = [Z.staender1 + 1.4, Z.staender2 + 1.4],
    voll = [(T > auf1 && T < Z.hebt1 + 1) || (T > Z.stellt1 + 1 && T < Z.mischt + 5), T > auf2 && T < Z.hebt2 + 1];
  for (const i of [0, 1]) zeichneStaender(m, i, voll[i]);
  /** Wie viele Bewegungen des Schritts n schon ihr Ziel erreicht haben, und wie weit die laufende ist */
  const zaehle = (n, mal) => {
    const s = plan.teile.find((g) => g.s.n === n),
      u = ((T - s.t0) / s.dauer) * mal,
      k = floor(u);
    return u < 0
      ? [0, 0]
      : [min(mal, k + (u - k > 0.72 ? 1 : 0)), k < mal ? (u - k - 0.58) / 0.14 : 0, min(mal - 1, k)];
  };
  for (const [n, seite] of [
    ['parochet1', 1],
    ['parochet2', -1],
  ]) {
    const [zahl, u, k] = zaehle(n, 8);
    parochetspur(m, seite, zahl, (T - Z[n] - 60) / 200);
    parochetflug(m, [VOR_PAROCHET[0] - 1.1, VOR_PAROCHET[1] - 0.2, HOEHE.heichal + 2.7], seite, k, u);
  }
  for (const i of [0, 1, 2, 3]) innenhornspur(m, i, (T - Z['horn' + (i + 1)] - 2.4) / 1.3);
  altarflaeche(m, (T - Z.raeumt - 0.5) / 2, zaehle('tahara', 7)[0]);
  if (T > Z.rest) restImWesten(m, WESTEN, T - Z.rest);
}
export function jomKippur(t, mischna) {
  const s = t.z.filter((d) => d.ev.type === 'gadol'),
    A = s.map((d) => d.a),
    D = s[0].D;
  if (s.length < 14 || T < A[0] - 60) return;
  const q = (sek, anteil) => min(sek, D * anteil),
    ringOrt = [137.5, 37.5],
    STIER = [130.8, 56.2],
    [BOCK_H, BOCK_A] = [
      [161, 46],
      [161, 51],
    ],
    parwa = mischna
      ? [
          [169.8, 6],
          [168.4, -10.6],
        ]
      : [
          [169.8, 129],
          [168.4, 145.6],
        ]; // in der Lischkat HaMadichin, vor der Mesiba auf das Dach der Parwa (Middot 5:3)
  const bad = (n, d = 1) => [
    { w: parwa, v: 3 },
    { h: 50, min: 26, fern: true, n: 'bad' + n },
    { h: 0.1, fern: true, n: 'an' + n },
    { w: [parwa[0]], v: 2.4 * d },
  ];
  const zumHaus = [[131.6, 112], [131.6, 100], BRUECKE, VOR_ULAM, [84, M]],
    ausHaus = [[84, M], VOR_ULAM, BRUECKE],
    hinein = [[80.6, 70.8], [60, 71], PAROCHET],
    heraus = [
      [60, 71],
      [80.6, 70.8],
    ],
    vomParwa = mischna
      ? [
          [128, 6.4],
          [126.4, 16],
          [126.4, 27.6],
          [130.8, 31],
        ]
      : [
          [133, 124],
          [131.6, 112],
        ];
  const bekennt = (n, d) => [
    { h: 5, min: 2, d },
    { h: 45, min: 34, d, clip: 'Work', n },
    { h: 2, min: 1, d },
  ];
  const drinnen = (n) => [
    { w: hinein, v: 1.8 },
    { h: 45, min: 20, fern: true, n },
  ];
  const plan = planen(
    GERAETE,
    [
      // 1 · Nacht: Er lernt mit den Ältesten und steht auf dem Pflaster (Joma 1:6–7)
      { w: [VOR_GERAETE, [112, 122]] },
      { b: A[1], d: OST },
      // 2 · erste Tewila über dem Wassertor (Joma 3:3; 19a), goldene Gewänder; Tamid, Ketoret, Lampen, Glieder (3:4)
      { w: [[122, 131], MAJIM], v: 3 },
      { h: 50, min: 26, fern: true, n: 'bad1' },
      { h: 0.1, fern: true, n: 'an1' },
      {
        w: [
          [122, 130],
          [131.6, 118],
          [131.6, 56.8],
          [134.6, 38.4],
        ],
        v: 3,
      },
      { h: 8, min: 4, d: OST },
      { h: 8, min: 6, d: OST, clip: 'Work', n: 'tamid1' },
      {
        w: [
          [141, 50],
          [152, 56.8],
          [167, 57.6],
        ],
        prop: 'gefaess',
        v: 3,
      },
      { h: 5, min: 2, d: -0.8 },
      {
        w: [
          [152, 56.8],
          [131.6, 56.8],
          [131.4, 95],
        ],
        v: 3,
      },
      { h: 5, min: 2, d: OST - 0.6 },
      { w: zumHaus.slice(2), prop: 'kaf', v: 3 },
      { w: [[81.4, 67.3]] },
      { h: 30, min: 8, d: WEST, clip: 'Work', n: 'ketoret1', prop: undefined },
      { h: 5, min: 3, d: WEST, clip: 'Prostrate' },
      { w: [[80, 74.6]], v: 2 },
      { h: 20, min: 6, d: WEST - 0.4, clip: 'Work' },
      { w: [...ausHaus, [131.6, 100], [133, 123], [149, 125], [149, 92], [151.6, 82], [151.6, 75]], v: 3 },
      { h: 14, min: 4, d: OST, clip: 'Work' },
      {
        w: [[149, 92], [149, 125], [133, 123], [131.6, 112], [131.6, 56.4], ...[...vomParwa].reverse(), parwa[0]].slice(
          0,
          mischna ? 99 : 2,
        ),
        v: 3,
      },
      { b: A[2], d: SUED, min: 0 },
      // 3 · zweite Tewila, weiße Gewänder; erstes Bekenntnis über dem Stier, der zwischen Ulam und Altar steht (3:6–8)
      ...bad(2),
      { w: [...vomParwa, [132.8, 40], [133, 57]], v: 2.8 },
      ...bekennt('widui1', WEST),
      { r: 1, h: 4, d: WEST },
      { w: [[133, 57.6]], v: 2 },
      { b: A[3], d: WEST },
      // 4 · Los über die zwei Böcke im Osten, nördlich des Altars (3:9; 4:1–2)
      {
        w: [
          [152, 57],
          [167.6, 52],
          [166.6, 48.5],
        ],
        v: 2.6,
      },
      { h: 6, min: 3, d: WEST },
      { h: 5, min: 4, d: WEST, clip: 'Work', n: 'goral' },
      { h: 5, min: 4, d: WEST, clip: 'Wave' },
      { w: [[163, 48.5]], v: 1.6 },
      { h: 8, min: 5, d: WEST, clip: 'Work', n: 'zunge' },
      { w: [[166.6, 48.5]], v: 1.6 },
      { b: A[4], d: WEST },
      // 5 · zweites Bekenntnis über dem Stier, Schechita, Empfang (4:2–3)
      {
        w: [
          [167.6, 52],
          [152, 57],
          [133, 57],
        ],
        v: 2.6,
      },
      ...bekennt('widui2', WEST),
      { h: 9, min: 7, d: WEST, clip: 'Work', n: 'stier' },
      {
        w: [
          [131.6, 60],
          [131.6, 104],
          [127, 111],
        ],
        prop: 'gefaess',
        v: 2.6,
      },
      { h: 3, min: 2, d: WEST, clip: 'Work', prop: undefined, n: 'ruehrer' },
      { b: A[5], d: NORD },
      // 6 · Kohlen vom Altar – heute in der Mitte der Rampe hinauf und hinab (4:3–5), Ketoret, kurzes Gebet (5:1)
      {
        w: [
          [133, 123],
          [149, 125],
          [149, 92],
          [148.2, 88],
          [145, 87],
        ],
        prop: 'machta',
        v: 2.8,
      },
      { h: 10, min: 5, d: WEST, clip: 'Stoke', n: 'kohlen' },
      {
        w: [
          [148.2, 88],
          [149, 92],
          [149, 125],
          [133, 123],
          [131.6, 112],
        ],
        v: 2.6,
      },
      { h: 7, min: 4, d: NORD, clip: 'Work' }, // zwei Hände voll in die Kaf
      { w: zumHaus.slice(1), prop: ['machta', 'kaf'], v: 2.6 },
      ...drinnen('innen1'),
      { w: heraus, v: 1.8, prop: undefined },
      { h: 9, min: 6, d: WEST, clip: 'Pray', n: 'gebet' },
      { w: [...ausHaus, [131.6, 104], [127, 110.6]], v: 2.8 },
      { b: A[6], d: WEST },
      // 7 · Blut des Stiers, einmal nach oben und siebenmal nach unten (5:3)
      { h: 3, min: 2, d: WEST, clip: 'Work', n: 'nimmt' },
      { w: [[131.6, 104], ...zumHaus.slice(1)], prop: BLUT, v: 2.6 },
      ...drinnen('innen2'),
      { w: [AN_STAENDER[0]], v: 1.8 },
      { h: 3, min: 2, d: WEST, clip: 'Work', prop: undefined, n: 'staender1' },
      { w: [[80.6, 70.8], ...ausHaus, [131.6, 56.8]], v: 2.8 },
      { b: A[7], d: NORD },
      // 8 · der Bock für den Ewigen (5:4)
      {
        w: [
          [152, 57],
          [163.2, 50],
          [163.1, 46.4],
        ],
        v: 2.6,
      },
      { h: 3, d: WEST },
      { h: 9, min: 7, d: WEST, clip: 'Work', n: 'bock' },
      { w: [[163.4, 51], [152, 57], [131.6, 57], ...zumHaus.slice(2)], prop: BLUT, v: 2.8 },
      ...drinnen('innen3'),
      { w: [AN_STAENDER[1]], v: 1.8 },
      { h: 3, min: 2, d: WEST, clip: 'Work', prop: undefined, n: 'staender2' },
      { b: A[8], d: WEST },
      // 9 · gegen die Parochet von außen, dem Aron gegenüber: vom Blut des Stiers, dann vom Blut des Bocks (5:4)
      { w: [[55, 67.5], AN_STAENDER[0]], v: 1.8 },
      { h: 2, d: WEST, clip: 'Work', n: 'hebt1' },
      { w: [VOR_PAROCHET], v: 1.4, prop: 'misrak_links' },
      { h: 21, min: 14, d: WEST, clip: 'Sprengen', einmal: 2.4, mal: 8, n: 'parochet1' },
      { w: [AN_STAENDER[0]], v: 1.4 },
      { h: 2, d: WEST, clip: 'Work', prop: undefined, n: 'stellt1' },
      { w: [[55, 67.5], AN_STAENDER[1]], v: 1.8 },
      { h: 2, d: WEST, clip: 'Work', n: 'hebt2' },
      { w: [VOR_PAROCHET], v: 1.4, prop: 'misrak_links' },
      { h: 21, min: 14, d: WEST, clip: 'Sprengen', einmal: 2.4, mal: 8, n: 'parochet2' },
      // Er gießt das Blut des Stiers in das des Bocks und das volle Gefäß zurück in das leere (5:4).
      { w: [AN_STAENDER[0]], v: 1.4 },
      { h: 8, min: 5, d: WEST, clip: 'Work', prop: undefined, n: 'mischt' },
      // Der goldene Altar: Nordost, Nordwest, Südwest, Südost (5:5), dann siebenmal auf ihn selbst (5:6)
      { w: [[55, 70.4], [74, 71], [80.6, 70.8], [80.6, 66], vorInnenhorn(0)], v: 2, prop: 'misrak_links' }, // prettier-ignore
      ...[0, 1, 2, 3].flatMap((i) => {
        const p = vorInnenhorn(i);
        return [
          ...(i ? [{ w: [p], v: 1.4 }] : []),
          { h: 6, min: 4.5, d: Math.atan2(INNENHORN.x - p[0], INNENHORN.y - p[1]), clip: 'HornInnen', einmal: 5, n: 'horn' + (i + 1) }, // prettier-ignore
        ];
      }),
      { h: 4, min: 3, d: WEST - 0.8, clip: 'Work', n: 'raeumt' }, // Kohlen und Asche zur Seite, bis das Gold frei liegt
      { h: 18, min: 12, d: WEST - 0.8, clip: 'Sprengen', einmal: 2.4, mal: 7, n: 'tahara' },
      { w: [[80.6, 70.8], ...ausHaus, [131.4, 73], WESTEN], v: 2.6, prop: BLUT },
      { h: 6, min: 5, d: OST, clip: 'Pour', einmal: 5, prop: 'misrak', n: 'rest' }, // der Rest an den westlichen Grund (5:6)
      { h: 1, d: OST },
      { b: A[9], d: OST, min: 0, prop: undefined },
      // 10 · Bekenntnis über dem fortzuschickenden Bock (6:2), dann die Fettteile von Stier und Bock (6:7)
      {
        w: [
          [131.6, 57],
          [152, 57],
          [163.2, 54],
          [163.2, 51.4],
        ],
        v: 2.8,
      },
      ...bekennt('widui3', WEST),
      { h: 4, min: 3, d: WEST, n: 'uebergibt' },
      { h: 14, d: OST },
      {
        w: [
          [167.6, 56],
          [168, 97],
          [160, 126],
          [149, 125],
          [149, 92],
          [151.6, 82],
          [151.6, 75],
        ],
        prop: 'gefaess',
        v: 2.8,
      },
      { h: 8, min: 4, d: OST, clip: 'Work', prop: undefined, n: 'emurim' },
      {
        w: [
          [149, 92],
          [149, 125],
          [160, 127],
          [169.2, 124],
        ],
        v: 2.8,
      },
      { b: A[10], d: OST },
      // 11 · Lesung in der Esrat Naschim (7:1)
      {
        w: [
          [169.2, 71],
          [189, M],
          [206, M],
          [226, M],
        ],
        v: 2.8,
      },
      { h: 14, min: 9, d: WEST, n: 'rolle' },
      { h: q(420, 0.42), min: 60, d: OST, prop: 'rolle', n: 'liest' },
      { h: q(200, 0.12), min: 20, d: OST, clip: 'Pray', prop: 'rolle', n: 'segnet' },
      { h: 3, min: 2, d: OST, prop: undefined },
      {
        w: [
          [206, M],
          [189, M],
          [179, M],
          [169.4, 64],
          ...(mischna ? [[169.8, 31], [170, 12]] : []), // prettier-ignore
          parwa[0],
        ],
        v: 2.9,
      },
      { b: A[11], d: SUED, min: 0 },
      // 12 · dritte Tewila, golden: sein Widder und der des Volkes (7:3)
      ...bad(3),
      { w: [...vomParwa, [132.6, 30], [134.6, 38.4]], v: 2.8 },
      { h: 5, min: 3, d: OST },
      { h: 8, min: 6, d: OST, clip: 'Work', n: 'widder' },
      {
        w: [
          [131.6, 50],
          [131.6, 112],
          [133, 123],
          [149, 125],
          [149, 92],
          [151.6, 82],
          [151.6, 75],
        ],
        prop: 'gefaess',
        v: 2.8,
      },
      { h: 14, min: 5, d: OST, clip: 'Work', prop: undefined, n: 'feuer' },
      {
        w: [[149, 92], [149, 125], [133, 123], [131.6, 112], [131.6, 56.4], ...[...vomParwa].reverse(), parwa[0]].slice(
          0,
          mischna ? 99 : 2,
        ),
        v: 2.8,
      },
      { b: A[12], d: SUED, min: 0 },
      // 13 · vierte Tewila, weiß: Kaf und Pfanne heraus (7:4)
      ...bad(4),
      { w: [...vomParwa, [131.6, 56.8], ...zumHaus.slice(2)], v: 2.8 },
      ...drinnen('innen4'),
      { w: [[60, 71], [80.6, 70.8], ...ausHaus], prop: ['machta', 'kaf'], v: 2.4 },
      {
        w: [
          [131.6, 104],
          [133, 118],
          [137.4, 116.6],
        ],
        v: 2.6,
      },
      { h: 3, min: 2, d: NORD, clip: 'Work', prop: undefined, n: 'abgelegt' },
      {
        w: [[133, 121], [131.6, 112], [131.6, 56.8], ...[...vomParwa].reverse(), parwa[0]].slice(0, mischna ? 99 : 1),
        v: 2.8,
      },
      { b: A[13], d: SUED, min: 0 },
      // 14 · fünfte Tewila, golden: Tamid des Nachmittags, Ketoret, Lampen (7:4; Reihenfolge des Tamid nach der Dienstliste)
      ...bad(5),
      { w: [...vomParwa, [133, 30], [157.4, 34], [157.6, 38.4]], v: 2.8 },
      { h: 5, min: 3, d: OST },
      { h: 8, min: 6, d: OST, clip: 'Work', n: 'tamid2' },
      {
        w: [
          [163.4, 50],
          [167, 57.6],
        ],
        prop: 'gefaess',
        v: 2.8,
      },
      { h: 5, min: 2, d: -0.8 },
      {
        w: [
          [152, 56.8],
          [131.6, 56.8],
          [131.4, 95],
        ],
        v: 2.8,
      },
      { h: 5, min: 2, d: OST - 0.6 },
      { w: zumHaus.slice(2), prop: 'kaf', v: 2.8 },
      { w: [[81.4, 67.3]] },
      { h: 40, min: 9, d: WEST, clip: 'Work', prop: undefined, n: 'ketoret2' },
      { h: 5, min: 3, d: WEST, clip: 'Prostrate' },
      { w: [[80, 74.6]], v: 2 },
      { h: 25, min: 7, d: WEST - 0.4, clip: 'Work', n: 'lampen2' },
      { w: [...ausHaus, [131.6, 104], [118, 127], VOR_GERAETE, GERAETE], v: 2.6 },
      // eigene Kleider; »und man begleitet ihn bis zu seinem Haus« (7:4)
      { h: 25, min: 15, fern: true, n: 'eigene' },
      {
        w: [
          VOR_GERAETE,
          [124, 128.5],
          [160, 128.5],
          [169.2, 124],
          [169.2, 72],
          [184, M],
          [206, M],
          [329, M],
          [366, M],
          [366, 340],
          ...HERUM.slice(5),
        ],
        v: 2.6,
        n: 'heim',
      },
    ],
    A[0],
  );
  const Z = plan.zeit,
    p = stelle(plan, T),
    weiss = (T > Z.an2 && T < Z.an3) || (T > Z.an4 && T < Z.an5),
    eigen = T < Z.an1 || T > Z.eigene;
  if (p && !p.geht && p.s.n?.startsWith('widui')) {
    // Dreimal nennt er den Namen; die im Hof Stehenden werfen sich nieder (Joma 6:2; bei allen drei Bekenntnissen, 66a)
    const u = (p.vor / p.dauer) * 3,
      k = u - floor(u);
    if (k > 0.35) verneige(max(0.001, (k - 0.35) / 0.65));
  }
  if (p) male(3900, p, eigen ? { role: 'scholar' } : { role: 'gadol', weiss });

  // 1 · die Ältesten im Halbkreis, einer mit der Rolle
  reihe(7, (i) => {
    const w0 = -1.6 + (i / 6) * 3.2,
      ort = [112 + Math.cos(w0) * 4.6, 122 + Math.sin(w0) * 4.6];
    zeige(
      3901 + i,
      A[0] + 2 + i,
      A[2],
      GERAETE,
      [
        { w: [VOR_GERAETE, [107, 126.6], ort] },
        { b: A[1] - 8 + i, d: Math.atan2(112 - ort[0], 122 - ort[1]), prop: i % 4 === 1 ? 'rolle' : undefined },
        { w: [[107, 127], VOR_GERAETE, GERAETE] },
      ],
      { role: i % 2 ? 'scholar' : 'priest' },
    );
  });
  // 2 · und die Tewilot danach: das Tuch
  const kammern = mischna ? 'mischna' : 'rambam';
  byssus('majim', kammern, Z.bad1 - 1, Z.an1 - 1);
  for (const k of [2, 3, 4, 5]) {
    byssus('parwa', kammern, Z['bad' + k], Z['an' + k]);
    if (WACHT.mikwe) continue;
    for (const [i, x, t] of [
      [0, 149.3, 15],
      [1, 163.2, 9],
    ]) {
      const y = (v) => (mischna ? -v : 135 + v);
      zeige(
        3910 + i,
        Z['bad' + k] - 25,
        Z['an' + k] + 25,
        [x, y(t)],
        [
          { w: [[x, y(6.2)]], v: 1.6 },
          { b: Z['an' + k] + 1, d: i ? WEST : OST },
          { w: [[x, y(t)]], v: 1.6 },
        ],
        { boden: BODEN.parwa },
      );
    }
  }

  for (const k of ['ketoret1', 'ketoret2'])
    if (T > Z[k] && T < Z[k] + 60)
      m.fuege('rauch', { x: 78, y: M, z: 23.9, breite: 3, hoehe: 30 * min(1, (T - Z[k]) / 6) });

  innen(plan, A[13]);

  // Tiere: Tamid, Stier, zwei Böcke, zwei Widder, Tamid des Nachmittags
  const nachRing = [...ZUG_N, [126.5, 27.6], [133, 31.5]];
  opfer(3920, 'sheep', Z.tamid1 - 75, Z.tamid1 + 6, Z.tamid1 + 30, nachRing, ringOrt);
  opfer(
    3924,
    'cattle',
    Z.widui1 - 70,
    Z.stier + 7,
    Z.stier + 16,
    [...ZUG_N, [126.6, 27.6], [130.8, 32], [130.8, 44]],
    STIER,
  );
  opfer(3928, 'sheep', Z.widder - 75, Z.widder + 6, Z.widder + 30, nachRing, ringOrt);
  opfer(
    3932,
    'sheep',
    Z.tamid2 - 85,
    Z.tamid2 + 6,
    Z.tamid2 + 30,
    [...ZUG_N, [126.5, 27.6], [154, 27.6], [156.5, 33]],
    [160.5, 37.5],
  );
  const zumOsten = [...ZUG_N, [126.5, 27.6], [166, 27.6], [167.4, 40]];
  opfer(3936, 'goat', Z.goral - 110, Z.bock + 7, Z.bock + 26, zumOsten, BOCK_H, OST);
  {
    // Der Bock mit der roten Wolle steht zum Tor hin, durch das er hinausgeht; der Beauftragte führt ihn (4:2; 6:3–4)
    const fort = Z.uebergibt + 3,
      hinaus = [
        [167.6, 56],
        [169.2, 63],
        [180, M - 1],
        [189, M - 1],
        [206, M - 1],
        [329, M - 1],
        [366, M - 1],
        SCHUSCHAN,
      ],
      tier = zeigeTier('goat', 940, Z.goral - 106, Infinity, MOKED, [
        { w: [...zumOsten.map(([x, y]) => [x + 1.4, y + 1]), BOCK_A], v: 2.3 },
        { b: fort, d: OST },
        { w: hinaus, v: 2.4 },
      ]);
    if (tier && T > Z.zunge + 3) {
      m.ellipsoid(
        tier.x + Math.sin(tier.d) * 1.05,
        tier.y + Math.cos(tier.d) * 1.05,
        hoehe(tier.x, tier.y) + 2.35,
        0.3,
        0.3,
        0.1,
        '#c0262b',
        8,
        4,
      );
    }
    zeige(3941, Z.widui3 - 50, Infinity, KAMMER, [
      { w: [VOR_KAMMER, [169.2, 124], [169.2, 60], [164.6, 53.6]] },
      { b: fort + 1, d: WEST - 0.5 },
      { w: hinaus.map(([x, y]) => [x, y + 1.8]), v: 2.4 },
    ]);
    // Angesehene aus Jeruschalajim begleiten ihn (6:4)
    reihe(4, (i) =>
      zeige(
        3942 + i,
        fort + 4 + i * 1.3,
        Infinity,
        [184, 91.5],
        [
          {
            w: [[180.2, 91.5], [180.2, M + 1.5], ...hinaus.slice(3).map(([x, y]) => [x, y + 1 + (i % 2) * 1.6])],
            v: 2.7,
          },
        ],
        { role: 'visitor', frau: false },
      ),
    );
  }
  // 4 · rechts der Segan, links das Haupt des Beit Aw; in der Mitte die Kalpi (3:9; 4:1)
  for (const i of [0, 1])
    zeige(3950 + i, Z.goral - 60 + i, Z.widui2 + 60, KAMMER, [
      {
        w: [VOR_KAMMER, [169.2, 124], [169.2, 51], [167.2, i ? 51.2 : 45.6]],
        prop: i ? undefined : 'gefaess',
      },
      { h: 2, d: WEST, clip: i ? undefined : 'Work', prop: undefined },
      { b: A[4] + 6, d: WEST },
      { w: [[169.2, 50], [169.2, 124], VOR_KAMMER, KAMMER] },
    ]);
  if (T > Z.goral - 14 && T < A[4] + 6) m.box(164.4, 47.9, HOEHE.kohanim, 1, 1.2, 1.9, '#d9a531', 5);
  // 5 · der das Blut rührt, damit es nicht gerinnt (4:3). Während des Ketoret ist niemand zwischen Ulam und Altar: Er steht südlich davon.
  zeige(3952, Z.ruehrer - 45, Z.nimmt + 60, GERAETE, [
    { w: [VOR_GERAETE, [124, 126], [124.8, 111]] },
    { b: Z.ruehrer + 2, d: OST },
    { b: Z.nimmt + 1.5, d: OST - 0.6, clip: 'Work', prop: 'gefaess' },
    { h: 3, d: OST, prop: undefined },
    { w: [[124, 126], VOR_GERAETE, GERAETE] },
  ]);
  // 11 · Die Rolle geht vom Chasan zum Haupt der Versammlung, zum Segan, zu ihm (7:1)
  ['chasan', 'rosch', 'segan'].forEach((_, i) => {
    const hat = T > Z.rolle + i * 3 && T < Z.rolle + (i + 1) * 3,
      ort = [231 - i * 1.7, M - 4.6 + i * 1.5];
    zeige(
      3954 + i,
      Z.rolle - 55 + i,
      Infinity,
      [184, 91.5],
      [
        { w: [[180.2, 91.5], [180.2, M + 2], [189, M + 2], [214, M + 2], [231, M - 6], ort] },
        {
          b: Z.liest,
          d: WEST + 0.5,
          prop: hat || (i === 0 && T < Z.rolle + 3) ? 'rolle' : undefined,
          clip: hat ? 'Work' : undefined,
        },
        { b: A[11] - 60, d: -2.4, prop: undefined },
        {
          w: [
            [231, M - 6],
            [214, M + 2],
            [189, M + 2],
            [180.2, M + 2],
            [180.2, 91.5],
            [184, 91.5],
          ],
        },
      ],
      { role: i === 2 ? 'priest' : 'scholar' },
    );
  });
  // 14 · Geleit nach Hause
  reihe(6, (i) =>
    zeige(
      3958 + i,
      Z.heim + 8 + i * 0.9,
      Infinity,
      KAMMER,
      [
        {
          w: [
            VOR_KAMMER,
            [160, 127 + (i % 2)],
            [170.4 - (i % 2), 124],
            [170.4 - (i % 2), 72],
            [184, M],
            [206, M],
            [329, M],
            [366, M],
            [366, 340],
            ...HERUM.slice(5),
          ].map(([x, y], k) => (k > 4 && k < 9 ? [x, y + (i % 3) - 1] : [x, y])),
          v: 2.75,
        },
      ],
      { role: i % 2 ? 'scholar' : 'priest' },
    ),
  );
  // Die Kohanim im Osten des Hofs, den ganzen Dienst über; sie werfen sich beim Namen nieder
  const nieder = verneige();
  reihe(20, (i) => {
    const platz = [171.8 + (i % 2) * 1.3, 74 + floor(i / 2) * 4.7],
      hin = [VOR_KAMMER, [168.6, 125], [168.6, platz[1]], platz];
    zeige(3964 + i, A[1] + 40 + i * 0.8, Infinity, KAMMER, [
      { w: hin },
      {
        b: t.nacht - 18 + i * 0.4,
        d: WEST,
        ...(nieder ? { clip: 'Prostrate', phase: nieder } : (T + i * 13) % 97 < 40 ? { clip: 'Pray' } : {}),
      },
      { w: [...hin.slice(0, -1).reverse(), KAMMER] },
    ]);
  });
}
