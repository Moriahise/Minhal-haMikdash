// Prüft »Erleben« im dritten Tempel (src/oberflaechen/erleben3): dass jede Rolle Schritte hat und man bei jedem Schritt zu dem
// hinsieht, was man tut; die sechs Mikwen mit ihren Plätzen, Wegen und Zeiten; Menü, Kasten, Zoom und Gehen auf Telefon und PC.
// Aufruf: npm run dev in einem Fenster, dann: node tests/erleben3.mjs; NUR=rechnen|mikwen|fahrplan|zusehen|telefon|pc|schritte für einen Teil
import { createRequire } from 'node:module';
import path from 'node:path';

let anzahl = 0,
  fehler = 0;
const pruefe = (name, ok, ist) => {
  anzahl++;
  if (ok) return console.log('ok   ', name);
  fehler++;
  console.log('FEHLT', name, ist === undefined ? '' : `→ ${JSON.stringify(ist)}`);
};
const NUR = process.env.NUR ? new Set(process.env.NUR.split(',')) : null,
  TEILE = {};

// ---------- Ohne Browser ----------
TEILE.rechnen = async () => {
  globalThis.localStorage ??= { getItem: () => null, setItem() {} };
  const Q = new URL('../src/', import.meta.url),
    lade = (datei) => import(new URL(datei, Q)),
    { ALLE, ladeSchritte, naechster } = await lade('oberflaechen/erleben3/dienste.js'),
    { opferdienst, blickpunkt, stelle } = await lade('kuenftig/opfer.js'),
    { AUGE } = await lade('kuenftig/dienst.js');
  const TAG = '2027-01-03',
    leer = [],
    ohneText = [];
  for (const d of ALLE.values()) {
    const tag = d.gesperrt(TAG) ? naechster(d, TAG) : TAG,
      f = tag && (await ladeSchritte(d.id, tag));
    if (!f?.schritte.length) leer.push(d.id);
    for (const { karte } of f?.schritte ?? []) if (!karte.name || !(karte.tipp || karte.masse) || !karte.punkte?.length) ohneText.push(karte.id); // prettier-ignore
  }
  pruefe('jede Rolle hat an einem Tag Schritte', !leer.length, leer);
  pruefe('jeder Schritt hat Namen, Text und Quelle', !ohneText.length, ohneText);

  // Der Blick: Was man tut, liegt vor einem, weder hinter einer Mauer aus Entfernung noch senkrecht unter den Füßen
  const schief = [];
  for (const d of ALLE.values()) {
    if (d.eigenes || d.ganzerTag || d.id === 'tamid') continue;
    for (const s of opferdienst(d.id).schritte) {
      const z = s.ort.blick ?? s.roh.blick ?? s.roh.schau;
      if (!z || s.gegangen(s.dauer) > 1) continue;
      const t = blickpunkt(s.ort, ...z),
        [x, y, h] = s.steht ?? stelle(s.ort, ...s.platz),
        weit = Math.hypot(t[0] - x, t[1] - y),
        tief = Math.atan2(h + AUGE - t[2], weit);
      if (weit > 65 || tief > 1.4) schief.push([d.id, s.id, +weit.toFixed(1), +tief.toFixed(2)]);
    }
  }
  pruefe('bei jeder Handlung sieht man zu dem, was man tut', !schief.length, schief);

  // Der Fahrplan mit dem eigenen Opfer: jedes Opfer, jede Art, Mann und Frau, von beiden Seiten
  const { planname, plandienst } = await lade('kuenftig/fahrplan.js'),
    { fahrplanFuer, OPFERART } = await lade('daten/fahrplan.js'),
    [ohne, krumm, fehlt, verdreht, alteOrte, blind] = [[], [], [], [], new Set(), []];
  let plaene = 0;
  for (const [opfer, { tiere }] of OPFERART)
    for (const art of tiere)
      for (const frau of [false, true])
        for (const tor of ['nord', 'sued']) {
          plaene++;
          const { schritte, alle } = plandienst(planname({ opfer, art, frau, tor })),
            wer = [opfer, art, frau ? 'f' : 'm', tor].join('/'),
            gilt = fahrplanFuer({ opfer, art, frau }).filter((p) => p.gilt).map((p) => p.id); // prettier-ignore
          if (gilt.length !== schritte.length || gilt.some((id) => !schritte.some((s) => s.id === id))) fehlt.push(wer);
          if (alle.some((p) => !p.gilt && !p.grund)) ohne.push([wer, 'Grund']);
          const steht = (id) => schritte.find((s) => s.id === id)?.steht[1] ?? 0,
            [rein, raus] = [steht('aussen') || steht('p-gruppen'), steht('berg-verlassen') || steht('p-auszug')];
          if (Math.sign(rein) !== (tor === 'sued' ? 1 : -1) || (raus && Math.sign(raus) === Math.sign(rein))) verdreht.push([wer, rein, raus]); // prettier-ignore
          for (const s of schritte) {
            if (!s.roh.titel || !s.roh.text || !s.roh.quelle) ohne.push([wer, s.id]);
            if (!(s.zeit.ende >= s.zeit.halt) || !Number.isFinite(s.dauer)) krumm.push([wer, s.id, s.zeit]);
            for (const [, p, w, neigung = 0] of s.plaetze) {
              if (![...p, w, neigung].every(Number.isFinite)) krumm.push([wer, s.id, p]);
              if (Math.abs(neigung) > 1.1) blind.push([wer, s.id, neigung]);
            }
            if (/^Bei Jochanan|Geh rechts|Chulda|Soreg|Nikanor|Ezrat Naschim|Esrat Naschim|fünfzehn Stufen|Marmortisch/.test(`${s.roh.titel} ${s.roh.text}`)) alteOrte.add(s.id); // prettier-ignore
          }
        }
  pruefe(`${plaene} Fahrpläne haben dieselben Punkte wie im Zweiten Tempel`, plaene === 132 && !fehlt.length, fehlt);
  pruefe('jeder Punkt hat Text und Quelle, und was entfällt, einen Grund', !ohne.length, ohne.slice(0, 9));
  pruefe('jeder Punkt hat Platz und Zeit', !krumm.length, krumm.slice(0, 9));
  pruefe('kein Blick geht senkrecht auf den Boden', !blind.length, blind.slice(0, 9));
  pruefe('wer von Norden kommt, geht nach Süden hinaus, und umgekehrt (Jecheskel 46:9)', !verdreht.length, verdreht.slice(0, 9)); // prettier-ignore
  pruefe('kein Punkt heißt noch nach einem Ort des Zweiten Tempels', !alteOrte.size, [...alteOrte]);

  // Die Mikwen
  const { MIKWENBLICKE } = await lade('kuenftig/mikwenkarten.js'),
    { ECKBAD, platzVon, plaetzeVon, raumVon, hinein, hinaus } = await lade('kuenftig/mikwen.js'),
    { MIKWEN } = await lade('daten/mikwen.js'),
    { GIPFEL } = await lade('kuenftig/hebe.js'),
    { HOCH } = await lade('kuenftig/jecheskel.js');
  pruefe('sechs Mikwen, und jeder Schritt des Zweiten Tempels hat hier seinen Platz', MIKWENBLICKE.length === MIKWEN.reduce((n, m) => n + m.schritte.length, 0)); // prettier-ignore
  const steht = MIKWENBLICKE.filter((b) => {
    const [id] = b.id.split('/'),
      r = raumVon(id),
      { x, y } = b.dienst.fuss;
    return r && b.id !== 'mezoraim/nikanor' && !r.frei(x, y);
  }).map((b) => b.id);
  pruefe('man steht überall auf freiem Boden', !steht.length, steht);
  const steil = [];
  for (const b of MIKWENBLICKE) {
    const { zug, fuss } = b.dienst;
    for (let i = 1; i < zug.length; i++) {
      const [p, q] = [zug[i - 1], zug[i]];
      if (Math.abs(q[2] - p[2]) > 1.3) steil.push([b.id, p, q]);
    }
    if (zug.length && Math.hypot(zug.at(-1)[0] - fuss.x, zug.at(-1)[1] - fuss.y) > 0.01) steil.push([b.id, 'endet woanders']); // prettier-ignore
  }
  pruefe('die Wege darin gehen über Stufen und enden am Platz', !steil.length, steil);
  const ohneWeg = MIKWENBLICKE.filter((b, i) => b.dienst.sprung && b.kapitel === MIKWENBLICKE[i - 1]?.kapitel && !MIKWENBLICKE[i - 1].dunkel && b.id !== 'mezoraim/nikanor').map((b) => b.id); // prettier-ignore
  pruefe('kein Schritt bleibt ohne Weg', !ohneWeg.length, ohneWeg);
  const [, , wasser] = hinaus('majim', 0, 0, 16 + 23);
  pruefe('das Wasser über dem Hof: dreiundzwanzig Ellen (Joma 31a)', Math.abs(wasser - HOCH.innen - 23) < 1e-9, wasser);
  pruefe('unter dem Nordtor ist man unter der Erde', platzVon('moked', 'tuer').fest < GIPFEL - 20);
  pruefe('das Becken im Eckhof ist tief genug zum Untertauchen', ECKBAD.wasser >= 3, ECKBAD);
  const zurueck = ['majim', 'parwa', 'moked', 'stadt'].filter((id) => Object.values(plaetzeVon(id)).some(([x, y]) => {
    const [a, b] = hinaus(id, x, y),
      [c, d] = hinein(id, a, b);
    return Math.hypot(c - x, d - y) > 1e-6;
  })); // prettier-ignore
  pruefe('hinein und hinaus heben sich auf', !zurueck.length, zurueck);
  const alt = MIKWENBLICKE.filter((b) => /Asara|Ezrat|Esrat|Parwa|Nikanor|im Modell/.test(b.tipp + b.name)).map(
    (b) => b.id,
  );
  pruefe('kein Ort heißt noch wie im Zweiten Tempel', !alt.length, alt);
  const offen = MIKWENBLICKE.filter((b, i) => b.kapitel !== MIKWENBLICKE[i - 1]?.kapitel && !b.annahme).map(
    (b) => b.id,
  );
  pruefe('bei jeder Mikwe steht, dass ihr Platz Annahme ist', !offen.length, offen);
};

