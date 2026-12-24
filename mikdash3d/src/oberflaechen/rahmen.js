// Rahmen für die Oberflächen: anmelden, starten, umschalten, Wahl merken.
// Es läuft immer genau eine. Kommt eine nicht hoch, übernimmt »klassisch«; die Seite bleibt nie leer.
import { klassisch } from './klassisch.js';

/** Startansicht, solange nichts gewählt ist */
const STANDARD = 'betrachten';
const SPEICHER = 'minhal_3d_oberflaeche',
  angemeldet = new Map();
let laufend = null;

const gemerkt = () => {
  try {
    return localStorage.getItem(SPEICHER);
  } catch {
    return null; // Speicher gesperrt: Startansicht
  }
};
function merke(id) {
  try {
    localStorage.setItem(SPEICHER, id);
  } catch {
    // ohne Speicher gilt die Wahl nur für diese Sitzung
  }
  // ?ansicht hat Vorrang vor Gemerktem. Bliebe die alte Angabe stehen, wäre die neue Wahl nach dem Neuladen weg.
  const adresse = new URL(location.href);
  if (!adresse.searchParams.has('ansicht')) return;
  adresse.searchParams.set('ansicht', id);
  try {
    history.replaceState(history.state, '', adresse);
  } catch {
    // Adresse nicht änderbar (etwa in einer eingebetteten Seite): gilt bis zum Neuladen
  }
}

/** Auswahl im Seitenkopf; erscheint erst, wenn es etwas zu wählen gibt. */
function zeichneWahl() {
  const wahl = document.getElementById('oberflaechenwahl');
  if (!wahl) return;
  wahl.replaceChildren(...liste().map(({ id, name }) => new Option(name, id)));
  wahl.value = aktuelle();
  wahl.hidden = angemeldet.size < 2;
  wahl.onchange = () => wechsle(wahl.value);
}

function beende(o) {
  try {
    o.stopp();
  } catch (e) {
    console.error(`Oberfläche »${o.id}« ließ sich nicht sauber beenden:`, e);
  }
}
/** Startet die Oberfläche; true, wenn sie danach läuft und nicht inzwischen eine andere. */
function schalteAuf(o) {
  if (o === laufend) return true;
  if (laufend) beende(laufend);
  laufend = o;
  // Vor start(), damit dort schon der eigene Stil gilt und Größen messbar sind
  document.body.dataset.oberflaeche = o.id;
  const gescheitert = (e) => {
    console.error(`Oberfläche »${o.id}« ließ sich nicht starten:`, e);
    // Der Rückfall ist keine Wahl und wird nicht gemerkt.
    if (laufend === o && o.id !== klassisch.id) schalteAuf(finde(klassisch.id));
  };
  try {
    // start() darf auch ein Versprechen liefern, etwa wenn es Teile nachlädt.
    o.start()?.then?.(null, gescheitert);
  } catch (e) {
    gescheitert(e);
  }
  if (laufend !== o) return false;
  zeichneWahl();
  window.dispatchEvent(new CustomEvent('oberflaeche', { detail: { id: o.id } }));
  return laufend === o;
}
const finde = (id) => angemeldet.get(id) || angemeldet.get(klassisch.id) || klassisch;

/** Meldet eine Oberfläche an: { id, name, start(), stopp() }. Dieselbe id ersetzt die frühere Anmeldung. */
export function melde(oberflaeche) {
  angemeldet.set(oberflaeche.id, oberflaeche);
  zeichneWahl();
}
/** Wechselt und merkt sich die Wahl; unbekannte id → »klassisch«. */
export function wechsle(id) {
  const o = finde(id);
  if (schalteAuf(o)) merke(o.id);
}
/** id der laufenden Oberfläche; vor dem ersten Start steht die klassische Seite da. */
export const aktuelle = () => laufend?.id ?? klassisch.id;
/** [{ id, name }] in der Reihenfolge der Anmeldung */
export const liste = () => [...angemeldet.values()].map(({ id, name }) => ({ id, name }));
/** Erster Start, nach allen Anmeldungen: ?ansicht=…, sonst die gemerkte Wahl, sonst STANDARD (dann true). */
export function starte() {
  const gewaehlt = new URLSearchParams(location.search).get('ansicht') || gemerkt();
  schalteAuf(finde(gewaehlt || STANDARD));
  return !gewaehlt;
}
