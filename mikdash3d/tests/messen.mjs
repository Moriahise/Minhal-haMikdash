// Prüft die Messseite (?messen=…): kurzer Durchlauf mit vollständigem Ergebnis, keine Anfrage an fremde Adressen,
// gespeicherter Stand unverändert, sauberer Abbruch im Hintergrund; ohne den Parameter wird das Modul nicht geladen.
// Aufruf: npm run dev in einem Fenster, dann: node tests/messen.mjs
import { createRequire } from 'node:module';
import path from 'node:path';
const require = createRequire(import.meta.url);
let pw;
try {
  pw = require('playwright');
} catch {
  pw = require(path.join(process.env.NODE_PATH || '/opt/node22/lib/node_modules', 'playwright'));
}
const URL_NEU = process.env.URL_NEU || 'http://127.0.0.1:5199/',
  HEIMAT = new URL(URL_NEU).origin,
  GEDULD = 240000; // ohne Grafikkarte dauert ein Bild etwa eine Sekunde
let fehler = 0;
const pruefe = (name, ok, zusatz = '') => {
  if (!ok) fehler++;
  console.log(ok ? 'ok   ' : 'FEHLT', name, ok ? '' : zusatz);
};
const browser = await pw.chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const umgebung = await browser.newContext({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
});
await umgebung.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: HEIMAT });
const anfragen = [],
  skript = [];
umgebung.on('request', (r) => anfragen.push(r));
const seite = async (zusatz) => {
  const p = await umgebung.newPage();
  p.setDefaultTimeout(GEDULD);
  p.on('pageerror', (e) => skript.push(e.message));
  await p.goto(URL_NEU + zusatz);
  return p;
};
const vonMessen = () => anfragen.filter((r) => /\/messen[^/]*\.(js|css)/.test(r.url())).length;

// 1. Ohne Parameter bleibt das Modul liegen; dabei entsteht ein gewöhnlicher Spielstand.
let p = await seite('');
await p.waitForFunction(() => !document.getElementById('world3d').hidden && localStorage.length > 0);
await p.evaluate(async () => {
  const { DREI } = await import('/src/scene/mesh3d.js');
  while (!DREI.renderer?.bereit) await new Promise((r) => setTimeout(r, 100));
});
pruefe('ohne ?messen wird das Modul nicht geladen', vonMessen() === 0);
pruefe('ohne ?messen keine Messfläche', (await p.locator('.messen').count()) === 0);
await p.close();

// Ein Stand mit Bilanz: Die Messung wechselt den Tag und darf davon nichts verlieren oder dazuschreiben.
p = await umgebung.newPage();
await p.route('**/*', (r) => r.fulfill({ contentType: 'text/html', body: '<title>leer</title>' }));
await p.goto(URL_NEU);
const bilanz = await p.evaluate(() => {
  const k = Object.keys(localStorage).find((n) => localStorage.getItem(n).includes('minhal-living-year-1')),
    o = JSON.parse(localStorage.getItem(k));
  o.sim.completed = [o.sim.iso];
  o.sim.deliveries = 7;
  o.sim.actual.keves = 41;
  localStorage.setItem(k, JSON.stringify(o));
  return o.sim.completed[0];
});
await p.close();

// 2. Kurzer Durchlauf
p = await seite('?messen=kurz');
await p.waitForSelector('.messen [data-tat=start]:not([disabled])');
pruefe('mit ?messen wird das Modul geladen', vonMessen() > 0);
const merke = () =>
  p.evaluate(async () => {
    const { sim } = await import('/src/simulation/engine.js'),
      { mikdash } = await import('/src/mikdash/ansicht.js'),
      { DREI } = await import('/src/scene/mesh3d.js');
    return {
      speicher: JSON.stringify(Object.entries(localStorage).sort()),
      // Die Uhr läuft weiter; Tag, Bilanz, Chronik, Vorräte und Wahl müssen gleich bleiben.
      sim: JSON.stringify({ ...sim, h: 0 }),
      blick: JSON.stringify([mikdash.blick, mikdash.camera, mikdash.schnitt, mikdash.kammern, mikdash.dienst]),
      wahl: DREI.renderer.wahl,
      eigen: Object.hasOwn(DREI.renderer, 'zeichne'),
    };
  });
// Zeit anhalten, damit nur die Messung etwas ändern könnte
await p.evaluate(async () => ((await import('/src/simulation/engine.js')).sim.running = false));
const vorher = await merke();
await p.click('.messen [data-tat=start]');
await p.waitForSelector('.messen[data-zustand=fahrt]');
const flaeche = await p.locator('#world3d').boundingBox();
pruefe(
  'Messfläche füllt den ganzen Schirm',
  flaeche.x === 0 && flaeche.y === 0 && flaeche.width === 390 && flaeche.height === 844,
  JSON.stringify(flaeche),
);
await p.waitForSelector('.messen[data-zustand=ergebnis]');
const e = await p.evaluate(async () => (await import('/src/messen.js')).ergebnis);
pruefe('vier Stationen gemessen', e.stationen.length === 4);
for (const s of e.stationen)
  pruefe(
    `Station vollständig: ${s.name}`,
    s.gezeichnet > 0 &&
      s.bilder > 0 &&
      s.p95 > 0 &&
      s.p99 >= s.p95 &&
      s.ruckler >= 0 &&
      s.ruckler <= s.gezeichnet &&
      Math.abs(s.bilder - s.gezeichnet / s.sekunden) < 0.01 &&
      /»(hoch|mittel|schnell)«/.test(s.stufe) &&
      /^\d+ × \d+$/.test(s.aufloesung) &&
      ['gruen', 'gelb', 'rot'].includes(s.ampel),
    JSON.stringify(s),
  );
