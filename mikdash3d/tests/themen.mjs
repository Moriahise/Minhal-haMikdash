// Prüft, dass »Betrachten« alles kann, was die klassische Seite kann: Sammelt alle Bedienelemente aus index.html und aus
// den Teilen, die sie zur Laufzeit erzeugen, verlangt für jedes einen Eintrag in zuordnung.mjs und geht dessen Weg im
// Browser, auf PC, Telefon und quer. Mehr als drei Schritte sind ein Fehler. Dazu Bild und Leiste in jedem Thema, jede
// Tafel und der Wechsel zu »Klassisch« mit allem, was dabei ausgeliehen war.
// Aufruf: npm run dev in einem Fenster, dann: node tests/themen.mjs [PC|Telefon|quer [Teil einer Kennung]]
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { ZUORDNUNG } from './zuordnung.mjs';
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
  quer: { viewport: { width: 844, height: 390 }, ...TELEFON },
};
const THEMEN = 'mikdash jerusalem land bikkurim moon tithes firstborn pidyon refuge eglah para'.split(' ');
const HOECHSTENS = 3;
let anzahl = 0,
  fehler = 0;
const pruefe = (name, ok, ist) => {
  anzahl++;
  if (ok) return console.log('ok   ', name);
  fehler++;
  console.log('FEHLT', name, ist === undefined ? '' : `→ ${JSON.stringify(ist)}`);
};
const gleich = (name, ist, soll) => pruefe(name, JSON.stringify(ist) === JSON.stringify(soll), { ist, soll });

// ---- Bestandsliste ----

const wurzel = path.join(import.meta.dirname, '..');
const DATEN =
  'scope|landscape|room|step|month|date|fixture|city|species|mikdashblick|bik-origin|tithe-origin|para-step';
