// Der Dienst in wirklicher Zeit (Stufen Echtzeit und Ruhig): Jede Handlung beginnt, geschieht in der Reihenfolge der
// Mischna einmal und geht in Ruhe über. Reine Funktion der Uhrzeit, ohne gespeicherten Zustand.
//
// Belegt sind Ort, Reihenfolge und Zahl der Dienenden (Stelle jeweils am Abschnitt). ANNAHME sind überall: die Dauer der
// einzelnen Handlungen, die genauen Wege, aus welcher Kammer jemand kommt und wohin er danach geht. Schechita und
// Blutdienst bleiben angedeutet: Das Tier verschwindet im Kreis der Umstehenden, danach wird das Gefäß getragen.
import { addDays, tagesplan } from '../simulation/kalender.js';
import { schedule, sunlight } from '../simulation/tagesablauf.js';
import {
  arawa,
  holzspende,
  jomKippur,
  kalkpflege,
  kelimTewila,
  korbanPessach,
  lechemHaPanim,
  mischmarWechsel,
  nisuchHaMajim,
  omer,
  schekalim,
  schteiHaLechem,
  simchaNacht,
  terumatHaLischka,
} from './festlauf.js';
import {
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
  KORBANTOR,
  M,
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
  f,
  floor,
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
} from './szene.js';
import { GASIT } from './kammern.js';
import { PUNKT } from './kedusha.js';
import { aufWeg, hoehe, laenge, planen, schau, stelle, versetzt, zufall } from './handlung.js';

// ---------- Tag und Nacht ----------
const tage = new Map();
function dienste(iso) {
  if (!tage.has(iso)) {
    if (tage.size > 12) tage.clear();
    tage.set(iso, schedule(tagesplan(iso)));
  }
  return tage.get(iso);
}
/** Ein Tag mit den Beginnzeiten seiner Dienste in Bildsekunden, von heute aus gerechnet. */
function tagVon(iso, liste, v) {
  const z = liste.map((ev, i) => ({ ev, a: ev.h * f + v, e: (liste[i + 1]?.h ?? 24) * f + v }));
  for (const d of z) d.D = d.e - d.a;
  const such = (r) => z.find((d) => r.test(d.ev.title));
  return {
    iso,
    z,
    v,
    such,
    alle: (r) => z.filter((d) => r.test(d.ev.title)),
    jk: liste.some((e) => e.type === 'gadol'),
    licht: such(/Barkai/)?.a ?? sunlight(iso).rise * f + v,
    nacht: such(/Tore & Nachtwachen/).a,
    erster: z[1].a, // erster Dienst nach der Nachtwache
  };
}

// ---------- Nacht (Middot 1:1–2; Tamid 1:1; Rambam, Beit HaBechira 8) ----------
// Stelle, Blick, Weg vom Tor zum Posten. weit = Ellen, die ein Wächter auf und ab geht; Kohanim innen, Levi’im außen.
let kammern = 'mischna'; // Lage der Kammern im Bild, das gerade gezeichnet wird
const CHEL_S = 162.5; // zwischen den Stufen der Kammern und dem Soreg
/** Spielt jemand die Nachtwache (oberflaechen/erleben), zeichnet sie der Rechenkern; hier bleiben die Kohanim innen. */
export const WACHT = {
  spiel: false,
  kohen: 0, // Nummer des Loses, das jemand als Kohen mitspielt; dann zeichnet der Kern alle, die losen und die Asche heben
};
const WACHEN = [
  { p: [122, 138], z: 45.6, d: NORD, k: 1, weit: 3, weg: [] }, // Beit Awtinas, Obergemach
  { p: [122, -6], z: 45.6, d: SUED, k: 1, weit: 3, weg: [] }, // Beit HaNizoz, Obergemach
  { p: [32, -19], d: SUED, k: 1, weit: 0, von: MOKED, weg: [AUS_MOKED[0]] }, // im profanen Teil
  { p: [110, 380], d: NORD, weit: 3, von: CHULDA_W, weg: [] },
  { p: [190, 380], d: NORD, weit: 3, von: CHULDA_O, weg: [] },
  { p: [-92, M], d: OST, weit: 3, von: KIPONOS, weg: [[-96, M]] },
  {
    p: [150, -108],
    d: SUED,
    weit: 3,
    von: KIPONOS,
    weg: [
      [-97, 69],
      [-94, 73],
      [-85, 73],
      [-85, -100],
      [150, -100],
    ],
  },
  { p: [394, M], d: WEST, weit: 3, von: SCHUSCHAN, weg: [] },
  {
    p: [-92, -107],
    d: OST,
    weit: 0,
    von: KIPONOS,
    weg: [
      [-97, 69],
      [-94, 73],
      [-85, 73],
      [-85, -100],
    ],
  },
  {
    p: [392, -107],
    d: WEST,
    weit: 0,
    von: SCHUSCHAN,
    weg: [
      [385, M],
      [385, -91],
      [380.5, -95],
      [380, -100],
      [388, -100],
    ],
  },
  {
    p: [-92, 377],
    d: OST,
    weit: 0,
    von: CHULDA_W,
    weg: [
      [110, 381],
      [-85, 380],
    ],
  },
  {
    p: [392, 377],
    d: WEST,
    weit: 0,
    von: CHULDA_O,
    weg: [
      [190, 381],
      [388, 380],
    ],
  },
  { p: [40, 149], d: SUED, weit: 3, von: [40, 138], weg: [] },
  { p: [80, 149], d: SUED, weit: 3, von: [80, 138], weg: [] },
  { p: [122, 150], d: SUED, weit: 3, von: [122, 138], weg: [] },
  { p: [80, -14], d: NORD, weit: 3, von: KORBANTOR, weg: [] },
  {
    p: [194, M],
    d: OST,
    weit: 3,
    von: SCHUSCHAN,
    weg: [
      [390, 70.5],
      [385, M],
      [198.5, M],
    ],
  }, // vor Nikanor (Middot 1:4; Rosch zu Tamid 27a)
  {
    p: [-11, -11],
    d: NORD,
    weit: 2,
    von: KORBANTOR,
    weg: [
      [80, -20],
      [70, -33],
      [-11, -33],
    ],
  },
  {
    p: [187, -11],
    d: NORD,
    weit: 3,
    von: NIZOZ,
    weg: [
      [122, -28],
      [187, -28],
    ],
  },
  {
    p: [-11, 146],
    d: SUED,
    weit: 2,
    von: [40, 138],
    weg: [
      [40, CHEL_S],
      [-11, CHEL_S],
    ],
  },
  {
    p: [187, 146],
    d: SUED,
    weit: 3,
    von: [122, 138],
    weg: [
      [122, CHEL_S],
      [187, CHEL_S],
    ],
  },
  {
    p: [68.6, -13],
    d: NORD,
    weit: 0,
    von: KORBANTOR,
    weg: [
      [80, -20],
      [68.6, -20],
    ],
  }, // vor der Kammer des Korban
  {
    p: [69.6, 148.5],
    d: SUED,
    weit: 0,
    von: [80, 138],
    weg: [
      [80, 154],
      [69.6, 154],
    ],
  }, // vor der Kammer der Parochet
  {
    p: [-10, M],
    d: WEST,
    weit: 3,
    von: [40, 138],
    weg: [
      [40, CHEL_S],
      [-11, CHEL_S],
      [-11, M + 4],
    ],
  }, // hinter dem Kapporet
];
// »Der Mann des Tempelbergs ging bei jeder Wache umher, und Fackeln brannten vor ihm« (Middot 1:2), »die ganze Nacht«
// (Rambam 8:10). Der Weg läuft einmal um den Berg und einmal um die Asara und berührt alle Posten der Levi’im; die drei
// Wachen der Kohanim liegen innen und werden im Bild nicht aufgesucht. Weg und Dauer: Annahme.
const INNEN = [187.6, 370]; // hier beginnt und endet jede Runde: Nachts ist auch das Tor des Berges geschlossen
const RUNDE = [
  { w: [[186.8, 380]] },
  { p: 4 },
  {
    w: [
      [186.8, 370],
      [386, 370],
      [388.6, 373],
    ],
  },
  { p: 11 },
  {
    w: [
      [386, 370],
      [380.5, 369],
      [380.5, 364],
      [385, 354],
      [385, 71],
      [390.4, 69.5],
    ],
  },
  { p: 7 },
  {
    w: [
      [385, M],
      [348, M],
      [198.5, M],
    ],
  },
  { p: 16 },
  // Nachts sind die Tore der Asara zu: durch die Ezrat Naschim zurück und außen herum
  {
    w: [
      [348, M],
      [348, -28],
      [187, -28],
      [187, -15],
    ],
  },
  { p: 18 },
  {
    w: [
      [187, -33],
      [80, -33],
      [80, -18],
    ],
  },
  { p: 15 },
  { w: [[70.5, -19]] },
  { p: 21 },
  {
    w: [
      [68, -33],
      [-12, -33],
      [-12.5, -15],
    ],
  },
  { p: 17 },
  {
    w: [
      [-13.8, -11],
      [-13.8, 63.5],
    ],
  },
  { p: 23 },
  {
    w: [
      [-13.8, 71],
      [-13.8, 146],
      [-11.5, 150],
    ],
  },
  { p: 19 },
  {
    w: [
      [-10, CHEL_S],
      [40, CHEL_S],
      [40, 153],
    ],
  },
  { p: 12 },
  {
    w: [
      [44, CHEL_S],
      [69.6, CHEL_S],
      [69.6, 152.5],
    ],
  },
  { p: 22 },
  {
    w: [
      [74, CHEL_S],
      [80, 153],
    ],
  },
  { p: 13 },
  {
    w: [
      [84, CHEL_S],
      [122, 154],
    ],
  },
  { p: 14 },
  {
    w: [
      [126, CHEL_S],
      [187, CHEL_S],
      [187, 150],
    ],
  },
  { p: 20 },
  {
    w: [
      [187, CHEL_S],
      [342, CHEL_S],
      [347, 148],
      [347, 70],
      [385, 66],
      [385, -91],
      [380.5, -95],
      [380, -100],
      [388, -100],
      [388.8, -103.5],
    ],
  },
  { p: 9 },
  {
    w: [
      [388, -100],
      [150, -100],
      [150, -104],
    ],
  },
  { p: 6 },
  {
    w: [
      [146, -100],
      [-85, -100],
      [-88.5, -104],
    ],
  },
  { p: 8 },
  {
    w: [
      [-85, -100],
      [-85, M - 3],
      [-88.4, M - 1],
    ],
  },
  { p: 5 },
  {
    w: [
      [-85, M + 4],
      [-85, 370],
      [-88.4, 374],
    ],
  },
  { p: 10 },
  {
    w: [
      [-85, 370],
      [104, 370],
      [104, 380],
      [106.4, 380],
    ],
  },
  { p: 3 },
  {
    w: [[104, 380], [104, 370], INNEN],
  },
];
function rundgang(ab, bis) {
  const runde = (erste, letzte) => [
      // Abends kommt er herein, bevor man schließt, und morgens geht er hinaus, wenn wieder offen ist.
      ...(erste ? [] : [{ r: 1, h: 4, d: NORD }]),
      ...RUNDE.map((s, i) =>
        s.p === undefined
          ? { ...s, v: 3 }
          : {
              h: 9,
              d: Math.atan2(WACHEN[s.p].p[0], WACHEN[s.p].p[1]),
              posten: s.p,
              starr: true,
              ...(erste && i === 1 && { r: 1 }),
            },
      ),
      ...(letzte ? [{ w: [[187.6, 384], CHULDA_O], v: 3 }] : []),
    ],
    eine = planen(INNEN, runde(), 0).ende,
    n = max(1, round((bis - ab) / (eine * 1.08))),
    dauer = (bis - ab) / n;
  if (T < ab || T >= bis) return null;
  const nr = floor((T - ab) / dauer),
    letzte = nr === n - 1,
    plan = planen(nr ? INNEN : CHULDA_O, runde(!nr, letzte), ab + nr * dauer, ab + (nr + 1) * dauer),
    // Die Fackelträger sind am Ende einer Runde schon ein Stück in der nächsten.
    linie = letzte ? plan.linie : [...plan.linie, ...RUNDE[0].w],
    p = stelle(plan, T);
  if (!p) return null;
  if (p.s.posten !== undefined) {
    const [x, y] = WACHEN[p.s.posten].p;
    p.d = Math.atan2(x - p.x, y - p.y); // er wendet sich dem Wächter zu
  }
  male(3341, p, { role: 'levi' });
  // zwei Fackelträger einige Schritte vor ihm, auf demselben Weg
  for (const [id, vor, licht] of [
    [3340, 3.4, 0.9],
    [3342, 5.2, 0],
  ]) {
    if (letzte && p.strecke + vor > plan.strecke + 3) continue;
    const [x, y, d] = aufWeg(linie, letzte ? min(p.strecke + vor, plan.strecke) : p.strecke + vor);
    male(id, { ...p, x, y, d: p.geht ? d : d + schau(id, T, 0.3), prop: 'fackel' }, { role: 'leviguard', licht });
  }
  return p;
}
function nachtwache(ab, bis) {
  const gang = WACHT.spiel ? null : rundgang(ab + min(240, (bis - ab) * 0.02), bis);
  WACHEN.forEach((q, i) => {
    if (WACHT.spiel && !q.k) return;
    const weg = [...q.weg, q.p],
      von = q.von || q.p,
      dauer = laenge([von, ...weg]) / 2.8,
      p = stelle(
        planen(
          von,
          [{ w: weg }, { b: bis + (i % 5) * 1.5, d: q.d, posten: true }, { w: [...weg.slice(0, -1).reverse(), von] }],
          ab + (i % 5) * 1.5,
        ),
        T,
      );
    if (!p) return;
    if (!p.geht) {
      // Auf und ab in großen Abständen; am Ende der Nacht steht er still an seinem Platz.
      const takt = 70 + zufall(i, 5) * 80,
        nr = floor(p.vor / takt),
        t0 = T - p.vor + nr * takt;
      if (q.weit && T - p.vor + (nr + 1) * takt < bis) {
        const s = zufall(i, nr) < 0.5 ? -1 : 1,
          dort = [q.p[0] + Math.cos(q.d) * q.weit * s, q.p[1] - Math.sin(q.d) * q.weit * s],
          g = stelle(
            planen(
              q.p,
              [
                { h: takt * 0.4, d: q.d },
                { w: [dort], v: 1.7 },
                { r: 1, d: q.d + 0.5 * s },
                { w: [q.p], v: 1.7 },
                { h: 1, d: q.d },
              ],
              t0,
              t0 + takt,
            ),
            T,
          );
        if (g) Object.assign(p, { x: g.x, y: g.y, d: g.d, geht: g.geht, dauer: g.dauer });
      }
      // »Jede Wache, die nicht vor ihm steht« – der Wache Haltende steht auf und wendet sich ihm zu (Middot 1:2).
      if (gang && !q.z && !p.geht && Math.hypot(gang.x - p.x, gang.y - p.y) < 14)
        Object.assign(p, { d: Math.atan2(gang.x - p.x, gang.y - p.y), dauer: 0 });
    }
    male(3300 + i, p, { role: q.k ? 'priest' : 'leviguard', ...(q.z ? { boden: q.z } : {}) });
  });
}

