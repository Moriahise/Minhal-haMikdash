// Die Nachtwache und der Morgen des Kohen im Haus nach Jecheskel: wo die 21 Posten der Leviim stehen (Middot 1:1), wo die
// Kohanim schlafen, losen und die Asche heben, und wo man dabei gehen kann. Was geschieht, rechnen dieselben Rollen wie im
// Zweiten Tempel (kern/rollen/wache.js und kohen.js); hier stehen nur die Plätze dieses Hauses.
// Maße: das Blatt des Hauses (jecheskel.js), x = Osten, y = Süden, Höhe über dem Gipfel. Blick wie im Kern: 0 = Süden, π/2 = Osten.
import { imKreis } from '../kern/rollen/kohen.js';
import { ausweichen } from '../kern/wege.js';
import { MAARACHA, hoeheBei } from './dienst.js';
import { BERGTORE, GIPFEL, frei as freiInWelt, stand } from './hebe.js';
import { ALTAR, BAU, DURCHLASS, HOCH, HOF, KAMMERRAUM as R, KIJOR, KOHANIMKUECHE, nachHaus, nachWelt, versperrt } from './jecheskel.js'; // prettier-ignore
import { HAUS, HEILIG } from './masse.js';
import { findeWeg } from './weg.js';

const { PI, abs, hypot, max } = Math,
  NORD = PI,
  SUED = 0,
  WEST = -PI / 2,
  OST = PI / 2,
  KM = (R.x0 + R.x1) / 2;

// ---------- Die 21 Posten ----------
const BERGTOR = 'Middot 1:1; Jecheskel 42:20',
  BERGECKE = 'Middot 1:1; Rambam, Beit HaBechira 8:8',
  HOFTOR = 'Middot 1:1; Jecheskel 44:11',
  HOFECKE = 'Middot 1:1; Rambam, Beit HaBechira 8:8',
  KAMMER = 'Middot 1:1';
const INNEN_AM_BERG = HEILIG / 2 - 12; // so weit innen stehen die Wachen an Mauer und Ecken des Berges
/** Ein Platz am Berg, innen: u, v von der Mitte des Berges aus */
const amBerg = (u, v) => nachHaus(HAUS.x + u, HAUS.y + v);
const BERG = new Map(
  BERGTORE.map((t) => [
    t.id,
    { sued: [t.u + 3, INNEN_AM_BERG], nord: [t.u + 3, -INNEN_AM_BERG], ost: [INNEN_AM_BERG, t.u + 3], west: [-INNEN_AM_BERG, t.u + 3] }[t.seite], // prettier-ignore
  ]),
);
/**
 * In der Reihenfolge der Runde: am Berg im Süden und Osten hinauf bis zum Nordtor, hinein, um den inneren Hof und das Haus herum
 * und über den Westen zurück. id, Zahl und Art der Plätze sind die der Mischna; gruppe für das Menü.
 */
