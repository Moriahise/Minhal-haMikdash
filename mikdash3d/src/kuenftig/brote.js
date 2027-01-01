// Das Backen im künftigen Haus: wo jeder Handgriff geschieht und in welcher Reihenfolge. Reine Rechnung, in Ellen auf dem Blatt des
// Hauses (jecheskel.js). Die Sätze mit ihren Quellen stehen in brotekarten.js, gezeichnet wird in brotebau.js.
//
// Zwei Backplätze: Was man draußen knetet oder bäckt (Dankopfer und Nasir, Rambam Maasse HaKorbanot 9:24; der Teig für Lechem
// HaPanim und die zwei Brote, Menachot 11:2), geschieht in einem der vier Höfe zum Kochen (Jecheskel 46:21–24). Was drinnen gebacken
// wird, in der Küche der Kohanim (46:19–20).
import { HOCH, ECKHOEFE } from './jecheskel.js';
import { AUGE } from './dienst.js';

const { atan2, hypot, max } = Math,
  nordost = ECKHOEFE.find((e) => e.x0 > 0 && e.y0 < 0);
/** Mitte des Backtisches: [x, y, Boden]. Man steht südlich davon und schaut nach Norden, wo die Herde stehen. */
export const BACKPLATZ = {
  volk: { mitte: [(nordost.x0 + nordost.x1) / 2, nordost.y0 + 15, HOCH.aussen], ofen: 1 },
  kohanim: { mitte: [-139, -46.5, HOCH.innen], ofen: 1.5 },
};
/** Der Tisch: halbe Länge, halbe Tiefe, Höhe; x des Ofens rechts und des Herdes links; Maße sind Annahme */
export const TISCH = { lang: 3.6, tief: 1.1, hoch: 1.9 },
  OFEN = { x: 5.9, hoch: 1.9 },
  HERD = { x: -5.4, hoch: 1.5 };