/** Kennung eines Elements im Quelltext: id, data-Attribut (mit festem Wert, wenn es einen hat) oder tag@datei */
function kennung(tag, attribute, datei) {
  const id = attribute.match(/(?:^|\s)id="([\w-]+)"/)?.[1];
  if (id) return `#${id}`;
  const d = attribute.match(new RegExp(`(?:^|\\s)data-(${DATEN})="([\\w-]*)`)) ?? attribute.match(/\sdata-([\w-]+)=/);
  return d ? `[data-${d[1]}${d[2] ? `=${d[2]}` : ''}]` : `${tag}@${datei}`;
}
function quellen(ordner) {
  return fs.readdirSync(path.join(wurzel, ordner), { withFileTypes: true }).flatMap((e) => {
    const p = `${ordner}/${e.name}`;
    if (e.isDirectory()) return p === 'src/oberflaechen' ? [] : quellen(p); // die neuen Ansichten sind das Ziel
    return p.endsWith('.js') && p !== 'src/messen.js' ? [p] : [];
  });
}
const bestand = new Map(); // Kennung → Datei
for (const datei of ['index.html', ...quellen('src')]) {
  const text = fs.readFileSync(path.join(wurzel, datei), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
  for (const [, tag, attribute] of text.matchAll(/<(button|select|input|textarea|a|summary)\b((?:=>|[^>])*)>/g))
    bestand.set(kennung(tag, attribute, datei), datei);
  for (const [, tag] of text.matchAll(/createElement\(\s*['"`](button|select|input|textarea|a|summary)['"`]/g))
    bestand.set(`${tag}@${datei}`, datei);
}
/** Erzeugte Listen dürfen unter dem Attribut allein stehen, feste Knöpfe in index.html brauchen ihren eigenen Eintrag. */
const eintragZu = (k, datei) =>
  ZUORDNUNG[k] ? k : datei !== 'index.html' && ZUORDNUNG[k.replace(/=.*\]$/, ']')] ? k.replace(/=.*\]$/, ']') : null;

console.log(`Bestand: ${bestand.size} Kennungen`);
pruefe('die Sammlung greift', bestand.size > 130 && bestand.has('#gotoYK') && bestand.has('[data-date]'), bestand.size);
gleich(
  'jedes Bedienelement steht in der Zuordnung',
  [...bestand].filter(([k, d]) => !eintragZu(k, d)).map(([k, d]) => `${k} (${d})`),
  [],
);
const gebraucht = new Set([...bestand].map(([k, d]) => eintragZu(k, d)));
gleich(
  'keine Zuordnung ohne Element',
  Object.keys(ZUORDNUNG).filter((k) => !gebraucht.has(k)),
  [],
);
gleich(
  'jede Ausnahme hat einen Grund',
  Object.entries(ZUORDNUNG)
    .filter(([, z]) => (z.weg ? 'statt' in z && !z.statt : !(z.entfällt || (z.geste && z.statt))))
    .map(([k]) => k),
  [],
);
/** Auswählen heißt öffnen und wählen, also zwei Schritte; Eintippen und Regler ziehen zählt nicht. */
const kosten = (schritt) => (schritt.endsWith('=*') ? 2 : schritt.includes('⌨') ? 0 : 1);
const schritte = (z) => (z.geste ? 1 : z.weg.reduce((n, s) => n + kosten(s), 0));

// ---- Browser ----

const browser = await pw.chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
async function seite(optionen, ansicht) {
  const kontext = await browser.newContext(optionen),
    s = await kontext.newPage();
  s.skript = [];
  s.setDefaultTimeout(6000);
  s.on('pageerror', (e) => s.skript.push(e.message));
  s.on('console', (m) => m.type() === 'error' && !/Failed to load|net::/.test(m.text()) && s.skript.push(m.text()));
  await s.addInitScript(() => {
    localStorage.setItem('minhal_3d_grafik', 'schnell');
    localStorage.setItem('minhal_3d_hinweis', 'gesehen');
    // Wer hat den Klick oder die Änderung wirklich bekommen?
    window.TREFFER = [];
    for (const art of ['click', 'change'])
      document.addEventListener(
        art,
        (e) => {
          const el = e.target.closest?.('button, select, input, a, summary');
          if (!el) return;
          if (el.id) window.TREFFER.push(`#${el.id}`);
          for (const a of el.attributes)
            if (a.name.startsWith('data-')) window.TREFFER.push(`[${a.name}]`, `[${a.name}=${a.value}]`);
          if (el.matches('a, summary')) window.TREFFER.push(`${el.localName}@index.html`);
          if (el.matches('a[href]')) e.preventDefault(); // auf der Seite bleiben
        },
        true,
      );
  });
  // Ohne Bild, nur gerechnet: So prüft es sich auch ohne Grafikkarte flott.
  await s.route('**/src/scene/three/renderer.js*', (r) =>
    r.fulfill({ contentType: 'text/javascript', body: 'export function starte() {}' }),
  );
  await s.goto(adresse(ansicht), { timeout: 30000 });
  await s.waitForFunction((a) => document.body.dataset.oberflaeche === a && globalThis.ritualReady, ansicht, {
    timeout: 30000,
  });
  await s.evaluate(async () => {
    const namen = {
      e: 'simulation/engine',
      z: 'simulation/zeit',
      a: 'mikdash/ansicht',
      r: 'oberflaechen/rahmen',
      k: 'ui/karte',
      l: 'data/orte',
      o: 'ui/raumpanel',
      m: 'scene/mesh3d',
      u: 'ui/land',
      w: 'scene/landschaft',
      me: 'oberflaechen/menue',
      t: 'oberflaechen/verwaltung/tafel',
    };
    window.P = Object.fromEntries(
      await Promise.all(Object.entries(namen).map(async ([k, p]) => [k, await import(`/src/${p}.js`)])),
    );
    P.waehle = (id, wert) => {
      const f = document.getElementById(id);
      f.value = wert;
      f.dispatchEvent(new Event('change'));
    };
    const { MUSIK } = await import('/src/ui/musik.js');
    let pause = true;
    Object.defineProperty(MUSIK.ton, 'paused', { get: () => pause });
    MUSIK.ton.play = async () => void (pause = false);
    MUSIK.ton.pause = () => void (pause = true);
    P.musikAus = () => MUSIK.an && document.getElementById('musikan').click();
  });
  return s;
}
/** Länger als der Takt der Oberfläche; auf langsamen Rechnern auch, bis jede Menübewegung zu Ende ist */
const ruhe = async (s) => {
  await s.waitForTimeout(320);
  await s.evaluate(async () => {
    const endlich = document.getAnimations().filter((a) => a.effect?.getComputedTiming().endTime !== Infinity);
    await Promise.all(endlich.map((a) => a.finished.catch(() => {})));
  });
};

/** Alles zu, dann an den Ausgangsort */
async function stelle(s, wo = 'mikdash') {
  if (await s.evaluate(() => P.o.roomView && P.r.aktuelle() === 'betrachten')) {
    await s.evaluate(() => (P.t.schliesseTafel(), P.me.schliesseAlle(), P.u.setCountryScope('mikdash')));
    await ruhe(s);
  }
  await s.evaluate((wo) => {
    P.t.schliesseTafel({ fokus: false });
    P.me.schliesseAlle();
    const d = document.getElementById('modal');
    if (d.open) document.getElementById('close').click();
    if (P.r.aktuelle() !== 'betrachten') P.r.wechsle('betrachten');
    P.musikAus();
    if (P.o.followService) document.getElementById('follow').click();
    P.a.mikdash.tour = false;
    for (const k of [P.a.mikdash.camera]) k.bird = k.orbit = false;
    const [art, id] = wo.split(':');
    P.u.setCountryScope(art === 'raum' ? 'mikdash' : art === 'stadt' ? 'land' : art);
    if (art === 'raum') P.o.openRoom(id);
    if (art === 'land') document.getElementById('landoverview').click();
    if (art === 'stadt') P.u.selectLandCity('hebron');
  }, wo);
  await ruhe(s);
}
const OFFEN = '.ob-menue:not([inert]) .ob-menue-feld, .bt-tafel, dialog[open]';
async function geh(s, schritt) {
  if (schritt.endsWith('=*')) {
    const feld = s.locator(schritt.slice(0, -2));
    await feld.scrollIntoViewIfNeeded();
    if (!(await feld.isVisible())) throw new Error(`${schritt} ist nicht zu sehen`);
    const wert = await feld.evaluate((f) => [...f.options].find((o) => o.index !== f.selectedIndex).value);
    return feld.selectOption(wert);
  }
  if (schritt.includes('⌨')) {
    const [q, text] = schritt.split('⌨');
    return s.locator(q).fill(text);
  }
  if (/^[.#[]/.test(schritt)) {
    const ziel = s.locator(/^\.bt[ -]/.test(schritt) || schritt.startsWith('#') ? schritt : `:is(${OFFEN}) ${schritt}`);
    return ziel.first().click();
  }
  return s.locator(`:is(${OFFEN}) .ob-eintrag`, { hasText: schritt }).first().click();
}
const kamera = (s) =>
  s.evaluate(() => {
    const { yaw, pitch, distance } = P.m.orbit3();
    return { yaw, pitch, distance };
  });
async function gebaerde(s, name, beruehrt) {
  const { width, height } = s.viewportSize(),
    x = width / 2,
    y = height / 2 - 20;
  if (name === 'näher' || name === 'weiter') {
    const zu = name === 'näher' ? 1 : -1;
    if (!beruehrt) {
      await s.mouse.move(x, y);
      return s.mouse.wheel(0, -240 * zu);
    }
    const c = await s.context().newCDPSession(s),
      finger = (d) => [-d, d].map((v, id) => ({ x: x + v, y, id }));
    const weg = zu > 0 ? [30, 45, 60, 75] : [75, 60, 45, 30];
    await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: finger(weg[0]) });
    for (const d of weg.slice(1))
      await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: finger(d) });
    return c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }
  const [dx, dy] = name === 'drehen' ? [90, 0] : [0, 50];
  await s.mouse.move(x, y);
  await s.mouse.down();
  await s.mouse.move(x + dx, y + dy, { steps: 4 });
  await s.mouse.up();
}
/** Sichtbare Elemente ohne Zuordnung: fängt, was der Quelltext nicht verrät */
const unbekannt = (s, bekannt) =>
  s.evaluate((bekannt) => {
    const kennt = (e) => {
      const alle = [e.id && `#${e.id}`];
      for (const a of e.attributes) if (a.name.startsWith('data-')) alle.push(`[${a.name}]`, `[${a.name}=${a.value}]`);
      return e.localName === 'a' || e.localName === 'summary' || alle.some((k) => bekannt.includes(k));
    };
    const eigen =
      '.bt, .bt-fuss, .bt-karte, .bt-tafel-kopf, .bt-reiter, .ob-eintrag, .ob-menue-griff, .bt-zeitfeld, .ob-karte';
    return [...document.querySelectorAll('button, select, input, textarea, a[href], summary')]
      .filter((e) => !e.closest(eigen) && !e.closest('.ob-menue-feld > .ob-menue-titel') && !kennt(e))
      .map((e) => e.outerHTML.slice(0, 120));
  }, bekannt);
