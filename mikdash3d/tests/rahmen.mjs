// Prüft den Rahmen der Oberflächen mit künstlichen Oberflächen: Umschalten, Merken, ?ansicht, Fehler beim Start.
// Aufruf: npm run dev in einem Fenster, dann: node tests/rahmen.mjs
import { createRequire } from 'node:module';
import path from 'node:path';
const require = createRequire(import.meta.url);
let pw;
try {
  pw = require('playwright');
} catch {
  pw = require(path.join(process.env.NODE_PATH || '/opt/node22/lib/node_modules', 'playwright'));
}
const RAHMEN = '/src/oberflaechen/rahmen.js',
  SPEICHER = 'minhal_3d_oberflaeche',
  START = '\nconst ohneWahl = starte();';
const adresse = (ansicht) => {
  const u = new URL(process.env.URL_NEU || 'http://127.0.0.1:5199/');
  u.searchParams.set('rueckfall', '1'); // die 3D-Ansicht wird hier nicht gebraucht
  if (ansicht !== undefined) u.searchParams.set('ansicht', ansicht);
  return u.href;
};
// Wird in main.js vor starte() eingesetzt: So gilt die Prüfung dem echten Start der Seite, auch nach dem Neuladen.
const KUENSTLICH = `
window.rufe = [];
const kuenstlich = (id, start = () => {}) => melde({
  id,
  name: 'Probe ' + id,
  start() { rufe.push('start ' + id + ' ' + document.body.dataset.oberflaeche); return start(); },
  stopp() { rufe.push('stopp ' + id); },
});
kuenstlich('eins');
kuenstlich('zwei');
kuenstlich('kaputt', () => { throw Error('Absicht'); });
kuenstlich('spaetkaputt', async () => { throw Error('Absicht'); });
`;
const browser = await pw.chromium.launch(),
  fehler = [];
let geprueft = 0;
const pruefe = (ist, soll, text) => {
  geprueft++;
  const [a, b] = [JSON.stringify(ist), JSON.stringify(soll)];
  if (a === b) console.log('ok   ', text);
  else fehler.push(`${text}: ist ${a}, soll ${b}`);
};
/** Neue Seite mit eigenem Speicher; kuenstlich: Probe-Oberflächen in main.js anmelden */
async function seite(kuenstlich = true) {
  const kontext = await browser.newContext(),
    page = await kontext.newPage();
  page.konsole = [];
  page.on('pageerror', (e) => fehler.push('Skript: ' + e.message));
  page.on('console', (m) => m.type() === 'error' && page.konsole.push(m.text()));
  await page.addInitScript(() => {
    window.requestAnimationFrame = () => 0;
    window.ereignisse = [];
    window.addEventListener('oberflaeche', (e) => window.ereignisse.push(e.detail.id));
  });
  if (kuenstlich)
    await page.route('**/src/main.js*', async (r) => {
      const antwort = await r.fetch(),
        text = await antwort.text();
      if (text.split(START).length !== 2) throw Error('starte() in main.js nicht gefunden');
      await r.fulfill({ response: antwort, body: text.replace(START, () => KUENSTLICH + START) });
    });
  return page;
}
const oeffne = async (page, url) => {
  await (url ? page.goto(url) : page.reload());
  await page.waitForFunction(() => window.ereignisse.length);
};
const lage = (page) =>
  page.evaluate(
    async ([rahmen, speicher]) => ({
      id: (await import(rahmen)).aktuelle(),
      body: document.body.dataset.oberflaeche,
      gemerkt: localStorage.getItem(speicher),
    }),
    [RAHMEN, SPEICHER],
  );
const wechsle = (page, id) => page.evaluate(async ([m, id]) => (await import(m)).wechsle(id), [RAHMEN, id]);
/** Ist die klassische Seite zu sehen? */
const sichtbar = (page) => page.locator('#clock').isVisible();
const steht = (id, gemerkt = id) => ({ id, body: id, gemerkt });

// 1. Ausgelieferte Seite: beginnt mit »Betrachten« in Echtzeit; danach gilt das selbst gewählte Tempo
let page = await seite(false);
const tempo = (neu) =>
  page.evaluate(async (neu) => {
    const m = await import('/src/simulation/engine.js');
    if (neu) {
      m.sim.speed = neu;
      m.save();
    }
    return m.sim.speed;
  }, neu);
await oeffne(page, adresse('klassisch'));
await tempo(60); // so steht es in jedem älteren Spielstand
await oeffne(page, adresse());
pruefe(await lage(page), steht('betrachten', null), 'Startansicht ohne Wahl');
pruefe(await tempo(), 86400, 'erstes Öffnen der Startansicht läuft in Echtzeit, auch mit altem Spielstand');
await tempo(180);
await oeffne(page);
pruefe(await tempo(), 180, 'beim nächsten Öffnen gilt das selbst gewählte Tempo');
await oeffne(page, adresse('klassisch'));
const angemeldet = await page.evaluate(async (m) => (await import(m)).liste(), RAHMEN);
pruefe(angemeldet[0], { id: 'klassisch', name: 'Klassisch' }, 'klassisch ist zuerst angemeldet');
pruefe(await page.locator('#oberflaechenwahl').isVisible(), angemeldet.length > 1, 'Auswahl nur bei mehreren');
await page.context().close();

