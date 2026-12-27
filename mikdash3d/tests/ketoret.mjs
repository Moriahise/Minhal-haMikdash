// Prüft das Ketoret ohne Bild: Gewichte und Stellen (daten/ketoret.js), die Pläne der Werkstatt (ketoretwerk.js) und die Tage,
// an denen sie von selbst arbeitet. Die Rolle prüft mitdienen.mjs, das Dienstblatt dienstpruefung.mjs, die Lesetafel blaetter.mjs.
// Start: node tests/ketoret.mjs
import '../src/daten/mitdienen.js';
import { GEWUERZE, KETORET_HERSTELLEN, VERBOT, ZUSAETZE } from '../src/daten/ketoret.js';
import { nenntGottesnamen, quellenFehler } from '../src/dienste/schema.js';
import { stelle } from '../src/mikdash/handlung.js';
import { JE_GEWUERZ, WERK, WERKDAUER, werkgang, werkplan, werkstatt, werktag } from '../src/mikdash/ketoretwerk.js';
import { standVon } from '../src/mikdash/begleiten.js';
import { HEICHAL } from '../src/mikdash/masse.js';
import { addDays, tagesplan } from '../src/simulation/kalender.js';

let gut = 0;
const maengel = [];
const pruefe = (ok, was) => (ok ? gut++ : maengel.push(was));

// ---------- Keritot 6a ----------
const gewicht = Object.fromEntries(GEWUERZE.map((g) => [g.id, g.mane]));
pruefe(GEWUERZE.length === 11, 'elf Gewürze');
pruefe(GEWUERZE.reduce((s, g) => s + g.mane, 0) === 368, '368 Mane');
for (const [ids, n] of [
  [['zori', 'ziporen', 'chelbena', 'lewona'], 70],
  [['mor', 'kezia', 'nerd', 'karkom'], 16],
  [['koscht'], 12],
  [['kilufa'], 3],
  [['kinamon'], 9],
])
  // prettier-ignore
  for (const id of ids) pruefe(gewicht[id] === n, `${id}: ${gewicht[id]} statt ${n} Mane`);
for (const x of [VERBOT, ...ZUSAETZE, ...GEWUERZE.flatMap((g) => g.meinungen)]) {
  pruefe(!quellenFehler(x.quelle), `${x.quelle}: ${quellenFehler(x.quelle)}`);
  pruefe(![x.text, x.he, x.sagt, x.wozu].some((t) => t && nenntGottesnamen(t, true)), `${x.quelle}: Gottesname`);
}
// Niemand soll es zu Hause nachmachen: keine Umrechnung in heutige Maße
pruefe(!/\d\s*(?:g|kg|gramm|kilo|liter|ml)\b/i.test(JSON.stringify([GEWUERZE, ZUSAETZE, VERBOT, KETORET_HERSTELLEN])), 'heutige Maße genannt'); // prettier-ignore

// ---------- Die Pläne ----------
const plan = werkplan(0),
  folge = KETORET_HERSTELLEN.SCHRITTE.map((s) => s.id);
