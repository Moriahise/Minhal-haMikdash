// Prüft, was die Ansicht schneller macht und das Bild nicht verändern darf: Menschen hinter Mauern und Einrichtung
// ferner Kammern entfallen, Figuren werden erst geladen, wenn sie auftreten, der Bau bleibt beim Wechsel der Tore liegen.
// Aufruf: npm run dev in einem Fenster, dann: node tests/leistung.mjs
import { createRequire } from 'node:module';
import path from 'node:path';
import { baueMikdash } from './modell.mjs';
import { Sichtnetz } from '../src/mikdash/verdeckung.js';

const require = createRequire(import.meta.url);
let pw;
try {
  pw = require('playwright');
} catch {
  pw = require(path.join(process.env.NODE_PATH || '/opt/node22/lib/node_modules', 'playwright'));
}
let zahl = 0,
  fehler = 0;
const pruefe = (name, gut, wert = '') => {
  zahl++;
  if (!gut) fehler++;
  console.log(gut ? 'ok    ' : 'FEHLT ', name, wert === '' ? '' : `→ ${wert}`);
};
let saat = 7;
const zufall = (a, b) => a + ((saat = (saat * 1103515245 + 12345) % 2147483648) / 2147483648) * (b - a);

// ---- Ohne Browser: Das Sichtnetz sieht dieselben Mauern wie die einfache Rechnung über alle Dreiecke ----
{
  const v = baueMikdash({ kammern: 'mischna', torOffen: 1 }).vertices,
    netz = new Sichtnetz(v),
    grosse = [];
  for (let o = 0; o < v.length; o += 30) {
    const [a, b, c] = [0, 10, 20].map((k) => [v[o + k], v[o + k + 1], v[o + k + 2]]),
      u = b.map((w, i) => w - a[i]),
      w = c.map((x, i) => x - a[i]),
      n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    if (![3, 4].includes(Math.round(v[o + 9])) && Math.hypot(...n) >= 8) grosse.push([a, u, w]);
  }
  const punkt = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2],
    kreuz = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  const trifft =
    (von, r) =>
    ([a, u, w]) => {
      const h = kreuz(r, w),
        d = punkt(u, h);
      if (Math.abs(d) < 1e-9) return false;
      const s = von.map((x, i) => x - a[i]),
        e = punkt(s, h) / d,
        q = kreuz(s, u),
        f = punkt(r, q) / d,
        t = punkt(w, q) / d;
      return e >= 0 && f >= 0 && e + f <= 1 && t > 0.001 && t < 0.999;
    };
  let anders = 0,
    frei = 0;
  const n = 1200;
  for (let i = 0; i < n; i++) {
    const [von, nach] = [0, 1].map(() => [zufall(-90, 390), zufall(8, 40), zufall(-100, 370)]),
      soll = !grosse.some(trifft(von, nach.map((x, k) => x - von[k]))); // prettier-ignore
    if (soll) frei++;
    if (netz.frei(...von, ...nach) !== soll) anders++;
  }
  pruefe(`Sichtnetz gleicht der einfachen Rechnung an ${n} Strahlen (${frei} frei)`, anders === 0, anders);
}

