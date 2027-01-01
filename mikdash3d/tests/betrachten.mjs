// Prüft die Ansicht »Betrachten«: Vollbild auf PC, Telefon und im Querformat, höchstens acht Bedienelemente, jedes Menü,
// Dienst, Ort, Zeit, Musik, Dialog, Erklärkarte und den Wechsel zu »Klassisch« ohne Rückstände.
// Aufruf: npm run dev in einem Fenster, dann: node tests/betrachten.mjs
import { createRequire } from 'node:module';
import path from 'node:path';
const require = createRequire(import.meta.url);
let pw;
try {
  pw = require('playwright');
} catch {
  pw = require(path.join(process.env.NODE_PATH || '/opt/node22/lib/node_modules', 'playwright'));
}
const adresse = (ansicht) => {
  const u = new URL(process.env.URL_NEU || 'http://127.0.0.1:5199/');
  u.searchParams.set('ansicht', ansicht);
  return u.href;
};
const TELEFON = { hasTouch: true, isMobile: true };
const GERAETE = {
  PC: { viewport: { width: 1440, height: 900 } },
  Telefon: { viewport: { width: 390, height: 844 }, ...TELEFON },
  'Telefon quer': { viewport: { width: 844, height: 390 }, ...TELEFON },
  'kleines Telefon': { viewport: { width: 320, height: 568 }, ...TELEFON },
};
const browser = await pw.chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
let anzahl = 0,
  fehler = 0;
const pruefe = (name, ok, ist) => {
  anzahl++;
  if (ok) return console.log('ok   ', name);
  fehler++;
  console.log('FEHLT', name, ist === undefined ? '' : `→ ${JSON.stringify(ist)}`);
};
const gleich = (name, ist, soll) => pruefe(name, JSON.stringify(ist) === JSON.stringify(soll), { ist, soll });

