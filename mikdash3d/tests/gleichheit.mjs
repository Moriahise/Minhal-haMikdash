// Beweist, dass die modulare Fassung dieselben Ergebnisse liefert wie Version 13.1:
// Kalender, Tagesabläufe, alle 3D-Netze, Beschriftungen und Bedientexte.
// Aufruf: npm run dev (Port 5199) in einem Fenster, dann: node tests/gleichheit.mjs
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
const require = createRequire(import.meta.url);
let pw;
try {
  pw = require('playwright');
} catch {
  pw = require(path.join(process.env.NODE_PATH || '/opt/node22/lib/node_modules', 'playwright'));
}
const hier = path.dirname(fileURLToPath(import.meta.url));
const ALT = 'file://' + path.resolve(hier, '../../app/Minhal_HaMikdash_Lebendiges_13.1.html');
const NEU = process.env.URL_NEU || 'http://127.0.0.1:5199/?ansicht=klassisch&rueckfall=1';
const module = ['data', 'simulation', 'scene', 'ui'].flatMap((d) =>
  readdirSync(path.join(hier, '../src', d))
    .filter((f) => f.endsWith('.js'))
    .map((f) => `/src/${d}/${f}`),
);
// Belegte Berichtigung der Lage: die Stadttore nach Malbim zu Jecheskel 48:31 rundherum ab der Nordwestecke. In 13.1
// waren Süden und Westen vertauscht. Wird vor dem Vergleich im Quelltext der alten Seite nachgeholt, sonst nichts.
const STADTTORE = [
  ["'שמעון',0]", "'שמעון',103]"],
  ["'זבולן',103]", "'זבולן',0]"],
  ["'גד',13]", "'גד',119]"],
  ["'נפתלי',119]", "'נפתלי',13]"],
  [
    "'gad','asher','naftali','shimon','yissachar','zevulun','dan']",
    "'naftali','asher','gad','zevulun','yissachar','shimon','dan']",
  ],
  ['Gad → Ascher → Naftali → Schimon → Jissachar → Zevulun', 'Naftali → Ascher → Gad → Zevulun → Jissachar → Schimon'],
  [
    'ihre Himmelsrichtungen folgen Jecheskel 48:30–35. ',
    'ihre Himmelsrichtungen folgen Jecheskel 48:30–35. Auf jeder Seite stehen sie nach dem Malbim zu 48:31: rundherum ab der Nordwestecke, im Süden also von Osten nach Westen, im Westen von Süden nach Norden. ',
  ],
  ['18.000 ringsum sind hier nicht', '18.000 ringsum sind nach Raschi zu 48:30 Ruten und hier nicht'],
];
// Belegte Berichtigung im Kalender: Der Widder des Volkes an Jom Kippur ist der des Musaf (Rambam, Awodat Jom HaKippurim 1:1;
// Joma 70b); 13.1 zählte ihn doppelt.
const WIDDER = [[`Se'ir laShem + Ayil HaAm", { ayil: 1, seir: 1 }`, `Se'ir laShem", { seir: 1 }`]];
// Belegte Ergänzung im Tagesplan: Pessach Scheni wird am 14. Ijar mit Hallel dargebracht (Bamidbar 9:9–14; Pessachim 9:3), nicht
// in drei Gruppen (Tosefta Pessachim 4:10). In 13.1 stand der Tag nur als Festname da.
const DREI_KITOT = 'Shechita in 3 Kitot (Anzahl laut Chaburot-Register)", info: true, mekor: "Pesachim 5:5–7" });',
  SCHENI = [
    [
      DREI_KITOT,
      `${DREI_KITOT} if (c.includes("pesachsheni")) items.push({ titel: "Korban Pesach Sheni – eine Gruppe, mit Hallel (für Unreine und Ferne vom 14. Nissan)", info: true, mekor: "Bamidbar 9:9–14; Pesachim 9:1–3; Tosefta Pesachim 4:10" });`,
    ],
  ];