// ---------- Feuer auf dem Altar ----------
/** Zwei Kohanim schüren; nach je etwa 25 Minuten lösen zwei andere sie ab (Tamid 2:1; Ablösung: Annahme). */
function feuerdienst(ab, bis, nummer = 3100) {
  if (WACHT.kohen === 1) return; // auf dem Altar ist nur, wer die Asche hebt (Tamid 1:4)
  if (T < ab || T > bis + 60 || bis - ab < 90) return;
  const n = max(1, round((bis - ab) / 1500)),
    lang = (bis - ab) / n;
  for (const k of [-1, 0]) {
    const nr = floor((T - ab) / lang) + k;
    if (nr < 0 || nr >= n) continue;
    const a = ab + nr * lang,
      e = nr === n - 1 ? bis : a + lang + 18,
      platz = [
        [151.8, 71.5],
        [157, 82.4],
      ];
    for (const i of [0, 1]) {
      const schritte = [
          { w: [VOR_KAMMER, ...HINAUF, [152.4, 83 + i], ...(i ? [platz[1]] : [platz[0]])], prop: 'magrefa' },
        ],
        arbeit = (q) => ({ d: q ? NORD + 0.2 : OST });
      const runden = floor((lang - 50) / 46);
      for (let r = 0; r < min(runden, 60); r++) {
        const q = (r + i) % 2;
        if (r) schritte.push({ w: q ? [[152, 81.5], platz[1]] : [[152, 81.5], platz[0]], v: 1.8 });
        schritte.push({ h: 14 + zufall(nr + i, r) * 6, clip: 'Stoke', ...arbeit(q) }, { r: 1, h: 8, ...arbeit(q) });
      }
      schritte.push({ b: e - 26 }, { w: [[152, 81.5], [147, 90.6], ...HINAB, ...HEIM] });
      zeige(nummer + (nr % 2) * 2 + i, a + i * 1.2, Infinity, KAMMER, schritte);
    }
  }
}

// ---------- Morgen ----------
/** Lischkat HaGasit im Heiligen: Mitte des Loses, Tür und Zugang; nach Rambam im Norden (Beit HaBechira 5:17). */
function gasit() {
  const nord = kammern === 'rambam',
    [x, t] = GASIT.los,
    y = (v) => (nord ? -v : 135 + v);
  return {
    x,
    y,
    mitte: y(t),
    tuer: [
      [169.8, y(-4.5)],
      [170.1, y(2.6)],
    ],
  };
}
/** Los im Kreis: kommen, Finger strecken, zählen, gehen (Joma 2:1; 22b; 25a; Rambam, Temidin 4:3). */
function payis(ab, los, auf, bis, titel, n = 22, gewinner = [], nachts = false) {
  if (nachts) bis += 90; // bis der Letzte wieder im Beit HaMoked ist
  if (WACHT.kohen || T < ab - 70 || T > bis + 30) return;
  // Nachts kommen sie vom Beit HaMoked, wo sie geschlafen haben, durch das Pförtchen und die Halle; am Tag aus dem Hof.
  const { x: mx, mitte: my, tuer } = gasit(),
    nord = tuer[0][1] < M,
    [von, hin, vor] = nachts
      ? [MOKED, [VOR_MOKED, ...(nord ? [] : [[166, 6], [170.4, 10], [170.4, 124]])], 62] // prettier-ignore
      : nord
        ? [NIZOZ, [[122, 5.6]], 12]
        : [GERAETE, [VOR_GERAETE], 14];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 * Math.PI,
      x = mx + Math.cos(a) * 5.4,
      y = my + Math.sin(a) * 5.4,
      d = Math.atan2(-Math.cos(a), -Math.sin(a)),
      innen = [mx - 3.4, my + (nord ? 3.4 : -3.4)];
    zeige(3440 + i, ab - vor + i * 0.45, bis, von, [
      { w: [...hin, ...tuer, innen, [x, y]], v: nachts ? 4.4 : 4 },
      { b: los, d, min: 0 },
      { b: auf, d, clip: 'Point' },
      { h: 1 + (i % 6) * 0.8 + (gewinner.includes(i) ? 0 : 2), d },
      { w: [innen, ...[...tuer].reverse(), ...[...hin].reverse(), von] },
    ]);
  }
  // Der Memune beginnt bei dem, dessen Kopfbedeckung er anhebt, und zählt reihum die Finger, bis die Zahl voll ist.
  const zaehlt = T > los && T < auf ? ((T - los) / 1.1) * ((2 * Math.PI) / n) : 0;
  zeige(3470, ab - vor, bis, von, [
    { w: [...hin, ...tuer, [mx, my]], v: nachts ? 4.4 : 4 },
    { b: los, d: OST },
    { b: auf, d: Math.PI / 2 - zaehlt, clip: 'Point', starr: true },
    { h: 6, d: OST },
    { w: [...[...tuer].reverse(), ...[...hin].reverse(), von] },
  ]);
  if (T > ab + 8 && T < auf + 6) m.label('payis', titel, mx, my, 23, 'mikdash', 'gasit');
}
/** Untersuchung des Hofs mit zwei Fackeln, danach das erste Los (Tamid 1:2–3). Nach Rambam (Temidin 6:1) kommt die
 *  Untersuchung vor dem Los in der Lischkat HaGasit; die Mischna nennt das Los zuerst. Gezeigt ist Rambams Folge. */