for (const wort of [
  'Gesamt:',
  'Ziel Telefon: 30 Bilder/s',
  'Erstes 3D-Bild: nach',
  'Daten bis dahin:',
  'Bildschirm: 390 × 844',
  'Grafik:',
  'Browser: Chrome',
  'Rechner:',
])
  pruefe(`Text enthält »${wort}«`, e.text.includes(wort), e.text);
pruefe('keine Lücken im Text', !/NaN|undefined|null|: –|Infinity/.test(e.text), e.text);
pruefe('keine vollständige Browserkennung', !/Mozilla|AppleWebKit/.test(e.text));
const breite = await p.evaluate(() => {
  const m = document.querySelector('.messen');
  return m.scrollWidth - m.clientWidth;
});
pruefe('Ergebnis passt in die Breite des Telefons', breite <= 0, `${breite} zu breit`);

// 3. Kopieren, auch mit gesperrter Zwischenablage
await p.bringToFront();
await p.click('[data-tat=kopieren]');
await p.waitForFunction(() => /^Kopiert/.test(document.querySelector('.messen-meldung').textContent));
pruefe('Text liegt in der Zwischenablage', (await p.evaluate(() => navigator.clipboard.readText())) === e.text);
await p.evaluate(() => {
  navigator.clipboard.writeText = () => Promise.reject(new Error('gesperrt'));
  document.execCommand = () => false;
});
await p.click('[data-tat=kopieren]');
await p.waitForFunction(() => /gesperrt/.test(document.querySelector('.messen-meldung').textContent));
pruefe(
  'bei gesperrter Zwischenablage ist der Text sichtbar und markiert',
  await p.evaluate((t) => {
    const f = document.querySelector('.messen textarea');
    return f.value === t && f.offsetHeight > 0 && f.selectionStart === 0 && f.selectionEnd === t.length;
  }, e.text),
);

// 4. Stand unverändert, auch nach mehr als einem Sicherungstakt (5 s)
await p.waitForTimeout(7000);
let nachher = await merke();
pruefe('gespeicherter Stand unverändert', nachher.speicher === vorher.speicher);
pruefe('laufender Stand wiederhergestellt', nachher.sim === vorher.sim, `\n${vorher.sim}\n${nachher.sim}`);
pruefe('Bilanz erhalten', JSON.parse(nachher.sim).completed.join() === bilanz && nachher.speicher.includes(bilanz));
pruefe('Kamera und Ansicht wiederhergestellt', nachher.blick === vorher.blick, `\n${vorher.blick}\n${nachher.blick}`);
pruefe('Renderer wiederhergestellt', nachher.wahl === vorher.wahl && !nachher.eigen);

// 5. Tab im Hintergrund bricht ab und meldet es
await p.click('[data-tat=start]');
await p.waitForSelector('.messen[data-zustand=fahrt]');
await p.waitForTimeout(1500);
await p.evaluate(() => {
  Object.defineProperty(document, 'hidden', { value: true, configurable: true });
  document.dispatchEvent(new Event('visibilitychange'));
  delete document.hidden;
});
pruefe('Hintergrund: Abbruch wird gemeldet', /im Hintergrund/.test(await p.locator('.messen').innerText()));
nachher = await merke();
pruefe(
  'Hintergrund: Stand unverändert',
  nachher.speicher === vorher.speicher && nachher.sim === vorher.sim && nachher.blick === vorher.blick,
);
pruefe(
  '»Zur normalen Ansicht« führt zur Seite ohne Messung',
  (await p.locator('.messen a').getAttribute('href')) === URL_NEU,
);

// 6. Netz und Skript
const fremd = anfragen.filter((r) => /^(http|ws)/.test(r.url()) && new URL(r.url()).host !== new URL(HEIMAT).host);
pruefe('keine Anfrage an fremde Adressen', fremd.length === 0, fremd.map((r) => r.url()).join(' '));
pruefe(
  'nichts gesendet (nur GET)',
  anfragen.every((r) => r.method() === 'GET'),
);
pruefe('keine Skriptfehler', skript.length === 0, skript.join(' | '));
await browser.close();
console.log(fehler ? `${fehler} Prüfungen fehlgeschlagen` : 'Messseite: alles in Ordnung');
process.exit(fehler ? 1 : 0);
