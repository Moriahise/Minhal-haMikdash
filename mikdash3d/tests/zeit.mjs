// Prüft die Uhr: Echtzeit und Ruhig folgen der Geräteuhr (langsame Bilder, verdeckter Tab, Mitternacht, Zeitumstellung),
// „Zum nächsten Dienst“, das Mitlaufen mit Jerusalem, alte Spielstände; die schnellen Stufen gegen Version 13.1.
// Aufruf: npm run dev in einem Fenster, dann: node tests/zeit.mjs. Die Geräteuhr wird im Browser gestellt, niemand wartet.
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const require = createRequire(import.meta.url);
let pw;
try {
  pw = require('playwright');
} catch {
  pw = require(path.join(process.env.NODE_PATH || '/opt/node22/lib/node_modules', 'playwright'));
}
const NEU = process.env.URL_NEU || 'http://127.0.0.1:5199/?ansicht=klassisch',
  ALT =
    'file://' +
    path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../app/Minhal_HaMikdash_Lebendiges_13.1.html'),
  ECHT = 86400,
  RUHIG = 8640,
  MIN = 60000,
  STD = 60 * MIN,
  TAG = 24 * STD,
  SPEICHER = 'minhal_living_year_v1';
const browser = await pw.chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const fehler = [];
const pruefe = (ok, text) => (ok ? console.log('ok   ', text) : (fehler.push(text), console.log('FEHLT', text)));

/** Uhrzeit in Jerusalem, unabhängig vom Programm gerechnet: [Datum, Stunden] */
const jerusalem = (ms) => {
  const [d, z] = new Date(ms).toLocaleString('sv-SE', { timeZone: 'Asia/Jerusalem' }).split(' '),
    [a, b, c] = z.split(':').map(Number);
  return [d, a + b / 60 + (c + (((ms % 1000) + 1000) % 1000) / 1000) / 3600];
};
const inMs = ([iso, h]) => Date.parse(iso + 'T00:00:00Z') + h * STD;

/** Seite mit gestellter Uhr: Bilder entstehen nur auf Zuruf, gezeichnet wird nicht. */
async function seite(start, { url = NEU, stand } = {}) {
  const page = await browser.newPage({ viewport: { width: 1300, height: 900 } });
  page.on('pageerror', (e) => fehler.push('Skript: ' + e.message));
  await page.addInitScript(
    ({ start, stand, SPEICHER }) => {
      const D = Date;
      let jetzt = start,
        seitStart = 0;
      window.Date = class extends D {
        constructor(...a) {
          a.length ? super(...a) : super(jetzt);
        }
        static now() {
          return jetzt;
        }
      };
      performance.now = () => seitStart;
      window.requestAnimationFrame = () => 0;
      WebGLRenderingContext.prototype.drawArrays = () => {};
      window.vor = (ms) => ((seitStart += ms), (jetzt += ms));
      window.stelle = (ms) => (jetzt = ms); // jemand verstellt die Geräteuhr
      window.uhr = () => jetzt;
      if (stand) localStorage.setItem(SPEICHER, stand);
      localStorage.setItem('minhal_3d_grafik', 'schnell'); // jedes Bild zählt; die Sparstufe ließe jedes zweite aus
    },
    { start, stand, SPEICHER },
  );
  await page.goto(url, { waitUntil: 'load' });
  if (url === NEU) {
    await page.waitForFunction(() => globalThis.ritualReady);
    await page.evaluate(async () => {
      window.e = await import('/src/simulation/engine.js');
      window.z = await import('/src/simulation/zeit.js');
      window.bild = (await import('/src/simulation/schleife.js')).frame;
      const { DREI } = await import('/src/scene/mesh3d.js');
      if (DREI.aktiv) {
        while (!DREI.renderer) await new Promise((r) => setTimeout(r, 50));
        DREI.renderer.zeichne = () => {};
      }
      vor(1000);
      bild(performance.now());
      /** Zeit vergeht (ms), danach entsteht ein Bild */
      window.lauf = (...schritte) => {
        for (const ms of schritte) {
          vor(ms);
          bild(performance.now());
        }
        return lies();
      };
      window.lies = () => ({
        jetzt: uhr(),
        ort: [e.sim.iso, e.sim.h],
        speed: e.sim.speed,
        laeuft: e.sim.running,
        mit: z.mitlaufend(),
        gebucht: e.sim.completed.length,
        dienst: e.events[e.activeIndex()].title,
        anzeige: document.getElementById('clock').textContent,
        stufe: document.getElementById('speed').value,
      });
    });
  }
  return page;
}
const lauf = (page, ...schritte) => page.evaluate((s) => lauf(...s), schritte);
/** Abweichung von der Uhr in Jerusalem in Sekunden */
const abstand = (s) => (inMs(s.ort) - inMs(jerusalem(s.jetzt))) / 1000;
const fast = (s, grenze = 1) => Math.abs(abstand(s)) <= grenze;
const kurz = (s) => `${s.ort[0]} ${s.anzeige}, ${abstand(s).toFixed(3)} s neben Jerusalem`;
/** Bildabstände, die zusammen genau zehn Minuten ergeben */
const zehnMinuten = (abstandNr) => {
  const l = [];
  for (let rest = 10 * MIN; rest > 0; rest -= l.at(-1)) l.push(Math.min(rest, abstandNr(l.length)));
  return l;
};
const FLUESSIG = zehnMinuten((i) => 16 + (i % 3 ? 1 : 0)),
  LOCKER = zehnMinuten(() => 100),
  STOCKEND = zehnMinuten((i) => 40 + ((i * 7919) % 3700));