export const POSTEN = [
  { id: 'chulda-ost', gruppe: 'berg', name: 'Östliches Südtor des Berges', he: 'שַׁעַר הַר הַבַּיִת', an: amBerg(...BERG.get('chulda-ost')), d: NORD, quelle: BERGTOR },
  { id: 'berg-suedost', gruppe: 'bergecke', name: 'Südostecke des Berges', an: amBerg(INNEN_AM_BERG, INNEN_AM_BERG), d: WEST, quelle: BERGECKE },
  { id: 'schuschan', gruppe: 'berg', name: 'Osttor des Berges', he: 'שַׁעַר הַמִּזְרָחִי', an: amBerg(...BERG.get('schuschan')), d: WEST, quelle: BERGTOR },
  { id: 'berg-nordost', gruppe: 'bergecke', name: 'Nordostecke des Berges', an: amBerg(INNEN_AM_BERG, -INNEN_AM_BERG), d: WEST, quelle: BERGECKE },
  { id: 'tadi', gruppe: 'berg', name: 'Nordtor des Berges', an: amBerg(...BERG.get('tadi')), d: SUED, quelle: BERGTOR },
  { id: 'aussen-nord', gruppe: 'tor', name: 'Äußeres Nordtor', he: 'שַׁעַר הַצָּפוֹן', an: [3.4, -170.5], d: NORD, quelle: HOFTOR },
  { id: 'kammer-korban', gruppe: 'kammer', name: 'Kammer des Korban', he: 'לִשְׁכַּת הַקָּרְבָּן', an: [72, -140], d: SUED, quelle: KAMMER },
  { id: 'hof-nordost', gruppe: 'ecke', name: 'Nordostecke des inneren Hofes', an: [60, -49.5], d: OST, quelle: HOFECKE },
  { id: 'innen-ost', gruppe: 'tor', name: 'Inneres Osttor', he: 'שַׁעַר הֶחָצֵר הַפְּנִימִית הַפֹּנֶה קָדִים', an: [88, 3.2], d: OST, quelle: `${HOFTOR}; 46:1` },
  { id: 'hof-suedost', gruppe: 'ecke', name: 'Südostecke des inneren Hofes', an: [60, 49.5], d: OST, quelle: HOFECKE },
  { id: 'innen-sued', gruppe: 'tor', name: 'Inneres Südtor', an: [3.2, 89.5], d: SUED, quelle: HOFTOR },
  { id: 'aussen-sued', gruppe: 'tor', name: 'Äußeres Südtor', he: 'שַׁעַר הַדָּרוֹם', an: [3.4, 170.5], d: SUED, quelle: HOFTOR },
  { id: 'kammer-parochet', gruppe: 'kammer', name: 'Kammer der Parochet', he: 'לִשְׁכַּת הַפָּרֹכֶת', an: [-90, 109], d: SUED, quelle: KAMMER },
  { id: 'hof-suedwest', gruppe: 'ecke', name: 'Südwestecke, hinter den Kammern', an: [-155.5, 109], d: NORD, quelle: HOFECKE },
  { id: 'hinter-kapporet', gruppe: 'kammer', name: 'Hinter dem Haus der Kapporet', he: 'אֲחוֹרֵי בֵּית הַכַּפֹּרֶת', an: [-155.5, 2], d: NORD, quelle: KAMMER },
  { id: 'hof-nordwest', gruppe: 'ecke', name: 'Nordwestecke, hinter den Kammern', an: [-155.5, -109], d: SUED, quelle: HOFECKE },
  { id: 'innen-nord', gruppe: 'tor', name: 'Inneres Nordtor', he: 'שַׁעַר הַצָּפוֹן הַפְּנִימִי', an: [3.2, -89.5], d: NORD, quelle: HOFTOR },
  { id: 'berg-nordwest', gruppe: 'bergecke', name: 'Nordwestecke des Berges', an: amBerg(-INNEN_AM_BERG, -INNEN_AM_BERG), d: OST, quelle: BERGECKE },
  { id: 'kiponos', gruppe: 'berg', name: 'Westtor des Berges', an: amBerg(...BERG.get('kiponos')), d: OST, quelle: BERGTOR },
  { id: 'berg-suedwest', gruppe: 'bergecke', name: 'Südwestecke des Berges', an: amBerg(-INNEN_AM_BERG, INNEN_AM_BERG), d: OST, quelle: BERGECKE },
  { id: 'chulda-west', gruppe: 'berg', name: 'Westliches Südtor des Berges', he: 'שַׁעַר הַר הַבַּיִת', an: amBerg(...BERG.get('chulda-west')), d: NORD, quelle: BERGTOR },
].map(({ an: [x, y], ...p }) => ({ ...p, wer: 'levi', x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 })); // prettier-ignore
const nr = (id) => POSTEN.findIndex((p) => p.id === id);
export const GRUPPEN = [
  ['tor', 'Tore der Höfe'],
  ['ecke', 'Ecken des inneren Hofes, außen'],
  ['kammer', 'Kammern und hinter dem Haus'],
  ['berg', 'Tore des Berges'],
  ['bergecke', 'Ecken des Berges, innen'],
];
/** Was an diesen Plätzen Annahme ist: [Art, Satz, Stelle] wie auf den Karten */
export const ANNAHMEN = {
  berg: ['vers', 'Die Mauer des Berges misst fünfhundert Ruten im Geviert. Dass sie fünf Tore hat, ist aus Middot 1:3 übernommen.', 'Jecheskel 42:20'],
  bergecke: ['vers', 'Die Mauer des Berges misst fünfhundert Ruten im Geviert; an ihren Ecken wacht man innen.', 'Jecheskel 42:20'],
  tor: ['annahme', 'Die Mischna zählt fünf Tore des Hofes. Hier sind es die fünf, durch die jemand geht; das äußere Osttor bleibt geschlossen.', 'Jecheskel 44:2, 11'],
  ecke: ['annahme', 'Die vier Ecken, außen, weil man im Hof nicht sitzt. Im Westen schließen die Kammern der Kohanim den Hof ab.', 'Rambam, Beit HaBechira 8:8'],
  kammer: ['annahme', 'Jecheskel nennt diese Kammern nicht einzeln; ihr Platz im äußeren Hof ist gewählt.', 'Middot 1:1'],
}; // prettier-ignore

