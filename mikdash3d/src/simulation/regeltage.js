// An welchen Tagen man die Opfer der Pilger bringt, wann man sie vorbereitet und wann man Übriges verbrennt. Die Fahrpläne
// dazu stehen in daten/fahrplan-regel.js; sie kennen den Kalender nicht, weil der Rechenkern sie benutzt.
import { addDays, tagesplan } from './kalender.js';

const MONAT = { Nisan: ['pessach', 15, 21], Sivan: ['schawuot', 6, 12], Tishri: ['sukkot', 15, 22] },
  MONATSNAME = { Nisan: 'Nissan', Sivan: 'Siwan', Tishri: 'Tischri' };
export const REGALIM = [
  { id: 'pessach', name: 'Pessach' },
  { id: 'schawuot', name: 'Schawuot' },
  { id: 'sukkot', name: 'Sukkot' },
];
const fest = (iso) => tagesplan(iso).fest;
/** Schabbat, Jom Tow oder Jom Kippur: An so einem Tag kauft man nichts und macht sich nicht auf den Weg. */
export const ruht = (iso) => {
  const f = fest(iso);
  return f.shabbat || f.yomTov || f.code.includes('rh2');
};
/**
 * Alle Tage, an denen man die Opfer dieses Festes bringt: Pessach sieben, Schawuot sieben (der Tag und sechs zum Nachholen),
 * Sukkot acht mit Schemini Azeret (Chagiga 1:6; Rambam, Chagiga 1:7). Das Fest, in dem iso liegt, sonst das nächste.
 * Je Tag { iso, tag (1 = erster), datum, zu: Grund, warum es heute nicht geht, oder null }
 */
export function regeltage(iso, regel = null) {
  for (let i = 0; i < 400; i++) {
    const heute = addDays(iso, i),
      { month, day } = tagesplan(heute).heb,
      m = MONAT[month];
    if (!m || day < m[1] || day > m[2] || (regel && m[0] !== regel)) continue;
    const erster = addDays(heute, m[1] - day);
    return {
      regel: m[0],
      erster,
      tage: Array.from({ length: m[2] - m[1] + 1 }, (_, n) => {
        const t = addDays(erster, n);
        return {
          iso: t,
          tag: n + 1,
          datum: `${m[1] + n}. ${MONATSNAME[month]}`,
          zu: fest(t).shabbat ? 'Schabbat: Diese Opfer verdrängen ihn nicht (Rambam, Chagiga 1:8)' : null,
        };
      }),
    };
  }
  return null;
}
/** Der 14. Nissan, an dem es eine Chagiga gibt: Er ist kein Schabbat (Pessachim 6:3). Der nächste ab iso. */
export function tagChagiga14(iso) {
  for (let i = 0; i < 1200; i++) {
    const t = addDays(iso, i),
      f = fest(t);
    if (f.code.includes('erevpesach') && !f.shabbat) return t;
  }
  return iso;
}
/** Vorbereitet wird am letzten Werktag davor: Am Jom Tow kauft man nicht. Als Abstand in Tagen, höchstens −1 */
export function ruesttag(tag) {
  let n = -1;
  while (ruht(addDays(tag, n))) n--;
  return n;
}
/** Der erste Werktag, wenigstens so viele Tage danach: Übriges verbrennt man nicht am Jom Tow (Rambam, Pessulei HaMukdaschin 19:5) */
export function werktagDanach(tag, n) {
  while (ruht(addDays(tag, n))) n++;
  return n;
}