const MORGENS = Date.parse('2026-12-22T07:30:00Z'); // 9:30 Uhr in Jerusalem

const abMit = (page, start, schritte, loop = true) =>
  page.evaluate(
    ([start, schritte, loop]) => {
      stelle(start);
      z.jetztInJerusalem();
      e.sim.loop = loop;
      e.sim.completed = [];
      const vorher = lauf(20);
      return { vorher, nachher: lauf(...schritte), tage: [...e.sim.completed], jahr: e.Y.year, loop: e.sim.loop };
    },
    [start, schritte, loop],
  );

// ---------- Genauigkeit ----------
async function genauigkeit() {
  let p = await seite(MORGENS);
  for (const [speed, name] of [
    [ECHT, 'Echtzeit'],
    [RUHIG, 'Ruhig'],
  ]) {
    const viele = speed === ECHT ? FLUESSIG : LOCKER;
    for (const [art, schritte] of [
      [`${viele.length} flüssige Bilder`, viele],
      [`${STOCKEND.length} stockende Bilder, bis 3,7 s`, STOCKEND],
      ['Tab 10 Minuten verdeckt', [10 * MIN]],
      ['Gerät 8 Stunden zugeklappt', [8 * STD]],
    ]) {
      const { vorher, nachher } = await p.evaluate(
        ([speed, schritte]) => {
          z.setzeStufe(speed);
          e.setDay('2026-06-10', 6);
          lauf(20);
          return { vorher: lies(), nachher: lauf(...schritte) };
        },
        [speed, schritte],
      );
      const ist = (inMs(nachher.ort) - inMs(vorher.ort)) / (ECHT / speed),
        soll = nachher.jetzt - vorher.jetzt;
      pruefe(Math.abs(ist - soll) < 1000, `${name}, ${art}: ${((ist - soll) / 1000).toFixed(3)} s Abweichung`);
    }
  }
  let s = await p.evaluate(() => {
    z.setzeStufe(86400);
    e.setDay('2026-06-10', 6.5);
    z.setzeLauf(false);
    const pause = lauf(20, 3600000).ort[1];
    z.setzeLauf(true);
    return { pause, weiter: lauf(20).ort[1] };
  });
  pruefe(s.pause === 6.5 && s.weiter - 6.5 < 0.001, 'Pause hält die Uhr, danach wird nichts nachgeholt');
  s = await p.evaluate(() => {
    e.setDay('2026-06-10', 6.5);
    lauf(20);
    const vorher = lies().ort[1];
    stelle(uhr() - 7200000);
    return { rueck: lauf(0, 20, 20).ort[1] - vorher, danach: lauf(60000).ort[1] - vorher };
  });
  pruefe(s.rueck >= 0 && s.rueck < 0.001 && s.danach * 3600 > 59, 'zurückgestellte Geräteuhr: kein Rückwärtslauf');
  s = await p.evaluate(async () => {
    const { TAKT } = await import('/src/ui/musiktakt.js'),
      alt = TAKT.wartet,
      weit = (speed) => {
        z.setzeStufe(speed);
        e.setDay('2026-06-10', 11.99);
        return lauf(...Array(900).fill(200)).ort[1];
      };
    TAKT.wartet = () => true;
    const r = { echt: weit(86400), beobachten: weit(180) };
    TAKT.wartet = alt;
    return r;
  });
  pruefe(s.echt > 12.03 && s.beobachten < 12, '„Dienst wartet auf das Lied“ gilt nur für die schnellen Stufen');
}