const VORNORD = [0, -196],
  p0 = POSTEN[nr('hinter-kapporet')];
/** Plätze für kern/rollen/zug.js und wache.js. Nachts sind die inneren Tore zu; über die Höfe kommt man durch das äußere Nordtor. */
export const WACHHAUS = {
  posten: POSTEN,
  dabei: { x: p0.x, y: p0.y - 3.4, d: SUED }, // nördlich neben dem Wächter und ihm zugewandt (Tamid 27a); die Runde kommt von Süden
  ueber: new Map([
    [nr('aussen-nord'), [VORNORD]],
    [nr('berg-nordwest'), [[0, -150], VORNORD]],
  ]),
};

// ---------- Der Morgen des Kohen ----------
const RECHTS = 5, // auf der Rampe rechts hinauf und links hinab (Sewachim 6:3); rechts ist beim Hinaufgehen der Osten
  LINKS = -4.6,
  fussY = ALTAR.rampe.y1,
  LOS = [-25, 38],
  KIJORPLATZ = [KIJOR[0], KIJOR[1] + 3.8, NORD], // vor den südlichen Hähnen, wie beim Tamid (dienst.js)
  SCHAUFEL = [-12.7, 19.7, NORD];
export const GANG = [
  { id: 'kijor', ort: KIJORPLATZ, tut: ['rad', 'heiligen'] },
  { id: 'schaufel', ort: SCHAUFEL, tut: ['schaufel-nehmen'] },
  { id: 'oben', ort: [3, 6.5, OST + 0.5], ueber: [[RECHTS, fussY + 2.2], [RECHTS, 19.5]], tut: ['raeumen', 'asche-heben'] },
  { id: 'fuss', ort: [0, fussY + 2.3, NORD], ueber: [[LINKS, 15.5], [LINKS, fussY - 1]], tut: [] },
  { id: 'ost', ort: [10.6, fussY - 10, WEST], ueber: [[11, fussY + 2]], tut: ['ablegen'] },
  { id: 'zurueck', ort: SCHAUFEL, ueber: [[11, fussY + 2], [-11, fussY + 2]], tut: ['schaufel-zurueck'] },
]; // prettier-ignore
/** Am inneren Osttor, innen: Dort treffen sich die beiden Gruppen; im Zweiten Tempel lag dort die Kammer der Chawitin (Middot 1:4) */
const TREFFEN = {
  ost: { y: -7, reihe: -1, d: SUED },
  west: { y: -2.8, reihe: 1, d: NORD },
};
/** Plätze für kern/rollen/kohen.js, siehe dort ZWEITER */
export const KOHENHAUS = {
  lager: [KM + 3.4, -99.5, SUED + 0.2],
  abstieg: [KM - 4.4, -103, WEST],
  amFeuer: [KM - 1.6, -98.6, 2.6],
  schlafraum: [
    ...[-94.4, -91.6, -88.8].flatMap((y) => [KM - 7, KM - 5, KM + 5, KM + 7].map((x) => [x, y])),
    ...[-75, -67].flatMap((y) => [KM - 6.4, KM - 4.2, KM + 4.2, KM + 6.4].map((x) => [x, y])),
    [KM - 7.4, -58.2],
  ],
  blickt: [KM, -66],
  tuer: { klopft: [KM, -53], innen: [KM, -66.4, NORD] },
  tafel: [KM, -88.9, NORD],
  runden: {
    ost: {
      weg: [[KM, -65.4], [KM, -52], [-45, -45], [-26, -37], [26, -37], [27.5, -47.6], [36, -47.6], [42.8, -40]],
      tempo: 2.6,
      d: SUED,
    },
    west: {
      weg: [[KM, -65.4], [KM, -52], [-45, -45], [-21.5, -30], [-21.5, 27], [-12, 47.8], [27.5, 47.8], [36.6, 40], [36.6, 3]],
      tempo: 3.6,
      d: NORD,
    },
  }, // prettier-ignore
  trifft(gruppe, j) {
    const { y, reihe, d } = TREFFEN[gruppe];
    return [44.6 - (j % 2) * 3.6, y + reihe * Math.floor(j / 2) * 2, d];
  },
  /** Gelost wird im Süden des inneren Hofes: Eine Quaderhalle beschreibt Jecheskel nicht */
  raum: () => ({
    mitte: LOS,
    tuer: [[20, 30], [4, 48.2], [-13, 48]],
    hinaus: [[-22.4, 31.4], [-21.8, 26.5], [-21.4, 20.5]],
    raum: { x0: -47, x1: -11.2, y0: 24, y1: 49.4 },
    fackeln: [[-34.5, 46], [-16, 46.4]],
    rand: [-19.4, 38],
    abseits: Array.from({ length: 13 }, (_, i) => [i < 7 ? -34.5 : -36.7, 30.5 + (i % 7) * 2]),
  }), // prettier-ignore
  gang: GANG,
  schaufel: [SCHAUFEL[0] + 0.15, SCHAUFEL[1] - 1.5, NORD], // dort liegt sie, bis man sie nimmt (Tamid 1:4)
  haufen: [ALTAR.rampe.halb + 1, fussY - 10],
  kijor: KIJOR,
  amKijor: Array.from({ length: 10 }, (_, i) => {
    const a = -0.85 - (i * (2 * PI - 1.7)) / 9; // ringsum; im Süden bleibt Platz für den, der zuerst kam
    return [KIJOR[0] + Math.sin(a) * 4.6, KIJOR[1] + Math.cos(a) * 4.6];
  }),
  sued: () => true,
  takt: 1.9, // durch die Tür und den Weg von einer Elle geht einer nach dem anderen
  sprung: {
    kijor: [-20, 24, NORD],
    oben: [LINKS, 27.5, SUED],
    ost: [44, -30, SUED],
    west: [36.6, 24, NORD],
  },
  /** Bis zur Tür der Kammer darf auch, wer heute noch nicht untergetaucht ist (Joma 3:3) */
  stufe(x, y) {
    if (y < -55) return 'nashim';
    if (abs(y) < (x < BAU.vorn.x0 ? BAU.zellen.halb : BAU.vorn.halb) && x < BAU.vorn.x1) return 'heichal';
    return x < -ALTAR.halb && abs(y) <= ALTAR.halb ? 'ulam-altar' : 'kohanim';
  },
};
/** Im Boden der Kammer: der Abgang zum Tauchbad, das Kohlenbecken, die Platte über den Schlüsseln (Middot 1:9; Tamid 1:1) */
export const KAMMERDINGE = {
  abgang: { x0: KM - 8, x1: KM - 5.6, y0: -103.9, y1: -102.1 },
  becken: [KM, -101.3],
  platte: [KM, -90.6],
};
/** Am Schabbat und an Jom Kippur trägt niemand eine Fackel; Lampen vom Vorabend stehen am Weg (Rambam, Beit HaBechira 8:12) */
export const LAMPEN = [[KM + 8, -73.5], [KM - 8, -101], [KM + 3, -52.5], [-46, -42], [-28.5, -34], [0, -46.5], [24, -40], [46, -44], [46.4, 1], [34, 2], [34, 46.5], [-9.8, 49.2], [-24, -28], [-24, 22], [-34.5, 46], [-16, 46.4]]; // prettier-ignore
export const LOSKREIS = (i, n) => imKreis(i, n, LOS);

