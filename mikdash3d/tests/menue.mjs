// Prüft das Aufklappmenü (src/oberflaechen/menue.js) an tests/menue.html: Maus, Tastatur, Finger, Querformat, Bildrand,
// nur eines offen, Fokusrückkehr, Auffrischen ohne Verlust.
// Aufruf: npm run dev in einem Fenster, dann: node tests/menue.mjs
import { createRequire } from 'node:module';
import path from 'node:path';
const require = createRequire(import.meta.url);
let pw;
try {
  pw = require('playwright');
} catch {
  pw = require(path.join(process.env.NODE_PATH || '/opt/node22/lib/node_modules', 'playwright'));
}
const adresse = new URL('tests/menue.html', process.env.URL_NEU || 'http://127.0.0.1:5199/').href;
const browser = await pw.chromium.launch();
const TELEFON = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };
let fehler = 0;
let anzahl = 0;
const pruefe = (name, ok, ist) => {
  anzahl++;
  if (ok) return console.log('ok   ', name);
  fehler++;
  console.log('FEHLT', name, ist === undefined ? '' : `→ ${JSON.stringify(ist)}`);
};

async function teil(name, optionen, ablauf) {
  console.log(`\n${name}`);
  const kontext = await browser.newContext(optionen);
  const s = await kontext.newPage();
  s.setDefaultTimeout(8000);
  const skript = [];
  s.on('pageerror', (e) => skript.push(e.message));
  await s.goto(adresse);
  await s.waitForFunction(() => window.probe);
  try {
    await ablauf(s);
  } catch (e) {
    pruefe(`${name}: Ablauf`, false, e.message.split('\n')[0]);
  }
  pruefe('keine Skriptfehler', !skript.length, skript);
  await kontext.close();
}

const offene = (s) =>
  s.evaluate(() => ['dienst', 'mehr', 'quelle', 'untenDienst', 'untenQuelle'].filter((n) => window.probe[n].offen));
const ist = async (s, ...namen) => JSON.stringify(await offene(s)) === JSON.stringify(namen);
const fokus = (s) =>
  s.evaluate(() => document.activeElement.firstChild?.textContent?.trim() || document.activeElement.id);
const fokusId = (s) => s.evaluate(() => document.activeElement.id);
const ruhe = (s) =>
  s.evaluate(async () => {
    // Zwei Bilder abwarten: Eine neue Fenstergröße meldet der Browser erst mit dem nächsten Bild.
    for (let i = 0; i < 2; i++) await new Promise((r) => requestAnimationFrame(r));
    await Promise.all(document.getAnimations().map((a) => a.finished.catch(() => {})));
  });
const sichtbar = (s) => s.locator('.ob-menue:not([hidden]) .ob-menue-feld').count();
const kasten = async (s) => {
  await ruhe(s);
  return s.locator('.ob-menue:not([inert]) .ob-menue-feld').boundingBox();
};
const protokoll = (s) => s.evaluate(() => window.probe.protokoll.splice(0));
const gewaehlt = (s) => s.evaluate(() => window.probe.gewaehlt.splice(0));
const rollstand = (s) => s.evaluate(() => document.querySelector('.ob-menue:not([inert]) .ob-menue-inhalt').scrollTop);
const imBild = (k, b, h) => k.x >= 0 && k.y >= 0 && k.x + k.width <= b + 0.5 && k.y + k.height <= h + 0.5;