// ---------- Mitlaufen ----------
async function mitlaufen() {
  let p = await seite(MORGENS);
  let s;
  await p.evaluate(() => {
    z.setzeStufe(60);
    z.jetztInJerusalem();
  });
  s = await lauf(p, 20);
  pruefe(s.mit && s.laeuft && s.speed === ECHT && s.stufe === '86400' && fast(s), 'Jetzt in Jerusalem: ' + kurz(s));
  pruefe(/^\d\d:\d\d:\d\d$/.test(s.anzeige), 'Echtzeit zeigt Sekunden: ' + s.anzeige);
  for (const [art, schritte] of [
    ['flüssig', LOCKER],
    ['stockend', STOCKEND],
    ['nach drei Stunden im verdeckten Tab', [3 * STD]],
  ]) {
    s = await lauf(p, ...schritte);
    pruefe(s.mit && fast(s), `mitlaufend ${art}: ${kurz(s)}`);
  }
  // Anzeige und Uhr an jeder Sekunde einer Stunde
  s = await p.evaluate(() => {
    let falsch = 0;
    for (let i = 0; i < 3600; i++) {
      lauf(1000);
      e.refresh();
      const soll = new Date(uhr()).toLocaleTimeString('de-DE', { timeZone: 'Asia/Jerusalem', hour12: false });
      if (document.getElementById('clock').textContent !== soll) falsch++;
    }
    return falsch;
  });
  pruefe(s === 0, `angezeigte Sekunden stimmen (${s} von 3600 falsch)`);
  s = await p.evaluate(() => {
    document.getElementById('help').click();
    const offen = lauf(20, 600000);
    document.getElementById('close').click();
    return { offen, zu: lauf(20) };
  });
  pruefe(
    s.offen.mit && abstand(s.offen) < -500 && s.zu.mit && fast(s.zu),
    'offenes Fenster hält die Uhr an, danach läuft sie wieder mit',
  );
  await p.evaluate(() => {
    z.jetztInJerusalem();
    z.setzeStufe(86400);
    z.setzeLauf(true);
    document.getElementById('loop').click();
    document.getElementById('loop').click();
    document.querySelector('[data-scope="jerusalem"]').click();
    document.querySelector('[data-scope="mikdash"]').click();
  });
  s = await lauf(p, 20, 5000);
  pruefe(s.mit && fast(s), 'Ansicht, Jahreskreis und dieselbe Stufe beenden das Mitlaufen nicht');
  for (const [name, tat, bleibtStehen] of [
    ['Regler', () => ((f) => ((f.value = 700), f.dispatchEvent(new Event('input'))))(document.getElementById('time'))],
    ['Tagesleiste', () => document.querySelector('#timeline button:nth-child(3)').click()],
    [
      'Kalender, auch derselbe Tag',
      () => {
        document.getElementById('calendar').click();
        document.querySelector(`#modalbody [data-date="${e.sim.iso}"]`).click();
      },
    ],
    ['Monatsleiste', () => document.querySelector('#yearbar button:nth-child(4)').click()],
    [
      'anderes Tempo',
      () => ((f) => ((f.value = '8640'), f.dispatchEvent(new Event('change'))))(document.getElementById('speed')),
    ],
    ['Pause', () => document.getElementById('play').click(), true],
    ['Nächster Tag', () => document.getElementById('next').click()],
    [
      'Dienst im Mikdash gewählt',
      () => ((f) => ((f.value = '5'), f.onchange({ target: f })))(document.getElementById('mikdashdienst')),
      true,
    ],
    ['setzeStufe', () => z.setzeStufe(180)],
    ['setzeLauf aus und gleich wieder an', () => (z.setzeLauf(false), z.setzeLauf(true))],
    ['naechsterDienst', () => z.naechsterDienst()],
  ]) {
    const r = await p.evaluate(
      ([tat]) => {
        z.jetztInJerusalem();
        const vorher = lauf(20, 2000).mit;
        (0, eval)('(' + tat + ')')();
        const sofort = z.mitlaufend(),
          direkt = lies().ort,
          danach = lauf(20, 1000);
        return { vorher, sofort, direkt, danach };
      },
      [tat.toString()],
    );
    pruefe(
      r.vorher && !r.sofort && !r.danach.mit && r.danach.laeuft === !bleibtStehen,
      `von Hand geändert, läuft nicht mehr mit: ${name}`,
    );
  }
  s = await p.evaluate(() => {
    z.jetztInJerusalem();
    e.setDay('2026-12-22', 10);
    return lauf(20, 60000);
  });
  pruefe(!s.mit && Math.abs(s.ort[1] - 10 - 1 / 60) * 3600 < 1, 'verstellte Uhr läuft von der neuen Zeit aus weiter');
  s = await p.evaluate(() => {
    z.setzeStufe(60);
    document.getElementById('israelnow').click();
    const schnell = [z.mitlaufend(), e.sim.speed];
    z.setzeStufe(86400);
    document.getElementById('israelnow').click();
    return { schnell, echt: [z.mitlaufend(), e.sim.speed] };
  });
  pruefe(
    s.schnell.join() === 'false,60' && s.echt.join() === 'true,86400',
    'Knopf „Jetzt in Israel“: im Zeitraffer wie bisher, in Echtzeit mitlaufend',
  );
}

