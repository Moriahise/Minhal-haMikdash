// Prüft die Erklärungen (src/oberflaechen/erklaerung.js): Zu jedem Dienst, Ort, Raum und Thema gibt es Titel, Text
// und Quelle; die Kurzfassung passt in zwei Zeilen; »Mehr« baut ohne Fehler und ohne fremdes HTML auf; wechsel()
// meldet Änderungen und meldet sich sauber ab.
// Aufruf: npm run dev in einem Fenster, dann: node tests/erklaerung.mjs
import { createRequire } from 'node:module';
import path from 'node:path';
const require = createRequire(import.meta.url);
let pw;
try {
  pw = require('playwright');
} catch {
  pw = require(path.join(process.env.NODE_PATH || '/opt/node22/lib/node_modules', 'playwright'));
}
// Der Text braucht kein 3D-Bild: Rückfall ohne Grafik und angehaltener Bildtakt machen die Prüfung schnell und stetig.
const adresse = new URL(process.env.URL_NEU || 'http://127.0.0.1:5199/?ansicht=klassisch');
adresse.searchParams.set('rueckfall', '1');
const browser = await pw.chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const skript = [];
page.on('pageerror', (e) => skript.push(e.message));
await page.addInitScript(() => (window.requestAnimationFrame = () => 0));
await page.goto(adresse.href);
await page.waitForFunction(() => window.countryReady || document.readyState === 'complete');