// ---------- Im Browser ----------
const TELEFON = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true },
  PC = { viewport: { width: 1280, height: 720 } };
let browser = null;
async function seite(optionen, tu) {
  const require = createRequire(import.meta.url);
  let pw;
  try {
    pw = require('playwright');
  } catch {
    pw = require(path.join(process.env.NODE_PATH || '/opt/node22/lib/node_modules', 'playwright'));
  }
  browser ??= await pw.chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  });
  const kontext = await browser.newContext({ deviceScaleFactor: 0.5, reducedMotion: 'reduce', ...optionen }),
    s = await kontext.newPage(),
    skript = [];
  s.setDefaultTimeout(90000);
  s.on('pageerror', (e) => skript.push(e.message));
  s.on('console', (m) => m.type() === 'error' && !/Failed to load|net::/.test(m.text()) && skript.push(m.text()));
  await s.addInitScript(() => localStorage.setItem('minhal_3d_grafik', 'schnell'));
  const u = new URL(process.env.URL_NEU || 'http://127.0.0.1:5199/');
  u.searchParams.set('ansicht', 'kuenftig-erleben');
  await s.goto(u.href);
  await s.waitForFunction(() => document.querySelector('.e3-bild')?.probe, null, { timeout: 90000 });
  const h = {
    rolle: () => s.evaluate(() => (({ rolle }) => rolle() && { id: rolle().dienst.id, nr: rolle().nr, phase: rolle().phase })(document.querySelector('.e3-bild').probe)), // prettier-ignore
    bei: (nr) => s.waitForFunction((nr) => ((r) => r?.nr === nr && !['laedt', 'kommt'].includes(r.phase))(document.querySelector('.e3-bild').probe.rolle()), nr), // prettier-ignore
    zeit: () => s.evaluate(async () => (({ sim }) => ({ iso: sim.iso, h: sim.h, running: sim.running }))(await import('/src/simulation/engine.js'))), // prettier-ignore
    geher: () => s.evaluate(() => ({ ...document.querySelector('.e3-bild').probe.szene.geher })),
    // Der Kasten zählt keinen Druck in der ersten Viertelsekunde, nachdem ein Knopf gewechselt hat: Wer so schnell tippt, meinte
    // den alten (erleben/aufgabe.js). Darum sieht auch die Prüfung erst hin, ehe sie drückt.
    druecke: async (knopf) => {
      await knopf.waitFor();
      await s.waitForTimeout(400);
      await knopf.click();
    },
    tat: () => h.druecke(s.locator('.er-tat').first()),
    text: () => s.locator('.er-was').innerText(),
    waehle: (t) => s.locator('.ob-menue:not([hidden])').getByText(t, { exact: true }).first().click(),
  };
  await tu(s, h);
  pruefe('keine Skriptfehler', !skript.length, skript);
  await kontext.close();
}

