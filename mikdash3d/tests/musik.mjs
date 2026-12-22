// Prüft die Musikzuordnung: Jeder Dienst zweier Jahre, jede Ansicht hat Lieder; der Player folgt der Auswahl.
// Aufruf: npm run dev in einem Fenster, dann: node tests/musik.mjs. Der Ton ist ein erzeugter Piepton, kein Internet nötig.
import { createRequire } from 'node:module';
import path from 'node:path';
const require = createRequire(import.meta.url);
let pw;
try {
  pw = require('playwright');
} catch {
  pw = require(path.join(process.env.NODE_PATH || '/opt/node22/lib/node_modules', 'playwright'));
}
/** Leise WAV-Datei von n Sekunden */
const wav = (n) => {
  const b = Buffer.alloc(44 + 8000 * n, 128);
  b.write('RIFF', 0);
  b.writeUInt32LE(36 + 8000 * n, 4);
  b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20);
  b.writeUInt16LE(1, 22);
  b.writeUInt32LE(8000, 24);
  b.writeUInt32LE(8000, 28);
  b.writeUInt16LE(1, 32);
  b.writeUInt16LE(8, 34);
  b.write('data', 36);
  b.writeUInt32LE(8000 * n, 40);
  return b;
};
const browser = await pw.chromium.launch(),
  page = await browser.newPage(),
  fehler = [],
  geholt = [];
let kaputt = '';
page.on('pageerror', (e) => fehler.push('Skript: ' + e.message));
await page.addInitScript(() => (window.requestAnimationFrame = () => 0));
await page.route('https://moriahise.github.io/**', (r) => {
  const u = decodeURIComponent(r.request().url());
  geholt.push(u);
  return kaputt && u.includes(kaputt)
    ? r.fulfill({ status: 404 })
    : r.fulfill({ body: wav(3), contentType: 'audio/wav' });
});
await page.goto(process.env.URL_NEU || 'http://127.0.0.1:5199/');
await page.waitForFunction(() => document.querySelector('#musikan')?.onclick);
const pruefe = (ok, text) => (ok ? console.log('ok   ', text) : fehler.push(text));

const zuordnung = await page.evaluate(async () => {
  const e = await import('/src/simulation/engine.js'),
    { addDays } = await import('/src/simulation/kalender.js'),
    M = await import('/src/data/musik.js'),
    { LIEDER } = await import('/src/data/lieder.js'),
    { ROOMS } = await import('/src/data/raeume.js'),
    mangel = new Set(),
    titel = new Set();
  for (let d = '2026-01-01', i = 0; i < 730; i++, d = addDays(d, 1)) {
    e.setDay(d, 9);
    for (const v of e.events) {
      titel.add(v.title);
      const l = M.liederZumDienst(v.title, e.plan);
      if (!l.length) mangel.add(`kein Lied: ${v.title} (${e.plan.fest.code})`);
      for (const id of l) if (!LIEDER[id]) mangel.add('unbekannt ' + id);
    }
  }
  for (const b of document.querySelectorAll('[data-scope]'))
    if (!['mikdash', 'jerusalem'].includes(b.dataset.scope) && !M.ANSICHTEN[b.dataset.scope]?.lieder.length)
      mangel.add('Ansicht ohne Lied: ' + b.dataset.scope);
  const ids = new Set(ROOMS.map((r) => r.id));
  for (const r in M.RAEUME) if (!ids.has(r)) mangel.add('Raum unbekannt: ' + r);
  for (const id of M.alleLieder()) if (!LIEDER[id]) mangel.add('nicht im Katalog: ' + id);
  const am = (iso, muster) => {
    e.setDay(iso, 9);
    return M.liederZumDienst(e.events.find((v) => muster.test(v.title)).title, e.plan);
  };
  return {
    mangel: [...mangel],
    dienste: titel.size,
    schabbat: am('2026-06-13', /^Musafim/)[0],
    neumond: am('2026-01-19', /^Musafim/)[0],
    pesach: am('2026-04-02', /^Musafim/)[0],
    rosch: am('2026-09-12', /^Musafim/)
      .slice(0, 3)
      .join(' '),
    sukkot1: am('2026-09-26', /^Musafim/)
      .slice(0, 2)
      .join(' '),
    sukkot3: am('2026-09-28', /^Musafim/)[0],
    hallel: am('2026-09-28', /Shir shel Yom/).at(-1),
    alltag: am('2026-06-10', /Shir shel Yom/).includes('G:SED-48'),
  };
});
fehler.push(...zuordnung.mangel);
pruefe(!zuordnung.mangel.length, `${zuordnung.dienste} verschiedene Dienste aus zwei Jahren haben Lieder`);
for (const [k, soll] of Object.entries({
  schabbat: 'G:SED-43',
  neumond: 'G:SED-45',
  pesach: 'G:SED-52',
  rosch: 'G:SED-43 G:SED-45 G:SED-54',
  sukkot1: 'G:SED-43 N:SUK-03',
  sukkot3: 'N:SUK-04',
  hallel: 'G:SED-48',
  alltag: false,
}))
  pruefe(zuordnung[k] === soll, `${k}: ${zuordnung[k]}`);

