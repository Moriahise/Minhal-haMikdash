// Was »Betrachten« in der 3D-Welt bewirkt: Blick wählen, Dienst zeigen, Raum betreten. Es benutzt nur, was die
// bestehenden Teile anbieten.
import { ROOM_BY_ID } from '../../data/raeume.js';
import { country } from '../../data/orte.js';
import { mikdash, waehleBlick } from '../../mikdash/ansicht.js';
import { BLICKE, ORT } from '../../mikdash/orte.js';
import { ECHTZEIT, NACH_UHR, activeIndex, events, refresh, save, setDay, sim, toast } from '../../simulation/engine.js';
import { sunlight } from '../../simulation/tagesablauf.js';
import { setCountryScope } from '../../ui/land.js';
import { openRoom, roomView } from '../../ui/raumpanel.js';
import { naechsterDienst } from '../../simulation/zeit.js';
import { H, W } from '../../ui/karte.js';
import { begleitung } from '../erklaerung.js';
import { themenname } from '../themen/themen.js';
import { einstieg, fuerSchirm, nurAmEnde, stationen } from './dienstblicke.js';

const HOCHKANT = matchMedia('(max-width: 700px) and (orientation: portrait)');
const FLACH = matchMedia('(orientation: landscape) and (max-height: 500px)');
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
  [/^Korbanot Yachid · Olat/, 'Opfer der Pilger'],
  [/^Korbanot Yachid/, 'Korbanot Jachid'],
  [/^Musafim/, 'Mussaf'],
  [/^Korbanot der Shtei HaLechem/, 'Opfer zu den zwei Broten'],
  [/^Shtei HaLechem/, 'Schte HaLechem · Tenufa'],
  [/^Bikkurim/, 'Bikkurim'],
  [/^Nisuch HaMayim/, 'Nissuch HaMajim · Wasser'],
  [/^Millui HeChavit/, 'Das goldene Fass für den Schabbat'],
  [/^Arava/, 'Arawa am Altar'],
  [/^Tekiat Schofar/, 'Schofar und zwei Trompeten'],
  [/^Simchat Beit/, 'Simchat Beit HaSchoewa'],
  [/^Erev Shabbat · Ruf/, 'Erew Schabbat · die ersten drei Tekiot'],
  [/^Erev Shabbat · Shabbat/, 'Erew Schabbat · Schabbat beginnt'],
  [/^Nacht: Wachbleiben/, 'Nacht des Kohen Gadol'],
  [/^Musaf des Tages/, 'Mussaf · Stier und sieben Lämmer'],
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
  if (country.scope !== 'mikdash') return themenname();
  const b = blick();
  return ORT.get(mikdash.ort)?.name ?? (b ? blickname(b) : 'Ort');
}
/** Gezeigter Dienst; im Zeitraffer bleibt eine Szene länger stehen als ihre Uhrzeit. */
export const gezeigt = () => (country.scope === 'mikdash' && events[mikdash.szene]) || events[activeIndex()];

// ---- Kamera ----

const blick = () => BLICKE.find((b) => b.id === mikdash.blick);
/**
 * Auf hohen Schirmen rückt die Kamera sonst zurück, bis die volle Breite im Bild ist: viel Himmel, ein kleines Haus, und
 * im Heichal stünde sie hinter der Wand. Hier bleibt sie näher; ganz nah (Heichal, Duchan) steht sie wie am PC.
 */
export function passung(voll, abstand) {
  if (roomView) return voll; // Räume passen genau in die Breite
  if (country.scope === 'land' && !country.city) return voll ** 0.3; // das Land ist selbst hoch und schmal
  return voll ** (0.65 * Math.min(1, Math.max(0, (abstand - 25) / 35)));
}
export function zeigeBlick(id) {
  inDenMikdash();
  waehleBlick(id);
}
export function zeigeOrt(id) {
  inDenMikdash();
  mikdash.camera.bird = mikdash.camera.orbit = false; // wie bei den Blicken: ein Ziel, eine Richtung
  const wahl = $('mikdashort');
  wahl.value = id;
  wahl.dispatchEvent(new Event('change'));
}
/** Verlässt einen Raum oder ein anderes Thema und kehrt ins Modell zurück. */
export function inDenMikdash() {
  if (country.scope !== 'mikdash' || roomView) setCountryScope('mikdash');
}
export function richteAus() {
  if (roomView || country.scope !== 'mikdash') $('home').click();
  else if (mikdash.ort && !mikdash.blick) zeigeOrt(mikdash.ort);
  else zeigeBlick(mikdash.blick || 'asara');
}
/** Der erste Eintritt des Kohen Gadol an Jom Kippur; sonst bleibt das Allerheiligste verschlossen. */
export function zeigeEintritt() {
  openRoom('inner');
  $('gotoYK')?.click();
}

// ---- Dienst und Tag ----