await teil('Maus', { viewport: { width: 1280, height: 800 } }, async (s) => {
  await s.click('#dienst');
  let k = await kasten(s);
  const knopf = await s.locator('#dienst').boundingBox();
  pruefe('öffnet unter dem Knopf, linksbündig', k.y >= knopf.y + knopf.height && Math.abs(k.x - knopf.x) < 1, k);
  pruefe('Knopf ist golden', (await farbe(s, '#dienst')) === 'rgb(211, 178, 118)', await farbe(s, '#dienst'));
  await s.click('#mehr');
  pruefe('ein anderer Menüknopf wechselt mit einem Klick', await ist(s, 'mehr'), await offene(s));
  await ruhe(s);
  pruefe('nur ein Feld sichtbar', (await sichtbar(s)) === 1);
  k = await kasten(s);
  pruefe('rechts am Rand: Feld bleibt im Bild', imBild(k, 1280, 800), k);
  await s.click('#mehr');
  pruefe('zweiter Klick auf den Knopf schließt', await ist(s));

  await s.click('#quelle');
  k = await kasten(s);
  const unten = await s.locator('#quelle').boundingBox();
  pruefe('unten am Rand: Feld klappt nach oben', k.y + k.height <= unten.y && imBild(k, 1280, 800), k);
  await s.keyboard.press('Escape');

  await s.click('#dienst');
  await s.click('text=Kriat Schma');
  pruefe('Auswahl wirkt und schließt', (await ist(s)) && (await gewaehlt(s)).join() === 'Kriat Schma');
  pruefe('Fokus kehrt nach der Auswahl zurück', (await fokusId(s)) === 'dienst', await fokusId(s));

  await s.click('#dienst');
  await protokoll(s);
  await s.mouse.move(700, 500);
  await protokoll(s);
  await s.mouse.down();
  await s.mouse.move(760, 540, { steps: 4 });
  await s.mouse.up();
  let p = await protokoll(s);
  pruefe('Ziehen daneben schließt und erreicht die 3D-Fläche nicht', (await ist(s)) && !p.length, p);
  pruefe('Fokus kehrt nach dem Klick daneben zurück', (await fokusId(s)) === 'dienst', await fokusId(s));
  await s.click('#dienst');
  await s.mouse.dblclick(700, 500);
  p = await protokoll(s);
  pruefe('Doppelklick daneben löst keinen Doppelklick in der Fläche aus', !p.includes('dblclick'), p);
  await s.mouse.click(700, 500);
  p = await protokoll(s);
  pruefe(
    'danach reagiert die Fläche wieder',
    ['pointerdown', 'pointerup', 'click'].every((a) => p.includes(a)),
    p,
  );

  await s.click('#dienst');
  await s.click('#ton');
  pruefe('gewöhnlicher Knopf wirkt sofort, Menü schließt', (await ist(s)) && (await gewaehlt(s)).join() === 'ton');

  await s.click('#mehr');
  await s.click('text=Kammern nach Rambam');
  const schalter = s.locator('role=menuitemcheckbox');
  pruefe(
    'bleibtOffen: Menü bleibt, Schalter zeigt den neuen Stand',
    (await ist(s, 'mehr')) && (await schalter.getAttribute('aria-checked')) === 'false',
  );
  await gewaehlt(s);
  await s.locator('text=Sicherung laden').click({ force: true });
  pruefe('gesperrter Eintrag tut nichts', (await ist(s, 'mehr')) && !(await gewaehlt(s)).length);
  pruefe(
    'Text wird nicht als HTML gelesen',
    await s.evaluate(() => !window.eingeschleust && !document.querySelector('.ob-menue img')),
  );
  await s.hover('text=Kammer 4');
  await s.mouse.wheel(0, 300);
  await s.waitForFunction(() => document.querySelector('.ob-menue:not([inert]) .ob-menue-inhalt').scrollTop > 100);
  pruefe('lange Liste rollt im Menü', true);
  await s.evaluate(() => {
    document.body.style.cssText = 'overflow:auto;height:3000px';
    document.querySelector('.ob-menue:not([inert]) .ob-menue-inhalt').scrollTop = 1e6;
  });
  await s.mouse.wheel(0, 500);
  await s.waitForTimeout(250);
  pruefe('am Ende der Liste rollt die Seite nicht mit', (await s.evaluate(() => scrollY)) === 0);
  await s.evaluate(() => (document.body.style.cssText = ''));
  await s.keyboard.press('Escape');

  await s.click('#quelle');
  const regler = await s.locator('input[type=range]').boundingBox();
  await s.mouse.move(regler.x + 20, regler.y + regler.height / 2);
  await s.mouse.down();
  await s.mouse.move(200, 300, { steps: 3 });
  await s.mouse.up();
  pruefe('im Menü gedrückt, draußen losgelassen: bleibt offen', await ist(s, 'quelle'));
  pruefe('verschobenes Element bleibt eindeutig', (await s.locator('#altuhr').count()) === 1);
  await s.evaluate(() => window.probe.schliesseAlle());
  await ruhe(s);
  pruefe(
    'schliesseAlle schließt; Verschobenes bleibt im Dokument',
    (await ist(s)) && (await s.locator('#altuhr').count()) === 1,
  );
  await s.click('#quelle');
  pruefe(
    'erneutes Öffnen verdoppelt den freien Inhalt nicht',
    (await s.locator('.ob-menue:not([inert]) p').count()) === 1,
  );
  await s.evaluate(() => window.dispatchEvent(new CustomEvent('oberflaeche', { detail: { id: 'klassisch' } })));
  pruefe('Wechsel der Oberfläche schließt', await ist(s));

  await s.evaluate(() => {
    window.probe.dienst.oeffne();
    window.probe.dienst.entferne();
    window.probe.dienst.oeffne();
  });
  await s.click('#dienst');
  pruefe(
    'entferne räumt auf',
    (await ist(s)) &&
      (await s.locator('.ob-menue').count()) === 4 &&
      !(await s.locator('#dienst').getAttribute('aria-expanded')),
  );
});

