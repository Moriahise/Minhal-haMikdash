// Die sechs Mikwen im künftigen Haus, wie sie im Menü stehen. Klein, damit das Menü nicht die ganzen Räume lädt; Karten: mikwenkarten.js
import { MIKWEN } from '../daten/mikwen.js';

const NAMEN = {
  majim: 'Auf der Mauer am Südtor',
  parwa: 'Auf dem Dach der heiligen Kammern',
  moked: 'Unter dem Nordtor',
  mezoraim: 'Im Eckhof der Mezoraim',
  oelberg: 'Auf dem Ölberg',
  stadt: 'Am Stufenweg',
};
export const MIKWENNAMEN = MIKWEN.map((m, i) => ({ id: m.id, nr: i + 1, name: NAMEN[m.id], he: m.he, wer: m.wer }));
