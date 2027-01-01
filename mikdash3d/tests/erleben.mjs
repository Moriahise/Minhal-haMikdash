// Prüft die Ansicht »Erleben«: Gehen mit Tasten, Maus und Finger, Eingabe schon im nächsten Bild, weiche Stufen,
// Mauern und geschlossene Tore, Tafel an jeder Grenze, Schilder, Menüs und das Verlassen ohne Rückstände.
// Aufruf: npm run dev in einem Fenster, dann: node tests/erleben.mjs   (NUR=PC oder NUR=Telefon für einen Teil)
import { createRequire } from 'node:module';
import path from 'node:path';
import { erzeugeGelaende } from '../src/kern/gelaende.js';
import { kammerliste } from '../src/mikdash/kammern.js';
import { ORTE_ZU_FUSS } from '../src/oberflaechen/erleben/orte.js';
import { ALLE_PLAETZE, plaetze } from '../src/oberflaechen/erleben/zuschauer.js';
const require = createRequire(import.meta.url);
let pw;
try {
  pw = require('playwright');
} catch {
  pw = require(path.join(process.env.NODE_PATH || '/opt/node22/lib/node_modules', 'playwright'));
}
let anzahl = 0,
  fehler = 0;
const url = new URL(process.env.URL_NEU || 'http://127.0.0.1:5199/');
url.searchParams.set('ansicht', 'erleben');
const TELEFON = { hasTouch: true, isMobile: true };
const TEILE = {
  PC: { optionen: { viewport: { width: 1280, height: 800 } }, ablauf: pc },
  Mauern: { optionen: { viewport: { width: 1280, height: 800 } }, ablauf: mauern },
  Haus: { optionen: { viewport: { width: 1280, height: 800 } }, ablauf: haus },
  Verlassen: { optionen: { viewport: { width: 1280, height: 800 } }, ablauf: verlassen },
  Telefon: { optionen: { viewport: { width: 390, height: 844 }, ...TELEFON }, ablauf: telefon },
  Dienst: { optionen: { viewport: { width: 1280, height: 800 } }, ablauf: dienst },
  Zuschauen: { optionen: { viewport: { width: 1280, height: 800 } }, ablauf: zuschauen },
  'Zuschauen Telefon': { optionen: { viewport: { width: 390, height: 844 }, ...TELEFON }, ablauf: zuschauen },
  Kammern: { optionen: { viewport: { width: 1280, height: 800 } }, ablauf: kammern },
  'Kammern Telefon': { optionen: { viewport: { width: 390, height: 844 }, ...TELEFON }, ablauf: kammern },
  Wache: { optionen: { viewport: { width: 1280, height: 800 } }, ablauf: wache },
  'Wache Telefon': { optionen: { viewport: { width: 390, height: 844 }, ...TELEFON }, ablauf: wacheTelefon },
  Pilger: { optionen: { viewport: { width: 1280, height: 800 } }, ablauf: pilger },
  'Pilger Telefon': { optionen: { viewport: { width: 390, height: 844 }, ...TELEFON }, ablauf: pilgerTelefon },
  Kohen: { optionen: { viewport: { width: 1280, height: 800 } }, ablauf: kohen },
  'Kohen Asche': { optionen: { viewport: { width: 1280, height: 800 } }, ablauf: kohenAsche },
  'Kohen Telefon': { optionen: { viewport: { width: 390, height: 844 }, ...TELEFON }, ablauf: kohenTelefon },
  Fahrplan: { optionen: { viewport: { width: 1280, height: 800 } }, ablauf: fahrplan },
  Gaben: { optionen: { viewport: { width: 1280, height: 800 } }, ablauf: gaben },
  'Fahrplan Telefon': {
    optionen: { viewport: { width: 390, height: 844 }, ...TELEFON },
    ablauf: (s, pruefe) => fahrplanTelefon('Toda', 62, s, pruefe),
  },
  'Pessach Telefon': {
    optionen: { viewport: { width: 390, height: 844 }, ...TELEFON },
    ablauf: (s, pruefe) => fahrplanTelefon('Korban Pessach', 44, s, pruefe),
  },
  Regel: { optionen: { viewport: { width: 1280, height: 800 } }, ablauf: opferDerPilger },
  ...Object.fromEntries(
    [
      ['Olat Re’ija', 60],
      ['Schalme Chagiga', 66],
      ['Chagiga des 14. Nissan', 63],
    ].map(([name, anzahl]) => [
      `${name} Telefon`,
      {
        optionen: { viewport: { width: 390, height: 844 }, ...TELEFON },
        ablauf: (s, p) => fahrplanTelefon(name, anzahl, s, p, ['Opfer der Pilger']),
      },
    ]),
  ),
  Tamid: { optionen: { viewport: { width: 1280, height: 800 } }, ablauf: tamid },
  'Tamid Telefon': { optionen: { viewport: { width: 390, height: 844 }, ...TELEFON }, ablauf: tamidTelefon },
  Mitdienen: { optionen: { viewport: { width: 1280, height: 800 } }, ablauf: mitdienen },
  'Mitdienen Telefon': { optionen: { viewport: { width: 390, height: 844 }, ...TELEFON }, ablauf: mitdienenTelefon },
  'Ganzer Tag': { optionen: { viewport: { width: 1280, height: 800 } }, ablauf: ganzerTag },
  'Ganzer Tag Telefon': { optionen: { viewport: { width: 390, height: 844 }, ...TELEFON }, ablauf: ganzerTagTelefon },
  Festtage: { optionen: { viewport: { width: 1280, height: 800 } }, ablauf: festtage(0, 12) },
  Sukkot: { optionen: { viewport: { width: 1280, height: 800 } }, ablauf: festtage(12, 18) },
  Tischri: { optionen: { viewport: { width: 1280, height: 800 } }, ablauf: festtage(18) },
  ...Object.fromEntries(
    [
      'mussaf-schabbat',
      'lechem-hapanim',
      'mussaf-rosch-chodesch',
      ...['pessach-reihe', 'pessach-jisrael', 'mussaf-pessach', 'omer-schnitt', 'omer-darbringung'],
      ...['mussaf-schawuot', 'brote-backen', 'schte-halechem', 'bikkurim'],
      ...['mussaf-sukkot', 'nisuch-hamajim', 'goldenes-fass', 'arawa', 'beit-haschoewa', 'mussaf-schemini-azeret'],
      ...['mussaf-rosch-haschana', 'schofar-rosch-haschana', 'helfer-jom-kippur', 'segan-jom-kippur', 'isch-iti'],
    ].map((id) => [
      `${id} Telefon`,
      { optionen: { viewport: { width: 390, height: 844 }, ...TELEFON }, ablauf: (s, p) => festtagTelefon(id)(s, p) },
    ]),
  ),
  Altar: { optionen: { viewport: { width: 1280, height: 800 } }, ablauf: altardienst },
  'Ketoret Telefon': { optionen: { viewport: { width: 390, height: 844 }, ...TELEFON }, ablauf: ketoretTelefon },
  'Altar Telefon': { optionen: { viewport: { width: 390, height: 844 }, ...TELEFON }, ablauf: altarTelefon },
  Mikwen: {
    optionen: { viewport: { width: 1280, height: 800 } },
    ablauf: (s, p) => mikwen(s, p, ['majim', 'parwa']),
  },
  'Mikwen Gang': { optionen: { viewport: { width: 1280, height: 800 } }, ablauf: (s, p) => mikwen(s, p, ['moked']) },
  'Mikwen Telefon': {
    optionen: { viewport: { width: 390, height: 844 }, ...TELEFON },
    ablauf: (s, p) => mikwen(s, p, ['mezoraim', 'oelberg', 'stadt']),
  },
  Tekia: { optionen: { viewport: { width: 640, height: 480 } }, ablauf: tekia },
  'Telefon quer': { optionen: { viewport: { width: 844, height: 390 }, ...TELEFON }, ablauf: platz },
  'kleines Telefon': { optionen: { viewport: { width: 320, height: 568 }, ...TELEFON }, ablauf: platz },
};
{
  // Jeder Ausgangspunkt ist frei, und von jedem kommt man weiter.
  const punkte = [...ORTE_ZU_FUSS.map((o) => [o.id, ...o.ort]), ...ALLE_PLAETZE];
  for (const kammern of ['mischna', 'rambam']) {
    const G = erzeugeGelaende({ kammern, torOffen: true });
    for (const [id, x, y] of punkte) {
      const an = G.stoesst(x, y, G.boden(x, y));
      if (an) (console.log(`FEHLT ${id} (${kammern}): Man steht in »${an.was}«`), fehler++);
      anzahl++;
    }
  }
}
const browser = await pw.chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});

async function teil(name, { optionen, ablauf }) {
  const zeilen = [`\n${name}`];
  const pruefe = (was, ok, ist) => {
    anzahl++;
    if (!ok) fehler++;
    zeilen.push(`${ok ? 'ok   ' : 'FEHLT'} ${was}${ok || ist === undefined ? '' : ` → ${JSON.stringify(ist)}`}`);
  };
  const kontext = await browser.newContext(optionen),
    s = await kontext.newPage(),
    skript = [];
  s.setDefaultTimeout(15000);
  s.on('pageerror', (e) => skript.push(e.message));
  s.on('console', (m) => m.type() === 'error' && !/Failed to load|net::/.test(m.text()) && skript.push(m.text()));
  await s.addInitScript(() => {
    localStorage.setItem('minhal_3d_grafik', 'schnell');
    // Merkt sich, ob der Ton wirklich läuft.
    const Kontext = globalThis.AudioContext;
    globalThis.KLANG = [];
    globalThis.AudioContext = class extends Kontext {
      constructor(...a) {
        super(...a);
        KLANG.push(this);
      }
    };
  });
  // Ohne Zeichnen: So läuft es auch ohne Grafikkarte mit vielen Bildern je Sekunde.
  await s.route('**/src/scene/three/renderer.js*', (r) =>
    r.fulfill({ contentType: 'text/javascript', body: 'export function starte() {}' }),
  );
  try {
    await s.goto(url.href);
    await s.waitForFunction(() => document.body.dataset.oberflaeche === 'erleben' && globalThis.ritualReady);
    await s.evaluate(async () => {
      const [e, a, r, k, m, ka, ma] = await Promise.all(
        [
          ...['simulation/engine', 'mikdash/ansicht', 'oberflaechen/rahmen', 'ui/karte'],
          ...['scene/mesh3d', 'mikdash/kedusha', 'mikdash/masse'],
        ].map((p) => import(`/src/${p}.js`)),
      );
      window.P = { e, a, r, k, m, ka, ma };
      e.setDay('2026-06-10', 10); // Vormittag eines Werktags, Tore offen
      e.sim.running = false;
    });
    await s.waitForFunction(() => P.a.mikdash.camera.ich && P.a.mikdash.tore === 'offen');
    await ablauf(s, pruefe);
  } catch (e) {
    pruefe('Ablauf', false, e.message.split('\n').slice(0, 3).join(' '));
  }
  pruefe('keine Skriptfehler', !skript.length, skript);
  await kontext.close();
  console.log(zeilen.join('\n'));
}

/** Auge [x, Höhe, y], Blickrichtung, Neigung */
const auge = (s) =>
  s.evaluate(() => {
    const { auge, d, neige } = P.a.mikdash.camera.ich;
    return { x: auge[0], h: auge[1], y: auge[2], d, neige };
  });
const weg = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
const eintrag = (s, text) => s.locator('.ob-menue:not([inert]) .ob-eintrag', { hasText: text }).first();
/**
 * Wartet, bis die Ansicht so viele Millisekunden gerechnet hat. Ihre Uhr geht nie vor; fallen auf einem langsamen Rechner
 * Bilder aus, bleibt sie zurück, und eine feste Wartezeit käme zu früh.
 */
async function warte(s, ms) {
  const ab = await s.evaluate(() => P.e.elapsed);
  await s.waitForFunction((soll) => P.e.elapsed >= soll, ab + ms / 1000, { polling: 'raf', timeout: 60000 });
}
async function stelle(s, ort) {
  await s.click('.bt-ort');
  await eintrag(s, ort).click();
  await warte(s, 300);
}
/** Wartet, bis die Figur ausgelaufen ist; wahr, wenn das binnen 60 Bildern geschieht. Bilder, nicht Zeit: Ein stockender Rechner steht nicht still. */
const steht = (s) =>
  s.evaluate(async () => {
    const wo = () => P.a.mikdash.camera.ich.auge.map((v) => v.toFixed(2)).join();
    for (let vor = wo(), ruhe = 0, n = 0; n < 60; n++) {
      await new Promise(requestAnimationFrame);
      ruhe = vor === wo() ? ruhe + 1 : 0;
      if (ruhe === 7) return true;
      vor = wo();
    }
    return false;
  });
async function halte(s, taste, ms) {
  await s.keyboard.down(taste);
  await warte(s, ms);
  await s.keyboard.up(taste);
  if (await s.evaluate(() => !!P.a.mikdash.camera.ich)) await steht(s);
}
/** Wartet, bis die Bedingung gilt; ein langsamer Rechner braucht länger, das Ergebnis muss dasselbe sein. */
const sobald = (s, fn, arg, ms = 8000) =>
  s.waitForFunction(fn, arg, { timeout: ms, polling: 50 }).then(
    () => true,
    () => false,
  );
/** Hält Umschalt und W, bis man über x hinaus nach Westen kommt oder 60 Bilder lang nicht mehr vorankommt. */
async function nachWesten(s, x) {
  await s.keyboard.down('ShiftLeft');
  await s.keyboard.down('KeyW');
  const gang = await s.evaluate(async (x) => {
    const wo = () => P.a.mikdash.camera.ich.auge[0];
    let pause = 0,
      n = 0;
    for (let vor = wo(), ruhe = 0, t = performance.now(); ruhe < 60 && n < 3000 && wo() > x; n++) {
      await new Promise(requestAnimationFrame);
      ruhe = Math.abs(wo() - vor) < 0.001 ? ruhe + 1 : 0;
      vor = wo();
      pause = Math.max(pause, performance.now() - t);
      t = performance.now();
    }
    return { bilder: n, laengstePause: Math.round(pause) };
  }, x);
  await s.keyboard.up('KeyW');
  await s.keyboard.up('ShiftLeft');
  await steht(s);
  return { ...(await auge(s)), ...gang };
}
const elemente = (s) =>
  s.evaluate(
    () =>
      [...document.querySelectorAll('button, select, input, a[href]')].filter(
        (e) => e.checkVisibility({ visibilityProperty: true }) && !e.closest('.bt-karte, .ob-menue, .bt-hinweis'),
      ).length,
  );