function farbe(s, wahl) {
  return s.evaluate(async (w) => {
    await Promise.all(
      document
        .querySelector(w)
        .getAnimations()
        .map((a) => a.finished),
    );
    return getComputedStyle(document.querySelector(w)).backgroundColor;
  }, wahl);
}

await teil('Tastatur und Vorlesen', { viewport: { width: 1280, height: 800 } }, async (s) => {
  const a = (wahl, name) => s.locator(wahl).first().getAttribute(name);
  pruefe('geschlossen: aria-expanded=false', (await a('#dienst', 'aria-expanded')) === 'false');
  pruefe(
    'aria-haspopup unterscheidet Liste und freien Inhalt',
    (await a('#dienst', 'aria-haspopup')) === 'menu' && (await a('#quelle', 'aria-haspopup')) === 'dialog',
  );
  await s.focus('#dienst');
  await s.keyboard.press('Enter');
  pruefe('Enter öffnet, Fokus auf dem aktiven Eintrag', (await fokus(s)) === 'Schechitat HaTamid', await fokus(s));
  pruefe('offen: aria-expanded=true', (await a('#dienst', 'aria-expanded')) === 'true');
  const menue = s.getByRole('menu', { name: 'Dienste heute · 25. Siwan 5786' });
  pruefe('Menü mit Namen und genau einem aktiven Eintrag', (await menue.locator('[aria-checked=true]').count()) === 1);
  const abbild = await menue.ariaSnapshot();
  pruefe('Teile des Eintrags werden getrennt vorgelesen', /"Schechitat HaTamid jetzt Tamid 4:1"/.test(abbild), abbild);
  await protokoll(s);
  for (const [t, ziel] of [
    ['ArrowDown', 'Kriat Schma'],
    ['ArrowUp', 'Schechitat HaTamid'],
    ['End', 'Alle Dienste und Festtage …'],
    ['ArrowDown', 'Terumat HaDeschen'],
    ['ArrowUp', 'Alle Dienste und Festtage …'],
    ['Home', 'Terumat HaDeschen'],
    ['b', 'Birkat Kohanim'],
  ]) {
    await s.keyboard.press(t);
    pruefe(`${t} → ${ziel}`, (await fokus(s)) === ziel, await fokus(s));
  }
  const p = await protokoll(s);
  pruefe('Tasten im Menü erreichen die Seite nicht', !p.length, p);
  await s.keyboard.press('Enter');
  pruefe('Enter wählt', (await ist(s)) && (await gewaehlt(s)).join() === 'Birkat Kohanim');
  pruefe('Fokus zurück am Knopf', (await fokusId(s)) === 'dienst');
  await s.keyboard.press('ArrowDown');
  await s.keyboard.press('Space');
  pruefe('Pfeil öffnet, Leertaste wählt', (await gewaehlt(s)).join() === 'Birkat Kohanim' && (await ist(s)));
  await s.keyboard.press('ArrowUp');
  pruefe('Pfeil hinauf öffnet am Ende', (await fokus(s)) === 'Alle Dienste und Festtage …', await fokus(s));
  await protokoll(s);
  await s.keyboard.press('Escape');
  pruefe('Esc schließt, nur das Menü bekommt es', (await ist(s)) && !(await protokoll(s)).length);
  pruefe('Fokus nach Esc am Knopf', (await fokusId(s)) === 'dienst');
  await s.keyboard.press('Enter');
  await s.keyboard.press('Tab');
  pruefe(
    'Tab schließt und geht hinter dem Knopf weiter',
    (await ist(s)) && (await fokusId(s)) === 'ton',
    await fokusId(s),
  );
  await s.focus('#dienst');
  await s.keyboard.press('Enter');
  await s.keyboard.press('Shift+Tab');
  pruefe('Umschalt+Tab schließt und bleibt am Knopf', (await ist(s)) && (await fokusId(s)) === 'dienst');

  await s.focus('#quelle');
  await s.keyboard.press('Enter');
  pruefe('freier Inhalt ist ein Dialog mit Namen', await s.getByRole('dialog', { name: 'Quelle' }).isVisible());
  await ruhe(s);
  pruefe('kein Menü im freien Inhalt', (await s.getByRole('menu').count()) === 0);
  await s.keyboard.press('Tab');
  await s.keyboard.press('Tab');
  pruefe('Tab geht durch den Inhalt', (await fokus(s)) === 'Tamid 4:1' && (await ist(s, 'quelle')), await fokus(s));
  await s.keyboard.press('Tab');
  pruefe('Tab am Ende verlässt und schließt', (await ist(s)) && (await fokusId(s)) !== 'quelle', await fokusId(s));

  await s.focus('#mehr');
  await s.keyboard.press('Enter');
  await s.keyboard.press('End');
  await s.waitForTimeout(100);
  const e = await s.evaluate(() => {
    const [x, y] = [document.activeElement, document.activeElement.closest('.ob-menue-inhalt')].map((n) =>
      n.getBoundingClientRect(),
    );
    return x.top >= y.top && x.bottom <= y.bottom;
  });
  pruefe('Ende einer langen Liste rollt den Eintrag ins Bild', e);
});

