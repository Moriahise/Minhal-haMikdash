// Was »Betrachten« in der 3D-Welt bewirkt: Blick wählen, Dienst zeigen, Raum betreten. Es benutzt nur, was die
// bestehenden Teile anbieten; der Abstand der Blicke wird für hohe, schmale Schirme angepasst.
import { ROOM_BY_ID } from '../../data/raeume.js';
import { country } from '../../data/orte.js';
import { mikdash, waehleBlick } from '../../mikdash/ansicht.js';
import { BLICKE, ORT } from '../../mikdash/orte.js';
import { NACH_UHR, activeIndex, events, refresh, save, setDay, sim, toast } from '../../simulation/engine.js';
import { sunlight } from '../../simulation/tagesablauf.js';
import { H, W } from '../../ui/karte.js';
import { setCountryScope } from '../../ui/land.js';
import { openRoom, roomView } from '../../ui/raumpanel.js';

const $ = (id) => document.getElementById(id);

// ---- Kurze Namen ----

const DIENSTNAMEN = [
  [/^Vor Tagesanbruch/, 'Tevila · Pajis 1'],
  [/Terumat HaDeshen/, 'Terumat HaDeschen'],
  [/^Sidur Ma'aracha/, 'Sidur HaMaaracha'],
  [/^Payis 2/, 'Pajis 2 · Los der Dienste'],
  [/^Bringen des Tamid/, 'Das Tamid wird geholt'],
  [/^'Barkai'/, 'Barkai'],
  [/^Dishun Mizbe'ach HaPnimi/, 'Menora · fünf Lichter'],
  [/^Shechitat HaTamid/, 'Schechitat HaTamid'],
  [/^Hatavat 2 Nerot/, 'Menora · zwei Lichter'],
  [/^Kriat Shma/, 'Kriat Schma'],
  [/^Payis 3/, 'Pajis 3'],
  [/^Birkat Kohanim/, 'Birkat Kohanim'],
  [/^Ha'ala'at Evarim/, 'Haalaat Evarim'],
  [/Shir shel Yom/, 'Schir schel Jom'],
  [/^Korbanot Yachid/, 'Korbanot Jachid'],
  [/^Musafim/, 'Mussaf'],
  [/^Nacht: Wachbleiben/, 'Nacht des Kohen Gadol'],
  [/^Goral über/, 'Goral · die zwei Lose'],
  [/^Vidui 2/, 'Vidui über den Par'],
  [/^Vidui 3/, 'Vidui über den Seïr'],
  [/^Ketoret lifnai/, 'Ketoret im Allerheiligsten'],
  [/^Haza'at Dam HaPar/, 'Hasaat Dam HaPar'],
  [/^Shechitat Se'ir/, 'Der Seïr laSchem'],
  [/^Haza'ot auf die Parochet/, 'Hasaot auf die Parochet'],
  [/^Kriat HaTorah/, 'Kriat HaTora'],
];
/** Der volle Titel nennt oft mehrere Handlungen; im Menü steht die wichtigste. */
export function dienstname(e) {
  if (!e) return 'Dienst';
  for (const [muster, name] of DIENSTNAMEN) if (muster.test(e.title)) return name;
  return e.title.split(/, | \(/)[0];
}
export const blickname = (b) => b.name.replace(/^[^\p{L}]+/u, ''); // ohne Bildzeichen davor
export function ortsname() {
  if (roomView) return ROOM_BY_ID.get(roomView).name.split(' · ')[0];
  const b = blick();
  return ORT.get(mikdash.ort)?.name ?? (b ? blickname(b) : 'Ort');
}
/** Gezeigter Dienst; im Zeitraffer bleibt eine Szene länger stehen als ihre Uhrzeit. */
export const gezeigt = () => (country.scope === 'mikdash' && events[mikdash.szene]) || events[activeIndex()];

// ---- Kamera ----

let form = 2; // Breite durch Höhe, für die der Abstand zuletzt gestellt wurde; ab 1,25 passen die Blicke wie sie sind
const blick = () => BLICKE.find((b) => b.id === mikdash.blick);
/** Die Blicke sind für breite Bilder gewählt. Auf hohen Schirmen rückt die Kamera zurück, sonst fehlen die Seiten. */
function abstand(weit, w = form) {
  if (weit < 40) return weit; // In Räumen stünde sie sonst hinter der Wand.
  return weit * Math.min(1.5, Math.max(1, (1.25 / w) ** 0.5));
}
function passeFlugAn() {
  const f = mikdash.flug,
    c = mikdash.camera;
  form = W / H;
  if (f) f.nach = { ...f.nach, abstand: abstand(f.nach.abstand) };
  else c.distance = abstand(c.distance);
}
/** Neue Bildform: den Abstand nachführen, solange niemand selbst gezoomt hat. */
export function passeKameraAn(neu = W / H) {
  const c = mikdash.camera,
    b = blick();
  if (b && !mikdash.flug && Math.abs(c.distance - abstand(b.abstand)) < 0.01) c.distance = abstand(b.abstand, neu);
  form = neu;
}
export function zeigeBlick(id) {
  inDenMikdash();
  waehleBlick(id);
  passeFlugAn();
}
export function zeigeOrt(id) {
  inDenMikdash();
  mikdash.camera.bird = mikdash.camera.orbit = false; // wie bei den Blicken: ein Ziel, eine Richtung
  const wahl = $('mikdashort');
  wahl.value = id;
  wahl.dispatchEvent(new Event('change'));
  passeFlugAn();
}
/** Verlässt einen Raum oder ein anderes Thema und kehrt ins Modell zurück. */
export function inDenMikdash() {
  if (country.scope === 'mikdash' && !roomView) return;
  setCountryScope('mikdash');
  passeFlugAn();
}
export function richteAus() {
  if (roomView) $('home').click();
  else if (mikdash.ort && !mikdash.blick) zeigeOrt(mikdash.ort);
  else zeigeBlick(mikdash.blick || 'asara');
}
export const betreteRaum = (id) => openRoom(id);

// ---- Dienst und Tag ----

/** Der Blick, der zu einem Dienst gehört (dieselbe Zuordnung wie bei »Dienst für Dienst«). */
export function blickZum(e) {
  if (/Simchat/.test(e.title)) return 'nashim';
  if (/Shir|Mayim/.test(e.title)) return 'altar';
  if (/Birkat/.test(e.title)) return 'heichal';
  if (/heichal|inner/.test(e.site) && e.type !== 'gadol') return 'innen';
  if (e.site === 'women') return 'nashim';
  return e.type === 'guard' ? 'gesamt' : 'asara';
}
/** Nach einem Sprung erscheint der neue Dienst sofort, auch wenn der alte noch keine acht Sekunden zu sehen war. */
export function zeigeSofort() {
  mikdash.szene = -1;
}
function loeseWahl() {
  Object.assign(mikdash, { tour: false, dienst: null, ort: null });
  zeigeSofort();
}
/** Springt an den Beginn des Dienstes. In Echtzeit und Ruhig läuft er weiter; im Zeitraffer bleibt die Uhr stehen. */
export function zeigeDienst(i) {
  const e = events[i];
  if (!e) return;
  loeseWahl();
  sim.running &&= sim.speed >= NACH_UHR;
  if (!sim.running) mikdash.dienst = i;
  sim.h = e.h;
  refresh(true);
  save();
  zeigeBlick(blickZum(e));
}
export function zeigeTag(iso, name) {
  loeseWahl();
  setDay(iso, sunlight(iso).rise + 0.4); // bei Tageslicht, nicht mitten in der Nacht
  save();
  toast(name);
}
export function stelleUhr(minuten, fertig) {
  loeseWahl();
  const regler = $('time');
  regler.value = minuten;
  regler.dispatchEvent(new Event(fertig ? 'change' : 'input'));
}

// ---- Dienst folgen: Die Kamera geht bei jedem Dienstwechsel zum passenden Blick. ----

export const folge = { an: false, szene: -1 };
export function folgeDienst() {
  if (!folge.an || roomView || country.scope !== 'mikdash' || mikdash.szene < 0 || folge.szene === mikdash.szene)
    return;
  folge.szene = mikdash.szene;
  const ziel = blickZum(gezeigt());
  if (ziel !== mikdash.blick) zeigeBlick(ziel);
}
export function setzeFolge(an) {
  folge.an = an;
  folge.szene = -1;
  if (!an) return;
  inDenMikdash();
  folgeDienst();
}
