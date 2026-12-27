// Geräte an ihrem Platz: Was jemand trägt, fehlt; was er zurücklegt, ist wieder da. Dazu Kijor und Kanal.
// Aufruf: npm run dev (Port 5199) in einem Fenster, dann: npm run test:geraete
import { createRequire } from 'node:module';
import path from 'node:path';

const fehler = [];
const pruefe = (ok, text) => (ok ? console.log('ok   ', text) : (fehler.push(text), console.log('FEHLT', text)));
const require = createRequire(import.meta.url);
let pw;
try {
  pw = require('playwright');
} catch {
  pw = require(path.join(process.env.NODE_PATH || '/opt/node22/lib/node_modules', 'playwright'));
}
const URL_NEU = process.env.URL_NEU || 'http://127.0.0.1:5199/';
const TISCH = ['misrak', 'krug_gold', 'becher', 'kaf', 'krug_silber', 'schuessel'];
const aufDemTisch = (s) => TISCH.reduce((n, k) => n + (s[k] ?? 0), 0);

const browser = await pw.chromium.launch();
async function seite(ansicht) {
  const p = await browser.newPage({ viewport: { width: 900, height: 600 }, reducedMotion: 'reduce' });
  p.on('pageerror', (e) => pruefe(false, `Seitenfehler: ${e.message}`));
  p.setDefaultTimeout(60000);
  await p.goto(`${URL_NEU}?ansicht=${ansicht}`);
  await p.waitForFunction(() => globalThis.ritualReady);
  await p.evaluate(async () => {
    const [e, a, g, m, o, q, k] = await Promise.all(
      [
        'simulation/engine',
        'mikdash/ansicht',
        'mikdash/geraete',
        'scene/mesh3d',
        'mikdash/orte',
        'daten/quellenangabe',
        'mikdash/geraetekarten',
      ].map((n) => import(`/src/${n}.js`)),
    );
    while (!m.DREI.renderer?.bereit) await new Promise((r) => setTimeout(r, 50));
    await m.DREI.renderer.bereit;
    globalThis.P = { e, a, g, m, o, q, k };
    e.sim.running = false;
    e.sim.speed = 86400;
    e.setDay('2026-06-10', 5);
    a.mikdash.dienst = null;
    m.DREI.renderer.r.render = () => {}; // hier zählt, was da ist, nicht das Bild
    /** Stellt die Uhr und gibt zurück, was liegt und wer etwas trägt; wann = Stunde oder [Titel, Sekunden] */
    P.um = (wann) => {
      const h = Array.isArray(wann) ? e.events.find((x) => new RegExp(wann[0]).test(x.title)).h + wann[1] / 3600 : wann;
      e.sim.h = h;
      a.rendereMikdash(0);
      const props = (m.scene3d.dynamic.agenten ?? []).flatMap((x) => x.props ?? []);
      return { h, stand: { ...g.stand }, props, schilder: m.scene3d.dynamic.labels.map((l) => l.extra) };
    };
  });
  return p;
}
const p = await seite('betrachten'),
  um = (wann) => p.evaluate((w) => P.um(w), wann);

// ---- Karten ----
const karten = await p.evaluate(() =>
  P.k.GERAETE.map((g) => ({
    id: g.id,
    ganz: !!(g.name && /[א-ת]/.test(g.he) && g.text.length > 60 && g.gruppe && P.o.ORT.has(g.id)),
    stellen: P.q.zerlege(g.quelle).filter((s) => !s.adresse).length,
  })),
);
pruefe(
  karten.length >= 16 && karten.every((k) => k.ganz),
  `${karten.length} Geräte, jedes mit Name, Hebräisch, Text und Ort`,
);
pruefe(karten.every((k) => !k.stellen), `jede Quelle der Karten führt zu einer Stelle ${karten.filter((k) => k.stellen).map((k) => k.id)}`); // prettier-ignore

// ---- Machta (Tamid 1:4) ----
const vor = await um(['Terumat HaDeshen$', -60]);
pruefe(vor.stand.machta === 1, 'vor dem Entaschen liegt die Machta im Winkel westlich der Rampe');
let traegt = 0,
  falsch = 0;
for (let s = 0; s <= 400; s += 8) {
  const { stand, props } = await um(['Terumat HaDeshen$', s]),
    hand = props.some((q) => /^machta/.test(q));
  traegt += hand;
  falsch += hand === !!stand.machta;
}
pruefe(
  traegt > 5 && !falsch,
  `beim Entaschen ist sie entweder in der Hand oder an ihrem Platz (${traegt} Bilder in der Hand)`,
);
const danach = await um(['Payis 2', 5]);
pruefe(danach.stand.machta === 1, 'danach liegt sie wieder da');

// ---- Silbertisch (Schekalim 6:4; Tamid 3:4) ----
pruefe(aufDemTisch((await um(3)).stand) === 0, 'nachts ist der Silbertisch leer');
const reihe = [];
for (let s = 0; s <= 260; s += 10) reihe.push(aufDemTisch((await um(['Bringen des Tamid', s])).stand));
pruefe(
  reihe[0] === 0 && reihe.every((n, i) => !i || n >= reihe[i - 1]) && reihe.at(-1) > 5,
  `morgens füllt er sich Stück für Stück: ${[...new Set(reihe)].join(' ')}`,
);
let leer = 0,
  passt = true;