// STUECK=1/2 und STUECK=2/2 teilen die Prüfung auf zwei Läufe auf, die zugleich laufen können.
const [STUECK, VON] = (process.env.STUECK || '1/1').split('/').map(Number);
let nummer = 0;
/** Neue Seite. Ohne bild wird nichts gezeichnet, nur gerechnet: So prüft es sich auch ohne Grafikkarte flott. */
async function teil(name, optionen, ablauf, { ansicht = 'betrachten', bild = false, hinweis = false } = {}) {
  if (process.env.NUR && !new RegExp(process.env.NUR).test(name)) return; // NUR=Muster: nur diese Teile
  if (nummer++ % VON !== STUECK - 1) return;
  const t0 = Date.now();
  const kontext = await browser.newContext(optionen),
    s = await kontext.newPage(),
    skript = [];
  s.setDefaultTimeout(15000);
  s.on('pageerror', (e) => skript.push(e.message));
  s.on('console', (m) => m.type() === 'error' && !/Failed to load|net::/.test(m.text()) && skript.push(m.text()));
  await s.addInitScript((hinweis) => {
    localStorage.setItem('minhal_3d_grafik', 'schnell');
    if (!hinweis) localStorage.setItem('minhal_3d_hinweis', 'gesehen');
  }, hinweis);
  if (!bild)
    await s.route('**/src/scene/three/renderer.js*', (r) =>
      r.fulfill({ contentType: 'text/javascript', body: 'export function starte() {}' }),
    );
  await s.goto(adresse(ansicht));
  await s.waitForFunction((a) => document.body.dataset.oberflaeche === a && globalThis.ritualReady, ansicht);
  await s.evaluate(async () => {
    const lade = (p) => import(`/src/${p}.js`);
    const [e, z, a, r, k, l, o, b] = await Promise.all(
      [
        ...['simulation/engine', 'simulation/zeit', 'mikdash/ansicht', 'oberflaechen/rahmen', 'ui/karte'],
        ...['data/orte', 'ui/raumpanel', 'mikdash/orte'],
      ].map(lade),
    );
    window.P = { m: await lade('scene/mesh3d'), e, z, a, r, k, l, o, b };
  });
  console.log(`\n${name}`);
  try {
    await ablauf(s);
  } catch (e) {
    pruefe(`${name}: Ablauf`, false, e.message.split('\n').slice(0, 3).join(' '));
  }
  gleich(`${name}: keine Skriptfehler`, skript, []);
  await kontext.close();
  console.log(`      (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
}
const FELD = '.ob-menue:not([inert]) .ob-menue-feld';
const eintrag = (s, text) => s.locator(`${FELD} .ob-eintrag`, { hasText: text }).first();
const stand = (s) =>
  s.evaluate(() => ({
    h: P.e.sim.h,
    laeuft: P.e.sim.running,
    tempo: P.e.sim.speed,
    blick: P.a.mikdash.blick,
    ort: P.a.mikdash.ort,
    thema: P.l.country.scope,
    raum: P.o.roomView,
  }));
/** Länger als der Takt der Oberfläche; auf langsamen Rechnern auch, bis jede Menübewegung zu Ende ist */
const ruhe = async (s) => {
  await s.waitForTimeout(350);
  await s.evaluate(async () => {
    const endlich = document.getAnimations().filter((a) => a.effect?.getComputedTiming().endTime !== Infinity);
    await Promise.all(endlich.map((a) => a.finished.catch(() => {})));
  });
};
/** Bedienelemente der Ansicht, die gerade zu sehen sind; die Erklärkarte zählt nicht. */
const elemente = (s) =>
  s.evaluate(() =>
    [...document.querySelectorAll('button, select, input, a[href]')]
      .filter((e) => e.checkVisibility({ visibilityProperty: true }) && !e.closest('.bt-karte, .ob-menue'))
      .map((e) => e.getAttribute('aria-label') || e.textContent),
  );
const imBild = (s) =>
  s.evaluate(() =>
    [...document.querySelectorAll('.bt .ob-knopf, .bt-fuss .ob-knopf, .bt-karte button, .ob-menue-feld')]
      .filter((e) => e.checkVisibility())
      .map((e) => [e.className, e.getBoundingClientRect()])
      .filter(([, r]) => r.left < 0 || r.top < 0 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5)
      .map(([k]) => k),
  );

async function vollbild(s, g) {
  const r = await s.evaluate(() => {
    const m = document.querySelector('.mapwrap').getBoundingClientRect(),
      c = document.getElementById('world');
    return {
      bild: [m.x, m.y, m.width, m.height],
      schirm: [0, 0, innerWidth, innerHeight],
      flaeche: [P.k.W, P.k.H, c.width / P.k.DPR, c.height / P.k.DPR],
      rollt: document.scrollingElement.scrollHeight > innerHeight || document.scrollingElement.scrollWidth > innerWidth,
      altes: [
        'header',
        '.left',
        '.right',
        'footer',
        '.maphead',
        '#musik',
        '.mapnote',
        '.legend',
        '#hint',
        '#mikdashinfo',
      ].filter((q) => document.querySelector(q).checkVisibility()),
    };
  });
  gleich(`${g}: das Bild füllt den Schirm`, r.bild, r.schirm);
  gleich(`${g}: die Zeichenfläche hat diese Größe`, r.flaeche, [...r.schirm.slice(2), ...r.schirm.slice(2)]);
  pruefe(`${g}: die Seite rollt nicht`, !r.rollt);
  gleich(`${g}: vom Alten ist nichts zu sehen`, r.altes, []);
}

for (const [g, optionen] of Object.entries(GERAETE))
  await teil(g, optionen, async (s) => {
    await vollbild(s, g);
    const e = await elemente(s);
    pruefe(`${g}: höchstens 8 Bedienelemente (${e.length})`, e.length >= 6 && e.length <= 8, e);
    pruefe(
      `${g}: jedes mit Namen`,
      e.every((n) => n.trim()),
      e,
    );
    gleich(`${g}: alles im Bild`, await imBild(s), []);
    const mitte = await s.evaluate(() => document.elementFromPoint(innerWidth / 2, innerHeight / 2).id);
    gleich(`${g}: die Bildmitte ist frei`, mitte, 'world');
    const flaechen = await s.evaluate(
      () =>
        [...document.querySelectorAll('.bt .ob-knopf, .bt-fuss .ob-knopf')]
          .filter((k) => k.checkVisibility())
          .map((k) => k.getBoundingClientRect())
          .filter((r) => r.width < 43.5 || r.height < 43.5).length,
    );
    gleich(`${g}: jeder Knopf mindestens 44 Punkte groß`, flaechen, 0);
    for (const [k, titel] of [
      ['.bt-links .ob-knopf >> nth=0', /Ansicht/],
      ['.bt-ort', /Ort/],
      ['.bt-dienst', /Dienste heute · \d+\. \S+ 57\d\d/],
      ['.bt-zeit', /Zeit/],
      ['.bt-musik', /Musik/],
      ['.bt-mehr', /Mehr/],
      ['.ob-karte-mehr', /Erklärung/],
    ]) {
      await s.click(k);
      await ruhe(s);
      const t = await s.locator(`${FELD} .ob-menue-titel`).allTextContents();
      pruefe(`${g}: Menü ${titel.source.slice(0, 13)} öffnet, nur eines offen`, t.length === 1 && titel.test(t[0]), t);
      const draussen = await imBild(s);
      if (draussen.length) gleich(`${g}: Menü ${t} liegt im Bild`, draussen, []);
      await s.keyboard.press('Escape');
      await ruhe(s);
    }
    gleich(`${g}: Esc schließt`, await s.locator(FELD).count(), 0);
  });

await teil('Drehen', GERAETE.Telefon, async (s) => {
  const weit = () => s.evaluate(() => Math.hypot(...P.m.scene3d.eye.map((v, i) => v - P.a.mikdash.camera.target[i])));
  const hoch = await weit();
  await s.setViewportSize({ width: 844, height: 390 });
  await ruhe(s);
  await vollbild(s, 'gedreht');
  gleich('gedreht: Fußleiste ist weg', await s.locator('.bt-fuss').isVisible(), false);
  const quer = await weit();
  pruefe(
    'hochkant steht die Kamera weiter weg, aber nicht für die volle Breite',
    hoch > quer * 1.3 && hoch < quer * 2.2,
    { quer, hoch },
  );
  await s.setViewportSize({ width: 390, height: 844 });
  await ruhe(s);
  await vollbild(s, 'zurückgedreht');
  gleich('zurückgedreht: vier Knöpfe unten', await s.locator('.bt-fuss .ob-knopf').count(), 4);
  gleich('zurückgedreht: Abstand wie vorher', await weit(), hoch);
});

await teil('Dienst', GERAETE.PC, async (s) => {
  const kamera = () =>
    s.evaluate(() => {
      const { distance, yaw, pitch } = P.a.mikdash.camera;
      return { distance, yaw, pitch };
    });
  const angekommen = () => s.waitForFunction(() => !P.a.mikdash.flug);
  await s.evaluate(() => {
    P.e.setDay('2026-06-10', 7);
    P.a.mikdash.szene = -1;
    P.z.setzeStufe(86400);
    P.z.setzeLauf(true);
  });
  await ruhe(s);
  await s.click('.bt-dienst');
  const zeilen = await s.locator(`${FELD} .ob-eintrag`).allTextContents();
  for (const w of ['erledigt', 'jetzt', 'als Nächstes'])
    pruefe(
      `Liste nennt »${w}«`,
      zeilen.some((z) => z.includes(`${w} · `)),
      zeilen,
    );
  await eintrag(s, 'Alle Dienste des Tages').click();
  gleich('alle Dienste des Tages', await s.locator(`${FELD} .ob-eintrag`).count(), 23);
  await eintrag(s, 'Haktarat Ketoret').click();
  await ruhe(s);
  let l = await stand(s);
  const h = await s.evaluate(() => P.e.events.find((e) => /^Haktarat/.test(e.title)).h);
  pruefe('Sprung zur richtigen Zeit', l.h >= h && l.h < h + 0.01, [l.h, h]);
  gleich('die Kamera fährt in den Hof, die Echtzeit läuft weiter', [l.blick, l.laeuft], ['asara', true]);
  await angekommen();
  pruefe('und zwar nah heran', (await kamera()).distance < 60, await kamera());
  await s.waitForFunction(() => P.e.events[P.a.mikdash.szene]?.title.startsWith('Haktarat'));
  pruefe('Szene, Knopf und Karte folgen', true);
  await s.waitForFunction(() => /Ketoret/.test(document.querySelector('.bt-dienst').textContent));
  await s.waitForFunction(() => /Ketoret/.test(document.querySelector('.ob-karte-titel').textContent));

  // Der Dienst zieht ins Heichal: Die Kamera geht mit, solange niemand sie selbst bewegt hat.
  const spaeter = (sek) =>
    s.evaluate((sek) => (P.e.sim.h = P.e.events.find((e) => /^Haktarat/.test(e.title)).h + sek / 3600), sek);
  await angekommen();
  await spaeter(70);
  await s.waitForFunction(() => P.a.mikdash.blick === 'innen');
  pruefe('die Kamera geht mit ins Heichal', true);
  await s.click('.bt-dienst');
  await eintrag(s, 'Haktarat Ketoret').click();
  await angekommen();
  await ruhe(s);
  await s.mouse.move(700, 500);
  await s.mouse.down();
  await s.mouse.move(790, 500, { steps: 4 });
  await s.mouse.up();
  const selbst = await kamera();
  await spaeter(70);
  await ruhe(s);
  await ruhe(s);
  gleich('wer selbst dreht, wird nicht zurückgeholt', [(await stand(s)).blick, await kamera()], ['asara', selbst]);
  await spaeter(3600 * 0.5);
  await ruhe(s);
  gleich('auch nicht beim nächsten Dienst', await kamera(), selbst);

  for (const [name, stufe, an, soll] of [
    ['aus dem Tageslauf', 60, true, 86400],
    ['aus »Beobachten«', 180, true, 86400],
    ['angehalten', 86400, false, 86400],
    ['angehalten in »Ruhig«', 8640, false, 86400],
    ['aus »Ruhig«', 8640, true, 8640],
  ]) {
    await s.evaluate(([stufe, an]) => (P.z.setzeStufe(stufe), P.z.setzeLauf(an)), [stufe, an]);
    await s.click('.bt-dienst');
    await eintrag(s, 'Alle Dienste des Tages').click();
    await eintrag(s, 'Birkat Kohanim').click();
    await ruhe(s);
    l = await stand(s);
    const b = await s.evaluate(() => P.e.events.find((e) => /^Birkat/.test(e.title)).h);
    pruefe(`Dienst gewählt ${name}: die Zeit läuft`, l.laeuft && l.tempo === soll && l.h >= b && l.h < b + 0.01, l);
  }
  pruefe('die Karte erklärt den Dienst', /Birkat/.test(await s.locator('.ob-karte-titel').textContent()));

  await s.evaluate(() => P.z.setzeStufe(86400));
  await s.click('.bt-dienst');
  await eintrag(s, 'Dienst folgen').click();
  gleich('Schalter »Dienst folgen« an', await eintrag(s, 'Dienst folgen').getAttribute('aria-checked'), 'true');
  await s.keyboard.press('Escape');
  await s.evaluate(() => (P.z.setzeLauf(true), P.z.naechsterDienst(), (P.a.mikdash.szene = -1)));
  await s.waitForFunction((v) => P.a.mikdash.camera.yaw !== v, (await kamera()).yaw);
  pruefe('die Kamera geht mit', true);
  await s.click('.bt-dienst');
  await eintrag(s, 'Festtage').click();
  await eintrag(s, 'Jom Kippur').click();
  await ruhe(s);
  gleich('Festtag', await s.evaluate(() => P.e.plan.fest.code.includes('yk')), true);
  l = await stand(s);
  gleich('am Festtag läuft die Zeit in Echtzeit', [l.laeuft, l.tempo], [true, 86400]);
  pruefe(
    'Meldung ist zu sehen',
    await s.evaluate(() => {
      const t = document.getElementById('toast');
      const r = t.getBoundingClientRect();
      return (
        t.checkVisibility() &&
        +t.style.opacity === 1 &&
        +getComputedStyle(t).zIndex > +getComputedStyle(document.querySelector('.bt')).zIndex &&
        !t.closest('.mapwrap') &&
        r.top > 40 &&
        r.right < innerWidth &&
        /Jom Kippur/.test(t.textContent)
      );
    }),
  );
  await s.click('.bt-dienst');
  await eintrag(s, 'Festtage').click();
  await eintrag(s, 'Kalender öffnen').click();
  gleich('Kalender offen', await s.locator('#modal').evaluate((d) => d.open), true);
  await s.click('#close');
});

await teil('Ort der Welt', GERAETE.Telefon, async (s) => {
  const laeuft = () => s.evaluate(() => [document.body.dataset.oberflaeche, !!document.querySelector('.ort')]);
  const wege = [
    ['Ort-Menü', async () => (await s.click('.bt-ort'), await eintrag(s, 'Even HaSchetija').click())],
    [
      'Alle Orte',
      async () => {
        await s.click('.bt-ort');
        await eintrag(s, 'Alle Orte').click();
        await eintrag(s, 'Kodesch HaKodaschim').click();
      },
    ],
    [
      'Ansicht-Menü',
      async () => (await s.locator('.bt .ob-knopf').first().click(), await eintrag(s, 'Ort der Welt').click()),
    ],
  ];
  for (const [name, geh] of wege) {
    await geh();
    gleich(`${name} öffnet »Ort der Welt«`, await laeuft(), ['ort', true]);
    gleich(`${name}: von »Betrachten« bleibt nichts`, await s.locator('.bt, .bt-fuss').count(), 0);
    await s.locator('.ort-leiste button').first().click();
    await eintrag(s, 'Betrachten').click();
    gleich(`${name}: und zurück`, await laeuft(), ['betrachten', false]);
    await s.waitForSelector('.bt-ort');
  }
});

await teil('Ort', GERAETE.Telefon, async (s) => {
  await s.click('.bt-ort');
  await eintrag(s, 'Misbeach').click();
  gleich('Blick', (await stand(s)).blick, 'altar');
  await s.click('.bt-ort');
  gleich('gewählter Blick ist gekennzeichnet', await eintrag(s, 'Misbeach').getAttribute('aria-checked'), 'true');
  await eintrag(s, 'Alle Orte').click();
  await eintrag(s, 'Kijor').click();
  await s.waitForFunction(() => /Kijor/.test(document.querySelector('.ob-karte').textContent));
  gleich('Ort', (await stand(s)).ort, 'kijor');
  await s.click('.bt-ort');
  await eintrag(s, 'Mikwen').click();
  await eintrag(s, 'Dach der Parwa').click();
  await s.waitForFunction(() => /Dach der Parwa/.test(document.querySelector('.ob-karte').textContent));
  gleich('Mikwe', (await stand(s)).ort, 'mikwe-parwa');
  await s.click('.bt-ort');
  await eintrag(s, 'Vogelperspektive').click();
  gleich('Vogelperspektive', await s.evaluate(() => P.a.mikdash.camera.bird), true);
  await eintrag(s, 'Rundfahrt').click();
  gleich('Rundfahrt', await s.evaluate(() => P.a.mikdash.camera.orbit), true);
  await eintrag(s, 'Bild ausrichten').click();
  gleich('Bild ausrichten', await s.evaluate(() => [P.a.mikdash.camera.bird, P.a.mikdash.camera.orbit]), [
    false,
    false,
  ]);
  await s.click('.bt-ort');
  await eintrag(s, 'Kammern von innen').click();
  await s.locator('.bt-tafel [data-room=moked]').click();
  gleich('die Tafel schließt mit der Wahl', await s.locator('.bt-tafel').count(), 0);
  await ruhe(s);
  gleich('Kammer', (await stand(s)).raum, 'moked');
  await s.waitForFunction(() => /HaMoked/.test(document.querySelector('.ob-karte').textContent));
  const e = await elemente(s);
  pruefe(`in der Kammer höchstens 8 Bedienelemente (${e.length})`, e.length <= 8, e);
  await s.click('.bt-zurueck');
  await ruhe(s);
  const l = await stand(s);
  gleich('zurück im Mikdash', [l.raum, l.thema], [null, 'mikdash']);
  await s.click('.bt-klappe');
  gleich('Karte zugeklappt', await s.locator('.ob-karte-text').isVisible(), false);
  await s.evaluate(() => P.a.zeigeMikdashOrt('altar'));
  await ruhe(s);
  gleich('Antippen im Bild öffnet die Karte', await s.locator('.ob-karte-text').isVisible(), true);
});

await teil('Zeit', GERAETE.PC, async (s) => {
  await s.click('.bt-zeit');
  for (const [name, tempo] of [
    ['Ruhig', 8640],
    ['Tageslauf', 60],
    ['Jahresüberblick', 0.8],
    ['Echtzeit', 86400],
  ]) {
    await eintrag(s, name).click();
    const l = await stand(s);
    const an = await s.locator(`${FELD} [role=radio][aria-checked=true]`).allTextContents();
    pruefe(`Stufe ${name}`, l.tempo === tempo && l.laeuft && an.length === 1 && an[0].startsWith(name), [l, an]);
  }
  await s.click('.bt-rundknopf');
  await ruhe(s);
  gleich('Anhalten', [(await stand(s)).laeuft, await s.locator('.bt-stufe').textContent()], [false, 'Angehalten']);
  await s.click('.bt-rundknopf');
  gleich('Weiter', (await stand(s)).laeuft, true);
  await s.locator('.bt-tagregler').fill('600');
  const h = (await stand(s)).h;
  pruefe('Regler', h >= 10 && h < 10.01, h);
  await eintrag(s, 'Zum nächsten Dienst').click();
  const n = await s.evaluate(() => P.e.events.some((e) => P.e.sim.h - e.h >= 0 && P.e.sim.h - e.h < 0.002));
  pruefe('Zum nächsten Dienst', n);
  await s.evaluate(() => P.z.setzeStufe(60));
  await s.click('.bt-zeit');
  await eintrag(s, 'Zum nächsten Dienst').click();
  const nd = await stand(s);
  gleich('aus dem Zeitraffer geht es dort in Echtzeit weiter', [nd.laeuft, nd.tempo], [true, 86400]);
  await s.click('.bt-zeit');
  await eintrag(s, 'Jetzt in Jerusalem').click();
  gleich('Jetzt in Jerusalem läuft mit', await s.evaluate(() => P.z.mitlaufend()), true);
  pruefe('und wird angezeigt', (await eintrag(s, 'Jetzt in Jerusalem').textContent()).includes('läuft mit'));
  const uhr = () => s.locator('.bt-uhr').textContent();
  const a = await uhr();
  await s.waitForTimeout(1500);
  const b = await uhr();
  pruefe('der Knopf zeigt die laufende Uhrzeit', /^\d\d:\d\d:\d\d$/.test(a) && a !== b, [a, b]);
});

await teil('Musik und Mehr', GERAETE.PC, async (s) => {
  const knopf = s.locator('.bt-musik');
  gleich('Musik aus', await knopf.getAttribute('aria-label'), 'Musik: aus');
  await s.evaluate(async () => {
    const { MUSIK } = await import('/src/ui/musik.js');
    let pause = true;
    Object.defineProperty(MUSIK.ton, 'paused', { get: () => pause });
    MUSIK.ton.play = async () => void (pause = false);
    MUSIK.ton.pause = () => void (pause = true);
  });
  await knopf.click();
  for (const id of ['musikan', 'musikweiter', 'musiklaut', 'musikart'])
    pruefe(`#${id} im Menü`, await s.locator(`${FELD} #${id}`).isVisible());
  await s.click('#musikan');
  await ruhe(s);
  gleich('Knopf zeigt: Musik läuft', await knopf.getAttribute('aria-label'), 'Musik: läuft');
  pruefe('Verweis zum Lied', await s.locator(`${FELD} #musikseite`).isVisible());
  await s.click('#musikan');
  await ruhe(s);
  gleich('und wieder aus', await knopf.getAttribute('aria-label'), 'Musik: aus');

  await s.click('.bt-mehr');
  await eintrag(s, 'Heichal öffnen').click();
  gleich('Heichal öffnen', await s.evaluate(() => P.a.mikdash.schnitt), true);
  await eintrag(s, 'Heichal öffnen').click();
  await eintrag(s, 'Ortsnamen').click();
  gleich('Ortsnamen aus', await s.evaluate(() => P.k.view.labels), false);
  await eintrag(s, 'Ortsnamen').click();
  await eintrag(s, 'Lage der Kammern').click();
  await eintrag(s, 'Rambam').click();
  gleich('Kammern nach Rambam', await s.evaluate(() => P.a.mikdash.kammern), 'rambam');
  await s.click('.bt-mehr');
  await eintrag(s, 'Grafikqualität').click();
  gleich('Grafikstufen', await s.locator(`${FELD} [role=menuitemradio]`).count(), 5);
  await s.keyboard.press('Escape');
  await s.click('.bt-mehr');
  const laden = s.waitForEvent('download');
  await eintrag(s, 'Sicherung').click();
  await s.click('.bt-tafel #export');
  pruefe('Sicherung speichern', /\.json$/.test((await laden).suggestedFilename()));
  await s.keyboard.press('Escape');
  for (const [text, titel] of [
    ['Anleitung', /Anleitung/],
    ['Maße, Quellen', /Maße/],
    ['Jahresbilanz', /Jahresbilanz/],
  ]) {
    await s.click('.bt-mehr');
    await eintrag(s, text).click();
    const d = await s.locator('#modal').evaluate((d) => {
      const r = d.getBoundingClientRect(),
        farbe = (f) =>
          f
            .match(/\d+/g)
            .slice(0, 3)
            .reduce((a, b, i) => a + b * [0.3, 0.59, 0.11][i], 0),
        st = getComputedStyle(d);
      return {
        offen: d.open,
        titel: document.getElementById('modaltitle').textContent,
        drin: r.top >= 0 && r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight,
        schrift: parseFloat(st.fontSize),
        abstand: Math.abs(farbe(st.color) - farbe(st.backgroundColor)),
      };
    });
    pruefe(
      `Dialog ${text}: im Bild und lesbar`,
      d.offen && titel.test(d.titel) && d.drin && d.schrift >= 15 && d.abstand > 140,
      d,
    );
    await s.click('#close');
  }
  await s.click('.bt-mehr');
  gleich('kein Umweg über »Klassisch«', await eintrag(s, 'Alle Themen').count(), 0);
});