function ersterPayis({ a, D }) {
  const wege = [
      [VOR_MOKED, [166, 5], [170.4, 9], [170.4, 42]], // durch die Halle nach Osten
      [VOR_MOKED, [5, 7], [5, 127], [8, 130], [168, 130], [170.4, 127], [170.4, 50]], // und nach Westen herum
    ],
    treffen = a + min(170, D * 0.62);
  wege.forEach((weg, g) =>
    reihe(5, (i) => {
      const l = weg.at(-1),
        platz = [l[0] - (i % 2) * 1.8, l[1] + (g ? 1 : -1) * floor(i / 2) * 1.7];
      zeige(
        3420 + g * 10 + i,
        a + 1 + i * 0.9,
        a + D,
        MOKED,
        [
          { w: [...weg.slice(0, -1), platz], v: g ? 3 : 2, prop: i ? undefined : 'fackel' },
          { b: treffen, min: 0, d: g ? NORD : SUED },
          { h: 7, d: g ? NORD : SUED }, // »Friede? Alles in Frieden!«
          { w: [[168, 100], [167.6, 126], VOR_KAMMER, KAMMER], v: 3 },
        ],
        { licht: g ? 0 : 1 },
      );
    }),
  );
  const ab = a + min(treffen - a + 12, D * 0.42);
  payis(ab, ab + min(70, D * 0.17), ab + min(230, D * 0.4), a + D, 'Payis · Los der Dienste', 22, [], true);
}
/** Terumat HaDeschen (Tamid 1:4; Joma 1:8). Liefert den Augenblick, in dem die Asche liegt. */
function terumatHaDeschen({ a, D }) {
  const plan = planen(
    KAMMER,
    [
      { w: [VOR_KAMMER, [129, 123], [125.2, 105.5]] },
      { h: 14, min: 5, d: WEST, clip: 'Work' }, // heiligt Hände und Füße aus dem Kijor
      {
        w: [
          [131, 103],
          [137, 97.4],
        ],
      },
      { h: 5, min: 2, d: NORD, clip: 'Work' }, // die Pfanne liegt im Winkel zwischen Rampe und Altar, im Westen
      {
        w: [
          [133, 104],
          [134, 123],
          [153, 126],
          [153, 92],
          [152, 82.6],
        ],
        prop: 'machta',
      },
      { h: 26, min: 6, d: OST + 0.5, clip: 'Stoke', n: 'oben' }, // räumt die Kohlen beiseite, nimmt von den innersten
      { w: [[146.5, 90.4], ...HINAB, [159.8, 126], [159.8, 113.6]] }, // wendet sich nach Norden, östlich der Rampe zehn Ellen
      { h: 9, min: 3, d: WEST, clip: 'Work', n: 'schuettet' }, // drei Tefachim von der Rampe
      {
        w: [
          [159.8, 126],
          [134, 123],
          [133, 104],
          [137, 97.4],
        ],
        prop: undefined,
      },
      { h: 2, d: NORD },
      { w: [[133, 104], [134, 123], ...HEIM] },
    ],
    a + 2,
    a + 2 + D * 1.05,
  );
  return { plan, unten: plan.zeit.schuettet + 3 };
}
/** Die Brüder sehen ihn herabkommen, laufen, waschen sich und steigen mit Schaufeln und Haken hinauf (Tamid 2:1);
 *  sie häufen die Asche auf den Tapuach (2:2) und bleiben beim Ordnen des Holzes (2:3–5). */
function brueder(unten, bis) {
  if (T < unten || T > bis + 40) return;
  const platz = [
    [151.4, 72, OST],
    [152.6, 82, OST],
    [156, 82.2, NORD],
    [160.4, 82, NORD],
    [142.4, 70.4, OST],
    [142, 73.2, OST],
    [142.2, 80.4, OST],
    [147, 83.2, NORD],
    [147.6, 85.4, NORD],
  ];
  platz.forEach(([x, y, d], i) => {
    const haken = i % 3 !== 2;
    zeige(3510 + i, unten + 2 + i * 0.8, bis, KAMMER, [
      { w: [VOR_KAMMER, [131, 122], [126, 101 + (i % 4) * 2]], v: 4.4 },
      { h: 8, min: 3, d: WEST, clip: 'Work' },
      {
        w: [
          [133, 104],
          [134, 123],
          ...HINAUF,
          [152.4, 87],
          ...(x < 146
            ? [
                [147, 86.4],
                [145, 82.4],
                [141.8, 79.4],
              ]
            : []),
          [x, y],
        ],
        prop: haken ? 'magrefa' : undefined,
      },
      { r: 2, h: 10, min: 4, d, clip: haken ? 'Stoke' : 'Work' },
      { r: 1, h: 2, min: 0, d },
      { r: 3, h: 10, min: 4, d, clip: haken ? 'Stoke' : 'Work' },
      { r: 1, h: 2, min: 0, d },
      { r: 2, h: 6, min: 2, d, clip: haken ? 'Stoke' : 'Work' },
      // »Sie zündeten beide Maarachot an, stiegen hinab und kamen in die Lischkat HaGasit« (2:5)
      {
        w: [
          ...(x < 146
            ? [
                [141.8, 79.4],
                [145, 82.4],
              ]
            : [[152, 83]]),
          [146.5, 90.4],
          ...HINAB,
          ...HEIM,
        ],
      },
    ]);
  });
}
/** Holz hinaufbringen (Tamid 2:3–5): große Maaracha im Osten, die zweite für das Ketoret im Südwesten. */
function holz({ a, D }) {
  const ziel = [
    [152.2, 71.4, OST],
    [152.2, 74, OST],
    [152.2, 76.6, OST],
    [154.6, 80.2, NORD],
    [157.2, 80.2, NORD],
    [159.8, 80.2, NORD],
    [144.4, 85, WEST],
    [144.4, 87.4, WEST],
  ];
  ziel.forEach(([x, y, d], i) =>
    zeige(3520 + i, a + 2 + i * min(9, D / 60), a + D * 0.96, KAMMER, [
      { w: [VOR_KAMMER, VOR_HOLZ], v: 4 },
      { h: 2, min: 1, d: SUED, clip: 'Work' },
      { w: [[140, 128.5], ...HINAUF, [x < 150 ? 148 : 152.6, 88], [x, y]], prop: 'holz' },
      { h: 7, min: 3, d, clip: 'Work', prop: undefined },
      { h: 6, min: 0, d },
      { w: [[146.5, 90.4], ...HINAB, ...HEIM] },
    ]),
  );
}
/** Dreiundneunzig silberne und goldene Geräte (Tamid 3:4) kommen auf den silbernen Tisch westlich der Rampe (Schekalim 6:4). */
function geraete({ a, D }) {
  reihe(8, (i) =>
    zeige(3530 + i, a + 4 + i * min(14, D / 40), a + D, GERAETE, [
      {
        w: [VOR_GERAETE, [132, 121], [136 + (i % 3) * 1.6, 116.6]],
        prop: ['gefaess', 'kaf', 'gefaess', 'machta'][i % 4],
      },
      { h: 4, min: 2, d: NORD, clip: 'Work', prop: undefined },
      { w: [[132, 121], VOR_GERAETE, GERAETE] },
    ]),
  );
}
const RING = { nw: [137.5, 37.5], no: [160.5, 37.5] }; // zweiter Ring (Tamid 4:1): morgens Nordwest, abends Nordost
/**
 * Der Weg des Tamid: aus der Lischkat HaTla’im im Beit HaMoked, getränkt aus goldenem Becher, geprüft bei Fackellicht
 * (Tamid 3:3–5); Empfangen und Tragen (4:1); Zerlegen an den Tischen (4:2); neun in einer Reihe legen die Glieder auf die
 * untere Hälfte der Rampe im Westen, salzen und gehen zum Schma (4:3). Zeiten: hin = Abholen, da = Schechita,
 * teil = die Reihe geht zur Rampe, heim = alle in der Kammer.
 */