// ---------- Mitternacht, mehrere Tage, Jahreswechsel, lange Pausen ----------
async function tageswechsel() {
  let p = await seite(MORGENS);
  let s;
  /** Stellt die Geräteuhr, beginnt mitzulaufen und lässt dann Zeit vergehen. */
  let r = await abMit(
    p,
    Date.parse('2026-06-10T20:55:00Z'),
    zehnMinuten(() => 500),
  );
  pruefe(
    r.vorher.ort[0] === '2026-06-10' && r.nachher.ort[0] === '2026-06-11' && fast(r.nachher) && r.nachher.mit,
    'über Mitternacht: ' + kurz(r.nachher),
  );
  pruefe(r.tage.join() === '2026-06-10', 'der beendete Tag ist einmal gebucht');
  r = await abMit(p, Date.parse('2026-06-10T09:00:00Z'), [3 * TAG + 5 * STD]);
  pruefe(
    fast(r.nachher) && r.nachher.mit && r.tage.join() === '2026-06-10,2026-06-11,2026-06-12',
    `drei Tage zugeklappt: ${kurz(r.nachher)}, gebucht ${r.tage}`,
  );
  r = await abMit(p, Date.parse('2026-06-10T09:00:00Z'), [90 * TAG]);
  pruefe(fast(r.nachher) && r.nachher.mit && !r.tage.length, `90 Tage Pause: ${kurz(r.nachher)}, Sprung ohne Buchung`);
  r = await abMit(p, Date.parse('2026-09-11T09:00:00Z'), [2 * TAG], false); // Rosch Haschana 5787 am 12.9.2026
  pruefe(
    r.jahr === 5787 && fast(r.nachher) && r.nachher.mit && r.tage.join() === '2026-09-12' && r.loop === false,
    `Jahreswechsel ohne „Jahreskreis wiederholen“: ${kurz(r.nachher)}, Jahr ${r.jahr}`,
  );
  r = await abMit(p, Date.parse('2026-06-10T09:00:00Z'), [400 * TAG]);
  pruefe(fast(r.nachher) && r.nachher.mit && r.jahr === 5787, `400 Tage Pause: ${kurz(r.nachher)}, Jahr ${r.jahr}`);
  s = await p.evaluate(() => {
    const ab = (iso, h, speed, loop, ms) => {
      e.setDay(iso, h);
      Object.assign(e.sim, { speed, loop, running: true, completed: [] });
      lauf(20);
      const r = lauf(ms);
      return `${r.ort[0]} ${r.ort[1].toFixed(2)} ${r.laeuft} ${r.gebucht}`;
    };
    return [
      ab('2026-06-10', 23.5, 86400, true, 3600000),
      ab('2026-06-10', 12, 8640, true, 12 * 3600000), // 5 Tage
      ab('2026-06-10', 12, 8640, true, 24 * 7 * 3600000), // 70 Tage
      ab('2026-09-10', 12, 8640, false, 12 * 3600000), // nur bis zum Jahresende
      ab('2026-09-01', 12, 8640, false, 24 * 7 * 3600000),
    ];
  });
  pruefe(s[0] === '2026-06-11 0.50 true 1', 'Echtzeit ohne Mitlaufen über Mitternacht: ' + s[0]);
  pruefe(s[1] === '2026-06-15 12.00 true 5', 'Ruhig, 12 Stunden Pause: ' + s[1]);
  pruefe(s[2] === '2026-08-19 12.00 true 0', 'Ruhig, sieben Tage Pause: ' + s[2]);
  pruefe(/^2026-09-11 24.00 false 2$/.test(s[3]), 'ohne Wiederholung endet der Lauf am Jahresende: ' + s[3]);
  pruefe(/^2026-09-11 24.00 false 1$/.test(s[4]), 'ebenso nach sehr langer Pause: ' + s[4]);
}