const elemente = (s) =>
  s.evaluate(() =>
    [...document.querySelectorAll('button, select, input, a[href]')]
      .filter((e) => e.checkVisibility({ visibilityProperty: true }) && !e.closest('.bt-karte, .ob-menue, .bt-tafel'))
      .map((e) => e.getAttribute('aria-label') || e.textContent),
  );
/** Was über den Rand ragt oder sich in der Leiste überdeckt */
const gedraenge = (s) =>
  s.evaluate(() => {
    const k = [...document.querySelectorAll('.bt .ob-knopf, .bt-fuss .ob-knopf, .bt-karte, .bt-tafel, .ob-menue-feld')]
      .filter((e) => e.checkVisibility() && !e.closest('[inert]'))
      .map((e) => [e.className, e.getBoundingClientRect(), e.matches('.ob-knopf')]);
    const raus = k
      .filter(([, r]) => r.left < -0.5 || r.top < -0.5 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5)
      .map(([n]) => `ragt hinaus: ${n}`);
    const leiste = k.filter(([, , knopf]) => knopf);
    for (const [i, [a, r]] of leiste.entries())
      for (const [b, q] of leiste.slice(i + 1))
        if (r.left < q.right - 1 && q.left < r.right - 1 && r.top < q.bottom - 1 && q.top < r.bottom - 1)
          raus.push(`überdeckt: ${a} und ${b}`);
    for (const [n, r] of leiste) if (r.width < 43.5 || r.height < 43.5) raus.push(`zu klein: ${n}`);
    return raus;
  });