const erg = await page.evaluate(async () => {
  const [erk, e, orte, m, raeume, panel, land, riten, bik, landschaft, mo, gel, kal, stellen, recht, kammern] =
    await Promise.all(
      [
        '/src/oberflaechen/erklaerung.js',
        '/src/simulation/engine.js',
        '/src/data/orte.js',
        '/src/mikdash/ansicht.js',
        '/src/data/raeume.js',
        '/src/ui/raumpanel.js',
        '/src/ui/land.js',
        '/src/data/riten.js',
        '/src/scene/bikkurim3d.js',
        '/src/scene/landschaft.js',
        '/src/mikdash/orte.js',
        '/src/scene/gelaende.js',
        '/src/simulation/kalender.js',
        '/src/daten/stellen.js',
        '/src/data/recht.js',
        '/src/mikdash/kammern.js',
      ].map((p) => import(p)),
    );
  const maengel = [],
    zahl = {},
    ohneQuelle = [],
    pauschal = new Set();
  const melde = (wo, was, ist) => maengel.push(`${wo}: ${was}${ist === undefined ? '' : ' → ' + ist}`);

  // Karte in beiden Breiten; gemessen wird die echte Zeilenzahl
  const feld = document.createElement('div');
  feld.className = 'ob-farben';
  feld.style.cssText = 'position:fixed;left:0;top:0;z-index:9999';
  document.body.append(feld);
  const karte = erk.erzeugeKarte();
  feld.append(karte.el);
  const t = karte.el.querySelector('.ob-karte-text'),
    titel = karte.el.querySelector('.ob-karte-titel'),
    q = karte.el.querySelector('.ob-karte-quelle');
  const zeilen = (n) => Math.round(n.getBoundingClientRect().height / parseFloat(getComputedStyle(n).lineHeight));
  const blatt = document.createElement('div');
  blatt.className = 'ob-farben';
  document.body.append(blatt);

  let vorher = '';
  /** Prüft, was gerade im Bild ist; erwartet = Teil des Titels */
  function pruefe(art, wo, erwartet) {
    zahl[art] = (zahl[art] || 0) + 1;
    wo = `${art} ${wo}`;
    let k;
    try {
      k = erk.kurz();
    } catch (f) {
      return melde(wo, 'kurz() bricht ab', f.message);
    }
    if (Object.keys(k).join() !== 'titel,text,quelle') melde(wo, 'Felder', Object.keys(k).join());
    for (const f of ['titel', 'text', 'quelle'])
      if (!k[f]?.trim() || /undefined|\[object|null/.test(k[f])) melde(wo, f + ' fehlt', k[f]);
    if (erwartet && !k.titel.includes(erwartet) && !erwartet.includes(k.titel)) melde(wo, 'falscher Titel', k.titel);
    if (k.text && !/([.!?][»«“”"')]*|…)$/.test(k.text)) melde(wo, 'Text endet mitten im Satz', k.text);
    [titel.textContent, t.textContent, q.textContent] = [k.titel, k.text, k.quelle];
    for (const breite of [390, 440]) {
      karte.el.style.width = breite + 'px';
      if (zeilen(t) > 2) melde(wo, `mehr als zwei Zeilen bei ${breite} px`, k.text);
      if (zeilen(titel) > 2) melde(wo, `Titel über zwei Zeilen bei ${breite} px`, k.titel);
      if (zeilen(q) > 1) melde(wo, `Quelle über eine Zeile bei ${breite} px`, k.quelle);
    }
    try {
      if (erk.mehr(blatt) !== undefined) melde(wo, 'mehr() gibt etwas zurück; das Menü baute dann nicht neu auf');
    } catch (f) {
      return melde(wo, 'mehr() bricht ab', f.message);
    }
    const b = blatt.querySelectorAll('.ob-erklaerung');
    if (b.length !== 1) return melde(wo, 'mehr() hinterlässt', b.length + ' Blätter');
    if (!b[0].querySelector('h3').textContent.startsWith(k.titel)) melde(wo, 'mehr() zeigt anderen Titel');
    if (b[0].textContent.length < k.text.length + 20 || /undefined|\[object/.test(b[0].textContent))
      melde(wo, 'mehr() unvollständig');
    if (b[0].querySelector('script, img, iframe, [onclick]')) melde(wo, 'fremdes HTML in mehr()');
    for (const h of b[0].querySelectorAll('h4'))
      if (!h.parentElement.children[1]?.textContent.trim()) melde(wo, 'leerer Abschnitt', h.textContent);
    const quellen = b[0].querySelector('.ob-erklaerung-quellen');
    if (!quellen) melde(wo, 'Quellen fehlen');
    for (const a of b[0].querySelectorAll('a')) {
      if (!/^https:\/\//.test(a.href) || a.target !== '_blank' || !a.relList.contains('noopener'))
        melde(wo, 'Link unsicher', a.href);
      if (/sefaria\.org\/$|undefined/.test(a.href)) melde(wo, 'Link ohne Stelle', a.href);
    }
    for (const x of erk.zerlege(k.quelle)) if (x.pauschal) pauschal.add(`${wo} | ${k.quelle}`);
    if (k.quelle === 'Annahme') {
      ohneQuelle.push(wo);
      if (!b[0].querySelector('.ob-erklaerung-keine') && !quellen.querySelector('li'))
        melde(wo, 'Annahme nicht gekennzeichnet');
    }
    vorher = k.titel;
    return k;
  }

  // ---- Dienste aller Tagesarten: jeder Dienst mit eigener Beschreibung einmal, über drei Jahre ----
  e.sim.running = false;
  land.setCountryScope('mikdash');
  const gesehen = new Set(),
    arten = new Set();
  for (let d = '2024-01-01'; d <= '2026-12-31'; d = kal.addDays(d, 1)) {
    const fest = kal.festInfo(d);
    e.setDay(d, 10);
    for (const c of fest.code) arten.add(c);
    if (fest.shabbat) arten.add('Schabbat');
    e.events.forEach((ev, i) => {
      const s = [ev.title, ev.desc, ev.source].join('|');
      if (gesehen.has(s)) return;
      gesehen.add(s);
      m.waehleBlick('gesamt', true);
      m.mikdash.dienst = i;
      pruefe('Dienst', `${d} ${ev.title.slice(0, 60)}`, ev.title);
      // Dasselbe in der Stadtansicht, wo der Dienst nach der Uhr läuft
      const g = erk.zerlege(erk.kurz().quelle);
      if (g.some((x) => x.pauschal)) melde('Dienst ' + ev.title, 'nur pauschale Quelle', erk.kurz().quelle);
    });
  }
  m.mikdash.dienst = null;

  // ---- Orte im Mikdasch: gewählt, während anderswo Dienst ist; ohne Wahl nach dem Blick ----
  e.setDay('2026-01-14', 12);
  const wache = e.events.findIndex((x) => x.site === 'watch'),
    raeuchern = e.events.findIndex((x) => /Haktarat Ketoret/.test(x.title));
  for (const o of mo.ORTE) {
    m.waehleBlick('asara', true);
    m.mikdash.camera.target = [o.pos[0], o.pos[2], o.pos[1]];
    m.mikdash.camera.distance = 60;
    m.mikdash.dienst = /nizoz|moked/.test(o.id) ? raeuchern : wache;
    m.zeigeMikdashOrt(o.id);
    pruefe('Ort', o.id, o.name);
  }
  // Lehrtafeln: Die Kamera geht von Ecke zu Ecke, die Karte bleibt bei der Tafel. Ohne Wahl nennt nichts eine Tafel.
  const tafeln = mo.ORTE.filter((o) => o.lehre),
    ecken = [[164, 61], [134, 61], [134, 91], [164, 91]]; // prettier-ignore
  if (tafeln.length !== 10) melde('Lehrtafeln', 'zehn erwartet', tafeln.length);
  for (const [x, y] of ecken) {
    for (const o of tafeln) {
      m.waehleBlick('asara', true);
      m.zeigeMikdashOrt(o.id);
      m.mikdash.camera.target = [x, 20, y];
      m.mikdash.camera.distance = 12;
      pruefe('Lehrtafel', `${o.id} bei ${x}, ${y}`, o.name);
    }
    m.waehleBlick('asara', true);
    m.mikdash.camera.target = [x, 20, y];
    m.mikdash.camera.distance = 12;
    if (tafeln.some((o) => o.name === erk.kurz().titel)) melde('Lehrtafel', 'erscheint ohne Wahl', erk.kurz().titel);
  }
  // Wahl gilt nicht mehr, wenn man das Bild wegbewegt
  m.waehleBlick('altar', true);
  m.mikdash.dienst = wache;
  m.zeigeMikdashOrt('altar');
  pruefe('Ort', 'Altar gewählt', 'Misbeach');
  m.mikdash.camera.target = [262, 10, 67];
  pruefe('Ort', 'Altar gewählt, Bild auf der Ezrat Naschim', 'Ezrat Naschim');
  for (const [blick, name] of [
    ['heichal', 'Heichal'],
    ['altar', 'Misbeach'],
    ['innen', 'Heichal'],
    ['duchan', 'Duchan'],
    ['nashim', 'Ezrat Naschim'],
    ['tore', 'Zwei Chulda-Tore'],
  ]) {
    m.waehleBlick(blick, true);
    pruefe('Blick', blick, name);
  }
  // Dienst am gewählten Ort geht dem Ort vor
  m.waehleBlick('innen', true);
  m.zeigeMikdashOrt('ketoret');
  m.mikdash.dienst = raeuchern;
  pruefe('Vorrang', 'Dienst am Ort vor Ort', 'Haktarat Ketoret');
  if (!/Goldener Altar/.test(blatt.textContent)) melde('Vorrang', 'mehr() nennt den Ort nicht');
  m.mikdash.dienst = wache;
  pruefe('Vorrang', 'Ort, wenn der Dienst anderswo ist', 'Goldener Altar');
  m.mikdash.dienst = null;

  // ---- Zu Fuß in jeder Kammer: Wohin man auch schaut, die Karte nennt den Raum, in dem man steht ----
  m.waehleBlick('asara', true);
  m.mikdash.flug = null;
  m.mikdash.ort = null;
  const lage = m.mikdash.kammern;
  const stelle = (x, y, d) => {
    m.mikdash.camera.ich = { auge: [x, 19, y], d, neige: 0, weite: 1 };
    m.mikdash.camera.target = [x + Math.sin(d) * 13, 17, y + Math.cos(d) * 13];
    m.mikdash.camera.distance = 52;
  };
  for (const w of ['mischna', 'rambam']) {
    m.mikdash.kammern = w;
    m.mikdash.dienst = wache;
    const liste = kammern.kammerliste(w);
    for (const k of liste)
      for (const [a, b, c, d] of k.fl ?? []) {
        const x = (a + b) / 2,
          y = (c + d) / 2;
        for (const r of [0, 1.57, 3.14, -1.57]) {
          stelle(x, y, r);
          pruefe('Kammer', `${w} ${k.id} ${r}`, kammern.kammerBei(liste, x, y).name);
        }
      }
    stelle(35, -20, 3.14);
    pruefe('Kammer', w + ' Saal des Beit HaMoked', 'Beit HaMoked');
    // Der Sanhedrin tagt nebenan: in der Gasit sein Dienst, in der Lischkat HaGola die Kammer selbst
    const rat = e.events.findIndex((x) => x.site === 'gazit');
    if (rat < 0) melde('Kammer', 'kein Dienst in der Gasit an diesem Tag');
    m.mikdash.dienst = rat;
    for (const [id, titel] of [
      ['gola', 'Lischkat HaGola'],
      ['gasit-chol', e.events[rat]?.title],
    ]) {
      const [a, b, c, d] = liste.find((k) => k.id === id).fl[0];
      stelle((a + b) / 2, (c + d) / 2, 1.57);
      pruefe('Kammer', `${w} ${id} während der Rat tagt`, titel);
    }
  }
  Object.assign(m.mikdash, { kammern: lage, dienst: null });
  delete m.mikdash.camera.ich;

  // ---- Räume und Einrichtungen ----
  land.setCountryScope('jerusalem');
  const einrichtungen = (id) => {
    const r = raeume.ROOM_BY_ID.get(id);
    r.fixtures.forEach((f, i) => {
      panel.fixtureDetail(i);
      pruefe('Einrichtung', `${id}/${f.title}`, f.title);
    });
  };
  for (const r of raeume.ROOMS) {
    if (r.id === 'inner') continue;
    if (!panel.openRoom(r.id)) melde('Raum ' + r.id, 'öffnet nicht');
    pruefe('Raum', r.id, r.name);
    einrichtungen(r.id);
  }
  e.setDay('2026-09-21', 12);
  const innen = e.events.find((x) => x.type === 'gadol' && x.site === 'inner');
  e.sim.h = innen.h + 0.01;
  if (!panel.openRoom('inner')) melde('Raum inner', 'öffnet an Jom Kippur nicht');
  pruefe('Raum', 'inner', raeume.ROOM_BY_ID.get('inner').name);
  if (!/Hier geschieht gerade/.test(blatt.textContent)) melde('Raum inner', 'mehr() nennt den Dienst nicht');
  einrichtungen('inner');
  panel.closeRoom();

  // ---- Jerusalem ----
  for (const id of Object.keys(landschaft.LANDSCAPE_PRESETS)) {
    landschaft.setLandscape(id);
    pruefe('Landschaft', id);
  }

  // ---- Land: Städte, Regionen, Naturräume ----
  land.setCountryScope('land');
  land.countryOverview();
  pruefe('Land', 'Übersicht');
  for (const [id, c] of orte.LAND_SITE_BY_ID) {
    land.selectLandCity(id);
    pruefe('Stadt', id, c.name);
    land.landFocus(id);
    pruefe('Stadt', id + ' (Kartenausschnitt)', c.name);
  }
  for (const r of orte.LAND_REGIONS) {
    land.landFocus('region:' + r[0]);
    pruefe('Region', r[0], r[1]);
  }
  for (const g of gel.GEO_FEATURES) {
    land.landFocus('geo:' + g.id);
    pruefe('Naturraum', g.id, g.name);
  }

  // ---- Themen mit jedem Schritt und jedem Lehrfall ----
  const r = riten.ritual;
  const FAELLE = {
    moon: ['valid', 'late', 'clouds'].flatMap((c) =>
      ['messengers', 'fires'].map((signal) => () => Object.assign(r.moon, { case: c, signal })),
    ),
    tithes: [
      ...[1, 3, 7].flatMap((y) =>
        [true, false].map((x) => () => Object.assign(r.tithes, { kind: 'produce', year: y, redeem: x })),
      ),
      () => (r.tithes.kind = 'animals'),
    ],
    firstborn: ['kosher', 'donkey'].flatMap((kind) =>
      ['redeem', 'arifah'].flatMap((way) =>
        ['whole', 'blemish', 'exempt'].map((status) => () => Object.assign(r.firstborn, { kind, way, status })),
      ),
    ),
    pidyon: Object.keys(riten.PIDYON_CASES).flatMap((c) =>
      ['weekday', 'shabbat'].map((calendar) => () => Object.assign(r.pidyon, { case: c, calendar })),
    ),
    refuge: Object.keys(recht.REFUGE_CASES).flatMap((c) =>
      ['death', 'alive', 'none'].map((hp) => () => Object.assign(r.refuge, { case: c, hp })),
    ),
    eglah: [() => {}],
    para: [() => {}],
  };
  for (const scope of riten.RITUAL_SCOPES) if (!FAELLE[scope]) melde('Thema ' + scope, 'wird nicht geprüft');
  for (const [scope, faelle] of Object.entries(FAELLE)) {
    land.setCountryScope(scope);
    faelle.forEach((stelle, i) => {
      stelle();
      const n = scope === 'para' ? 16 : 10;
      for (let s = 0; s < n; s++) {
        riten.ritualJump(s);
        pruefe('Thema', `${scope} Fall ${i + 1} Schritt ${s + 1}`, riten.ritualStepData()[0]);
      }
    });
  }
  land.setCountryScope('bikkurim');
  for (const art of orte.BIK_SPECIES.keys())
    for (let s = 0; s < orte.BIK_STAGES.length; s++) {
      orte.country.bik.species = art;
      bik.bikJump(s);
      pruefe('Thema', `bikkurim Art ${art + 1} Schritt ${s + 1}`, orte.BIK_STAGES[s][0]);
    }

  // ---- stellen.js: jede Stelle führt eindeutig zu Sefaria, jeder Schlüssel gehört zu etwas im Bestand ----
  let stellenzahl = 0;
  for (const [tafel, eintraege] of Object.entries(stellen.STELLEN))
    for (const [k, x] of Object.entries(eintraege)) {
      for (const [ort, vermerk] of x.stellen || []) {
        stellenzahl++;
        const z = erk.zerlege(ort);
        if (z.length !== 1 || !z[0].adresse?.startsWith('https://www.sefaria.org/') || z[0].pauschal || !vermerk)
          melde(`stellen.js ${tafel}/${k}`, 'Stelle nicht eindeutig', ort);
      }
    }
  const titelAlle = [...gesehen].map((s) => s.split('|')[0].replace(/’/g, "'"));
  for (const k of Object.keys(stellen.STELLEN.dienst))
    if (!titelAlle.some((x) => x.startsWith(k.replace(/’/g, "'")))) melde('stellen.js', 'kein Dienst beginnt so', k);
  for (const k of Object.keys(stellen.STELLEN.ort)) if (!mo.ORT.has(k)) melde('stellen.js', 'kein Ort', k);
  for (const k of Object.keys(stellen.STELLEN.raum)) if (!raeume.ROOM_BY_ID.has(k)) melde('stellen.js', 'kein Raum', k);
  for (const k of Object.keys(stellen.STELLEN.stadt))
    if (!orte.LAND_SITE_BY_ID.has(k)) melde('stellen.js', 'keine Stadt', k);
  for (const k of Object.keys(landschaft.LANDSCAPE_PRESETS))
    if (!stellen.STELLEN.landschaft[k] && k !== 'temple') melde('stellen.js', 'Landschaft fehlt', k);

  // ---- wechsel(): meldet Änderungen, nur Änderungen, und meldet sich ab ----
  karte.entferne();
  if (karte.el.isConnected) melde('Karte', 'entferne() lässt sie stehen');
  const warte = (ms) => new Promise((f) => setTimeout(f, ms));
  let uhren = 0;
  const setze = window.setInterval,
    loesche = window.clearInterval,
    laufend = new Set();
  window.setInterval = (...a) => {
    const id = setze(...a);
    uhren++;
    laufend.add(id);
    return id;
  };
  window.clearInterval = (id) => {
    laufend.delete(id);
    loesche(id);
  };
  const a = [],
    b = [];
  const abA = erk.wechsel((k) => a.push(k)),
    abB = erk.wechsel((k) => b.push(k));
  if (uhren !== 1) melde('wechsel()', 'ein Takt für alle erwartet', uhren);
  await warte(700);
  if (a.length) melde('wechsel()', 'meldet ohne Änderung', a.length);
  bik.bikJump(3);
  await warte(700);
  if (a.length !== 1 || b.length !== 1)
    melde('wechsel()', 'eine Meldung je Änderung erwartet', a.length + '/' + b.length);
  if (a[0]?.titel !== orte.BIK_STAGES[3][0]) melde('wechsel()', 'meldet falschen Stand', a[0]?.titel);
  abA();
  abA();
  bik.bikJump(5);
  await warte(700);
  if (a.length !== 1) melde('wechsel()', 'meldet nach dem Abmelden weiter');
  if (b.length !== 2) melde('wechsel()', 'anderer Empfänger hört nichts mehr', b.length);
  abB();
  if (laufend.size) melde('wechsel()', 'Takt läuft ohne Empfänger weiter');
  bik.bikJump(1);
  await warte(500);
  if (b.length !== 2) melde('wechsel()', 'meldet nach dem Abmelden weiter');
  window.setInterval = setze;
  window.clearInterval = loesche;

  // ---- Einschleusung: Daten mit HTML bleiben Text ----
  const st = orte.BIK_STAGES[1],
    alt = [...st];
  st[1] = 'Vorher <img src=x onerror="window.eingeschleust=1"> nachher.';
  st[2] = 'javascript:alert(1); <b>Böse</b>; http://unsicher.example/';
  erk.mehr(blatt);
  await warte(100);
  if (
    window.eingeschleust ||
    blatt.querySelector('img') ||
    blatt.querySelector('a[href^="javascript"], a[href^="http:"]')
  )
    melde('mehr()', 'HTML aus Daten wird ausgeführt');
  if (!blatt.textContent.includes('<img src=x')) melde('mehr()', 'HTML aus Daten nicht als Text gezeigt');
  Object.assign(st, alt);

  // ---- Sätze trennen ----
  for (const [text, soll] of [
    ['Am 15. Adar wird geprüft. Danach nicht.', 2],
    ['Er ruft: »Barkai!« Dann folgt mehr.', 2],
    ['Es sind ca. 18 Figuren, z. B. Kohanim.', 1],
    ['Maß 2.5 Ellen (Middot 2:3).', 1],
  ])
    if (erk.saetze(text).length !== soll) melde('saetze()', text, erk.saetze(text).join(' | '));
  const lang =
    'Ein sehr langer Satz ohne jede Pause der einfach immer weiter geht und gar nicht aufhören will bis zum Ende.';
  const kurzung = erk.kuerze(lang);
  if (!lang.startsWith(kurzung.replace(/\s…$/, '') + ' ')) melde('kuerze()', 'mitten im Wort gekürzt', kurzung);

  feld.remove();
  blatt.remove();
  return { maengel, zahl, ohneQuelle, pauschal: [...pauschal], arten: [...arten], stellenzahl, vorher };
});
console.log(
  'Geprüft:',
  Object.entries(erg.zahl)
    .map(([k, n]) => `${n} × ${k}`)
    .join(', '),
);
console.log(`Tagesarten: ${erg.arten.join(', ')}`);
console.log(`Genaue Stellen in stellen.js: ${erg.stellenzahl}`);
console.log(`Ohne Quelle, als Annahme gekennzeichnet (${erg.ohneQuelle.length}): ${erg.ohneQuelle.join('; ')}`);
if (erg.pauschal.length)
  console.log(`Karte nennt ein ganzes Kapitel (${erg.pauschal.length}):\n  ${erg.pauschal.join('\n  ')}`);
if (skript.length) erg.maengel.push('Skriptfehler: ' + [...new Set(skript)].join(' | '));
for (const x of erg.maengel) console.log('FEHLT', x);
console.log(erg.maengel.length ? `${erg.maengel.length} Mängel` : 'Erklärungen in Ordnung');
await browser.close();
process.exit(erg.maengel.length ? 1 : 0);