// ---------- Zeitumstellung ----------
async function zeitumstellung() {
  let p = await seite(MORGENS);
  let r;
  for (const [name, start, soll] of [
    ['Beginn der Sommerzeit', '2026-03-26T23:55:00Z', '03:05'],
    ['Ende der Sommerzeit', '2026-10-24T22:55:00Z', '01:05'],
  ]) {
    r = await abMit(
      p,
      Date.parse(start),
      [...zehnMinuten(() => 700), 5000], // die Anzeige erneuert sich nur alle 200 ms
    );
    pruefe(
      r.vorher.anzeige.startsWith('01:55') && r.nachher.anzeige.startsWith(soll) && fast(r.nachher) && r.nachher.mit,
      `${name}: 01:55 → ${kurz(r.nachher)}`,
    );
  }
}

// ---------- Zum nächsten Dienst ----------
async function naechster() {
  let p = await seite(MORGENS);
  let s;
  for (const [tag, name] of [
    ['2026-06-10', 'Werktag'],
    ['2026-06-13', 'Schabbat'],
    ['2026-04-01', 'Erew Pessach'],
    ['2026-09-21', 'Jom Kippur'],
    ['2026-09-28', 'Chol haMoed Sukkot'],
  ]) {
    s = await p.evaluate((tag) => {
      e.setDay(tag, 0);
      Object.assign(e.sim, { speed: 8640, running: false, loop: true, completed: [] });
      const zeiten = [...new Set(e.events.map((v) => v.h))],
        mangel = [];
      for (const h of zeiten.slice(1)) {
        z.naechsterDienst();
        const v = e.events[e.activeIndex()];
        if (e.sim.iso !== tag || e.sim.h !== h || v.h !== h) mangel.push(`${h} → ${e.sim.iso} ${e.sim.h} ${v.title}`);
        if (document.getElementById('eventname').textContent !== v.title) mangel.push('Anzeige ' + v.title);
      }
      z.naechsterDienst();
      return { n: zeiten.length, mangel, ...lies() };
    }, tag);
    pruefe(
      s.n > 9 &&
        !s.mangel.length &&
        inMs(s.ort) === Date.parse(tag) + TAG &&
        s.dienst === 'Nachtwache' &&
        s.gebucht === 1 &&
        s.speed === RUHIG &&
        !s.laeuft,
      `${name}: ${s.n} Dienste der Reihe nach, dann ${s.ort[0]}; Stufe und Pause bleiben ${s.mangel}`,
    );
  }
  s = await p.evaluate(() => {
    document.querySelector('[data-scope="mikdash"]').click();
    e.setDay('2026-06-10', 6);
    const f = document.getElementById('mikdashdienst');
    lauf(20);
    f.value = '3';
    f.onchange({ target: f });
    lauf(20);
    const vorher = f.value;
    z.naechsterDienst();
    lauf(20);
    return { vorher, nachher: f.value, laeuft: e.sim.running };
  });
  pruefe(s.vorher === '3' && s.nachher === '' && !s.laeuft, 'ein fest gewählter Dienst überdeckt den nächsten nicht');
}