/** Der Rundgang durch die Mikwen: vom Menü aus, mit Tuch, Dunkel und der Uhr, die danach wieder steht wie vorher */
TEILE.mikwen = () =>
  seite(TELEFON, async (s, h) => {
    await s.evaluate(async () => ((await import('/src/simulation/engine.js')).sim.speed = 86400)); // sonst vergeht im Zeitraffer ein Tag
    const vorher = await h.zeit();
    await s.getByRole('button', { name: /^Ort:/ }).click();
    await h.waehle('Mikwen');
    const zeilen = await s.locator('.ob-menue:not([hidden])').innerText();
    pruefe('im Menü stehen alle sechs', ['Auf der Mauer am Südtor', 'Auf dem Dach der heiligen Kammern', 'Unter dem Nordtor', 'Im Eckhof der Mezoraim', 'Auf dem Ölberg', 'Am Stufenweg'].every((t) => zeilen.includes(t)), zeilen); // prettier-ignore
    await h.waehle('Auf dem Dach der heiligen Kammern');
    await h.bei(6);
    const jk = await h.zeit();
    pruefe('bei den Tewilot des Kohen Gadol ist Jom Kippur, und die Uhr steht', /-(09|10)-/.test(jk.iso) && !jk.running, jk); // prettier-ignore
    pruefe('man steht auf dem Dach, nicht im Hof', (await h.geher()).fest > 2630, (await h.geher()).fest);
    await h.tat();
    await h.bei(7);
    await h.tat();
    await h.bei(8);
    await s.waitForFunction(() => document.querySelector('.e3-bild').probe.szene.dienst.gezaehlt().tuch === 1);
    pruefe('das Leinentuch hängt zwischen ihm und dem Volk', true);
    await h.tat(); // Er taucht unter: dunkel, man hört nur das Wasser
    await h.bei(9);
    await h.tat();
    await h.bei(10);
    pruefe('am Ende einer Mikwe geht es zur nächsten oder man hört auf', /^Weiter: Unter dem Nordtor$/.test(await s.locator('.er-tat').first().innerText()) && (await s.locator('.er-zweite').isVisible())); // prettier-ignore
    await h.tat();
    await h.bei(11);
    const nacht = await h.zeit();
    pruefe('unter dem Nordtor ist es Nacht', nacht.h < 5 && nacht.iso === vorher.iso, nacht);
    await s.evaluate(() => document.querySelector('.e3-bild').probe.beginneRolle('mikwen', { nr: 14 }));
    await h.bei(14);
    await s.evaluate(() => document.querySelector('.e3-bild').probe.beginneRolle('mikwen', { nr: 32 }));
    await h.bei(32);
    await h.tat();
    pruefe(
      'am Schluss ein Wort aus der Mischna',
      /Joma 3:3/.test(await s.locator('.er-aufgabe .er-quelle').innerText()),
    );
    await h.tat();
    await s.waitForFunction(() => !document.querySelector('.e3-bild').probe.rolle());
    const nachher = await h.zeit();
    pruefe('danach steht die Uhr wie vorher', nachher.iso === vorher.iso && Math.abs(nachher.h - vorher.h) < 0.4, [vorher, nachher]); // prettier-ignore
    pruefe('und man steht wieder im Hof', (await h.geher()).fest == null);
  });