async function pc(s, pruefe) {
  pruefe('höchstens acht Bedienelemente', (await elemente(s)) <= 8, await elemente(s));
  pruefe('Hinweis zum Gehen beim ersten Besuch', await s.locator('.bt-hinweis').isVisible());
  let a = await auge(s);
  pruefe('Start im Süden mit Blick nach Norden', a.x > 180 && a.y > 330 && Math.abs(Math.abs(a.d) - Math.PI) < 0.01, a);
  const boden = await s.evaluate(({ x, y }) => P.ma.standhoehe(x, y), a);
  pruefe('Augenhöhe eines Menschen', a.h - boden > 3 && a.h - boden < 3.6, a.h - boden);

  await stelle(s, 'Ezrat Naschim');
  // Erstes Bild nach dem Tastendruck: Die Figur bewegt sich schon.
  const erst = await s.evaluate(
    () =>
      new Promise((fertig) => {
        const vor = P.a.mikdash.camera.ich.auge[0];
        document.body.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW', key: 'w', bubbles: true }));
        let n = 0;
        requestAnimationFrame(function bild() {
          n++;
          if (Math.abs(P.a.mikdash.camera.ich.auge[0] - vor) > 1e-4 || n > 20) {
            document.body.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyW', key: 'w', bubbles: true }));
            return fertig(n);
          }
          requestAnimationFrame(bild);
        });
      }),
  );
  pruefe('Eingabe wirkt im nächsten Bild', erst <= 2, erst);
  pruefe('Hinweis geht mit dem ersten Schritt', !(await s.locator('.bt-hinweis').count()));

  a = await auge(s);
  await halte(s, 'KeyW', 1000);
  let b = await auge(s);
  pruefe('W geht nach Westen, wohin man schaut', a.x - b.x > 1.8 && Math.abs(a.y - b.y) < 0.3, [a, b]);
  await halte(s, 'KeyS', 700);
  a = await auge(s);
  pruefe('S geht zurück, der Blick bleibt', a.x > b.x + 0.7 && Math.abs(a.d - b.d) < 0.01, [b, a]);
  await halte(s, 'KeyD', 600);
  b = await auge(s);
  pruefe('D geht nach rechts, also nach Norden', a.y - b.y > 0.8 && Math.abs(a.x - b.x) < 0.3, [a, b]);
  await halte(s, 'KeyA', 600);
  a = await auge(s);
  pruefe('A geht nach links, also nach Süden', a.y - b.y > 0.8, [b, a]);
  await s.keyboard.down('ShiftLeft');
  await halte(s, 'KeyW', 700);
  await s.keyboard.up('ShiftLeft');
  b = await auge(s);
  pruefe('mit Umschalt zügig', a.x - b.x > 2.6, a.x - b.x);
  // Winkel laufen bei 180° um. Und auf einem langsamen Rechner bleibt die Taste länger unten, dann dreht man auch weiter.
  const gedreht = (von, bis) => Math.atan2(Math.sin(bis - von), Math.cos(bis - von)),
    taste = Date.now();
  await halte(s, 'ArrowRight', 400);
  const gehalten = (Date.now() - taste) / 1000;
  a = await auge(s);
  const rechts = gedreht(a.d, b.d);
  pruefe('Pfeil rechts dreht nach rechts', rechts > 0.4 && rechts < Math.max(1.4, 2.4 * gehalten) && weg(a, b) < 0.1, [b.d, a.d, gehalten]); // prettier-ignore

  await s.mouse.move(700, 400);
  await s.mouse.down();
  await s.mouse.move(800, 440, { steps: 4 });
  await s.mouse.up();
  await warte(s, 80);
  b = await auge(s);
  pruefe('Ziehen dreht das Bild mit der Hand', gedreht(a.d, b.d) > 0.05 && b.neige > a.neige + 0.02, [a, b]);
  pruefe('Ziehen bewegt niemanden', weg(a, b) < 0.1);
  await s.mouse.down();
  await s.mouse.move(800, 100000, { steps: 2 });
  await s.mouse.up();
  await warte(s, 80);
  pruefe('man schaut nicht über Kopf', Math.abs((await auge(s)).neige) <= 1.36);

  // Antippen: hingehen
  await stelle(s, 'Ezrat Naschim');
  a = await auge(s);
  await s.mouse.click(640, 560);
  await sobald(s, (x) => x - P.a.mikdash.camera.ich.auge[0] > 1.6, a.x);
  b = await auge(s);
  pruefe('ein Klick auf den Boden geht dorthin', a.x - b.x > 1.5, a.x - b.x);
  await s.keyboard.press('KeyW');
  pruefe('eine Taste bricht den Weg ab', await steht(s));

  // Tasten in Menüs gehören dem Menü.
  a = await auge(s);
  await s.click('.bt-ort');
  await halte(s, 'ArrowDown', 300);
  pruefe('Pfeile im Menü bewegen niemanden', weg(a, await auge(s)) < 0.05);
  await s.keyboard.press('Escape');
  // Verlässt man das Fenster mit gedrückter Taste, bleibt die Figur stehen.
  await s.keyboard.down('KeyW');
  await warte(s, 100);
  await s.evaluate(() => dispatchEvent(new Event('blur')));
  await warte(s, 250);
  a = await auge(s);
  await warte(s, 300);
  pruefe('kein Weiterlaufen nach dem Verlassen des Fensters', weg(a, await auge(s)) < 0.05);
  await s.keyboard.up('KeyW');
}
/** Jede Kammer der Mischna: hineingehen oder den Grund lesen */
async function kammern(s, pruefe) {
  const oeffne = async () => {
      await s.click('.bt-ort');
      await eintrag(s, 'Kammern').click();
      await warte(s, 300);
    },
    tafel = () =>
      s.evaluate(() => {
        const t = document.querySelector('.er-tafel'),
          k = t.getBoundingClientRect();
        return { da: t.classList.contains('er-da'), text: t.textContent, passt: k.left >= 0 && k.right <= innerWidth && k.top >= 0 && k.bottom <= innerHeight }; // prettier-ignore
      });
  for (const lage of ['mischna', 'rambam']) {
    await s.evaluate((lage) => (P.a.mikdash.kammern = lage), lage);
    const liste = kammerliste(lage);
    await oeffne();
    const zahl = (await s.locator('.ob-menue:not([inert]) .ob-eintrag').count()) - 1; // ohne »Zurück«
    pruefe(`${lage}: alle Kammern stehen im Menü`, zahl === liste.length, `${zahl} statt ${liste.length}`);
    await s.keyboard.press('Escape');
    await s.keyboard.press('Escape');
    // Reihum über das Menü: je eine aus jeder Gegend, dazu zwei, die ihren Grund nennen
    for (const id of ['gasit-chol', 'madichin', 'kelim', 'schir-nord', 'mezoraim', 'awtinas', 'chaschaim']) {
      const k = liste.find((e) => e.id === id),
        vor = await auge(s);
      await oeffne();
      await eintrag(s, k.name).click();
      await warte(s, 700);
      const a = await auge(s),
        t = await tafel();
      pruefe(`${lage}, ${k.name}: Tafel mit Text und Stelle`, t.da && t.text.includes(k.name) && t.text.includes(k.stelle), t); // prettier-ignore
      pruefe(`${lage}, ${k.name}: Tafel passt ins Bild`, t.passt);
      if (k.ort) pruefe(`${lage}, ${k.name}: Man steht darin`, Math.hypot(a.x - k.ort[0], a.y - k.ort[1]) < 0.6, a);
      else pruefe(`${lage}, ${k.name}: Man bleibt und liest den Grund`, weg(vor, a) < 0.05 && t.text.includes(k.grund)); // prettier-ignore
    }
  }
  await s.evaluate(() => (P.a.mikdash.kammern = 'mischna'));
}
async function mauern(s, pruefe) {
  await stelle(s, 'Am Kijor');
  await s.keyboard.down('ShiftLeft');
  await halte(s, 'KeyS', 5000);
  await s.keyboard.up('ShiftLeft');
  const a = await auge(s);
  pruefe('durch die Südmauer geht es nicht', a.y < 134.5, a);
  // Stufen: 15 Stufen, siebeneinhalb Ellen, ohne Ruck
  await stelle(s, 'Die 15 Stufen');
  const hoehen = await s.evaluate(
    () =>
      new Promise((fertig) => {
        const h = [];
        for (const code of ['ShiftLeft', 'KeyW']) dispatchEvent(new KeyboardEvent('keydown', { code, bubbles: true }));
        const t0 = P.e.elapsed;
        requestAnimationFrame(function bild() {
          h.push([P.e.elapsed * 1000, P.a.mikdash.camera.ich.auge[1]]);
          if (P.e.elapsed - t0 < 6.5) return requestAnimationFrame(bild);
          for (const code of ['ShiftLeft', 'KeyW']) dispatchEvent(new KeyboardEvent('keyup', { code, bubbles: true }));
          fertig(h);
        });
      }),
  );
  const schnellste = Math.max(
    ...hoehen.slice(1).map(([t, h], i) => (h - hoehen[i][1]) / Math.max(8, t - hoehen[i][0])),
  );
  pruefe('die 15 Stufen hinauf', hoehen.at(-1)[1] - hoehen[0][1] > 7, [hoehen[0][1], hoehen.at(-1)[1]]);
  pruefe('Stufen ohne Ruck', schnellste < 0.012, `${(schnellste * 1000).toFixed(1)} Ellen je Sekunde`);

  // Grenzen der Heiligkeit
  await stelle(s, 'Ezrat Jisrael');
  await warte(s, 400);
  const tafel = await s.evaluate(() => {
    const t = document.querySelector('.er-tafel');
    return { da: t.classList.contains('er-da'), text: t.textContent };
  });
  pruefe('Tafel an der Grenze nennt Stufe und Quelle', tafel.da && /Jisrael.*Kelim/s.test(tafel.text), tafel);
  // Die Karte erklärt, was man vor sich hat, nie etwas im Rücken oder hinter einer Mauer.
  for (const [ort, d, soll] of [
    [[388, 67.5], -Math.PI / 2, 'Doppelte Halle'],
    [[366, 73], -Math.PI / 2, 'Soreg & Chel'],
    [[366, 73], Math.PI / 2, 'Osttor · Schuschan'],
    [[318, 67.5], -Math.PI / 2, 'Ezrat Naschim'],
    [[222, 67.5], -Math.PI / 2, '15 Stufen'],
    [[131, 118], Math.atan2(121 - 131, 104 - 118), 'Kijor'],
    [[86, 67.5], -Math.PI / 2, 'Goldener Altar'],
  ]) {
    const ist = await s.evaluate(
      async ([ort, d, soll]) => {
        P.a.mikdash.fuss.stelle([...ort, d]);
        await new Promise((r) => setTimeout(r, 350));
        const titel = () => document.querySelector('.bt-karte .ob-karte-titel').textContent;
        // Auf langsamen Rechnern kommt das nächste Bild spät
        for (let n = 0; n < 200 && titel() !== soll; n++) await new Promise((r) => setTimeout(r, 50));
        return titel();
      },
      [ort, d, soll],
    );
    pruefe(`Karte bei ${ort}: ${soll}`, ist === soll, ist);
  }
  await stelle(s, 'Ezrat Jisrael');
  pruefe('die Leiste nennt die Stufe', /Jisrael/.test(await s.locator('.bt-ort').textContent()));
}
async function haus(s, pruefe) {
  let a, b;
  await stelle(s, 'Im Heichal');
  await s.keyboard.down('ShiftLeft');
  await halte(s, 'KeyW', 9000);
  await s.keyboard.up('ShiftLeft');
  a = await auge(s);
  pruefe(
    'das Kodesch HaKodaschim bleibt verschlossen',
    (await s.evaluate(({ x, y }) => P.ka.stufe(x, y), a)) === 'heichal',
    a,
  );
  // Bei Tag geht man durch das Tor des Heichal, nachts nicht.
  const zumHeichal = async () => {
    await stelle(s, 'Vor dem Ulam');
    return nachWesten(s, 88);
  };
  a = await zumHeichal();
  pruefe('bei Tag durch das Tor in den Heichal', a.x < 92, a);
  await s.evaluate(() => {
    P.e.setDay('2026-06-10', 23);
    P.e.sim.running = false;
  });
  await s.waitForFunction(() => P.a.mikdash.tore === 'zu');
  await sobald(s, () => P.a.mikdash.camera.ich.auge[0] > 96);
  // Wer drinnen steht, wenn geschlossen wird, steht danach im Ulam und kommt fort.
  b = await auge(s);
  pruefe('beim Schließen hinaus in den Ulam', b.x > 96 && b.x < 106 && Math.abs(b.y - 67.5) < 4, b);
  pruefe('und es wird gesagt', /Tor des Heichal/.test(await s.locator('#toast').textContent()));
  await s.click('.bt-ort');
  pruefe('nachts im Ortsmenü geschlossen', /nachts geschlossen/.test(await eintrag(s, 'Im Heichal').textContent()));
  await s.keyboard.press('Escape');
  b = await zumHeichal();
  pruefe('nachts ist das Tor des Heichal zu', b.x > 93 && b.x < 100, b);

  // Die Tore der Asara: von der Ezrat Naschim nicht hinein, vom Beit HaMoked durch das Pförtchen, das dabei aufgeht.
  const gehe = async (ort, ms) => {
    await s.evaluate((ort) => P.a.mikdash.fuss.stelle(ort), ort);
    await warte(s, 400);
    await s.keyboard.down('ShiftLeft');
    await halte(s, 'KeyW', ms);
    await s.keyboard.up('ShiftLeft');
    return auge(s);
  };
  b = await gehe([200, 67.5, -Math.PI / 2], 5000);
  pruefe('nachts ist Nikanor zu', b.x > 189, b);
  pruefe('und warum, steht da', /Middot 1:9/.test(await s.locator('#toast').textContent()));
  const pforte = s.evaluate(async () => {
    let weit = 0;
    for (const t0 = P.e.elapsed; P.e.elapsed - t0 < 5;) {
      weit = Math.max(weit, P.a.mikdash.pforte);
      await new Promise((r) => setTimeout(r, 50));
    }
    return weit;
  });
  b = await gehe([33.3, -8, 0], 4500);
  pruefe('nachts durch das Pförtchen in die Asara', b.y > 2, b);
  pruefe('das Pförtchen geht dabei auf', (await pforte) > 0.9, await pforte);

  // Klang der Tore: nur wenn die Zeit von selbst vergeht, jeder Wechsel einmal, der Hahn einmal am Tag
  const klang = await s.evaluate(async () => {
    const { erzeugeTorklang } = await import('/src/oberflaechen/erleben/torklang.js'),
      { erzeugeGelaende } = await import('/src/kern/gelaende.js'),
      { tore } = erzeugeGelaende({}),
      sim = P.e.sim,
      vorher = { ...sim },
      tag = async (speed, schritt) => {
        const l = [];
        let rufe = 0;
        const k = erzeugeTorklang({ ton: { einmal: (art, wo) => l.push([art, wo.x]) }, ruf: () => rufe++ });
        Object.assign(sim, { speed, running: true });
        for (sim.h = 0; sim.h < 23.99; sim.h += schritt) k.bild(tore, [260, 67.5]);
        await new Promise((r) => setTimeout(r, 1100));
        k.ende();
        const zahl = (art) => l.filter((e) => e[0] === art).length;
        return { auf: zahl('torauf'), zu: zahl('tor'), hahn: zahl('hahn'), rufe };
      },
      erg = { ruhig: await tag(8640, 0.0005), schnell: await tag(180, 0.0005), gestellt: await tag(8640, 1) };
    Object.assign(sim, vorher);
    return erg;
  });
  // morgens drei Tore und das Haus, abends das Haus und drei Tore
  pruefe('Tore und Hahn klingen je einmal', JSON.stringify(klang.ruhig) === '{"auf":4,"zu":4,"hahn":1,"rufe":1}', klang); // prettier-ignore
  pruefe(
    'nicht im Zeitraffer und nicht beim Stellen der Uhr',
    [klang.schnell, klang.gestellt].every((k) => k.auf + k.zu + k.hahn + k.rufe === 0),
    klang,
  );
  // Trompeten und Magrefa erklingen aus dem Dienst: der Ruf vom Marmortisch, dann nach jedem Abschnitt Tekia, Terua, Tekia
  // (Tamid 7:3; Bartenura zu Sukka 5:5), jeder Ruf einmal, ob man zusieht oder selbst bläst.
  const rufe = await s.evaluate(async () => {
    const { erzeugeTorklang } = await import('/src/oberflaechen/erleben/torklang.js'),
      { baueDienst } = await import('/src/mikdash/dienst.js'),
      e = await import('/src/simulation/engine.js'),
      { iso, h, speed, running } = e.sim,
      l = [],
      k = erzeugeTorklang({ ton: { einmal: (art) => /tek|magrefa/.test(art) && l.push(art) } });
    e.setDay('2026-06-10', 6.7);
    Object.assign(e.sim, { speed: 8640, running: true });
    for (const [von, bis] of [
      [6.7, 7],
      [7.6, 8.6],
    ])
      // prettier-ignore
      for (let S = von * 360; S < bis * 360; S += 0.6) {
        e.sim.h = S / 360;
        baueDienst(S, e.events.filter((v) => v.h <= e.sim.h + 1e-9).at(-1), e.events, 'mischna');
        k.bild([], [150, 120]);
      }
    k.ende();
    e.setDay(iso, h);
    Object.assign(e.sim, { speed, running });
    return l.join();
  });
  pruefe('Magrefa und Trompeten klingen am Morgen', rufe === 'magrefa,tekiot,tekiot,tekiot,tekiot', rufe);
}
/** Zu Fuß bringt einen jeder Weg über das Dienstmenü zum Dienst, nicht nur die Uhr dorthin. */
async function dienst(s, pruefe) {
  const waehle = async (text) => {
    if (!(await eintrag(s, text).count())) await s.click('.bt-dienst');
    await eintrag(s, text).click();
  };
  /** Wartet, bis man am Platz des Dienstes steht, der gerade zu sehen ist */
  const beimDienst = async (titel) => {
    const e = await s
      .waitForFunction((t) => t.test(P.e.events[P.a.mikdash.szene]?.title ?? ''), titel, { timeout: 15000 })
      .then(() => s.evaluate(() => (({ title, site }) => ({ title, site }))(P.e.events[P.a.mikdash.szene])));
    const [x, y] = plaetze(e)[0].platz;
    return s
      .waitForFunction(
        ([x, y]) => Math.hypot(P.a.mikdash.camera.ich.auge[0] - x, P.a.mikdash.camera.ich.auge[2] - y) < 1.5,
        [x, y],
        { timeout: 15000 },
      )
      .then(
        () => true,
        () => false,
      );
  };
  const uhr = (h) => s.evaluate((h) => ((P.e.sim.h = h), P.e.refresh(true)), h);
  await s.evaluate(() => P.e.setDay('2026-06-10', 10));
  await stelle(s, 'Osttor');
  await waehle('Dienst folgen');
  // Ein Tippen im Menü genügt; man muss nicht erst selbst gegangen sein.
  await s.waitForFunction(() => KLANG.some((k) => k.state === 'running'), null, { timeout: 5000 }).catch(() => {});
  pruefe('der Ton läuft schon nach einem Tippen auf einen Knopf', await s.evaluate(() => KLANG.some((k) => k.state === 'running'))); // prettier-ignore
  pruefe('»Dienst folgen« bringt einen gleich zum Dienst', await beimDienst(/Yachid/));
  pruefe('und sagt es', /Dienst folgen: Korbanot Jachid/.test(await s.locator('#toast').textContent()));
  await uhr(13);
  pruefe('beim nächsten Dienst geht man mit', await beimDienst(/Lishkot/));
  await uhr(20.7);
  pruefe('auch in die Nacht', await beimDienst(/Nachtwachen/));
  await waehle('Dienst folgen');
  const vorher = await auge(s);
  await uhr(13);
  await s.waitForFunction(() => /Lishkot/.test(P.e.events[P.a.mikdash.szene]?.title));
  await warte(s, 700);
  const nachher = await auge(s);
  pruefe('ausgeschaltet bleibt man stehen', Math.hypot(vorher.x - nachher.x, vorher.y - nachher.y) < 0.5, nachher);
  await s.evaluate(() => P.e.setDay('2026-06-10', 10));
  await waehle('Tore & Nachtwachen').catch(async () => {
    await waehle('Alle Dienste des Tages');
    await eintrag(s, 'Tore & Nachtwachen').click();
  });
  pruefe('ein gewählter Dienst bringt einen hin', await beimDienst(/Nachtwachen/));
  await waehle('Dienst für Dienst');
  pruefe('»Dienst für Dienst« nimmt einen mit', await beimDienst(/./));
}
/** Ein gewählter Dienst ist sofort zu sehen, und man geht mit ihm von Ort zu Ort, bis man selbst losgeht. */
async function zuschauen(s, pruefe) {
  await s.evaluate(async () => {
    const [z, h] = await Promise.all(
      ['oberflaechen/erleben/zuschauer.js', 'oberflaechen/betrachten/szene.js'].map((n) => import(`/src/${n}`)),
    );
    Object.assign(P, { hatPlatz: z.hatPlatz, plaetze: z.plaetze, zeigeDienst: h.zeigeDienst });
  });
  const ohne = await s.evaluate(() => {
    const e = P.e,
      fehlt = new Set();
    for (const tag of e.Y.days) {
      e.setDay(tag.iso, 5);
      for (const x of e.events) if (!P.hatPlatz(x)) fehlt.add(x.title);
    }
    return [...fehlt];
  });
  pruefe('jeder Dienst des Jahres hat seinen Platz', ohne.length === 0, ohne);
  await s.evaluate(() => P.e.setDay('2026-06-10', 20));
  await stelle(s, 'Osttor');
  const waehle = async (text) => {
    if (!(await eintrag(s, text).count())) await s.click('.bt-dienst');
    await eintrag(s, text).click();
  };
  /** Stellt die Uhr auf eine Sekunde des Dienstes und wartet auf den Platz, der dann gilt */
  const bei = (sek, nr) =>
    s
      .waitForFunction(() => P.e.events[P.a.mikdash.szene]) // gleich nach der Wahl steht der Dienst noch nicht fest
      .then(() =>
        s.evaluate((sek) => {
          const e = P.e.events[P.a.mikdash.szene];
          P.e.sim.running = false;
          P.e.sim.h = e.h + sek / 3600;
        }, sek),
      )
      .then(() =>
        s.waitForFunction(
          (nr) => {
            const [x, y] = P.plaetze(P.e.events[P.a.mikdash.szene])[nr].platz,
              { auge } = P.a.mikdash.camera.ich;
            return Math.hypot(auge[0] - x, auge[2] - y) < 0.5;
          },
          nr,
          { timeout: 15000 },
        ),
      )
      .then(
        () => true,
        () => false,
      );
  await waehle('Schechita und Blutdienst ansehen');
  await s.waitForFunction(() => /^Shechitat HaTamid/.test(P.e.events[P.a.mikdash.szene]?.title));
  const seit = await s.evaluate(() => (P.e.sim.h - P.e.events[P.a.mikdash.szene].h) * 3600);
  pruefe('mitten am Abend beginnt die Schechita von vorn', seit >= 0 && seit < 30, seit);
  pruefe('man steht gleich am Ring', await bei(6, 0));
  const karte = () => s.locator('.bt-karte').innerText();
  await s
    .waitForFunction(() => /Shechitat HaTamid/.test(document.querySelector('.bt-karte')?.innerText))
    .catch(() => {});
  pruefe('die Karte erklärt den Dienst', /Shechitat HaTamid/.test(await karte()), await karte());
  pruefe('mit dem Blut geht man zur Nordostecke', await bei(50, 1));
  pruefe('dann zur Südwestecke', await bei(80, 2));
  pruefe('und zurück zu den Tischen', await bei(120, 3));
  // Wer selbst losgeht, bleibt, wo er ist.
  await bei(6, 0);
  await s.evaluate(() => P.zeigeDienst(P.a.mikdash.szene));
  await bei(6, 0);
  await stelle(s, 'Ezrat Naschim');
  const vorher = await auge(s);
  await s.evaluate(() => (P.e.sim.h = P.e.events[P.a.mikdash.szene].h + 50 / 3600));
  await warte(s, 900);
  const nachher = await auge(s);
  pruefe('wer weggegangen ist, wird nicht zurückgeholt', Math.hypot(vorher.x - nachher.x, vorher.y - nachher.y) < 0.5);
  await s.evaluate(() => P.zeigeDienst(P.e.events.findIndex((e) => /^Dishun/.test(e.title))));
  pruefe('beim Dischun steht man im Heichal', (await bei(80, 2)) && (await auge(s)).x < 100, await auge(s));
  // Wer im Menü »Menora« wählt, steht sofort vor ihr, und jemand richtet die Lampen.
  for (const [name, titel] of [
    ['Menora · fünf Lichter', '^Dishun'],
    ['Menora · zwei Lichter', '^Hatavat 2'],
  ]) {
    await s.evaluate(() => P.e.setDay('2026-06-10', 14));
    await stelle(s, 'Ezrat Naschim');
    await s.click('.bt-dienst');
    if (!(await eintrag(s, name).count())) await eintrag(s, 'Alle Dienste des Tages').click();
    await eintrag(s, name).click();
    const da = await s
      .waitForFunction(
        (t) =>
          new RegExp(t).test(P.e.events[P.a.mikdash.szene]?.title) &&
          Math.hypot(P.a.mikdash.camera.ich.auge[0] - 69, P.a.mikdash.camera.ich.auge[2] - 68.5) < 1,
        titel,
        { timeout: 15000 },
      )
      .then(
        () => true,
        () => false,
      );
    pruefe(`»${name}« führt sofort vor die Menora`, da, await auge(s));
    await s.evaluate(() => {
      P.e.sim.running = false;
      P.e.sim.h = P.e.events[P.a.mikdash.szene].h + 90 / 3600;
    });
    await warte(s, 1200);
    const x = (await auge(s)).x;
    pruefe(`»${name}«: man bleibt dort`, x < 100, x);
  }
}
// ---- Die Nachtwache mitspielen (die Regeln selbst prüft tests/wache.mjs) ----
const aufgabe = (s) =>
  s.evaluate(() => {
    const a = document.querySelector('.er-aufgabe');
    if (!a) return null;
    const k = a.querySelector('.er-tat'),
      r = (e) =>
        (({ left, top, right, bottom, height }) => ({ left, top, right, bottom, height }))(e.getBoundingClientRect());
    return {
      lage: a.dataset.lage,
      text: a.querySelector('.er-kasten').innerText,
      quelle: a.querySelector('.er-quelle').textContent,
      knopf: k.checkVisibility() && !k.disabled ? k.textContent : null,
      kasten: r(a.querySelector('.er-kasten')),
      tat: k.checkVisibility() ? r(k) : null,
      daumen: r(document.querySelector('.er-daumen')),
      leiste: document.querySelector('.bt-fuss').checkVisibility() ? r(document.querySelector('.bt-fuss')) : null,
    };
  });
