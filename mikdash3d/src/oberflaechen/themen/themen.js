// Die Themen neben dem Mikdash: ihre Namen, das laufende Thema und der Weg zurück, wenn ein Raum geschlossen wird.
import { country, LAND_SITE_BY_ID } from '../../data/orte.js';
import { RITUAL_SCOPES } from '../../data/riten.js';
import { landscape } from '../../scene/landschaft.js';
import { setCountryScope } from '../../ui/land.js';
import { roomView } from '../../ui/raumpanel.js';

const ORTE = 'Orte',
  FELD = 'Vom Feld zum Mikdash',
  GERICHT = 'Beit Din und Reinheit';
// [Kennung, Name, Erklärung, Gruppe]
const THEMEN = [
  ['mikdash', 'Mikdash', 'Das Haus, maßstäblich', ORTE],
  ['jerusalem', 'Jerusalem', 'Stadt, Täler, Wasser', ORTE],
  ['land', 'Ganzes Land', '48 Levitenstädte', ORTE],
  ['bikkurim', 'Bikkurim', 'Reise der Erstlinge', FELD],
  ['tithes', 'Zehntabgaben', 'Teruma und Ma’asrot', FELD],
  ['firstborn', 'Bechor', 'Erstgeburt der Tiere', FELD],
  ['pidyon', 'Pidjon HaBen', 'Der erste Sohn', FELD],
  ['moon', 'Neumond', 'Zeugen vor Gericht', GERICHT],
  ['refuge', 'Ir Miklat', 'Zufluchtsstadt', GERICHT],
  ['eglah', 'Eglah Arufah', 'Der Täter ist unbekannt', GERICHT],
  ['para', 'Para Aduma', 'Asche und Wasser', GERICHT],
];
const NAMEN = new Map(THEMEN.map(([id, name]) => [id, name]));
export const themenliste = () =>
  THEMEN.map(([id, name, unterzeile, gruppe]) => ({
    text: name,
    unterzeile,
    gruppe,
    aktiv: !roomView && country.scope === id,
    wahl: () => waehleThema(id),
  }));
export const themenname = () =>
  (country.scope === 'land' && LAND_SITE_BY_ID.get(country.city)?.name) || NAMEN.get(country.scope);
/** Themen mit Schritten und eigenem Takt */
export const hatAblauf = () => !roomView && (country.scope === 'bikkurim' || RITUAL_SCOPES.includes(country.scope));

// Räume liegen im Bestand immer in Jerusalem. Wer einen Raum schließt, soll aber dort stehen, wo er vorher war.
let thema = 'mikdash',
  imRaum = false,
  landschaft = '';
export function folgeThema() {
  if (roomView) {
    if (!imRaum) landschaft = landscape.mode;
    imRaum = true;
    return;
  }
  // Eine andere Landschaft heißt: Jemand ist mit Absicht nach Jerusalem gegangen.
  if (imRaum && country.scope === 'jerusalem' && thema !== 'jerusalem' && landscape.mode === landschaft)
    setCountryScope(thema);
  imRaum = false;
  thema = country.scope;
}
function waehleThema(id) {
  setCountryScope(id);
  thema = id; // auch Jerusalem aus einem Raum heraus ist eine Wahl, kein geschlossener Raum
  imRaum = false;
}
/** Eine Ebene zurück: vom Raum ins Thema, von der Stadt ins Land, vom Thema ins Mikdash */
export function zurueck() {
  if (roomView) waehleThema(thema);
  else if (country.scope === 'land' && country.city) document.getElementById('landoverview').click();
  else waehleThema('mikdash');
  folgeThema();
}
export const zurueckname = () =>
  roomView
    ? 'Zurück'
    : country.scope === 'land' && country.city
      ? 'Land'
      : country.scope === 'mikdash'
        ? ''
        : 'Mikdash';
