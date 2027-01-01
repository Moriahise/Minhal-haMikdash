// Farben von Haus und Höfen
import { farbe } from './formen.js';

export const [MAUERTON, STEIN, HELL, SIMS, PLATTEN, INNEN, DACH, SCHATTEN, ZEDER, TUERGOLD, GOLD, BRONZE, ROT, GLUT] = ['#e6d3a8', '#eddcb6', '#fbf5e6', '#f6ecd2', '#dccba1', '#e8dbba', '#dfcfa6', '#4c4234', '#8d5a34', '#c9973f', '#e0b04a', '#a8713a', '#a8402f', '#5d4a38'].map(farbe); // prettier-ignore
/** Wo das aufgeschnittene Haus endet */
export const SCHNITTFLAECHE = farbe('#b5835a');
/** Gold an den Wänden des Heichal, die Zeichnung darauf und die goldenen Geräte; Leinen und Silber */
export const [WANDGOLD, HELLGOLD, TIEFGOLD, GERAET] = ['#e6b45a', '#fff3cf', '#a8701f', '#ffd560'].map(farbe);
export const [LEINEN, SILBER, VORHANG, WASSER] = ['#f7f3e8', '#c9ccd0', '#7d3f74', '#8fb9c4'].map(farbe);
