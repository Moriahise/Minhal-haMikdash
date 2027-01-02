// Ort der Welt: Zahlenwerte, Stufen der Heiligkeit (Node) und die Ansicht (Browser).
// Aufruf: npm run dev (Port 5199) in einem Fenster, dann: npm run test:ort
import { createRequire } from 'node:module';
import path from 'node:path';
import { ERSTER_VERS, KREISE, KREISMASS, REMES, zahlenwert } from '../src/daten/ort-der-welt.js';
import { PUNKT, STUFEN, stufe } from '../src/mikdash/kedusha.js';
import { ASARA, BERG, HEICHAL } from '../src/mikdash/masse.js';

const fehler = [];
const pruefe = (ok, text) => (ok ? console.log('ok   ', text) : (fehler.push(text), console.log('FEHLT', text)));

for (const { he, wert } of REMES) pruefe(zahlenwert(he) === wert, `${he} = ${wert}`);
const vers = zahlenwert(ERSTER_VERS.he);
pruefe(
  vers === ERSTER_VERS.wert && vers === 37 * 73 && vers === (73 * 74) / 2,
  'erster Vers 2701 = 37 × 73 = 1 + … + 73',
);
const pi = (3 * zahlenwert(KREISMASS.geschrieben)) / zahlenwert(KREISMASS.gelesen);
pruefe(pi === 333 / 106 && Math.abs(pi - Math.PI) < 1e-4, 'I Melachim 7:23: 3 × 111/106');

pruefe(STUFEN.length === 11 && STUFEN[0].id === 'land', 'elf Orte der Aufzählung, ohne das Land zehn (Rambam 7:13)');
pruefe(stufe(PUNKT.x, PUNKT.y) === 'kodaschim', 'der Punkt liegt im Kodesch HaKodaschim');
for (const [x, y, id] of [
  [HEICHAL.kodesch[0] + 5, ASARA.mitte, 'heichal'],
  [122, ASARA.mitte, 'ulam-altar'],
  [149, ASARA.mitte, 'kohanim'],
  [182, ASARA.mitte, 'jisrael'],
  [260, ASARA.mitte, 'nashim'],
  [-5, ASARA.mitte, 'chel'],
  [BERG.x1 - 5, BERG.y1 - 5, 'berg'],
  [BERG.x1 + 5, 0, 'jerusalem'],
])
  pruefe(stufe(x, y) === id, `(${x}, ${y}) → ${id}`);
// Von Osten zum Punkt steigt die Stufe an und fällt nie. Der Altar selbst gehört zum Hof der Kohanim.
const weg = [];
for (let x = BERG.x1 + 20; x >= PUNKT.x; x--) weg.push(STUFEN.findIndex((s) => s.id === stufe(x, ASARA.mitte)));
const rueck = weg.filter((r, i) => i && r < weg[i - 1]).length;
pruefe(rueck === 1, 'von Osten zum Punkt steigt die Heiligkeit an (einziger Rückschritt: das Tor zwischen den Höfen)');
pruefe(
  KREISE.every((k, i) => !i || k.weite > 2 * KREISE[i - 1].weite) && KREISE.every((k) => k.text && k.stellen.length),
  'sieben Kreise, jeder größer als der vorige und mit Quelle',
);

const require = createRequire(import.meta.url);
let pw;
try {
  pw = require('playwright');
} catch {
  pw = require(path.join(process.env.NODE_PATH || '/opt/node22/lib/node_modules', 'playwright'));
}
const URL_NEU = process.env.URL_NEU || 'http://127.0.0.1:5199/';
const browser = await pw.chromium.launch();
await Promise.all(
  [
    [1440, 900],
    [390, 844],
    [844, 390],
  ].map(async ([width, height]) => {
    const p = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' }),
      n = `${width} × ${height}: `;
    p.setDefaultTimeout(90000); // drei Fenster zugleich: Auf einem langsamen Rechner dauert der erste Aufbau
    p.on('pageerror', (e) => fehler.push(n + e.message));
    await p.goto(URL_NEU + '?ansicht=ort');
    await p.waitForSelector('.ort-weiter');
    const titel = () => p.textContent('.ort-titel span');
    const gesehen = [];
    for (let i = 0; i < KREISE.length; i++) {
      gesehen.push(await titel());
      const drin = await p.evaluate(() => {
        const k = document.querySelector('.ort-karte').getBoundingClientRect();
        return k.left >= 0 && k.top >= 0 && k.right <= innerWidth && k.bottom <= innerHeight;
      });
      if (!drin) fehler.push(n + 'Karte ragt aus dem Bild: ' + gesehen.at(-1));
      await p.click('.ort-weiter');
    }
    pruefe(gesehen.join() === KREISE.map((k) => k.name).join(), n + 'alle Kreise der Reihe nach');
    pruefe((await titel()) === KREISE[0].name, n + 'danach wieder der Punkt');
    const links = await p.$$eval('.ort-quellen a', (l) =>
      l.every((a) => a.href.startsWith('https://www.sefaria.org/')),
    );
    pruefe(links, n + 'Quellen verlinkt');
    await p.keyboard.press('End');
    for (let i = 0; i < 3; i++) await p.keyboard.press('ArrowRight');
    pruefe((await titel()) === 'Beit HaMikdasch', n + 'Pfeiltasten');
    const [x, y] = await p.evaluate(async () => {
      const { ALTAR } = await import('/src/mikdash/masse.js');
      const { PUNKT } = await import('/src/mikdash/kedusha.js');
      const k = document.querySelector('.ort-karte').getBoundingClientRect(),
        oben = document.querySelector('.ort-leiste').offsetHeight + 12,
        quer = innerWidth > 700 && innerWidth > innerHeight,
        links = quer ? k.right : 0,
        unten = quer ? innerHeight : k.top;
      const s = Math.min(innerWidth - links, unten - oben) / 2 / 385;
      return [
        links + (innerWidth - links) / 2 + (ALTAR.x0 + 16 - PUNKT.x) * s,
        oben + (unten - oben) / 2 + (ALTAR.y0 + 16 - PUNKT.y) * s,
      ];
    });
    await p.mouse.click(x, y);
    pruefe((await titel()) === 'Ezrat Kohanim', n + 'Tippen auf den Altar nennt den Hof der Kohanim');
    await p.click('text=Punkt & Zahl');
    pruefe(/186/.test(await p.textContent('.ob-menue:not([hidden])')), n + 'Punkt & Zahl');
    await p.keyboard.press('Escape');
    await p.evaluate(async () => (await import('/src/oberflaechen/rahmen.js')).wechsle('klassisch'));
    pruefe(
      (await p.$$('.ort')).length === 0 && (await p.isVisible('.layout')),
      n + 'zurück zu klassisch ohne Rückstände',
    );
    await p.close();
  }),
);
await browser.close();
console.log(fehler.length ? 'FEHLER\n' + fehler.join('\n') : 'Ort der Welt: alles in Ordnung');
process.exit(fehler.length ? 1 : 0);