/** Lässt den Kern rasch laufen, bis eine der Lagen erreicht ist; die Uhr der Wache zählt eigene Schritte. */
const bis = (s, lagen, sekunden = 200) =>
  s.evaluate(
    async ([lagen, n]) => {
      const a = () => document.querySelector('.er-aufgabe')?.dataset.lage;
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < 20; j++) P.a.mikdash.fuss.bild(0.05);
        if (i % 4 === 0) await new Promise((r) => setTimeout(r, 270)); // die Leiste schreibt viermal je Sekunde
        if (lagen.includes(a())) return a();
      }
      return a();
    },
    [lagen, sekunden],
  );
/** Drückt den Knopf der Aufgabe, sobald er bereit ist */
async function druecke(s, zweiter = false, wennNochDa = false) {
  await warte(s, 300);
  const druck = s
    .locator(zweiter ? '.er-zweite' : '.er-tat:not(.er-zweite)')
    .click(wennNochDa ? { timeout: 2000 } : {});
  await (wennNochDa ? druck.catch(() => {}) : druck);
  await warte(s, 350);
}
/** Der Eintrag der vier Lose; »Kohen« allein träfe auch das Tamid am Morgen */
const KOHEN = 'untertauchen, losen';
async function waehleRolle(s, ...texte) {
  await s.click('.bt-ort');
  for (const t of texte) {
    await eintrag(s, t).click();
    await warte(s, 250);
  }
  await s.waitForFunction(() => document.querySelector('.er-aufgabe')?.dataset.lage);
}
async function wache(s, pruefe) {
  await waehleRolle(s, 'Levi auf Wache', 'Tor Nikanor');
  let a = await aufgabe(s);
  pruefe('es ist Nacht', await s.evaluate(() => P.e.sim.h < 1 && P.e.sim.iso === '2026-06-10'));
  pruefe('Aufgabe mit Quelle', /Wache/.test(a.text) && /Middot 1:1/.test(a.quelle), a);
  pruefe('ein Knopf: Hinsetzen', a.knopf === 'Hinsetzen', a.knopf);
  pruefe('die Leiste nennt Rolle und Posten', /Levi · Tor Nikanor/.test(await s.locator('.bt-ort').textContent()));
  pruefe('höchstens neun Bedienelemente', (await elemente(s)) <= 9, await elemente(s));
  // Der Rechenkern zeichnet die Wächter, das alte Bild hält sich zurück: keiner steht doppelt.
  await warte(s, 500);
  const doppelt = await s.evaluate(() => {
    const l = P.m.scene3d.dynamic.agenten ?? [];
    return l.filter((a, i) => l.some((b, j) => j > i && Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) < 0.4)).length;
  });
  pruefe('keiner steht doppelt', doppelt === 0, doppelt);
  const oben = (await auge(s)).h;
  await druecke(s);
  await warte(s, 1500);
  pruefe('im Sitzen liegt das Auge tiefer', oben - (await auge(s)).h > 1, oben - (await auge(s)).h);
  pruefe('sitzend: aufstehen', (await aufgabe(s)).knopf === 'Aufstehen', await aufgabe(s));
  pruefe('er kommt', (await bis(s, ['kommt'])) === 'kommt');
  pruefe('er steht vor dir', (await bis(s, ['vor-dir-sitzend'])) === 'vor-dir-sitzend');
  a = await aufgabe(s);
  pruefe('ein Knopf zum Aufstehen und Grüßen', /Aufstehen und »Schalom« sagen/.test(a.knopf), a.knopf);
  // Mit der Tastatur
  await warte(s, 300);
  await s.keyboard.press('Enter');
  await bis(s, ['gegruesst'], 6);
  a = await aufgabe(s);
  pruefe('der Gruß auf Hebräisch und Deutsch', /שָׁלוֹם עָלֶיךָ/.test(a.text) && /Friede sei mit dir/.test(a.text), a.text);
  pruefe('danach geht er weiter', (await bis(s, ['vorbei'])) === 'vorbei');
  const uhr = await s.evaluate(() => P.e.sim.h);
  await druecke(s);
  await warte(s, 900);
  pruefe('die Nacht vergeht', (await s.evaluate(() => P.e.sim.h)) > uhr + 0.5);
  // Zweiter Gang: nichts tun, stehen bleiben
  pruefe('wer steht und schweigt, wird nicht geschlagen', (await bis(s, ['geht-weiter'])) === 'geht-weiter');
  pruefe('und er erfährt, warum', /aufgestanden/.test((await aufgabe(s)).text), (await aufgabe(s)).text);
  await bis(s, ['vorbei']);
  await druecke(s);
  await warte(s, 900);
  // Dritter Gang: Die Augen werden schwer; wer nichts tut, schläft ein.
  pruefe('müde', (await bis(s, ['muede'])) === 'muede');
  pruefe('ein Knopf hilft', (await aufgabe(s)).knopf === 'Auf und ab gehen');
  pruefe('eingeschlafen', (await bis(s, ['schlaeft'])) === 'schlaeft');
  await warte(s, 2500);
  const dunkel = () => s.evaluate(() => +getComputedStyle(document.querySelector('.er-schleier')).opacity);
  pruefe('es wird dunkel', (await dunkel()) > 0.8, await dunkel());
  pruefe('überspringen ist möglich', (await aufgabe(s)).knopf === 'Überspringen');
  pruefe('geweckt', (await bis(s, ['geweckt'])) === 'geweckt');
  a = await aufgabe(s);
  await warte(s, 1000);
  pruefe('ein Schlag mit dem Stab, mit Quelle', /Stab/.test(a.text) && /Middot 1:2/.test(a.quelle), a);
  pruefe('es ist wieder hell', (await dunkel()) < 0.1, await dunkel());
  await druecke(s);
  pruefe('danach geht die Wache weiter', /weiter/.test((await aufgabe(s)).text), (await aufgabe(s)).text);
  await bis(s, ['vorbei']);
  await druecke(s);
  await warte(s, 900);
  a = await aufgabe(s);
  pruefe('der Morgen graut', a.lage === 'morgen' && a.knopf === 'Wache beenden', a);
  await druecke(s);
  pruefe('danach wieder frei zu Fuß', !(await aufgabe(s)) && !!(await s.evaluate(() => P.a.mikdash.camera.ich)));

  // Isch Har HaBajit
  await waehleRolle(s, 'Isch Har HaBajit');
  pruefe('den Fackeln folgen', (await aufgabe(s)).knopf === 'Den Fackeln folgen');
  const gesehen = new Set(),
    t0 = Date.now();
  for (let i = 0; i < 60 && Date.now() - t0 < 90e3; i++) {
    a = await aufgabe(s);
    gesehen.add(a.lage);
    if (a.lage === 'runde') break;
    if (a.knopf) await druecke(s);
    else await bis(s, ['still', 'schlaeft', 'gehen', 'runde'], 40);
    if (gesehen.has('geweckt') && gesehen.has('gruesst') && i > 12) break;
    await bis(s, ['gruesst', 'geweckt', 'still', 'runde'], 20);
  }
  for (const l of ['gehen', 'gruesst', 'still', 'schlaeft', 'geweckt'])
    pruefe(`Runde: ${l}`, gesehen.has(l), [...gesehen]);

  // Tag stellen beendet die Wache; Verlassen lässt nichts zurück.
  await s.evaluate(() => P.e.setDay('2026-06-10', 11));
  await warte(s, 600);
  pruefe('am Tag endet die Wache', !(await aufgabe(s)) && /Tag/.test(await s.locator('#toast').textContent()));
  await waehleRolle(s, 'Isch Har HaBajit');
  await s.evaluate(() => P.r.wechsle('betrachten'));
  await warte(s, 400);
  pruefe(
    'nichts bleibt zurück',
    !(await s.evaluate(() => document.querySelector('.er-aufgabe, .er-schleier, .er-griff, .er-rolle'))),
  );

  // Schabbat: niemand trägt eine Fackel, es leuchtet, was schon brennt.
  await s.evaluate(() => (P.r.wechsle('erleben'), P.e.setDay('2026-06-13', 10)));
  await warte(s, 400);
  await waehleRolle(s, 'Levi auf Wache', 'Tor Tadi');
  await warte(s, 400);
  const f = await s.evaluate(
    () => Object.values(P.a.mikdash.fuss.kern.zustand.figuren).filter((f) => f.prop === 'fackel').length,
  );
  pruefe('am Schabbat trägt niemand eine Fackel', f === 0, f);
  await bis(s, ['kommt']);
  pruefe('und es wird erklärt', /Schabbat/.test((await aufgabe(s)).text), (await aufgabe(s)).text);
}
/** Drückt immer den einen Knopf und lässt den Kern laufen, bis eine der Lagen erreicht ist; gibt alle Lagen zurück. */
async function pilgere(s, ziele, hoechstens = 40, zweite = []) {
  const lagen = [];
  for (let i = 0; i < hoechstens; i++) {
    await warte(s, 300);
    const a = await aufgabe(s);
    if (lagen.at(-1) !== a.lage) lagen.push(a.lage);
    if (ziele.includes(a.lage)) return lagen;
    // »Weitergehen« verschwindet, sobald man ankommt; dann geht es ohne Druck weiter, und am Ende zählt nur das Ziel.
    if (a.knopf) await druecke(s, zweite.includes(a.lage), true);
    // Rasch weiter, solange nichts zu tun ist; bei »springen« zeigt sich der Knopf, sobald es sich lohnt
    // – aber nicht über das Ziel hinweg: Manche Lagen gehen nach wenigen Sekunden von selbst weiter.
    const danach = await aufgabe(s);
    if (ziele.includes(danach.lage)) continue;
    if (!danach.knopf || /gehen|voraus/.test(danach.lage))
      await s.evaluate(() => {
        for (let j = 0; j < 60; j++) P.a.mikdash.fuss.bild(0.05);
      });
  }
  return lagen;
}
const kernlage = (s) =>
  s.evaluate(() => {
    const { ich } = P.a.mikdash.fuss.kern.zustand.figuren;
    return { x: ich.x, y: ich.y, d: ich.d };
  });