// ---------- Gehen ----------
const rund = (v) => Math.round(v * 4096) / 4096;
const imRecht = (x, y, [x0, x1, y0, y1], luft = 0) => x > x0 - luft && x < x1 + luft && y > y0 - luft && y < y1 + luft;
const LUFT = 0.45;
/** Was in der Kammer steht, wie in innenbau.js: Tische und Bänke, Fächer, die Zwischenwand mit ihrer Tür */
const KAMMERSPERREN = [
  ...[-1, 1].flatMap((v) => [-63, -71, -79].map((y) => [KM + v * 5.5 - 2.5, KM + v * 5.5 + 2.5, y - 3, y + 3])),
  [R.x0, R.x0 + 1.7, R.y0, R.wand - 1.5],
  [R.x1 - 1.7, R.x1, R.y0, R.wand - 1.5],
  [R.x0, KM - 1.6, R.wand - 0.5, R.wand + 0.5],
  [KM + 1.6, R.x1, R.wand - 0.5, R.wand + 0.5],
  [KM - 0.9, KM + 0.9, KAMMERDINGE.becken[1] - 0.9, KAMMERDINGE.becken[1] + 0.9],
  Object.values(KAMMERDINGE.abgang),
];
/** Acht Stufen führen von der Tür hinab (46:19, Raschi) */
const treppe = (y) => HOCH.innen - 0.5 * (-56 - y);
const aufTreppe = (x, y) => y > -64 && abs(x - KM) < 2;
/** Höhe unter den Füßen; null = hier steht dieser Kohen nicht */
export function kohenhoehe(x, y) {
  if (y < -54.4) return aufTreppe(x, y) ? Math.min(HOCH.innen, treppe(y)) : HOCH.aussen;
  return hoeheBei(x, y);
}
/** Kammer, Platz der zwanzig Ellen, innerer Hof und Altar; die Tore sind in der Nacht geschlossen */
export function kohenfrei(x, y) {
  if (y < -54.4) {
    if (y > -56.1 || aufTreppe(x, y)) return abs(x - KM) < 1.6 - (y > -56.1 ? 0.3 : 0) + (y < -56.1 ? 0.3 : 0);
    if (!imRecht(x, y, [R.x0, R.x1, R.y0, R.y1], -LUFT)) return false;
    if (abs(x - KM) < 3.1 && y > -64) return false; // neben der Treppe
    return !KAMMERSPERREN.some((r) => imRecht(x, y, r, LUFT));
  }
  const H = HOF.innen - 0.52, // etwas weiter, als jecheskel.js die Mauer sperrt
    D = DURCHLASS;
  // »Ein Weg von einer Elle« führt vom Platz in den Hof (42:4): einer hinter dem anderen
  if (abs(y) > H - 4 && abs(y) < D.bis && abs(x - (D.x0 + D.x1) / 2) < 0.52) return true;
  if (x < -H) {
    if (x < -149.5 || abs(y) > 54.5) return false;
    if (abs(y) < BAU.vorn.halb + LUFT && x > BAU.vorn.x0 - LUFT) return abs(y) < BAU.tor && !versperrt(x, y);
    if (abs(y) < BAU.zellen.halb + LUFT) return !versperrt(x, y);
    return !imRecht(x, y, [KOHANIMKUECHE.x0, KOHANIMKUECHE.x1, KOHANIMKUECHE.y0, KOHANIMKUECHE.y1], LUFT);
  }
  if (abs(x) > H || abs(y) > H) return false;
  if (amAltar(x, y)) return true;
  return !versperrt(x, y);
}
/** Oben auf dem Altar und auf der Rampe, nicht im Feuer und nicht am Rand */
function amAltar(x, y) {
  // Ganz unten ist sie so niedrig, dass man zur Seite heruntertreten kann
  const halb = ALTAR.rampe.halb + (y > fussY - 2.6 ? 0.6 : -LUFT);
  if (abs(x) < halb && y > ALTAR.halb - 3.5 && y < fussY + 0.6) return true;
  const A = ALTAR.halb - 2.7;
  return abs(x) < A && abs(y) < A && !Object.values(MAARACHA).some(([x0, y0, x1, y1]) => imRecht(x, y, [x0, x1, y0, y1], 0.2)); // prettier-ignore
}