/** Im offenen Menü oder in der Tafel: zu breit, zu klein zum Tippen oder zu kleine Schrift */
const maengel = (s) =>
  s.evaluate((offen) => {
    const raus = [];
    for (const feld of document.querySelectorAll(offen)) {
      const f = feld.getBoundingClientRect();
      for (const e of feld.querySelectorAll('button, select, input:not([type=range]), summary, a[href], label')) {
        if (!e.checkVisibility() || e.closest('#modal')) continue;
        const r = e.getBoundingClientRect(),
          name = e.id || e.className || e.textContent.trim().slice(0, 30);
        if (r.left < f.left - 1 || r.right > f.right + 1) raus.push(`zu breit: ${name}`);
        const flaeche = e.matches('input[type=checkbox]') ? (e.closest('label')?.getBoundingClientRect() ?? r) : r;
        if (!e.matches('label, summary') && flaeche.height < 39.5) raus.push(`zu flach: ${name} ${flaeche.height}`);
        if (e.textContent.trim() && parseFloat(getComputedStyle(e).fontSize) < 13) raus.push(`Schrift klein: ${name}`);
        if (
          e.matches('button, label') &&
          e.scrollWidth > e.clientWidth + 1 &&
          getComputedStyle(e).overflowX !== 'visible'
        )
          raus.push(`abgeschnitten: ${name}`);
      }
    }
    return [...new Set(raus)];
  }, OFFEN);