async function pilger(s, pruefe) {
  await waehleRolle(s, 'Pilger', 'Jisrael');
  let a = await aufgabe(s);
  pruefe('ohne Stab, Schuhe und Geldgürtel', a.lage === 'tor' && /Berachot 9:5/.test(a.quelle), a);
  pruefe('ein Knopf: ablegen', /ablegen/.test(a.knopf), a.knopf);
  pruefe('die Leiste nennt die Rolle', /Pilger · Jisrael/.test(await s.locator('.bt-ort').textContent()));
  pruefe('höchstens neun Bedienelemente', (await elemente(s)) <= 9, await elemente(s));
  const h = await s.evaluate(
    async () => (await import('/src/mikdash/tageslauf.js')).tekiaZeit(P.e.sim.iso) - P.e.sim.h,
  );
  pruefe('zwölf Minuten vor der Tekia', h > 0.18 && h < 0.21, h);
  // Mit den Tasten hinein: Der Torhüter hält einen an.
  await s.keyboard.down('KeyW');
  await warte(s, 2500);
  await s.keyboard.up('KeyW');
  a = await aufgabe(s);
  pruefe('mit Stab kommt man nicht hinein', a.lage === 'halt' && (await kernlage(s)).y > 385.9, a);
  const oben = (await auge(s)).h;
  await druecke(s);
  await s.evaluate(() => {
    for (let j = 0; j < 20; j++) P.a.mikdash.fuss.bild(0.05);
  });
  pruefe('man bückt sich', oben - (await auge(s)).h > 0.3, oben - (await auge(s)).h);
  let lagen = await pilgere(s, ['soreg']);
  pruefe('über den Staub zum Soreg', ['staub', 'gehen', 'soreg'].every((l) => lagen.includes(l)), lagen); // prettier-ignore
  lagen = await pilgere(s, ['gesang']);
  let wo = await kernlage(s);
  pruefe('im Hof Jisraels', wo.x > 176 && wo.x < 187.5 && lagen.at(-1) === 'gesang', [wo, lagen]);
  await warte(s, 900);
  const sek = await s.evaluate(async () => {
    const { tekiaZeit } = await import('/src/mikdash/tageslauf.js');
    return (tekiaZeit(P.e.sim.iso) - P.e.sim.h) * 3600;
  });
  pruefe('kurz vor der Tekia', sek > 0 && sek < 26, sek);
  pruefe('und die Tekia kommt', await sobald(s, () => document.querySelector('.er-aufgabe').dataset.lage === 'tekia', null, 60000)); // prettier-ignore
  a = await aufgabe(s);
  pruefe('der Knopf lädt zum Niederwerfen', /niederwerfen/.test(a.knopf) && /Tamid 7:3/.test(a.quelle), a);
  await druecke(s);
  await s.evaluate(() => {
    for (let j = 0; j < 60; j++) P.a.mikdash.fuss.bild(0.05);
  });
  const tief = await auge(s);
  pruefe('das Auge ist am Boden', oben - tief.h > -20 && tief.neige < -0.7, tief);
  lagen = await pilgere(s, ['gebeugt']);
  await druecke(s);
  await s.evaluate(() => {
    for (let j = 0; j < 80; j++) P.a.mikdash.fuss.bild(0.05);
  });
  wo = await auge(s);
  pruefe('rückwärts, das Gesicht zum Heichal', wo.x > 184 && Math.abs(wo.d + Math.PI / 2) < 0.12, wo);
  lagen = await pilgere(s, ['ende']);
  wo = await kernlage(s);
  pruefe('links hinaus durch das westliche Tor', lagen.at(-1) === 'ende' && Math.abs(wo.x - 110) < 6 && wo.y > 385, [wo, lagen]); // prettier-ignore
  await druecke(s);
  pruefe('danach geht man frei umher', !(await aufgabe(s)) && !(await s.locator('.er-rolle').count()));

  // Wer nur bis zum Soreg darf, kommt auch von Hand nicht weiter und liest, warum.
  await waehleRolle(s, 'Pilger', 'Besucher aus den Völkern');
  await pilgere(s, ['soreg']);
  await s.keyboard.down('KeyW');
  await s.evaluate(() => {
    for (let j = 0; j < 160; j++) P.a.mikdash.fuss.bild(0.05);
  });
  await warte(s, 500);
  await s.keyboard.up('KeyW');
  a = await aufgabe(s);
  wo = await kernlage(s);
  pruefe('am Soreg angehalten', a.lage === 'halt' && /Kelim 1:8/.test(a.quelle) && wo.x > 351.9, [a.text, wo]);

  // Beenden über das Ortsmenü; Verlassen lässt nichts zurück.
  await s.click('.bt-ort');
  await eintrag(s, 'Weg beenden').click();
  await warte(s, 300);
  pruefe('über das Menü beendet', !(await aufgabe(s)));
  await waehleRolle(s, 'Pilger', 'Trauernder');
  await s.evaluate(() => P.r.wechsle('betrachten'));
  await warte(s, 400);
  pruefe(
    'nichts bleibt zurück',
    !(await s.evaluate(() => document.querySelector('.er-aufgabe, .er-schleier, .er-griff, .er-rolle'))),
  );
}
async function pilgerTelefon(s, pruefe) {
  // Jom Kippur: Der Weg beginnt früh, aber bei offenen Toren, und führt zum Bekenntnis statt zum Gesang.
  await s.evaluate(() => P.e.setDay('2026-09-21', 10));
  await warte(s, 300);
  await waehleRolle(s, 'Pilger', 'Jisrael');
  await warte(s, 700);
  pruefe('Jom Kippur: Die Tore stehen offen', !!(await aufgabe(s)), await s.evaluate(() => P.a.mikdash.tore));
  await pilgere(s, ['gesang']);
  pruefe('Jom Kippur: Er steht beim Bekenntnis', /bekennt/.test((await aufgabe(s)).text) && /Joma 6:2/.test((await aufgabe(s)).quelle)); // prettier-ignore
  await masseDerAufgabe(s, pruefe, 'an Jom Kippur');
  await s.evaluate(() => P.e.setDay('2026-06-10', 10));
  await warte(s, 300);
  await waehleRolle(s, 'Pilger', 'Trauernder');
  await masseDerAufgabe(s, pruefe, 'am Tor');
  const lagen = await pilgere(s, ['gefragt']);
  pruefe('zwei fragen ihn', lagen.at(-1) === 'gefragt', lagen);
  await masseDerAufgabe(s, pruefe, 'bei der Frage');
  await druecke(s);
  let a = await aufgabe(s);
  pruefe('er antwortet', /אָבֵל/.test(a.text), a.text);
  await s.evaluate(() => {
    for (let j = 0; j < 80; j++) P.a.mikdash.fuss.bild(0.05);
  });
  await warte(s, 400);
  a = await aufgabe(s);
  pruefe('und sie trösten', /יְנַחֶמְךָ/.test(a.text), a.text);
  await masseDerAufgabe(s, pruefe, 'beim Trost');
  await pilgere(s, ['nashim']);
  await masseDerAufgabe(s, pruefe, 'in der Ezrat Naschim');
  const ende = await pilgere(s, ['ende']);
  pruefe('hinaus durch das andere Tor', ende.at(-1) === 'ende' && Math.abs((await kernlage(s)).x - 190) < 6, ende);
}
// ---- Der Kohen: Los und Asche (die Regeln selbst prüft tests/kohen.mjs) ----
const zustandDesKohen = (s) =>
  s.evaluate(async () => {
    const { WACHT } = await import('/src/mikdash/tageslauf.js'),
      z = P.a.mikdash.fuss.kern.zustand,
      w = z.kohen;
    return {
      los: WACHT.kohen,
      phase: w?.phase,
      ring: w?.ring.length,
      gewinner: w?.gewinner,
      glut: w?.glut,
      haufen: w?.haufen,
      schaufel: z.figuren.ich.prop === 'machta',
      h: P.e.sim.h,
      zweiter: document.querySelector('.er-zweite')?.checkVisibility()
        ? document.querySelector('.er-zweite').textContent
        : null,
      // Wer zugleich mit dem Kern vom Tageslauf gezeichnet würde, stünde doppelt da.
      lauf: P.a.scene3d?.dynamic.agenten?.length,
    };
  });
const zeitVon = (s, muster) =>
  s.evaluate((m) => P.e.events.find((e) => new RegExp(m).test(e.title))?.h ?? null, muster);
async function kohen(s, pruefe) {
  await waehleRolle(s, KOHEN, 'Erstes Los');
  await warte(s, 700);
  let a = await aufgabe(s),
    z = await zustandDesKohen(s);
  pruefe('er liegt im Beit HaMoked', a.lage === 'liegt' && /Tamid 1:1/.test(a.quelle), a);
  pruefe('die Leiste nennt die Rolle', /Kohen · Erstes Los/.test(await s.locator('.bt-ort').textContent()));
  pruefe('die Uhr steht beim ersten Los', Math.abs(z.h - (await zeitVon(s, 'Payis 1'))) < 0.05, z.h);
  pruefe('ein Knopf genügt', a.knopf === 'Aufstehen' && !z.zweiter, [a.knopf, z.zweiter]);
  await pilgere(s, ['tewila']);
  a = await aufgabe(s);
  pruefe('vor dem Dienst taucht er unter', a.lage === 'tewila' && /Joma 3:3/.test(a.quelle), a);
  // Wer ungeduldig weitertippt, während das Bild dunkel wird, darf es nicht immer wieder von vorn beginnen lassen.
  const getaucht = await s.evaluate(async () => {
    const t0 = performance.now();
    while (performance.now() - t0 < 6000) {
      if (P.a.mikdash.fuss.kern.zustand.kohen.getaucht) return Math.round(performance.now() - t0);
      document.querySelector('.er-tat:not(.er-zweite)').click();
      await new Promise((r) => setTimeout(r, 120));
    }
    return null;
  });
  pruefe('ungeduldiges Tippen hält ihn nicht im Dunkeln fest', getaucht !== null, getaucht);
  await pilgere(s, ['schluessel']);
  a = await aufgabe(s);
  z = await zustandDesKohen(s);
  pruefe('er wählt die Gruppe', a.knopf === 'Nach Osten' && z.zweiter === 'Nach Westen', [a.knopf, z.zweiter]);
  await druecke(s, true);
  pruefe('der zweite Knopf gilt', (await s.evaluate(() => P.a.mikdash.fuss.kern.zustand.kohen.gruppe)) === 'west');
  await pilgere(s, ['zahl'], 60);
  a = await aufgabe(s);
  z = await zustandDesKohen(s);
  pruefe('im Kreis wird eine Zahl vereinbart', a.lage === 'zahl' && z.ring === 22 && z.zweiter === 'Hundert', [
    a.lage,
    z,
  ]);
  await druecke(s);
  await pilgere(s, ['gewonnen', 'verloren']);
  a = await aufgabe(s);
  pruefe('das Ergebnis lässt sich nachrechnen', /22 Kohanim, \d+ Finger, vereinbart war 80/.test(a.text), a.text);
  // Wer die Uhr verstellt, beendet den Dienst.
  await s.evaluate(() => P.e.setDay('2026-06-10', 10));
  await s.waitForFunction(() => !document.querySelector('.er-aufgabe'));
  pruefe('nach dem Verstellen der Uhr ist die Rolle zu Ende', (await zustandDesKohen(s)).los === 0);
}
async function kohenAsche(s, pruefe) {
  await waehleRolle(s, KOHEN, 'Erstes Los');
  // Bis zum Ergebnis rechnet der Kern allein; ab da wird gedrückt wie beim Spielen.
  await s.evaluate(async () => {
    const { lageDesKohen } = await import('/src/kern/rollen/kohen.js'),
      k = P.a.mikdash.fuss.kern;
    for (let i = 0; i < 12000; i++) {
      const l = lageDesKohen(k.zustand);
      if (/gewonnen|verloren/.test(l.lage)) return;
      if (l.knopf && i % 4 === 0) k.befehl({ art: 'kohen', wer: 'ich', was: l.knopf });
      k.schritt();
    }
  });
  await warte(s, 600);
  let lagen = await pilgere(s, ['gewarnt']);
  let a = await aufgabe(s),
    z = await zustandDesKohen(s);
  pruefe('gewonnen oder mit seinen Augen: man wird gewarnt', a.lage === 'gewarnt' && /הִזָּהֵר/.test(a.text), a);
  pruefe('die Uhr steht beim Heben der Asche', Math.abs(z.h - (await zeitVon(s, 'Terumat HaDeshen$'))) < 0.05, z.h);
  lagen = await pilgere(s, ['gehen'], 30);
  lagen = await pilgere(s, ['vor-schaufel-nehmen'], 30);
  pruefe('erst das Rad, dann Hände und Füße', lagen.includes('vor-rad') && lagen.includes('vor-heiligen'), lagen);
  await pilgere(s, ['vor-raeumen'], 30);
  z = await zustandDesKohen(s);
  pruefe('er steht mit der Schaufel auf dem Altar', z.schaufel && !z.glut && (await kernlage(s)).y < 90, z);
  const hell = await s.evaluate(() => {
    // Die Schaufel ist wirklich im gezeichneten Netz, nicht nur im Zustand.
    const [x, h, y] = P.a.mikdash.camera.ich.auge,
      v = P.m.scene3d.dynamic.vertices;
    let n = 0;
    for (let i = 0; i < P.m.scene3d.dynamic.count * 10; i += 10)
      if (Math.hypot(v[i] - x, v[i + 1] - h, v[i + 2] - y) < 3.2) n++;
    return n;
  });
  pruefe('und sieht sie in seiner Hand', hell > 40, hell);
  lagen = await pilgere(s, ['vor-ablegen'], 40);
  pruefe('mit der Glut hinab', (await zustandDesKohen(s)).glut, lagen);
  await pilgere(s, ['fertig'], 40);
  z = await zustandDesKohen(s);
  pruefe('die Asche liegt neben der Rampe', z.phase === 'fertig' && z.haufen && !z.schaufel, z);
  await druecke(s);
  await warte(s, 1200);
  z = await zustandDesKohen(s);
  pruefe(
    'weiter zum zweiten Los, die Uhr geht mit',
    z.los === 2 && Math.abs(z.h - (await zeitVon(s, 'Payis 2'))) < 0.05,
    z,
  );
  await pilgere(s, ['gewonnen', 'verloren'], 40);
  a = await aufgabe(s);
  pruefe('beim zweiten Los geht es um dreizehn Dienste', /Dein Dienst|Dreizehn/.test(a.text), a.text);
  await druecke(s, true);
  await warte(s, 300);
  pruefe('»Beenden« beendet', !(await aufgabe(s)) && (await zustandDesKohen(s)).los === 0);
}
async function kohenTelefon(s, pruefe) {
  await waehleRolle(s, KOHEN, 'Drittes Los');
  await masseDerAufgabe(s, pruefe, 'beim Ruf der Neuen');
  let z = await zustandDesKohen(s);
  pruefe('zwei Knöpfe nebeneinander, beide im Bild', await s.evaluate(() => {
    const [a, b] = [...document.querySelectorAll('.er-tat')].map((e) => e.getBoundingClientRect());
    return a.height >= 44 && b.height >= 44 && Math.abs(a.top - b.top) < 2 && a.right <= b.left && b.right <= innerWidth;
  }), z); // prettier-ignore
  await druecke(s, true); // schon getan
  await warte(s, 900);
  await pilgere(s, ['verloren'], 30);
  z = await zustandDesKohen(s);
  pruefe('wer schon Ketoret dargebracht hat, sieht zu', z.ring === 9 && z.gewinner !== 'ich', z);
  await masseDerAufgabe(s, pruefe, 'nach dem dritten Los');
  await waehleRolle(s, KOHEN, 'Viertes Los');
  await pilgere(s, ['zahl'], 30);
  await masseDerAufgabe(s, pruefe, 'bei der Zahl');
  await pilgere(s, ['gewonnen', 'verloren'], 30);
  await masseDerAufgabe(s, pruefe, 'beim Ergebnis');
  pruefe('nach dem vierten Los ist Schluss', (await aufgabe(s)).knopf === 'Beenden', (await aufgabe(s)).knopf);
  // Jom Kippur: nur das erste Los
  await s.evaluate(() => P.e.setDay('2026-09-21', 10));
  await warte(s, 500);
  await s.click('.bt-ort');
  await eintrag(s, KOHEN).click();
  await warte(s, 300);
  const zu = await s.evaluate(() =>
    [...document.querySelectorAll('.ob-menue:not([inert]) .ob-eintrag')].filter((e) => /Los/.test(e.textContent)).map((e) => e.getAttribute('aria-disabled') === 'true' || e.disabled)); // prettier-ignore
  pruefe('Jom Kippur: nur das erste Los', zu.length === 4 && zu.join() === 'false,true,true,true', zu);
  await eintrag(s, 'Erstes Los').click();
  await warte(s, 700);
  pruefe('Jom Kippur: um Mitternacht', (await zustandDesKohen(s)).h < 1.2, (await zustandDesKohen(s)).h);
  await masseDerAufgabe(s, pruefe, 'im Liegen');
}
/** Der Fahrplan mit einem Opfer: was die Uhr, der Kern und der Kasten sagen */
const planlage = (s) =>
  s.evaluate(() => {
    const { fahrplan, figuren } = P.a.mikdash.fuss.kern.zustand;
    return {
      nr: fahrplan?.nr,
      art: fahrplan?.art,
      phase: fahrplan?.phase,
      platz: fahrplan?.platz,
      getan: Object.keys(fahrplan?.getan ?? {}),
      y: figuren.ich.y,
      iso: P.e.sim.iso,
      h: P.e.sim.h,
      titel: document.querySelector('.er-fp-titel')?.textContent,
      zahl: document.querySelector('.er-fp-zahl')?.textContent,
    };
  });
