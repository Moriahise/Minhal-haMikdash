// Prüft Damals · Heute · Künftig auf PC und Telefon: der Schalter auf der Erklärkarte in jedem Thema, »Mehr« zu jeder
// Zeit, der Rückweg zum Bild beim Antippen und die Geltungsblätter auf der Leseseite.
// Aufruf: npm run dev in einem Fenster, dann: node tests/dreizeiten.mjs
import { createRequire } from 'node:module';
import path from 'node:path';
import { ZEITEN, ZUM_DIENSTBLATT, ZUM_THEMA, bildzeit } from '../src/daten/geltung.js';
import { GELTUNG } from '../src/geltung/alle.js';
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
const pruefe = (ok, was, dazu) => (ok ? gut++ : maengel.push(dazu === undefined ? was : `${was} → ${JSON.stringify(dazu)}`)); // prettier-ignore
const BLATT = new Map(GELTUNG.map((b) => [b.id, b]));

await Promise.all(
  [
    ['PC', { viewport: { width: 1280, height: 800 } }],
    ['Telefon', { viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true }],
    ['Telefon quer', { viewport: { width: 740, height: 360 }, hasTouch: true, isMobile: true }],
  ].map(async ([wo, optionen]) => {
    const s = await (await browser.newContext(optionen)).newPage();
    // Ohne Grafikkarte steht jede Seite beim ersten Aufbau lange still, zu dritt schon auf schnellen Rechnern über 20 s
    s.setDefaultTimeout(90000);
    let stelle = 'Aufbau';
    s.on('pageerror', (e) => maengel.push(`${wo}: Skriptfehler ${e.message}`));
    await s.addInitScript(() => localStorage.setItem('minhal_3d_karte', 'offen'));
    try {
      await s.goto(adresse);
      await s.waitForSelector('.ob-karte .ge-wahl', { timeout: 90000 });
      // Geprüft wird der Text; das Bild dahinter darf stehen.
      await s.evaluate(async () => {
        const [{ DREI }, { setCountryScope }, { sim }, { zeigeMikdashOrt }] = await Promise.all([
          import('/src/scene/mesh3d.js'),
          import('/src/ui/land.js'),
          import('/src/simulation/engine.js'),
          import('/src/mikdash/ansicht.js'),
        ]);
        while (!DREI.renderer?.bereit) await new Promise((r) => setTimeout(r, 50));
        (await DREI.renderer.bereit, DREI.renderer).r.render = () => {};
        sim.running = false;
        window.P = { setCountryScope, zeigeMikdashOrt };
      });
      const karte = () =>
          s.evaluate(() => {
            const k = document.querySelector('.ob-karte'),
              t = (w) => k.querySelector(w).textContent,
              r = k.getBoundingClientRect();
            return {
              titel: t('.ob-karte-titel'),
              text: t('.ob-karte-text'),
              quelle: t('.ob-karte-quelle'),
              zeit: [...k.querySelectorAll('.ge-wahl button')].filter((b) => b.ariaPressed === 'true').map((b) => b.textContent).join(), // prettier-ignore
              passt: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight && k.scrollWidth <= k.clientWidth, // prettier-ignore
              zeilen: Math.round(k.querySelector('.ob-karte-quelle').offsetHeight / 17),
            };
          }),
        waehle = (zeit) => s.locator('.ob-karte .ge-wahl button', { hasText: ZEITEN[zeit] }).click(),
        gewaehlt = (zeit) => s.waitForFunction((t) => document.querySelector('.ob-karte .ge-wahl [aria-pressed=true]')?.textContent === t, ZEITEN[zeit]), // prettier-ignore
        // Die Karte schaut viermal in der Sekunde nach; zwei Blicke lang gleich heißt: Sie ist angekommen.
        ruhig = async () => {
          for (let alt = ''; ;) {
            await s.waitForTimeout(550);
            const neu = await s.locator('.ob-karte').textContent();
            if (neu === alt) return;
            alt = neu;
          }
        },
        bis = (titel) => s.waitForFunction((t) => document.querySelector('.ob-karte-titel').textContent === t, titel);

      for (const [thema, id] of Object.entries(ZUM_THEMA)) {
        const b = BLATT.get(id),
          imBild = bildzeit(thema);
        stelle = thema;
        await s.evaluate((t) => P.setCountryScope(t), thema);
        await ruhig();
        const anfang = await karte();
        pruefe(anfang.zeit === ZEITEN[imBild], `${wo} ${thema}: beginnt bei der Zeit des Bildes`, anfang.zeit);
        pruefe(anfang.passt, `${wo} ${thema}: die Karte passt nicht ins Bild`);
        // Im Mikdasch gehört das Blatt zum gezeigten Dienst; hier zählt nur, dass eines da ist.
        for (const zeit of Object.keys(ZEITEN).filter((z) => z !== imBild)) {
          await waehle(zeit);
          if (thema === 'mikdash') await gewaehlt(zeit);
          else await bis(b.name);
          const k = await karte();
          pruefe(k.zeit === ZEITEN[zeit], `${wo} ${thema}: ${zeit} ist gewählt`, k.zeit);
          if (thema !== 'mikdash') pruefe(k.text === b[zeit].kurz, `${wo} ${thema}: ${zeit} auf der Karte`, k.text);
          pruefe(k.quelle.endsWith(`Bild: ${ZEITEN[imBild].toLowerCase()}`), `${wo} ${thema}: ${zeit} sagt, was das Bild zeigt`, k.quelle); // prettier-ignore
          pruefe(k.passt && k.zeilen < 3, `${wo} ${thema}: ${zeit} passt nicht auf die Karte`, k);
        }
        await waehle(imBild);
        await gewaehlt(imBild);
        const ende = await karte();
        // im Mikdasch kann inzwischen der nächste Dienst an der Reihe sein
        if (thema !== 'mikdash')
          pruefe(ende.titel === anfang.titel && ende.text === anfang.text, `${wo} ${thema}: zurück zum Bild`, ende);
      }

      // Die Wahl bleibt beim Wechsel des Themas, Antippen im Bild führt zum Bild zurück
      await waehle('heute');
      await s.evaluate(() => P.setCountryScope('refuge'));
      await bis(BLATT.get('zufluchtsstaedte').name);
      pruefe((await karte()).zeit === 'Heute', `${wo}: die Wahl bleibt beim Wechsel des Themas`);

      // »Mehr« zu jeder Zeit
      await s.locator('.ob-karte-mehr').click();
      const feld = s.locator('.ob-menue-feld:visible'),
        flucht = BLATT.get('zufluchtsstaedte');
      for (const zeit of ['heute', 'kuenftig', 'damals']) {
        await feld.locator('.ge-wahl button', { hasText: ZEITEN[zeit] }).click();
        await s.waitForFunction((t) => document.querySelector('.ob-menue-feld .ob-erklaerung-geltung')?.textContent.includes(t), flucht[zeit].kurz); // prettier-ignore
        const da = await feld.evaluate((f) => ({
          text: f.textContent,
          gewaehlt: f.querySelector('.ge-wahl [aria-pressed=true]').textContent,
          klein: [...f.querySelectorAll('.ge-wahl button')].filter((k) => k.offsetHeight < 44 || k.offsetWidth < 44).length, // prettier-ignore
          breit: [...f.querySelectorAll('*')].some((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX !== 'visible'), // prettier-ignore
          links: [...f.querySelectorAll('.ge-quelle a')].filter((a) => !/^https:/.test(a.href)).length,
        }));
        pruefe(da.gewaehlt === ZEITEN[zeit], `${wo} Mehr: ${zeit} ist gewählt`, da.gewaehlt);
        for (const p of flucht[zeit].punkte) pruefe(da.text.includes(p.text), `${wo} Mehr ${zeit}: fehlt`, p.text);
        pruefe(!da.klein && !da.breit && !da.links, `${wo} Mehr ${zeit}: Maße und Verweise`, [da.klein, da.breit, da.links]); // prettier-ignore
        if (zeit === 'heute') pruefe(/Nachgesehen am \d+\. \S+ 20\d\d/.test(da.text), `${wo} Mehr: Tag des Nachsehens`);
      }
      await feld.locator('.ge-wahl button', { hasText: 'Heute' }).click();
      await s.keyboard.press('Escape');
      await s.evaluate(() => {
        P.setCountryScope('mikdash');
        P.zeigeMikdashOrt('altar');
      });
      await gewaehlt('damals').catch(() => {});
      pruefe((await karte()).zeit === 'Damals', `${wo}: Antippen im Bild führt zum Bild zurück`);

      // Leseseite: jedes Geltungsblatt vollständig, vom Dienstblatt aus zu erreichen
      if (wo === 'Telefon quer') return;
      await s.evaluate(() => document.dispatchEvent(new CustomEvent('dienstblatt', { detail: 'ola' })));
      await s.locator('.ge-lies').click();
      const korbanot = BLATT.get(ZUM_DIENSTBLATT.ola);
      await s.waitForFunction((t) => document.querySelector('.db-blatt h2')?.textContent === t, korbanot.name);
      pruefe(new URL(s.url()).searchParams.get('blatt') === `geltung-${korbanot.id}`, `${wo}: Adresse des Blattes`);
      const namen = await s.locator('.db-geltung').allTextContents();
      pruefe(namen.join() === GELTUNG.map((b) => b.name).join(), `${wo}: Liste der Geltungsblätter`, namen);
      for (const [i, b] of GELTUNG.entries()) {
        await s.locator('.db-geltung').nth(i).evaluate((k) => k.click()); // prettier-ignore
        await s.waitForFunction((t) => document.querySelector('.ge-blatt h2')?.textContent === t, b.name);
        const da = await s.evaluate(() => {
          const f = document.querySelector('.db-feld');
          return {
            text: f.textContent,
            breit: f.scrollWidth > f.clientWidth,
            teile: f.querySelectorAll('.db-teil').length,
          };
        });
        pruefe(da.teile === 3 && !da.breit, `${wo} ${b.id}: drei Teile, nicht zu breit`, [da.teile, da.breit]);
        pruefe(!/undefined|Invalid|\[object/.test(da.text), `${wo} ${b.id}: Lücke im Text`);
        for (const z of Object.keys(ZEITEN))
          for (const p of [...b[z].punkte, ...(b[z].praxis ?? [])])
            pruefe(da.text.includes(p.text), `${wo} ${b.id} ${z}: fehlt`, p.text);
      }
    } catch (e) {
      pruefe(
        false,
        `${wo}, ${stelle}: ${e.stack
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
  console.log(`Drei Zeiten: ${maengel.length} Mängel`);
  for (const m of maengel.slice(0, 40)) console.log('  ' + m);
  process.exit(1);
}
console.log(`Drei Zeiten: alles in Ordnung (${gut} Prüfungen)`);