async function wege(g) {
  const s = await seite(GERAETE[g], 'betrachten'),
    bekannt = Object.keys(ZUORDNUNG),
    laengste = [];
  const unbekannte = new Set();
  for (const [k, z] of Object.entries(ZUORDNUNG)) {
    if (z.entfällt || (process.argv[3] && !k.includes(process.argv[3]))) continue;
    const n = schritte(z),
      wegname = z.geste ? `${z.geste} mit ${z.statt}` : z.weg.join(' → ');
    try {
      await stelle(s, z.in);
      if (z.vorher) {
        await s.evaluate(z.vorher);
        await ruhe(s);
      }
      const vorher = await kamera(s);
      await s.evaluate(() => (window.TREFFER.length = 0));
      if (z.geste) await gebaerde(s, z.geste, g !== 'PC');
      else
        for (const [i, schritt] of z.weg.entries()) {
          if (i) await s.waitForTimeout(120);
          await geh(s, schritt);
        }
      // Ein langsamer Rechner braucht nach dem Tippen länger als ein Bild; spätestens nach zwei Sekunden muss es wirken.
      const wirksam = async () => {
        const nachher = await kamera(s);
        return z.wirkt
          ? s.evaluate(
              ([bedingung, vorher, nachher]) =>
                // eslint-disable-next-line no-new-func
                !!new Function('vorher', 'nachher', `return (${bedingung})`)(vorher, nachher),
              [z.wirkt, vorher, nachher],
            )
          : (await s.evaluate(() => window.TREFFER)).includes(k);
      };
      await s.waitForTimeout(80);
      let wirkt = await wirksam();
      for (const bis = Date.now() + 2000; !wirkt && Date.now() < bis;) {
        await s.waitForTimeout(100);
        wirkt = await wirksam();
      }
      pruefe(`${g} · ${k} · ${n} · ${wegname}`, wirkt && n <= HOECHSTENS, {
        wirkt,
        n,
        treffer: await s.evaluate(() => window.TREFFER),
      });
      for (const u of await unbekannt(s, bekannt)) unbekannte.add(u);
      laengste.push(n);
    } catch (e) {
      pruefe(`${g} · ${k} · ${wegname}`, false, e.message.split('\n').slice(0, 3).join(' '));
    }
  }
  gleich(`${g}: zur Laufzeit kein Element ohne Zuordnung`, [...unbekannte], []);
  gleich(`${g}: Wege ohne Skriptfehler`, s.skript, []);
  console.log(
    `      ${g}: ${[1, 2, 3].map((n) => `${laengste.filter((x) => x === n).length}× ${n} Schritte`).join(', ')}`,
  );
  await s.context().close();
}

