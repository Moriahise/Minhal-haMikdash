// Zu welcher Uhrzeit die Tore auf- und zugehen (Zustände aus tore.js). Reine Rechnung aus der Tagesordnung.
import { addDays, festInfo, tagesplan } from '../simulation/kalender.js';
import { KITA, schedule, sunlight } from '../simulation/tagesablauf.js';
import { ASARA, HOEHE, TOR, WAND } from './masse.js';
import { TORSTAND } from './tore.js';

/** »Kriat HaGever«: nach Raw ruft ein Mensch, nach Rabbi Schila kräht der Hahn (Joma 20b). Uhrzeit: Annahme */
export const hahnenruf = (iso) => sunlight(iso).rise - 1.8;

const tage = new Map();
/** Zeiten eines Tages in Stunden, aus der Tagesordnung */
export function torzeiten(iso) {
  let t = tage.get(iso);
  if (t) return t;
  const { fest } = tagesplan(iso),
    { rise, set } = sunlight(iso),
    liste = schedule(tagesplan(iso)),
    wann = (r) => liste.find((e) => r.test(e.title))?.h,
    jk = fest.code.includes('yk'),
    feier = (f) => f.code.includes('sukkot') && !f.shabbat && !f.yomTov;
  t = {
    // An den Wallfahrtsfesten und am Jom Kippur ist die Asara schon vor dem Hahnenruf voll (Joma 1:8), sonst öffnet man mit
    // dem ersten Licht (Annahme).
    hof:
      jk || fest.code.some((c) => /^(pesach|shavuot|sukkot|sa)$/.test(c))
        ? hahnenruf(iso) - 0.9
        : wann(/Barkai/) - 0.06,
    // Das große Tor geht auf, bevor man das Tamid schlachtet (Tamid 3:7); am Jom Kippur geht der Kohen Gadol als Erster hinein.
    haus: wann(jk ? /^Tevila 1/ : /Dishun Mizbe/),
    hausZu: set + 0.3,
    // Erst sind alle hinaus und die Wachen auf ihren Posten.
    hofZu: wann(/Tore & Nachtwachen/) + 0.25,
    vorher: feier(fest) ? 'feier' : 'zu', // die Nacht auf diesen Tag
    nachher: feier(festInfo(addDays(iso, 1))) ? 'feier' : 'zu',
  };
  // Hinter jeder Gruppe am Korban Pessach schließen sich die Tore der Asara (Pessachim 5:5).
  t.gruppen = liste
    .filter((e) => /^Korban Pesach/.test(e.title))
    .map(({ h }) => [h + KITA.zu * KITA.lang, h + KITA.auf * KITA.lang]);
  if (!(t.haus > t.hof)) t.haus = rise;
  if (tage.size > 40) tage.clear();
  tage.set(iso, t);
  return t;
}
/** So viele Sekunden dauert es, die ehernen Flügel von Nikanor zu bewegen (Annahme; Josephus nennt zwanzig Mann, Bell. 6,5,3). */
export const FLUEGELZEIT = 9;
/** Bewegen sich die Flügel von Nikanor heute? In den Nächten der Simchat Beit HaSchoewa bleibt das Tor offen (Sukka 5:4). */
export function nikanorHeute(iso) {
  const t = torzeiten(iso),
    geschlossen = (stand) => TORSTAND[stand].nikanor === false;
  return { auf: geschlossen(t.vorher) ? t.hof : null, zu: geschlossen(t.nachher) ? t.hofZu : null };
}
/** Wie weit die Flügel von Nikanor offen stehen, 0 … 1 */
export function nikanorOffen(iso, h) {
  const { auf, zu } = nikanorHeute(iso),
    u = (ab) => Math.max(0, Math.min(1, ((h - ab) * 3600) / FLUEGELZEIT));
  for (const [von, bis] of torzeiten(iso).gruppen) if (h >= von && h < bis + 0.1) return h < bis ? 1 - u(von) : u(bis);
  if (zu !== null && h >= zu) return 1 - u(zu);
  return auf === null ? 1 : u(auf);
}
export const SPALT = 0.025; // zwischen den geschlossenen Flügeln
export const FLUEGELDICKE = 0.35;
/** Die Angel eines Flügels von Nikanor, [x, y]; offen liegt er vor der Laibung, geschlossen in der Mitte der Mauer */
export const nikanorAngel = (auf, s) => [
  ASARA.x1 + (WAND / 2) * (1 - auf),
  ASARA.mitte + (s * TOR.b) / 2 - s * FLUEGELDICKE * auf,
];
/**
 * Wo man den nördlichen (s = −1) oder südlichen Flügel fasst: [x, y, z]. Erst am Griff der Außenseite; je weiter er offen
 * ist, desto mehr liegt der an der Mauer, und man hält die Kante.
 */
export function nikanorGriff(auf, s = -1) {
  const w = (auf * Math.PI) / 2,
    [x, y] = nikanorAngel(auf, s),
    a = TOR.b / 2 - SPALT - 0.71 * (1 - auf),
    b = 0.68 - 0.5 * auf;
  return [x + Math.sin(w) * a + Math.cos(w) * b, y - s * Math.cos(w) * a + s * Math.sin(w) * b, HOEHE.jisrael + 2.7];
}
/** Name des Zustands zu einer Uhrzeit in Stunden */
export function torstand(iso, h) {
  const t = torzeiten(iso);
  if (h < t.hof) return t.vorher;
  if (h >= t.hofZu) return t.nachher;
  if (t.gruppen.some(([von, bis]) => h >= von && h < bis)) return 'pessach';
  return h >= t.haus && h < t.hausZu ? 'offen' : 'hof';
}