/** Mincha und Taubenpaar: die eigenen Wege, die Wahl der Art und jede Szene einmal gezeichnet */
async function gaben(s, pruefe) {
  await s.evaluate(() => P.e.setDay('2026-06-10', 9));
  const zu = async (name, nr) => {
    await s.click('.er-fp-kopf');
    await s.locator('.er-fp-hin', { hasText: name }).first().click();
    pruefe(`${name}: erreicht`, await amPunkt(s, nr), await planlage(s));
  };
  await waehleRolle(s, 'Mit einem Opfer', 'Mincha');
  let z = await planlage(s);
  pruefe('Mincha: 32 von 35 Punkten bei Solet', z.art === 'solet' && z.zahl === '0 von 32', z);
  await zu('Art der Mincha', 1);
  for (const [art, zahl] of [
    ['machawat', 35],
    ['marcheschet', 35],
    ['challot', 34],
    ['rekikin', 34],
    ['solet', 32],
    ['machawat', 35],
  ]) {
    // prettier-ignore
    await druecke(s, true);
    await warte(s, 700);
    z = await planlage(s);
    pruefe(`Wechsel zu ${art}`, z.art === art && z.nr === 1 && z.zahl === `0 von ${zahl}`, z);
  }
  const alle = await s.evaluate(async () => (await import('/src/daten/fahrplan.js')).fahrplanFuer({ opfer: 'mincha', art: 'machawat' }).map((p) => p.titel)); // prettier-ignore
  for (const n of ['Lischa', 'Afija', 'Petita', 'Hagascha', 'Kemiza', 'Haktara'])
    await zu(
      alle.find((t) => t.startsWith(n)),
      alle.findIndex((t) => t.startsWith(n)),
    );
  await waehleRolle(s, 'Mit einem Opfer', 'Ken');
  z = await planlage(s);
  pruefe('Ken: 35 Punkte, Turteltauben', z.art === 'tor' && z.zahl === '0 von 35', z);
  const ken = await s.evaluate(async () => (await import('/src/daten/fahrplan.js')).fahrplanFuer({ opfer: 'ken', art: 'tor' }).map((p) => p.titel)); // prettier-ignore
  for (const n of ['Die Tauben bekommen', 'Melika der Chatat', 'Melika der Ola', 'Kropf und Federn'])
    await zu(n, ken.indexOf(n));
  await s.waitForFunction(() => P.a.mikdash.fuss.kern.zustand.fahrplan.platz === 1);
  pruefe('und der Blick folgt hinab zum Platz der Asche', true);
}
/** Lässt laufen, bis man an Punkt nr steht */
const amPunkt = (s, nr) =>
  s
    .waitForFunction(
      (nr) => {
        for (let i = 0; i < 4; i++) P.a.mikdash.fuss.bild(0.05);
        const f = P.a.mikdash.fuss.kern.zustand.fahrplan;
        return f && f.nr === nr && f.phase === 'da';
      },
      nr,
      { timeout: 20000 },
    )
    .then(
      () => true,
      () => false,
    );
async function fahrplan(s, pruefe) {
  await s.evaluate(() => P.e.setDay('2026-06-13', 9)); // Schabbat: Da bringt niemand sein eigenes Opfer dar.
  await waehleRolle(s, 'Mit einem Opfer', 'Ola');
  let z = await planlage(s);
  pruefe('beginnt beim ersten Punkt', z.nr === 0 && z.phase === 'da' && z.zahl === '0 von 55', z);
  pruefe('die Leiste nennt das Opfer', /Fahrplan · Ola/.test(await s.locator('.bt-ort').textContent()));
  pruefe('höchstens zehn Bedienelemente', (await elemente(s)) <= 10, await elemente(s));
  const tag = await s.evaluate(async () => (await import('/src/simulation/kalender.js')).addDays(P.e.sim.iso, 1));
  const fest = await s.evaluate(async (t) => (await import('/src/simulation/kalender.js')).tagesplan(t).fest, tag);
  pruefe('das Opfer kommt an einen Werktag nach dem Schabbat', tag > '2026-06-13' && !fest.shabbat && !fest.yomTov, tag); // prettier-ignore
  await druecke(s);
  pruefe('ein Häkchen führt zum nächsten Punkt', await amPunkt(s, 1), await planlage(s));
  z = await planlage(s);
  pruefe('und ist gezählt', z.zahl === '1 von 55' && z.getan.join() === 'anlass', z);

  // Die Liste
  await s.click('.er-fp-kopf');
  const liste = await s.evaluate(() => {
    const d = document.querySelector('.er-fp');
    return {
      offen: d.open,
      punkte: d.querySelectorAll('li').length,
      entfallen: [...d.querySelectorAll('.er-fp-entfaellt')].map((l) => l.innerText.replace(/\s+/g, ' ')),
      an: d.querySelectorAll('li input:checked').length,
      hier: d.querySelector('[aria-current]')?.innerText,
      spalten: d.querySelectorAll('thead th').length,
    };
  });
  pruefe('die Liste zeigt alle 63 Punkte', liste.offen && liste.punkte === 63 && liste.an === 1, liste);
  pruefe('was entfällt, nennt den Grund', liste.entfallen.length === 8 && liste.entfallen.every((l) => /Entfällt: .{10}/.test(l)), liste.entfallen); // prettier-ignore
  pruefe('der Vergleich der acht Opfer', liste.spalten === 9, liste.spalten);
  const ruhig = await s.evaluate(async () => {
    const haken = [...document.querySelectorAll('.er-fp li')].find((l) => /Makellosigkeit/.test(l.textContent)).querySelector('input'); // prettier-ignore
    haken.click();
    const gesehen = [];
    for (let i = 0; i < 20; i++) gesehen.push(await new Promise((f) => requestAnimationFrame(() => setTimeout(() => f(haken.checked))))); // prettier-ignore
    return gesehen;
  });
  pruefe('ein angetipptes Häkchen springt nicht zurück', ruhig.every(Boolean), ruhig);
  await warte(s, 200); // der Kern nimmt den Befehl erst im nächsten Schritt an
  z = await planlage(s);
  pruefe('ankreuzen, ohne dass es weitergeht', z.getan.includes('mumim') && z.nr === 1, z);
  await s.locator('.er-fp-hin', { hasText: 'Zerikat HaDam' }).click();
  pruefe('ein Name in der Liste führt hin', await amPunkt(s, 35), await planlage(s));
  z = await planlage(s);
  pruefe('am Tag und zur Stunde der eigenen Opfer', z.iso === tag && z.h > 8 && z.h < 15 && z.y < 390, z);
  pruefe('die eigene Schechita ist die einzige am Ring', await s.evaluate(async () => (await import('/src/mikdash/tageslauf.js')).WACHT.opfert)); // prettier-ignore
  await s.waitForFunction(() => P.a.mikdash.fuss.kern.zustand.fahrplan.platz === 1);
  pruefe('von der Ecke im Nordosten zur Ecke im Südwesten', true);
  await druecke(s);
  pruefe('danach kommt die Hafschat', await amPunkt(s, 36), await planlage(s));

  // Ein anderes Tier: Man bleibt am Gehege, beim selben Punkt, und der Fahrplan geht weiter.
  await s.click('.er-fp-kopf');
  await s.locator('.er-fp-hin', { hasText: 'Tier auswählen' }).click();
  await amPunkt(s, 4);
  const arten = [];
  for (let i = 0; i < 3; i++) {
    const vor = await planlage(s),
      wort = await s.locator('.er-zweite').textContent();
    await druecke(s, true);
    await warte(s, 1000);
    const nach = await planlage(s);
    arten.push(nach.art);
    pruefe(`»${wort}«: man bleibt am Gehege`, { Schaf: 'sheep', Ziege: 'goat', Rind: 'cattle' }[wort.split(' ')[1]] === nach.art && nach.nr === 4 && nach.y > 430 && nach.getan.join() === vor.getan.join(), [vor, nach]); // prettier-ignore
  }
  pruefe('alle drei Tiere waren an der Reihe', new Set(arten).size === 3, arten);
  await druecke(s);
  pruefe('und mit dem gewählten geht es weiter', await amPunkt(s, 5), await planlage(s));
  await s.click('.er-fp-kopf');
  await s.locator('.er-fp-hin', { hasText: 'Hafschat' }).click();
  await amPunkt(s, 36);

  // Neu laden: Man macht dort weiter, wo man war.
  const vorher = await planlage(s);
  await s.reload();
  await s.waitForFunction(() => document.body.dataset.oberflaeche === 'erleben' && globalThis.ritualReady);
  await s.evaluate(async () => {
    window.P = { e: await import('/src/simulation/engine.js'), a: await import('/src/mikdash/ansicht.js') };
  });
  await s.waitForFunction(() => P.a.mikdash.camera.ich);
  await waehleRolle(s, 'Mit einem Opfer', 'Weitermachen');
  z = await planlage(s);
  pruefe('die Häkchen überstehen das Neuladen', z.nr === 36 && z.getan.join() === vorher.getan.join(), [vorher, z]);

  // Von selbst weitergehen
  await s.click('.er-fp-kopf');
  await s.locator('.er-fp-selbst input').check();
  await s.locator('.er-fp-hin', { hasText: 'Makellosigkeit' }).click();
  pruefe('zurück in den Hof in Jerusalem', (await amPunkt(s, 7)) && (await planlage(s)).y > 430, await planlage(s));
  await s.waitForFunction(() => P.a.mikdash.fuss.kern.zustand.fahrplan.nr > 7, null, { timeout: 30000 });
  pruefe('von selbst weiter, wenn die Lesezeit um ist', true);

  // Wer die Uhr stellt, verlässt den Fahrplan, aber nicht seine Häkchen.
  await s.evaluate(() => P.e.setDay('2026-06-10', 10));
  await s.waitForFunction(() => !document.querySelector('.er-aufgabe'));
  await warte(s, 400);
  z = await planlage(s);
  pruefe('die Uhr verstellt: frei auf dem Berg', z.nr === undefined && z.y < 400, z);
  pruefe('die Häkchen bleiben', await s.evaluate(() => JSON.parse(localStorage.minhal_3d_fahrplan).getan.includes('zerika'))); // prettier-ignore
}
/** Die Opfer der Pilger: Fest und Tag wählen, nachholen, und jeder Punkt am rechten Tag (Paket 5.6 f) */
async function opferDerPilger(s, pruefe) {
  // 2025 ist der achte Tag ein Dienstag, 2026 ein Schabbat
  await s.evaluate(() => P.e.setDay('2025-10-01', 9));
  await s.click('.bt-ort');
  const tippe = async (...namen) => {
    for (const n of namen) {
      await eintrag(s, n).click();
      await warte(s, 250);
    }
  };
  const gesperrt = (name) => eintrag(s, name).evaluate((e) => e.disabled || e.getAttribute('aria-disabled') === 'true');
  await tippe('Mit einem Opfer', 'Opfer der Pilger', '. Tischri');
  const acht = await s.locator('.ob-menue:not([inert]) .ob-eintrag', { hasText: 'Tischri' }).allInnerTexts();
  pruefe('acht Tage, bis Schemini Azeret', acht.length === 8 && /22\. Tischri[^]*Schemini Azeret/.test(acht[7]), acht);
  await s.keyboard.press('Escape');
  await s.evaluate(() => P.e.setDay('2026-09-23', 9));
  await s.click('.bt-ort');
  await tippe('Mit einem Opfer', 'Opfer der Pilger');
  // 2026 ist der 15. Tischri ein Schabbat
  pruefe('von selbst Sukkot, der erste offene Tag', /16\. Tischri, Sonntag/.test(await eintrag(s, '. Tischri').innerText())); // prettier-ignore
  await tippe('. Tischri');
  const tage = await s.locator('.ob-menue:not([inert]) .ob-eintrag', { hasText: 'Tischri' }).allInnerTexts();
  pruefe(
    'Schabbat gesperrt, mit Grund',
    (await gesperrt('15. Tischri')) && /Rambam, Chagiga 1:8/.test(tage[0]),
    tage[0],
  );
  await tippe('18. Tischri', 'Eine Frau');
  pruefe('Re’ija und Chagiga bringt der Mann', (await gesperrt('Olat Re’ija')) && (await gesperrt('Schalme Chagiga')) && !(await gesperrt('Schalme Simcha'))); // prettier-ignore
  await tippe('Ein Mann', 'Olat Re’ija');
  await s.waitForFunction(() => document.querySelector('.er-aufgabe')?.dataset.lage);
  let z = await planlage(s);
  pruefe('beginnt am Rüsttag im Hof', z.nr === 0 && z.zahl === '0 von 60' && z.iso === '2026-09-28' && z.y > 430, z);
  await s.click('.er-fp-kopf');
  const kopf = await s.evaluate(() => [...document.querySelectorAll('.er-fp thead th')].map((t) => t.textContent));
  pruefe('der Vergleich zeigt die vier Opfer der Pilger', kopf.length === 5 && /Simcha/.test(kopf.join()), kopf);
  const ids = await s.evaluate(async () => (await import('/src/daten/fahrplan.js')).fahrplanFuer({ opfer: 'reija' }).map((p) => [p.id, p.titel])); // prettier-ignore
  const zu = async (id) => {
    const nr = ids.findIndex((p) => p[0] === id);
    if (!(await s.evaluate(() => document.querySelector('.er-fp').open))) await s.click('.er-fp-kopf');
    await s.locator('.er-fp-hin', { hasText: ids[nr][1] }).first().click();
    pruefe(`${id}: angekommen`, await amPunkt(s, nr), await planlage(s));
    return planlage(s);
  };
  z = await zu('aufstieg');
  pruefe('hinauf am Morgen des Tages, den man gewählt hat', z.iso === '2026-09-29' && z.h > 5 && z.h < 11, z);
  z = await zu('zerika');
  pruefe('das Blut zwischen den beiden Tamid', z.iso === '2026-09-29' && z.h > 8 && z.h < 15.3, z);
  await zu('r-tisch');
  await druecke(s);

  // Neu laden: Der Tag bleibt.
  const vorher = await planlage(s);
  await s.reload();
  await s.waitForFunction(() => document.body.dataset.oberflaeche === 'erleben' && globalThis.ritualReady);
  await s.evaluate(async () => {
    window.P = { e: await import('/src/simulation/engine.js'), a: await import('/src/mikdash/ansicht.js') };
  });
  await s.waitForFunction(() => P.a.mikdash.camera.ich);
  await waehleRolle(s, 'Mit einem Opfer', 'Opfer der Pilger', 'Weitermachen');
  z = await planlage(s);
  pruefe('Tag und Häkchen überstehen das Neuladen', z.iso === '2026-09-29' && z.nr === vorher.nr && z.getan.join() === vorher.getan.join(), [vorher, z]); // prettier-ignore

  // Die Chagiga des 14. Nissan: fertig vor dem Tamid des Nachmittags, gegessen am Sederabend
  await waehleRolle(s, 'Mit einem Opfer', 'Opfer der Pilger', 'Chagiga des 14. Nissan');
  const vierzehn = await s.evaluate(async () => {
    const { fuss } = P.a.mikdash,
      { kern } = fuss,
      { fahrplanFuer } = await import('/src/daten/fahrplan.js'),
      punkte = fahrplanFuer({ opfer: 'chagiga14' }),
      aus = {};
    for (const id of ['zerika', 'achila']) {
      kern.befehl({ art: 'fahrplan', wer: 'ich', was: 'zu', wert: punkte.findIndex((p) => p.id === id) });
      fuss.bild(0.05);
      kern.befehl({ art: 'fahrplan', wer: 'ich', was: 'voraus' });
      for (let i = 0; i < 100; i++) fuss.bild(0.05);
      await new Promise((r) => setTimeout(r, 600));
      aus[id] = [P.e.sim.iso, P.e.sim.h, P.e.events.find((e) => /^Tamid · Nachmittag/.test(e.title))?.h];
    }
    return aus;
  });
  const { zerika, achila } = vierzehn;
  pruefe('vor dem Tamid des Nachmittags', zerika[0] === '2027-04-21' && zerika[1] < zerika[2], vierzehn);
  pruefe('und am Abend desselben Tages gegessen', achila[0] === '2027-04-21' && achila[1] > 18, vierzehn);
}
/** Das Tamid am Morgen: was der Kasten und der Kern sagen */
const morgen = (s) =>
  s.evaluate(() => {
    const k = document.querySelector('.er-aufgabe'),
      { ich } = P.a.mikdash.fuss.kern.zustand.figuren;
    return {
      lage: k?.dataset.lage,
      titel: k?.querySelector('.er-fp-titel')?.textContent,
      zahl: k?.querySelector('.er-fp-zahl')?.textContent,
      quelle: k?.querySelector('.er-quelle')?.textContent,
      knoepfe: [...document.querySelectorAll('.er-tat')].filter((b) => b.offsetWidth).map((b) => b.textContent),
      ort: [ich.x, ich.y, ich.z].map(Math.round),
      h: P.e.sim.h,
    };
  });