async function themen(g) {
  const s = await seite(GERAETE[g], 'betrachten');
  for (const t of [...THEMEN, 'stadt', 'raum:moked', 'raum:royalAudience']) {
    await stelle(s, t);
    const e = await elemente(s);
    pruefe(`${g} · ${t}: höchstens 8 Bedienelemente (${e.length})`, e.length >= 6 && e.length <= 8, e);
    gleich(`${g} · ${t}: nichts gedrängt`, await gedraenge(s), []);
    const bild = await s.evaluate(() => {
      const r = document.querySelector('.mapwrap').getBoundingClientRect();
      return [r.width, r.height, document.elementFromPoint(innerWidth / 2, innerHeight / 2 - 20).id];
    });
    gleich(`${g} · ${t}: das Bild füllt den Schirm`, bild, [...Object.values(GERAETE[g].viewport), 'world']);
    const karte = await s.locator('.ob-karte').textContent();
    pruefe(`${g} · ${t}: die Karte erklärt etwas`, karte.trim().length > 30, karte);
    for (const k of ['.bt-ort', '.bt-dienst', '.bt-mehr']) {
      if (g === 'PC') {
        // Unter dem Mauszeiger darf ein Knopf seine Breite nicht ändern, sonst rutscht er weg und zittert. Die Uhr
        // steht so lange, denn mit jedem neuen Dienst wechselt die Aufschrift; kam sie noch dazwischen, gilt die nächste Messung.
        const lief = await s.evaluate(() => {
          const l = P.e.sim.running;
          P.z.setzeLauf(false);
          return l;
        });
        const mass = () => s.locator(k).evaluate((e) => [e.textContent, e.getBoundingClientRect().width]);
        let vorher, nachher;
        for (let n = 0; n < 4 && (!n || vorher[0] !== nachher[0]); n++) {
          await s.mouse.move(700, 500);
          vorher = await mass();
          await s.hover(k);
          nachher = await mass();
        }
        await s.evaluate((l) => P.z.setzeLauf(l), lief);
        if (nachher[1] !== vorher[1]) gleich(`${g} · ${t}: ${k} bleibt unter der Maus gleich breit`, nachher, vorher);
      }
      await s.click(k);
      await ruhe(s);
      gleich(`${g} · ${t}: Menü ${k}`, [...(await gedraenge(s)), ...(await maengel(s))], []);
      await s.keyboard.press('Escape');
      await s.waitForTimeout(150);
    }
  }
  // Raum schließen führt dorthin zurück, wo man war.
  for (const [t, wahl] of [
    ['mikdash', 'moked'],
    ['tithes', 'moked'],
    ['land', 'moked'],
    ['jerusalem', 'royalAudience'],
  ]) {
    await stelle(s, t);
    // Die Oberfläche merkt sich das Thema in ihrem eigenen Takt, unter Last auch später; am Ort-Knopf ist es abzulesen.
    await s.waitForFunction(
      (soll) => document.querySelector('.bt-ort').title === soll,
      await s.evaluate(async () => (await import('/src/oberflaechen/betrachten/szene.js')).ortsname()),
    );
    await s.evaluate((r) => P.o.openRoom(r), wahl);
    await ruhe(s);
    await s.click('.bt-zurueck');
    await ruhe(s);
    gleich(`${g}: aus dem Raum zurück nach ${t}`, await s.evaluate(() => [P.l.country.scope, P.o.roomView]), [t, null]);
  }
  await stelle(s, 'raum:moked');
  await s.click('.bt-ort');
  await geh(s, 'Andere Themen');
  await s.waitForTimeout(120);
  await geh(s, 'Stadt, Täler, Wasser');
  await ruhe(s);
  gleich(`${g}: aus dem Raum nach Jerusalem`, await s.evaluate(() => [P.l.country.scope, P.o.roomView]), [
    'jerusalem',
    null,
  ]);
  await stelle(s, 'stadt');
  await s.click('.bt-zurueck');
  await ruhe(s);
  gleich(`${g}: aus der Stadt zurück ins Land`, await s.evaluate(() => [P.l.country.scope, P.l.country.city]), [
    'land',
    null,
  ]);
  await s.click('.bt-zurueck');
  await ruhe(s);
  gleich(`${g}: aus dem Land zurück ins Mikdash`, await s.evaluate(() => P.l.country.scope), 'mikdash');
  gleich(`${g}: im Mikdash kein Zurück`, await s.locator('.bt-zurueck').isVisible(), false);

  // Tafeln
  await s.click('.bt-mehr');
  await s.locator(`:is(${OFFEN}) .ob-eintrag`, { hasText: 'Mischmar, Psalm' }).click();
  for (const name of ['Heute', 'Vorräte', 'Jahr', 'Chronik', 'Sicherung']) {
    await s.locator('.bt-reiter button', { hasText: name }).click();
    await s.waitForTimeout(150);
    const text = await s.locator('.bt-reiterfeld').innerText();
    pruefe(`${g}: Tafel ${name} hat Inhalt`, text.trim().length > 20, text);
    gleich(`${g}: Tafel ${name} ist lesbar`, [...(await gedraenge(s)), ...(await maengel(s))], []);
  }
  gleich(
    `${g}: der Fokus ist in der Tafel`,
    await s.evaluate(() => !!document.activeElement.closest('.bt-tafel')),
    true,
  );
  await s.keyboard.press('ArrowLeft');
  gleich(
    `${g}: Pfeiltaste wechselt den Reiter`,
    await s.locator('.bt-reiter [aria-selected=true]').innerText(),
    'Chronik',
  );
  await s.keyboard.press('Escape');
  gleich(`${g}: Esc schließt die Tafel`, await s.locator('.bt-tafel').count(), 0);
  gleich(`${g}: Fokus zurück am Knopf`, await s.evaluate(() => document.activeElement.className), 'ob-knopf bt-mehr');
  gleich(
    `${g}: alles Geliehene ist zurück`,
    await s.evaluate(() => [
      !!document.querySelector('.right #departments'),
      !!document.querySelector('.right #resources'),
      !!document.querySelector('.right #export'),
    ]),
    [true, true, true],
  );
  gleich(`${g}: Themen ohne Skriptfehler`, s.skript, []);
  await s.context().close();
}