/** Auf der Treppe, in den Türen und im Weg von einer Elle geht man hintereinander und weicht nicht zur Seite aus */
const eng = ({ x, y }) =>
  (abs(x - KM) < 2.2 && y > -65.5 && y < -53.6) ||
  (abs(x - KM) < 2.2 && abs(y - R.wand) < 1.6) ||
  (abs(x + 49.5) < 2.4 && abs(abs(y) - 51.5) < 3.4);
function hintereinander({ x, y, vx, vy }, nah) {
  const v = hypot(vx, vy) || 1;
  let k = 1;
  for (const n of nah) {
    const [dx, dy] = [n.x - x, n.y - y],
      weit = hypot(dx, dy);
    if (weit < 1.7 && dx * vx + dy * vy > 0.5 * weit * v) k = Math.min(k, max(0.15, (weit - 0.8) / 0.9));
  }
  return { vx: vx * k, vy: vy * k };
}

/** Gelände und Wege für den Kern, auf dem Blatt des Hauses */
function erzeugeGelaende(boden, steht) {
  const frei = (x, y, vx = x, vy = y) => steht(x, y, vx, vy) && abs(boden(x, y) - boden(vx, vy)) < 0.75 + 0.25 * hypot(x - vx, y - vy); // prettier-ignore
  /** Der nächste freie Platz */
  function daneben(x, y) {
    if (steht(x, y)) return [x, y];
    for (let r = 0.5; r < 9; r += 0.5)
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * 2 * PI,
          p = [x + Math.cos(a) * r, y + Math.sin(a) * r];
        if (steht(...p)) return p;
      }
    return [x, y];
  }
  const gelaende = {
    boden,
    frei: daneben,
    bewege(p, dx, dy) {
      const an = { art: 'wand', was: 'Wand' };
      if (!dx && !dy) {
        const [x, y] = daneben(p.x, p.y);
        return { x, y, z: boden(x, y), an: null };
      }
      const quer = abs(dx) > abs(dy);
      for (const [a, b] of [[dx, dy], quer ? [dx, 0] : [0, dy], quer ? [0, dy] : [dx, 0]]) {
        // Auf dem Raster des Kerns, sonst stünde man nach dem Runden in der Mauer
        const [x, y] = [rund(p.x + a), rund(p.y + b)];
        if ((a || b) && frei(x, y, p.x, p.y)) return { x, y, z: boden(x, y), an: a === dx && b === dy ? null : an };
      }
      return { x: p.x, y: p.y, z: p.z, an };
    },
  };
  /** Auch zwischen zwei Punkten des Netzes ist frei: So schneidet kein Weg eine Mauerecke */
  const strecke = (x, y, vx = x, vy = y) => {
    const n = Math.ceil(hypot(x - vx, y - vy) / 0.4);
    if (n < 2 || n > 5) return frei(x, y, vx, vy);
    for (let i = 1, [a, b] = [vx, vy]; i <= n; i++) {
      const [u, v] = [vx + ((x - vx) * i) / n, vy + ((y - vy) * i) / n];
      if (!frei(u, v, a, b)) return false;
      [a, b] = [u, v];
    }
    return true;
  };
  const merk = new Map();
  /** Wege sucht dieselbe Rechnung, mit der man hier durch Tippen geht; null = es führt keiner hin */
  function weg(von, nach) {
    const s = [...von, ...nach].map((v) => v.toFixed(1)).join();
    if (!merk.has(s)) {
      if (merk.size > 400) merk.clear();
      const [a, b] = [daneben(...von), daneben(...nach)],
        w = findeWeg(strecke, a, b),
        ende = w?.at(-1) ?? a;
      merk.set(s, hypot(ende[0] - b[0], ende[1] - b[1]) < 1.6 ? [a, ...(w ?? [])] : null);
    }
    return merk.get(s)?.map((p) => [...p]) ?? null;
  }
  return { gelaende, wege: { weg, ausweichen: (f, nah) => (eng(f) ? hintereinander(f, nah) : ausweichen(f, nah)) }, frei }; // prettier-ignore
}
/** Der Berg und die Höfe, überall wo man hier auch sonst geht */
export const levigelaende = () =>
  erzeugeGelaende(
    (x, y) => stand(...nachWelt(x, y)) - GIPFEL,
    (x, y, vx = x, vy = y) => freiInWelt(...nachWelt(x, y), ...nachWelt(vx, vy)) && max(abs(x), abs(y)) < 4000,
  );
export const kohengelaende = () => erzeugeGelaende(kohenhoehe, kohenfrei);