function tamid(hin, da, teil, heim, seite, fackeln) {
  if (T < hin - 5 || T > heim + 60) return;
  const [rx, ry] = RING[seite],
    zug = [
      [35, 7],
      [57, 8],
    ],
    weiter = [
      [112, 8],
      [126.5, 16],
      [126.5, 27.6],
      ...(rx > 150 ? [[rx - 6, 27.6]] : []),
      [rx - (rx > 150 ? 0 : 4), 34],
    ];
  // Das Tier; nach dem Beginn der Schechita ist es von den Umstehenden verdeckt und wird nicht mehr gezeigt.
  zeigeTier('sheep', 1, hin, da + 7, MOKED, [
    { w: zug, v: 2.2 },
    { h: 20, min: 4, d: OST },
    { w: [...weiter, [rx, ry]], v: 2.2 },
    { b: da + 7, d: SUED },
  ]);
  // Der den Tamid gewonnen hat, zieht ihn; steht danach im Osten, Blick nach Westen.
  zeige(3540, hin - 1.1, heim, MOKED, [
    { w: versetzt(zug, 1.6, 0), v: 2.2 },
    { h: 20, min: 4, d: WEST },
    { w: [...weiter.map(([x, y]) => [x + 0.8, y]), [rx + 2, ry]], v: 2.2 },
    { b: da + 9, d: WEST },
    { h: 4, d: WEST, clip: 'Work' },
    {
      w: [
        [rx + 1, 28.6],
        [166.5, 26.2],
      ],
    },
    { b: teil, d: NORD, clip: 'Work' },
    { w: [[170.4, 28], [170.4, 124], VOR_KAMMER, KAMMER] },
  ]);
  // Einer reicht den goldenen Becher, später empfängt er und trägt an zwei Ecken, »zwei, die vier sind«.
  zeige(3541, hin - 2.4, heim, MOKED, [
    {
      w: [
        [35, 6],
        [59.6, 6.4],
      ],
      v: 2.2,
      prop: 'gefaess',
    },
    { h: 20, min: 4, d: SUED - 0.9 },
    { w: [...weiter, [rx, ry + 1.8]], v: 2.2 },
    { b: da + 10, d: NORD },
    {
      w:
        rx > 150
          ? [
              [166.8, 50],
              [167, 57.6],
            ]
          : [
              [141, 50],
              [152, 56.8],
              [167, 57.6],
            ],
      n: 'traegt',
    },
    { h: 5, min: 2, d: -0.8, n: 'nordost' },
    {
      w: [
        [152, 56.8],
        [131.6, 56.8],
        [131.4, 95],
      ],
    },
    { h: 5, min: 2, d: OST - 0.6, n: 'suedwest' },
    {
      w: [
        [132, 112],
        [133, 118],
        [137.5, 116.6],
      ],
    },
    { h: 3, min: 1, d: NORD, clip: 'Work', prop: undefined },
    { w: [[134, 122], ...HEIM] },
  ]);
  if (fackeln)
    for (const i of [0, 1])
      zeige(
        3538 + i,
        hin - 2 + i * 3,
        da,
        MOKED,
        [
          {
            w: [
              [36 + i * 2, 5],
              [55 + i * 5, 10 + i * 0.6],
            ],
            v: 2.2,
            prop: 'fackel',
          },
          { h: 22, min: 5, d: i ? -2.2 : 2.2 },
          { w: [...weiter.slice(0, -1).map(([x, y]) => [x - 1.4, y]), [rx - 3 + i * 6, ry - 3.2]], v: 2.2 },
          { h: 25, min: 3, d: i ? -0.8 : 0.8 },
          { w: [[124.5, 27], [124.5, 14], [38, 9], MOKED] },
        ],
        { licht: i ? 0 : 1 },
      );
  // Die neun für Glieder, Mehl, Chawitin und Wein gehen hinterher (Tamid 3:5; 4:3).
  reihe(9, (i) => {
    const halten = i < 4, // sie halten das Tier (Tamid 4:1)
      a = [0.75, 1.45, -0.75, -1.45][i] * 1.05,
      wart = [131.6 + i * 2.9, 28],
      tisch = [130.8 + i * 4.5, 26.2];
    zeige(3542 + i, hin + 3 + i * 1.1, heim, MOKED, [
      {
        w: [
          [35, 7],
          [48 - (i % 4) * 2.2, 12 - (i % 3) * 2.4],
        ],
        v: 2.2,
      },
      { h: 17, min: 3, d: OST },
      { w: [...weiter.slice(0, 3).map(([x, y]) => [x - 0.8, y]), wart], v: 2.4 },
      { b: da - 14, d: SUED },
      ...(halten ? [{ w: [[rx + Math.cos(a + 2.2) * 2.1, ry + Math.sin(a + 2.2) * 2.1]], v: 2 }] : []),
      { b: da + 12 + i * 0.5, d: halten ? Math.atan2(-Math.cos(a + 2.2), -Math.sin(a + 2.2)) : SUED },
      { w: [tisch] },
      { b: teil - 9, d: NORD, clip: i > 5 ? 'CarryIdle' : 'Work' },
      { w: [[133 + i * 2.4, 29]], prop: 'gefaess' }, // »alle standen in einer Reihe, die Glieder in ihren Händen«
      { b: teil + i * 0.7, d: WEST, starr: true },
      {
        w: [
          [131.5, 31],
          [131.5, 100],
          [134, 123],
          [146, 126],
          [i % 2 ? 145.4 : 143, 120.5 - i * 1.5],
        ],
      },
      { h: 4, min: 2, d: WEST, clip: 'Work', prop: undefined, n: 'legt' },
      { w: [[145, 124], ...HEIM] },
    ]);
  });
}
/** Ausschau nach dem ersten Licht: »Leuchtet der ganze Osten? Bis nach Chewron?« (Joma 3:1; Tamid 3:2) */
function barkai({ a, D }) {
  // Dach des Torbaus am Schaar HaKorban; die Treppe dorthin liegt im Torbau (Annahme).
  for (const i of [0, 1])
    zeige(
      3560 + i,
      a - min(60, D * 0.4) + i * 2,
      a + D,
      [71, -2.5],
      [
        { w: [[81 + i * 2.4, -2.5]], v: 1.8 },
        { b: a + D * 0.12, d: OST },
        { b: a + D * 0.42, d: OST, clip: i ? undefined : 'Point' },
        { b: a + D * 0.7, d: SUED }, // nach Chewron, also nach Süden
        { h: 5, min: 0, d: SUED },
        { w: [[71, -2.5]], v: 1.8 },
      ],
      { boden: 45 },
    );
  reihe(14, (i) =>
    zeige(3562 + i, a + i * 0.7, a + D + 12, MOKED, [
      {
        w: [
          [35, 7],
          [74 + (i % 7) * 2.3, 9 + floor(i / 7) * 2.6],
        ],
      },
      { b: a + D * 0.72, d: NORD },
      { w: [[70, 10], [35, 7], MOKED] },
    ]),
  );
}
/** Zwei gehen in den Heichal: der eine entascht den goldenen Altar, der andere richtet fünf Lampen (Tamid 3:6–9). */
function dischun(a, D) {
  const dauer = min(D, 420);
  zeige(3482, a, a + dauer, KAMMER, [
    { w: [VOR_KAMMER, [133, 121], ...INS_HAUS, [80.2, 66]], prop: 'korb' },
    { r: 1, h: 14, min: 8, d: WEST, clip: 'Work', prop: undefined }, // stellt den Teni ab, nimmt die Asche mit den Händen
    { w: [...AUS_DEM_HAUS, ...ZUR_KAMMER] },
  ]);
  zeige(3483, a + 2, a + D * 0.9, KAMMER, [
    { w: [VOR_KAMMER, [133, 121], ...INS_HAUS, [80, 74.6]], prop: 'gefaess' },
    { w: [[77.4, 75]], v: 1.2, hub: 0.9 },
    { r: 2, h: 16, min: 9, d: WEST - 0.4, clip: 'Work', prop: undefined, hub: 0.9 },
    { w: [[80, 74.6]], v: 1.2 },
    { h: 1, d: WEST },
    { w: [...AUS_DEM_HAUS, ...ZUR_KAMMER] },
  ]);
}
/** Die zwei übrigen Lampen (Tamid 3:9; Joma 3:4; Rambam, Temidin 3:16) */
function lampen(a, D, wer = 3483) {
  zeige(wer, a, a + D, KAMMER, [
    { w: [VOR_KAMMER, [133, 121], ...INS_HAUS, [80, 74.6]] },
    { w: [[77.4, 75]], v: 1.2, hub: 0.9 },
    { h: 40, min: 7, d: WEST - 0.4, clip: 'Work', hub: 0.9 },
    { w: [[80, 74.6]], v: 1.2 },
    { h: 1, d: WEST },
    { w: [...AUS_DEM_HAUS, ...ZUR_KAMMER] },
  ]);
}
/** Schma und Segen in der Lischkat HaGasit (Tamid 4:3; 5:1), das Herz zum Kodesch HaKodaschim gewandt (Berachot 4:5). */
function schma({ a, D }) {
  const { y, tuer } = gasit(),
    nord = tuer[0][1] < M,
    [von, hin] = nord ? [NIZOZ, [122, 5.6]] : [GERAETE, VOR_GERAETE];
  reihe(26, (i) => {
    const p = [172 + (i % 5) * 2.2, y(3.6 + floor(i / 5) * 2.3)],
      d = Math.atan2(PUNKT.x - p[0], PUNKT.y - p[1]),
      gang = [170.4, p[1]];
    zeige(3640 + i, a - 8 + i * 0.35, a + D + 6, von, [
      { w: [hin, ...tuer, gang, p], v: 4 },
      { r: 1, h: 6, d, starr: true },
      { b: a + D - 6, d, clip: 'Pray' },
      { w: [gang, ...[...tuer].reverse(), hin, von] },
    ]);
  });
}

// ---------- Ketoret und Birkat Kohanim ----------
const GOLDALTAR = [80.2, 67.3];
/** Zeitplan des Ketoret: wann der Zug beginnt, wann geräuchert wird, wann das Haus wieder frei ist. */
function ketoretZeiten(a, D, vorlauf) {
  const zug = a + min(60, D * 0.06),
    drin = zug + min(34, D * 0.42),
    brennt = drin + min(44, max(35, D * 0.26)),
    aus = brennt + max(9, min(150, D * 0.22));
  return { kohlen: zug - vorlauf, zug, drin, brennt, aus, fertig: aus + 8 };
}
/** Tamid 5:4–6:3: Kohlen vom Altar, die Magrefa, der Zug ins Haus; einer nach dem anderen verneigt sich und geht
 *  hinaus, bis der Räuchernde allein ist. Während des Ketoret ist niemand zwischen Ulam und Altar (6:3; Kelim 1:9). */