// Fahrt zu einem Dienst: seine Stationen und die Haltung der Kamera nach der letzten Station
let fahrt = null;
export function loeseFahrt() {
  fahrt = begleitung.dienst = null;
}
const haltung = () => {
  const { target, distance, yaw, pitch, bird, orbit } = mikdash.camera;
  return JSON.stringify([target, distance, yaw, pitch, bird, orbit]);
};
const angekommen = () => {
  const { nach } = fahrt.flug,
    { distance, yaw, pitch } = mikdash.camera;
  return (
    Math.abs(distance - nach.abstand) + Math.abs(Math.sin((yaw - nach.yaw) / 2)) + Math.abs(pitch - nach.pitch) < 0.01
  );
};
function fliegeZu(blick) {
  const { wie, ...lage } = fuerSchirm(blick, HOCHKANT.matches ? 'hoch' : FLACH.matches ? 'flach' : '', (d) =>
    passung(Math.max(1, (1.18 * H) / W), d),
  );
  zeigeBlick(wie);
  const f = mikdash.flug;
  f.nach = { ...f.nach, ...lage };
  // Ins Heichal nicht durch die Mauer fliegen, sondern schon drinnen ankommen.
  if (wie === 'innen')
    f.von = { target: [...lage.ziel], distance: lage.abstand * 1.15, yaw: lage.yaw - 0.12, pitch: lage.pitch };
  fahrt.flug = f;
  begleitung.dienst = fahrt.e;
  fahrt.haltung = null;
}
/** Zu Fuß gibt es keine Kamera, die fahren könnte: Dort bringt begleiter(e) den Menschen selbst zum Dienst. */
let begleiter = null;
export const setzeBegleiter = (f) => void (begleiter = f);
/** Die Kamera fährt zum Ort eines Dienstes; wo dienstblicke.js nichts Näheres nennt, gilt der vorhandene Blick. */
function fahreZu(e) {
  if (begleiter) {
    folge.szene = events.indexOf(e); // sonst brächte »Dienst folgen« gleich noch einmal hin
    return begleiter(e);
  }
  const vorhanden = blickZum(e),
    liste = stationen(e, vorhanden),
    seit = (sim.h - e.h) * 3600;
  if (!liste.length) {
    loeseFahrt();
    return zeigeBlick(vorhanden);
  }
  const nr = sim.speed < NACH_UHR && nurAmEnde(e) ? liste.length - 1 : liste.findLastIndex((s) => s.ab <= seit + 1);
  fahrt = { e, liste, nr: Math.max(0, nr) };
  fliegeZu(liste[fahrt.nr].blick);
}
/** Wechselt der Dienst den Ort, geht die Kamera mit, solange niemand sie selbst bewegt hat. */
export function folgeFahrt() {
  if (!fahrt || mikdash.flug === fahrt.flug) return;
  if (roomView || country.scope !== 'mikdash' || mikdash.flug || gezeigt() !== fahrt.e) return loeseFahrt();
  fahrt.haltung ??= angekommen() && haltung(); // sonst hat jemand den Flug abgebrochen
  if (fahrt.haltung !== haltung()) return loeseFahrt();
  const naechste = fahrt.liste[fahrt.nr + 1];
  if (!naechste || (sim.h - fahrt.e.h) * 3600 < naechste.ab) return;
  fahrt.nr++;
  fliegeZu(naechste.blick);
}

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
/**
 * Wer einen Dienst oder Tag wählt, will ihn geschehen sehen: Die Zeit läuft, und zwar so langsam, dass man folgen kann.
 * Die Kamera fährt einmal hin und bleibt dann frei.
 */
function zeigeGeschehen() {
  if (!sim.running || sim.speed < NACH_UHR) sim.speed = ECHTZEIT;
  sim.running = true;
  zeigeSofort();
  refresh(true);
  save();
  fahreZu(events[activeIndex()]);
}
/** Springt an den Beginn des Dienstes, dorthin, wo geschieht, was im Menü steht. */
export function zeigeDienst(i) {
  const e = events[i];
  if (!e) return;
  loeseWahl();
  sim.h = e.h + einstieg(e) / 3600;
  zeigeGeschehen();
}
export function zeigeNaechsten() {
  naechsterDienst();
  zeigeGeschehen();
}
export function zeigeTag(iso, name) {
  loeseWahl();
  setDay(iso, sunlight(iso).rise + 0.4); // bei Tageslicht, nicht mitten in der Nacht
  zeigeGeschehen();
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
  // »Dienst für Dienst« stellt die Blicke sonst selbst ein (ansicht.js).
  if (!folge.an && !(begleiter && mikdash.tour)) return;
  if (roomView || country.scope !== 'mikdash' || mikdash.szene < 0 || folge.szene === mikdash.szene) return;
  folge.szene = mikdash.szene;
  fahreZu(gezeigt());
}
export function setzeFolge(an) {
  folge.an = an;
  folge.szene = -1;
  if (!an) return;
  inDenMikdash();
  folgeDienst();
  toast(`Dienst folgen: ${dienstname(gezeigt())}`);
}