const bisMorgen = (s, ...lagen) =>
  s
    .waitForFunction((l) => l.includes(document.querySelector('.er-aufgabe')?.dataset.lage), lagen, { timeout: 40000 })
    .then(() => true, () => false); // prettier-ignore
const zumSchritt = async (s, titel) => {
  await s.click('.er-fp-kopf');
  await s.locator('.er-fp-hin', { hasText: titel }).first().click();
  await s.waitForFunction((t) => document.querySelector('.er-fp-titel')?.textContent.includes(t), titel);
};
async function tamid(s, pruefe) {
  await waehleRolle(s, 'Tamid am Morgen', 'Von vorn');
  let z = await morgen(s);
  pruefe('beginnt am Kijor, vor der Morgenröte', /Hände und Füße/.test(z.titel) && z.h > 3 && z.h < 5 && z.zahl === '0 von 40', z); // prettier-ignore
  pruefe('die Leiste nennt die Rolle', /Kohen · Tamid am Morgen/.test(await s.locator('.bt-ort').textContent()));
  pruefe('man geht von selbst mit, dann wartet die Uhr', await bisMorgen(s, 'wartet'), await morgen(s));
  z = await morgen(s);
  const [ax, ay] = z.ort;
  pruefe('am Kijor zwischen Ulam und Altar', ax > 120 && ax < 130 && ay > 95 && ay < 107, z.ort);
  pruefe('ein Knopf, eine Quelle', z.knoepfe.join() === 'Hände und Füße heiligen' && /^Tamid 2:1/.test(z.quelle), z);
  pruefe('höchstens zehn Bedienelemente', (await elemente(s)) <= 10, await elemente(s));
  await warte(s, 700);
  pruefe('die Uhr steht wirklich', (await morgen(s)).h === z.h);
  // Solange die Uhr wartet, darf man umhergehen.
  await s.keyboard.down('KeyS');
  await bisMorgen(s, 'frei');
  await warte(s, 900);
  await s.keyboard.up('KeyS');
  let f = await morgen(s);
  pruefe(
    'weggehen, während alle warten',
    f.lage === 'frei' && f.knoepfe.join() === 'An deinen Platz' && f.h === z.h,
    f,
  );
  await druecke(s);
  pruefe('und an seinen Platz zurück', await bisMorgen(s, 'wartet'), await morgen(s));
  await druecke(s);
  pruefe('jetzt handelt man, und die Uhr geht', (await bisMorgen(s, 'tut', 'danach')) && (await s.waitForFunction((h) => P.e.sim.h > h, z.h).then(() => true)), await morgen(s)); // prettier-ignore
  await druecke(s); // Weiter
  await s.waitForFunction(() => /Tapuach/.test(document.querySelector('.er-fp-titel').textContent));
  await s.waitForFunction(() => P.a.mikdash.fuss.kern.zustand.figuren.ich.z > 23).catch(() => {});
  z = await morgen(s);
  pruefe('der nächste Schritt, auf dem Altar', z.zahl === '1 von 40' && z.ort[2] >= 23, z);

  // Eine Frage, falsch und richtig
  await zumSchritt(s, 'Hakter');
  pruefe('vor dem goldenen Altar', await bisMorgen(s, 'frage'), await morgen(s));
  z = await morgen(s);
  pruefe('im Heichal, zwei Antworten', z.knoepfe.length === 2 && z.ort[0] < 90 && z.ort[2] === 22, z);
  const richtig = await s.evaluate(async () => (await import('/src/daten/tamid.js')).SCHRITTE.find((x) => x.id === 'ketoret').frage.richtig); // prettier-ignore
  await druecke(s, richtig === 0);
  f = await morgen(s);
  pruefe('die falsche Antwort wird erklärt, mit Quelle', f.lage === 'falsch' && f.quelle.length > 5 && f.h === z.h, f);
  await druecke(s);
  await bisMorgen(s, 'frage');
  await druecke(s, richtig === 1);
  pruefe('mit der richtigen wird das Ketoret gestreut', await bisMorgen(s, 'tut', 'danach'), await morgen(s));

  // Neu laden
  const vorher = await s.evaluate(() => JSON.parse(localStorage.minhal_3d_tamid));
  pruefe('gemerkt ist, wo man war', vorher.getan.join() === 'kijor' && vorher.nr > 25, vorher);
  // Wer die Uhr stellt, verlässt den Dienst.
  await s.evaluate(() => P.e.setDay('2026-06-10', 15));
  await s.waitForFunction(() => !document.querySelector('.er-aufgabe'));
  await warte(s, 400);
  pruefe('die Uhr verstellt: wieder frei', !(await s.$('.er-fp')) && !(await s.$('.er-hand')) && !(await s.evaluate(async () => (await import('/src/mikdash/szene.js')).AUGE.id))); // prettier-ignore
  await waehleRolle(s, 'Tamid am Morgen', 'Weitermachen');
  z = await morgen(s);
  pruefe('und macht dort weiter', /Hakter/.test(z.titel) && z.zahl === '1 von 40', z);
  // Jom Kippur
  await s.evaluate(() => P.e.setDay('2026-09-21', 10));
  await warte(s, 500);
  await s.click('.bt-ort');
  await eintrag(s, 'Tamid am Morgen').click();
  await warte(s, 300);
  pruefe('an Jom Kippur gesperrt, mit Quelle', /Joma 1:2/.test(await s.locator('.ob-menue:not([inert])').innerText()));
}
/** Jeder Schritt hat auf dem Telefon Platz und nennt seine Quelle. */
/**
 * Im Browser, vor dem Druck auf den Knopf: merkt sich in warDunkel, ob der Schleier ganz zuging. Der Augenblick ist kürzer
 * als eine Sekunde; wer erst nach dem Klick nachsieht, verpasst ihn auf einem langsamen Rechner. Zu ist er, wenn ein Bild
 * ihn dunkel zeigt oder wenn das Zuziehen bis zum Ende seiner Dauer lief, bevor er wieder aufgeht.
 */