await teil(
  'Tastatur und Hinweis',
  GERAETE.PC,
  async (s) => {
    gleich('Hinweis beim ersten Besuch', await s.locator('.bt-hinweis').isVisible(), true);
    const e = await elemente(s);
    pruefe(`mit Hinweis höchstens 8 Bedienelemente (${e.length})`, e.length <= 8, e);
    await s.click('.bt-hinweis');
    gleich('weggetippt', await s.locator('.bt-hinweis').count(), 0);
    await s.evaluate(() => (P.r.wechsle('klassisch'), P.r.wechsle('betrachten')));
    gleich('und kommt nicht wieder', await s.locator('.bt-hinweis').count(), 0);
    await s.evaluate(() => document.activeElement.blur());
    await s.keyboard.press('Tab');
    await s.keyboard.press('Tab');
    pruefe('Tab erreicht die Leiste', await s.evaluate(() => document.activeElement.matches('.bt-ort')));
    await s.keyboard.press('ArrowDown');
    await s.keyboard.press('Home');
    await s.keyboard.press('Enter');
    await ruhe(s);
    gleich('Ort mit der Tastatur gewählt', (await stand(s)).blick, 'gesamt');
    pruefe('Fokus zurück am Knopf', await s.evaluate(() => document.activeElement.matches('.bt-ort')));
    const vorher = await s.evaluate(() => P.a.mikdash.camera.yaw);
    await s.mouse.move(700, 450);
    await s.mouse.down();
    await s.mouse.move(800, 450, { steps: 3 });
    await s.mouse.up();
    pruefe('Ziehen dreht das Bild', (await s.evaluate(() => P.a.mikdash.camera.yaw)) !== vorher);
  },
  { hinweis: true },
);