await teil('Auffrischen bei offenem Menü', { viewport: { width: 1280, height: 800 } }, async (s) => {
  await s.focus('#dienst');
  await s.keyboard.press('Enter');
  await s.keyboard.press('ArrowDown');
  const r = await s.evaluate(async () => {
    const { probe } = window;
    const feld = document.querySelector('.ob-menue:not([inert])');
    const f = document.activeElement;
    let aenderungen = 0;
    const waechter = new MutationObserver((l) => (aenderungen += l.length));
    waechter.observe(feld, { subtree: true, childList: true, attributes: true, characterData: true });
    const warte = () => new Promise((w) => setTimeout(w, 20));
    for (let i = 0; i < 5; i++) probe.dienst.aktualisiere();
    await warte();
    const ohne = aenderungen;
    probe.stand.zusatz = 'noch 3 Minuten';
    probe.stand.tag = '26. Siwan';
    probe.dienst.aktualisiere();
    await warte();
    const mit = aenderungen - ohne;
    const text = feld.textContent;
    probe.stand.vorn = ['Früher Dienst'];
    probe.dienst.aktualisiere();
    const nachEinfuegen = document.activeElement === f;
    const i = probe.stand.dienste.indexOf('Kriat Schma');
    probe.stand.dienste[i] = 'Kriat Schma und Segen';
    probe.dienst.aktualisiere();
    const nachUmbenennen = document.activeElement === f && f.firstChild.textContent;
    probe.stand.dienste.reverse();
    probe.dienst.aktualisiere();
    const nachUmstellen = document.activeElement === f;
    const folge = [...feld.querySelectorAll('.ob-eintrag-text')].map((n) => n.textContent);
    probe.stand.dienste = probe.stand.dienste.filter((d) => d !== 'Kriat Schma und Segen');
    probe.dienst.aktualisiere();
    const nachbar = document.activeElement.className;
    return { ohne, mit, text, nachEinfuegen, nachUmbenennen, nachUmstellen, folge, nachbar };
  });
  pruefe('ohne Änderung wird nichts angefasst', r.ohne === 0, r.ohne);
  pruefe(
    'Zusatz und Überschrift werden nachgeführt',
    r.text.includes('noch 3 Minuten') && r.text.includes('26. Siwan'),
  );
  pruefe('und nur diese Stellen', r.mit > 0 && r.mit <= 4, r.mit);
  pruefe('Fokus bleibt beim Einfügen davor', r.nachEinfuegen);
  pruefe('Fokus bleibt beim Umbenennen', r.nachUmbenennen === 'Kriat Schma und Segen', r.nachUmbenennen);
  pruefe('Fokus bleibt beim Umstellen', r.nachUmstellen);
  pruefe(
    'Reihenfolge stimmt',
    r.folge[0] === 'Früher Dienst' && r.folge[1] === 'Birkat Kohanim' && r.folge.at(-1).startsWith('Alle Dienste'),
    r.folge,
  );
  pruefe('verschwindet der Eintrag, geht der Fokus auf den Nachbarn', r.nachbar.includes('ob-eintrag'), r.nachbar);
  await s.keyboard.press('Escape');

  await s.click('#mehr');
  const stand = await s.evaluate(async () => {
    const el = document.querySelector('.ob-menue:not([inert]) .ob-menue-inhalt');
    el.scrollTop = 400;
    window.probe.stand.schalter = false;
    for (let i = 0; i < 10; i++) {
      window.probe.mehr.aktualisiere();
      await new Promise((w) => setTimeout(w, 20));
    }
    return el.scrollTop;
  });
  pruefe('Rollstand bleibt', stand === 400, stand);
  const ziel = await s.locator('.ob-eintrag:has-text("Kammer 9")').first().boundingBox();
  await s.mouse.move(ziel.x + 30, ziel.y + 20);
  await s.mouse.down();
  await s.evaluate(() => window.probe.mehr.aktualisiere());
  await s.mouse.up();
  pruefe(
    'Auffrischen zwischen Drücken und Loslassen verliert den Klick nicht',
    (await gewaehlt(s)).join() === 'Kammer 9',
  );

  const zaehlung = await s.evaluate(() => {
    const knopf = document.getElementById('vorher');
    let aufbau = 0;
    let nach = 0;
    const m = window.probe.erzeugeMenue({
      knopf,
      titel: 'Bleibend',
      inhalt: (el) => {
        aufbau++;
        el.append(document.createElement('input'));
        return () => nach++;
      },
    });
    m.oeffne();
    m.aktualisiere();
    m.schliesse();
    m.oeffne();
    const leer = window.probe.erzeugeMenue({ knopf: document.getElementById('ton'), titel: 'Leer', inhalt: () => [] });
    leer.oeffne();
    const text = document.querySelector('.ob-menue-leer')?.textContent;
    leer.schliesse();
    return { aufbau, nach, text };
  });
  pruefe(
    'bleibender freier Inhalt: ein Aufbau, danach nur Nachführen',
    zaehlung.aufbau === 1 && zaehlung.nach === 2,
    zaehlung,
  );
  pruefe('leere Liste sagt es', zaehlung.text === 'Nichts vorhanden', zaehlung.text);
});

