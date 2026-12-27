// Siegel und Kasse (mikdash/siegel.js) ohne Browser: Jochanan und Achija sind an jedem Werktag da, rechnen ab und gehen,
// bevor die Tore schließen; am Schabbat und am Fest wird nicht gehandelt. Aufruf: node tests/siegel.mjs
import { SIEGELTISCH, abendbeginn, abrechnung } from '../src/mikdash/siegel.js';
import { baueTageslauf } from '../src/mikdash/tageslauf.js';
import { tagesplan } from '../src/simulation/kalender.js';
import { schedule } from '../src/simulation/tagesablauf.js';

const fehler = [],
  pruefe = (ok, text) => (ok ? console.log('ok   ', text) : (fehler.push(text), console.log('FEHLT', text)));
const nichts = new Proxy(function () {}, {
  get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : nichts),
  apply: () => nichts,
});
/** Figuren und kleine Scheiben (Siegel, Münzen) auf Jochanans Tisch zu dieser Sekunde */
function bild(iso, sek, liste) {
  const da = new Map(),
    scheiben = { siegel: 0, muenzen: 0 },
    m = new Proxy(nichts, {
      get: (_, k) =>
        k === 'cylinder'
          ? (x, y, z, r) => {
              if (Math.abs(x - SIEGELTISCH[0] + 2.6) > 1.4 || Math.abs(y - SIEGELTISCH[1]) > 0.7) return;
              if (r === 0.07) scheiben.siegel++;
              if (r === 0.06) scheiben.muenzen += 1 / 3;
            }
          : nichts,
    });
  baueTageslauf(
    { m, instrumente: Array(12).fill('kinnor'), chalil: false, feier: false, kammern: 'mischna', steh: (id, x, y, o) => da.set(id, { x, y, ...o }), tier() {} }, // prettier-ignore
    { iso, h: sek / 3600, speed: 86400 },
    liste,
  );
  return { da, siegel: scheiben.siegel, muenzen: Math.round(scheiben.muenzen) };
}
const amTisch = (p) => p && Math.hypot(p.x - SIEGELTISCH[0], p.y - SIEGELTISCH[1]) < 6,
  reste = new Set();
for (const iso of ['2026-06-10', '2026-06-14', '2026-11-04', '2026-04-01', '2026-04-05']) {
  const liste = schedule(tagesplan(iso)),
    nacht = liste.find((e) => /Tore & Nachtwachen/.test(e.title)).h * 3600,
    abend = abendbeginn(nacht),
    { siegel, rest } = abrechnung(iso);
  reste.add(rest);
  const mittag = bild(iso, 12 * 3600, liste).da;
  pruefe(amTisch(mittag.get(3980)) && amTisch(mittag.get(3981)), `${iso}: mittags sitzen beide an ihren Tischen`);
  let ende = null,
    voll = 0,
    vorher = null;
  for (let t = abend; t < abend + 80; t++) {
    const b = bild(iso, t, liste);
    voll = Math.max(voll, b.siegel);
    if (b.siegel === siegel) ende = b;
    if (b.siegel === siegel && b.muenzen >= siegel - 1 && !vorher) vorher = b.muenzen;
  }
  pruefe(voll === siegel && ende.muenzen === siegel + Math.max(0, rest), `${iso}: ${siegel} Siegel, Geld ${rest > 0 ? 'zu viel' : rest < 0 ? 'ergänzt' : 'gleich'}`); // prettier-ignore
  const spaet = bild(iso, nacht - 60, liste).da;
  pruefe(!spaet.has(3980) && !spaet.has(3981), `${iso}: vor dem Schließen der Tore sind beide gegangen`);
}
pruefe(reste.size === 3, 'übrig, gleich und zu wenig kommen vor');
for (const [iso, tag] of [
  ['2026-06-13', 'Schabbat'],
  ['2026-04-02', 'erster Tag Pessach'],
  ['2026-09-21', 'Jom Kippur'],
]) {
  const { da } = bild(iso, 12 * 3600, schedule(tagesplan(iso)));
  pruefe(![...da.values()].some(amTisch), `${iso}, ${tag}: kein Handel`);
}
console.log(fehler.length ? `\n${fehler.length} Fehler` : '\nSiegel: alles in Ordnung');
process.exit(fehler.length ? 1 : 0);