/** Das Telefon quer: Auch ein langer Text bleibt unter der Leiste, und der Knopf ist zu sehen */
TEILE.quer = () =>
  seite({ ...TELEFON, viewport: { width: 844, height: 390 } }, async (s, h) => {
    await s.evaluate(() => document.querySelector('.e3-bild').probe.beginneRolle('mikwen', { nr: 0 }));
    await h.bei(0);
    const maße = await s.evaluate(() => {
      const r = (q) => document.querySelector(q).getBoundingClientRect(),
        kasten = document.querySelector('.er-aufgabe .er-kasten');
      return { oben: r('.er-aufgabe .er-kasten').top, unten: r('.er-aufgabe .er-tat').bottom, ueber: kasten.scrollHeight - kasten.clientHeight }; // prettier-ignore
    });
    pruefe('quer steht der lange Text unter der Leiste', maße.oben >= 50 && maße.unten <= 390, maße);
    await s.locator('.er-aufgabe .er-kasten').evaluate((k) => k.scrollTo(0, 999));
    const unten = await s.evaluate(() => {
      const k = document.querySelector('.er-aufgabe .er-kasten').getBoundingClientRect(),
        q = document.querySelector('.er-aufgabe .er-quelle').getBoundingClientRect();
      return k.bottom - q.bottom;
    });
    pruefe('und lässt sich bis zur Quelle schieben', unten >= -1, unten);
  });