// Finger über das Browserprotokoll, damit echtes Rollen und echte Abbrüche entstehen. Die Zeitstempel sind vorgegeben,
// damit das Tempo des Wischens nicht von der Auslastung des Rechners abhängt.
async function wische(s, x, von, bis, { schritte = 8, takt = 16, halt = 0 } = {}) {
  const c = await s.context().newCDPSession(s);
  let ms = Date.now();
  const sende = (type, y) =>
    c.send('Input.dispatchTouchEvent', { type, timestamp: ms / 1000, touchPoints: y === undefined ? [] : [{ x, y }] });
  await sende('touchStart', von);
  for (let i = 1; i <= schritte; i++) {
    ms += takt;
    await sende('touchMove', von + ((bis - von) * i) / schritte);
    await s.waitForTimeout(takt);
  }
  ms += halt;
  await sende('touchEnd');
  await s.waitForTimeout(500); // Chromium verschluckt ein Tippen, solange ein schnelles Wischen nachläuft
}

await teil('Finger, Hochformat 390 × 844', TELEFON, async (s) => {
  await s.tap('#unten-dienst');
  let k = await kasten(s);
  pruefe(
    'Blatt liegt unten über die ganze Breite',
    k.x === 0 && k.width === 390 && Math.abs(k.y + k.height - 844) < 1,
    k,
  );
  const letzter = await s.locator('.ob-menue:not([inert]) .ob-eintrag').last().boundingBox();
  const leiste = await s.locator('.ob-fussleiste').boundingBox();
  pruefe('Fußleiste verdeckt keinen Eintrag', letzter.y + letzter.height <= leiste.y + 1, [letzter, leiste]);
  const klein = await s.evaluate(() =>
    [...document.querySelectorAll('.ob-knopf, .ob-menue:not([inert]) button')]
      .map((n) => [n.textContent, n.getBoundingClientRect()])
      .filter(([, r]) => r.width && (r.width < 44 || r.height < 44))
      .map(([t]) => t),
  );
  pruefe('alle Tippziele mindestens 44 px', !klein.length, klein);
  await s.tap('#unten-quelle');
  pruefe('anderer Knopf der Fußleiste wechselt mit einem Tippen', await ist(s, 'untenQuelle'), await offene(s));
  await protokoll(s);
  await s.touchscreen.tap(200, 200);
  await s.waitForTimeout(350);
  let p = await protokoll(s);
  pruefe('Tippen daneben schließt und erreicht die 3D-Fläche nicht', (await ist(s)) && !p.length, p);
  await s.touchscreen.tap(200, 200);
  p = await protokoll(s);
  pruefe('danach reagiert die Fläche wieder', p.includes('pointerdown') && p.includes('click'), p);
  await s.tap('#unten-dienst');
  await ruhe(s);
  await protokoll(s);
  await wische(s, 200, 150, 260);
  p = await protokoll(s);
  pruefe('Wischen daneben schließt und dreht die 3D-Fläche nicht', (await ist(s)) && !p.length, p);

  await s.tap('#unten-dienst');
  k = await kasten(s);
  await wische(s, 200, k.y + 100, k.y + 180);
  pruefe('kurzes, flottes Wischen nach unten schließt', await ist(s));
  await ruhe(s);
  pruefe('Blatt ist danach weg', (await sichtbar(s)) === 0);
  pruefe('Wischen hat nichts ausgewählt', !(await gewaehlt(s)).length);

  await s.tap('#unten-dienst');
  k = await kasten(s);
  await wische(s, 200, k.y + 10, k.y + 60, { halt: 200 });
  const zurueck = await kasten(s);
  pruefe('kurzes Ziehen federt zurück', (await ist(s, 'untenDienst')) && Math.abs(zurueck.y - k.y) < 1, zurueck);
  await wische(s, 200, k.y + 100, k.y + 350, { takt: 60, halt: 200 });
  pruefe('weites, langsames Ziehen schließt', await ist(s));
  await s.tap('#unten-dienst');
  k = await kasten(s);
  await s.touchscreen.tap(195, k.y + 12);
  pruefe('Tippen auf den Griff schließt', await ist(s));

  await s.tap('#mehr');
  k = await kasten(s);
  pruefe('langes Blatt lässt oben Platz', k.y >= 56, k);
  await wische(s, 200, 600, 300);
  await s.waitForTimeout(400);
  const tief = await rollstand(s);
  pruefe('Wischen nach oben rollt die Liste', tief > 100 && (await ist(s, 'mehr')), tief);
  await wische(s, 200, 300, 400);
  pruefe('Wischen nach unten rollt zuerst zurück', (await rollstand(s)) < tief && (await ist(s, 'mehr')));
  await s.evaluate(() => (document.querySelector('.ob-menue:not([inert]) .ob-menue-inhalt').scrollTop = 0));
  await s.waitForTimeout(100);
  await wische(s, 200, 300, 480);
  pruefe('erst am Anfang der Liste zieht es das Blatt zu', await ist(s));
  await ruhe(s);
  await s.tap('#mehr');
  await ruhe(s);
  await s.tap('text=Kammer 2');
  pruefe('Tippen wählt und schließt', (await ist(s)) && (await gewaehlt(s)).join() === 'Kammer 2');
});