// platz = tisch (Mitte), ofen, herd; tief = so weit hinten liegt, worauf man schaut; n = so viele Brote gehen durch die Hände
// prettier-ignore
const LISTE = [
  // Das Dankopfer
  { id: 'mehl', folge: 'toda', ort: 'volk', dauer: 11, n: 6 },
  { id: 'sauerteig', folge: 'toda', ort: 'volk', dauer: 8 },
  { id: 'chametz', folge: 'toda', ort: 'volk', dauer: 13, n: 10, art: 'chametz', guss: 'wasser' },
  { id: 'challot', folge: 'toda', ort: 'volk', dauer: 13, n: 10, art: 'challa', guss: 'oel' },
  { id: 'rekikin', folge: 'toda', ort: 'volk', dauer: 13, n: 10, art: 'rakik', guss: 'wasser' },
  { id: 'rewucha', folge: 'toda', ort: 'volk', dauer: 14, n: 10, art: 'rewucha', guss: 'kochend' },
  { id: 'ofen', folge: 'toda', ort: 'volk', platz: 'ofen', dauer: 12, n: 6, art: 'challa' },
  { id: 'kruste', folge: 'toda', ort: 'volk', platz: 'ofen', dauer: 9 },
  { id: 'braten', folge: 'toda', ort: 'volk', platz: 'herd', dauer: 12, n: 5, art: 'rewucha' },
  { id: 'bestreichen', folge: 'toda', ort: 'volk', dauer: 12, n: 3, art: 'rakik' },
  { id: 'auslegen', folge: 'toda', ort: 'volk', dauer: 10, n: 10, tief: -0.15 },
  { id: 'teruma', folge: 'toda', ort: 'volk', dauer: 9, n: 4, tief: -0.15 },
  // Der Nasir
  { id: 'nasir', folge: 'nasir', ort: 'volk', dauer: 13, n: 10, art: 'challa', guss: 'oel' },
  { id: 'nasir-korb', folge: 'nasir', ort: 'volk', dauer: 9, n: 10 },
  // Die Menachot
  { id: 'solet', folge: 'mincha', ort: 'kohanim', dauer: 13 },
  { id: 'machawat', folge: 'mincha', ort: 'kohanim', platz: 'herd', dauer: 12, n: 3, art: 'challa' },
  { id: 'marcheschet', folge: 'mincha', ort: 'kohanim', platz: 'herd', dauer: 12, n: 3, art: 'weich' },
  { id: 'tanur', folge: 'mincha', ort: 'kohanim', platz: 'ofen', dauer: 12, n: 6, art: 'challa' },
  { id: 'petitim', folge: 'mincha', ort: 'kohanim', dauer: 14, n: 4, art: 'challa' },
  // Die Chawitin des Hohepriesters
  { id: 'chawitin', folge: 'chawitin', ort: 'kohanim', dauer: 11, n: 6 },
  { id: 'zwoelf', folge: 'chawitin', ort: 'kohanim', dauer: 14, n: 12, art: 'rewucha', guss: 'kochend' },
  { id: 'roesten', folge: 'chawitin', ort: 'kohanim', platz: 'herd', dauer: 12, n: 5, art: 'rewucha' },
  { id: 'falten', folge: 'chawitin', ort: 'kohanim', dauer: 12, n: 6 },
  // Lechem HaPanim
  { id: 'panim-teig', folge: 'panim', ort: 'volk', dauer: 11, n: 1, art: 'panim', guss: 'wasser' },
  { id: 'panim-form', folge: 'panim', ort: 'volk', dauer: 9 },
  { id: 'panim-ofen', folge: 'panim', ort: 'kohanim', platz: 'ofen', dauer: 11, n: 2 },
  { id: 'panim-tisch', folge: 'panim', ort: 'kohanim', dauer: 9, n: 2, tief: -0.15 },
  // Die zwei Brote zu Schawuot
  { id: 'zwei-teig', folge: 'zwei', ort: 'volk', dauer: 11, n: 1, art: 'zwei', guss: 'wasser' },
  { id: 'zwei-hoerner', folge: 'zwei', ort: 'volk', dauer: 9 },
  { id: 'zwei-ofen', folge: 'zwei', ort: 'kohanim', platz: 'ofen', dauer: 11, n: 1 },
  { id: 'zwei-tisch', folge: 'zwei', ort: 'kohanim', dauer: 7, n: 2 },
];
/** Die sechs Arten zu backen, in der Reihenfolge des Menüs */
export const FOLGEN = ['toda', 'nasir', 'mincha', 'chawitin', 'panim', 'zwei'];
/** Wo man steht, auf dem eigenen Maß des Backplatzes: [x, y] und der Punkt, auf den man schaut [x, y, Höhe] */
const PLATZ = {
  tisch: (s) => [
    [0, 1.85],
    [0, s.tief ?? 0.35, TISCH.hoch + 0.1],
  ],
  ofen: (s) => [[OFEN.x, BACKPLATZ[s.ort].ofen + 1.05], [OFEN.x, -0.3 * BACKPLATZ[s.ort].ofen, 1.35]], // prettier-ignore
  herd: () => [
    [HERD.x, 1.75],
    [HERD.x, 0.15, HERD.hoch + 0.2],
  ],
};
export const SCHRITTE = LISTE.map((o, nr) => {
  const { mitte } = BACKPLATZ[o.ort],
    [[x, y], [a, b, h]] = PLATZ[o.platz ?? 'tisch'](o);
  return {
    platz: 'tisch',
    ...o,
    nr,
    steht: [mitte[0] + x, mitte[1] + y, mitte[2]],
    w: atan2(a - x, y - b),
    neigung: max(-1.05, atan2(h - AUGE, hypot(a - x, b - y))),
    // Von draußen nach drinnen springt das Bild: Das ist ein Weg durch den halben Hof
    sprung: !nr || LISTE[nr - 1].ort !== o.ort,
  };
});
/** Wer neben einem mitbäckt: [Modell, x, y, Richtung (0 = Süden), Bewegung, Gerät] */
export const LEUTE = {
  volk: [
    ['pilger', -2.4, -2.05, 0, 'Work'],
    ['pilgerin', 1.6, -2.15, 0.15, 'Work'],
    ['pilger', -7.4, 2.9, 2.5, 'Idle'],
    ['levi', 1.5, -11, Math.PI, 'Work'],
    ['levi', -9.5, -11, Math.PI, 'Work'],
  ],
  kohanim: [
    ['kohen', -2.2, -1.9, 0, 'Work'],
    ['kohen', 1.8, -1.95, 0, 'Work'],
    ['kohen', 6.6, -3.6, Math.PI + 0.3, 'Work'],
  ],
};
export const nummer = (id) => SCHRITTE.findIndex((s) => s.id === id);
/** Die Schritte einer Folge */
export const folge = (name) => SCHRITTE.filter((s) => s.folge === name);
/** Der wievielte Handgriff einer Handlung ist es, und wie weit ist er: [Zahl, 0 … 1]; am Ende [n, 0] */
export function griff(u, n) {
  const v = max(0, u) * n;
  return u >= 1 ? [n, 0] : [Math.floor(v), v % 1];
}