// 2. Umschalten hin und her, Reihenfolge der Aufrufe, Ereignis
page = await seite();
await oeffne(page, adresse('klassisch'));
pruefe(await lage(page), steht('klassisch', null), 'der Start allein wird nicht gemerkt');
await page.evaluate(() => (window.ereignisse.length = 0));
for (const id of ['eins', 'zwei', 'zwei', 'eins', 'klassisch', 'eins']) await wechsle(page, id);
pruefe(
  await page.evaluate(() => window.rufe),
  [
    'start eins eins',
    'stopp eins',
    'start zwei zwei',
    'stopp zwei',
    'start eins eins',
    'stopp eins',
    'start eins eins',
  ],
  'stopp der alten vor start der neuen, eigener Stil gilt schon, kein Neustart der laufenden',
);
pruefe(
  await page.evaluate(() => window.ereignisse),
  ['eins', 'zwei', 'eins', 'klassisch', 'eins'],
  'ein Ereignis je Wechsel',
);
pruefe(await lage(page), steht('eins'), 'eins läuft und ist gemerkt');
pruefe(new URL(page.url()).searchParams.get('ansicht'), 'eins', '?ansicht folgt der Wahl');

// 3. Auswahl im Kopf mit der Maus, Merken nach Neuladen, Vorrang von ?ansicht
await oeffne(page, adresse());
pruefe(await lage(page), steht('eins'), 'gemerkte Wahl ohne ?ansicht');
const wahl = page.locator('#oberflaechenwahl');
pruefe(await wahl.isVisible(), true, 'Auswahl im Kopf sichtbar');
pruefe(await wahl.inputValue(), 'eins', 'Auswahl zeigt die laufende Oberfläche');
await wahl.selectOption('zwei');
pruefe(await lage(page), steht('zwei'), 'Auswahl im Kopf schaltet um');
await oeffne(page);
pruefe(await lage(page), steht('zwei'), 'nach dem Neuladen läuft die gemerkte');
await oeffne(page, adresse('eins'));
pruefe(await lage(page), steht('eins', 'zwei'), '?ansicht hat Vorrang und ändert das Gemerkte nicht');

// 4. Unbekannte id
await wechsle(page, 'gibtsnicht');
pruefe(await lage(page), steht('klassisch'), 'unbekannte id führt zu klassisch');
await wechsle(page, 'zwei');
await oeffne(page, adresse('gibtsnicht'));
pruefe(await lage(page), steht('klassisch', 'zwei'), 'unbekannte ?ansicht führt zu klassisch');
pruefe(await sichtbar(page), true, 'klassische Seite ist zu sehen');

// 5. Fehler beim Start: sofort, verspätet, gleich beim Laden
for (const id of ['kaputt', 'spaetkaputt']) {
  await wechsle(page, 'eins');
  page.konsole.length = 0;
  await wechsle(page, id);
  await page.waitForFunction(() => document.body.dataset.oberflaeche === 'klassisch');
  pruefe((await lage(page)).id, 'klassisch', `${id}: zurück auf klassisch`);
  pruefe(await wahl.inputValue(), 'klassisch', `${id}: Auswahl zeigt klassisch`);
  pruefe(await page.evaluate(() => window.rufe.at(-1)), 'stopp ' + id, `${id}: halb Gestartetes wird beendet`);
  pruefe(page.konsole.filter((t) => t.includes(`»${id}«`)).length, 1, `${id}: Fehler steht in der Konsole`);
  pruefe(await sichtbar(page), true, `${id}: Seite nicht leer`);
}
page.konsole.length = 0;
await oeffne(page, adresse('kaputt'));
pruefe((await lage(page)).id, 'klassisch', 'Fehler gleich beim Laden: klassisch');
pruefe(await page.evaluate(() => window.ereignisse), ['klassisch'], 'kein Ereignis für die gescheiterte');
pruefe(page.konsole.filter((t) => t.includes('»kaputt«')).length, 1, 'Fehler beim Laden steht in der Konsole');
await page.context().close();

// 6. Gesperrter Speicher
page = await seite();
await page.addInitScript((speicher) => {
  for (const f of ['getItem', 'setItem']) {
    const alt = Storage.prototype[f];
    Storage.prototype[f] = function (k, ...r) {
      if (k === speicher) throw new DOMException('gesperrt', 'SecurityError');
      return alt.call(this, k, ...r);
    };
  }
}, SPEICHER);
await oeffne(page, adresse());
await wechsle(page, 'zwei');
pruefe(await page.evaluate(() => document.body.dataset.oberflaeche), 'zwei', 'Umschalten ohne Speicher');
await browser.close();

for (const f of fehler) console.log('FEHLER', f);
console.log(`Rahmen: ${geprueft} Prüfungen, ${fehler.length} Fehler`);
process.exit(fehler.length ? 1 : 0);