function ketoret(z, { weiter, segenAb, segenBis }) {
  if (T < z.kohlen - 5 || T > (segenBis || weiter) + 90) return;
  const knie = [
    { h: 5, min: 3, d: WEST, clip: 'Prostrate' },
    { h: 1, min: 0, d: WEST },
  ];
  // Fünf mit Geräten; danach stehen sie auf den Stufen im Süden ihrer Brüder (7:2).
  const stufe = (i) => [114.2, M + 17 + i * 2.5],
    ende = (i) =>
      segenBis
        ? [
            ...(i === 3
              ? [{ w: [[93, M], [109, M], [113.6, M + 7], stufe(i)] }]
              : [
                  // Solange geräuchert wird, warten sie südlich des Platzes zwischen Ulam und Altar.
                  { w: [...AUS_DEM_HAUS, [127 + i * 1.5, 106]], v: 3.2 },
                  { b: z.fertig + 1 + i * 0.6, d: NORD },
                  { w: [[131.6, 100], [131.6, stufe(i)[1]], stufe(i)] },
                ]),
            { b: segenBis + 2, d: OST },
            { w: [[131.6, stufe(i)[1] + 1], [131.6, 100], ...ZUR_KAMMER] },
          ]
        : [{ w: [...AUS_DEM_HAUS, ...ZUR_KAMMER] }];
  const rein = (x, y) => ({ w: [...INS_HAUS, [x, y]], v: 3 });
  // Kohlen: silberne Pfanne, hinauf, aus der zweiten Maaracha, hinab, in die goldene umfüllen (5:5)
  zeige(3481, z.kohlen, z.zug, KAMMER, [
    { w: [VOR_KAMMER, ...HINAUF, [148.4, 88], [145, 87]], prop: 'machta' },
    { h: 14, min: 4, d: WEST, clip: 'Stoke' },
    { w: [[146, 90.6], ...HINAB, [135, 122]] },
    { h: 6, min: 2, d: OST, clip: 'Work', n: 'umfuellen' },
    { w: [[131.4, 104]] },
    { b: z.zug, d: NORD },
  ]);
  zeige(
    3481,
    z.zug,
    Infinity,
    [131.4, 104],
    [
      { h: 2.4, d: NORD, prop: 'machta' },
      rein(...GOLDALTAR),
      { b: z.brennt - 34, d: WEST, clip: 'Work' }, // häuft die Kohlen, breitet sie mit dem Rand aus
      ...knie,
      ...ende(2),
    ],
  );
  const zuerst = (id, i, x, y, prop) => {
    zeige(id, z.zug - 20, z.zug, KAMMER, [
      { w: [VOR_KAMMER, [133, 121], [131.4 + (i % 2) * 1.6, 101 + i * 1.5]], v: 3.4, prop: i > 2 ? prop : undefined },
      { b: z.zug, d: NORD },
    ]);
    return [[131.4 + (i % 2) * 1.6, 101 + i * 1.5], x, y, prop];
  };
  {
    // Die beiden vom Entaschen gehen voran, nehmen Teni und Kos, verneigen sich, gehen hinaus (6:1).
    const [s0, x0, y0] = zuerst(3482, 0, 80.4, 64.6, 'korb');
    zeige(3482, z.zug, Infinity, s0, [
      rein(x0, y0),
      { h: 2, d: WEST, clip: 'Work', prop: 'korb' },
      ...knie,
      ...ende(0),
    ]);
    const [s1, x1, y1] = zuerst(3483, 1, 80.2, 73.6, 'gefaess');
    zeige(3483, z.zug, Infinity, s1, [
      { h: 1, d: NORD },
      rein(x1, y1),
      { h: 5, min: 2, d: WEST, clip: 'Work', prop: 'gefaess' },
      ...knie,
      ...ende(1),
    ]);
    // Der Freund oder Verwandte nimmt Kaf und Deckel, verneigt sich, geht (6:3).
    const [s2, , , p2] = zuerst(3484, 4, 0, 0, 'kaf');
    zeige(3484, z.zug, Infinity, s2, [
      { h: 4.5, d: NORD, prop: p2 },
      rein(83.4, 69.4),
      { b: z.brennt - 33, d: WEST },
      ...knie,
      ...ende(4),
    ]);
    const [s3, , , p3] = zuerst(3480, 3, 0, 0, 'kaf');
    zeige(3480, z.zug, Infinity, s3, [
      { h: 3.6, d: NORD, prop: p3 },
      rein(81.4, 67.3),
      { b: z.brennt, d: WEST }, // »Der Memune sagt zu ihm: Räuchere!«
      { b: z.aus, d: WEST, clip: 'Work' },
      ...knie,
      ...ende(3),
    ]);
  }
  // Die Magrefa wird zwischen Ulam und Altar geworfen; auf ihren Klang laufen Kohanim und Levi’im herbei (5:6).
  zeige(3485, z.zug - 18, Infinity, KAMMER, [
    { w: [VOR_KAMMER, [135, 122], [130.4, 97]], v: 3.4, prop: 'magrefa' },
    { b: z.zug - 1, d: NORD, min: 0 },
    { h: 2.5, d: NORD, clip: 'Work', prop: undefined, n: 'magrefa' },
    { h: 1, d: NORD },
    { w: [[133, 121], ...HEIM], v: 3.4 },
  ]);
  if (T > z.brennt && T < z.fertig + 20)
    m.fuege('rauch', { x: 78, y: M, z: 23.9, breite: 3, hoehe: 30 * min(1, (T - z.brennt) / 6) });
  // Die Brüder stehen östlich des Altars; danach gehen sie hinein und verneigen sich (7:1), dann auf die Stufen (7:2).
  reihe(24, (i) => {
    const ost = [167.4 + (i % 2) * 2, 34 + floor(i / 2) * 5.2],
      spur = ((i % 5) - 2) * 1.1,
      gruppe = floor(i / 12),
      k = i % 12,
      innen = [81.6 + (k % 3) * 2.4, [59.8, 65, 70, 75][floor(k / 3)]],
      steht = [113.2 + (i < 12 ? 0 : 2.6), M - 21 + (i % 12) * 2.9],
      ab = z.zug - 14 + i * 0.4;
    const hin = [VOR_KAMMER, [170.6, 124 - (i % 3)], [170.6, ost[1]], ost];
    if (!segenBis) {
      zeige(3490 + i, ab, Infinity, KAMMER, [
        { w: hin, v: 3.6 },
        { b: z.brennt, d: WEST, min: 0 },
        { b: z.fertig + 2 + i * 0.3, d: WEST, clip: 'Pray' },
        { w: [...hin.slice(1, -1).reverse(), VOR_KAMMER, KAMMER] },
      ]);
      return;
    }
    zeige(3490 + i, ab, Infinity, KAMMER, [
      { w: hin, v: 3.6 },
      { b: z.brennt, d: WEST, min: 0 },
      { b: weiter + (k % 6) * 0.5 + gruppe * 9, d: WEST, clip: 'Pray' },
      {
        w: [
          [170.6, ost[1]],
          [170.6, 57 - gruppe],
          [131.6, 57 - gruppe],
          [131, M + spur],
          [111, M + spur],
          [82.8, M + spur],
          [82.8, innen[1]],
          innen,
        ],
        v: 3.4,
      },
      { h: 6, min: 4, d: WEST, clip: 'Prostrate' },
      { h: 1, d: WEST },
      {
        w: [
          [82.8, innen[1]],
          [82.8, M - spur],
          [109, M - spur],
          [113.2, max(M - 8, min(M + 8, steht[1]))],
          [113.4, steht[1]],
          steht,
        ],
        v: 3,
      },
      { b: segenAb, d: OST },
      { b: segenBis, d: OST, clip: 'Bless' }, // ein Segen, die Hände über dem Haupt (7:2)
      { h: 1 + (i % 4) * 0.6, d: OST },
      { w: [[131.6, steht[1]], [131.6, 100], ...ZUR_KAMMER] },
    ]);
  });
}

// ---------- Gesang (Tamid 7:3–4; Sukka 5:5; Arachin 2:3–6) ----------
/**
 * Zeitplan: Tekia, Terua, Tekia vom Marmortisch; die Bläser treten neben Ben Arza; der Segan schwenkt das Tuch, das
 * Becken schlägt, der Kohen gießt den Wein, die Levi’im singen; nach jedem von drei Abschnitten eine Tekia, und das Volk
 * wirft sich nieder. Drei mal drei Töne sind die neun des Tamid. Länge der Abschnitte: Annahme.
 */
function gesangZeiten(a, D, abschnitte = 3) {
  const blasen = a,
    los = a + 8,
    singen = los + (D > 300 ? 42 : 23),
    lang = max(9, min(75, (D - (singen - a) - 24) / abschnitte - 11)),
    teile = [];
  for (let i = 0; i < abschnitte; i++) teile.push([singen + i * (lang + 11), singen + i * (lang + 11) + lang]);
  return { blasen, los, singen, teile, ende: teile.at(-1)[1] + 11 };
}
const morgenlied = ({ a, D }) => gesangZeiten(a + (D > 300 ? 25 : 12), D);
/**
 * Uhrzeit in Stunden, zu der an diesem Tag beim Gesang des Morgens zum ersten Mal geblasen wird, wenn die Zeit in Echtzeit
 * vergeht; an Jom Kippur die Zeit, zu der man beim ersten Bekenntnis zum ersten Mal den Namen hört. null, wenn der Tag keines von beiden hat
 */