function beobachteSchleier() {
  const el = document.querySelector('.er-schleier');
  let seit = 0,
    dauer = 0;
  globalThis.warDunkel = false;
  const waechter = new MutationObserver(() => {
    if (el.style.opacity === '1' && !seit) [seit, dauer] = [performance.now(), parseFloat(el.style.transitionDuration) * 1000]; // prettier-ignore
    if (el.style.opacity !== '1' && seit) {
      if (performance.now() - seit >= dauer - 20) globalThis.warDunkel = true;
      waechter.disconnect();
    }
  });
  waechter.observe(el, { attributes: true, attributeFilter: ['style'] });
  const ende = performance.now() + 8000;
  const sieh = () => {
    if (+getComputedStyle(el).opacity > 0.97) globalThis.warDunkel = true;
    if (!globalThis.warDunkel && performance.now() < ende) requestAnimationFrame(sieh);
  };
  sieh();
}
/** Geht mehrere Mikwen nacheinander durch: jeder Schritt lesbar, das Untertauchen dunkel, danach alles wie vorher */
async function mikwen(s, pruefe, welche) {
  const M = await s.evaluate(async () => (await import('/src/daten/mikwen.js')).MIKWEN),
    von = await auge(s),
    zeit = () => s.evaluate(() => [P.e.sim.iso, P.e.sim.h.toFixed(2), P.e.sim.running].join(' ')),
    vorher = await zeit(),
    tat = async (n = 0) => {
      await warte(s, 300); // Gleich nach einem Wechsel zählt ein Druck auf den Knopf nicht.
      await s.locator('.er-tat').nth(n).click();
    };
  await s.click('.bt-ort');
  await eintrag(s, 'Mikwen').click();
  await warte(s, 300);
  for (const m of M) pruefe(`im Menü: ${m.name}`, await eintrag(s, m.name).count());
  await eintrag(s, M.find((m) => m.id === welche[0]).name).click();
  for (const id of welche) {
    const m = M.find((e) => e.id === id),
      maengel = [];
    for (const [nr, p] of m.schritte.entries()) {
      // Jeden zweiten Weg abkürzen, wie es »Gleich dort sein« tut; die anderen geht man.
      if (nr % 2) await s.evaluate(() => P.a.mikdash.fuss.kern.befehl({ art: 'mikwe', wer: 'ich', was: 'voraus' }));
      const da = await sobald(s, ([id, nr]) => { // prettier-ignore
          const z = P.a.mikdash.fuss.kern.zustand.mikwe;
          return z?.id === id && z.nr === nr && z.phase === 'da' && !document.querySelector('.er-tat').disabled && /^(da|ende)$/.test(document.querySelector('.er-aufgabe').dataset.lage); // prettier-ignore
        }, [id, nr], 20000); // prettier-ignore
      const sieht = await s.evaluate(() => {
        const k = document.querySelector('.er-kasten').getBoundingClientRect(),
          t = [...document.querySelectorAll('.er-tat')].filter((x) => x.offsetWidth).map((x) => x.getBoundingClientRect()), // prettier-ignore
          F = P.a.mikdash.fuss.kern.zustand.figuren;
        return {
          text: document.querySelector('.er-kasten').innerText,
          passt: k.left >= 0 && k.right <= innerWidth && k.top > innerHeight * 0.3 && t.every((x) => x.bottom <= innerHeight && x.height >= 36), // prettier-ignore
          gadol: !!(F.gadol || F.priester),
          uhr: P.e.sim.running,
        };
      });
      if (!da) maengel.push([p.id, 'nicht da']);
      if (!sieht.text.includes(p.text) || !sieht.text.includes(p.quelle)) maengel.push([p.id, sieht.text]);
      if (!sieht.passt) maengel.push([p.id, 'passt nicht ins Bild']);
      if (p.dunkel && sieht.gadol) maengel.push([p.id, 'jemand ist beim Untertauchen zu sehen']);
      if (/^jk/.test(m.zeit) && sieht.uhr) maengel.push([p.id, 'die Uhr läuft']);
      if (nr === m.schritte.length - 1) break;
      if (p.dunkel) await s.evaluate(beobachteSchleier);
      await tat();
      if (p.dunkel) {
        const dunkel = await sobald(s, () => globalThis.warDunkel);
        if (!dunkel) maengel.push([p.id, 'das Bild wird nicht dunkel']);
      }
    }
    pruefe(`${m.name}: alle Schritte da, belegt und im Bild`, !maengel.length, maengel.slice(0, 3));
    if (id !== welche.at(-1)) await tat();
  }
  await tat(1);
  await sobald(s, () => !document.querySelector('.er-aufgabe'));
  await warte(s, 300);
  pruefe('danach ist die Uhr wie vorher', (await zeit()) === vorher, [await zeit(), vorher]);
  pruefe('und man steht wieder, wo man war', weg(von, await auge(s)) < 1, [von, await auge(s)]);
  if (welche[0] !== 'moked') return;
  // Die Treppe im Beit HaMoked führt hinunter, und danach steht man nicht wieder auf ihr.
  await s.evaluate(() => P.a.mikdash.fuss.stelle([19.8, -23.8, 0]));
  pruefe('die Treppe im Beit HaMoked führt zum Gang', await sobald(s, () => P.a.mikdash.fuss.kern.zustand.mikwe?.id === 'moked')); // prettier-ignore
  await s.click('.bt-ort');
  await eintrag(s, 'Mikwe verlassen').click();
  await warte(s, 1200);
  pruefe('danach steht man im Beit HaMoked', await s.evaluate(() => !document.querySelector('.er-aufgabe') && P.a.mikdash.fuss.ort()[1] < -5 && P.a.mikdash.fuss.ort()[1] > -27)); // prettier-ignore
  // Wer mitten im Besuch die Ansicht wechselt, bekommt seine Uhr und seinen Platz ebenso zurück.
  await stelle(s, 'Ezrat Naschim');
  const platz = await auge(s);
  await s.click('.bt-ort');
  await eintrag(s, 'Mikwen').click();
  await eintrag(s, 'Auf dem Dach der Parwa').click();
  await sobald(s, () => P.a.mikdash.fuss.kern.zustand.mikwe?.id === 'parwa');
  const imBesuch = await zeit();
  await s.evaluate(() => P.r.wechsle('betrachten'));
  await sobald(s, () => !P.a.mikdash.camera.ich);
  pruefe('Ansicht gewechselt: die Uhr geht wieder wie vorher', imBesuch !== vorher && (await zeit()) === vorher, [imBesuch, await zeit(), vorher]); // prettier-ignore
  await s.evaluate(() => P.r.wechsle('erleben'));
  await sobald(s, () => !!P.a.mikdash.camera.ich);
  await warte(s, 300);
  pruefe('und wieder zu Fuß steht man am alten Platz', weg(platz, await auge(s)) < 1, [platz, await auge(s)]);
  // Eine Tafel für das, was keinen Ort hat
  await s.click('.bt-ort');
  await eintrag(s, 'Mikwen').click();
  await eintrag(s, 'Die Parochet untertauchen').click();
  pruefe('die Tafel zur Parochet', await sobald(s, () => /Schekalim 8:4/.test(document.querySelector('.er-tafel.er-da')?.textContent))); // prettier-ignore
}
/** Geht jeden Schritt eines Dienstes an: Kommt man hin, wartet die Uhr, hat der Kasten auf dem Telefon Platz? */
function alleSchritte(s, id) {
  return s.evaluate(async (id) => {
    const { DIENST } = await import('/src/daten/mitdienen.js'),
      leiste = document.querySelector('.bt-fuss').getBoundingClientRect().top,
      aus = [];
    let n = 0;
    for (const [nr, p] of DIENST.get(id).schritteAm(P.e.sim.iso).entries()) {
      document.querySelectorAll('.er-fp-hin')[nr].click();
      const k = document.querySelector('.er-aufgabe');
      for (
        let i = 0;
        i < 160 && !(k.querySelector('.er-fp-titel').textContent === p.titel && /wartet|frage/.test(k.dataset.lage));
        i++
      ) {
        // prettier-ignore
        // Auf dem Weg vorspulen; die Uhr bleibt trotzdem an der rechten Stelle stehen.
        // Erst das nächste Bild abwarten: Springt die Uhr zu weit auf einmal, gilt sie als verstellt.
        if (k.dataset.lage === 'kommt') P.e.sim.h += 1.5 / 3600;
        await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 30)));
      }
      const b = document.querySelector('.er-kasten').getBoundingClientRect(),
        t = [...document.querySelectorAll('.er-tat')]
          .filter((x) => x.offsetWidth)
          .map((x) => x.getBoundingClientRect()),
        q = k.querySelector('.er-quelle').textContent;
      n++;
      const fehlt = [
        !/wartet|frage/.test(k.dataset.lage) && `nicht da: ${k.dataset.lage}`,
        (b.left < 0 || b.right > innerWidth) && 'zu breit',
        b.top < innerHeight * 0.36 && `zu hoch: ${Math.round(b.top)}`,
        t.some((x) => x.bottom > leiste || x.height < 44) && 'Knopf',
        !q.startsWith(p.quelle) && `Quelle ${q}`,
      ].filter(Boolean);
      if (fehlt.length) aus.push([p.id, ...fehlt]);
    }
    return { n, aus };
  }, id);
}
/** Die Hände: bei jedem Schritt da, nahe, und jeder Punkt eine Zahl */
function alleHaende(s, id) {
  return s.evaluate(async (id) => {
    const [{ zeichneHaende }, { standVon }, { DIENST }, { erzeugeTamid }] = await Promise.all(
        ['mikdash/haende', 'mikdash/begleiten', 'daten/mitdienen', 'kern/rollen/tamid'].map(
          (p) => import(`/src/${p}.js`),
        ),
      ),
      { iso } = P.e.sim,
      schritte = DIENST.get(id).schritteAm(iso),
      kern = erzeugeTamid({ dienste: P.e.events, standVon: (wer, t) => standVon(wer, iso, t), schritte }),
      aus = [];
    let n = 0;
    schritte.forEach((schritt, nr) => {
      const { halt } = kern.zeit(nr);
      for (const s of [-1, 0.05, schritt.dauer * 0.2, schritt.dauer * 0.5, schritt.dauer * 0.98]) {
        const p = standVon(schritt.wer, iso, halt + Math.max(0.05, s)),
          m = new P.m.Mesh3D(),
          [x, y] = schritt.platz ?? [p.x, p.y],
          auge = [x, p.z + 3.2, y];
        zeichneHaende(m, { kamera: { auge, d: p.d, neige: -0.6 }, schritt, stand: p, tut: s >= 0, s, zeit: 7 + s });
        const { vertices: v } = m.finish(),
          wer = `${schritt.id} bei ${s.toFixed(1)} s`;
        n++;
        // Während der Handlung sieht man sie; danach dürfen sie ruhen.
        if (id === 'tamid' && !v.length && s === schritt.dauer * 0.2 && schritt.id !== 'schma')
          aus.push(`${wer}: keine Hände`);
        if (!v.every(Number.isFinite)) aus.push(`${wer}: keine Zahl`);
        let weit = 0;
        for (let i = 0; i < v.length; i += 10) weit = Math.max(weit, Math.hypot(v[i] - auge[0], v[i + 1] - auge[1], v[i + 2] - auge[2])); // prettier-ignore
        if (weit > 13) aus.push(`${wer}: etwas liegt ${weit.toFixed(1)} Ellen weg`);
      }
    });
    return { n, aus };
  }, id);
}
async function tamidTelefon(s, pruefe) {
  await waehleRolle(s, 'Tamid am Morgen', 'Von vorn');
  const r = await alleSchritte(s, 'tamid');
  pruefe('alle vierzig Schritte im Bild und belegt', r.n === 40 && !r.aus.length, r);
  const hand = await alleHaende(s, 'tamid');
  pruefe('eigene Hände bei jedem Schritt', hand.n === 200 && !hand.aus.length, hand);
  await s.click('.bt-ort');
  await eintrag(s, 'beenden').click();
  await warte(s, 500);
  pruefe('Beenden räumt alles weg', !(await s.$('.er-fp')) && !(await s.$('.er-hand')));
}
// ---------- Die weiteren Dienste zum Mittun: Sänger, Torhüter, Birkat Kohanim, Kohen auf Wache ----------
const MITTUN = { saenger: 'Levi · Sänger', torhueter: 'Levi · Torhüter', segen: 'Birkat Kohanim', kohenwache: 'Kohen auf Wache', chazozrot: 'Silberne Trompeten' }; // prettier-ignore
async function mitdienenTelefon(s, pruefe) {
  for (const [id, name] of Object.entries(MITTUN)) {
    await waehleRolle(s, 'Sänger, Trompeten', name, 'Von vorn');
    const r = await alleSchritte(s, id),
      hand = await alleHaende(s, id);
    pruefe(`${name}: alle Schritte im Bild und belegt`, r.n >= (id === 'chazozrot' ? 3 : 6) && !r.aus.length, r);
    pruefe(`${name}: Hände ohne Fehler`, hand.n === r.n * 5 && !hand.aus.length, hand);
  }
  await s.click('.bt-ort');
  await eintrag(s, 'beenden').click();
  await warte(s, 500);
  pruefe('Beenden räumt alles weg', !(await s.$('.er-fp')) && !(await s.$('.er-hand')));
}
// ---------- Ein ganzer Tag aus einer Rolle ----------
async function ganzerTag(s, pruefe) {
  await waehleRolle(s, 'Ein ganzer Tag', 'Levi · Wächter am Tor', 'Von vorn');
  let z = await morgen(s);
  pruefe('Torhüter: beginnt um Mitternacht vor Nikanor', z.h < 0.1 && z.ort[0] > 188 && z.zahl === '0 von 9', z);
  pruefe('die Leiste nennt den Tag', /Tag · Levi · Wächter am Tor/.test(await s.locator('.bt-ort').textContent()));
  // Von Frage zu Frage, bis das Kapitel wechselt
  const antworte = async (zweite) => {
    await bisMorgen(s, 'frage');
    await druecke(s, zweite);
    await bisMorgen(s, 'tut', 'danach');
  };
  await antworte(true); // »Weil man in der Asara nicht sitzt«
  await druecke(s);
  await s.waitForFunction(() => /Isch Har HaBajit/.test(document.querySelector('.er-fp-titel').textContent));
  await antworte(false); // »Aufstehen und Schalom alecha sagen«
  const zuvor = await s.evaluate(() => P.e.sim.h);
  await s.evaluate(() => {
    P.blende = null;
    new MutationObserver((l) => {
      for (const n of l.flatMap((q) => [...q.addedNodes])) if (n.className === 'er-kapitel') P.blende = n.textContent;
    }).observe(document.querySelector('.er-aufgabe').parentElement, { childList: true, subtree: true });
  });
  await druecke(s);
  await s.waitForFunction(() => /geschlossenen Tor/.test(document.querySelector('.er-fp-titel').textContent));
  z = await morgen(s);
  pruefe('im Dunkeln stehen Kapitel und Stunde', /Öffnen5:04 Uhr/.test(await s.evaluate(() => P.blende)), await s.evaluate(() => P.blende)); // prettier-ignore
  pruefe('und Stunden sind vergangen', z.h - zuvor > 4 && z.zahl === '2 von 9', z);
  pruefe('die Schrift ist wieder weg', await sobald(s, () => !document.querySelector('.er-kapitel')));
  await s.click('.er-fp-kopf');
  pruefe('die Liste nennt zu jedem Kapitel die Stunde', (await s.locator('.er-fp-uhr').allTextContents()).join() === '0:01 Uhr,5:04 Uhr,6:52 Uhr,20:30 Uhr', await s.locator('.er-fp-uhr').allTextContents()); // prettier-ignore
  await s.click('.er-fp-zu');
  // Der Tag des Kohen: ein anderer Schabbat als Werktag, dieselbe Handlung morgens und nachmittags einzeln abgehakt
  await waehleRolle(s, 'Ein ganzer Tag', 'Kohen am Altar', 'Das zweite Lamm');
  z = await morgen(s);
  pruefe('Kohen: beginnt beim gewählten Kapitel am Nachmittag', /Lamm holen/.test(z.titel) && z.h > 15, z);
  const haken = await s.evaluate(() => {
    const reihen = [...document.querySelectorAll('.er-fp li')].filter((l) => /Schechita$/.test(l.querySelector('.er-fp-name').textContent)); // prettier-ignore
    reihen[0].querySelector('input').click();
    return [reihen.length, ...reihen.map((l) => l.querySelector('input').checked)];
  });
  await warte(s, 300);
  pruefe('Schechita am Morgen und am Nachmittag sind zwei Schritte', haken[0] >= 2 && haken[1] && !haken.at(-1), haken);
  pruefe('jeder Tag merkt sich seinen eigenen Stand', await s.evaluate(() => JSON.parse(localStorage.minhal_3d_tag_kohen).getan.join() === 'tamid/schechita' && !!localStorage.minhal_3d_tag_torhueter)); // prettier-ignore
  await s.evaluate(() => P.e.setDay('2026-06-13', 10));
  await warte(s, 500);
  await s.click('.bt-ort');
  await eintrag(s, 'Ein ganzer Tag').click();
  await warte(s, 200);
  pruefe('Maamad am Schabbat: heute nicht', /heute nicht/.test(await eintrag(s, 'Jisrael im Maamad').innerText()));
  await eintrag(s, 'Kohen am Altar').click();
  await warte(s, 200);
  pruefe('Schabbat: Mussaf und Wechsel der Wachen, kein zweites Lamm', (await eintrag(s, 'Der Mussaf').count()) === 1 && (await eintrag(s, 'Wechsel der Wachen').count()) === 1 && (await eintrag(s, 'Das zweite Lamm').count()) === 0); // prettier-ignore
  await eintrag(s, 'Zurück').click();
  await warte(s, 200);
  await eintrag(s, 'Jisrael im Maamad').click();
  await warte(s, 200);
  await eintrag(s, 'Zum nächsten Tag').click();
  await s.waitForFunction(() => /Das Tor geht auf/.test(document.querySelector('.er-fp-titel')?.textContent));
  pruefe('ein Knopf führt zum Sonntag', await s.evaluate(() => P.e.sim.iso === '2026-06-14'));
}
async function ganzerTagTelefon(s, pruefe) {
  for (const [id, name, anzahl] of [
    ['tag-maamad', 'Jisrael im Maamad', 14],
    ['tag-saenger', 'Levi · Sänger', 12],
    ['tag-torhueter', 'Levi · Wächter am Tor', 9],
    ['tag-ketoret', 'Kohen des Ketoret', 24],
  ]) {
    await waehleRolle(s, 'Ein ganzer Tag', name, 'Von vorn');
    const r = await alleSchritte(s, id),
      hand = await alleHaende(s, id);
    pruefe(`${name}: alle Schritte im Bild und belegt`, r.n === anzahl && !r.aus.length, r);
    pruefe(`${name}: Hände ohne Fehler`, hand.n === r.n * 5 && !hand.aus.length, hand);
  }
  await waehleRolle(s, 'Ein ganzer Tag', 'Kohen am Altar', /Die Nacht(?!wache)/);
  pruefe('Kohen: in der Nacht am Feuer', await bisMorgen(s, 'frage'), await morgen(s));
  const z = await morgen(s);
  pruefe('oben auf dem Altar, nach dem Schließen der Tore', z.h > 20.4 && z.ort[2] >= 23, z);
}
// ---------- Schabbat, Rosch Chodesch, Pessach und Schawuot ----------
const FESTTAG = { 'mussaf-schabbat': ['Mussaf am Schabbat', 12, '2026-06-13'], 'lechem-hapanim': ['Lechem HaPanim', 6, '2026-06-13'], 'mussaf-rosch-chodesch': ['Mussaf an Rosch Chodesch', 12, '2026-06-15'], 'pessach-reihe': ['Kohen · Korban Pessach', 9, '2027-04-21'], 'pessach-jisrael': ['Jisrael · Mein Pessach', 6, '2027-04-21'], 'mussaf-pessach': ['Kohen · Mussaf an Pessach', 12, '2027-04-22'], 'omer-schnitt': ['Bote des Beit Din', 6, '2027-04-22'], 'omer-darbringung': ['Kohen · Omer', 19, '2027-04-23'], 'mussaf-schawuot': ['Kohen · Mussaf an Schawuot', 12, '2027-06-11'], 'brote-backen': ['Kohen · Die zwei Brote backen', 8, '2027-06-10'], 'schte-halechem': ['Kohen · Schte HaLechem', 8, '2027-06-11'], bikkurim: ['Jisrael · Bikkurim', 7, '2027-06-13'], 'mussaf-sukkot': ['Kohen · Mussaf an Sukkot', 12, '2026-09-26'], 'nisuch-hamajim': ['Kohen · Nissuch HaMajim', 2, '2026-09-26'], 'goldenes-fass': ['Kohen · das goldene Fass', 4, '2026-09-25'], arawa: ['Kohen · Arawa', 3, '2026-09-27'], 'beit-haschoewa': ['Kohen · Beit HaSchoewa', 3, '2026-09-26'], 'mussaf-schemini-azeret': ['Kohen · Mussaf an Schemini Azeret', 12, '2026-10-03'], 'mussaf-rosch-haschana': ['Kohen · Mussaf an Rosch HaSchana', 12, '2026-09-12'], 'schofar-rosch-haschana': ['Kohen · Schofar an Rosch HaSchana', 4, '2026-09-12'], 'helfer-jom-kippur': ['Kohen · an der Seite des Kohen Gadol', 6, '2026-09-21'], 'segan-jom-kippur': ['Segan an Jom Kippur', 4, '2026-09-21'], 'isch-iti': ['Der Beauftragte · der Bock für die Wüste', 4, '2026-09-21'] }; // prettier-ignore
const festtagTelefon = (id) => async (s, pruefe) => {
  const [name, anzahl, iso] = FESTTAG[id];
  await s.evaluate((iso) => P.e.setDay(iso, 7), iso);
  await warte(s, 500);
  await waehleRolle(s, 'Schabbat, Rosch Chodesch und Feste', name, 'Von vorn');
  const r = await alleSchritte(s, id),
    hand = await alleHaende(s, id);
  pruefe(`${name}: alle Schritte im Bild und belegt`, r.n === anzahl && !r.aus.length, r);
  pruefe(`${name}: Hände ohne Fehler`, hand.n === r.n * 5 && !hand.aus.length, hand);
};
function festtage(von, bis) {
  return async (s, pruefe) => {
    // Am Werktag gesperrt, mit Grund; ein Knopf führt zum nächsten Tag, an dem es den Dienst gibt
    for (const [id, [name, , iso]] of Object.entries(FESTTAG).slice(von, bis)) {
      await s.evaluate(() => P.e.setDay('2026-06-10', 10));
      await warte(s, 500);
      await s.click('.bt-ort');
      await eintrag(s, 'Schabbat, Rosch Chodesch und Feste').click();
      await warte(s, 200);
      await eintrag(s, name).click();
      await warte(s, 200);
      pruefe(`${name}: am Werktag gesperrt`, (await eintrag(s, 'Heute nicht').count()) === 1);
      await eintrag(s, 'Zum nächsten Tag mit diesem Dienst').click();
      await s.waitForFunction(() => document.querySelector('.er-aufgabe')?.dataset.lage);
      pruefe(`${name}: am ${iso}`, (await s.evaluate(() => P.e.sim.iso)) === iso, await s.evaluate(() => P.e.sim.iso));
      pruefe(`${name}: die Rolle beginnt`, await s.evaluate((id) => P.a.mikdash.fuss.kern && document.querySelectorAll('.er-fp-hin').length > 0 && !!id, id)); // prettier-ignore
      pruefe(`${name}: man wartet auf den Griff`, await bisMorgen(s, 'wartet', 'frage'), await morgen(s));
    }
  };
}
// ---------- Ketoret am Morgen und am Nachmittag, Tamid am Nachmittag ----------
const HAUPTDIENSTE = { 'ketoret-morgen': ['Ketoret am Morgen', 13], 'tamid-nachmittag': ['Tamid am Nachmittag', 18], 'ketoret-nachmittag': ['Ketoret am Nachmittag', 11], 'ketoret-herstellen': ['Ketoret herstellen', 10] }; // prettier-ignore
async function ketoretTelefon(s, pruefe) {
  for (const [id, [name, anzahl]] of Object.entries(HAUPTDIENSTE)) {
    await waehleRolle(s, name, 'Von vorn');
    const r = await alleSchritte(s, id),
      hand = await alleHaende(s, id);
    pruefe(`${name}: alle Schritte im Bild und belegt`, r.n === anzahl && !r.aus.length, r);
    pruefe(`${name}: Hände ohne Fehler`, hand.n === r.n * 5 && !hand.aus.length, hand);
  }
  await s.click('.bt-ort');
  await eintrag(s, 'beenden').click();
  await warte(s, 500);
  pruefe('Beenden räumt alles weg', !(await s.$('.er-fp')) && !(await s.$('.er-hand')));
}
// ---------- Kohen am Altar ----------
async function altarTelefon(s, pruefe) {
  await waehleRolle(s, 'Kohen am Altar', 'Von vorn');
  const r = await alleSchritte(s, 'altardienst'),
    hand = await alleHaende(s, 'altardienst');
  pruefe('alle Schritte im Bild und belegt', r.n === 26 && !r.aus.length, r);
  pruefe('Hände ohne Fehler', hand.n === r.n * 5 && !hand.aus.length, hand);
  await s.click('.bt-ort');
  await eintrag(s, 'beenden').click();
  await warte(s, 500);
  pruefe('Beenden räumt alles weg', !(await s.$('.er-fp')) && !(await s.$('.er-hand')));
}
async function altardienst(s, pruefe) {
  await waehleRolle(s, 'Kohen am Altar', 'Von vorn');
  let z = await morgen(s);
  pruefe('beginnt am silbernen Tisch', Math.hypot(z.ort[0] - 137.5, z.ort[1] - 116.6) < 9, z);
  pruefe('man wartet auf den Griff', await bisMorgen(s, 'wartet'), await morgen(s));
  await druecke(s);
  pruefe('und nimmt das Becken', await bisMorgen(s, 'tut', 'danach'), await morgen(s));
  // Chatat: Die Uhr wartet am Horn, bis man streicht; vorher ist dort kein Blut.
  await zumSchritt(s, 'Das Horn im Südosten');
  pruefe('am ersten Horn kommt die Frage', await bisMorgen(s, 'frage'), await morgen(s));
  z = await morgen(s);
  pruefe('oben auf dem Sowew, im Südosten', z.ort[0] > 162 && z.ort[1] > 90 && z.ort[2] > 21, z);
  await druecke(s);
  z = await morgen(s);
  pruefe('geworfen: falsch, mit Quelle', z.lage === 'falsch' && /Rambam/.test(z.quelle), z);
  // Taubenpaar: Man hält den Vogel selbst, der Tagesablauf zeichnet keinen zweiten.
  await zumSchritt(s, 'Sprengen vom Vogel');
  pruefe('mit dem Vogel an der Wand', await bisMorgen(s, 'wartet'), await morgen(s));
  pruefe('in der Hand die Taube', (await s.evaluate(async () => (await import('/src/mikdash/szene.js')).AUGE.stand?.prop)) === 'taube'); // prettier-ignore
  // Schabbat und Jom Tow: gesperrt, mit Grund
  for (const [iso, grund] of [
    ['2026-06-13', /Temura 2:1/],
    ['2026-04-02', /Beiza 2:4/],
  ]) {
    await s.evaluate((iso) => P.e.setDay(iso, 10), iso);
    await warte(s, 500);
    await s.click('.bt-ort');
    pruefe(`${iso}: das Menü nennt den Grund`, grund.test(await eintrag(s, 'Kohen am Altar').innerText()));
    await eintrag(s, 'Kohen am Altar').click();
    await warte(s, 200);
    pruefe(`${iso}: gesperrt`, grund.test(await eintrag(s, 'Heute nicht').innerText()));
    await s.keyboard.press('Escape');
  }
}
async function mitdienen(s, pruefe) {
  // Torhüter: warten, fragen, den Flügel aufziehen
  await waehleRolle(s, 'Sänger, Trompeten', MITTUN.torhueter, 'Von vorn');
  let z = await morgen(s);
  pruefe('Torhüter: vor Tag draußen vor Nikanor', z.h < 6 && z.ort[0] > 190 && z.ort[0] < 200, z);
  pruefe('die Leiste nennt die Rolle', /Levi · Torhüter/.test(await s.locator('.bt-ort').textContent()));
  pruefe('man wartet auf das Wort', await bisMorgen(s, 'frage'), await morgen(s));
  await druecke(s, true);
  pruefe('mit der richtigen Antwort geht es weiter', await bisMorgen(s, 'tut', 'danach'), await morgen(s));
  await zumSchritt(s, 'aufziehen');
  pruefe('am Griff', await bisMorgen(s, 'wartet'), await morgen(s));
  const offen = () => s.evaluate(async () => (await import('/src/mikdash/torzeiten.js')).nikanorOffen(P.e.sim.iso, P.e.sim.h)); // prettier-ignore
  pruefe('noch zu, solange die Uhr wartet', (await offen()) < 0.02, await offen());
  await druecke(s);
  for (let i = 0; i < 40 && (await offen()) < 0.5; i++) await warte(s, 250);
  z = await morgen(s);
  pruefe('der Flügel geht auf, und man geht mit ihm', (await offen()) >= 0.5 && z.ort[1] < 66 && z.ort[0] >= 192, z);
  // Sänger: eine falsche Antwort wird erklärt
  await waehleRolle(s, 'Sänger, Trompeten', MITTUN.saenger, 'Auf dem Duchan');
  z = await morgen(s);
  pruefe('Sänger: beginnt beim gewählten Kapitel', /Wer singen darf/.test(z.titel), z);
  await bisMorgen(s, 'frage');
  await druecke(s);
  z = await morgen(s);
  pruefe('falsch: erklärt, mit Quelle', z.lage === 'falsch' && /Rambam/.test(z.quelle), z);
  pruefe('jeder Dienst merkt sich seinen eigenen Stand', await s.evaluate(() => !!localStorage.minhal_3d_torhueter && !!localStorage.minhal_3d_saenger && !localStorage.minhal_3d_tamid)); // prettier-ignore
  // Kohen auf Wache: oben, mit offenen Fenstern
  await waehleRolle(s, 'Sänger, Trompeten', MITTUN.kohenwache, 'Von vorn');
  await bisMorgen(s, 'frage');
  z = await morgen(s);
  pruefe('Kohen auf Wache: im Obergemach, kurz nach Mitternacht', z.ort[2] > 45 && z.h < 0.1, z);
  // Jom Kippur: kein Lied, kein Segen auf den Stufen; Torhüter und Wache gibt es
  await s.evaluate(() => P.e.setDay('2026-09-21', 10));
  await warte(s, 500);
  await s.click('.bt-ort');
  await eintrag(s, 'Sänger, Trompeten').click();
  await warte(s, 200);
  await eintrag(s, MITTUN.segen).click();
  await warte(s, 200);
  pruefe('an Jom Kippur gesperrt, mit Grund', /Jom Kippur/.test(await eintrag(s, 'Heute nicht').innerText()));
  await eintrag(s, 'Zurück').click();
  await warte(s, 200);
  pruefe('zurück führt zu den Diensten', (await eintrag(s, MITTUN.torhueter).count()) === 1);
}
/** Jeder Punkt hat auf dem Telefon Platz, ist belegt und spielt zur rechten Zeit. */
async function fahrplanTelefon(name, anzahl, s, pruefe, weg = []) {
  {
    await waehleRolle(s, 'Mit einem Opfer', ...weg, 'Ein Mann', name);
    const r = await s.evaluate(async () => {
      const { fuss } = P.a.mikdash,
        { kern } = fuss,
        { fahrplanFuer } = await import('/src/daten/fahrplan.js'),
        punkte = fahrplanFuer(kern.zustand.fahrplan),
        aus = [];
      const befehl = (was, wert) => {
        kern.befehl({ art: 'fahrplan', wer: 'ich', was, wert });
        fuss.bild(0.05);
      };
      const leiste = document.querySelector('.bt-fuss').getBoundingClientRect().top;
      const t0 = performance.now();
      let n = 0;
      for (const [nr, p] of punkte.entries()) {
        if (!p.gilt) continue;
        n++;
        befehl('zu', nr);
        befehl('voraus');
        for (let i = 0; i < 400 && kern.zustand.fahrplan.phase !== 'da'; i++) fuss.bild(0.05);
        // Bilder, nicht Zeit: Beim Wechsel auf einen Festtag braucht ein langsamer Rechner für das erste Bild Sekunden.
        for (let i = 0; i < 60; i++) {
          await new Promise(requestAnimationFrame);
          if (document.querySelector('.er-aufgabe .er-quelle').textContent.startsWith(p.quelle)) break;
        }
        const k = document.querySelector('.er-kasten').getBoundingClientRect(),
          t = document.querySelector('.er-tat').getBoundingClientRect(),
          q = document.querySelector('.er-aufgabe .er-quelle').textContent;
        const fehlt = [
          kern.zustand.fahrplan.phase !== 'da' && 'nicht da',
          (k.left < 0 || k.right > innerWidth) && 'zu breit',
          k.top < innerHeight * 0.36 && `zu hoch: ${Math.round(k.top)}`,
          (t.bottom > leiste || t.height < 44) && 'Knopf',
          !q.startsWith(p.quelle) && `Quelle ${q}`,
        ].filter(Boolean);
        if (fehlt.length) aus.push([p.id, ...fehlt]);
      }
      return { n, aus, sek: Math.round((performance.now() - t0) / 1000) };
    });
    pruefe(`${name}: alle Punkte im Bild und belegt`, r.n === anzahl && !r.aus.length, r);
  }
  await s.locator('.er-fp-kopf').tap();
  const l = await s.evaluate(() => {
    const d = document.querySelector('.er-fp'),
      b = d.getBoundingClientRect();
    d.querySelector('.er-fp-inhalt').scrollTop = 1e6;
    return {
      breit: b.width <= innerWidth && b.height <= innerHeight,
      quer: d.querySelector('.er-fp-inhalt').scrollWidth <= d.querySelector('.er-fp-inhalt').clientWidth,
      klein: [...d.querySelectorAll('.er-fp-hin, button, summary, .er-fp-selbst')].filter((e) => e.getBoundingClientRect().height < 44).length, // prettier-ignore
    };
  });
  pruefe('die Liste passt aufs Telefon, alles gut zu treffen', l.breit && l.quer && !l.klein, l);
  await s.locator('.er-fp-zu').tap();
  pruefe('und lässt sich schließen', !(await s.evaluate(() => document.querySelector('.er-fp').open)));
  await s.click('.bt-ort');
  await eintrag(s, 'Fahrplan beenden').click();
  await warte(s, 500);
  pruefe('Beenden führt aus dem Hof zurück auf den Berg', (await planlage(s)).y < 400 && !(await s.$('.er-fp')));
}
/** An jedem Tag des Jahres weiß die Uhr, wann geblasen oder bekannt wird, und das Volk wirft sich dann wirklich nieder. */
async function tekia(s, pruefe) {
  for (const iso of [
    ...['2026-06-10', '2026-06-13', '2026-06-16', '2026-09-28', '2026-10-02', '2026-04-01', '2026-04-03', '2026-05-22'],
    ...['2026-09-21', '2026-03-04', '2026-03-19', '2026-10-04', '2026-09-12', '2026-07-23'],
  ]) {
    const r = await s.evaluate(async (iso) => {
      const { tekiaZeit } = await import('/src/mikdash/tageslauf.js'),
        { verneige } = await import('/src/mikdash/szene.js'),
        h = tekiaZeit(iso);
      if (h === null) return { h };
      P.e.setDay(iso, h - 25 / 3600);
      P.e.sim.speed = P.e.ECHTZEIT;
      P.e.sim.running = false;
      for (let t = 0; t < 400; t += 2) {
        P.e.sim.h = h + (t - 25) / 3600;
        await new Promise(requestAnimationFrame);
        if (verneige() > 0) return { h, t };
      }
      return { h, t: Infinity };
    }, iso);
    pruefe(`${iso}: Das Volk wirft sich nieder`, r.h > 5 && r.h < 13 && Math.abs(r.t - 25) <= 14, r);
  }
}
/** Aufgabe und Knopf liegen auf dem Telefon frei und groß genug */
async function masseDerAufgabe(s, pruefe, wo) {
  const a = await aufgabe(s),
    { width, height } = s.viewportSize(),
    unten = Math.max(a.kasten.bottom, a.tat?.bottom ?? 0);
  pruefe(
    `${wo}: Text und Knopf im Bild`,
    a.kasten.left >= 0 && a.kasten.right <= width && unten <= height && a.kasten.top > 200,
    a,
  );
  pruefe(`${wo}: über der Fußleiste`, !a.leiste || unten <= a.leiste.top, [unten, a.leiste?.top]);
  pruefe(`${wo}: das Daumenfeld bleibt frei`, a.daumen.bottom <= a.kasten.top + 1, [a.daumen.bottom, a.kasten.top]);
  pruefe(`${wo}: Knopf groß genug`, !a.tat || a.tat.height >= 44, a.tat);
}
async function wacheTelefon(s, pruefe) {
  await waehleRolle(s, 'Levi auf Wache', 'Östliches Chulda-Tor');
  const pruefeMasse = (wo) => masseDerAufgabe(s, pruefe, wo);
  await pruefeMasse('Beginn');
  await bis(s, ['vor-dir']);
  await pruefeMasse('vor dir');
  await warte(s, 300);
  await s.locator('.er-tat:not(.er-zweite)').tap();
  await bis(s, ['gegruesst'], 5);
  await pruefeMasse('Gruß');
  pruefe('gegrüßt mit einem Tippen', /שָׁלוֹם/.test((await aufgabe(s)).text), (await aufgabe(s)).text);
}
async function verlassen(s, pruefe) {
  // Wippen
  await s.evaluate(() => P.e.setDay('2026-06-10', 10));
  const wipp = async () => {
    await stelle(s, 'Ezrat Naschim');
    return s.evaluate(
      () =>
        new Promise((fertig) => {
          const h = [],
            t0 = P.e.elapsed;
          dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW', bubbles: true }));
          requestAnimationFrame(function bild() {
            h.push(P.a.mikdash.camera.ich.auge[1]);
            if (P.e.elapsed - t0 < 2.5) return requestAnimationFrame(bild);
            dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyW', bubbles: true }));
            fertig(Math.max(...h) - Math.min(...h));
          });
        }),
    );
  };
  const mit = await wipp();
  await s.click('.bt-ort');
  await eintrag(s, 'Kopf wippt').click();
  await s.keyboard.press('Escape');
  const ohne = await wipp();
  pruefe('Wippen ist da und lässt sich abschalten', mit > 0.05 && ohne < 0.005, [mit, ohne]);

  // Hin und zurück
  const a = await auge(s);
  await s.evaluate(() => P.r.wechsle('betrachten'));
  await warte(s, 400);
  const rest = await s.evaluate(() => ({
    teile: document.querySelectorAll('[class^="er-"]').length,
    ich: P.a.mikdash.camera.ich,
    fuss: P.a.mikdash.fuss,
  }));
  pruefe('verlassen ohne Rückstände', !rest.teile && !rest.ich && !rest.fuss, rest);
  const t0 = await s.evaluate(() => [...P.a.mikdash.camera.target]);
  await halte(s, 'KeyW', 300);
  pruefe(
    'danach hört niemand mehr auf W',
    JSON.stringify(await s.evaluate(() => P.a.mikdash.camera.target)) === JSON.stringify(t0),
  );
  await s.evaluate(() => P.r.wechsle('erleben'));
  await warte(s, 300);
  pruefe('wieder da, wo man war', weg(a, await auge(s)) < 0.5, [a, await auge(s)]);
}