for (const [g, thema] of [
  ['PC', 'mikdash'],
  ['PC', 'land'],
  ['Telefon', 'mikdash'],
])
  await teil(
    `Hin und her · ${g} · ${thema}`,
    GERAETE[g],
    async (s) => {
      // Alles anhalten, was sich von selbst bewegt; danach muss die klassische Seite bis auf den Bildpunkt gleich sein.
      await s.evaluate(async (thema) => {
        if (thema !== 'mikdash') (await import('/src/ui/land.js')).setCountryScope(thema);
        P.e.setDay('2026-06-10', 9);
        P.z.setzeLauf(false);
        document.getElementById('timeline').scrollLeft = 120;
        document.getElementById('roomlist').scrollTop = 90;
        window.scrollTo(0, 260);
      }, thema);
      await s.waitForTimeout(1200);
      await s.evaluate(() => (window.requestAnimationFrame = () => 0));
      await ruhe(s);
      const abdruck = async () => {
        // style="" hinterlässt das Bildschirmfoto selbst an Eingabefeldern.
        // Die Zeichenflächen bleiben leer, weil keine Bilder mehr gerechnet werden; verglichen wird die Seite.
        const seite = await s.evaluate(() => {
          for (const c of document.querySelectorAll('.mapwrap canvas')) c.style.opacity = 0;
          return {
            html: document.documentElement.outerHTML.replace(/<style[\s\S]*?<\/style>| style=""/g, ''),
            rollt: [
              scrollY,
              document.getElementById('timeline').scrollLeft,
              document.getElementById('roomlist').scrollTop,
            ],
            kamera: JSON.stringify(P.a.mikdash.camera, (_, v) => (typeof v === 'number' ? +v.toFixed(6) : v)),
            thema: P.l.country.scope,
            ansicht: JSON.stringify(P.k.view),
            flaeche: [P.k.W, P.k.H],
          };
        });
        return seite;
      };
      const bild = async () => (await s.screenshot()).toString('base64');
      // Beim zweiten Zeichnen rundet der Browser manche Ecken etwas anders als beim ersten, auch ganz ohne Wechsel. Darum wird
      // die Seite vor dem ersten Bild einmal aus- und eingeblendet: Verglichen werden zwei neu gezeichnete Seiten.
      const verdeckt = await s.evaluateHandle(() => {
        const [zeit, raeume] = ['timeline', 'roomlist'].map((id) => document.getElementById(id)),
          stand = [document.body.getAttribute('style'), scrollY, zeit.scrollLeft, raeume.scrollTop];
        document.body.style.display = 'none';
        return stand;
      });
      await s.screenshot();
      await s.evaluate(([stil, y, links, oben]) => {
        if (stil === null) document.body.removeAttribute('style');
        else document.body.setAttribute('style', stil);
        scrollTo(0, y);
        document.getElementById('timeline').scrollLeft = links;
        document.getElementById('roomlist').scrollTop = oben;
      }, verdeckt);
      await ruhe(s);
      await s.mouse.move(2, 2);
      const vorher = await abdruck(),
        bildVorher = await bild();
      for (let i = 0; i < 5; i++) {
        await s.evaluate(() => P.r.wechsle('betrachten'));
        if (i === 1) {
          // Auch mit offenem Menü und umgezogener Musiksteuerung muss alles an seinen Platz zurück.
          await s.click('.bt-musik');
          await ruhe(s);
        }
        if (i === 0) await vollbild(s, 'Betrachten');
        await s.evaluate(() => P.r.wechsle('klassisch'));
      }
      await ruhe(s);
      await s.mouse.move(2, 2);
      await ruhe(s);
      const nachher = await abdruck();
      for (const k of Object.keys(vorher)) {
        if (vorher[k] === nachher[k] || typeof vorher[k] !== 'string')
          gleich(`nach 5 Wechseln gleich: ${k}`, nachher[k], vorher[k]);
        else {
          let i = 0;
          while (vorher[k][i] === nachher[k][i]) i++;
          pruefe(`nach 5 Wechseln gleich: ${k}`, false, [
            vorher[k].slice(Math.max(0, i - 80), i + 80),
            nachher[k].slice(Math.max(0, i - 80), i + 80),
          ]);
        }
      }
      // Gegenprobe: Auch wenn man die Seite ohne Wechsel nur aus- und wieder einblendet, zeichnet der Browser einzelne
      // Punkte an runden Ecken neu, meist um höchstens zehn von 256 Stufen anders, einzelne Eckpunkte
      // auch stärker (gesehen: 23, nur im Blau). Verändert heißt: mehr als zwölf Stufen, und ein Nachbarpunkt ist es auch.
      // Was nach dem Wechsel wirklich übrig bliebe, ein Rand, ein Wort, eine Farbe, trifft immer auch Nachbarn.
      const anders = await s.evaluate(
        async (bilder) => {
          const [a, b] = await Promise.all(
            bilder.map(async (b64) => {
              const b = await createImageBitmap(await (await fetch(`data:image/png;base64,${b64}`)).blob()),
                c = new OffscreenCanvas(b.width, b.height).getContext('2d');
              c.drawImage(b, 0, 0);
              return c.getImageData(0, 0, b.width, b.height).data;
            }),
          );
          if (a.length !== b.length) return 'andere Größe';
          const wo = []; // [x, y, Kanal, vorher, nachher], damit im Protokoll steht, was sich geändert hat
          a.forEach((v, i) => {
            const p = i >> 2;
            if (Math.abs(v - b[i]) > 12) wo.push([p % innerWidth, Math.floor(p / innerWidth), i % 4, v, b[i]]);
          });
          const weit = new Set(wo.map(([x, y]) => `${x}|${y}`)),
            echt = wo.filter(([x, y]) =>
              [-1, 0, 1].some((u) => [-1, 0, 1].some((v) => (u || v) && weit.has(`${x + u}|${y + v}`))),
            );
          const unter = (([x, y] = []) => (x === undefined ? '' : document.elementFromPoint(x, y)?.outerHTML.slice(0, 120)))(echt[0]); // prettier-ignore
          return echt.length ? { zahl: echt.length, unter, wo: echt.slice(0, 12) } : 0;
        },
        [bildVorher, await bild()],
      );
      gleich('nach 5 Wechseln gleich: jeder Bildpunkt', anders, 0);
      gleich('keine Rückstände', await s.locator('.bt, .bt-fuss, .bt-karte, .ob-menue').count(), 0);
    },
    { ansicht: 'klassisch' },
  );