/** Von »Klassisch« herüber, alles Mögliche ausleihen, mitten darin zurück: Die Seite muss Zeichen für Zeichen gleich sein. */
async function rueckkehr(g) {
  const s = await seite(GERAETE[g], 'klassisch');
  for (const [t, knopf, eintrag] of [
    ['bikkurim', '.bt-dienst'],
    ['tithes', '.bt-dienst'],
    ['para', '.bt-dienst'],
    ['land', '.bt-ort', 'Stadt suchen'],
    ['land', '.bt-dienst', 'Farben und Zeichen'],
    ['mikdash', '.bt-mehr', 'Mischmar, Psalm'],
    ['mikdash', '.bt-mehr', 'Sicherung'],
    ['mikdash', '.bt-ort', 'Kammern von innen'],
  ]) {
    await s.evaluate((t) => {
      P.e.setDay('2026-06-10', 9);
      P.z.setzeLauf(false);
      P.u.setCountryScope(t);
      P.l.country.running = false;
      P.o.renderRoomList(''); // der Bestand schreibt Zahl und Liste erst beim nächsten Zeichnen richtig
    }, t);
    await s.waitForTimeout(900);
    // Von hier an ohne neue Bilder: Uhren und Fortschrittsbalken stehen still.
    await s.evaluate(() => {
      window.RAF ??= window.requestAnimationFrame;
      window.WARTET = [];
      window.requestAnimationFrame = (f) => window.WARTET.push(f);
    });
    // Ein Bild kann noch unterwegs sein; auf langsamen Rechnern käme es sonst erst nach der ersten Aufnahme an.
    await s.waitForFunction(() => window.WARTET.some((f) => f.name === 'frame'), null, { polling: 50 });
    await ruhe(s);
    const seiteJetzt = () =>
      s.evaluate(() => document.documentElement.outerHTML.replace(/<style[\s\S]*?<\/style>| style=""/g, ''));
    const vorher = await seiteJetzt();
    await s.evaluate(() => P.r.wechsle('betrachten'));
    await ruhe(s);
    await s.click(knopf);
    if (eintrag) await s.locator(`:is(${OFFEN}) .ob-eintrag`, { hasText: eintrag }).first().click();
    await ruhe(s);
    await s.evaluate(() => P.r.wechsle('klassisch'));
    await ruhe(s);
    const nachher = await seiteJetzt();
    let i = 0;
    while (i < vorher.length && vorher[i] === nachher[i]) i++;
    pruefe(`${g}: nach ${t} ${knopf} ${eintrag ?? ''} steht »Klassisch« da wie vorher`, vorher === nachher, [
      vorher.slice(Math.max(0, i - 80), i + 100),
      nachher.slice(Math.max(0, i - 80), i + 100),
    ]);
    await s.evaluate(() => {
      window.requestAnimationFrame = window.RAF;
      for (const f of window.WARTET) window.RAF(f);
    });
  }
  gleich(`${g}: Rückkehr ohne Skriptfehler`, s.skript, []);
  await s.context().close();
}

const nur = process.argv[2];
const geraete = Object.keys(GERAETE).filter((g) => !nur || g === nur);
await Promise.all(geraete.map((g) => wege(g)));
if (!process.argv[3]) {
  await Promise.all(geraete.map((g) => themen(g)));
  await Promise.all(geraete.map((g) => rueckkehr(g)));
}
await browser.close();
console.log(`\n${anzahl} Prüfungen, ${fehler} Fehler`);
process.exit(fehler ? 1 : 0);
