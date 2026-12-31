// Prüft die Leseseite der Dienstblätter (src/oberflaechen/dienstblaetter.js) auf PC und Telefon: Menüeintrag, Adresse,
// jedes Blatt vollständig, nichts zu breit, keine Lücken im Text, Verweise, Zurück, Schließen.
// Aufruf: npm run dev in einem Fenster, dann: node tests/blaetter.mjs
import { readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { seitenZumBlatt } from '../src/daten/ausarbeitungen.js';
const require = createRequire(import.meta.url);
let pw;
try {
  pw = require('playwright');
} catch {
  pw = require(path.join(process.env.NODE_PATH || '/opt/node22/lib/node_modules', 'playwright'));
}
const adresse = new URL('?ansicht=betrachten', process.env.URL_NEU || 'http://127.0.0.1:5199/').href,
  browser = await pw.chromium.launch();
let gut = 0;
const maengel = [];
const pruefe = (ok, was) => (ok ? gut++ : maengel.push(was));

const ordner = path.resolve(import.meta.dirname, '../src/dienste'),
  dateien = readdirSync(ordner).map((f) => f.replace('.js', '')).filter((f) => f !== 'schema'); // prettier-ignore

await Promise.all(
  [
    ['PC', { viewport: { width: 1280, height: 800 } }],
    ['Telefon', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }],
  ].map(async ([wo, optionen]) => {
    const s = await (await browser.newContext(optionen)).newPage(),
      telefon = wo === 'Telefon',
      blatt = () => new URL(s.url()).searchParams.get('blatt');
    s.setDefaultTimeout(20000);
    try {
      // Aus der Adresse
      await s.goto(`${adresse}&blatt=chatat`);
      // Das erste Laden dauert auf einem Rechner ohne Grafikkarte lange
      await s.waitForSelector('.db-ablauf', { timeout: 90000 });
      // Hinter dem Blatt muss hier kein Bild entstehen.
      await s.evaluate(async () => {
        const { DREI } = await import('/src/scene/mesh3d.js');
        while (!DREI.renderer?.bereit) await new Promise((r) => setTimeout(r, 50));
        (await DREI.renderer.bereit, DREI.renderer).r.render = () => {};
      });
      pruefe(/Chatat/.test(await s.locator('.db-blatt h2').textContent()), `${wo}: ?blatt=chatat öffnet das Blatt`);
      const kennungen = [];
      const namen = await s.locator('.db-wahl:not(.db-geltung)').allTextContents();
      pruefe(namen.length === dateien.length, `${wo}: ${namen.length} Blätter in der Liste, ${dateien.length} Dateien`);
      for (const name of namen) {
        if (telefon) await s.locator('.db-zurueck').evaluate((k) => k.click());
        await s
          .locator('.db-wahl:not(.db-geltung)')
          .getByText(name, { exact: true })
          .evaluate((k) => k.click());
        const id = blatt();
        kennungen.push(id);
        const { default: b } = await import(`../src/dienste/${id}.js`);
        await s.waitForFunction((t) => document.querySelector('.db-blatt h2')?.textContent === t, b.name);
        const da = await s.evaluate(() => {
          const f = document.querySelector('.db-feld');
          return {
            text: f.textContent,
            schritte: document.querySelectorAll('.db-ablauf > li').length,
            breit: f.scrollWidth > f.clientWidth,
            ohneStelle: [...f.querySelectorAll('.db-ablauf > li')].filter((l) => !l.querySelector('.db-quelle, .db-annahme')).length, // prettier-ignore
            falsch: [...f.querySelectorAll('a:not(.db-seiten a)')].filter((a) => !/^https:\/\/www\.sefaria\.org(\.il)?\//.test(a.href)).length, // prettier-ignore
            seiten: [...f.querySelectorAll('.db-seiten a')].map((a) => a.href),
            oben: f.scrollTop,
          };
        });
        pruefe(da.schritte === b.ablauf.length, `${wo} ${id}: ${da.schritte} statt ${b.ablauf.length} Schritte`);
        pruefe(!da.breit, `${wo} ${id}: breiter als der Schirm`);
        pruefe(!da.ohneStelle, `${wo} ${id}: ${da.ohneStelle} Schritte ohne Stelle oder Annahme`);
        pruefe(!da.falsch, `${wo} ${id}: ${da.falsch} Verweise führen nicht zu Sefaria`);
        pruefe(`${da.seiten}` === `${seitenZumBlatt(id).map((q) => q.adresse)}`, `${wo} ${id}: Seiten der Sammlungen`);
        pruefe(!da.oben, `${wo} ${id}: beginnt nicht oben`);
        pruefe(!/undefined|NaN|\[object/.test(da.text), `${wo} ${id}: Lücke im Text`);
        const alles = [b.kurz, ...b.ablauf.flatMap((q) => [q.tut.slice(1), q.he, q.sagt?.he, q.annahme]), ...Object.values(b.folgen ?? {}).map((f) => f.geschieht)]; // prettier-ignore
        for (const t of alles) if (t) pruefe(da.text.includes(t), `${wo} ${id}: fehlt »${t.slice(0, 50)}«`);
      }
      pruefe(
        dateien.every((d) => kennungen.includes(d)),
        `${wo}: nicht jede Datei hat ein Blatt`,
      );
      await s.keyboard.press('Escape');
      await s.waitForFunction(() => !document.querySelector('.db').open);
      // Der Browser meldet »close« erst nach dem Schließen; darauf darf man warten, aber nicht ewig.
      await s.waitForFunction(() => !location.search.includes('blatt='), null, { timeout: 5000 }).catch(() => {});
      pruefe(blatt() === null, `${wo}: nach dem Schließen steht das Blatt noch in der Adresse`);
      // Aus dem Menü
      await s.locator('.bt-knopf-mehr, [aria-label="Mehr"]').first().click();
      await s.getByText('Dienstblätter lesen', { exact: true }).click();
      pruefe(await s.locator('.db').evaluate((d) => d.open), `${wo}: der Menüeintrag öffnet nichts`);
      pruefe((await s.locator('.db-nav').isVisible()) === true, `${wo}: die Liste ist nicht zu sehen`);
      await s.locator('.db header .db-knopf').last().click();
      pruefe(!(await s.locator('.db').evaluate((d) => d.open)), `${wo}: das Kreuz schließt nicht`);
    } catch (e) {
      pruefe(
        false,
        `${wo}: ${e.stack
          .split('\n')
          .filter((z) => !/node_modules|Call log/.test(z))
          .slice(0, 4)
          .join(' ')}`,
      );
    }
  }),
);
await browser.close();
if (maengel.length) {
  console.log(`Dienstblätter lesen: ${maengel.length} Mängel`);
  for (const m of maengel.slice(0, 40)) console.log('  ' + m);
  process.exit(1);
}
console.log(`Dienstblätter lesen: alles in Ordnung (${gut} Prüfungen)`);
