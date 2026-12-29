// Prüft die Szenen des Tagesdienstes im maßstäblichen Modell: Jeder Dienst ausgewählter Tage wird
// zu mehreren Zeitpunkten gebaut; danach gelten Regeln aus Mischna und Halacha.
// Aufruf: npm run dev in einem Fenster, dann: node tests/dienste.mjs
import { createRequire } from 'node:module';
import path from 'node:path';
const require = createRequire(import.meta.url);
let pw;
try {
  pw = require('playwright');
} catch {
  pw = require(path.join(process.env.NODE_PATH || '/opt/node22/lib/node_modules', 'playwright'));
}
const browser = await pw.chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const page = await browser.newPage();
const skript = [];
page.on('pageerror', (e) => skript.push(e.message));
await page.addInitScript(() => (window.requestAnimationFrame = () => 0));
await page.goto(process.env.URL_NEU || 'http://127.0.0.1:5199/?ansicht=klassisch');
await page.evaluate(async () => {
  const { DREI } = await import('/src/scene/mesh3d.js');
  while (!DREI.renderer?.bereit) await new Promise((r) => setTimeout(r, 100));
  await DREI.renderer.bereit;
  // Gerechnet wird in einem Zug; Figuren, die sonst erst bei ihrem Auftritt kommen, müssen schon da sein.
  const { MODEL_CONFIG } = await import('/src/scene/three/figuren.js');
  await Promise.all(Object.keys(MODEL_CONFIG).map((n) => DREI.renderer.figuren.hole(n)));
});
console.log(
  'Modelle:',
  await page.evaluate(
    async () => Object.keys((await import('/src/scene/mesh3d.js')).DREI.renderer.figuren.modelle).length,
  ),
);
const { szenen, maengel, ohne } = await page.evaluate(async () => {
  const e = await import('/src/simulation/engine.js'),
    { baueDienst } = await import('/src/mikdash/dienst.js'),
    { standhoehe } = await import('/src/mikdash/masse.js'),
    { addDays } = await import('/src/simulation/kalender.js');
  const maengel = new Map(),
    melde = (regel, ev, a) => {
      const k = `${regel} · ${ev.title.slice(0, 50)}`;
      if (!maengel.has(k))
        maengel.set(k, a ? `${a.modell}#${a.id} (${a.x.toFixed(1)}, ${a.y.toFixed(1)}, ${a.z.toFixed(1)})` : '');
    };
  const ohne = new Set();
  let szenen = 0;
  const start = Date.now();
  const tage = new Set(['2026-09-21', '2026-06-13']);
  for (let d = '2026-01-01', i = 0; i < 365; i++, d = addDays(d, 1)) {
    if (i % 13 === 0) tage.add(d);
  }
  for (const [d, n] of [
    ['2026-03-31', 9],
    ['2026-05-21', 4],
    ['2026-09-11', 24],
  ])
    for (let i = 0; i < n; i++) tage.add(addDays(d, i));
  const gebaut = new Set();
  for (const iso of tage) {
    if (Date.now() - start > 50000) throw Error('zu langsam: ' + szenen + ' Szenen');
    e.setDay(iso, 10);
    for (const ev of e.events) {
      e.sim.h = ev.h;
      const schluessel = ev.title + (ev.type === 'gadol');
      if (gebaut.has(schluessel)) continue;
      gebaut.add(schluessel);
      for (const zeit of [0, 7.3, 21.9, 133.7])
        for (const lage of ev.type === 'gadol' ? ['mischna', 'rambam'] : ['mischna']) {
          let m;
          try {
            m = baueDienst(zeit, ev, e.events, lage);
          } catch (f) {
            melde('Fehler ' + f.message, ev);
            continue;
          }
          szenen++;
          m.agenten ||= [];
          if (!m.agenten.length) melde('keine Figuren', ev);
          if (m.vertices.some((v) => Number.isNaN(v))) melde('NaN im Netz', ev);
          const ketoret = /Ketoret/.test(ev.title) && !/Kaf/.test(ev.title);
          // Beim Ketoret im Innersten verlässt man nur den Heichal, nicht den Platz davor (Joma 44a; Rambam, Awodat Jom HaKippurim 4:2).
          const innerstes = /lifnai veLifnim/.test(ev.title);
          for (const a of m.agenten) {
            if (![a.x, a.y, a.z].every(Number.isFinite)) melde('keine Zahl', ev, a);
            const inAsara = a.x > 0 && a.x < 187 && a.y > 0 && a.y < 135;
            if (Math.abs(a.z - standhoehe(a.x, a.y)) > 0.6 && a.z < standhoehe(a.x, a.y))
              melde('steckt im Boden', ev, a);
            if (a.x > 31 && a.x < 51 && a.y > 57 && a.y < 78) melde('Figur im Kodesch HaKodaschim', ev, a);
            // Zwischen Ulam und Altar geht während des Ketoret niemand (Kelim 1:9; Tamid 6:3)
            if (ketoret && !innerstes && a.x > 111 && a.x < 133 && a.y > 57.5 && a.y < 95.5)
              melde('zwischen Ulam und Altar beim Ketoret', ev, a);
            // Mauern der Asara
            if (a.x > 187.5 && a.x < 191.5 && Math.abs(a.y - 67.5) > 9 && a.y > 0 && a.y < 135 && a.z < 40)
              melde('in der Mauer', ev, a);
            // Haus: Mauern und Kammern
            if (a.x > 11 && a.x < 91 && ((a.y > 32.5 && a.y < 57) || (a.y > 78 && a.y < 102.5)) && a.z < 60)
              melde('in der Mauer des Hauses', ev, a);
            // Pilgerin im Männerhof beim Fest, Nichtkohanim im Haus
            if (inAsara && a.x < 111 && a.x > 11 && a.z > 21.5 && a.z < 24 && !/^kohen/.test(a.modell))
              melde('Nichtkohen im Haus', ev, a);
            // Schuhwerk, Stab (Berachot 9:5)
            if (a.props?.includes('sandalen') || a.props?.includes('stab')) melde('Schuhe oder Stab', ev, a);
            // Hohepriester nur an Jom Kippur
            if (/gadol/.test(a.modell) && !e.plan.fest.code.includes('yk'))
              melde('Kohen Gadol außerhalb Jom Kippurs', ev, a);
          }
          // Wache: 24 Posten in der Nacht (Middot 1:1), zusätzlich die drei des Rundgangs
          if (m.agenten.some((a) => a.id === 3300)) {
            const w = m.agenten.filter((a) => a.id >= 3300 && a.id < 3324);
            if (w.length !== 24 || w.filter((a) => a.modell === 'kohen').length !== 3) melde('Wachen nicht 24/3', ev);
          }
          const auf = m.agenten.filter((a) => a.id >= 3000 && a.id < 3012);
          if (auf.length && auf.length < 12) melde('weniger als zwölf Sänger', ev);
        }
      if (ev.type !== 'gadol') ohne.add(ev.title);
    }
  }
  return { szenen, maengel: [...maengel], ohne: ohne.size };
});
await browser.close();
for (const [k, v] of maengel) console.log('MANGEL', k, v);
console.log(
  `Dienste: ${ohne} verschiedene, ${szenen} Szenen gebaut, ${maengel.length} Mängel, ${skript.length} Skriptfehler`,
  skript.slice(0, 3),
);
process.exit(maengel.length || skript.length ? 1 : 0);
