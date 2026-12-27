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
  { id: 'siegel', name: 'Jochanan und Achija', zusatz: 'Siegel und Nesachim', gruppe: 'Tempelberg', ort: zu(372, 124, 375.5, 113) }, // prettier-ignore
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