await teil(
  'Mit 3D-Bild',
  GERAETE.Telefon,
  async (s) => {
    await s.evaluate(async () => {
      const { DREI } = await import('/src/scene/mesh3d.js');
      while (!DREI.renderer?.bereit) await new Promise((r) => setTimeout(r, 100));
      await DREI.renderer.bereit;
    });
    await s.waitForTimeout(2500);
    const r = await s.evaluate(() => {
      const c = document.getElementById('world3d'),
        k = c.getBoundingClientRect();
      return {
        da: c.checkVisibility(),
        seiten: +(c.width / c.height).toFixed(2),
        soll: +(innerWidth / innerHeight).toFixed(2),
        k: [k.width, k.height],
      };
    });
    pruefe(
      'das 3D-Bild füllt den Schirm unverzerrt',
      r.da && Math.abs(r.seiten - r.soll) < 0.02 && r.k[0] === 390 && r.k[1] === 844,
      r,
    );
  },
  { bild: true },
);

/** Wartet, bis ein Flug begonnen hätte und keiner mehr unterwegs ist, auch wenn das Zeichnen lange dauert. */
const angekommen = async (s) => {
  await s.evaluate(() => (P.still = performance.now()));
  await s.waitForFunction(() => !P.a.mikdash.flug && performance.now() - P.still > 1500, null, { timeout: 150000 }); // der erste Aufbau dauert auf GitHub allein schon fast eine Minute
};
// Die Handelnden stehen groß genug im freien Teil des Bildes, nicht unter Leiste oder Karte und nicht hinter Mauern.
for (const g of ['PC', 'Telefon', 'Telefon quer'])
  await teil(
    `Dienste im Bild · ${g}`,
    GERAETE[g],
    async (s) => {
      await s.evaluate(async () => {
        const { DREI } = await import('/src/scene/mesh3d.js');
        while (!DREI.renderer?.bereit) await new Promise((r) => setTimeout(r, 100));
        await DREI.renderer.bereit;
        // Geprüft werden Lage und Sichtlinien, keine Bildpunkte: Ohne Ausmalen sind es viel mehr Bilder je Flug.
        DREI.renderer.r.render = () => {};
        P.e.setDay('2026-06-10', 5);
        P.z.setzeStufe(86400);
        P.z.setzeLauf(true);
        P.s = await import('/src/oberflaechen/betrachten/szene.js');
        const { grosseFlaechen, verdeckt } = await import('/src/mikdash/verdeckung.js');
        let mesh, flaechen;
        P.frei = (nach) => {
          if (mesh !== P.m.scene3d.mesh) flaechen = grosseFlaechen((mesh = P.m.scene3d.mesh).vertices);
          return !verdeckt(flaechen, P.m.scene3d.eye, nach);
        };
        // Im Flug darf keine Mauer dicht vor der Kamera stehen, sonst fliegt sie hindurch.
        P.wand = 0;
        P.fluege = new Set();
        const imFlug = () => {
          const f = P.a.mikdash.flug,
            { eye } = P.m.scene3d,
            { target } = P.m.orbit3();
          if (f) P.still = performance.now();
          if (f?.u > 0) {
            P.fluege.add(f);
            const l = Math.hypot(...target.map((v, i) => v - eye[i]));
            if (!P.frei(eye.map((v, i) => v + ((target[i] - v) * 14) / l))) P.wand++;
          }
          requestAnimationFrame(imFlug);
        };
        imFlug();
      });
      for (const [name, titel, von, bis, mindestens, sekunden = [20, 60]] of [
        ['Terumat HaDeschen', 'Terumat HaDeshen', 3500, 3500, 1],
        ['Schechitat HaTamid', '^Shechitat HaTamid', 3540, 3550, 4, [20, 110]],
        ['Wurf Nordost und Südwest', '^Shechitat HaTamid', 3541, 3541, 1, [51, 83]],
        ['Haktarat Ketoret', '^Haktarat Ketoret', 3481, 3486, 1],
        ['Birkat Kohanim', '^Birkat Kohanim', 3460, 3499, 6],
        ['Schir schel Jom', 'Shir shel Yom', 3000, 3031, 8],
      ])
        for (const sek of sekunden) {
          await s.evaluate(
            ([titel, sek, erste]) => {
              if (sek === erste) P.s.zeigeDienst(P.e.events.findIndex((e) => new RegExp(titel).test(e.title)));
              P.e.sim.h = P.e.events.find((e) => new RegExp(titel).test(e.title)).h + sek / 3600;
              P.z.setzeLauf(false); // genau diesen Augenblick ansehen, auch wenn das Zeichnen lange dauert
            },
            [titel, sek, sekunden[0]],
          );
          await angekommen(s);
          const r = await s.evaluate(
            ([von, bis]) => {
              const { scene3d, project3 } = P.m,
                hoch = 0.02 * innerHeight,
                leute = scene3d.dynamic.agenten.filter((a) => a.id >= von && a.id <= bis);
              const frei = leute.filter((a) => {
                const fuss = project3([a.x, a.z, a.y]),
                  kopf = project3([a.x, a.z + 3.4, a.y]);
                if (!(fuss?.w > 0) || !kopf || fuss.y - kopf.y < hoch * 2) return false;
                if (kopf.x < 8 || kopf.x > innerWidth - 8 || kopf.y < 4 || fuss.y > innerHeight - 4) return false;
                if (document.elementFromPoint(kopf.x, (kopf.y + fuss.y) / 2)?.id !== 'world') return false;
                return P.frei([a.x, a.z + 2.6, a.y]);
              });
              return [leute.length, frei.length];
            },
            [von, bis],
          );
          pruefe(`${g} · ${name} nach ${sek} s: ${r[1]} von ${r[0]} deutlich im freien Bild`, r[1] >= mindestens, r);
        }
      // Alle Dienste mit Ortswechsel: erst zum Beginn, dann von Station zu Station.
      const wege = await s.evaluate(async () => {
        const { stationen } = await import('/src/oberflaechen/betrachten/dienstblicke.js');
        return P.e.events.flatMap((e, i) => {
          const ab = stationen(e, P.s.blickZum(e)).map((x) => x.ab);
          return ab.length > 1 ? [[i, e.title, ab]] : [];
        });
      });
      for (const [i, titel, ab] of wege) {
        await s.evaluate((i) => (P.s.zeigeDienst(i), P.z.setzeLauf(false)), i);
        // Die Menora-Dienste beginnen im Menü erst im Heichal. Den ganzen Weg fährt »Dienst folgen«, also von dort aus prüfen.
        if (await s.evaluate((i) => P.e.sim.h > P.e.events[i].h, i)) {
          await angekommen(s);
          await s.evaluate((i) => {
            P.e.sim.h = P.e.events[i].h + 0.5 / 3600;
            P.s.zeigeSofort();
            Object.assign(P.s.folge, { an: true, szene: -1 });
          }, i);
          await s.waitForFunction((i) => P.s.folge.szene === i, i);
          await s.evaluate(() => (P.s.folge.an = false));
        }
        for (const sek of ab) {
          await s.evaluate(([i, sek]) => (P.e.sim.h = P.e.events[i].h + (sek + 0.5) / 3600), [i, sek]);
          await angekommen(s);
          if (!sek) await s.evaluate(() => ((P.wand = 0), P.fluege.clear())); // der erste Flug kommt von irgendwo her
        }
        gleich(
          `${g} · ${titel.slice(0, 40)}: kein Flug durch eine Mauer`,
          await s.evaluate(() => [P.fluege.size, P.wand]),
          [ab.length - 1, 0],
        );
      }
    },
    { bild: true },
  );

await browser.close();
console.log(`\n${anzahl} Prüfungen, ${fehler} Fehler`);
process.exit(fehler ? 1 : 0);
