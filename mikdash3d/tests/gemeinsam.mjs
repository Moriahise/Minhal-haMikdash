// Die gemeinsame Nachtwache im Browser (npm run test:gemeinsam): drei Fenster in einem Raum, PC und Telefon. Raum eröffnen,
// einladen, zusammen wachen, sich etwas sagen, Platz wechseln, neu laden, Server weg. Braucht den Entwicklungsserver auf
// Port 5199; den Server für die Räume startet die Prüfung selbst.
import { fork } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
import { NETZE, erzeugeNetz } from '../werkzeuge/schlechtesnetz.mjs';
const require = createRequire(import.meta.url);
let pw;
try {
  pw = require('playwright');
} catch {
  pw = require(path.join(process.env.NODE_PATH || '/opt/node22/lib/node_modules', 'playwright'));
}
let anzahl = 0,
  fehler = 0;
const pruefe = (was, ok, ist) => {
  anzahl++;
  if (!ok) fehler++;
  console.log(
    `${ok ? 'ok   ' : 'FEHLT'} ${was}${ok || ist === undefined ? '' : ` → ${JSON.stringify(ist)?.slice(0, 400)}`}`,
  );
};
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
async function bis(was, ms = 12000) {
  for (const ende = Date.now() + ms; Date.now() < ende; await pause(60)) if (await was()) return true;
  return false;
}
let port = 0;
async function starteServer(umgebung = {}) {
  const k = fork(new URL('../server/node.mjs', import.meta.url), { env: { ...process.env, PORT: port, HOST: '127.0.0.1', RAEUME_JE_ADRESSE: 9, ...umgebung }, silent: true }); // prettier-ignore
  k.port = await new Promise((r) => k.once('message', (m) => r(m.port)));
  if (!umgebung.PORT) port = k.port;
  return k;
}
let server = await starteServer();
const seite = process.env.URL_NEU || 'http://127.0.0.1:5199/',
  mitServer = `${seite}?ansicht=erleben&server=ws://127.0.0.1:${port}`;
const browser = await pw.chromium.launch();
const TELEFON = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true },
  PC = { viewport: { width: 1280, height: 800 } };
const skript = [],
  orte = new Set(); // womit sich die Seite verbindet
