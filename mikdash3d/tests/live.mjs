// Die gemeinsame Nachtwache mit dem wirklichen Server, so wie Besucher sie erleben (npm run test:live).
//   npm run build && node tests/live.mjs     zeigt den eigenen Bau unter der wirklichen Adresse der Seite, vor dem Veröffentlichen
//   ECHT=1 node tests/live.mjs               prüft die veröffentlichte Seite
// Der Server nimmt nur Verbindungen von der wirklichen Seite an; darum wird die Adresse nachgestellt und nichts gelockert.
// Der Bau liegt in ../3d oder im Ordner, den BAU nennt.
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const pw = createRequire(import.meta.url)('playwright');

const SEITE = 'https://moriahise.github.io/Minhal-haMikdash/3d/',
  BAU = resolve(process.env.BAU || fileURLToPath(new URL('../../3d', import.meta.url)));
let zahl = 0,
  fehler = 0;
const pruefe = (was, ok, ist) => {
  zahl++;
  if (!ok) fehler++;
  console.log(`${ok ? 'ok   ' : 'FEHLT'} ${was}${ok ? '' : ` → ${JSON.stringify(ist)?.slice(0, 400)}`}`);
};
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
async function bis(was, ms = 30000) {
  for (const ende = Date.now() + ms; Date.now() < ende; await pause(200)) if (await was()) return true;
  return false;
}
const browser = await pw.chromium.launch();
const skript = [],
  server = new Set();
async function oeffne(url, optionen) {
  const kontext = await browser.newContext({ ...optionen, permissions: ['clipboard-read', 'clipboard-write'] }),
    s = await kontext.newPage();
  s.setDefaultTimeout(60000);
  s.on('pageerror', (e) => skript.push(e.message));
  s.on('websocket', (w) => server.add(new URL(w.url()).host));
  await s.addInitScript(() => {
    localStorage.setItem('minhal_3d_grafik', 'schnell');
    // Alles läuft wie bei Besuchern, nur gemalt wird nichts: Ohne Grafikkarte dauerte jedes Bild Sekunden.
    for (const n of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced'])
      WebGL2RenderingContext.prototype[n] = () => {};
  });
  if (!process.env.ECHT)
    await kontext.route(SEITE + '**', (r) => {
      const datei = resolve(BAU, '.' + sep + (new URL(r.request().url()).pathname.split('/3d/')[1] || 'index.html'));
      return datei.startsWith(BAU + sep) && existsSync(datei) ? r.fulfill({ path: datei }) : r.fulfill({ status: 404 });
    });
  await s.goto(url);
  await s.waitForFunction(() => document.body.dataset.oberflaeche === 'erleben' && document.querySelector('.bt-ort'));
  return s;
}
const text = (s, w) => s.evaluate((w) => document.querySelector(w)?.textContent ?? '', w);
const druecke = async (s, w) => {
  await s.waitForSelector(w);
  await pause(400); // gleich nach dem Wechsel zählt ein Druck nicht (aufgabe.js)
  await s.locator(w).first().click({ force: true });
};
const wer = (s) => text(s, '.er-raum-wer');

const a = await oeffne(`${SEITE}?ansicht=erleben`, { viewport: { width: 700, height: 460 } });
await a.click('.bt-ort');
for (const t of ['Gemeinsame Nachtwache', 'Auf Wache stehen']) {
  await a.locator('.ob-menue:not([inert]) .ob-eintrag', { hasText: t }).first().click();
  await pause(400);
}
pruefe('der Raum geht auf', await bis(async () => /du bist allein/.test(await wer(a))), [await wer(a), await text(a, '.er-aufgabe')]); // prettier-ignore
await druecke(a, '.er-raum-knopf:has-text("Einladen")');
await pause(500);
const link = await a.evaluate(() => navigator.clipboard.readText());
pruefe('der Link führt auf die wirkliche Seite', link.startsWith(SEITE + '?ansicht=erleben#raum='), link.replace(/raum=.*/, 'raum=…')); // prettier-ignore
const b = await oeffne(link, { viewport: { width: 390, height: 640 }, hasTouch: true, isMobile: true });
await druecke(b, '.er-tat:not(.er-zweite)');
pruefe('mit dem Link sind beide da', await bis(async () => /2 sind da/.test(await wer(a)) && /2 sind da/.test(await wer(b))), [await wer(a), await wer(b), await text(b, '.er-aufgabe')]); // prettier-ignore
if (process.env.BILD) await b.screenshot({ path: process.env.BILD });
const name = (await wer(b)).split(' · ')[0];
await b.reload();
pruefe('nach dem Neuladen derselbe Name', (await bis(async () => /2 sind da/.test(await wer(b)))) && (await wer(b)).startsWith(name), [name, await wer(b)]); // prettier-ignore
await b.context().close();
pruefe('geht einer, sieht es der andere', await bis(async () => /du bist allein|kommt|wartet/.test(await wer(a))), await wer(a)); // prettier-ignore
pruefe('genau ein Server', server.size === 1, [...server]);
pruefe('keine Skriptfehler', !skript.length, skript);
console.log(`\nLive: ${zahl} Prüfungen, ${fehler} Fehler · ${[...server].join()}`);
await browser.close();
process.exit(fehler ? 1 : 0);
