// Der Dienst in wirklicher Zeit (Stufen Echtzeit und Ruhig): Jede Handlung beginnt, geschieht in der Reihenfolge der
// Mischna einmal und geht in Ruhe über. Reine Funktion der Uhrzeit, ohne gespeicherten Zustand.
//
// Belegt sind Ort, Reihenfolge und Zahl der Dienenden (Stelle jeweils am Abschnitt). ANNAHME sind überall: die Dauer der
// einzelnen Handlungen, die genauen Wege, aus welcher Kammer jemand kommt und wohin er danach geht. Schechita und
// Blutdienst geschehen wirklich, wie die Mischna sie beschreibt; Orte und Zeichnung stehen in blutdienst.js.
import { gaeste } from './gaeste.js';
import { addDays, mussafVon, tagesplan } from '../simulation/kalender.js';
import { schedule, sunlight } from '../simulation/tagesablauf.js';
import {
  holzspende,
  kalkpflege,
  kelimTewila,
  lechemHaPanim,
  mischmarWechsel,
  schekalim,
  schalenBrennen,
  terumatHaLischka,
} from './festlauf.js';
import {
  VOR_DEM_LIED,
  arawa,
  arawaEnde,
  festtoene,
  fassFuellen,
  fassplan,
  nisuchHaMajim,
  rufeVorSchabbat,
  schalenwein,
  simchaNacht,
  wasserplan,
} from './sukkot.js';
import {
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
} from './szene.js';
import { GASIT } from './kammern.js';
import { PUNKT } from './kedusha.js';
import { lage } from './geraetelage.js';
import { ALTAR } from './masse.js';
import { FLUEGELZEIT, hahnenruf, nikanorHeute, torzeiten } from './torzeiten.js';
import { WACHT } from './wacht.js';
import { DABEI } from '../kern/rollen/zug.js';
import { schemel } from '../scene/schemel.js';
import {
  SCHALEN,
  amBoden,
  GLIEDER,
  HAKEN,
  WEINORT,
  amRing,
  aufDerRampe,
  blickZu,
  glied,
  rampenglieder,
} from './blutdienst.js';
import {
  FELL_AB,
  KEULEN_AB,
  M_BODEN,
  RING,
  WURF,
  GUSS,
  amHakenZerlegt,
  amRingLiegend,
  behalte,
  blutAmMisbeach,
  blutgang,
  getragen,
  restAmJesod,
  tischplatz,
  zumHaken,
} from './ringdienst.js';
import { weinguss } from './blutlehre.js';
import { blutAnHoernern, hoernergang, hornboden, kenJachid, minchaJachid } from './jachid.js';
import { istGeschnitten, zeigeFeld } from './feld.js';
import { RUNDEN, istAb, omerBrennt, omerMincha, omerNacht, omerSchnitt } from './omer.js';
import { brotopfer, omerlamm, mussaf, mussafWein, mussafplan, weindauer } from './mussaf.js';
import { RUNDEN as FESTRUNDEN, backeBrote, bikkurimZug, bikkurimzeiten, schteHaLechem } from './schawuot.js';
import { SCHOFAR_RUNDE, schofarEnde, schofarblasen } from './neujahr.js';
import { jomKippur, kippurlieder, kippurplan } from './kippur.js';
import { korbanPessach } from './pessach.js';
import { siegelkasse } from './siegel.js';
import { werkgang, werkstatt } from './ketoretwerk.js';
import { WERKER } from '../daten/ketoret.js';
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
const RUFE = /^(Erev Shabbat|Millui HeChavit) ·/;
function tagVon(iso, liste, v) {
  // Die Rufe am Rüsttag des Schabbat kommen von der Mauer, das Fass füllt man am Schiloach: Beides kürzt keinen Dienst im Hof.
  const ab = (ev) => ev?.anfang ?? ev?.h ?? 24,
    folgt = (i) => ab(liste.slice(i + 1).find((ev) => !RUFE.test(ev.title))),
    z = liste.map((ev, i) => ({ ev, a: ab(ev) * f + v, e: folgt(i) * f + v }));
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
export { WACHT };
const CHEL_S = 162.5; // zwischen den Stufen der Kammern und dem Soreg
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
    weit: 0,
    von: [40, 138],
    weg: [
      [40, CHEL_S],
      [-11, CHEL_S],
      [-12.5, M + 6],
      [-12.5, M + 1],
    ],
  }, // hinter dem Kapporet
  {
    p: [DABEI.x, DABEI.y],
    d: DABEI.d,
    weit: 0,
    sitzt: true,
    von: [40, 138],
    weg: [
      [40, CHEL_S],
      [-11, CHEL_S],
    ],
  }, // am Parbar einer zur Gesellschaft (Tamid 27a); welcher Posten das ist, sagt Raschi zu Sewachim 55b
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
  // min: Im allerletzten Augenblick rundet die Teilung sonst auf eine Runde zu viel.
  const nr = min(n - 1, floor((T - ab) / dauer)),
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
    if (WACHT.moked && q.von === MOKED) return;
    const weg = [...q.weg, q.p],
      von = q.von || q.p,
      dauer = laenge([von, ...weg]) / 2.8,
      p = stelle(
        planen(
          von,
          [
            { w: weg },
            { b: bis + (i % 5) * 1.5, d: q.d, posten: true, ...(q.sitzt && { clip: 'Sit' }) },
            { w: [...weg.slice(0, -1).reverse(), von] },
          ],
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
      if (gang && !q.z && !q.sitzt && !p.geht && Math.hypot(gang.x - p.x, gang.y - p.y) < 14)
        Object.assign(p, { d: Math.atan2(gang.x - p.x, gang.y - p.y), dauer: 0 });
    }
    if (q.sitzt && !p.geht) schemel(m, p.x, p.y, hoehe(p.x, p.y), p.d);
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
  if (WACHT.kohen || WACHT.moked || T < ab - 70 || T > bis + 30) return;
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
      { h: 5, min: 2, d: NORD, clip: 'Work' }, // die Pfanne liegt im Winkel zwischen Rampe und Altar, im Westen (geraete.js)
      {
        w: [
          [133, 104],
          [134, 123],
          [153, 126],
          [153, 92],
          [152, 82.6],
        ],
        prop: 'machta_leer',
        n: 'nimmt',
      },
      { h: 26, min: 6, d: OST + 0.5, clip: 'Stoke', n: 'oben' }, // räumt die Kohlen beiseite, nimmt von den innersten
      { w: [[146.5, 90.4], ...HINAB, [159.8, 126], [159.8, 113.6]], prop: 'machta' }, // wendet sich nach Norden, östlich der Rampe zehn Ellen
      { h: 9, min: 3, d: WEST, clip: 'Work', n: 'schuettet' }, // drei Tefachim von der Rampe
      {
        w: [
          [159.8, 126],
          [134, 123],
          [133, 104],
          [137, 97.4],
        ],
        prop: 'machta_leer',
      },
      { h: 3, min: 2, d: NORD, clip: 'Work', prop: undefined, n: 'legt' }, // zurück an ihren Platz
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
/** Nachmittags bringen zwei Kohanim je ein Scheit auf die große Maaracha, vor den Gliedern (Joma 2:5; 26b; Rambam, Temidin 2:2–3). */
function zweiScheite(a) {
  for (const i of [0, 1])
    zeige(3588 + i, a + i * 1.6, Infinity, KAMMER, [
      { w: [VOR_KAMMER, VOR_HOLZ], v: 4 },
      { h: 1.6, d: SUED, clip: 'Work' },
      { w: [[140, 128.5], ...HINAUF, [152.6, 88], [152.2, 74 + i * 2.6]], v: 3.4, prop: 'holz' }, // prettier-ignore
      { h: 6, d: OST, clip: 'Work', prop: undefined },
      { w: [[146.5, 90.4], ...HINAB, ...HEIM] },
    ]);
}
/** Dreiundneunzig silberne und goldene Geräte (Tamid 3:4) kommen auf den silbernen Tisch westlich der Rampe (Schekalim 6:4). */
function geraete({ a, D }) {
  reihe(8, (i) => {
    const ab = a + 4 + i * min(14, D / 40),
      plan = behalte(['geraete', ab, i].join(), () =>
        planen(
          GERAETE,
          [
            { w: [VOR_GERAETE, [132, 121], [136 + (i % 3) * 1.6, 116.6]], prop: i === 4 ? 'kaf' : 'gefaess' },
            { h: 4, min: 2, d: NORD, clip: 'Work', prop: undefined, n: 'stellt' },
            { w: [[132, 121], VOR_GERAETE, GERAETE] },
          ],
          ab,
          a + D,
        ),
      );
    male(3530 + i, stelle(plan, T));
    if (T > plan.zeit.stellt + 1) lage.tisch = max(lage.tisch, i + 1); // hier stehen sie bis zum Abend
  });
}
/** Abends kommen sie in die Kammer zurück, aus der man sie morgens holt (Annahme, aus Tamid 3:4). */
function geraeteHeim(ab) {
  reihe(8, (i) => {
    const plan = behalte(['heim', ab, i].join(), () =>
      planen(
        GERAETE,
        [
          { w: [VOR_GERAETE, [132, 121], [136 + (i % 3) * 1.6, 116.6]] },
          { h: 4, min: 2, d: NORD, clip: 'Work', n: 'nimmt' },
          { w: [[132, 121], VOR_GERAETE, GERAETE], prop: i === 3 ? 'kaf' : 'gefaess' },
        ],
        ab + i * 6,
      ),
    );
    male(3530 + i, stelle(plan, T));
    if (T > plan.zeit.nimmt + 3) lage.tisch = min(lage.tisch, 7 - i);
  });
}
/**
 * Der Weg des Tamid: aus der Lischkat HaTla’im im Beit HaMoked, getränkt aus goldenem Becher, geprüft bei Fackellicht
 * (Tamid 3:3–5); Schechita am Ring, Empfangen, Sprengen an zwei Ecken, »zwei, die vier sind«, der Rest auf den südlichen
 * Jesod (4:1; Sewachim 5:4). Erst danach wird enthäutet (4:2; Rambam, Maase HaKorbanot 5:18), am Haken, und an den Tischen
 * zerlegt; neun in einer Reihe legen die Glieder auf die untere Hälfte der Rampe im Westen, salzen sie und gehen zum Schma
 * (4:3). Zeiten: hin = Abholen, da = Schechita, teil = die Reihe geht zur Rampe, heim = alle in der Kammer; holt(i) = wann
 * das Glied i von der Rampe genommen wird.
 */
function tamid(hin, da, teil, heim, seite, fackeln, holt) {
  const ring = RING[seite],
    [rx, ry] = ring,
    lager = amRing(ring),
    ost = rx > 150,
    haken = HAKEN(ost ? 6 : 1),
    zug = [
      [35, 7],
      [57, 8],
    ],
    weiter = [[112, 8], [126.5, 16], [126.5, 27.6], ...(ost ? [[rx - 6, 27.6]] : []), [rx - (ost ? 0 : 4), 34]];
  const traeger = behalte(['blut', hin, da, heim, seite].join(), () =>
      planen(
        MOKED,
        durchMoked(MOKED, [
          { w: [[35, 6], [59.6, 6.4]], v: 2.2, prop: 'gefaess' }, // prettier-ignore
          { h: 20, min: 4, d: SUED - 0.9 },
          { w: [...weiter, [rx - 2.6, ry + 3]], v: 2.2 },
          { b: da - 8, d: OST },
          ...blutgang(rx, ry, da + 0.5, da + 12),
          { w: [[133, 112], [133, 118], [137.5, 116.6]] }, // prettier-ignore
          { h: 3, min: 1, d: NORD, clip: 'Work', prop: undefined },
          { w: [[134, 122], ...HEIM] },
        ]),
        hin - 2.4,
        heim,
      ),
    ),
    // Die neun für Glieder, Mehl, Chawitin und Wein gehen hinterher (Tamid 3:5; 4:3).
    neun = behalte(['neun', hin, da, teil, heim, seite].join(), () =>
      GLIEDER.map((prop, i) => {
        const tisch = tischplatz(i),
          haelt = lager.haelt[i],
          hebt = i < 2, // sie tragen das Tier zu den Haken
          [lx, ly] = aufDerRampe(i);
        return planen(
          MOKED,
          durchMoked(MOKED, [
            { w: [[35, 7], [48 - (i % 4) * 2.2, 12 - (i % 3) * 2.4]], v: 2.2 }, // prettier-ignore
            { h: 17, min: 3, d: OST },
            { w: [...weiter.slice(0, 3).map(([x, y]) => [x - 0.8, y]), [131.6 + i * 2.9, 28]], v: 2.4 },
            { b: da - 14, d: SUED },
            ...(haelt
              ? [
                  { w: [[haelt[0], haelt[1]]], v: 2 },
                  { b: da - 5, d: haelt[2] },
                  { b: da + 12, d: haelt[2], clip: 'Hold' },
                ]
              : [{ b: da + 12 + i * 0.5, d: SUED }]),
            ...(hebt
              ? [
                  { b: da + 14.5, d: haelt[2] },
                  { w: zumHaken(haken, ry, i ? 1.1 : -1.1), v: 1.9, clip: 'CarryIdle', n: 'hebt' },
                  { w: [[haken.x + (i ? 1.3 : -1.1), 12.2]], v: 1.9, n: 'haengt' },
                  { b: teil - 34, d: i ? -2.6 : 2.6, clip: 'Work' },
                  { w: [[haken.x + 1.3, 17], [haken.x + 1.3, 26.2]] }, // prettier-ignore
                ]
              : []),
            { w: [tisch] },
            { b: teil - 9, d: NORD, clip: i > 5 ? undefined : 'Work' },
            { w: [[133 + i * 2.4, 29]], prop }, // »alle standen in einer Reihe, die Glieder in ihren Händen«
            { b: teil + i * 0.7, d: WEST, starr: true },
            { w: [[131.5, 31], [131.5, 100], [134, 123], [146, 126], [lx + 1.35, ly]] }, // prettier-ignore
            { h: 4, min: 2, d: WEST, clip: 'Work', prop: undefined, n: 'legt' }, // legt es hin und salzt es
            { w: [[145.6, 124], ...HEIM] },
          ]),
          hin + 3 + i * 1.1,
          heim,
        );
      }),
    );
  // Enthäutet wird erst, wenn das Blut gesprengt ist. u = wie weit das Lamm am Haken schon enthäutet und zerlegt ist
  const abHaken = min(traeger.zeit.rest + 4, teil - 30),
    amHakenUm = (u) => abHaken + u * (teil - 9 - abHaken);
  Object.assign(neun[0].zeit, { enthaeutet: amHakenUm(FELL_AB), zerlegt: amHakenUm(KEULEN_AB) });
  // Blut und Glieder sind auch zu sehen, wenn die Dienenden schon gegangen sind.
  blutAmMisbeach(traeger.zeit, ost ? 2 : 1);
  if (T > teil && T < holt(0) + 200) {
    const da2 = neun.map((p, i) => i).filter((i) => T > neun[i].zeit.legt + 1.2 && T < holt(i));
    rampenglieder(m, da2, hoehe);
  }
  if (T < hin - 5 || T > heim + 60) return;

  // Das Lamm: gehend, dann am Ring, zum Haken getragen, enthäutet und zerlegt
  zeigeTier('sheep', 1, hin, da - 5, MOKED, [
    { w: zug, v: 2.2 },
    { h: 20, min: 4, d: OST },
    { w: [...weiter, [rx, lager.lamm.y]], v: 2.2 },
    { b: da - 5, d: SUED },
  ], 0.86); // prettier-ignore
  const hebt = neun[0].zeit.hebt,
    haengt = neun[0].zeit.haengt + 1.5;
  amRingLiegend('sheep', 1, ring, da, hebt);
  if (T >= hebt && T < haengt) getragen('sheep', 1, neun.slice(0, 2), 0.86);
  if (T >= haengt && T < teil - 9) {
    const u = (T - abHaken) / (teil - 9 - abHaken);
    amHakenZerlegt('sheep', 1, haken, u);
    for (let i = 0; i < 9; i++)
      if (u > 0.5 + i * 0.05) {
        const [x] = tischplatz(i);
        glied(m, GLIEDER[i], x + (i === 8 ? 1 : 0), 23.8, M_BODEN + 1.82);
      }
  }

  // Der den Tamid gewonnen hat, zieht ihn; steht danach im Osten, Blick nach Westen.
  const [sx, sy, sd] = lager.schochet;
  zeige(3540, hin - 1.1, heim, MOKED, [
    { w: versetzt(zug, 1.6, 0), v: 2.2 },
    { h: 20, min: 4, d: WEST },
    { w: [...weiter.map(([x, y]) => [x + 0.8, y]), [sx + 0.6, sy]], v: 2.2 },
    { b: da - 3, d: WEST, prop: 'messer' },
    { w: [[sx, sy]], v: 1.4 },
    { b: da, d: sd },
    { h: 6, min: 5, d: sd, clip: 'Slaughter', einmal: 5, n: 'schechita' },
    { h: 6, min: 2, d: sd },
    {
      w: [
        [rx + 2.4, 28.6],
        [166.5, 26.2],
      ],
    },
    { b: teil, d: NORD, clip: 'Work', prop: undefined },
    { w: [[170.4, 28], [170.4, 124], VOR_KAMMER, KAMMER] },
  ]);
  // Einer reicht den goldenen Becher; danach nimmt er den Misrak, empfängt und trägt das Blut an zwei Ecken.
  male(3541, stelle(traeger, T));
  if (fackeln)
    for (const i of [0, 1])
      zeige(
        3538 + i,
        hin - 2 + i * 3,
        da + 14,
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
          { w: [...weiter.slice(0, -1).map(([x, y]) => [x - 1.4, y]), [rx - 4 + i * 8, ry - 3.6]], v: 2.2 },
          { h: 25, min: 3, d: i ? -0.8 : 0.8 },
          { w: [[124.5, 27], [124.5, 14], [38, 9], MOKED] },
        ],
        { licht: i ? 0 : 1 },
      );
  neun.forEach((p, i) => male(3542 + i, stelle(p, T)));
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
        { w: [[81 - i * 2, -2.5]], v: 1.8 },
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
/** Zwei gehen in den Heichal: der eine entascht den goldenen Altar, der andere richtet fünf Lampen (Tamid 3:6–9).
 *  Nachmittags wird nur der Altar entascht (Rambam, Temidin 3:4; 6:11); die Lampen kommen erst nach dem Ketoret. */
function dischun(a, D, nachmittags = false) {
  const dauer = min(D, 420),
    teni = behalte(['teni', a, D].join(), () =>
      planen(
        KAMMER,
        [
          { w: [VOR_KAMMER, [133, 121], ...INS_HAUS, [80.9, 66]], prop: 'korb' },
          { r: 1, h: 14, min: 8, d: WEST, clip: 'Work', prop: undefined, n: 'stellt' }, // stellt den Teni ab, nimmt die Asche mit den Händen
          { w: [...AUS_DEM_HAUS, ...ZUR_KAMMER] },
        ],
        a,
        a + dauer,
      ),
    ),
    kus = behalte(['kus', a, D].join(), () =>
      planen(
        KAMMER,
        [
          { w: [VOR_KAMMER, [133, 121], ...INS_HAUS, [80, 74.6]], prop: 'gefaess' },
          { w: [[77.4, 75]], v: 1.2, hub: 0.9 },
          { r: 2, h: 16, min: 9, d: WEST - 0.4, clip: 'Work', hub: 0.9, prop: undefined },
          { w: [[80, 74.6]], v: 1.2, n: 'stellt' }, // stellt den Kus auf die zweite Stufe (Tamid 3:9)
          { h: 1, d: WEST },
          { w: [...AUS_DEM_HAUS, ...ZUR_KAMMER] },
        ],
        a + 2,
        a + D * 0.9,
      ),
    );
  male(3482, stelle(teni, T));
  if (T > teni.zeit.stellt + 1.5) lage.teni = true;
  if (nachmittags) return;
  male(3483, stelle(kus, T));
  // Beide Geräte bleiben stehen, bis man sie vor dem Ketoret holt (Tamid 3:9; 6:1).
  if (T > kus.zeit.stellt) lage.kus = true;
}
/** Die zwei übrigen Lampen (Tamid 3:9; Joma 3:4; Rambam, Temidin 3:16) */
function lampen(a, D) {
  zeige(3483, a, a + D, KAMMER, [
    { w: [VOR_KAMMER, [133, 121], ...INS_HAUS, [80, 74.6]] },
    { w: [[77.4, 75]], v: 1.2, hub: 0.9 },
    { h: 180, min: 7, d: WEST - 0.4, clip: 'Work', hub: 0.9 }, // je Lampe wie bei den ersten fünf: ausräumen, Docht, Öl, anzünden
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
function ketoret(z, { weiter, segenAb, segenBis, nachmittags = false }) {
  if (T > z.zug + 60) lage.teni = lage.kus = false; // zwei haben Teni und Kus geholt (6:1); genauer unten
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
    const an = (x, y) => z.zug + laenge([s0, ...INS_HAUS, [x, y]]) / 3;
    if (T > an(x0, y0)) lage.teni = false;
    if (!nachmittags) {
      const [s1, x1, y1] = zuerst(3483, 1, 80.2, 73.6, 'gefaess');
      zeige(3483, z.zug, Infinity, s1, [
        { h: 1, d: NORD },
        rein(x1, y1),
        { h: 5, min: 2, d: WEST, clip: 'Work', prop: 'gefaess' },
        ...knie,
        ...ende(1),
      ]);
      if (T > an(x1, y1) + 1) lage.kus = false;
    }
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
    { h: 2.5, d: NORD, clip: 'Work', klang: 'magrefa', klangNach: 1, prop: undefined, n: 'magrefa' },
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
 * Becken schlägt, der Kohen gießt den Wein, die Levi’im singen; nach jedem von drei Abschnitten bläst man, und das Volk
 * wirft sich nieder: jedes Mal Tekia, Terua, Tekia, zusammen die neun Töne des Tamid (Bartenura zu Sukka 5:5). Die drei auf
 * dem Marmortisch rufen nur zum Hinsehen und zählen nicht mit (Tosafot Jom Tow zu Tamid 7:3). Länge der Abschnitte: Annahme.
 */
function gesangZeiten(a, D, abschnitte = 3, ganz = 0) {
  const blasen = a,
    los = a + 8,
    singen = los + (D > 300 ? 42 : 23),
    lang = ganz ? ganz / abschnitte - 11 : max(9, min(75, (D - (singen - a) - 24) / abschnitte - 11)),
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
  // Vorher geht der Kohen Gadol zur zweiten Tewila, kleidet sich weiß und kommt zum Stier (kippur.js, 3).
  if (i >= 0) {
    const A = liste.filter((e) => e.type === 'gadol').map((e) => e.h * 3600),
      { zeit } = kippurplan(A, true).teile.find((p) => p.zeit.widui1);
    return (zeit.widui1 + 15) / 3600;
  }
  if (k < 0) return null;
  const a = (liste[k].anfang ?? liste[k].h) * 3600;
  return morgenlied({ a, D: (liste[k + 1]?.h ?? 24) * 3600 - a }).teile[0][1] / 3600;
}
const WEIN_VOR = 27; // so lange vor dem Lied wird der Wein von der Rampe genommen
/**
 * wein: der eine Krug des Tamid; beim Mussaf gießt für jedes Tier ein eigener (mussaf.js). g.schale: An Sukkot kommt er in die
 * östliche Schale, zugleich mit dem Wasser und schon vor dem Lied (sukkot.js; Rambam, Temidin 10:6–7).
 */
function gesang(g, wein = true) {
  if (T < g.blasen - 45 || T > g.ende + 45) return;
  const pausen = g.teile.flatMap(([, e], k) => [
    { b: e, d: WEST, starr: true },
    { h: 6, min: 6, d: WEST, clip: 'Trumpet', klang: 'tekiot', klangNach: 0.4, n: 'tekia' + k },
  ]);
  for (const i of [0, 1])
    zeige(3600 + i, g.blasen - 26 + i, Infinity, KAMMER, [
      { w: [VOR_KAMMER, [134.6 - i, 123], [134.6, 109]], v: 3.2, prop: 'chazozra' },
      { w: [[138.6 - i * 2.2, 109]], v: 2, hub: 2 },
      { b: g.blasen, d: OST, hub: 2 },
      { b: g.los, d: OST, clip: 'Trumpet', klang: 'tekiot', hub: 2, n: 'blasen' },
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
    { h: 4, min: 4, d: OST, clip: 'Wave', n: 'winkt' },
    { b: g.teile[0][1], d: OST },
    { w: [[145, 92], [145, 126], ...HEIM] },
  ]);
  // Er nimmt den Wein von der Rampe, ein Viertel Hin für das Lamm (Bamidbar 28:7), und gießt ihn an der Ecke auf den Jesod;
  // von dort fließt er in die Schitin (Rambam, Maase HaKorbanot 2:1; Sukka 4:9).
  const ziel = g.schale ? SCHALEN.wein : WEINORT,
    giesst = g.singen - (g.schale ? VOR_DEM_LIED : 0),
    dw = blickZu(ziel.stand, ziel),
    zum = [143, 96],
    p =
      wein &&
      zeige(3605, giesst - 48, Infinity, KAMMER, [
        { w: [VOR_KAMMER, [146, 126], [145.4, 114.4]], v: 3.4 },
        { b: giesst - WEIN_VOR, d: WEST, clip: 'Work' },
        { w: [[143.4, 112], zum, [142.4, 89.6], [139, 89], ziel.stand], prop: 'wein', v: 3 },
        { b: giesst, d: dw },
        { h: 14, min: 9, d: dw, ...GUSS, n: 'giesst' },
        { h: 8, min: 3, d: dw },
        { w: [[139, 89], [142.4, 89.6], zum, [143, 126], ...HEIM] },
      ]),
    u = p && p.s.n === 'giesst' ? p.vor / p.dauer : 0;
  if (g.schale) schalenwein(u);
  else if (u > 0.36 && u < 0.78) weinguss(m);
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
/**
 * Acht nehmen Glieder, Mehl und Chawitin von der Rampe, steigen rechts hinauf und werfen sie ins Feuer (Tamid 7:3; Joma
 * 2:4–5; Rambam, Temidin 6:5); den Wein gießt danach einer an der Ecke (gesang). Beim Musaf gehen elf.
 */
const gliedplan = (a, bis, i, takt) =>
  behalte(['glied', a, bis, i, takt].join(), () => {
    const [lx, ly] = aufDerRampe(i % 9),
      [x, y] = [i % 2 ? 151.4 : 152.4, i % 2 ? 74 : 81.6];
    return planen(
      KAMMER,
      [
        { w: [VOR_KAMMER, [146.6, 126.5], [lx + 1.35, ly]] },
        { h: 2, min: 1, d: WEST, clip: 'Work', n: 'nimmt' },
        {
          w: [
            [152.8, 106],
            [152.8, 88],
            [x, y],
          ],
          prop: GLIEDER[i < 8 ? i : i % 6],
        },
        { h: 1, min: 0.3, d: i % 2 ? OST : OST + 0.6 },
        { h: 1.7, min: 1.5, d: i % 2 ? OST : OST + 0.6, ...WURF, n: 'feuer' },
        { h: 3, min: 1, d: i % 2 ? OST : OST + 0.6, clip: 'Work', prop: undefined },
        { w: [[151.6, 83], [146.5, 90.4], ...HINAB, ...HEIM] },
      ],
      a + i * takt,
      bis,
    );
  });
function glieder(a, bis, n = 8, id = 3580, takt = 1.6) {
  if (T < a || T > bis + 400) return;
  reihe(n, (i) => {
    const p = gliedplan(a, bis, i, takt),
      liegt = T - p.zeit.feuer - 1.7;
    male(id + i, stelle(p, T));
    // Es verbrennt, und der Rauch steigt auf (Wajikra 1:9).
    if (liegt > 0 && liegt < 330)
      glied(m, GLIEDER[i < 8 ? i : i % 6], 155 + (i % 3) * 1.6, 72.5 + floor(i / 3) * 1.7, M_BODEN + ALTAR.maaracha + 3.1, 1 - liegt / 700, false); // prettier-ignore
  });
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
/**
 * Anschei Maamad und Beter: Sie kommen durch das Osttor, bleiben eine Weile und gehen wieder (Taanit 4:2; Middot 2:5–6).
 * sperren: [[zu, auf], …], solange Nikanor hinter einer Gruppe mit dem Korban Pessach geschlossen ist
 */
function volk(ab, bis, feier, sperren = []) {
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
    // Wer vor geschlossenen Toren gewartet hat, ist noch unterwegs, wenn der Nächste kommt.
    const heute = floor((T - a0) / takt);
    for (const nr of sperren.length && heute ? [heute - 1, heute] : [heute]) einer(nr);
    function einer(nr) {
      const a = a0 + nr * takt,
        innen = ort.length > 1, // im Hof Jisraels, hinter Nikanor
        vorTor = HEREIN.length + 5,
        amTor = a + laenge([CHULDA_O, ...hin.slice(0, vorTor)]) / 2.8,
        zu = innen && sperren.find(([v, n]) => amTor > v - 8 && amTor < n),
        wartet = zu ? zu[1] + 3 + (i % 9) * 0.8 : 0, // draußen, auf den Stufen
        da = a + dauerHin + max(0, wartet - amTor);
      let weg = max(min(a + dauerHin + bleibt, bis - dauerRaus - 5), zu ? da + 30 : 0);
      for (const [v, n] of innen ? sperren : [])
        if (weg > v - laenge([[x, y], ...ort.toReversed()]) / 2.7 - 8 && weg < n) weg = n + 3 + (i % 9) * 0.8;
      if (weg < a + dauerHin + 20) return;
      const p = stelle(
        planen(
          CHULDA_O,
          [
            ...(zu
              ? [{ w: hin.slice(0, vorTor), v: 2.8 }, { b: wartet, d: WEST }, { w: hin.slice(vorTor), v: 2.8 }] // prettier-ignore
              : [{ w: hin, v: 2.8 }]),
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
    }
  };
  const n = feier ? 44 : 18;
  reihe(n, (i) => {
    const y = 8 + (((i * 41) % 119) + (i % 3) * 0.7),
      x = 178.5 + (i % 3) * 3;
    if (y > 37 && y < 50 && x > 180) return;
    if (y > 85 && y < 98 && x > 180) return;
    if (WACHT.opfert && y > 101 && y < 112 && x > 180) return; // dort bereitet jemand seine Mincha (opfergang-gaben.js)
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
 * Private Korbanot, jedes nach seiner Art (Sewachim 5–6; Menachot 5; Dienstblätter ola, chatat, ascham, schelamim, mincha, ken):
 * Ola, Chatat und Ascham im Norden, die Schelamim im Südosten; der Eigentümer stützt auf und tritt zurück – zur Semicha und Tenufa
 * darf er in den Hof der Kohanim (Kelim 1:8). Alle paar Minuten eines; Reihenfolge, Abstand und Zahl der Helfer: Annahme.
 * Am Jom Tow nur Ola und Schelamim, die Opfer der Pilger (Beiza 2:4; 19a; Rambam, Chagiga 1:8); an Rosch HaSchana keine.
 */
const KORBANOT = ['ola', 'schelamim', 'chatat', 'mincha', 'ken', 'ascham'], // altardienst.js zählt auf die ersten fünf
  KORBANART = { ola: 'sheep', schelamim: 'cattle', chatat: 'goat', ascham: 'ram' },
  BECHOROT = [80, 139.5], // Tor der Erstlinge im Süden (Middot 1:4)
  OSTPLATZ = [163.5, 103.5]; // wie im Fahrplan (kern/rollen/fahrplan.js)
function korbanJachid(ab, bis, fest) {
  strom(ab, bis, 185, 540, (j, t0) => {
    const id = 3700 + (j % 5) * 10,
      was = KORBANOT[j % (fest ? 2 : KORBANOT.length)];
    if (was === 'mincha') return minchaJachid(id, t0);
    if (was === 'ken') return kenJachid(id, t0, floor(j / KORBANOT.length) % 2 ? 'tor' : 'jona');
    vomTier(j, t0, bis, was, id);
  });
}
function vomTier(j, t0, bis, was, id, art = KORBANART[was]) {
  const schelamim = was === 'schelamim',
    chatat = was === 'chatat',
    klein = !['cattle', 'bikkurim'].includes(art), // Schaf und Ziege kommen an die Haken; das Rind wird am Boden zerlegt (Annahme)
    gross = klein ? 1.05 : 1.35,
    ring = schelamim ? OSTPLATZ : [142.1 + ((j * 2) % 3) * 4.6, 37.5 + ((j * 5) % 3) * 6],
    [rx, ry] = ring,
    lager = amRing(ring),
    TOR = schelamim ? BECHOROT : KORBANTOR,
    hin = schelamim
      ? [[80, 129], [118, 129], [131.6, 125.6], [150, 127.2], [161, 125.6], [165, 118]] // prettier-ignore
      : [[80, 7], [118, 8], [126.4, 16], [126.4, 28 + (j % 2)], [rx - 5, 28 + (j % 2)]], // prettier-ignore
    zu = t0 + 82,
    haken = HAKEN(3 + (j % 2)),
    blutzeit = chatat ? 152 : 96,
    offen = zu + blutzeit, // erst nach der Gabe des Blutes (Rambam, Maasse HaKorbanot 5:18)
    fort = offen + 50,
    nummer = id > 3750 ? 19 : 10 + (j % 5),
    // Der Kopf nach Westen; wer aufstützt, steht im Osten und schaut nach Westen (Rambam, Maasse HaKorbanot 3:14).
    tierort = [rx + 0.3, ry - 1.7],
    kopf = [rx + 0.3 - (klein ? 0.85 : 1.45), ry - 1.7],
    stuetzt = [kopf[0] + 0.75, kopf[1] + 0.95],
    blick = Math.atan2(kopf[0] - stuetzt[0], kopf[1] - stuetzt[1]),
    schwingt = [169, 88];
  zeigeTier(art, nummer, t0, zu - 5, TOR, [
    { w: [...hin, [tierort[0] + 1.6, tierort[1]], tierort], v: 2.3 },
    { b: zu - 9, d: WEST },
    { w: [[rx, lager.lamm.y]], v: 0.9 },
    { b: zu - 5, d: SUED },
  ]);
  const schwung = fort + 30;
  zeige(
    id,
    t0 + 1.3,
    bis,
    TOR,
    [
      { w: [...hin, [stuetzt[0] + 1.3, stuetzt[1] + 0.8], stuetzt], v: 2.3 },
      { b: zu - 22, d: blick },
      { b: zu - 9.5, d: blick, clip: 'Work', n: 'semicha' },
      ...(schelamim
        ? [
            { w: [[rx + 4.4, ry - 1], schwingt], v: 1.8 },
            { b: schwung - 6, d: WEST },
            { b: schwung, d: WEST, prop: 'glied_brust' },
            { h: 16, d: WEST, clip: 'Tenufa', einmal: 8, mal: 2, prop: 'glied_brust', n: 'tenufa' },
            { h: 14, d: WEST, prop: undefined },
            { w: [[168, 118], ...hin.slice(0, -1).toReversed(), BECHOROT], prop: 'korb' },
          ]
        : [{ w: [[rx - 5, ry - 3]], v: 1.8 }, { h: 26, d: OST + 0.5 }, { w: [...hin.toReversed(), KORBANTOR] }]),
    ],
    { role: 'visitor', frau: false },
  );
  const her = (i) => ({ w: schelamim ? [VOR_KAMMER, [168.8 + i * 0.3, 120], [168.6 + i * 0.2, ry - 5 + i * 0.8]] : [VOR_KAMMER, [170.4, 124], [170.4, 27.6], [rx + 4 + i, 28]] }), // prettier-ignore
    zurueck = schelamim ? [[168.6, 120], VOR_KAMMER, KAMMER] : [[166, 28], [170.4, 31], [170.4, 124], VOR_KAMMER, KAMMER]; // prettier-ignore
  // Der Schochet
  zeige(id + 2, t0 + 5.5, bis, KAMMER, [
    her(0),
    { b: zu - 6, d: WEST },
    { w: [lager.schochet.slice(0, 2)], v: 1.8, prop: 'messer' },
    { b: zu, d: WEST },
    { h: 6, min: 5, d: WEST, clip: 'Slaughter', einmal: 5 },
    { h: 6, d: WEST },
    ...(schelamim ? [] : [{ w: [[rx + 3, 28], [140, 26.3]] }, { h: 30, d: NORD, clip: 'Work', prop: undefined }]), // prettier-ignore
    { w: zurueck, prop: undefined },
  ]);
  // Er empfängt das Blut und trägt es an die Ecken, bei der Chatat an die vier Hörner.
  const blut = behalte(['jachid', t0].join(), () =>
    planen(
      KAMMER,
      [
        // Er nimmt ein Becken vom Silbertisch und stellt es am Ende dorthin zurück.
        { w: [VOR_KAMMER, [133, 121], [137.5, 116.6]] },
        { h: 3, min: 1, d: NORD, clip: 'Work' },
        { w: schelamim ? [[133, 121], [148, 127.2], [161, 125.4], [161, 109]] : [[133, 118], [131.2, 100], [131.2, 30], [rx - 3.4, 30]], prop: 'misrak' }, // prettier-ignore
        { b: zu - 9, d: SUED },
        ...(schelamim ? [] : [{ w: [[rx - 3.4, ry + 1.4]] }]),
        ...blutgang(rx, ry, zu + 0.5, zu + 12, chatat ? hoernergang() : null),
        { w: [[133, 112], [133, 118], [137.5, 116.6]] }, // prettier-ignore
        { h: 3, d: NORD, clip: 'Work', prop: undefined },
        { w: [[134, 122], ...HEIM] },
      ],
      t0 + 2,
      bis,
    ),
  );
  const traeger = stelle(blut, T);
  male(id + 1, traeger, chatat && traeger ? { boden: hornboden(traeger) } : undefined);
  if (T < blut.ende) {
    if (chatat) {
      blutAnHoernern(blut.zeit, 240);
      restAmJesod(blut.zeit, 240);
    } else blutAmMisbeach(blut.zeit, 3 + (j % 3), 240);
  }
  // Zwei halten, tragen das Tier zu den Haken und bringen nach dem Zerlegen die Teile hinauf: bei der Ola alle, sonst nur
  // die Emurim; das Fleisch von Chatat und Ascham, Brust und Schenkel der Schelamim gehören den Kohanim (Sewachim 5:3; 5:5; 5:7).
  const last = { ola: ['glied_brust', 'glied_beine'], chatat: ['basach', 'glied_beine'], ascham: ['basach', 'glied_beine'], schelamim: ['basach', 'glied_brust'] }[was]; // prettier-ignore
  const zwei = [0, 1].map((i) => {
    const [x, y, d] = lager.haelt[i * 2],
      feuer = [151.9, 77.6 - i * 2],
      wege = schelamim ? [[168.4, 96], [168.4, 124]] : [[166, 28], [170.4, 31], [170.4, 124]]; // prettier-ignore
    return behalte(['jachid', t0, i].join(), () =>
      planen(
        KAMMER,
        [
          her(2 + i * 2),
          { b: zu - (schelamim ? 9.5 : 14), d: SUED },
          { w: schelamim ? (i ? [[x, y]] : [[168, ry - 5.6], [x - 0.4, ry - 5.6], [x, y]]) : i ? [[rx, 32], [x, y]] : [[rx - 4.4, 30], [x, y]], v: schelamim ? 2.6 : 1.8 }, // prettier-ignore
          { b: zu - 3, d },
          { b: zu + 14, d, clip: 'Hold' },
          ...(klein
            ? [
                { w: zumHaken(haken, ry, i ? 1.1 : -1.1), v: 1.9, clip: 'CarryIdle', n: 'hebt' },
                { w: [[haken.x + (i ? 1.3 : -1.1), 12.2]], v: 1.9, n: 'haengt' },
                { b: offen, d: NORD },
                { b: fort + i * 2, d: i ? -2.6 : 2.6, clip: 'Work' },
                { w: [[haken.x + 1.3, 17], [haken.x + 1.3, 27.6]] }, // prettier-ignore
              ]
            : [
                { b: offen, d },
                { b: fort + i * 2, d, clip: 'Work' },
              ]),
          // Der Kohen legt es dem Eigentümer auf die Hände und hält seine darunter (Rambam, Maasse HaKorbanot 9:6–8).
          ...(schelamim
            ? [
                { w: [[x, ry - 5.6], [165.6, ry - 6], [166.9, 88 - i * 2.2]], prop: last[i] }, // prettier-ignore
                { b: schwung - 6, d: OST },
                { b: schwung, d: OST, prop: i ? last[i] : undefined },
                { h: 16, d: OST, prop: undefined, ...(i ? {} : { clip: 'Tenufa', einmal: 8, mal: 2, n: 'tenufa' }) },
              ]
            : []),
          ...(i && was !== 'ola'
            ? [{ w: [...wege, VOR_KAMMER, KAMMER], prop: last[i] }]
            : [
                { w: [...wege, [160, 126.4], ...HINAUF, [152.6, 88], feuer], prop: last[i] },
                { h: 1.7, min: 1.5, d: OST, ...WURF, n: 'wirft' },
                { h: 2, d: OST, prop: undefined },
                { w: [[147, 90.4], ...HINAB, ...HEIM] },
              ]),
        ],
        t0 + 3 + i * 3,
        bis,
      ),
    );
  });
  zwei.forEach((p, i) => {
    male(id + 3 + i * 2, stelle(p, T));
    if (p.zeit.wirft === undefined) return;
    const liegt = T - p.zeit.wirft - 1.3; // im Feuer
    if (liegt > 0 && T < t0 + 540)
      glied(m, last[i], 155.4, 77.6 - i * 2, M_BODEN + ALTAR.maaracha + 3.1, max(0.2, 1 - liegt / 300), false);
  });
  if (was === 'ola' || schelamim) nesachim(id, zwei[0].zeit.wirft + 6, bis); // Chatat und Ascham haben keine Nesachim (Menachot 9:6)
  if (!klein) {
    amRingLiegend(art, nummer, ring, zu, offen + 24, gross);
    if (T >= offen + 24 && T < fort + 6) amBoden(m, lager.lamm.x, lager.lamm.y);
  } else {
    const { hebt, haengt: an } = zwei[0].zeit,
      haengt = an + 1.5;
    amRingLiegend(art, nummer, ring, zu, hebt, gross);
    if (T >= hebt && T < haengt) getragen(art, nummer, zwei, 0.86);
    else if (T >= haengt && T < fort) amHakenZerlegt(art, nummer, haken, (T - offen) / (fort - offen));
  }
}
/** Mehl mit Öl und danach der Wein zu Ola und Schelamim (Bamidbar 15:3–10; Rambam, Maasse HaKorbanot 2:1); ab = das Mehl kommt an */
function nesachim(id, ab, bis) {
  const tisch = [[133, 121], [137.5, 116.6]], // prettier-ignore
    nimmt = { h: 3, min: 1, d: NORD, clip: 'Work' };
  const mehl = zeige(id + 7, ab - 52, bis, KAMMER, [
    { w: [VOR_KAMMER, ...tisch] },
    nimmt,
    { w: [[137.5, 118], [146, 127], ...HINAUF, [152.6, 88], [151.9, 77]], prop: 'solet' }, // prettier-ignore
    { b: ab },
    { h: 1.7, min: 1.5, d: OST, ...WURF },
    { h: 2, d: OST, prop: undefined },
    { w: [[147, 90.4], ...HINAB, ...HEIM] },
  ]);
  const liegt = T - ab - 1.3;
  if ((mehl || liegt < 60) && liegt > 0) glied(m, 'solet', 155.4, 77, M_BODEN + ALTAR.maaracha + 3.1, max(0.25, 1 - liegt / 40), false); // prettier-ignore
  const dw = blickZu(WEINORT.stand, WEINORT),
    // Der Wein: Sie steigen hinauf und kehren auf der Ferse um (Sewachim 6:3).
    p = zeige(id + 8, ab - 40, bis, KAMMER, [
      { w: [VOR_KAMMER, ...tisch.map(([x, y]) => [x + 1.2, y])] },
      nimmt,
      { w: [[138.7, 118], [143.4, 125], [143, 96], [142.4, 89.6], [139, 89], WEINORT.stand], prop: 'wein' }, // prettier-ignore
      { b: ab + 8, d: dw },
      { h: 8, min: 6, d: dw, ...GUSS, n: 'giesst' },
      { h: 2, d: dw },
      { w: [[139, 89], [142.4, 89.6], [143, 96], [143, 126], ...HEIM] }, // prettier-ignore
    ]),
    u = p?.s.n === 'giesst' ? p.vor / p.dauer : 0;
  if (u > 0.36 && u < 0.78) weinguss(m);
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
// ---------- Tore ----------
const VOR_NIKANOR = [184.6, M]; // innen vor den Flügeln
/**
 * Tore schließen: Ben Gever mit den Schlüsseln geht die Tore ab (Schekalim 5:1); er schließt von innen, die Levi’im bleiben
 * draußen (Middot 1:9). An Nikanor steht er, wenn die Flügel zugehen, und legt den Riegel vor. Weg und Folge: Annahme.
 */
function torschluss(iso, a) {
  const zu = torzeiten(iso).hofZu * f,
    schliesst = nikanorHeute(iso).zu !== null,
    halt = (d) => ({ h: 7, min: 3, d, clip: 'Work' });
  zeige(3790, max(a + 3, zu - 170), zu + 420, MOKED, [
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
      w: [[122, 8], [160, 5.6], [170.4, 9], [170.4, 64], [180, M], VOR_NIKANOR],
    },
    { b: zu + (schliesst ? FLUEGELZEIT : 0), d: OST },
    schliesst ? { ...halt(OST), n: 'riegel' } : { h: 1, d: OST },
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
/**
 * Tore öffnen: Auf das Wort Ben Gevers öffnet man, und nur mit seiner Erlaubnis blasen zwei Kohanim Tekia, Terua, Tekia
 * (Rambam, Klei HaMikdasch 7:3; Sukka 5:5). Er nimmt innen den Riegel weg. Wo sie stehen und wie sie kommen: Annahme.
 */
function toroeffnung(iso) {
  const { auf } = nikanorHeute(iso),
    // Nach den Nächten des Wasserschöpfens steht Nikanor noch offen; geblasen wird für die übrigen Tore. Die drei am oberen und
    // am unteren Tor bliesen dort schon die beiden vom Hahnenruf.
    an = (auf ?? torzeiten(iso).hof) * f,
    regel = auf !== null && tagesplan(iso).fest.code.some((c) => /^(pesach|shavuot|sukkot|sa)$/.test(c));
  if (T < an - 140 || T > an + (regel ? 360 : 160)) return;
  const hin = [VOR_MOKED, [122, 8], [160, 5.6], [170.4, 9], [170.4, 64], [179.6, M]],
    zurueck = [...hin.slice(0, -1).reverse(), MOKED];
  if (auf !== null)
    zeige(3790, an - 130, Infinity, MOKED, [
      { w: [...hin, VOR_NIKANOR] },
      { b: an - 22, d: OST },
      { h: 8, min: 8, d: OST, clip: 'Work' },
      { w: [[181.6, M]], v: 1.6 },
      { b: an + FLUEGELZEIT + 6, d: OST },
      { w: [[179.6, M], ...zurueck] },
    ]);
  for (const [i, s] of [-1, 1].entries())
    zeige(3793 + i, an - 126 + i * 1.5, Infinity, MOKED, [
      { w: [...hin.slice(0, -1), [178.6, M + s * 5], [182.4, M + s * 5]], prop: 'chazozra' },
      { b: an - 9, d: OST },
      { h: 8, min: 8, d: OST, clip: 'Trumpet', klang: 'tekiot', n: 'blaest' },
      { b: an + FLUEGELZEIT + 8 + i, d: OST },
      ...(regel ? festtoene(s, an + FLUEGELZEIT + 8) : []),
      { w: [[178.6, M + s * 5], ...zurueck] },
    ]);
}
/**
 * Zwei Torhüter der Levi’im an Nikanor: »Von ihnen sind Torhüter, die Tore des Mikdasch zu öffnen und seine Türen zu
 * schließen« (Rambam, Klei HaMikdasch 3:2). Sie ziehen die Flügel auf, stehen am Tag davor, »damit kein Unreiner eintritt«
 * (II Chronik 23:19), und schließen am Abend von außen (Middot 1:9). Zahl und Platz: Annahme; am Tag nennt I Chronik 26:17
 * je nach Tor vier bis sechs.
 */
function torhueter(iso) {
  const { hof, hofZu } = torzeiten(iso),
    { auf, zu } = nikanorHeute(iso),
    [an, ab] = [hof * f, hofZu * f];
  if (T < an - 90 || T > ab + 200) return;
  for (const [i, s] of [-1, 1].entries()) {
    const M_ = (y) => M + s * y,
      tuer = s < 0 ? LEVITUER_N : LEVITUER,
      heraus = [
        [197.4, M_(s < 0 ? 21.25 : 22.5)],
        [203, M_(9)],
      ],
      zuVorn = [191.4, M_(0.7)], // die Hand an der Kante des geschlossenen Flügels
      davor = [197.6, M_(3.2)], // so weit weg, dass man beide Flügel sieht
      offenVorn = [193.4, M_(4)],
      steht = [193.6, M_(6.2)],
      zieht = (ziel, n) => ({ w: [ziel], v: Math.hypot(2, 3.3) / FLUEGELZEIT, blick: WEST, n });
    zeige(
      3791 + i,
      an - 60 + i * 2,
      Infinity,
      tuer,
      [
        ...(auf === null
          ? [{ w: [...heraus, [197, M_(6.6)], steht] }]
          : [
              { w: [...heraus, davor] },
              { b: an - 6, d: WEST, n: 'wartet' },
              { w: [zuVorn], v: 1.7 },
              { b: an, d: WEST },
              zieht(offenVorn, 'zieht'),
              { h: 2, d: WEST },
              { w: [steht], v: 1.4 },
            ]),
        ...(zu === null
          ? [{ b: ab + 20 + i * 3, d: OST, n: 'tag' }]
          : [
              { b: ab - 14, d: OST, n: 'tag' },
              { w: [offenVorn], v: 1.4 },
              { b: ab, d: WEST, n: 'abends' },
              zieht(zuVorn, 'schliesst'),
              { h: 1, d: WEST },
              { w: [davor], v: 1.4, blick: WEST },
              { h: 40, min: 20, d: WEST, n: 'draussen' }, // sie hören, wie innen der Riegel vorgelegt wird
            ]),
        { w: [davor, ...heraus.toReversed(), tuer] },
      ],
      { role: 'leviguard' },
    );
  }
}
/**
 * »Das Haupt des Maamad stellte die Unreinen an das Osttor« (Tamid 5:6), »damit alle wissen, dass sie ihre Sühne noch nicht
 * gebracht haben« (Rambam, Temidin 6:5). Sie stehen draußen neben Nikanor; Zahl und Weg: Annahme.
 */
function unreineAmTor(ab, bis) {
  if (T < ab || T > bis + 90) return;
  const tuer = [331, 64.5];
  [
    [195.8, 60.4],
    [197, 58.6],
    [198, 61],
    [198.4, 63.4],
  ].forEach((ort, i) =>
    zeige(
      3795 + i,
      ab + (3 - i) * 1.4,
      Infinity,
      tuer,
      [
        { w: [[318, 64.5 - (i % 2)], [214, 63 - (i % 2)], ort], v: 3.1 },
        { b: bis + i * 1.2, d: i === 3 ? NORD : WEST, ...(i === 3 && T < ab + 75 ? { clip: 'Point' } : {}) },
        { w: [[214, 63 - (i % 2)], [318, 64.5 - (i % 2)], tuer], v: 3 },
      ],
      { role: 'pilgrim' },
    ),
  );
}

// ---------- Der ganze Tag ----------
/** Los, Terumat HaDeschen und Holz; höchstens so viele Sekunden für das Holz */
function morgendienst(t, laengstens = Infinity) {
  if (WACHT.kohen || WACHT.moked) return;
  ersterPayis(t.such(/Payis 1/));
  const { a, D } = t.such(/Sidur Ma.aracha/),
    e = a + min(D, laengstens),
    { plan, unten } = terumatHaDeschen(t.such(/Terumat HaDeshen$/));
  lage.asche = T >= plan.zeit.nimmt && T < plan.zeit.legt + 1.5;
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
    { shabbat, yomTov, code } = tagesplan(t.iso).fest,
    neujahr = code.includes('rh');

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
  const K = ketoretZeiten(S.ketoret.a, S.ketoret.D, min(85, 50 + S.ketoret.D * 0.05)),
    weiter = max(K.fertig + 4, S.segen.a - 70),
    segenAb = max(S.segen.a + 12, weiter + (S.segen.D > 200 ? 100 : 46)),
    segenBis = segenAb + min(60, max(14, S.segen.D * 0.2)),
    evarimAb = max(S.evarim.a, segenBis + 8),
    evarimBis = evarimAb + max(60, min(240, S.evarim.D * 0.8)),
    wasser = t.such(/^Nisuch HaMayim/),
    lied = { ...morgenlied(S.schir), schale: !!wasser };
  if (wasser) nisuchHaMajim(lied.singen - VOR_DEM_LIED, shabbat, t.licht - 60);
  const teil = S.lampen.a + max(S.lampen.D * 0.6, S.lampen.D - 330);
  tamid(
    S.bringen.a + S.bringen.D * 0.45,
    S.schechita.a + min(20, S.schechita.D * 0.08),
    teil,
    S.schma.a + 8,
    'nw',
    !shabbat,
    (i) =>
      i < 8
        ? gliedplan(evarimAb, evarimBis, i, 1.6).zeit.nimmt + 1
        : lied.singen - WEIN_VOR - (wasser ? VOR_DEM_LIED : 0),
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
  ketoret(K, { weiter, segenAb, segenBis });
  glieder(evarimAb, evarimBis);
  const lieder = [lied];
  let frei = lied.ende; // ab hier ist der Hof für anderes frei
  const mussafTeile = S.musaf ? mussafVon(tagesplan(t.iso)) : null;
  let mussafLied = null;
  if (mussafTeile) {
    // Schabbat und Rosch Chodesch: jedes Tier einzeln (mussaf.js). Am Schabbat brennen erst die beiden Schalen mit Lewona,
    // danach kommt der Wein mit dem Lied (Rambam, Temidin 6:11); an anderen Tagen folgt er gleich.
    const brot = t.such(/Lechem HaPanim ·/),
      P = mussafplan(S.musaf, mussafTeile, brot ? schalenBrennen(brot) + 8 : null),
      spaet = brot ? brot.D : S.musaf.D;
    // An Sukkot sind es bis zu siebenundfünfzig Krüge: So lange singt man in längeren Abschnitten.
    const lang = weindauer(P.zahl) + 12;
    mussafLied =
      lang > 200
        ? gesangZeiten(P.lied + (spaet > 1000 ? 30 : 8), lang + 47, 3, lang)
        : gesangZeiten(P.lied + (spaet > 1000 ? 30 : 8), min(300, max(190, P.zahl * 13)));
    mussafWein(P, mussafLied.singen);
    mussaf(P);
    frei = brot ? P.fertig : mussafLied.ende + 4;
  } else if (S.musaf) {
    // Die übrigen Feste noch wie bisher: Glieder (Rambam, Temidin 6:3), danach Weinguss mit Gesang (Rosch HaSchana 31a)
    const { a, D } = S.musaf,
      zuege = max(1, min(4, floor((D - 160) / 150)));
    reihe(zuege, (k) => glieder(a + 6 + k * 130, a + 6 + k * 130 + 120, 11, 3580 + k * 12));
    const g = gesangZeiten(max(a + D * 0.5, a + zuege * 130 + 10), D * 0.5);
    lieder.push(g);
    frei = g.ende;
  }
  lieder.forEach((g) => gesang(g));
  const chalil = w.chalil;
  leviim(K.zug - 2, lieder.at(-1).ende + 3, lieder, chalil);
  const chor = [[K.zug + 14, lieder.at(-1).ende + 3]]; // so lange stehen die Levi’im auf dem Duchan
  if (mussafLied) {
    // Zum Lied des Mussaf treten sie wieder auf den Duchan.
    gesang(mussafLied, false);
    leviim(max(mussafLied.blasen - 60, lieder.at(-1).ende + 130), mussafLied.ende + 3, [mussafLied], chalil);
  }
  unreineAmTor(K.zug - 30, lied.ende);

  // Tag
  // Der Omer nach dem Mussaf, danach sein Lamm (Rambam, Temidin 9:9); zu dessen Wein singt man wie zu jeder Ola der Gemeinde (Klei HaMikdasch 3:2)
  const omertag = t.such(/^Minchat HaOmer/);
  let omerzeit = null;
  if (omertag) {
    const a = max(omertag.a, frei + 6),
      P = omerlamm(max(omerBrennt(a) - 20, t.such(/^Keves HaOmer/).a)),
      lied = gesangZeiten(P.lied + 8, 190);
    omerzeit = { a, P, lied };
    mussafWein(P, lied.singen);
    omerMincha({ a });
    mussaf(P);
    gesang(lied, false);
    leviim(max(lied.blasen - 60, mussafLied.ende + 130), lied.ende + 3, [lied], chalil);
    frei = lied.ende + 4;
  }
  // Schawuot: nach dem Mussaf, was wegen des Brotes kommt (Temidin 9:9): der Bock und die Olot mit ihrem Wein und Lied, dann die
  // Brote mit den zwei Lämmern. Geführt wird schon, während das vorige Lied endet.
  const brottag = t.such(/^Korbanot der Shtei HaLechem/);
  if (brottag && mussafLied) {
    const tiere = tagesplan(t.iso).items.find((p) => /^Korbanot der Shtei HaLechem/.test(p.titel)),
      P = brotopfer(max(brottag.a, frei - 40), t.such(/^Shtei HaLechem/).D * 4, tiere),
      lied = gesangZeiten(P.lied + 8, max(190, P.zahl * 13)),
      brote = max(t.such(/^Shtei HaLechem/).a, lied.singen);
    mussafWein(P, lied.singen);
    mussaf(P);
    gesang(lied, false);
    leviim(max(lied.blasen - 60, mussafLied.ende + 130), lied.ende + 3, [lied], chalil);
    schteHaLechem({ a: brote });
    frei = max(lied.ende + 4, brote + FESTRUNDEN.brote().dauer);
  }
  // Der Zug mit den Bikkurim, am ersten Werktag nach dem Fest
  const zug = t.such(/^Bikkurim/);
  if (zug) {
    const { lied, ochse, alle } = bikkurimzeiten(max(zug.a, frei + 6));
    bikkurimZug({ a: max(zug.a, frei + 6) });
    leviim(max(lied.singen - 50, lieder.at(-1).ende + 130), lied.ende + 3, [lied], false);
    vomTier(0, ochse - 1, S.nachm.a, 'schelamim', 3760, 'bikkurim'); // der Ochse voraus ist ein Schelamim-Opfer (Bikkurim 3:3)
    frei = alle + 20;
  }

  // Das Schofar mit den zwei Trompeten, wenn das Lied des Mussaf verklungen ist (Rosch HaSchana 3:3). Am Schabbat kommen Wein
  // und Lied erst nach den Schalen mit Lewona: Dann bläst man schon, sobald die Glieder im Feuer sind.
  const schofar = t.such(/^Tekiat Schofar/);
  if (schofar) {
    const a = max(schofar.a, frei + 2);
    schofarblasen(a);
    frei = max(frei, schofarEnde(a));
  }

  // Die Arawa zu ihrer Zeit, doch erst nach dem Mussaf (Sukka 4:5)
  const zweige = t.such(/^Arava/);
  if (zweige) {
    const runden = tagesplan(t.iso).heb.day === 21 ? 7 : 1,
      d = { a: max(zweige.a, frei + 10), D: zweige.D };
    arawa(d, runden);
    if (d.a > zweige.a) frei = arawaEnde(d, runden);
  }

  const mittag = S.nachm.a - 300;
  gaenge(frei + 30, S.nachm.a - 5);
  if (!shabbat && !neujahr && !WACHT.opfert) korbanJachid(max(S.jachid.a, frei + 40), S.nachm.a, yomTov); // Private Korbanot verdrängen den Schabbat nicht (Temura 2:1)
  if (!shabbat && !yomTov) siegelkasse(S.schma.a, [S.segen.a, S.nachm.a - 60], t.nacht, t.iso, !WACHT.opfert); // Kein Handel am Fest
  if (S.lischkot) holzarbeit(S.lischkot.a, mittag);

  const pessach = t.alle(/^Korban Pesach/); // schließt an das Ketoret des Nachmittags an
  // Nachmittag: wie am Morgen, ohne Lose, Entaschen und Holzordnung (Rambam, Temidin 6:11)
  const holen = S.nachm.a - min(260, 60 + S.nachm.D * 0.06),
    teil2 = S.nachm.a + max(S.nachm.D * 0.5, S.nachm.D - 420);
  // Ketoret zwischen Gliedern und Weinguss (Joma 3:5), dazu die Lampen (Schemot 30:8)
  const DA = min(S.abend.D, 900),
    K2 = ketoretZeiten(S.abend.a + (DA > 300 ? 20 : 34), DA > 300 ? min(720, DA - 40) : 90, 60);
  const zug2 = S.darbringung.a + 1,
    zug2Bis = zug2 + max(56, S.darbringung.D * 0.9);
  // Für das Ketoret lost man am Nachmittag neu (Joma 26a; Rambam, Temidin 4:8). Uhrzeit des Loses: Annahme
  const los2 = S.nachm.a + min(600, S.nachm.D * 0.17);
  payis(los2, los2 + 30, los2 + 100, los2 + 170, 'Payis');
  dischun(S.nachm.a + min(1000, S.nachm.D * 0.29), min(400, S.nachm.D * 0.6), true);
  ketoret(K2, { weiter: K2.fertig, nachmittags: true });
  lampen(K2.fertig + 18, 150);
  const platz = S.abend.D - (K2.fertig - S.abend.a),
    lied2 = platz > 150 ? gesangZeiten(K2.fertig + (platz > 700 ? 130 : 40), min(420, platz - 40)) : null;
  tamid(holen, S.nachm.a + 12, teil2, S.darbringung.a - 4, 'no', false, (i) =>
    i < 8 ? gliedplan(zug2, zug2Bis, i, 1.6).zeit.nimmt + 1 : lied2 ? lied2.singen - WEIN_VOR : zug2Bis,
  );
  zweiScheite(zug2 - 62);
  glieder(zug2, zug2Bis);
  if (lied2) {
    gesang(lied2);
    chor.push([K2.zug + 14, lied2.ende + 3]);
    if (!pessach.length) leviim(K2.zug - 2, lied2.ende + 3, [lied2], chalil);
  }
  if (pessach.length) {
    const hallel = korbanPessach(pessach, {
      schabbat: shabbat,
      dunkel: min(t.nacht - 0.12 * f, torzeiten(t.iso).hofZu * f + t.v - 240),
    });
    leviim(lied2 ? K2.zug - 2 : pessach[0].a - 45, hallel.bis, lied2 ? [lied2, hallel] : [hallel], chalil);
  }

  // Schabbat, Feste, besondere Tage
  const { fest } = tagesplan(t.iso),
    tu = (r, fn) => {
      const d = t.such(r);
      if (d) fn(d);
    };
  tu(/Lechem HaPanim ·/, lechemHaPanim);
  tu(/Mishmar-Wechsel/, mischmarWechsel);
  tu(/^Erev Shabbat · Ruf/, (d) => {
    // Die letzten drei erst, wenn das Lied zum Tamid verklungen ist
    const { a } = t.such(/^Erev Shabbat · Shabbat/),
      still = lied2 && lied2.blasen < a + 12 ? lied2.ende + 5 : a;
    rufeVorSchabbat(d.a, max(a, still));
  });
  tu(/^Millui HeChavit/, (d) => fassFuellen(d.a));
  tu(/^Omer · Zubereitung/, omerNacht);
  tu(/^Backen der zwei Brote/, backeBrote);
  tu(/Kelim · Tevila/, (d) => kelimTewila(d.a, mittag));
  tu(/Kalkpflege/, (d) => kalkpflege(d.a, S.nachm.a - 25));
  tu(/Kurban Etzim/, (d) => holzspende(d.a, S.nachm.a));
  tu(/Shekalim · Sammlung/, (d) => schekalim(d.a, S.nachm.a));
  tu(/Terumat HaLishka/, (d) => terumatHaLischka(d.a, S.nachm.a - 25));

  // Feuer: die ganze Zeit außer beim Entaschen und während des Ketoret
  feuerdienst(frueh ? t.such(/Sidur Ma.aracha/).a + 0.4 * f + 5 : S.payis2.a + 5, K.brennt - 45);
  feuerdienst(segenBis, K2.brennt - 45);
  laufend(() => {
    pilger(t.licht, t.nacht, feier ? 120 : 64);
    volk(
      t.licht,
      t.nacht,
      feier || yomTov,
      torzeiten(t.iso).gruppen.map((g) => g.map((h) => h * f + t.v)),
    );
  });
  const { hof } = torzeiten(t.iso);
  gaeste({
    hof: hof * f + t.v,
    dunkel: sunlight(t.iso).set * f + t.v,
    lesen: [lied.ende + 30, max(lied.ende + 60, S.schir.a + 1500)],
    singen: chor,
  });
  return { S, omerzeit, feuerAb: lied2 ? lied2.ende : K2.fertig + 20, frei, chalil };
}

/** Zeichnet alles, was zu dieser Uhrzeit geschieht. zeug: Zeichenwerkzeuge aus dienst.js; uhr: { iso, h, speed }. */
/**
 * Die Schechita, Schritt für Schritt für die schnellen Stufen: dasselbe Geschehen wie im wirklichen Ablauf, vom
 * Niederlegen bis zum Zerlegen, in wirklicher Bewegung und danach von vorn.
 */
export function zeigeTamid(zeug, zeit, abend) {
  const RUNDE_T = 176;
  beginne(zeug, { h: (1e5 + (zeit % RUNDE_T)) / 3600, speed: 86400 });
  tamid(1e5 - 90, 1e5 + 5, 1e5 + 160, 1e5 + 300, abend ? 'no' : 'nw', false, () => Infinity);
}
/** Der Mussaf dieses Tages für die schnellen Stufen, in wirklicher Bewegung und danach von vorn; false an den übrigen Festen */
export function zeigeMussaf(zeug, zeit, plan) {
  const teile = mussafVon(plan);
  if (!teile) return false;
  // die Runde beginnt, wenn das erste Tier schon am Ring steht
  const P = mussafplan({ a: 1e5 - (teile[0].was === 'schabbat' ? 88 : 58), D: 2520 }, teile);
  beginne(zeug, { h: (1e5 + (zeit % (P.fertig - 1e5))) / 3600, speed: 86400 });
  mussaf(P);
  return true;
}
/** Der Omer für die schnellen Stufen: Schnitt, Nacht oder Darbringung mit dem Lamm, in wirklicher Bewegung und von vorn */
export function zeigeOmer(zeug, zeit, titel) {
  const setze = ({ ab, dauer }) => beginne(zeug, { h: (1e5 + ab + (zeit % dauer)) / 3600, speed: 86400 });
  if (/^Ketzirat/.test(titel)) {
    setze(RUNDEN.schnitt());
    const P = omerSchnitt({ a: 1e5 });
    zeigeFeld(zeug.m, zeug.iso, (i, k) => istAb(P, i, k));
  } else if (/^Omer ·/.test(titel)) {
    setze(RUNDEN.nacht());
    omerNacht({ a: 1e5 });
  } else {
    const P = omerlamm(1e5);
    if (/^Minchat/.test(titel)) {
      setze({ ab: 24, dauer: omerBrennt(0) + 12 });
      omerMincha({ a: 1e5 });
    } else {
      setze({ ab: 48, dauer: P.fertig - 1e5 - 40 });
      mussaf(P);
    }
  }
}
/** Schawuot für die schnellen Stufen: das Backen, die Opfer zu den Broten, die Brote mit den Lämmern, die Bikkurim im Hof */
export function zeigeSchawuot(zeug, zeit, titel, plan) {
  const setze = ({ ab, dauer }) => beginne(zeug, { h: (1e5 + ab + (zeit % dauer)) / 3600, speed: 86400 });
  if (/^Backen/.test(titel)) {
    setze(FESTRUNDEN.backen());
    backeBrote({ a: 1e5 });
  } else if (/^Bikkurim/.test(titel)) {
    setze(FESTRUNDEN.asara());
    const { lied } = bikkurimzeiten(1e5);
    bikkurimZug({ a: 1e5 });
    leviim(lied.singen - 90, lied.ende + 3, [lied], false);
  } else if (/^Korbanot der/.test(titel)) {
    const P = brotopfer(1e5, 2520, plan.items.find((p) => /^Korbanot der Shtei HaLechem/.test(p.titel))); // prettier-ignore
    setze({ ab: 56, dauer: P.fertig - 1e5 - 50 });
    mussaf(P);
  } else {
    setze(FESTRUNDEN.brote());
    schteHaLechem({ a: 1e5 });
  }
}
/** Der Plan des Kohen Gadol an diesem Tag; in der Stufe Ruhig sind die Pausen kurz. */
const kippurHeute = (t) =>
  kippurplan(
    t.z.filter((d) => d.ev.type === 'gadol').map((d) => d.a),
    kammern !== 'rambam',
    f < 1200,
    new Date(`${t.iso}T12:00:00Z`).getUTCDay() === 6,
  );
/** Jom Kippur für die schnellen Stufen: der Dienst i des Kohen Gadol, in wirklicher Bewegung und danach von vorn */
export function zeigeKippur(zeug, zeit, i) {
  kammern = zeug.kammern;
  const P = kippurplan(Array(14).fill(1e5).concat(1e5), kammern !== 'rambam'),
    { Z } = P,
    ab = Z['dienst' + i],
    bis = Z['dienst' + (i + 1)] ?? Z.ende;
  beginne(zeug, { h: (ab + (zeit % (bis - ab))) / 3600, speed: 86400 });
  jomKippur(P, 2e5);
}
/** Das Schofar für die schnellen Stufen */
export function zeigeSchofar(zeug, zeit) {
  beginne(zeug, { h: (1e5 + SCHOFAR_RUNDE.ab + (zeit % SCHOFAR_RUNDE.dauer)) / 3600, speed: 86400 });
  schofarblasen(1e5);
}
/** Sukkot für die schnellen Stufen: der Zug mit dem Wasser bis zum Altar, der Umgang, die Rufe vor dem Schabbat */
export function zeigeSukkot(zeug, zeit, titel, plan) {
  const setze = ({ ab, dauer }) => beginne(zeug, { h: (1e5 + ab + (zeit % dauer)) / 3600, speed: 86400 }),
    runden = plan.heb.day === 21 ? 7 : 1;
  if (/^Nisuch/.test(titel)) {
    const giesst = 1e5 + 500,
      { ab, ruf } = wasserplan(giesst, plan.fest.shabbat),
      von = plan.fest.shabbat ? ruf - 14 : ab - 4;
    setze({ ab: von - 1e5, dauer: giesst + 24 - von });
    nisuchHaMajim(giesst, plan.fest.shabbat);
    gesang({ blasen: giesst - 40, los: giesst - 32, singen: giesst + VOR_DEM_LIED, teile: [[giesst + VOR_DEM_LIED, giesst + 60]], ende: giesst + 70, schale: true }); // prettier-ignore
  } else if (/^Millui/.test(titel)) {
    setze({ ab: -4, dauer: fassplan(1e5).ende - 1e5 });
    fassFuellen(1e5);
  } else if (/^Arava/.test(titel)) {
    const d = { a: 1e5, D: 400 };
    setze({ ab: 4, dauer: arawaEnde(d, runden) - 1e5 - 30 });
    arawa(d, runden);
  } else {
    setze({ ab: -30, dauer: 110 });
    rufeVorSchabbat(1e5, 1e5 + 60);
  }
}
export function baueTageslauf(zeug, uhr, liste) {
  beginne(zeug, uhr);
  kammern = zeug.kammern;
  const heute = tagVon(uhr.iso, liste, 0),
    gestern = tagVon(addDays(uhr.iso, -1), dienste(addDays(uhr.iso, -1)), -24 * f),
    morgen = tagVon(addDays(uhr.iso, 1), dienste(addDays(uhr.iso, 1)), 24 * f);
  let feuerAb = heute.nacht;
  // Das Rad am Kijor hört man vor dem Entaschen (Tamid 1:4); abends versenkt man ihn wieder (Rambam, Biat HaMikdasch 5:14).
  Object.assign(lage, {
    tisch: 0,
    teni: false,
    kus: false,
    asche: WACHT.kohen > 0,
    kijor: (T > heute.such(/Terumat HaDeshen$/).a && T < heute.nacht) || WACHT.kohen > 0,
  });
  if (heute.jk) {
    lage.tisch = T > heute.licht && T < heute.nacht ? 8 : 0;
    // Los, Entaschen und Holz ab Mitternacht wie an jedem Tag (Joma 1:8; Rambam, Awodat Jom HaKippurim 4:1)
    morgendienst(heute, 0.4 * f);
    const P = kippurHeute(heute);
    jomKippur(P, heute.nacht);
    // Zum Wein des Tamid und des Mussaf bläst man, und die Levi’im singen (Tamid 7:3–4; Rambam, Klei HaMikdasch 7:5).
    kippurlieder(P).forEach((singen) => {
      const g = gesangZeiten(singen - 31, 190);
      gesang(g, false);
      leviim(g.blasen - 90, g.ende + 3, [g], false);
    });
    pilger(heute.licht, heute.nacht, 120);
    volk(heute.licht, heute.nacht, true);
  } else ({ feuerAb } = regulaererTag(heute, zeug.feier));
  let gezeigt = false; // das Gerstenfeld
  for (const [abend, frueh] of [
    [gestern, heute],
    [heute, morgen],
  ]) {
    const simcha = abend.such(/Simchat Beit/);
    if (simcha) simchaNacht(simcha, hahnenruf(frueh.iso) * f + frueh.v);
    const schnitt = abend.such(/^Ketzirat HaOmer/);
    if (schnitt) {
      const P = omerSchnitt(schnitt);
      zeigeFeld(m, uhr.iso, (i, k) => istAb(P, i, k));
      gezeigt = true;
    }
    if (T < abend.nacht || T > frueh.licht + 400) continue;
    nachtwache(abend.nacht, frueh.licht);
  }
  if (!gezeigt) zeigeFeld(m, uhr.iso, () => istGeschnitten(uhr.iso, uhr.h));
  if (!heute.jk) geraeteHeim(heute.nacht - 60);
  // Das Haus Awtinas bereitet das Ketoret: an seinem Tag im Jahr, am Tag vor Jom Kippur, und wenn man selbst dabei ist
  const werk = werkgang(uhr.iso, T, f, AUGE.id >= WERKER && AUGE.id < WERKER + 3);
  if (werk) werkstatt(m, T, werk.ab, male, werk.erew);
  toroeffnung(uhr.iso);
  torhueter(uhr.iso);
  if (T > heute.nacht) torschluss(uhr.iso, heute.nacht);
  // Am Jom Kippur dient von der ersten Tewila an nur noch der Kohen Gadol (Rambam, Awodat Jom HaKippurim 1:2)
  const glutBis = (t) => t.such(/Terumat HaDeshen$/).a - 10;
  if (heute.jk) feuerdienst(heute.such(/Sidur Ma.aracha/).a + 0.4 * f + 5, heute.such(/^Tevila 1/).a);
  // Nachts brennt es weiter: Glieder und Fette vom Abend (Berachot 1:1; Tamid 2:1), bis zum Entaschen
  feuerdienst(gestern.nacht, glutBis(heute), 3104);
  feuerdienst(feuerAb, heute.nacht + 20);
  feuerdienst(heute.nacht, glutBis(morgen), 3104);
}