/** TEIL=moked prüft nur die Nacht im Beit HaMoked, TEIL=wache nur die Nachtwache; so laufen sie nebeneinander. */
const { TEIL } = process.env;
async function oeffne(optionen, url, ohneServer = false) {
  const kontext = await browser.newContext({ ...optionen, permissions: ['clipboard-read', 'clipboard-write'] }),
    s = await kontext.newPage();
  s.setDefaultTimeout(12000);
  s.on('request', (r) => orte.add(new URL(r.url()).host));
  s.on('websocket', (w) => orte.add(new URL(w.url()).host));
  s.on('pageerror', (e) => (skript.push(e.message), console.log('SKRIPT', e.stack?.slice(0, 500))));
  s.on('console', (m) => m.type() === 'error' && !/Failed to load|net::|WebSocket/.test(m.text()) && skript.push(m.text())); // prettier-ignore
  await s.addInitScript(() => localStorage.setItem('minhal_3d_grafik', 'schnell'));
  await s.route('**/src/scene/three/renderer.js*', (r) =>
    r.fulfill({ contentType: 'text/javascript', body: 'export function starte() {}' }),
  );
  if (ohneServer)
    await s.route('**/src/netz/adresse.js*', async (r) => {
      const antwort = await r.fetch();
      await r.fulfill({
        response: antwort,
        body: (await antwort.text()).replace(/SERVER = (['"]).*?\1/, "SERVER = ''"),
      });
    });
  await lade(s, url);
  return s;
}
async function lade(s, url) {
  await (url ? s.goto(url) : s.reload());
  await s.waitForFunction(() => document.body.dataset.oberflaeche === 'erleben' && globalThis.ritualReady);
  await s.evaluate(async () => {
    const [e, a] = await Promise.all(['simulation/engine', 'mikdash/ansicht'].map((p) => import(`/src/${p}.js`)));
    window.P = { e, a };
  });
}
const lage = (s) => s.evaluate(() => document.querySelector('.er-aufgabe')?.dataset.lage ?? null);
const text = (s, w) => s.evaluate((w) => document.querySelector(w)?.textContent ?? '', w);
const kern = (s) =>
  s.evaluate(() => {
    const z = P.a.mikdash.fuss.kern.zustand;
    return { nr: z.nr, tore: z.tore, figuren: Object.fromEntries(Object.values(z.figuren).map((f) => [f.id, { x: f.x, y: f.y, tut: f.tut?.was, mensch: f.mensch }])) }; // prettier-ignore
  });
const menue = async (s, ...texte) => {
  await s.click('.bt-ort');
  for (const t of texte) {
    await s.locator('.ob-menue:not([inert]) .ob-eintrag', { hasText: t }).first().click();
    await pause(250);
  }
};
/** Ein Druck in der ersten Viertelsekunde, nachdem der Knopf gewechselt hat, zählt nicht (aufgabe.js); so schnell ist kein Mensch. */
async function druecke(s, knopf) {
  await s.waitForSelector(knopf);
  await pause(350);
  await s.click(knopf);
}
const eintraege = (s) => s.locator('.ob-menue:not([inert]) .ob-eintrag').allInnerTexts();

async function datenschutz(s, was, passt) {
  await s.click('.bt-mehr');
  await s.locator('.ob-menue:not([inert]) .ob-eintrag', { hasText: 'Datenschutz' }).first().click();
  const t = await text(s, '#modalbody');
  pruefe(was, passt(t), t);
  await s.keyboard.press('Escape');
  await pause(200);
}
async function ende() {
  server.kill();
  pruefe(
    'die Seite spricht mit niemandem sonst',
    [...orte].every((o) => /^127\.0\.0\.1:\d+$/.test(o)),
    [...orte],
  );
  pruefe('keine Skriptfehler', !skript.length, skript);
  await browser.close();
  console.log(`\nGemeinsam: ${anzahl} Prüfungen, ${fehler} Fehler`);
  process.exit(fehler ? 1 : 0);
}
// ---------- Die Nacht im Beit HaMoked ----------
if (TEIL !== 'wache') {
  const nachts = await starteServer({ PORT: '0', NACHT: '70', TAG: '2026-06-10' }),
    e = await oeffne(PC, mitServer.replace(`:${port}`, `:${nachts.port}`));
  await menue(e, 'im Beit HaMoked', 'Mit den Schlüsseln');
  pruefe('ein Raum im Beit HaMoked', await bis(async () => /du bist allein/.test(await text(e, '.er-raum-wer'))), await text(e, '.er-aufgabe')); // prettier-ignore
  pruefe('die Leiste nennt den Platz', await bis(async () => /Mit den Schlüsseln/.test(await text(e, '.bt-ort')), 3000), await text(e, '.bt-ort')); // prettier-ignore
  const ort = await e.evaluate(() => location.href);
  pruefe('der Link nennt die Art', /#moked=[A-Z2-9]{10}$/.test(ort), ort);
  const f = await oeffne(TELEFON, ort);
  pruefe('die Einladung sagt, wohin', /Nacht im Beit HaMoked eingeladen/.test(await text(f, '.er-was')), await text(f, '.er-was')); // prettier-ignore
  await druecke(f, '.er-tat:not(.er-zweite)');
  pruefe('beide sind im Haus', await bis(async () => /2 sind da/.test(await text(e, '.er-raum-wer')) && /2 sind da/.test(await text(f, '.er-raum-wer'))), await text(f, '.er-aufgabe')); // prettier-ignore
  const uhr = (s) => s.evaluate(() => (P.e.sim.h + 12) % 24),
    frueh = await uhr(e);
  await pause(1000);
  pruefe('die Uhr geht schneller', (await uhr(e)) - frueh > 0.03, [frueh, await uhr(e)]);
  pruefe('und bei beiden gleich', Math.abs((await uhr(e)) - (await uhr(f))) < 0.15, [await uhr(e), await uhr(f)]);
  // Beide drücken, was dasteht; der eine schließt die Tore, der andere taucht gleich unter.
  const gesehen = { e: new Set(), f: new Set() },
    TASTEN = ['Die Platte heben', 'Von innen schließen', 'Die Schlüssel zurücklegen', 'Untertauchen', 'Sich hinlegen', 'Ihm öffnen', 'Achtzig', 'Zwei Finger', 'Nach Osten', 'Mitgehen']; // prettier-ignore
  const spiele = async (s, wer) => {
    gesehen[wer].add(await lage(s));
    await s.evaluate((tasten) => {
      const k = [...document.querySelectorAll('.er-tat')].filter((k) => !k.hidden),
        t = tasten.find((t) => k.some((b) => b.textContent === t));
      if (t) k.find((b) => b.textContent === t).click();
    }, TASTEN);
  };
  const bisLage = (was, ms) => bis(async () => (await Promise.all([spiele(e, 'e'), spiele(f, 'f')]), pause(150), gesehen.f.has(was)), ms); // prettier-ignore
  pruefe('der eine schließt, der andere taucht unter', await bisLage('wartet', 60000), [...gesehen.f]);
  pruefe('der Memune klopft, und es wird gelost', await bisLage('zaehlen', 90000), [...gesehen.f]);
  pruefe('der eine hat beide Tore geschlossen', ['vor-riegel-1', 'vor-riegel-2', 'vor-platte-3'].every((l) => gesehen.e.has(l)), [...gesehen.e]); // prettier-ignore
  pruefe('dann geht es in den Hof', await bisLage('runde', 60000), [...gesehen.f]);
  await e.context().close();
  await f.context().close();
  nachts.kill();
}
if (TEIL === 'moked') await ende();
// ---------- Ohne Server ändert sich nichts ----------
{
  const s = await oeffne(PC, `${seite}?ansicht=erleben`, true);
  await s.click('.bt-ort');
  const l = await eintraege(s);
  pruefe('ohne eingetragenen Server kein Menüpunkt', !l.some((t) => /Gemeinsam/.test(t)) && l.some((t) => /Levi auf Wache/.test(t)), l.length); // prettier-ignore
  await s.keyboard.press('Escape');
  await datenschutz(s, 'ohne Server steht im Datenschutz nichts von Räumen', (t) => /keine Cookies/.test(t) && /Kontakt/.test(t) && !/Nachtwache/.test(t)); // prettier-ignore
  await s.context().close();
}
// ---------- Raum eröffnen ----------
const a = await oeffne(PC, mitServer);
let verbindungen = 0;
a.on('websocket', () => verbindungen++);
await pause(300);
pruefe('von selbst wird keine Verbindung aufgebaut', verbindungen === 0);
await a.evaluate(() => (P.a.mikdash.kammern = 'rambam'));
await menue(a, 'Gemeinsame Nachtwache', 'Am Parbar wachen');
pruefe('der Raum ist offen', await bis(async () => !/^(null|einladung)$/.test(String(await lage(a)))), await lage(a));
pruefe('eine Verbindung', verbindungen === 1, verbindungen);
pruefe('man ist allein und hat einen Namen', /Schallum · du bist allein/.test(await text(a, '.er-raum-wer')), await text(a, '.er-raum-wer')); // prettier-ignore
pruefe('es ist Nacht, und alle gehen durch dasselbe Haus', await a.evaluate(() => P.e.sim.h > 0.4 && P.e.sim.h < 1 && P.a.mikdash.kammern === 'mischna')); // prettier-ignore
pruefe(
  'die Leiste nennt den Posten',
  await bis(async () => /Gemeinsam · Am Parbar/.test(await text(a, '.bt-ort')), 3000), // Die Leiste zieht etwas später nach.
  await text(a, '.bt-ort'),
);
await a.click('.er-raum-knopf:has-text("Einladen")');
await pause(200);
const link = await a.evaluate(() => navigator.clipboard.readText());
pruefe('der Link ist kopiert', /ansicht=erleben.*#raum=[A-Z2-9]{10}$/.test(link), link);
pruefe('und steht auch in der Adresse', new URL(link).hash === (await a.evaluate(() => location.hash)));

// ---------- Einladung öffnen, am Telefon ----------
const b = await oeffne(TELEFON, link);
let verbindungenB = 0;
b.on('websocket', () => verbindungenB++);
pruefe('die Einladung fragt zuerst', (await lage(b)) === 'einladung' && verbindungenB === 0, await lage(b));
pruefe('und sagt, was gespeichert wird: nichts', /gespeichert wird nichts von dir/.test(await text(b, '.er-was')));
await druecke(b, '.er-tat:not(.er-zweite)');
pruefe('beide sind da', await bis(async () => /2 sind da/.test(await text(a, '.er-raum-wer')) && /2 sind da/.test(await text(b, '.er-raum-wer'))), [await text(a, '.er-raum-wer'), await text(b, '.er-raum-wer')]); // prettier-ignore
pruefe('der Eingeladene erfährt, bei wem er steht', await bis(async () => /Du bist bei Schallum/.test(await text(b, '#toast')), 4000), await text(b, '#toast')); // prettier-ignore
pruefe('und hat ihn gleich im Bild', await bis(async () => /Schallum/.test(await text(b, '.er-namensschild:not([hidden]) b')), 4000), await text(b, '.er-namen')); // prettier-ignore
pruefe('dem anderen wird gesagt, wer kam und wo er steht', await bis(async () => /Akuw ist da, (rechts|links|vor|hinter)/.test(await text(a, '#toast')), 4000), await text(a, '#toast')); // prettier-ignore
if (process.env.BILD) await b.screenshot({ path: process.env.BILD });
await pause(600);
{
  const [ka, kb] = [await kern(a), await kern(b)];
  pruefe('dieselbe Nacht: gleicher Schritt, gleiche Tore', Math.abs(ka.nr - kb.nr) < 12 && ka.tore === kb.tore, [ka.nr, kb.nr]); // prettier-ignore
  const wege = Object.keys(ka.figuren).filter((id) => kb.figuren[id] && Math.hypot(ka.figuren[id].x - kb.figuren[id].x, ka.figuren[id].y - kb.figuren[id].y) > 2.5); // prettier-ignore
  pruefe('alle Figuren stehen bei beiden am selben Ort', !wege.filter((id) => id !== 'ich').length, wege);
  pruefe('jeder sieht den anderen als Menschen, sich selbst nur einmal', Object.values(ka.figuren).filter((f) => f.mensch).length === 1 && Object.keys(ka.figuren).length === 25, Object.keys(ka.figuren).length); // prettier-ignore
}
// ---------- Zusammen ----------
await menue(b, 'Gemeinsame Nachtwache', 'Bestimmter Posten');
const besetzt = b.locator('.ob-menue:not([inert]) .ob-eintrag', { hasText: 'Hinter dem Haus des Kapporet' }).first();
pruefe('ein besetzter Posten ist gesperrt und nennt, wer dort wacht', (await besetzt.getAttribute('aria-disabled')) === 'true' && /Schallum/.test(await besetzt.innerText()), await besetzt.innerText()); // prettier-ignore
await b.keyboard.press('Escape');
await pause(300);
await menue(b, 'Gemeinsame Nachtwache', 'Bestimmter Posten', 'Korbantor');
pruefe('ein eigener Posten', await bis(async () => (await lage(b)) === 'wacht'), await lage(b));
await pause(300);
await menue(b, 'Gemeinsame Nachtwache');
const schallum = b.locator('.ob-menue:not([inert]) .ob-eintrag.ob-nurtext', { hasText: 'Schallum' });
pruefe('die Liste sagt, wo der andere wacht, führt aber niemanden von seinem Posten weg', (await schallum.getAttribute('aria-disabled')) === 'true' && /wacht am Parbar/.test(await schallum.innerText()), await schallum.innerText()); // prettier-ignore
const wachen = b.locator('.ob-menue:not([inert]) .ob-eintrag', { hasText: 'Am Parbar wachen' });
pruefe('am Parbar wacht nur einer', (await wachen.getAttribute('aria-disabled')) === 'true' && /das tut schon Schallum/.test(await wachen.innerText()), await wachen.innerText()); // prettier-ignore
await b.locator('.ob-menue:not([inert]) .ob-eintrag', { hasText: 'Gesellschaft am Parbar' }).click();
pruefe('aber der Platz bei ihm ist wieder zu haben', await bis(async () => (await lage(b)) === 'begleitet'), await lage(b)); // prettier-ignore
await pause(500);
await a.evaluate(() => {
  const z = P.a.mikdash.fuss.kern.zustand.figuren;
  P.a.mikdash.fuss.blicke(Object.values(z).find((f) => f.mensch && f.id !== 'ich'));
});
pruefe('Name im Bild', await bis(async () => /Akuw/.test(await text(a, '.er-namensschild:not([hidden]) b'))), await text(a, '.er-namen')); // prettier-ignore
await b.click('.er-raum-knopf:has-text("Sagen")');
await pause(200);
const kasten = await b.evaluate(() => {
  const r = document.querySelector('.er-aufgabe').getBoundingClientRect(),
    w = [...document.querySelectorAll('.er-wort')].map((e) => e.getBoundingClientRect());
  return { oben: r.top, rechts: r.right, links: r.left, breite: innerWidth, klein: Math.min(...w.map((x) => x.height)), n: w.length }; // prettier-ignore
});
pruefe('acht Sätze, groß genug für den Finger, alles im Bild', kasten.n === 8 && kasten.klein >= 44 && kasten.oben > 60 && kasten.links >= 0 && kasten.rechts <= kasten.breite, kasten); // prettier-ignore
await b.click('.er-wort[data-satz="schalom"]');
pruefe('der andere hört ihn', await bis(async () => /Akuw sagt:/.test(await text(a, '.er-was')) && /שָׁלוֹם עֲלֵיכֶם/.test(await text(a, '.er-spruch')), 3000), await text(a, '.er-aufgabe')); // prettier-ignore
pruefe('und sieht es über seinem Kopf', /שָׁלוֹם/.test(await text(a, '.er-namensschild:not([hidden]) span:not([hidden])')), await text(a, '.er-namen')); // prettier-ignore
pruefe('die Auswahl ist wieder zu', await b.evaluate(() => document.querySelector('.er-worte').hidden));
// Gehen
const vorher = (await kern(a)).figuren.ich;
await a.keyboard.down('KeyW');
await pause(1200);
await a.keyboard.up('KeyW');
await pause(900);
const nachher = (await kern(a)).figuren.ich,
  beiB = Object.values((await kern(b)).figuren).find((f) => f.mensch && Math.hypot(f.x - nachher.x, f.y - nachher.y) < 0.3); // prettier-ignore
pruefe('man geht mit den Tasten', Math.hypot(nachher.x - vorher.x, nachher.y - vorher.y) > 0.8, [vorher, nachher]);
pruefe('und der andere sieht einen am selben Ort', !!beiB, nachher);
// Sitzen
await druecke(b, '.er-tat:not(.er-zweite)');
pruefe('hinsetzen', await bis(async () => (await lage(b)) === 'sitzt-dabei'), await lage(b));
pruefe('das sieht auch der andere', await bis(async () => Object.values((await kern(a)).figuren).some((f) => f.mensch && f.tut === 'sitzen'))); // prettier-ignore
// Die Uhr
await a.evaluate(() => P.e.setDay('2026-06-10', 12));
await pause(700);
pruefe('allein stellt niemand die Uhr', await a.evaluate(() => P.e.sim.h < 2) && /eine Uhr für alle/.test(await text(a, '#toast')), await text(a, '#toast')); // prettier-ignore

// ---------- Isch Har HaBajit, drittes Fenster ----------
const c = await oeffne(PC, link);
await druecke(c, '.er-tat:not(.er-zweite)');
await bis(async () => /3 sind da/.test(await text(c, '.er-raum-wer')));
pruefe('der Dritte wacht allein und erfährt, wo die anderen sind', await bis(async () => /wacht einer allein\. \S+ (wacht|sitzt) am Parbar.*, einer ist noch da/.test(await text(c, '#toast')), 4000) && (await lage(c)) === 'wacht', await text(c, '#toast')); // prettier-ignore
await menue(c, 'Gemeinsame Nachtwache', 'Isch Har HaBajit');
pruefe('ein Mensch führt die Runde', await bis(async () => /Isch Har HaBajit/.test(await text(c, '.bt-ort')) && (await lage(c)) === 'gehen'), await lage(c)); // prettier-ignore
const wo = (await kern(c)).figuren.ich;
await druecke(c, '.er-tat:not(.er-zweite)');
// Er lässt den Fackeln erst einen Vorsprung und geht gut eine Sekunde später los.
let dann = wo;
const folgt = await bis(async () => {
  dann = (await kern(c)).figuren.ich;
  return Math.hypot(dann.x - wo.x, dann.y - wo.y) > 2;
});
pruefe('er folgt den Fackeln', folgt, [wo, dann, await lage(c)]);
// Mit der Fackel voran
await menue(b, 'Gemeinsame Nachtwache', 'Mit den Fackeln vorangehen');
pruefe(
  'ein Mensch trägt die Fackel',
  await bis(async () => /^(traegt|leuchtet|sieht-nach|faehrt-auf)$/.test(await lage(b))),
  await lage(b),
);
const stand = (await kern(b)).figuren.ich;
pruefe('und geht von selbst mit', await bis(async () => {
  // Schläft der Wächter, wartet die Runde, bis der Isch Har HaBajit ihn weckt.
  if (/^(still|schlaeft|gehen)$/.test(await lage(c))) await c.locator('.er-tat:not(.er-zweite)').click({ timeout: 300 }).catch(() => {}); // prettier-ignore
  const f = (await kern(b)).figuren.ich;
  return Math.hypot(f.x - stand.x, f.y - stand.y) > 2;
}, 25000), stand); // prettier-ignore
await a.click('.bt-ort');
await a.locator('.ob-menue:not([inert]) .ob-eintrag', { hasText: 'Gemeinsame Nachtwache' }).first().click();
await pause(300);
const da = await eintraege(a);
pruefe(
  'das Menü sagt, wer da ist',
  ['Schallum (du)', 'Akuw', 'Talmon'].every((n) => da.some((t) => t.startsWith(n))),
  da,
);
await a.keyboard.press('Escape');

// ---------- Neu laden, Server weg und wieder da ----------
await lade(b);
pruefe('nach dem Neuladen ohne Frage zurück, mit demselben Namen', await bis(async () => /Akuw · 3 sind da/.test(await text(b, '.er-raum-wer'))), await text(b, '.er-raum-wer')); // prettier-ignore
// Dasselbe Fenster doppelt (Tab kopiert): Das neue übernimmt, und das alte kann zurückholen.
const sitz = await b.evaluate(() => sessionStorage.getItem('minhal_3d_raum')),
  zweites = await oeffne(TELEFON, mitServer);
await zweites.evaluate(([s, l]) => (sessionStorage.setItem('minhal_3d_raum', s), history.replaceState(null, '', l)), [sitz, link]); // prettier-ignore
await lade(zweites);
pruefe('ein zweites Fenster übernimmt den Platz', await bis(async () => /Akuw · 3 sind da/.test(await text(zweites, '.er-raum-wer'))), await text(zweites, '.er-aufgabe')); // prettier-ignore
pruefe('das erste sagt es', await bis(async () => /anderen Fenster/.test(await text(b, '.er-was'))), await text(b, '.er-aufgabe')); // prettier-ignore
await druecke(b, '.er-tat:not(.er-zweite)');
pruefe('und holt sich denselben Platz zurück', await bis(async () => /Akuw · 3 sind da/.test(await text(b, '.er-raum-wer'))), await text(b, '.er-aufgabe')); // prettier-ignore
await zweites.context().close();
server.kill('SIGKILL');
pruefe('Verbindung weg: Es steht da', await bis(async () => (await lage(a)) === 'unterbrochen'), await lage(a));
server = await starteServer();
pruefe('von selbst wieder verbunden', await bis(async () => !/^(unterbrochen|null)$/.test(String(await lage(a))), 15000), await lage(a)); // prettier-ignore

// ---------- Verlassen ----------
await menue(a, 'Raum verlassen');
await pause(400);
pruefe('verlassen: frei zu Fuß, nichts bleibt zurück', await a.evaluate(() => !document.querySelector('.er-aufgabe, .er-namen, .er-rolle') && !location.hash && !!P.a.mikdash.camera.ich && P.a.mikdash.kammern === 'rambam' && !sessionStorage.getItem('minhal_3d_raum'))); // prettier-ignore
await menue(c, 'Levi auf Wache', 'Tor Tadi');
pruefe('allein wachen geht wie immer und verlässt den Raum', await bis(async () => /Levi · Tor Tadi/.test(await text(c, '.bt-ort')) && !(await c.evaluate(() => location.hash)) && !(await text(c, '.er-raum')))); // prettier-ignore

// ---------- Schlechtes Netz ----------
{
  const netz = await erzeugeNetz(port, NETZE.dorf),
    d = await oeffne(TELEFON, mitServer.replace(`:${port}`, `:${netz.port}`));
  await datenschutz(d, 'mit Server steht da, was er erfährt und was bleibt', (t) => /Cloudflare/.test(t) && /Nichts von dir/.test(t) && /Kinder/.test(t)); // prettier-ignore
  await menue(d, 'Gemeinsame Nachtwache', 'Am Parbar wachen');
  pruefe(
    'auch über ein schwaches Netz geht der Raum auf',
    await bis(async () => /da|allein/.test(await text(d, '.er-raum-wer'))),
    await text(d, '#toast'),
  );
  const wer = await text(d, '.er-raum-wer');
  netz.tot = true;
  pruefe('Funkloch: Der Kasten sagt, dass es stockt', await bis(async () => /das Netz stockt/.test(await text(d, '.er-raum-wer')), 6000), await text(d, '.er-raum-wer')); // prettier-ignore
  pruefe('dann, dass er es weiter versucht', await bis(async () => (await lage(d)) === 'unterbrochen', 9000), await lage(d)); // prettier-ignore
  netz.tot = false;
  pruefe('und wieder da, mit demselben Namen', await bis(async () => (await lage(d)) !== 'unterbrochen' && (await text(d, '.er-raum-wer')) === wer, 15000), [wer, await text(d, '.er-raum-wer')]); // prettier-ignore
  await menue(d, 'Raum verlassen');
  await pause(300);
  netz.tot = true;
  await menue(d, 'Gemeinsame Nachtwache', 'Am Parbar wachen');
  pruefe('solange es dauert, steht es da', /Verbinde mit dem Raum/.test(await text(d, '.er-was')), await text(d, '.er-aufgabe')); // prettier-ignore
  await druecke(d, '.er-tat.er-zweite');
  await pause(300);
  pruefe('und lässt sich abbrechen', (await lage(d)) === null && !(await d.evaluate(() => location.hash)));
  await d.context().close();
  netz.schliesse();
}
// ---------- Die Tagesmenge ist aufgebraucht ----------
{
  const klein = await starteServer({ PORT: '0', MINUTEN: '0.0001' }),
    d = await oeffne(TELEFON, mitServer.replace(`:${port}`, `:${klein.port}`));
  await menue(d, 'Gemeinsame Nachtwache', 'Am Parbar wachen');
  await bis(async () => /da|allein/.test(await text(d, '.er-raum-wer')));
  await menue(d, 'Raum verlassen');
  await pause(400);
  await menue(d, 'Gemeinsame Nachtwache', 'Am Parbar wachen');
  pruefe('Tagesmenge: Es steht da, wann es weitergeht', await bis(async () => /aufgebraucht\. Ab \d\d:\d\d Uhr/.test(await text(d, '.er-was'))), await text(d, '.er-aufgabe')); // prettier-ignore
  pruefe('mit einem Knopf zum Versuchen und einem zum Schließen', /Erneut versuchen/.test(await text(d, '.er-tat:not(.er-zweite)')) && /Schließen/.test(await text(d, '.er-tat.er-zweite'))); // prettier-ignore
  await druecke(d, '.er-tat.er-zweite');
  await pause(300);
  pruefe('geschlossen bleibt nichts zurück', (await lage(d)) === null && !(await d.evaluate(() => location.hash)));
  await d.context().close();
  klein.kill();
}
server.kill();
await menue(a, 'Gemeinsame Nachtwache', 'Am Parbar wachen');
pruefe('Server fort: ein Satz statt eines leeren Bildes', await bis(async () => /antwortet nicht/.test(await text(a, '.er-was'))), await text(a, '.er-aufgabe')); // prettier-ignore
await starteServer().then((k) => (server = k));
await druecke(a, '.er-tat:not(.er-zweite)');
pruefe('noch einmal versuchen geht', await bis(async () => /du bist allein/.test(await text(a, '.er-raum-wer'))), await text(a, '.er-aufgabe')); // prettier-ignore
server.kill();
await ende();