for (let s = 40; s < 700; s += 15) {
  const { stand, props } = await um(['Korbanot Yachid', s]),
    becken = props.filter((q) => /^misrak/.test(q)).length;
  leer = Math.max(leer, becken);
  passt &&= (stand.misrak ?? 0) === Math.max(0, 3 - becken) && aufDemTisch(stand) === 8 - Math.min(3, becken);
}
pruefe(passt && leer > 0, `für jedes Becken in einer Hand ist am Tisch ein Platz leer (bis zu ${leer})`);

// ---- Heichal (Tamid 3:9; 6:1) ----
const [fr, zw, sp] = [await um(['Dishun Mizbe', -30]), await um(['Kriat Shma', 10]), await um(['Korbanot Yachid', 5])];
pruefe(!fr.stand.teni && !fr.stand.kus, 'vor dem Entaschen des goldenen Altars stehen weder Teni noch Kus da');
pruefe(zw.stand.teni === 1 && zw.stand.kus === 1, 'zwischen Entaschen und Ketoret stehen Teni und Kus im Heichal');
pruefe(!sp.stand.teni && !sp.stand.kus, 'vor dem Ketoret hat man sie geholt');

// ---- Kijor (Tamid 1:4; Joma 3:10) ----
pruefe(!(await um(2)).stand.hahn, 'nachts rinnt kein Wasser');
const waescht = await um(['Terumat HaDeshen$', 34]);
pruefe(waescht.stand.hahn === 12, 'wer sich am Kijor heiligt, dem rinnen alle zwölf Hähne');
pruefe((await um(12)).stand.hahn >= 3, 'am Tag rinnt es');

// ---- Schilder, Kanal ----
await p.evaluate(() => {
  const w = document.getElementById('mikdashort');
  w.value = 'g-silbertisch';
  w.dispatchEvent(new Event('change'));
  P.a.mikdash.flug = null;
  Object.assign(P.a.mikdash.camera, { target: [137.5, 18, 114], distance: 11 });
});
pruefe((await um(12)).schilder.includes('g-becher'), 'dicht davor trägt jedes Gerät sein Schild');
pruefe(!(await um(3)).schilder.includes('g-becher'), 'was nicht da ist, trägt kein Schild');
const kanal = await p.evaluate(() => {
  const w = document.getElementById('mikdashort'),
    boden = () => {
      P.a.rendereMikdash(0);
      // Höchste Fläche mitten über dem Kanal südlich der Marmorplatte
      const v = P.m.scene3d.mesh.vertices;
      let h = -99;
      for (let i = 0; i < v.length; i += 30) {
        const e = [0, 10, 20].map((k) => [v[i + k], v[i + k + 1], v[i + k + 2]]),
          [x, y] = [131.6, 118.7],
          s = e.map(([a, , b], n) => {
            const [c, , d] = e[(n + 1) % 3];
            return (c - a) * (y - b) - (d - b) * (x - a);
          });
        if (!(s.every((q) => q >= 0) || s.every((q) => q <= 0)) || s.every((q) => !q)) continue;
        const z = Math.max(...e.map((q) => q[1]));
        if (z < 17) h = Math.max(h, z);
      }
      return h;
    },
    zu = boden();
  w.value = 'amma';
  w.dispatchEvent(new Event('change'));
  const offen = boden();
  P.a.zeigeMikdashOrt(null);
  return { zu, offen, wieder: boden() };
});
pruefe(kanal.zu === 16 && kanal.offen < 15.4 && kanal.wieder === 16, `»Kanal unter dem Hof« öffnet den Boden und schließt ihn wieder (${kanal.offen.toFixed(1)})`); // prettier-ignore

// ---- Zu Fuß: Man steht davor und liest die Karte; die eigene Schaufel fehlt an ihrem Platz ----
const f = await seite('erleben');
await f.evaluate(() => {
  P.um(12);
  P.a.mikdash.fuss.stelle([137, 98, Math.PI, 0]);
});
await f.waitForFunction(() => /Machta/.test(document.querySelector('.bt-karte')?.textContent ?? ''));
pruefe(true, 'zu Fuß vor der Machta zeigt die Karte sie');
const eigen = await f.evaluate(async () => {
  const { WACHT } = await import('/src/mikdash/tageslauf.js'),
    ich = P.a.mikdash.fuss.ich();
  WACHT.kohen = 1;
  const da = P.um(12).stand.machta;
  ich.prop = 'machta';
  const weg = P.um(12).stand.machta;
  delete ich.prop;
  const zurueck = P.um(12).stand.machta;
  WACHT.kohen = 0;
  return [da, weg ?? 0, zurueck];
});
pruefe(eigen.join() === '1,0,1', 'nimmt man sie selbst, ist der Platz leer; legt man sie zurück, liegt sie wieder da');

await browser.close();
console.log(fehler.length ? `\n${fehler.length} FEHLER` : '\nAlle Prüfungen bestanden.');
process.exit(fehler.length ? 1 : 0);