const alteSeite = [...STADTTORE, ...WIDDER, ...SCHENI].reduce(
  (s, [von, nach]) => {
    if (s.split(von).length !== 2) throw Error('in 13.1 nicht genau einmal gefunden: ' + von);
    return s.replace(von, () => nach);
  },
  readFileSync(fileURLToPath(ALT), 'utf8'),
);
const browser = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const vorab = () => {
  window.requestAnimationFrame = () => 0;
  Math.random = () => 0.42;
  WebGLRenderingContext.prototype.drawArrays = () => {};
};
async function lauf(url, neu) {
  const page = await browser.newPage({ viewport: { width: 1500, height: 950 } });
  const fehler = [];
  page.on('pageerror', (e) => fehler.push(e.message));
  await page.clock.setFixedTime(new Date('2026-12-22T08:30:00Z'));
  await page.addInitScript(vorab); // nach der Uhr, weil Playwright sonst requestAnimationFrame wieder aktiviert
  if (!neu) await page.route(url, (r) => r.fulfill({ contentType: 'text/html; charset=utf-8', body: alteSeite }));
  await page.goto(url, { waitUntil: 'load' });
  if (neu) await page.waitForFunction(() => globalThis.ritualReady);
  await page.evaluate(
    async ({ neu, module }) => {
      if (neu) {
        const alle = await Promise.all(module.map((m) => import(m)));
        window.N = (n) => {
          for (const m of alle) if (n in m) return m[n];
          throw Error('nicht exportiert: ' + n);
        };
      } else window.N = (n) => (0, eval)(n);
      window.hash = (v) => {
        let h = 2166136261;
        const s = typeof v === 'string' ? v : null;
        if (s) for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
        else {
          const b = new Uint8Array(v.buffer, v.byteOffset, v.byteLength);
          for (let i = 0; i < b.length; i++) h = Math.imul(h ^ b[i], 16777619);
        }
        return (h >>> 0).toString(16) + ':' + v.length;
      };
    },
    { neu, module },
  );
  // Neue Bedienelemente der Version 14 zählen nicht zum Vergleich.
  if (neu)
    await page.addStyleTag({
      content:
        '[data-scope="mikdash"], #grafikfeld, #archivlink, #musik, #oberflaechenwahl { display: none !important; }',
    });
  const r = await page.evaluate((neu) => {
    const out = {};
    // Belegte Berichtigungen gegenüber 13.1 (Paket 1.10, siehe QUELLEN.md). Sie werden auf den alten Stand angewandt;
    // danach muss alles genau gleich sein. Was hier nicht steht, darf nicht abweichen.
    const TEXTE = [
      ['Bamidbar 18:26–28; Rambam Ma’aser 1:6', 'Bamidbar 18:26–28; Rambam Terumot 3:12'],
      ['Rambam Terumot 2:6; Ma’aser 2:1', 'Rambam Matnot Anijim 6:5; Terumot 2:11'],
      [
        'Namensregister: Jehoschua 21 + Divrei HaYamim I 6:63–64',
        'Levitenstädte: Jehoschua 21; Divrei HaYamim I 6:63–64 · Landschaften: Lernmodell ohne Quellenangabe',
      ],
      ['Tamid 6; Rambam Temidin uMusafin 3', 'Yoma 3:5; Rambam Temidin uMusafin 3:1'],
      // Der Blutdienst wird jetzt gezeigt (Paket 5.3).
      [
        'Der Aufgang liegt schematisch südlich. Darstellung ohne Blut oder Schlachtszenen.',
        'Der Aufgang liegt im Süden. Das Blut kommt an die Ecken und Hörner, jede Opferart nach ihrer Regel (Sewachim 5).',
      ],
    ];
    const berichtigt = (text) => (neu ? text : TEXTE.reduce((s, [a, b]) => s.replaceAll(a, b), text));
    const urspruenglich = N('schedule');
    const tageslauf = (p) => {
      let e = urspruenglich(p);
      if (neu) return e;
      const { shabbat } = p.fest,
        { rise, set } = N('sunlight')(p.iso),
        finde = (r) => e.find((v) => r.test(v.title));
      if (p.fest.code.includes('yk')) {
        const alt = N('DATA').checklisten.tamid.schritte,
          mitternacht = Math.max(0.1, (rise + set) / 2 - 12);
        ['moked', 'water', 'altar'].forEach((site, i) =>
          e.push({
            h: mitternacht + i * 0.25,
            title: alt[i].split(' – ')[0],
            site,
            desc: alt[i],
            source: 'Yoma 1:8; Rambam Avodat Yom HaKippurim 4:1',
            type: 'priest',
          }),
        );
        // Die Dienste des Kohen Gadol folgen seit Paket 5.6 e Rambam, Awodat Jom HaKippurim 4:1–2; davor lagen sie in gleichen Abständen und
        // ohne den Mussaf. [Stunden nach Sonnenaufgang, Titel, Ort, Beschreibung, 0 = wie der Titel, Quelle]
        const k = Math.min(1, (set - rise) / 12.1),
          nacht = e.find((v) => v.type === 'gadol');
        e = e.filter((v) => v.type !== 'gadol');
        e.push({ ...nacht, h: 3, source: 'Yoma 1:6–7' });
        // prettier-ignore
        for (const [h, title, site, desc, source] of [
          [-1.15, "Tevila 1", "altar", "Tevila 1 – Bigdei Zahav: Tamid shel Shachar, Ketoret, Nerot", "Yoma 3:1–5; R 4:1"],
          [0.05, "Musaf des Tages · Par und sieben Kevasim", "altar", "Musaf des Tages – Bigdei Zahav: Par und sieben Kevasim als Ola, dazu Mincha und Wein", "Bamidbar 29:7–11; R 4:1"],
          [2.95, "Tevila 2", "roofbath", "Tevila 2 – Bigdei Lavan: Vidui 1 über Par (sich & Haus)", "Yoma 3:6–8; R 4:1"],
          [3.35, "Goral über die 2 Se'irim (Kalpi, Ostrita/Gold)", "altar", 0, "Yoma 3:9; 4:1–2; R 3:1–4"],
          [3.5, "Vidui 2 über Par (Kohanim), Shechitat HaPar", "altar", 0, "Yoma 4:2–3; R 4:1"],
          [3.8, "Ketoret lifnai veLifnim (Melo Chofnav), Gebet im Heichal", "inner", 0, "Yoma 4:3–5:1; R 4:1"],
          [4.42, "Haza'at Dam HaPar (1 nach oben, 7 nach unten) vor dem Aron/Even Shtiya", "inner", 0, "Yoma 5:3; R 3:5; 4:2"],
          [4.78, "Shechitat Se'ir laShem, Haza'at Dam lifnai veLifnim", "inner", 0, "Yoma 5:4; R 4:2"],
          [5.15, "Haza'ot auf die Parochet, dann Mizbe'ach HaZahav", "heichal", 0, "Yoma 5:4–6; R 3:5–6; 4:2"],
          [5.62, "Vidui 3 über Se'ir laAzazel", "altar", "Vidui 3 über Se'ir laAzazel – Shilu'ach ins Midbar (Ish Iti); danach Emurim von Par und Se'ir, ihr Fleisch zum Beit HaDeshen", "Yoma 6:2–8; R 3:7; 4:2"],
          [6.63, "Kriat HaTorah (Acharei Mot, Be'asor) in Ezrat Nashim", "women", 0, "Yoma 6:8; 7:1–2; R 3:8–11"],
          [7.27, "Tevila 3", "roofbath", "Tevila 3 – Bigdei Zahav: Se'ir HaMusaf, Eilo, Eil HaAm, Emurim, Tamid shel Bein HaArbayim", "Yoma 7:3; R 4:2"],
          [9.95, "Tevila 4", "roofbath", "Tevila 4 – Bigdei Lavan: Herausnahme Kaf & Machta", "Yoma 7:4; R 4:2"],
          [10.6, "Tevila 5", "roofbath", "Tevila 5 – Bigdei Zahav: Ketoret shel Bein HaArbayim, Nerot; Geleit nach Hause", "Yoma 7:4; R 4:2"],
        ])
          e.push({ h: rise + (h > 0 ? h * k : h), title, site, desc: desc || title, source: source.replace('R ', 'Rambam Avodat Yom HaKippurim '), type: 'gadol' });
      } else {
        finde(/^'Barkai'/).h = rise - 0.45;
        finde(/^Bringen des Tamid/).h = rise - 0.25;
        finde(/^Payis 3/).site = 'gazit';
        // An den Wallfahrtsfesten entascht man schon in der Nacht (Joma 1:8; Rambam, Temidin 2:11; Paket 5.2).
        if (p.fest.code.some((c) => /^(pesach|shavuot|sukkot|sa)$/.test(c)))
          [/Payis 1$/, /Terumat HaDeshen$/, /^Sidur Ma.aracha/].forEach((r, i) =>
            Object.assign(finde(r), { h: [0.1, 0.35, 0.6][i], source: 'Yoma 1:8; Rambam Temidin 2:11' }),
          );
        // Auch an Rosch HaSchana bringt niemand sein eigenes dar, an den Wallfahrtsfesten nur das Opfer des Festes (Paket 5.6 f).
        if (shabbat || p.fest.code.includes('rh')) e = e.filter((v) => !/^Korbanot Yachid/.test(v.title));
        else if (p.fest.regel)
          Object.assign(finde(/^Korbanot Yachid/), {
            title: "Korbanot Yachid · Olat Re'ija, Chagiga, Simcha",
            desc: 'Die Opfer der Pilger: eine Ola fürs Erscheinen, Schelamim der Chagiga und der Freude. Wer den ersten Tag versäumt hat, holt es am Fest nach.',
            source: 'Chagiga 1:2; 1:6; Rambam Chagiga 1:1–8',
          });
      }
      if (shabbat && p.heb.day !== 21) e = e.filter((v) => !/^Arava um/.test(v.title));
      // Rosch HaSchana (Paket 5.6 e): das Schofar mit den zwei Trompeten
      if (p.fest.code.includes('rh'))
        e.push({
          h: rise + 3.4,
          title: 'Tekiat Schofar · mit zwei Chazozrot',
          site: 'women',
          desc: 'Nach dem Mussaf, vor dem Tor Nikanor: in der Mitte das Schofar, an den Seiten zwei silberne Trompeten. Dreimal Tekia, Terua, Tekia; auch am Schabbat. Uhrzeit und Platz sind Annahmen.',
          source: 'Rosch HaSchana 3:3; 4:1; 4:9; Rambam Schofar 1:2',
          type: 'priest',
        });
      // Sukkot (Paket 5.6 d): Der Dienst des Wassers beginnt am Schiloach, das Lied nach dem Gießen; am Rüsttag des Schabbat sechs Töne.
      if (p.fest.code.includes('sukkot')) {
        const lied = finde(/Shir shel Yom/),
          wasser = finde(/^Nisuch HaMayim/);
        if (shabbat) wasser.schabbat = true;
        Object.assign(wasser, { anfang: wasser.h, h: lied.h - (shabbat ? 4 : 759) / 3600, desc: 'Wasser aus dem Shiloach: 3 Log im beigefügten Datenmodell. Gegossen wird es zugleich mit dem Wein des Tamid am Morgen.' }); // prettier-ignore
        Object.assign(lied, { anfang: lied.h, h: lied.h + 76 / 3600 });
      }
      // Pessach (Paket 5.6 b): Eine Gruppe bekommt Zeit für ihren ganzen Ablauf; Pessach Scheni hat nur eine (Tosefta Pessachim 4:10);
      // vor der Darbringung des Omer stehen sein Schnitt und die Zubereitung, danach sein Lamm (Menachot 10; Wajikra 23:12).
      const gruppen = e.filter((v) => /^Korban Pesach · Gruppe/.test(v.title)),
        dazu = (h, title, desc, source) => e.push({ h, title, site: 'altar', desc, source, type: 'priest' });
      gruppen.forEach((v, i) => (v.h = gruppen[0].h + i * 0.42)); // simulation/tagesablauf.js, KITA
      if (p.fest.code.includes('pesachsheni')) {
        e = e.filter((v) => !gruppen.slice(1).includes(v));
        Object.assign(gruppen[0], {
          title: 'Korban Pesach Sheni',
          desc: 'Eine einzige Gruppe mit Hallel; Besucherzahl und Dauer sind illustrative Modellwerte.',
          source: 'Bamidbar 9:10–12; Pesachim 9:3; Tosefta Pesachim 4:10',
        });
      }
      if (p.fest.code.includes('omer')) {
        dazu(rise - 2.6, 'Omer · Zubereitung in der Nacht', 'Schlagen mit Rohren, Rösten im Abuw, Ausbreiten im Wind, Mahlen, dreizehn Siebe: ein Isaron bleibt.', 'Menachot 10:4; Rambam Temidin 7:12'); // prettier-ignore
        dazu(rise + 2.65, 'Keves HaOmer', 'Das Lamm als Ola, mit doppelter Mincha (zwei Isaron) und einem Viertel Hin Wein.', 'Vayikra 23:12–13; Menachot 89b; Rambam Temidin 9:9'); // prettier-ignore
      }
      // Schawuot (Paket 5.6 c): zwei getrennte Gruppen, das Backen am Tag davor, die Bikkurim danach (Rambam, Temidin 8–9; Bikkurim 1:3)
      if (p.fest.code.includes('shavuot')) {
        dazu(rise + 2.6, 'Korbanot der Shtei HaLechem', 'Zu den zwei Broten, für sich neben dem Musaf: ein Bock, ein Stier, zwei Widder und sieben Lämmer.', 'Vayikra 23:18–19; Rambam Temidin 8:1; 9:9'); // prettier-ignore
        Object.assign(finde(/^Shtei HaLechem/), {
          h: rise + 2.9,
          title: 'Shtei HaLechem · zwei Brote und zwei Lämmer',
          desc: 'Tenufa der zwei Brote mit den beiden Lämmern der Shelamim, danach Schechita, zweite Tenufa und das Teilen der Brote.',
          source: 'Vayikra 23:17–20; Menachot 5:6; Rambam Temidin 8:11',
        });
      }
      if (new Date(p.iso + 'T12:00Z').getUTCDay() === 5) {
        dazu(set - 1.5, 'Erev Shabbat · Ruf zur Ruhe', 'Drei Tekiot von der Mauer: Auf den Feldern hört man auf, die Läden schließen, man zündet die Lichter an.', 'Sukka 5:5; Shabbat 35b; Rambam Klei HaMikdash 7:6'); // prettier-ignore
        dazu(set - 0.3, 'Erev Shabbat · Shabbat beginnt', 'Tekia, Terua, Tekia, um Heiliges und Alltägliches zu trennen; dann ruht man.', 'Sukka 5:5; Shabbat 35b; Rambam Klei HaMikdash 7:6'); // prettier-ignore
        for (const v of e.slice(-2)) v.site = 'watch';
      }
      const morgen = N('festInfo')(N('addDays')(p.iso, 1));
      if (morgen.shabbat && morgen.code.includes('sukkot'))
        dazu(13, 'Millui HeChavit · Wasser für den Schabbat', 'Ein goldenes Fass, das kein geheiligtes Gerät ist, wird am Shiloach gefüllt, zugedeckt und in die Kammer am Wassertor gestellt.', 'Sukka 4:10; Rambam Temidin 10:9'); // prettier-ignore
      const schawuot = (n) => N('festInfo')(N('addDays')(p.iso, n)).code.includes('shavuot'),
        wochentag = (n) => new Date(N('addDays')(p.iso, n) + 'T12:00Z').getUTCDay(),
        frei = p.fest.shabbat || p.fest.yomTov || p.fest.code.includes('shavuot');
      if (wochentag(0) !== 6 && (schawuot(1) || (schawuot(2) && wochentag(1) === 6)))
        dazu(rise + 4.5, 'Backen der zwei Brote', 'Neuer Weizen: gerieben, gestoßen, gemahlen und durch zwölf Siebe gegeben, dann ein Brot nach dem anderen, mit Sauerteig.', 'Menachot 11:1–2; 11:9; Rambam Temidin 8:3–10'); // prettier-ignore
      if (!frei && (schawuot(-1) || (schawuot(-2) && wochentag(-1) === 6)))
        dazu(rise + 2.75, 'Bikkurim · der Zug mit den Erstlingen', 'Der Ochse voraus, die Flöte bis zum Har HaBajit, die Körbe auf der Schulter; im Hof wird gelesen und geschwungen.', 'Devarim 26:1–11; Bikkurim 3:2–8; Rambam Bikkurim 3–4'); // prettier-ignore
      if (p.heb.month === 'Nisan' && p.heb.day === 15)
        dazu(set + 0.75, 'Ketzirat HaOmer · Schnitt in der Nacht', 'Drei Boten des Beit Din schneiden mit drei Sicheln in drei Körbe. Auf jede Frage antwortet das Volk dreimal.', 'Menachot 10:1–3; Rambam Temidin 7:10–11'); // prettier-ignore
      for (const v of e) {
        if (v.source === 'Shekalim; Ta’anit 4:5')
          v.source = /^Kurban Etzim/.test(v.title)
            ? 'Ta’anit 4:5'
            : /^Terumat HaLishka/.test(v.title)
              ? 'Shekalim 3:1–4'
              : 'Shekalim 1:1–3';
        v.source = berichtigt(v.source);
      }
      return e.sort((a, b) => a.h - b.h);
    };
    const tagesplan = N('tagesplan'),
      addDays = N('addDays');
    for (let j = 0; j < 12; j++) {
      let d = `${2024 + j}-09-01`,
        t = '';
      for (let i = 0; i < 366; i++, d = addDays(d, 1)) {
        const p = tagesplan(d);
        t += JSON.stringify(p) + JSON.stringify(tageslauf(p));
      }
      out['kalender' + (2024 + j)] = hash(t);
    }
    if (!neu) window.schedule = tageslauf; // Tagesliste, Szenen und Dialoge der alten Seite mit demselben Ablauf
    N('setDay')(N('sim').iso, N('sim').h);
    const s3 = N('scene3d'),
      sim = N('sim'),
      frame = N('frame');
    let ms = 1e7; // weit nach dem Laden, damit der erste Zeitschritt in beiden Fassungen gleich ist
    const bild = (name) => {
      s3.time = 12.25;
      for (let k = 0; k < 2; k++) frame((ms += 100));
      document.getElementById('toast').textContent = '';
      const text = berichtigt(document.body.innerText.replace(/\s+/g, ' ').replaceAll('VERSION 14', 'VERSION 13'));
      out[name] = [
        hash(s3.mesh.vertices),
        hash(s3.dynamic.vertices),
        hash(JSON.stringify(s3.mesh.labels)),
        hash(JSON.stringify(s3.mesh.targets.map((t) => [t.id, t.min, t.max]))),
        hash(text),
      ].join(' ');
    };
    sim.running = true;
    for (const h of [2, 7, 12.5, 16, 22]) {
      sim.h = h;
      bild('zeit' + h);
    }
    sim.h = 9;
    for (const b of document.querySelectorAll('[data-landscape]')) {
      b.click();
      bild('ort_' + b.dataset.landscape);
    }
    for (const m of ['middot', 'ezekiel']) {
      const g = document.getElementById('gatemodel');
      g.value = m;
      g.onchange({ target: g });
      s3.key = '';
      bild('tore_' + m);
    }
    for (const room of N('ROOMS')) {
      N('openRoom')(room.id);
      bild('raum_' + room.id);
    }
    N('closeRoom')();
    const stages = { bikkurim: 10, moon: 12, tithes: 12, firstborn: 12, pidyon: 12, refuge: 12, eglah: 12, para: 18 };
    N('setCountryScope')('land');
    bild('land');
    for (const c of N('LAND_CITIES')) {
      N('selectLandCity')(c.id);
      bild('stadt_' + c.id);
    }
    for (const [scope, n] of Object.entries(stages)) {
      N('setCountryScope')(scope);
      for (let i = 0; i < n; i++) {
        try {
          scope === 'bikkurim' ? N('bikJump')(i) : scope === 'para' ? N('paraJump')(i) : N('ritualJump')(i);
        } catch (e) {
          out[scope + i] = 'E ' + e.message;
          continue;
        }
        bild(scope + i);
      }
    }
    for (const f of [
      'help',
      'report',
      'calendar',
      'showDemand',
      'landscapeSources',
      'countrySources',
      'expansionSources',
      'firstbornSources',
      'geographySources3',
      'justiceSources',
      'royalCitySources',
      'paraSources',
      'gateDirectory',
    ]) {
      N(f)();
      out['dialog_' + f] = hash(berichtigt(document.getElementById('modalbody').innerHTML.replace(/\s+/g, ' ')));
      N('closeModal')();
    }
    return out;
  }, neu);
  return { r, fehler };
}
const [a, b] = [await lauf(ALT, false), await lauf(NEU, true)];
await browser.close();
// Bewusste Korrektur: gerade Menora-Arme nach Rambam. Die Menora steht auch im Tempelmodell anderer Ansichten;
// sie hat dadurch genau 23 760 Zahlen weniger im Netz. Nur diese eine Abweichung ist zugelassen.
const MENORA = 23760;
const gewollt = (x, y) => {
  const [n1, ...r1] = x.split(' '),
    [n2, ...r2] = (y || '').split(' ');
  return r1.join() === r2.join() && n1.split(':')[1] - n2.split(':')[1] === MENORA;
};
let menora = 0;
let ab = 0;
for (const k of Object.keys(a.r))
  if (a.r[k] !== b.r[k]) {
    if (gewollt(a.r[k], b.r[k])) {
      menora++;
      continue;
    }
    ab++;
    console.log('ABWEICHUNG', k, '\n  13.1:', a.r[k], '\n  neu :', b.r[k]);
  }
console.log(
  `${Object.keys(a.r).length} Vergleiche, ${ab} unerwartete Abweichungen (dazu ${menora} Netze mit der korrigierten Menora); Skriptfehler alt ${a.fehler.length}, neu ${b.fehler.length}`,
  b.fehler.slice(0, 3),
);
process.exit(ab || b.fehler.length ? 1 : 0);