/** Der Dienst am Altar auf dem Telefon: Kasten, Liste, Einklappen, Zoom */
TEILE.telefon = () =>
  seite(TELEFON, async (s, h) => {
    await s.evaluate(() => document.querySelector('.e3-bild').probe.beginneRolle('tamid', { nr: 14 }));
    await h.bei(14);
    pruefe('die Rolle bleibt, auch gleich nach dem Öffnen', (await h.rolle())?.id === 'tamid', await h.rolle());
    await h.tat();
    await s.waitForFunction(() => document.querySelector('.e3-bild').probe.rolle().phase === 'getan');
    // Der Kasten folgt mit dem nächsten Bild
    await s
      .waitForFunction(() => !/^0 /.test(document.querySelector('.er-fp-zahl').textContent), null, { timeout: 5000 })
      .catch(() => {});
    const zahl = await s.locator('.er-fp-zahl').textContent();
    pruefe('nach dem Sprengen ist der Schritt abgehakt', /^1 von 39/.test(zahl), zahl);
    const offen = await s.locator('.er-kasten').boundingBox();
    await s.locator('.er-klappe').click();
    const zu = await s.locator('.er-kasten').boundingBox();
    pruefe('der Kasten unten lässt sich einklappen', zu.height < offen.height * 0.6, [offen.height, zu.height]);
    await s.locator('.er-klappe').click();
    const vor = await s.evaluate(() => {
      const { szene } = document.querySelector('.e3-bild').probe;
      szene.naeher(0.5);
      return szene.lupe;
    });
    pruefe('man kann heranholen', vor < 0.7, vor);
    await s.locator('.er-fp-kopf').click();
    pruefe('die Liste nennt jeden Schritt', (await s.locator('.er-fp li .er-fp-hin').count()) === 39);
  });