const stand = () =>
  page.evaluate(async () => {
    const { MUSIK } = await import('/src/ui/musik.js');
    return { id: MUSIK.id, an: MUSIK.an, spielt: !MUSIK.ton.paused, text: document.querySelector('#musik').innerText };
  });
const warte = async (id, ms = 5000) => {
  for (const bis = Date.now() + ms; Date.now() < bis; await page.waitForTimeout(100))
    if ((await stand()).id === id) return true;
  return false;
};
const stelle = (iso, h) =>
  page.evaluate(
    async ([iso, h]) => {
      const e = await import('/src/simulation/engine.js');
      e.sim.running = false;
      e.setDay(iso, h);
    },
    [iso, h],
  );
pruefe(geholt.length === 0, 'vor dem Einschalten wird nichts geladen');
await stelle('2026-06-10', 8);
await page.evaluate(() => document.querySelector('[data-scope="jerusalem"]').click());
const soll = await page.evaluate(async () => (await import('/src/ui/musik.js')).lage().lieder[0]);
await page.click('#musikan');
pruefe(await warte(soll), 'Einschalten spielt das Lied des Dienstes: ' + soll);
await page.waitForTimeout(500);
pruefe((await stand()).spielt, 'Ton läuft');
await stelle('2026-06-10', 5.3);
const frueh = await page.evaluate(async () => (await import('/src/ui/musik.js')).lage().lieder[0]);
pruefe(
  frueh !== soll && (await warte(frueh, 2500)),
  'von Hand verstellte Uhr bei Pause: Lied wechselt sofort zu ' + frueh,
);
await page.click('[data-scope="para"]');
pruefe(!(await warte('gibt es nicht', 300)), 'Gegenprobe: falsches Lied wird erkannt');
pruefe(await warte('G:SED-74'), 'Ansicht Para Aduma: Lied „Die rote Kuh“');
pruefe(await warte('G:HIL-48', 9000), 'nach dem Ende folgt das nächste Lied derselben Handlung');
await page.click('#musikweiter');
pruefe(await warte('G:HIL-22'), 'Weiter-Taste');
kaputt = 'korbanot-bamikdash';
await page.click('[data-scope="firstborn"]');
await page.waitForTimeout(2500);
pruefe(/nicht erreichbar/.test((await stand()).text), 'fehlende Dateien werden gemeldet, ohne endlos zu laden');
kaputt = '';
await page.click('[data-scope="moon"]');
pruefe(await warte('G:SED-47'), 'danach spielt die nächste Ansicht wieder');
await page.selectOption('#musikart', 'lied');
await page.waitForTimeout(300);
const haelt = await page.evaluate(async () => (await import('/src/ui/musiktakt.js')).TAKT.wartet());
pruefe(haelt, '„Dienst wartet auf das Lied“ hält die Uhr');
await page.waitForTimeout(3200);
pruefe(
  !(await page.evaluate(async () => (await import('/src/ui/musiktakt.js')).TAKT.wartet())),
  'nach einem ganzen Lied geht die Uhr weiter',
);
await page.click('#musikan');
await page.waitForTimeout(300);
const ende = await stand();
pruefe(!ende.an && !ende.spielt, 'Ausschalten');
await browser.close();
console.log(fehler.length ? 'FEHLER\n' + fehler.join('\n') : 'Musik: alles in Ordnung');
process.exit(fehler.length ? 1 : 0);
