// Zeitstufen, „Zum nächsten Dienst“ und mitlaufendes „Jetzt in Jerusalem“.
// In den Stufen Echtzeit und Ruhig folgt die Uhr der Geräteuhr statt den gezeichneten Bildern: Langsame Bilder,
// ein verdeckter Browsertab oder ein zugeklapptes Gerät werden beim nächsten Bild nachgeholt.
import '../ui/para.js'; // legt die Auswertungsreihenfolge fest – muss der erste Import bleiben
import { addDays, dayNum } from './kalender.js';
import { $, israelNow } from './tagesablauf.js';
import {
  ECHTZEIT,
  NACH_UHR,
  Y,
  advance,
  applyIsraelTime,
  events,
  refresh,
  save,
  setDay,
  sim,
  toast,
} from './engine.js';
import { jumpToIsraelNow } from '../ui/stadtquellen.js';

/** speed = Sekunden je Tag, kleiner = schneller */
export const ZEITSTUFEN = [
  { speed: 86400, name: 'Echtzeit', zusatz: '1 Minute = 1 Minute' },
  { speed: 8640, name: 'Ruhig', zusatz: '10-fach' },
  { speed: 180, name: 'Beobachten', zusatz: '3 Min. / Tag' },
  { speed: 60, name: 'Tageslauf', zusatz: '1 Min. / Tag' },
  { speed: 10, name: 'Jahreslauf', zusatz: '10 Sek. / Tag' },
  { speed: 0.8, name: 'Jahresüberblick', zusatz: '0,8 Sek. / Tag' },
];
// So viele Tage werden nach einer Pause einzeln nachgeholt und gebucht. Nach längeren Pausen springt die Uhr wie beim
// Öffnen der Seite: richtige Zeit, aber keine Buchung der übersprungenen Tage.
export const NACHHOLEN = 31;

let gestellt = Date.now(); // Geräteuhr beim letzten Bild
// Nur beim Mitlaufen gesetzt: was die Uhr zuletzt selbst eingestellt hat. Steht in sim etwas anderes, hat jemand die Zeit
// von Hand geändert – gleich, ob über Regler, Tagesleiste, Kalender, Tempo, Pause, Dienstwahl oder eine Sicherung.
let stand = null;
const ERSTSTART = 'minhal_3d_echtzeit_begonnen';
const merke = () => (stand = { sim, iso: sim.iso, h: sim.h, speed: sim.speed });
if (sim.speed === ECHTZEIT) merke(); // Beim Öffnen steht die Uhr bereits auf der Zeit in Israel.

/** Folgt die Uhr noch der Uhr in Israel? Ein offenes Fenster (Kalender, Quellen) hält sie nur an, danach holt sie auf. */
export function mitlaufend() {
  if (
    stand &&
    (stand.sim !== sim ||
      stand.iso !== sim.iso ||
      stand.h !== sim.h ||
      stand.speed !== sim.speed ||
      (!sim.running && !$('modal').open))
  )
    stand = null;
  return !!stand;
}
function springe(iso, h) {
  const tage = Math.abs(dayNum(iso) - dayNum(sim.iso));
  applyIsraelTime({ iso, h });
  setDay(iso, h);
  toast(`Lange Pause: ${tage} Tage übersprungen, ohne sie zu buchen`);
}
function folgeIsrael() {
  const ms = Date.now(),
    { iso, h } = israelNow(new Date(ms)),
    tage = dayNum(iso) - dayNum(sim.iso);
  if (tage < 0 || tage > NACHHOLEN) springe(iso, h);
  // Die wirkliche Zeit bleibt am Jahresende nicht stehen, auch wenn der Jahreskreis nicht wiederholt werden soll.
  const { loop } = sim;
  sim.loop = true;
  while (sim.iso < iso) advance(24 - sim.h);
  sim.loop = loop;
  sim.h = h + (ms % 1000) / 3.6e6;
  merke();
}
function folgeGeraet(sekunden) {
  const h = sim.h + (sekunden * 24) / sim.speed,
    tage = Math.floor(h / 24),
    iso = addDays(sim.iso, tage);
  if (tage <= NACHHOLEN) advance(h - sim.h);
  else if (sim.loop || iso < Y.end) springe(iso, h - tage * 24);
  else {
    // Ohne Wiederholung endet der Lauf auch nach langer Pause am letzten Tag des Jahres.
    setDay(addDays(Y.end, -1), 23.999);
    advance(1);
  }
}
/** Einmal je Bild. true: Die Uhr folgt in dieser Stufe der Geräteuhr, die Schleife zählt nicht selbst weiter. */
export function stelleNachUhr() {
  const jetzt = Date.now(),
    sekunden = Math.max(0, jetzt - gestellt) / 1000; // Eine zurückgestellte Geräteuhr hält nur kurz an.
  gestellt = jetzt;
  if (sim.speed < NACH_UHR) return false;
  const mit = mitlaufend();
  if (sim.running) mit ? folgeIsrael() : folgeGeraet(sekunden);
  return true;
}

export function setzeStufe(speed) {
  if (!ZEITSTUFEN.some((s) => s.speed === speed)) return false;
  sim.speed = speed;
  refresh();
  save();
  return true;
}
export const laeuft = () => sim.running;
export function setzeLauf(an) {
  sim.running = !!an;
  mitlaufend(); // Eine Pause beendet das Mitlaufen auch dann, wenn vor dem nächsten Bild weitergeht.
  refresh();
  save();
}
/** Im Mikdash fest gewählter Dienst oder laufende Dienstfolge würde die neue Zeit überdecken. */
function loeseDienstwahl() {
  const wahl = $('mikdashdienst');
  wahl.value = '';
  wahl.dispatchEvent(new Event('change'));
}
/** Springt zum Beginn des nächsten Dienstes; nach dem letzten zum ersten des nächsten Tages. Tempo und Pause bleiben. */
export function naechsterDienst() {
  loeseDienstwahl();
  const n = events.find((e) => e.h > sim.h);
  if (n) sim.h = n.h;
  else advance(24 - sim.h); // bucht den Tag wie „Nächster Tag“
  refresh(true);
  save();
}
/**
 * Beim allerersten Öffnen der neuen Startansicht läuft die Zeit wie in Jerusalem. Vorher war »Tageslauf« voreingestellt,
 * und dieser Wert steht in jedem älteren Spielstand, auch wenn ihn niemand gewählt hat. Danach gilt die eigene Wahl.
 */
export function beginneInEchtzeit() {
  try {
    if (localStorage.getItem(ERSTSTART)) return;
    localStorage.setItem(ERSTSTART, '1');
  } catch {
    // ohne Speicher ist jedes Öffnen das erste
  }
  sim.speed = ECHTZEIT;
  merke();
  refresh(true);
}
export function jetztInJerusalem() {
  loeseDienstwahl();
  sim.speed = ECHTZEIT;
  jumpToIsraelNow('läuft in Echtzeit mit');
  merke();
}
// In der Stufe Echtzeit läuft auch der bestehende Knopf mit; in den anderen Stufen bleibt es beim Zeitraffer.
$('israelnow').onclick = () => (sim.speed === ECHTZEIT ? jetztInJerusalem() : jumpToIsraelNow());
