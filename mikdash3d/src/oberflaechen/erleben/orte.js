// Wo man zu Fuß beginnen oder hingehen kann: Ausgangspunkte [x, y, Blickrichtung] in Ellen, von außen nach innen.
import { ASARA, HEICHAL } from '../../mikdash/masse.js';

const M = ASARA.mitte,
  WEST = -Math.PI / 2,
  NORD = Math.PI,
  SUED = 0;
/** Blick von [x, y] nach [zx, zy] */
const zu = (x, y, zx, zy) => [x, y, Math.atan2(zx - x, zy - y)];

export const ORTE_ZU_FUSS = [
  // Wer eintritt, geht rechts hinein und rechts herum (Middot 2:2); das rechte der beiden Chulda-Tore liegt im Osten.
  { id: 'chulda', name: 'Chulda-Tor', zusatz: 'Eingang im Süden', gruppe: 'Tempelberg', ort: [190, 374, NORD] },
  { id: 'osttor', name: 'Osttor', zusatz: 'Schuschan-Tor', gruppe: 'Tempelberg', ort: [388, M, WEST] },
  { id: 'soreg', name: 'Vor dem Soreg', zusatz: 'im Osten', gruppe: 'Tempelberg', ort: [366, M + 6, WEST] },
  { id: 'norden', name: 'Nordseite', zusatz: 'vor dem Beit HaMoked', gruppe: 'Tempelberg', ort: [35, -60, SUED] },
  { id: 'nashim', name: 'Ezrat Naschim', zusatz: 'am Eingang', gruppe: 'Höfe', ort: [318, M, WEST] },
  { id: 'stufen', name: 'Die 15 Stufen', zusatz: 'vor Schaar Nikanor', gruppe: 'Höfe', ort: [222, M, WEST] },
  { id: 'jisrael', name: 'Ezrat Jisrael', zusatz: 'elf Ellen breit', gruppe: 'Höfe', ort: [182, M + 9, WEST] },
  { id: 'altar', name: 'Am Altar', zusatz: 'von Südosten', gruppe: 'Höfe', ort: zu(170.5, 112, 149, 76) },
  { id: 'kijor', name: 'Am Kijor', zusatz: 'zwischen Ulam und Altar', gruppe: 'Höfe', ort: zu(131, 118, 121, 104) },
  {
    id: 'norden-altar',
    name: 'Bei den Ringen',
    zusatz: 'Norden des Altars',
    gruppe: 'Höfe',
    ort: zu(166, 50, 140, 40),
  },
  { id: 'ulam', name: 'Vor dem Ulam', zusatz: 'am Fuß der Stufen', gruppe: 'Das Haus', ort: [131.3, M, WEST] },
  {
    id: 'heichal',
    name: 'Im Heichal',
    zusatz: 'vor der Menora',
    gruppe: 'Das Haus',
    ort: [HEICHAL.kodesch[1] - 3, M, WEST],
  },
];

// Von wo aus man einem Dienst zusieht; ziel ist seine Stelle. Die Zuordnung folgt event.site wie in erklaerung.js.
const ZUSEHEN = {
  altar: zu(170.5, 112, 149, 76),
  heichal: zu(HEICHAL.kodesch[1] - 3, M, 60, M),
  inner: [131.3, M, WEST],
  levi: zu(181, 88, 174, M),
  water: zu(131, 118, 121, 104),
  gazit: zu(170.2, 137.6, 176, 146),
  moked: zu(35, -7, 35, -19),
  animals: zu(35, 14, 35, 0),
  women: [285, M, WEST],
  wood: zu(285, 40, 307, 20),
  roofbath: zu(158, 27.4, 156, 0),
  watch: [366, M + 6, WEST],
};
export const platzZum = (e) =>
  /Birkat Kohanim|Ketoret/.test(e?.title ?? '') ? [131.3, 82, WEST] : (ZUSEHEN[e?.site] ?? ZUSEHEN.altar);