/** Mehrere Finger zugleich gehen nur über das Protokoll des Browsers. */
async function finger(s) {
  const c = await s.context().newCDPSession(s);
  return (type, punkte) =>
    c.send('Input.dispatchTouchEvent', { type, touchPoints: punkte.map(([id, x, y]) => ({ id, x, y })) });
}
async function telefon(s, pruefe) {
  await platz(s, pruefe);
  await stelle(s, 'Ezrat Naschim');
  const f = await finger(s);
  let a = await auge(s);
  await f('touchStart', [[1, 90, 600]]);
  await f('touchMove', [[1, 90, 560]]);
  await warte(s, 900);
  let b = await auge(s);
  pruefe('Daumen hoch: vorwärts', a.x - b.x > 1.2 && Math.abs(a.d - b.d) < 0.01, [a, b]);
  const feld = await s.locator('.er-daumen').boundingBox();
  pruefe(
    'Daumenfeld liegt unter dem Finger',
    Math.abs(feld.x + feld.width / 2 - 90) < 2 && Math.abs(feld.y + feld.height / 2 - 600) < 2,
    feld,
  );
  // Zweiter Finger schaut, während der erste weitergeht.
  await f('touchStart', [
    [1, 90, 560],
    [2, 300, 400],
  ]);
  for (const x of [280, 250, 220])
    await f('touchMove', [
      [1, 90, 560],
      [2, x, 400],
    ]);
  await warte(s, 400);
  a = await auge(s);
  pruefe('rechts umsehen, während man geht', a.d < b.d - 0.1 && weg(a, b) > 0.5, [b, a]);
  await f('touchEnd', []);
  await warte(s, 300);
  a = await auge(s);
  await warte(s, 400);
  pruefe('losgelassen: man steht', weg(a, await auge(s)) < 0.05);
  await stelle(s, 'Ezrat Naschim');
  a = await auge(s);
  await s.touchscreen.tap(195, 520);
  await warte(s, 1500);
  b = await auge(s);
  pruefe('Antippen geht hin', weg(a, b) > 1.2, [a, b]);
}
/** Alles im Bild, nichts übereinander */
async function platz(s, pruefe) {
  await s.evaluate(() => document.querySelector('.bt-hinweis')?.click());
  await stelle(s, 'Ezrat Jisrael');
  await warte(s, 500);
  const lage = await s.evaluate(() =>
    ['.er-daumen', '.er-tafel', '.bt-karte', '.bt-leiste', '.bt-fuss'].flatMap((w) => {
      const e = document.querySelector(w);
      if (!e?.checkVisibility()) return [];
      const r = e.getBoundingClientRect();
      return r.width && r.height ? [{ w, l: r.left, t: r.top, r: r.right, b: r.bottom }] : [];
    }),
  );
  const [breite, hoehe] = await s.evaluate(() => [innerWidth, innerHeight]);
  pruefe(
    'Daumenfeld und Tafel sind da',
    ['.er-daumen', '.er-tafel'].every((w) => lage.some((l) => l.w === w)),
    lage,
  );
  const raus = lage.filter((l) => l.l < 0 || l.t < 0 || l.r > breite + 0.5 || l.b > hoehe + 0.5);
  pruefe('alles liegt im Bild', !raus.length, raus);
  const doppelt = lage.flatMap((a, i) =>
    lage
      .slice(i + 1)
      .filter((b) => Math.min(a.r, b.r) - Math.max(a.l, b.l) > 1 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 1)
      .map((b) => [a, b]),
  );
  pruefe('nichts verdeckt etwas anderes', !doppelt.length, doppelt);
  pruefe('höchstens acht Bedienelemente', (await elemente(s)) <= 8);
}

// Je zwei Teile zugleich
const liste = Object.entries(TEILE).filter(([n]) => !process.env.NUR || n === process.env.NUR);
if (!liste.length) throw new Error(`NUR=${process.env.NUR}: diesen Teil gibt es nicht (${Object.keys(TEILE)})`);
await Promise.all(
  [0, 1].map(async (k) => {
    for (const [n, t] of liste.filter((_, i) => i % 2 === k)) await teil(n, t);
  }),
);
await browser.close();
console.log(`\nErleben: ${anzahl} Prüfungen, ${fehler} Fehler`);
process.exit(fehler ? 1 : 0);