await teil('Finger, Querformat 844 × 390', { ...TELEFON, viewport: { width: 844, height: 390 } }, async (s) => {
  await s.tap('#mehr');
  let k = await kasten(s);
  pruefe('Blatt von unten, mittig, im Bild', Math.abs(k.y + k.height - 390) < 1 && k.x > 0 && imBild(k, 844, 390), k);
  pruefe(
    'und rollbar',
    await s.evaluate(() => {
      const el = document.querySelector('.ob-menue:not([inert]) .ob-menue-inhalt');
      return el.scrollHeight > el.clientHeight && el.clientHeight > 150;
    }),
  );
  await s.setViewportSize({ width: 390, height: 844 });
  k = await kasten(s);
  pruefe('Drehen bei offenem Menü legt es neu', (await ist(s, 'mehr')) && k.width === 390 && imBild(k, 390, 844), k);
  await s.setViewportSize({ width: 1000, height: 800 });
  k = await kasten(s);
  pruefe('großer Schirm: wieder unter dem Knopf', k.width <= 400 && k.y > 50 && k.y < 80 && imBild(k, 1000, 800), k);
});

await teil('Ruhige Bewegung', { ...TELEFON, reducedMotion: 'reduce' }, async (s) => {
  await s.tap('#unten-dienst');
  pruefe('öffnet ohne Bewegung', (await s.evaluate(() => document.getAnimations().length)) === 0);
  await s.keyboard.press('Escape');
  pruefe('schließt sofort', (await sichtbar(s)) === 0);
});