export function tekiaZeit(iso) {
  const liste = dienste(iso),
    i = liste.findIndex((e) => e.type === 'gadol' && /Vidui 1/.test(e.desc)),
    k = liste.findIndex((e) => /Shir shel Yom/.test(e.title));
  // Vorher geht der Kohen Gadol zur zweiten Tewila, kleidet sich weiß und kommt zum Stier (festlauf.js, 3).
  if (i >= 0) return liste[i].h + 107 / 3600;
  if (k < 0) return null;
  const a = liste[k].h * 3600;
  return morgenlied({ a, D: (liste[k + 1]?.h ?? 24) * 3600 - a }).teile[0][1] / 3600;
}
function gesang(g) {
  if (T < g.blasen - 45 || T > g.ende + 45) return;
  const pausen = g.teile.flatMap(([, e]) => [
    { b: e, d: WEST, starr: true },
    { h: 4.5, min: 4.5, d: WEST, clip: 'Trumpet' },
  ]);
  for (const i of [0, 1])
    zeige(3600 + i, g.blasen - 26 + i, Infinity, KAMMER, [
      { w: [VOR_KAMMER, [134.6 - i, 123], [134.6, 109]], v: 3.2, prop: 'chazozra' },
      { w: [[138.6 - i * 2.2, 109]], v: 2, hub: 2 },
      { b: g.blasen, d: OST, hub: 2 },
      { b: g.los, d: OST, clip: 'Trumpet', hub: 2 },
      { w: [[134.6, 109]], v: 2.4 },
      {
        w: [
          [134.6, 123],
          [160, 128],
          [170.8, 125],
          [170.8, 74],
          [171.3, i ? 71.5 : 68.7],
        ],
        v: 3,
      },
      ...pausen,
      { h: 6, d: WEST },
      { w: [[170.8, 76], [170.8, 125], VOR_KAMMER, KAMMER] },
    ]);
  // Der Segan auf dem Umgang am Horn mit den Tüchern, der Gießende am südwestlichen Horn (links hinauf und auf demselben
  // Weg zurück, Sewachim 6:3)
  zeige(3604, g.singen - 45, Infinity, KAMMER, [
    { w: [VOR_KAMMER, [147, 126], [147, 96], [141, 90.2]], prop: 'sudar', v: 3 },
    { b: g.singen - 1, d: SUED + 0.4 },
    { h: 4, min: 4, d: OST, clip: 'Wave' },
    { b: g.teile[0][1], d: OST },
    { w: [[145, 92], [145, 126], ...HEIM] },
  ]);
  zeige(3605, g.singen - 41, Infinity, KAMMER, [
    { w: [VOR_KAMMER, [143, 126], [143, 96], [139, 90.4], [136.6, 90.2]], prop: 'gefaess', v: 3 },
    { b: g.singen, d: WEST },
    { h: 14, min: 9, d: WEST, clip: 'Work', n: 'giesst' },
    { h: 8, min: 3, d: WEST },
    { w: [[139, 90.4], [143, 96], [143, 126], ...HEIM] },
  ]);
  for (const [, e] of g.teile) if (T > e + 1 && T < e + 11) verneige(max(0.001, min(0.999, (T - e - 1) / 10)));
}
const LEVITUER = [192.4, 89.6], // Kammern unter Esrat Jisrael, zur Esrat Naschim offen: dort liegen die Instrumente (Middot 2:6)
  LEVITUER_N = [192.4, 46.25];
/** Zwölf Sänger und zwölf Instrumente: Sie kommen auf den Klang der Magrefa (Tamid 5:6) und bleiben bis zum letzten Lied. */
function leviim(ab, bis, lieder, chalil) {
  if (T < ab || T > bis + 90) return;
  const singt = lieder.some((g) => g.teile.some(([a, e]) => T >= a && T < e)),
    steht = (instrument, clip) => ({ b: bis, d: WEST, ...(singt ? (instrument ? { instrument } : { clip }) : {}) });
  const platz = (id, i, x, y, instrument) => {
    const nord = y < M,
      tuer = nord ? LEVITUER_N : LEVITUER,
      hin = [
        nord ? [197.4, 46.25] : [197.4, 90],
        [207, nord ? 57 : 77],
        [205, M + (nord ? -2 : 2)],
        [186, M + (nord ? -1.5 : 1.5)],
        [177.2, M + (nord ? -1.5 : 1.5)],
        [177.2, y],
        [x, y],
      ];
    zeige(
      id,
      ab + (i % 12) * 0.75,
      Infinity,
      tuer,
      [
        { w: hin, v: 3, prop: instrument },
        steht(instrument, 'Sing'),
        { h: (i % 12) * 0.8, d: WEST },
        { w: [...hin.slice(0, -1).reverse(), tuer] },
      ],
      { role: instrument ? (singt ? 'musician' : 'levi') : 'singer' },
    );
  };
  reihe(12, (i) => platz(3000 + i, i, 174.4, M - 14.3 + i * 2.6));
  reihe(12, (i) => platz(3020 + i, i + 0.4, 172.8, M - 13 + i * 2.6, w.instrumente[i]));
  if (chalil) reihe(2, (i) => platz(3040 + i, i + 12, 171, M - 2 + i * 4, 'chalil'));
}

// ---------- Glieder auf den Altar ----------
/** Neun nehmen die Glieder von der Rampe, steigen rechts hinauf und legen sie ins Feuer (Tamid 7:3; Joma 2:4–5). */
function glieder(a, bis, n = 9, id = 3580, takt = 1.6) {
  if (T < a || T > bis + 60) return;
  reihe(n, (i) =>
    zeige(id + i, a + i * takt, bis, KAMMER, [
      { w: [VOR_KAMMER, [146.4, 126.5], [146.4, 119 - (i % 9) * 1.2]] },
      { h: 2, min: 1, d: WEST, clip: 'Work' },
      {
        w: [
          [152.8, 106],
          [152.8, 88],
          [i % 2 ? 151.4 : 152.4, i % 2 ? 74 : 81.6],
        ],
        prop: 'gefaess',
      },
      { h: 4, min: 2, d: i % 2 ? OST : OST + 0.6, clip: 'Work', prop: undefined, n: 'feuer' },
      { w: [[151.6, 83], [146.5, 90.4], ...HINAB, ...HEIM] },
    ]),
  );
}

// ---------- Der Tag über ----------
/** Pilger kommen rechts herein, gehen herum und verlassen den Berg links; Trauernde andersherum (Middot 2:2). */
function pilger(ab, bis, n) {
  if (T < ab || T > bis) return;
  const l = laenge([CHULDA_O, ...HEREIN, ...HERUM]),
    dauer = l / 2.45,
    takt = dauer / n;
  strom(ab, bis, takt, dauer, (j, t0) => {
    const i = j % (n + 6);
    zeige(2000 + i, t0, bis, CHULDA_O, [{ w: spur([...HEREIN, ...HERUM], i), v: 2.55 + ((i * 3) % 5) * 0.1 }], {
      role: 'visitor',
      frau: i % 3 === 1,
    });
  });
  strom(ab + 60, bis, 300, l / 1.9, (j, t0) =>
    zeige(
      2300 + (j % 5),
      t0,
      bis,
      CHULDA_W,
      [{ w: [...HERUM.slice(0, -1).reverse(), ...[...HEREIN].reverse(), CHULDA_O], v: 1.95 }],
      {
        role: 'visitor',
        gewand: '#6d645a',
        frau: false,
      },
    ),
  );
}
/** Anschei Maamad und Beter: Sie kommen durch das Osttor, bleiben eine Weile und gehen wieder (Taanit 4:2; Middot 2:5–6). */
function volk(ab, bis, feier) {
  if (T < ab || T > bis) return;
  const besuch = (id, i, x, y, ort, haltung, o) => {
    // Jeder Platz wird nacheinander von verschiedenen Besuchern eingenommen; dazwischen bleibt er eine Weile leer.
    const quer = ((i * 7) % 5) - 2,
      hin = [
        ...spur(HEREIN, i),
        ...INS_OSTTOR.slice(0, ort.length > 1 ? 5 : 3).map(([a, b]) => [a, b + quer * 0.9]),
        ...ort,
        [x, y],
      ],
      raus =
        i % 2
          ? [...hin.slice(4, -1).reverse(), [366, 60], [366, -78], [-62, -78], [-62, 73], [-94, 73], [-97, 69], KIPONOS]
          : [...hin.slice(4, -1).reverse(), ...spur(HERUM, i)],
      dauerHin = laenge([CHULDA_O, ...hin]) / 2.8,
      dauerRaus = laenge([[x, y], ...raus]) / 2.7,
      bleibt = 700 + zufall(i, 8) * 1500,
      pause = 40 + zufall(i, 9) * 200,
      takt = dauerHin + bleibt + dauerRaus + pause,
      a0 = ab + i * (i % 2 ? 4.5 : 7);
    if (T < a0) return;
    const nr = floor((T - a0) / takt),
      a = a0 + nr * takt,
      weg = min(a + dauerHin + bleibt, bis - dauerRaus - 5);
    if (weg < a + dauerHin + 20) return;
    const p = stelle(
      planen(
        CHULDA_O,
        [
          { w: hin, v: 2.8 },
          { b: weg, d: WEST, da: true },
          { w: raus, v: 2.7 },
        ],
        a,
      ),
      T,
    );
    if (!p) return;
    if (p.s.da) haltung(p, id + nr);
    // Bei jedem zweiten Besuch kommt ein anderer
    male(id + (nr % 2) * 60, p, { role: 'visitor', ...o });
  };
  const n = feier ? 44 : 18;
  reihe(n, (i) => {
    const y = 8 + (((i * 41) % 119) + (i % 3) * 0.7),
      x = 178.5 + (i % 3) * 3;
    if (y > 37 && y < 50 && x > 180) return;
    if (y > 85 && y < 98 && x > 180) return;
    besuch(
      2400 + i,
      i,
      x,
      y,
      [
        [189, M],
        [184, M],
        [180, M + (y < M ? -1 : 1)],
        [180, y],
      ],
      (p, k) => {
        if (verneige()) p.s = { ...p.s, clip: 'Prostrate', phase: verneige() };
        else if (zufall(k, floor(T / (25 + (i % 5) * 6))) < 0.55) p.s = { ...p.s, clip: 'Pray' };
      },
      { frau: false },
    );
  });
  reihe(feier ? 46 : 20, (i) => {
    const x = 214 + ((i * 37) % 100),
      y = 46 + ((i * 23) % 43);
    if (Math.hypot(x - 192, y - M) < 22 || (x > 314 && Math.abs(y - M) > 4)) return;
    besuch(
      2600 + i,
      i + 3,
      x,
      y,
      [[x + 7, M + ((i % 5) - 2) * 0.9]].slice(0, x > 312 ? 0 : 1),
      (p, k) => {
        if (i % 4 && zufall(k, floor(T / (30 + (i % 4) * 7))) < 0.3) p.s = { ...p.s, clip: 'Pray' };
        else if (i % 4 === 0) {
          // einige gehen in der Esrat Naschim ein paar Schritte
          const takt = 60 + i,
            nr = floor(p.vor / takt),
            t0 = T - p.vor + nr * takt;
          if (t0 + takt > T - p.vor + p.dauer) return;
          const g = stelle(
            planen(
              [x, y],
              [
                { h: 12, d: WEST },
                { w: [[x + 9, y + 2]], v: 1.9 },
                { r: 1, d: -0.6 },
                { w: [[x, y]], v: 1.9 },
                { h: 6, d: WEST },
              ],
              t0,
              t0 + takt,
            ),
            T,
          );
          if (g) Object.assign(p, { x: g.x, y: g.y, d: g.d, geht: g.geht });
        }
      },
      { frau: i % 2 === 0 },
    );
  });
}
/** Kohanim unterwegs mit Holz und Geräten; der Betrieb zwischen den Diensten ist Annahme (Rambam, Temidin 6:3: Gang mit Holz). */
function gaenge(ab, bis, takt = 55) {
  const wege = [
    [
      GERAETE,
      [
        { w: [VOR_GERAETE, [126, 126], [125.2, 105.4]], prop: undefined },
        { h: 8, d: WEST, clip: 'Work' },
        { w: [[131, 118], ...HEIM] },
      ],
    ],
    [
      KAMMER,
      [
        { w: [VOR_KAMMER, VOR_HOLZ] },
        { h: 3, d: SUED, clip: 'Work' },
        { w: [[140, 128.5], ...HINAUF, [152.6, 88], [152.4, 80.6]], prop: 'holz' },
        { h: 6, d: OST, clip: 'Work', prop: undefined },
        { w: [[147, 90.4], ...HINAB, ...HEIM] },
      ],
    ],
    [
      MOKED,
      [
        { w: [VOR_MOKED, [110, 7], [126.4, 15], [126.4, 28], [139, 28]], prop: 'gefaess' },
        { h: 22, d: NORD, clip: 'Work' },
        { w: [[166, 28], [170.4, 31], [170.4, 124], VOR_KAMMER, KAMMER] },
      ],
    ],
    [
      KAMMER,
      [
        { w: [VOR_KAMMER, [136, 122], [137.4, 116.6]] },
        { h: 9, d: NORD, clip: 'Work' },
        { w: [[133, 121], VOR_GERAETE, GERAETE], prop: 'gefaess' },
      ],
    ],
  ];
  strom(ab, bis, takt, 130, (j, t0) => {
    const [von, schritte] = wege[floor(zufall(j, 21) * 4)];
    zeige(3200 + (j % 8), t0, bis, von, schritte);
  });
}
/**
 * Private Korbanot (Pesachim 5; Kelim 1:8; Sewachim 5): Der Besitzer bringt sein Tier durch das Nordtor, legt die Hände auf
 * und tritt zurück – zur Semicha, Schechita und Tenufa darf er in den Hof der Kohanim. Kohanim umstehen das Tier; einer
 * trägt das Gefäß zu zwei Ecken, die anderen bringen die Teile zum Feuer. Alle paar Minuten eines, Abstand: Annahme.
 */