/** Der Fahrplan mit dem eigenen Opfer: vom Menü aus, selbst abhaken, zusehen, weggehen, anderes Tier, am nächsten Tag weiter */
TEILE.fahrplan = () =>
  seite(TELEFON, async (s, h) => {
    const plan = () => s.evaluate(() => JSON.parse(localStorage.getItem('minhal_3d_drittes_fahrplan'))),
      zahl = () => s.locator('.er-fp-zahl').textContent(),
      knopf = () => s.locator('.er-tat').first().innerText(),
      name = () => s.locator('.er-fp-titel').textContent(),
      hin = async (titel) => {
        await s.locator('.er-fp-kopf').click();
        await s.locator('.er-fp .er-fp-hin').getByText(titel, { exact: true }).click();
        await s.waitForFunction((t) => document.querySelector('.er-fp-titel').textContent === t && !['laedt', 'kommt'].includes(document.querySelector('.e3-bild').probe.rolle().phase), titel); // prettier-ignore
      };
    await s.evaluate(async () => ((await import('/src/simulation/engine.js')).sim.speed = 86400));
    await s.getByRole('button', { name: /^Ort:/ }).click();
    await h.waehle('Pilger · Mit einem Opfer');
    const seite1 = await s.locator('.ob-menue:not([hidden])').innerText();
    pruefe('im Menü: wer es bringt, von wo man kommt, und jedes Opfer', ['Ein Mann', 'Eine Frau', 'Von Norden', 'Von Süden', 'Ola', 'Schelamim', 'Toda', 'Chatat', 'Ascham', 'Mincha', 'Opfer der Pilger'].every((t) => seite1.includes(t)), seite1); // prettier-ignore
    await h.waehle('Von Süden');
    await s
      .locator('.ob-menue:not([hidden])')
      .getByText(/^Ola · /)
      .click();
    await h.bei(0);
    pruefe('der Fahrplan beginnt beim ersten Punkt', /^0 von 5\d/.test(await zahl()) && (await plan()).tor === 'sued', [await zahl(), await plan()]); // prettier-ignore
    await h.tat();
    await h.bei(1);
    pruefe('»Erledigt, weiter« hakt ab und führt zum nächsten Punkt', (await plan()).getan.join() === 'anlass' && /^1 von/.test(await zahl()), await plan()); // prettier-ignore
    await hin('Tahara herstellen');
    pruefe('untertauchen tut man selbst', (await knopf()) === 'Untertauchen', await knopf());
    await h.tat();
    await s.waitForFunction(() => document.querySelector('.er-tat').textContent === 'Erledigt, weiter');
    await hin('Tier auswählen');
    const erstes = (await plan()).art;
    await h.druecke(s.getByRole('button', { name: /^Lieber / }));
    await s.waitForFunction((a) => JSON.parse(localStorage.getItem('minhal_3d_drittes_fahrplan')).art !== a, erstes);
    await s.waitForFunction(() => document.querySelector('.er-fp-titel')?.textContent === 'Tier auswählen');
    pruefe('ein anderes Tier, und die Häkchen bleiben', (await plan()).getan.includes('anlass'), await plan());
    await hin('Semicha');
    pruefe('die Hände legt man selbst auf', /Hände|aufstützen|Aufstützen/.test(await knopf()), await knopf());
    await h.tat();
    await s.waitForFunction(() => document.querySelector('.er-tat').textContent === 'Erledigt, weiter');
    await hin('Zerikat HaDam');
    const tief = await s.evaluate(() => document.querySelector('.e3-bild').probe.rolle().schritt.karte.dienst.art);
    pruefe('was der Kohen tut, geschieht ohne eigenen Knopf', /fahrplan_ola_/.test(tief) && (await h.rolle()).phase === 'getan', [tief, await h.rolle()]); // prettier-ignore
    await s.evaluate(() => document.querySelector('.e3-bild').probe.rolle().los());
    pruefe('man darf weggehen, und es wartet', (await h.rolle()).phase === 'frei', await h.rolle());
    await h.druecke(s.getByRole('button', { name: 'Zurück an deinen Platz' }));
    await s.waitForFunction(() => document.querySelector('.e3-bild').probe.rolle().phase !== 'frei');
    await s.locator('.er-fp-kopf').click();
    const liste = await s.locator('.er-fp').innerText();
    pruefe('die Liste nennt auch, was entfällt, mit dem Grund, und den Vergleich', /Entfällt: \S/.test(liste) && liste.includes('Die Opfer im Vergleich') && liste.includes('Jecheskel 46:9')); // prettier-ignore
    await s.locator('.er-fp-zu').click();
    await hin('Durch das Nordtor hinaus');
    pruefe('von Süden gekommen, geht man nach Norden hinaus', (await h.geher()).y < 0, await h.geher());
    // Beenden und weitermachen
    await s.getByRole('button', { name: /^Ort:/ }).click();
    await h.waehle('Dienst beenden');
    await s.waitForFunction(() => !document.querySelector('.e3-bild').probe.rolle());
    const stand = await plan();
    await s.reload();
    await s.waitForFunction(() => document.querySelector('.e3-bild')?.probe, null, { timeout: 90000 });
    await s.getByRole('button', { name: /^Ort:/ }).click();
    await h.waehle('Pilger · Mit einem Opfer');
    await h.waehle('Weitermachen');
    await h.bei(stand.nr);
    pruefe('»Weitermachen« geht, wo man war', (await name()) === 'Durch das Nordtor hinaus' && (await plan()).getan.length === stand.getan.length, [stand, await plan()]); // prettier-ignore
    // Von selbst
    await s.locator('.er-fp-kopf').click();
    await s.locator('.er-fp-selbst').click();
    await s.locator('.er-fp-zu').click();
    await s.waitForFunction((n) => document.querySelector('.e3-bild').probe.rolle().nr > n, stand.nr, { timeout: 60000 }); // prettier-ignore
    pruefe('»Von selbst« hakt ab und geht weiter', (await plan()).getan.includes('berg-verlassen'), await plan());
  });