// ---------- Spielstände ----------
async function spielstaende() {
  let p = await seite(MORGENS);
  let s;
  s = await p.evaluate(() => {
    document.getElementById('play').click(); // speichert
    return localStorage.getItem('minhal_living_year_v1');
  });
  const alt = JSON.parse(s);
  s = await p.evaluate((ECHT) => {
    z.setzeStufe(ECHT);
    const o = JSON.parse(localStorage.getItem('minhal_living_year_v1'));
    z.setzeStufe(60);
    return [o.sim.speed, o.stufe];
  }, ECHT);
  pruefe(s.join() === `180,${ECHT}`, 'Echtzeit steht neben dem Stand, damit Version 13.1 ihn weiter lesen kann');
  delete alt.stufe; // ältere Stände kennen die Angabe nicht
  Object.assign(alt.sim, {
    iso: '2026-11-20',
    h: 7.25,
    running: true,
    speed: 60,
    loop: true,
    completed: ['2026-11-18', '2026-11-19'],
  });
  const neuerStand = JSON.stringify({ ...alt, stufe: ECHT, sim: { ...alt.sim, speed: 180 } });
  const mitStufe = (speed) => JSON.stringify({ ...alt, sim: { ...alt.sim, speed } });
  const lade = async (page, text) => {
    await page.evaluate(() => {
      document.getElementById('toast').textContent = '';
      e.setDay('2026-06-10', 6);
      e.sim.running = false;
    });
    await page.setInputFiles('#importfile', {
      name: 'stand.json',
      mimeType: 'application/json',
      buffer: Buffer.from(text),
    });
    // Abfrage nach Zeit: Der Bildtakt der Seite ist stillgelegt.
    await page.waitForFunction(() => document.getElementById('toast').textContent, null, { polling: 50 });
    return page.evaluate(() => ({ ...lies(), meldung: document.getElementById('toast').textContent }));
  };
  for (const speed of [180, 60, 10, 0.8, RUHIG, ECHT]) {
    s = await lade(p, mitStufe(speed));
    pruefe(
      s.ort.join() === '2026-11-20,7.25' && s.speed === speed && s.gebucht === 2 && Number(s.stufe) === speed && !s.mit,
      `Sicherung mit ${speed} Sekunden je Tag lädt`,
    );
  }
  s = await lade(p, mitStufe(3600));
  pruefe(/nicht geladen/.test(s.meldung) && s.ort[0] === '2026-06-10', 'unbekannte Stufe wird weiter abgelehnt');
  pruefe(
    !(await p.evaluate(() => z.setzeStufe(3600))) &&
      (await p.evaluate(() => z.ZEITSTUFEN.map((v) => v.speed).join())) === '86400,8640,180,60,10,0.8',
    'sechs Zeitstufen, andere nimmt setzeStufe nicht an',
  );
  await p.close();
  for (const [speed, mit] of [
    [60, false],
    [RUHIG, false],
    [ECHT, true],
  ]) {
    p = await seite(MORGENS, { stand: speed === ECHT ? neuerStand : mitStufe(speed) });
    s = await p.evaluate(() => lies());
    pruefe(
      s.speed === speed && s.gebucht === 2 && s.mit === mit && (!mit || fast(s)) && s.ort[0] === '2026-12-22',
      `Öffnen mit gespeichertem Stand (${speed}): Bilanz bleibt, Zeit von jetzt, ${mit ? '' : 'nicht '}mitlaufend`,
    );
    await p.close();
  }
}

// ---------- Sparstufe: halb so viele Bilder, dieselbe Zeit ----------
async function sparstufe() {
  const p = await seite(MORGENS);
  const laeufe = await p.evaluate(async () => {
    const { DREI } = await import('/src/scene/mesh3d.js'),
      R = DREI.renderer,
      l = [];
    let ms = 1e7;
    for (const speed of [180, 60, 8640, 86400])
      for (const wahl of ['schnell', 'sparsam']) {
        R.wahl = wahl;
        e.setDay('2026-06-10', 9);
        z.setzeStufe(speed);
        e.sim.running = true;
        bild((ms += 100));
        const ab = e.sim.h;
        let gerechnet = 0;
        for (let i = 0; i < 1200; i++) {
          vor(1000 / 60);
          const vorher = e.lastUI;
          bild((ms += 1000 / 60));
          if (e.lastUI !== vorher) gerechnet++;
        }
        l.push({ speed, wahl, gerechnet, sekunden: ((e.sim.h - ab) * speed) / 24 });
      }
    return l;
  });
  await p.close();
  for (let i = 0; i < laeufe.length; i += 2) {
    const [voll, spar] = laeufe.slice(i, i + 2);
    pruefe(
      voll.gerechnet === 1200 && spar.gerechnet === 600 && [voll, spar].every((l) => Math.abs(l.sekunden - 20) < 0.05),
      `Sparstufe bei ${voll.speed} Sekunden je Tag: ${spar.gerechnet} statt ${voll.gerechnet} Bilder, ` +
        `${spar.sekunden.toFixed(3)} und ${voll.sekunden.toFixed(3)} von 20 Sekunden vergangen`,
    );
  }
}