function korbanJachid(ab, bis) {
  const takt = 185;
  strom(ab, bis, takt, 330, (j, t0) => {
    const id = 3700 + (j % 3) * 10,
      art = ['sheep', 'cattle', 'goat'][j % 3],
      rx = 142.1 + ((j * 2) % 3) * 4.6,
      ry = 37.5 + ((j * 5) % 3) * 6,
      hin = [
        [80, 7],
        [118, 8],
        [126.4, 16],
        [126.4, 28 + (j % 2)],
        [rx - 5, 28 + (j % 2)],
      ],
      zu = t0 + 82;
    zeigeTier(art, 10 + (j % 3), t0, zu + 7, KORBANTOR, [
      { w: [...hin, [rx, ry]], v: 2.3 },
      { b: zu + 7, d: SUED },
    ]);
    zeige(
      id,
      t0 + 1.3,
      bis,
      KORBANTOR,
      [
        { w: [...hin, [rx - 2.2, ry - 1.2]], v: 2.3 },
        { b: t0 + 60, d: OST },
        { h: 14, d: OST + 0.4, clip: 'Work', n: 'semicha' },
        { w: [[rx - 5, ry - 3]], v: 1.8 },
        { h: 26, d: OST + 0.5 },
        { w: [...hin.reverse(), KORBANTOR] },
      ],
      { role: 'visitor', frau: false },
    );
    [
      [1.9, 0, WEST],
      [0.2, 2, NORD],
      [0.3, -2, SUED],
      [-1.9, 0.5, OST],
    ].forEach(([dx, dy, d], i) => {
      const da = {
          w: [VOR_KAMMER, [170.4, 124], [170.4, 27.6], [rx + 4 + i, 28], [rx + dx * 1.9, ry + dy * 1.9]],
          prop: i === 1 ? 'gefaess' : undefined,
        },
        nah = [
          { b: zu - 3, d },
          { w: [[rx + dx, ry + dy]], v: 1.6 },
          { b: zu + 9 + i, d },
        ];
      if (i === 1)
        zeige(id + 1, t0 + 2, bis, KAMMER, [
          da,
          ...nah,
          {
            w: [
              [rx, 55],
              [167, 57.6],
            ],
          },
          { h: 5, d: -0.8 },
          {
            w: [
              [152, 56.8],
              [131.6, 56.8],
              [131.4, 95],
            ],
          },
          { h: 5, d: OST - 0.6 },
          {
            w: [
              [132, 112],
              [133, 118],
              [137.5, 116.6],
            ],
          },
          { h: 3, d: NORD, clip: 'Work', prop: undefined },
          { w: [[134, 122], ...HEIM] },
        ]);
      else
        zeige(id + 2 + i, t0 + 2 + i * 1.5, bis, KAMMER, [
          da,
          ...nah,
          {
            w: [
              [rx + 2, 28],
              [134.5 + i * 9, 26.3],
            ],
          },
          { h: 34 + i * 6, d: NORD, clip: 'Work' },
          {
            w: [[166, 28], [170.4, 31], [170.4, 124], [160, 126.4], ...HINAUF, [152.6, 88], [152.2, 81 - i * 2]],
            prop: 'gefaess',
          },
          { h: 4, d: OST, clip: 'Work', prop: undefined },
          { w: [[147, 90.4], ...HINAB, ...HEIM] },
        ]);
    });
  });
}
/** Holz aus der Lischkat HaEzim in der Esrat Naschim (Middot 2:5) zur Kammer neben Nikanor; Modellablauf. */
function holzarbeit(ab, bis) {
  const tuer = [183, 43.5],
    hin = [
      [180.2, 43.5],
      [180.2, M - 2],
      [189, M - 2],
      [205, M - 2],
      [270, 50],
      [282, 33],
      [290, 31],
      [298, 22 - 4],
    ],
    lang = 380;
  reihe(8, (i) => {
    const a = ab + i * 26;
    if (T < a) return;
    const nr = floor((T - a) / lang);
    if (a + (nr + 1) * lang > bis) return;
    zeige(
      3750 + i,
      a + nr * lang,
      a + (nr + 1) * lang,
      tuer,
      [
        { w: [...hin.slice(0, -1), [298.6, 15 + (i % 4) * 2.6]] },
        { r: 1, h: 20, d: OST, clip: 'Work' },
        { h: 2, d: OST },
        { w: [...hin.slice(0, -1).reverse(), tuer], prop: i % 3 ? 'holz' : 'korb', v: 2.5 },
        { h: 8, fern: true },
      ],
      { role: 'worker' },
    );
  });
}
/** Tore schließen: Ben Gever mit den Schlüsseln geht die Tore ab, zuletzt schließt er von innen (Schekalim 5:1; Middot 1:9). */
function torschluss({ a, D }) {
  const halt = (d) => ({ h: 7, min: 3, d, clip: 'Work' });
  zeige(3790, a + 3, a + min(D, 600), MOKED, [
    { w: [VOR_MOKED, [80, 3]] },
    halt(NORD),
    {
      w: [
        [80, 7],
        [122, 7],
        [122, 3],
      ],
    },
    halt(NORD),
    {
      w: [
        [122, 8],
        [160, 5.6],
        [170.4, 9],
        [170.4, 64],
        [180, M],
        [184.6, M],
      ],
    },
    halt(OST),
    {
      w: [
        [180, M],
        [170.4, 72],
        [170.4, 124],
        [164, 129],
        [122, 129],
        [122, 132.6],
      ],
    },
    halt(SUED),
    {
      w: [
        [118, 129],
        [80, 129],
        [80, 132.6],
      ],
    },
    halt(SUED),
    {
      w: [
        [76, 129],
        [40, 129],
        [40, 132.6],
      ],
    },
    halt(SUED),
    { w: [[36, 129], [5, 127], [5, 8], VOR_MOKED, MOKED] },
  ]);
}

