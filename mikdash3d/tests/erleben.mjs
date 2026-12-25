// Prüft die Ansicht »Erleben«: Gehen mit Tasten, Maus und Finger, Eingabe schon im nächsten Bild, weiche Stufen,
// Mauern und geschlossene Tore, Tafel an jeder Grenze, Schilder, Menüs und das Verlassen ohne Rückstände.
// Aufruf: npm run dev in einem Fenster, dann: node tests/erleben.mjs   (NUR=PC oder NUR=Telefon für einen Teil)
import { createRequire } from 'node:module';
import path from 'node:path';
import { erzeugeGelaende } from '../src/kern/gelaende.js';
import { ORTE_ZU_FUSS, platzZum } from '../src/oberflaechen/erleben/orte.js';
const require = createRequire(import.meta.url);
let pw;
try {
  pw = require('playwright');
} catch {
  pw = require(path.join(process.env.NODE_PATH || '/opt/node22/lib/node_modules', 'playwright'));
}
let anzahl = 0,
  fehler = 0;
const SITES = 'altar heichal inner levi water gazit moked animals women wood roofbath watch'.split(' ');
const url = new URL(process.env.URL_NEU || 'http://127.0.0.1:5199/');
url.searchParams.set('ansicht', 'erleben');
const TELEFON = { hasTouch: true, isMobile: true };
const TEILE = {
  PC: { optionen: { viewport: { width: 1280, height: 800 } }, ablauf: pc },
  Mauern: { optionen: { viewport: { width: 1280, height: 800 } }, ablauf: mauern },
  Haus: { optionen: { viewport: { width: 1280, height: 800 } }, ablauf: haus },
  Verlassen: { optionen: { viewport: { width: 1280, height: 800 } }, ablauf: verlassen },
  Telefon: { optionen: { viewport: { width: 390, height: 844 }, ...TELEFON }, ablauf: telefon },
  'Telefon quer': { optionen: { viewport: { width: 844, height: 390 }, ...TELEFON }, ablauf: platz },
  'kleines Telefon': { optionen: { viewport: { width: 320, height: 568 }, ...TELEFON }, ablauf: platz },
};
{
  // Jeder Ausgangspunkt ist frei, und von jedem kommt man weiter.
  const G = erzeugeGelaende({}),
    punkte = [...ORTE_ZU_FUSS.map((o) => [o.id, ...o.ort]), ...SITES.map((site) => [site, ...platzZum({ site })])];
  for (const [id, x, y] of punkte) {
    const an = G.stoesst(x, y, G.boden(x, y));
    if (an) (console.log(`FEHLT ${id}: Ausgangspunkt steht in »${an.was}«`), fehler++);
    anzahl++;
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
  await s.addInitScript(() => localStorage.setItem('minhal_3d_grafik', 'schnell'));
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
    await s.waitForFunction(() => P.a.mikdash.camera.ich && P.a.mikdash.torOffen);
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
async function stelle(s, ort) {
  await s.click('.bt-ort');
  await eintrag(s, ort).click();
  await s.waitForTimeout(300);
}
/** Wartet, bis die Figur ausgelaufen ist; wahr, wenn das binnen einer Sekunde geschieht. */
const steht = (s) =>
  s.evaluate(async () => {
    const wo = () => P.a.mikdash.camera.ich.auge.map((v) => v.toFixed(2)).join();
    for (const t0 = performance.now(); performance.now() - t0 < 1000;) {
      const vor = wo();
      await new Promise((r) => setTimeout(r, 120));
      if (vor === wo()) return true;
    }
    return false;
  });
async function halte(s, taste, ms) {
  await s.keyboard.down(taste);
  await s.waitForTimeout(ms);
  await s.keyboard.up(taste);
  if (await s.evaluate(() => !!P.a.mikdash.camera.ich)) await steht(s);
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
  await halte(s, 'ArrowRight', 400);
  a = await auge(s);
  pruefe('Pfeil rechts dreht nach rechts', b.d - a.d > 0.4 && b.d - a.d < 1.4 && weg(a, b) < 0.1, [b.d, a.d]);

  await s.mouse.move(700, 400);
  await s.mouse.down();
  await s.mouse.move(800, 440, { steps: 4 });
  await s.mouse.up();
  await s.waitForTimeout(80);
  b = await auge(s);
  pruefe('Ziehen dreht das Bild mit der Hand', b.d > a.d + 0.05 && b.neige > a.neige + 0.02, [a, b]);
  pruefe('Ziehen bewegt niemanden', weg(a, b) < 0.1);
  await s.mouse.down();
  await s.mouse.move(800, 100000, { steps: 2 });
  await s.mouse.up();
  await s.waitForTimeout(80);
  pruefe('man schaut nicht über Kopf', Math.abs((await auge(s)).neige) <= 1.36);

  // Antippen: hingehen
  await stelle(s, 'Ezrat Naschim');
  a = await auge(s);
  await s.mouse.click(640, 560);
  await s.waitForTimeout(1500);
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
  await s.waitForTimeout(100);
  await s.evaluate(() => dispatchEvent(new Event('blur')));
  await s.waitForTimeout(250);
  a = await auge(s);
  await s.waitForTimeout(300);
  pruefe('kein Weiterlaufen nach dem Verlassen des Fensters', weg(a, await auge(s)) < 0.05);
  await s.keyboard.up('KeyW');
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
        const t0 = performance.now();
        requestAnimationFrame(function bild(t) {
          h.push([t, P.a.mikdash.camera.ich.auge[1]]);
          if (performance.now() - t0 < 6500) return requestAnimationFrame(bild);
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
  await s.waitForTimeout(400);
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
      async ([ort, d]) => {
        P.a.mikdash.fuss.stelle([...ort, d]);
        await new Promise((r) => setTimeout(r, 350));
        return document.querySelector('.bt-karte .ob-karte-titel').textContent;
      },
      [ort, d],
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
    await s.keyboard.down('ShiftLeft');
    await halte(s, 'KeyW', 7500);
    await s.keyboard.up('ShiftLeft');
    return auge(s);
  };
  a = await zumHeichal();
  pruefe('bei Tag durch das Tor in den Heichal', a.x < 92, a);
  await s.evaluate(() => {
    P.e.setDay('2026-06-10', 23);
    P.e.sim.running = false;
  });
  await s.waitForFunction(() => !P.a.mikdash.torOffen);
  await s.waitForTimeout(400);
  // Wer drinnen steht, wenn geschlossen wird, steht danach im Ulam und kommt fort.
  b = await auge(s);
  pruefe('beim Schließen hinaus in den Ulam', b.x > 96 && b.x < 106 && Math.abs(b.y - 67.5) < 4, b);
  pruefe('und es wird gesagt', /Tor des Heichal/.test(await s.locator('#toast').textContent()));
  await s.click('.bt-ort');
  pruefe('nachts im Ortsmenü geschlossen', /nachts geschlossen/.test(await eintrag(s, 'Im Heichal').textContent()));
  await s.keyboard.press('Escape');
  b = await zumHeichal();
  pruefe('nachts ist das Tor des Heichal zu', b.x > 93, b);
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
            t0 = performance.now();
          dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW', bubbles: true }));
          requestAnimationFrame(function bild() {
            h.push(P.a.mikdash.camera.ich.auge[1]);
            if (performance.now() - t0 < 2500) return requestAnimationFrame(bild);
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
  await s.waitForTimeout(400);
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
  await s.waitForTimeout(300);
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
  await s.waitForTimeout(900);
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
  await s.waitForTimeout(400);
  a = await auge(s);
  pruefe('rechts umsehen, während man geht', a.d < b.d - 0.1 && weg(a, b) > 0.5, [b, a]);
  await f('touchEnd', []);
  await s.waitForTimeout(300);
  a = await auge(s);
  await s.waitForTimeout(400);
  pruefe('losgelassen: man steht', weg(a, await auge(s)) < 0.05);
  await stelle(s, 'Ezrat Naschim');
  a = await auge(s);
  await s.touchscreen.tap(195, 520);
  await s.waitForTimeout(1500);
  b = await auge(s);
  pruefe('Antippen geht hin', weg(a, b) > 1.2, [a, b]);
}
/** Alles im Bild, nichts übereinander */
async function platz(s, pruefe) {
  await s.evaluate(() => document.querySelector('.bt-hinweis')?.click());
  await stelle(s, 'Ezrat Jisrael');
  await s.waitForTimeout(500);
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
await Promise.all(
  [0, 1].map(async (k) => {
    for (const [n, t] of liste.filter((_, i) => i % 2 === k)) await teil(n, t);
  }),
);
await browser.close();
console.log(`\nErleben: ${anzahl} Prüfungen, ${fehler} Fehler`);
process.exit(fehler ? 1 : 0);