// ---------- Schnelle Stufen wie in Version 13.1 ----------
async function schnell() {
  const bildfolge = (seed) =>
    Array.from({ length: 400 }, (_, i) => [16, 17, 33, 100, 240, 260, 900, 5000][(i * seed) % 8]);
  const verlauf = async (url) => {
    const page = await seite(MORGENS, { url });
    const l = await page.evaluate(
      (folgen) => {
        const [s, f, tag] = window.e ? [() => e.sim, bild, e.setDay] : (0, eval)('[()=>sim,frame,setDay]'),
          l = [];
        let ms = 1e7;
        for (const [speed, folge] of folgen) {
          tag('2026-09-08', 20);
          Object.assign(s(), { speed, running: true, loop: true });
          f((ms += 100));
          for (const d of folge) {
            vor(d);
            f((ms += d));
            l.push(`${speed} ${s().iso} ${s().h} ${s().completed.length}`);
          }
        }
        return l;
      },
      [180, 60, 10, 0.8].map((speed, i) => [speed, bildfolge(2 * i + 1)]),
    );
    await page.close();
    return l;
  };
  const [v13, v14] = [await verlauf(ALT), await verlauf(NEU)],
    anders = v13.findIndex((v, i) => v !== v14[i]);
  pruefe(
    v13.length === 1600 && anders < 0,
    `schnelle Stufen: ${v13.length} Bilder genau wie Version 13.1 ${anders < 0 ? '' : v13[anders] + ' ≠ ' + v14[anders]}`,
  );
}

// ---------- Mit dem echten Bildtakt des Browsers, Uhr von Playwright ----------
async function bildtakt() {
  let p;
  let s;
  p = await browser.newPage({ viewport: { width: 600, height: 500 } });
  p.on('pageerror', (e) => fehler.push('Skript: ' + e.message));
  await p.clock.install({ time: new Date(MORGENS) });
  await p.goto(NEU + (NEU.includes('?') ? '&' : '?') + 'rueckfall=1');
  await p.waitForFunction(() => globalThis.ritualReady);
  await p.selectOption('#speed', '86400');
  await p.click('#israelnow');
  const echtLies = () =>
    p.evaluate(async () => {
      const { sim } = await import('/src/simulation/engine.js'),
        { mitlaufend } = await import('/src/simulation/zeit.js');
      return {
        ort: [sim.iso, sim.h],
        jetzt: Date.now(),
        mit: mitlaufend(),
        anzeige: document.getElementById('clock').textContent,
      };
    });
  await p.clock.runFor(2000);
  s = await echtLies();
  pruefe(s.mit && fast(s), 'Bildtakt des Browsers: ' + kurz(s));
  await p.clock.fastForward('15:00:00');
  await p.clock.runFor(500);
  s = await echtLies();
  pruefe(s.mit && fast(s) && s.ort[0] === '2026-12-23', '15 Stunden zugeklappt: ' + kurz(s));
}

// Jeder Abschnitt steht für sich: `node tests/zeit.mjs mitlaufen schnell` prüft nur diese beiden.
const abschnitte = {
  genauigkeit,
  mitlaufen,
  tageswechsel,
  zeitumstellung,
  naechster,
  spielstaende,
  schnell,
  sparstufe,
  bildtakt,
};
const gewaehlt = process.argv.slice(2);
for (const [name, a] of Object.entries(abschnitte)) if (!gewaehlt.length || gewaehlt.includes(name)) await a();

await browser.close();
console.log(fehler.length ? 'FEHLER\n' + fehler.join('\n') : 'Zeit: alles in Ordnung');
process.exit(fehler.length ? 1 : 0);