// ---------- Der ganze Tag ----------
/** Los, Terumat HaDeschen und Holz; höchstens so viele Sekunden für das Holz */
function morgendienst(t, laengstens = Infinity) {
  if (WACHT.kohen) return;
  ersterPayis(t.such(/Payis 1/));
  const { a, D } = t.such(/Sidur Ma.aracha/),
    e = a + min(D, laengstens),
    { plan, unten } = terumatHaDeschen(t.such(/Terumat HaDeshen$/));
  if (T >= plan.ab) male(3500, stelle(plan, T));
  if (T > unten && T < e) m.ellipsoid(158, 113.4, 16, 0.55, 0.55, 0.3, '#6e655c', 9, 5); // die Kohlen auf dem Boden, drei Tefachim von der Rampe
  brueder(unten, e - 2);
  holz({ a, D: e - a });
}
function regulaererTag(t, feier) {
  const S = {
      payis2: t.such(/Payis 2/),
      bringen: t.such(/Bringen des Tamid/),
      barkai: t.such(/Barkai/),
      dischun: t.such(/Dishun Mizbe.ach HaPnimi/),
      schechita: t.such(/Shechitat HaTamid/),
      lampen: t.such(/Hatavat 2/),
      schma: t.such(/Kriat Shma/),
      payis3: t.such(/Payis 3/),
      ketoret: t.such(/^Haktarat Ketoret/),
      segen: t.such(/Birkat Kohanim/),
      evarim: t.such(/Evarim, Minchat/),
      schir: t.such(/Shir shel Yom/),
      musaf: t.such(/^Musaf/),
      jachid: t.such(/Korbanot Yachid/),
      lischkot: t.such(/Lishkot & Werk/),
      nachm: t.such(/Tamid · Nachmittag/),
      darbringung: t.such(/Darbringung · Nachmittag/),
      abend: t.such(/Ketoret & Menora/),
    },
    { shabbat, yomTov } = tagesplan(t.iso).fest;

  // Morgen
  // An den Wallfahrtsfesten liegt das Entaschen Stunden vor dem Morgen; das Holz ist dann längst geordnet, und einer schürt.
  const frueh = t.such(/Sidur Ma.aracha/).D > f;
  morgendienst(t, frueh ? 0.4 * f : undefined);
  payis(
    S.payis2.a,
    S.payis2.a + min(34, S.payis2.D * 0.2),
    S.payis2.a + min(170, S.payis2.D * 0.75),
    S.payis2.e,
    'Payis',
    22,
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  );
  geraete(S.bringen);
  const teil = S.lampen.a + max(S.lampen.D * 0.6, S.lampen.D - 330);
  tamid(
    S.bringen.a + S.bringen.D * 0.45,
    S.schechita.a + min(20, S.schechita.D * 0.08),
    teil,
    S.schma.a + 8,
    'nw',
    !shabbat,
  );
  barkai(S.barkai);
  dischun(S.dischun.a, S.dischun.D);
  lampen(S.lampen.a, S.lampen.D * 0.9);
  schma(S.schma);
  payis(
    S.payis3.a,
    S.payis3.a + min(30, S.payis3.D * 0.22),
    S.payis3.a + min(110, S.payis3.D * 0.6),
    S.payis3.e,
    'Payis',
  );

  // Ketoret, Segen, Glieder, Gesang
  const K = ketoretZeiten(S.ketoret.a, S.ketoret.D, min(85, 50 + S.ketoret.D * 0.05)),
    weiter = max(K.fertig + 4, S.segen.a - 70),
    segenAb = max(S.segen.a + 12, weiter + (S.segen.D > 200 ? 100 : 46)),
    segenBis = segenAb + min(60, max(14, S.segen.D * 0.2));
  ketoret(K, { weiter, segenAb, segenBis });
  const evarimAb = max(S.evarim.a, segenBis + 8);
  glieder(evarimAb, evarimAb + max(60, min(240, S.evarim.D * 0.8)));
  const lied = morgenlied(S.schir),
    lieder = [lied];
  let frei = lied.ende; // ab hier ist der Hof für anderes frei
  if (S.musaf) {
    // Glieder des Musaf (Rambam, Temidin 6:3), danach Weinguss mit Gesang (Rosch HaSchana 31a)
    const { a, D } = S.musaf,
      zuege = max(1, min(4, floor((D - 160) / 150)));
    reihe(zuege, (k) => glieder(a + 6 + k * 130, a + 6 + k * 130 + 120, 11, 3580 + k * 12));
    const g = gesangZeiten(max(a + D * 0.5, a + zuege * 130 + 10), D * 0.5);
    lieder.push(g);
    frei = g.ende;
  }
  lieder.forEach(gesang);
  const chalil = w.chalil;
  leviim(K.zug - 2, frei + 3, lieder, chalil);

  // Tag
  const mittag = S.nachm.a - 300;
  gaenge(frei + 30, S.nachm.a - 5);
  if (!shabbat) korbanJachid(max(S.jachid.a, frei + 40), S.nachm.a); // Private Korbanot verdrängen den Schabbat nicht (Temura 2:1)
  if (S.lischkot) holzarbeit(S.lischkot.a, mittag);

  const pessach = t.alle(/^Korban Pesach/); // schließt an das Ketoret des Nachmittags an
  // Nachmittag: wie am Morgen, ohne Lose, Entaschen und Holzordnung (Rambam, Temidin 6:11)
  const holen = S.nachm.a - min(260, 60 + S.nachm.D * 0.06),
    teil2 = S.nachm.a + max(S.nachm.D * 0.5, S.nachm.D - 420);
  tamid(holen, S.nachm.a + 12, teil2, S.darbringung.a - 4, 'no', false);
  const zug2 = S.darbringung.a + 1;
  glieder(zug2, zug2 + max(56, S.darbringung.D * 0.9));
  // Ketoret zwischen Gliedern und Weinguss (Joma 3:5), dazu die Lampen (Schemot 30:8)
  const DA = min(S.abend.D, 900),
    K2 = ketoretZeiten(S.abend.a + (DA > 300 ? 20 : 34), DA > 300 ? min(720, DA - 40) : 90, 60);
  ketoret(K2, { weiter: K2.fertig });
  lampen(K2.fertig + 18, 150, 3486);
  const platz = S.abend.D - (K2.fertig - S.abend.a),
    lied2 = platz > 150 ? gesangZeiten(K2.fertig + (platz > 700 ? 130 : 40), min(420, platz - 40)) : null;
  if (lied2) {
    gesang(lied2);
    if (!pessach.length) leviim(K2.zug - 2, lied2.ende + 3, [lied2], chalil);
  }
  if (pessach.length) {
    const hallel = korbanPessach(pessach, t.nacht - 30);
    leviim(lied2 ? K2.zug - 2 : pessach[0].a - 45, hallel.bis, lied2 ? [lied2, hallel] : [hallel], chalil);
  }

  // Schabbat, Feste, besondere Tage
  const { heb, fest } = tagesplan(t.iso),
    tu = (r, fn) => {
      const d = t.such(r);
      if (d) fn(d);
    };
  tu(/Lechem HaPanim ·/, lechemHaPanim);
  tu(/Mishmar-Wechsel/, mischmarWechsel);
  tu(/Nisuch HaMayim/, nisuchHaMajim);
  tu(/^Arava/, (d) => arawa(d, heb.day === 21 ? 7 : 1));
  tu(/Minchat HaOmer/, omer);
  tu(/^Shtei HaLechem/, schteiHaLechem);
  tu(/Kelim · Tevila/, (d) => kelimTewila(d.a, mittag));
  tu(/Kalkpflege/, (d) => kalkpflege(d.a, S.nachm.a - 25));
  tu(/Kurban Etzim/, (d) => holzspende(d.a, S.nachm.a));
  tu(/Shekalim · Sammlung/, (d) => schekalim(d.a, S.nachm.a));
  tu(/Terumat HaLishka/, (d) => terumatHaLischka(d.a, S.nachm.a - 25));

  // Feuer: die ganze Zeit außer beim Entaschen und während des Ketoret
  feuerdienst(frueh ? t.such(/Sidur Ma.aracha/).a + 0.4 * f + 5 : S.payis2.a + 5, K.brennt - 45);
  feuerdienst(segenBis, K2.brennt - 45);
  pilger(t.licht, t.nacht, feier ? 120 : 64);
  volk(t.licht, t.nacht, feier || yomTov);
  return { S, feuerAb: lied2 ? lied2.ende : K2.fertig + 20, frei, chalil };
}

/** Zeichnet alles, was zu dieser Uhrzeit geschieht. zeug: Zeichenwerkzeuge aus dienst.js; uhr: { iso, h, speed }. */
export function baueTageslauf(zeug, uhr, liste) {
  beginne(zeug, uhr);
  kammern = zeug.kammern;
  const heute = tagVon(uhr.iso, liste, 0),
    gestern = tagVon(addDays(uhr.iso, -1), dienste(addDays(uhr.iso, -1)), -24 * f),
    morgen = tagVon(addDays(uhr.iso, 1), dienste(addDays(uhr.iso, 1)), 24 * f);
  let feuerAb = heute.nacht;
  if (heute.jk) {
    // Los, Entaschen und Holz ab Mitternacht wie an jedem Tag (Joma 1:8; Rambam, Awodat Jom HaKippurim 4:1)
    morgendienst(heute, 0.4 * f);
    jomKippur(heute, zeug.kammern !== 'rambam');
    pilger(heute.licht, heute.nacht, 120);
    volk(heute.licht, heute.nacht, true);
  } else ({ feuerAb } = regulaererTag(heute, zeug.feier));
  for (const [abend, frueh] of [
    [gestern, heute],
    [heute, morgen],
  ]) {
    const simcha = abend.such(/Simchat Beit/);
    if (simcha) simchaNacht(simcha, frueh.erster);
    if (T < abend.nacht || T > frueh.licht + 400) continue;
    nachtwache(abend.nacht, frueh.licht);
  }
  if (T > heute.nacht) torschluss(heute.such(/Tore & Nacht/));
  // Am Jom Kippur dient von der ersten Tewila an nur noch der Kohen Gadol (Rambam, Awodat Jom HaKippurim 1:2)
  const glutBis = (t) => t.such(/Terumat HaDeshen$/).a - 10;
  if (heute.jk) feuerdienst(heute.such(/Sidur Ma.aracha/).a + 0.4 * f + 5, heute.such(/^Tevila 1/).a);
  // Nachts brennt es weiter: Glieder und Fette vom Abend (Berachot 1:1; Tamid 2:1), bis zum Entaschen
  feuerdienst(gestern.nacht, glutBis(heute), 3104);
  feuerdienst(feuerAb, heute.nacht + 20);
  feuerdienst(heute.nacht, glutBis(morgen), 3104);
}