for (const [breite, hoehe] of [
  [1440, 900],
  [820, 1180],
  [720, 520],
  [320, 568],
  [667, 375],
])
  await teil(`Bildrand ${breite} × ${hoehe}`, { viewport: { width: breite, height: hoehe } }, async (s) => {
    const raus = await s.evaluate(async () => {
      const knopf = document.getElementById('vorher');
      knopf.style.position = 'fixed';
      const m = window.probe.erzeugeMenue({
        knopf,
        titel: 'Rand',
        inhalt: () =>
          Array.from({ length: 9 }, (_, i) => ({ text: `Ein recht langer Eintrag Nummer ${i}`, wahl() {} })),
      });
      const raus = [];
      for (const x of [0, 0.3, 0.6, 1])
        for (const y of [0, 0.4, 0.7, 1]) {
          knopf.style.left = `${x * (innerWidth - 46)}px`;
          knopf.style.top = `${y * (innerHeight - 46)}px`;
          m.oeffne();
          document.getAnimations().forEach((a) => a.finish());
          const el = document.querySelector('.ob-menue:not([inert]) .ob-menue-feld');
          const f = el.getBoundingClientRect();
          const k = knopf.getBoundingClientRect();
          const drin = f.left >= 0 && f.top >= 0 && f.right <= innerWidth + 0.5 && f.bottom <= innerHeight + 0.5;
          const blatt = el.parentElement.classList.contains('ob-blatt');
          const frei = blatt || f.bottom <= k.top || f.top >= k.bottom;
          if (!drin || !frei || f.height < 150) raus.push({ x, y, f: f.toJSON() });
          m.schliesse({ sofort: true });
        }
      return raus;
    });
    pruefe('an 16 Stellen ganz im Bild, Knopf bleibt frei', !raus.length, raus);
  });

await browser.close();
console.log(`\n${anzahl - fehler} von ${anzahl} Prüfungen bestanden`);
if (fehler) process.exit(1);