// ---- Im Browser ----
const browser = await pw.chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const s = await browser.newPage({ viewport: { width: 400, height: 225 } });
const skript = [];
s.on('pageerror', (e) => skript.push(e.message));
// Die Seite beginnt mit der Uhrzeit in Jerusalem. Feste Zeit: 28. Dezember 2026, 14 Uhr, ein Werktag nach den Korbanot der Einzelnen,
// denn mit ihnen kämen auch Rind und Ziege.
await s.clock.install({ time: new Date(process.env.UHR || '2026-12-28T12:00:00Z') });
await s.goto(process.env.URL_NEU || 'http://127.0.0.1:5199/?ansicht=erleben');
await s.waitForFunction(() => document.body.dataset.oberflaeche === 'erleben' && globalThis.ritualReady, null, {
  timeout: 60000,
});
// An Sukkot liegen auf Rampe und Feuer über hundert Teile. Jedes wird einmal gezeichnet, dann nur noch versetzt.
const teile = await s.evaluate(async () => {
  const [{ kleinglied }, { Mesh3D }] = await Promise.all(
    ['/src/mikdash/blutdienst.js', '/src/scene/mesh3d.js'].map((p) => import(p)),
  );
  const teil = (x, y, z, k) => {
      const m = new Mesh3D();
      kleinglied(m, 'glied_brust', x, y, z, k, true);
      return m.stuecke[0];
    },
    a = teil(0, 0, 0, 1),
    b = teil(150, 80, 20, 0.5);
  return {
    gleich:
      a.length > 0 &&
      a.length === b.length &&
      a.every((w, i) => (i % 10 > 2 ? b[i] === w : Math.abs(b[i] - (w * 0.5 + [150, 20, 80][i % 10])) < 1e-4)),
    still: teil(150, 80, 20, 0.5) === b,
  };
});
const erg = await s.evaluate(async () => {
  const [e, a, { DREI, scene3d }] = await Promise.all(
    ['/src/simulation/engine.js', '/src/mikdash/ansicht.js', '/src/scene/mesh3d.js'].map((p) => import(p)),
  );
  const warte = (ms) => new Promise((r) => setTimeout(r, ms));
  while (!DREI.renderer?.fest) await warte(100);
  const R = DREI.renderer,
    F = R.figuren;
  await R.bereit;
  const anfangs = Object.keys(F.geholt).sort().join();
  R.setzeWahl('schnell');
  e.setDay('2026-06-10', 9);
  e.sim.running = false;
  await warte(500);
  window.requestAnimationFrame = () => 0; // ab hier zeichnet nur die Prüfung
  await warte(200);
  const gl = R.r.getContext(),
    zeichne = (n = 1) => {
      while (n--) a.rendereMikdash(0);
    };
  const bild = () => {
    const [w, h] = [gl.drawingBufferWidth, gl.drawingBufferHeight],
      p = new Uint8Array(w * h * 4);
    zeichne();
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, p);
    return p;
  };
  const anders = (p, q) => {
    let n = 0;
    for (let i = 0; i < p.length; i += 4)
      if (Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2]) > 30) n++;
    return n;
  };
  // Das Feuer flackert mit der Uhr des Browsers; für den Vergleich zweier Bilder steht sie still
  const jetzt = performance.now();
  performance.now = () => jetzt;
  // Dasselbe Bild mit und ohne die Regel »hinter Mauern verborgen«
  let liste = [];
  const setze = F.setze;
  F.setze = function (l, ...rest) {
    liste = l;
    return setze.call(this, l, ...rest);
  };
  const mauern = R.blick.mauern,
    orte = [];
  for (const [name, ...ort] of [
    ['Asara vor dem Duchan', 178, 67.5, -1.57],
    ['Tür der Lischkat HaGola', 149.3, 133, 0.1],
    ['Tür der Gasit', 170, 133, 0.4],
    ['Ezrat Naschim am Nikanortor', 212, 70, -1.5],
    ['Beit HaMoked am Tor', 35, -4, 2.9],
    ['Tempelberg', 260, 190, -2.2],
  ]) {
    a.mikdash.fuss.stelle(ort);
    zeichne(5);
    let vor = bild(),
      mit = bild();
    for (let i = 0; i < 8 && anders(vor, mit); i++) [vor, mit] = [mit, bild()]; // bis das Bild ruht
    const gezeichnet = liste.filter((g) => g.imBild).length;
    R.blick.mauern = () => mauern.call(R.blick, null);
    zeichne(4);
    const ohne = bild();
    orte.push({ name, anders: anders(mit, ohne), gezeichnet, alle: liste.filter((g) => g.imBild).length });
    R.blick.mauern = mauern;
  }
  // Tore zu und wieder auf: derselbe Bau, nicht ein neuer
  const erster = scene3d.mesh,
    tore = a.mikdash.tore;
  e.setDay('2026-06-10', 1);
  zeichne(2);
  const nachts = scene3d.mesh;
  e.setDay('2026-06-10', 9);
  zeichne(2);
  const wieder = scene3d.mesh;
  // Jom Kippur, beim Los: Der Kohen Gadol steht in Weiß da, erst dann kommt dieses Modell
  const vorher = !!F.geholt.kohen_gadol_weiss;
  e.setDay('2026-09-21', 10);
  for (let i = 0; i < 100 && !F.modelle.kohen_gadol_weiss; i++) {
    zeichne();
    await warte(100);
  }
  return {
    anfangs,
    orte,
    tore,
    gewechselt: nachts !== erster,
    derselbe: wieder === erster,
    vorher,
    nachher: !!F.modelle.kohen_gadol_weiss,
    raeume: erster.innenraeume.length,
  };
});
pruefe('am Anfang kommen nur die täglichen Figuren', erg.anfangs === 'kohen,levi,pilger,pilgerin,schaf', erg.anfangs);
for (const o of erg.orte)
  pruefe(
    `${o.name}: gleiches Bild mit ${o.gezeichnet} statt ${o.alle} Menschen`,
    o.anders === 0,
    o.anders + ' Bildpunkte',
  );
const summe = (k) => erg.orte.reduce((n, o) => n + o[k], 0);
pruefe('hinter Mauern entfällt wenigstens die Hälfte', summe('gezeichnet') * 2 < summe('alle'), `${summe('gezeichnet')} von ${summe('alle')}`); // prettier-ignore
pruefe('versetzte Teile liegen am Platz, in ihrer Größe und mit demselben Licht', teile.gleich);
pruefe('was still liegt, wird nicht neu gerechnet', teile.still);
pruefe('nachts steht ein anderer Bau (Tore zu)', erg.gewechselt);
pruefe('am Tag wieder derselbe, ohne Neubau', erg.derselbe);
pruefe('der Kohen Gadol wird erst zu Jom Kippur geladen', !erg.vorher && erg.nachher);
pruefe('keine Skriptfehler', !skript.length, skript.join(' | '));
console.log(`Leistung: ${zahl} Prüfungen, ${fehler} Fehler`);
await browser.close();
process.exit(fehler ? 1 : 0);