/** Mit Bewegung: Die Zerika läuft ab, von Ecke zu Ecke, und auf Wunsch noch einmal */
TEILE.zusehen = () =>
  seite({ viewport: { width: 480, height: 300 }, reducedMotion: 'no-preference' }, async (s, h) => {
    await s.evaluate(() => document.querySelector('.e3-bild').probe.beginneFahrplan({ opfer: 'ola', art: 'sheep', tor: 'nord', bei: 'zerika' })); // prettier-ignore
    // Die Handlung dauert zwanzig Sekunden; ohne Grafikkarte zählt jedes Bild höchstens eine Viertelsekunde davon
    const phase = (p) => s.waitForFunction((p) => document.querySelector('.e3-bild').probe.rolle()?.phase === p, p, { timeout: 180000 }), // prettier-ignore
      sekunde = () => s.evaluate(() => document.querySelector('.e3-bild').probe.szene.dienst.dienst.z.s);
    await phase('tut');
    const erst = await h.geher();
    pruefe('was der Kohen tut, beginnt von selbst, sobald man da ist', true);
    const s0 = await sekunde();
    await s.waitForFunction((s0) => document.querySelector('.e3-bild').probe.szene.dienst.dienst.z.s > s0 + 1, s0);
    pruefe('und läuft weiter', true);
    await phase('getan');
    const dann = await h.geher();
    pruefe('der Blick folgt von der einen Ecke zur anderen', Math.hypot(erst.x - dann.x, erst.y - dann.y) > 30, [erst, dann]); // prettier-ignore
    await h.druecke(s.getByRole('button', { name: 'Noch einmal zeigen' }));
    await phase('tut');
    pruefe('und man kann es noch einmal sehen', true);
  });

/** Hingehen, wohin man klickt */
TEILE.pc = () =>
  seite(PC, async (s, h) => {
    const von = await h.geher(),
      kasten = s.viewportSize();
    await s.mouse.click(kasten.width / 2, kasten.height * 0.72);
    await s.waitForFunction(([x, y]) => ((g) => Math.hypot(g.x - x, g.y - y) > 2)(document.querySelector('.e3-bild').probe.szene.geher), [von.x, von.y]); // prettier-ignore
    pruefe('ein Klick auf den Boden, und man geht hin', true);
  });

/** Mit Bewegung: Wie klingen die eigenen Schritte? */
TEILE.schritte = () =>
  seite({ viewport: { width: 480, height: 300 }, reducedMotion: 'no-preference' }, async (s) => {
    // Die Füße klingen im Takt des Zweiten Tempels, obwohl man hier schneller vorankommt; nur wer eilt, läuft
    const gehe = (eile) =>
      s.evaluate(async (eile) => {
        const { szene, gang } = document.querySelector('.e3-bild').probe,
          hin = szene.aussen.schritt,
          tempo = [];
        gang.rasch = eile;
        szene.zeige({ fuss: { x: szene.geher.x, y: szene.geher.y } }, true);
        const { x, y } = szene.geher;
        szene.gehNach([[x + 2, y + 6], [x, y + 60 * eile]]); // prettier-ignore
        // Ohne Grafikkarte kommen wenige Bilder in der Sekunde: so lange, bis sechs Schritte zu hören waren
        const t = [];
        szene.aussen.schritt = (v) => (tempo.push(v), t.push(performance.now()), hin(v));
        for (let i = 0; i < 1200 && t.length < 6; i++) await new Promise((r) => setTimeout(r, 100));
        szene.aussen.schritt = hin;
        gang.rasch = 1;
        return { zahl: t.length, jeSekunde: 5000 / (t.at(-1) - t[0]), tempo: Math.max(...tempo) };
      }, eile);
    const geht = await gehe(1),
      eilt = await gehe(3);
    pruefe('beim Gehen klingt der ruhige Schritt wie im Zweiten Tempel, knapp zwei in der Sekunde', geht.zahl === 6 && geht.tempo <= 2.81 && geht.jeSekunde < 2.3, geht); // prettier-ignore
    pruefe('»Zügig gehen« klingt wie Laufen, nicht schneller', eilt.zahl === 6 && eilt.tempo === 5.8 && eilt.jeSekunde < 3.3, eilt); // prettier-ignore
  });

for (const [name, tu] of Object.entries(TEILE)) {
  if (NUR && !NUR.has(name)) continue;
  const t0 = Date.now();
  console.log(`\n— ${name}`);
  await tu();
  console.log(`  (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
}
await browser?.close();
console.log(`\n${anzahl - fehler} von ${anzahl} Prüfungen bestanden`);
process.exit(fehler ? 1 : 0);
