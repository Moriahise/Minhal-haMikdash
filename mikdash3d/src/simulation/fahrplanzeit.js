// Wann ein Punkt des Fahrplans spielt und wie lange seine Szene dauert; gebraucht im Zweiten Tempel (oberflaechen/erleben/fahrplan.js)
// und im dritten (kuenftig/fahrplan.js). Reine Rechnung.
import { REGEL, dienstart } from '../daten/fahrplan-regel.js';
import { addDays, tagesplan } from './kalender.js';
import { regeltage, ruesttag, tagChagiga14, werktagDanach } from './regeltage.js';
import { schedule, sunlight } from './tagesablauf.js';

// ---- Der Tag des Opfers ----

const BESONDERS = /pesach|sukkot|yk|rh|shavuot|atzeret|av9|9av/;
const gewoehnlich = (iso) => {
  const { fest } = tagesplan(iso);
  return !fest.shabbat && !fest.yomTov;
};
/**
 * Der Tag, an dem dieses Opfer dargebracht wird, frühestens iso. Ein gewöhnliches Opfer verdrängt den Schabbat nicht (Temura
 * 2:1); auch der Tag davor und die zwei danach sind gewöhnlich, weil man da untertaucht, isst und heimgeht. Pessach: der 14. Nissan.
 * Die Opfer der Pilger: der erste Tag des Festes, an dem es noch geht.
 */
export function opfertag(iso, opfer) {
  if (opfer === 'chagiga14') return tagChagiga14(iso);
  if (REGEL.has(opfer)) {
    const { tage } = regeltage(iso);
    return (tage.find((t) => !t.zu && t.iso >= iso) ?? tage.findLast((t) => !t.zu)).iso;
  }
  for (let i = 0; i < 1200; i++) {
    const tag = addDays(iso, i),
      code = tagesplan(tag).fest.code;
    if (
      opfer === 'pessach'
        ? code.includes('erevpesach') && gewoehnlich(tag)
        : !BESONDERS.test(String(code)) && [-1, 0, 1, 2].every((n) => gewoehnlich(addDays(tag, n)))
    )
      // prettier-ignore
      return tag;
  }
  return iso;
}
const SEK = 1 / 3600;
/** Wann ein Punkt spielt: { iso, von, bis } in Stunden. So lange die Uhr dazwischen steht, wird sie nicht gestellt. */
export function punktzeit(p, tag, opfer) {
  const { rise, set } = sunlight(tag),
    liste = schedule(tagesplan(tag)),
    um = (muster) => liste.find((e) => muster.test(e.title))?.h,
    am = (versatz, von, bis) => ({ iso: addDays(tag, versatz), von, bis });
  const jachid = um(/^Korbanot Yachid/) ?? 9.4,
    amRegel = REGEL.has(opfer),
    vortag = amRegel ? ruesttag(tag) : -1,
    tage = dienstart(opfer) === 'schelamim' ? 2 : 1, // Schelamim: verbrannt am dritten Tag
    spaet = amRegel ? werktagDanach(tag, tage) : tage;
  const g = [1, 2, 3].map((n) => um(new RegExp(`Korban Pesach · Gruppe ${n}`)) ?? 15.5 + n * 0.33);
  switch (p.zeit) {
    case 'daemmerung':
      return am(vortag, set + 0.2, set + 0.7);
    case 'nachmittag':
      return am(0, set - 2.6, set - 0.5);
    case 'abend':
      return am(0, set + 0.55, set + 2);
    case 'nacht':
      return am(0, set + 2.1, 23.6);
    case 'morgen':
      return opfer === 'pessach' ? am(0, rise + 2, rise + 3.4) : am(spaet, rise + 0.6, rise + 3);
    case 'uebermorgen':
      return am(2, rise + 0.6, rise + 3);
    case 'p-frueh':
      return am(0, (um(/^Tamid · Nachmittag/) ?? 14.2) + 30 * SEK, g[0] - 200 * SEK);
    case 'p-einlass':
      return am(0, g[0] + 2 * SEK, g[0] + 200 * SEK);
    case 'p-dienst':
      return am(0, g[0] + 250 * SEK, g[0] + 1290 * SEK);
    case 'p-zweite':
      return am(0, g[1] - 205 * SEK, g[1] + 60 * SEK);
    case 'p-dritte':
      return am(0, g[2] - 205 * SEK, g[2] + 60 * SEK);
    case 'p-spuelen':
      return am(0, 2 * g[2] - g[1] + 60 * SEK, set - 0.6);
  }
  if (amRegel && p.phase === 'vorbereitung' && !p.zeit) return am(vortag, 14, 17);
  if (p.phase === 'p-vorbereitung' || ['anlass', 'art', 'm-art', 'k-paar', 'tahara'].includes(p.id))
    return am(-1, 14, 17);
  if (p.phase === 'vorbereitung') return am(0, Math.max(rise + 1.6, jachid - 0.8), jachid - 0.1);
  // Nach dem Tamid des Nachmittags kommt nichts mehr dazu (Rambam, Temidin 1:3); am 14. Nissan ist es früher.
  return am(0, jachid + 0.1, Math.min(15.2, (um(/^Tamid · Nachmittag/) ?? 15.4) - 0.2));
}

// ---- Dauer der Szenen in Sekunden ----

export const dauer = (id, { opfer: name }) => {
  const opfer = dienstart(name);
  const ganz = opfer === 'ola';
  return (
    {
      aufstuetzen: 7,
      techef: 5,
      schechita: 13,
      kabala: 8,
      holacha: opfer === 'chatat' ? 24 : opfer === 'ola' || opfer === 'ascham' ? 11 : 21,
      zerika: opfer === 'chatat' ? 34 : 20,
      hafschat: 11,
      nituach: 8,
      rechiza: 10,
      tenufa: 17,
      melicha: 7,
      holaa: ganz ? 28 : 15,
      haktara: ganz ? 23 : 7,
      solet: 6,
      schemen: 6,
      'mincha-haktara': 19,
      nisuch: 8,
      hischtachawaja: 9,
      'r-tisch': 13,
      'm-mass': 9,
      'm-belila': 8,
      'm-lischa': 9,
      'm-afija': 12,
      'm-petita': 10,
      'm-jezika': 7,
      'm-matan-lewona': 5,
      'm-hagascha': 12,
      'm-kemiza': 10,
      'm-kli': 9,
      'm-haktara': 22,
      'k-schofar': 5,
      'k-petachja': 5,
      'k-uebergabe': 5,
      'k-chatat': 9,
      'k-hasaa': 6,
      'k-mizui': 8,
      'k-sowew': 10,
      'k-ola': 9,
      'k-dam': 7,
      'k-rosch': 8,
      'k-mura': 7,
      'k-schissua': 9,
      'p-schechita': 14,
      'p-kabala': 8,
      'p-schefichat': 7,
      'p-hafschat': 10,
      'p-spuelen': 17,
    }[id] ?? 0
  );
};
/** Wie lange ein Punkt steht, wenn es von selbst weitergeht */
export const lesezeit = (p) => 4 + (p.text.length + (p.he2?.length ?? 0) * 0.7) * 0.06;