folge.forEach((id, i) => {
  pruefe(plan.z[id] > (i ? plan.z[folge[i - 1]] : 0), `${id}: nicht nach dem Schritt davor`);
  const s = KETORET_HERSTELLEN.SCHRITTE[i],
    p = stelle(plan.leute[0], plan.z[id] + 0.5);
  pruefe(
    p && !p.geht && Math.hypot(p.x - s.schau[0], p.y - s.schau[1]) < 1.8,
    `${id}: steht nicht vor dem, was er tut`,
  );
});
pruefe(plan.z.abreiben - plan.z.wiegen >= 11 * JE_GEWUERZ && plan.z.mischen - plan.z.stossen >= 11 * JE_GEWUERZ, 'Zeit für alle elf'); // prettier-ignore
/** Geräte als Rechtecke [x0, x1, y0, y1], in die niemand treten soll */
const r = ([x, y], bx, by) => [x - bx, x + bx, y - by, y + by];
const GERAET = { tisch: r(WERK.tisch, 7.3, 0.85), moerser: r(WERK.moerser, 0.62, 0.62), schalen: r(WERK.schalen, 0.75, 1.85), reiben: r(WERK.reiben, 0.7, 0.7), wein: r(WERK.wein, 0.7, 0.7), trog: r(WERK.trog, 1.3, 0.7), tuch: r(WERK.tuch, 2.1, 0.95) }; // prettier-ignore
for (let t = 0; t < WERKDAUER; t += 0.1) {
  const da = plan.leute.map((p) => stelle(p, t));
  da.forEach((p, i) => {
    if (!p) return;
    for (const [name, [x0, x1, y0, y1]] of Object.entries(GERAET)) pruefe(!(p.x > x0 && p.x < x1 && p.y > y0 && p.y < y1), `${t.toFixed(1)} s: ${i} steht in »${name}«`); // prettier-ignore
    pruefe(p.y > (p.x > HEICHAL.ulam[0] ? HEICHAL.vorn[1] : HEICHAL.hinten[1]) + 0.4, `${t.toFixed(1)} s: ${i} in der Mauer des Heichal`); // prettier-ignore
    for (const q of da.slice(i + 1)) if (q) pruefe(Math.hypot(p.x - q.x, p.y - q.y) > 0.7, `${t.toFixed(1)} s: zwei stehen ineinander`); // prettier-ignore
  });
}

// ---------- Die Tage ----------
for (let j = 0, iso = '2026-01-01', jahr = {}; j < 1100; j++, iso = addDays(iso, 1)) {
  const w = werktag(iso);
  if (!w) continue;
  const { heb, fest } = tagesplan(iso);
  pruefe(!fest.shabbat && !fest.yomTov, `${iso}: arbeitet an Schabbat oder Jom Tow`);
  pruefe(w === 'jahr' ? heb.month === 'Nisan' && heb.day < 5 : heb.month === 'Tishri' && heb.day === 9, `${iso}: ${heb.day}. ${heb.month}`); // prettier-ignore
  const k = `${w} ${heb.year}`;
  pruefe(!jahr[k], `${iso}: zweimal im Jahr ${heb.year}`);
  jahr[k] = 1;
}
const f = 3600;
let nisan = '2026-03-15',
  erew = '2026-09-10';
while (werktag(nisan) !== 'jahr') nisan = addDays(nisan, 1);
while (werktag(erew) !== 'erew') erew = addDays(erew, 1);
pruefe(werkgang('2026-06-10', 11 * f, f, false) === null, 'an gewöhnlichen Tagen steht dort nichts');
for (const [iso, h, was] of [
  [nisan, 9.9, false],
  [nisan, 10.03, true],
  [nisan, 11.5, true],
  [nisan, 13, false],
  [erew, 9.9, false],
  [erew, 10.5, true],
  [erew, 11.2, false],
])
  // prettier-ignore
  pruefe((werkgang(iso, h * f, f, false) !== null) === was, `${iso} um ${h}: ${was ? 'niemand da' : 'noch da'}`);
{
  const t = 10.5 * f,
    g = werkgang(erew, t, f, false),
    da = [],
    leer = new Proxy(function () {}, { get: () => () => {} });
  werkstatt(leer, t, g.ab, (id, p) => p && da.push(p), g.erew);
  pruefe(da.length === 2 && da[0].s.clip === 'Stossen', 'Erew Jom Kippur: es wird nur gestoßen');
}
pruefe(standVon(4800, '2026-06-10', 10 * f + 40), 'wer die Rolle spielt, ist auch an gewöhnlichen Tagen da');

if (maengel.length) {
  console.log(`Ketoret: ${maengel.length} Mängel`);
  for (const m of maengel.slice(0, 30)) console.log('  ' + m);
  process.exit(1);
}
console.log(`Ketoret: alles in Ordnung (${gut} Prüfungen; Nissan ${nisan}, Erew Jom Kippur ${erew})`);
