// Prüft »Erleben« im dritten Tempel (src/oberflaechen/erleben3): dass jede Rolle Schritte hat und man bei jedem Schritt zu dem
// hinsieht, was man tut; die sechs Mikwen mit ihren Plätzen, Wegen und Zeiten; Menü, Kasten, Zoom und Gehen auf Telefon und PC.
// Aufruf: npm run dev in einem Fenster, dann: node tests/erleben3.mjs; NUR=rechnen|tagrechnen|kern|mikwen|quer|telefon|fahrplan|zusehen|pc|nachtwache|lose|folgen|schritte|hofrechnen|vorhof|rundgang|hofkueche|torwache für einen Teil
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

/** Nachtwache, Runde und Lose: Der Rechenkern führt alle Figuren. Ein ganzer Morgen und eine ganze Runde, ohne Bild */
TEILE.kern = async () => {
  globalThis.localStorage ??= { getItem: () => null, setItem() {} };
  const Q = new URL('../src/', import.meta.url),
    lade = (datei) => import(new URL(datei, Q)),
    J = await lade('kuenftig/jecheskel.js'),
    W = await lade('kuenftig/wachorte.js'),
    { erzeugeKern } = await lade('kern/kern.js'),
    { erzeugeWache, lageDerWache } = await lade('kern/rollen/wache.js'),
    { erzeugeKohen, lageDesKohen } = await lade('kern/rollen/kohen.js');
  J.setzeLernend(true);
  J.setzeGruppeDrin(true); // in der Nacht sind die inneren Tore geschlossen
  const berg = W.levigelaende(),
    hof = W.kohengelaende(),
    frei = (g, [x, y]) => g.frei(x, y);

  pruefe('es sind die 21 Wachen der Mischna', W.POSTEN.length === 21 && W.GRUPPEN.every(([g]) => W.POSTEN.some((p) => p.gruppe === g)), W.POSTEN.length); // prettier-ignore
  pruefe('an jedem Posten ist Platz, und jeder hat Namen und Quelle', W.POSTEN.every((p) => frei(berg, [p.x, p.y]) && p.name && p.quelle), W.POSTEN.filter((p) => !frei(berg, [p.x, p.y])).map((p) => p.name)); // prettier-ignore
  pruefe('zu jeder Gruppe steht, was angenommen ist', W.GRUPPEN.every(([g]) => W.ANNAHMEN[g]?.length === 3), W.GRUPPEN); // prettier-ignore
  const ohneWeg = W.POSTEN.filter((p, i) => {
    const v = W.POSTEN[(i + 20) % 21];
    return !berg.wege.weg([v.x, v.y], [p.x, p.y]);
  });
  pruefe(
    'von Wache zu Wache führt ein Weg',
    !ohneWeg.length,
    ohneWeg.map((p) => p.name),
  );
  const H = W.KOHENHAUS,
    plaetze = { lager: H.lager, abstieg: H.abstieg, amFeuer: H.amFeuer, ...Object.fromEntries(H.gang.map((s) => [s.id, s.ort])) }; // prettier-ignore
  for (let i = 0; i < 22; i++) plaetze[`kreis${i}`] = W.LOSKREIS(i, 22);
  const besetzt = Object.entries(plaetze).filter(([, p]) => !frei(hof, p));
  pruefe('in der Kammer, im Kreis und auf dem Weg zur Asche ist überall Platz', !besetzt.length, besetzt);

  /** Lässt eine Rolle laufen, bis ende(lage) gilt; tut, was der Knopf anbietet. @returns { lagen, ich, andere, s } */
  const laufe = (a, g, lageVon, wahl, ende, sekunden) => {
    const k = erzeugeKern({ gelaende: a.gelaende?.(g.gelaende) ?? g.gelaende, wege: g.wege, startwert: 21, figuren: a.figuren, regeln: [a.regel], befehle: a.befehle }), // prettier-ignore
      lagen = [],
      ich = [],
      andere = [];
    for (let n = 0; n < 20 * sekunden; n++) {
      for (const e of k.schritt())
        if (['haengt', 'keinWeg', 'abgelehnt'].includes(e.art)) (e.wer === 'ich' ? ich : andere).push([(n / 20).toFixed(0), e.art, e.wer]); // prettier-ignore
      const l = lageVon(k.zustand);
      if (l.lage !== lagen.at(-1)) lagen.push(l.lage);
      if (ende(l)) return { lagen, ich, andere, s: n / 20, z: k.zustand };
      const was = n % 20 === 0 && wahl(l);
      if (was) k.befehl({ ...was, wer: 'ich' });
    }
    return { lagen, ich, andere, s: sekunden, z: k.zustand, zuLang: true };
  };
  for (const gruppe of ['ost', 'west']) {
    const m = laufe(
      erzeugeKohen({ los: 1, haus: H }),
      hof,
      (z) => lageDesKohen(z, H),
      (l) =>
        l.knopf &&
        l.knopf !== 'voraus' && {
          art: 'kohen',
          was: l.lage === 'schluessel' ? gruppe : l.lage === 'verloren' ? 'tauschen' : l.knopf,
        },
      (l) => l.lage === 'fertig',
      600,
    );
    pruefe(`Morgen des Kohen, Gruppe ${gruppe}: vom Tauchbad bis die Asche neben der Rampe liegt`, !m.zuLang && m.z.kohen.haufen && ['liegt', 'friede', 'zaehlen', 'rad', 'heiligen', 'asche-heben', 'ablegen'].every((l) => m.lagen.includes(l)), m.lagen); // prettier-ignore
    pruefe('dabei bleibt man nirgends hängen', !m.ich.length && m.andere.length < 8, [m.ich, m.andere]);
  }
  const wache = (rolle, posten, ende, sekunden) =>
    laufe(
      erzeugeWache({ rolle, posten, haus: W.WACHHAUS }),
      berg,
      (z) => lageDerWache(z, W.WACHHAUS),
      (l) => l.knopf && l.knopf !== 'setzen' && { art: 'wache', was: l.knopf },
      (l) => l.lage === ende,
      sekunden,
    );
  const runde = wache('isch', 0, 'runde', 700);
  pruefe('die Runde des Isch Har HaBajit führt zu allen 21 Wachen', !runde.zuLang && runde.z.wache.besucht === 21, [runde.s, runde.z.wache.besucht]); // prettier-ignore
  pruefe('ohne Hindernis', !runde.ich.length && !runde.andere.length, [runde.ich, runde.andere]);
  for (const posten of [5, 8, 12, 14, 17]) {
    const w = wache('levi', posten, 'morgen', 500);
    pruefe(`Wache »${W.POSTEN[posten].name}«: Er kommt, man grüßt, der Morgen graut`, !w.zuLang && w.lagen.includes('vor-dir') && !w.andere.length, [w.lagen, w.andere]); // prettier-ignore
  }
};

/** Der Dienst, der von selbst läuft: ein ganzes Jahr, jeder Dienst mit Platz und Worten, jeder Mensch im Hof statt in der Mauer */
TEILE.tagrechnen = async () => {
  globalThis.localStorage ??= { getItem: () => null, setItem() {} };
  const Q = new URL('../src/', import.meta.url),
    lade = (datei) => import(new URL(datei, Q)),
    F = await lade('oberflaechen/erleben3/tagesfolge.js'),
    K = await lade('kuenftig/tagkarte.js'),
    N = await lade('kuenftig/tagwache.js'),
    { POSTEN } = await lade('kuenftig/wachorte.js'),
    { schedule } = await lade('simulation/tagesablauf.js'),
    { floetentag, tagesplan } = await lade('simulation/kalender.js'),
    { baueTageslauf } = await lade('mikdash/tageslauf.js'),
    { standhoehe } = await lade('mikdash/masse.js'),
    { setzeLernend } = await lade('kuenftig/jecheskel.js');
  setzeLernend(true); // wie in der Oberfläche: Man sieht den Dienst als Lernender auch von innen
  const ohne = new Set(),
    titel = new Set();
  let floeten = 0;
  for (let i = 0; i < 384; i++) {
    const iso = new Date(Date.UTC(2026, 8, 12 + i)).toISOString().slice(0, 10);
    if (iso < '2027-09-12') floeten += floetentag(tagesplan(iso));
    for (const e of schedule(tagesplan(iso))) {
      titel.add(e.title);
      if (!F.folgeVon(e)) ohne.add(e.title);
    }
  }
  pruefe(`ein Jahr lang hat jeder Dienst seinen Platz (${titel.size} verschiedene)`, titel.size > 50 && !ohne.size, [
    ...ohne,
  ]);
  pruefe('zwölf Tage im Jahr spielt die Flöte (Arachin 2:3)', floeten === 12, floeten);
  const unbenutzt = F.ALLE_FOLGEN.filter((f) => ![...titel].some((t) => F.folgeVon({ title: t }) === f)).map((f) => String(f.muster)); // prettier-ignore
  pruefe('kein Eintrag ist überflüssig', !unbenutzt.length, unbenutzt);
  const { obenFrei } = await import('../src/kuenftig/jecheskel.js'),
    krumm = [],
    versperrt = [];
  for (const { muster, phasen, ende } of F.ALLE_FOLGEN)
    for (const [i, p] of phasen.entries()) {
      if (!p.text || !p.quelle || (i ? !(p.ab > phasen[i - 1].ab) : p.ab !== 0) || p.ab >= ende) krumm.push([String(muster), i]); // prettier-ignore
      if (p.platz.mit) continue;
      if (
        Math.abs(p.platz.neigung) > 0.7 ||
        !(p.platz.oben ? obenFrei(p.platz.x, p.platz.y) : K.frei(p.platz.x, p.platz.y))
      )
        versperrt.push([String(muster), i, p.platz]);
    }
  pruefe('jeder Abschnitt hat Text, Quelle und seine Zeit', !krumm.length, krumm);
  pruefe('man steht dabei auf freiem Boden und sieht geradeaus', !versperrt.length, versperrt);

  // Alle, die dienen: an zwölf Zeitpunkten des Tages, an Werktag, Schabbat und Festen
  const nichts = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : nichts), apply: () => nichts }); // prettier-ignore
  let zahl = 0;
  const inMauer = [],
    verborgen = [];
  for (const iso of ['2027-01-04', '2027-01-02', '2026-09-21', '2026-09-27', '2027-04-21', '2027-06-11']) {
    const liste = schedule(tagesplan(iso));
    for (const e of liste)
      for (const sek of [30, 110, 400]) {
        const h = e.h + sek / 3600,
          merke = (wer, x, y, z, tier, role, bewegt) => {
            if ((wer >= 3300 && wer < 3340 && !tier) || (z > 22 && y < 9)) return;
            const p = K.ortVon({ x, y, tier, volk: !tier && K.istVolk(role), steht: !bewegt, id: wer });
            if (!p) return;
            zahl++;
            if (!Number.isFinite(p[0] + p[1])) verborgen.push([iso, e.title, wer]);
            else if (!K.frei(...p) && !(Math.abs(p[0]) < 15 && Math.abs(p[1]) < 15)) inMauer.push([iso, e.title, sek, role ?? 'Tier', wer, p.map(Math.round)]); // prettier-ignore
          };
        K.setzeOrdnung(K.ordnungUm(liste, h));
        baueTageslauf(
          {
            m: nichts,
            steh: (id, x, y, o = {}) => merke(id, x, y, o.z ?? standhoehe(x, y), false, o.role ?? 'priest', o.bewegt),
            tier: (was, id, x, y, d, geht, z) => merke(200 + id, x, y, z ?? standhoehe(x, y), true, null, geht),
            instrumente: Array(12).fill('kinnor'),
            chalil: false,
            feier: false,
            kammern: 'mischna',
          },
          { iso, h, speed: 86400 },
          liste,
        );
      }
  }
  K.setzeOrdnung();
  pruefe(`von ${zahl} Dienenden steht kaum einer in einer Mauer`, zahl > 9000 && inMauer.length < zahl * 0.03 && !verborgen.length, [inMauer.length, inMauer.slice(0, 12), verborgen.slice(0, 5)]); // prettier-ignore

  setzeLernend(false);

  // Die Runde des Isch: an allen Posten vorbei, ohne Sprung, nur in der Nacht
  const wege = N.alleWege(),
    bei = new Set(),
    runde = N.ganzeRunde();
  let vor = null,
    sprung = 0;
  for (let s = 0; s < runde; s += 0.5) {
    const p = N.aufRunde(s, wege);
    if (p.bei != null) bei.add(p.bei);
    if (vor) sprung = Math.max(sprung, Math.hypot(p.x - vor.x, p.y - vor.y));
    vor = p;
  }
  pruefe('der Isch kommt auf seiner Runde an allen einundzwanzig Posten vorbei, ohne Sprung', bei.size === POSTEN.length && sprung < 2, [bei.size, sprung]); // prettier-ignore
  pruefe('er geht nur in der Nacht', N.woIsch('2027-01-04', 12 * 3600) === null && !!N.woIsch('2027-01-04', 2 * 3600));
  const schabbat = N.wachen({ iso: '2027-01-02', ruhe: true }, 2 * 3600),
    werktag = N.wachen({ iso: '2027-01-04', ruhe: false }, 2 * 3600);
  pruefe('am Schabbat trägt niemand eine Fackel, dafür brennen die Lampen vom Vorabend', !schabbat.fackeln.length && schabbat.lampen.length > 0 && werktag.fackeln.length === 2, [schabbat.fackeln.length, schabbat.lampen.length, werktag.fackeln.length]); // prettier-ignore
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

/** Levi auf Nachtwache auf dem Telefon, vom Menü bis zum Gruß; danach die Runde */
TEILE.nachtwache = () =>
  seite({ ...TELEFON, viewport: { width: 360, height: 640 } }, async (s, h) => {
    await s.evaluate(async () => (await import('/src/simulation/engine.js')).setDay('2027-01-04', 10));
    const lage = () =>
        s.evaluate(async () => {
          const { szene } = document.querySelector('.e3-bild').probe,
            [{ lageDerWache }, { WACHHAUS }] = await Promise.all([import('/src/kern/rollen/wache.js'), import('/src/kuenftig/wachorte.js')]); // prettier-ignore
          return lageDerWache(szene.dienst.zustand, WACHHAUS).lage;
        }),
      laeuft = () => s.waitForFunction(() => document.querySelector('.e3-bild').probe.rolle()?.phase === 'laeuft');
    await s.getByRole('button', { name: /^Ort:/ }).click();
    await h.waehle('Wachen und Tore');
    await h.waehle('Levi auf Nachtwache');
    const liste = await s.locator('.ob-menue:not([hidden])').innerText();
    pruefe('die 21 Posten stehen zur Wahl', ['Östliches Südtor des Berges', 'Inneres Osttor', 'Kammer der Parochet', 'Hinter dem Haus der Kapporet'].every((t) => liste.includes(t)), liste); // prettier-ignore
    await h.waehle('Inneres Osttor');
    await laeuft();
    const zeit = await h.zeit();
    pruefe('es ist Nacht, der Tag bleibt', zeit.iso === '2027-01-04' && zeit.h < 2, zeit);
    pruefe('dabei steht, was angenommen ist', (await s.getByText('Jecheskel 44:2, 11').count()) > 0);
    // Der Kern rechnet vor, bis der Isch Har HaBajit vor einem steht
    const vor = (ziel) =>
      s.evaluate(async (ziel) => {
        const { szene, rolle } = document.querySelector('.e3-bild').probe,
          [{ lageDerWache }, { WACHHAUS }] = await Promise.all([import('/src/kern/rollen/wache.js'), import('/src/kuenftig/wachorte.js')]); // prettier-ignore
        let n = 0;
        for (; n < 2400 && !ziel.includes(lageDerWache(szene.dienst.zustand, WACHHAUS).lage); n++) szene.dienst.dienst.geh(0.05), szene.dienst.folge(szene.geher); // prettier-ignore
        for (let i = 0; i < 30; i++) (szene.dienst.dienst.geh(0.05), szene.dienst.folge(szene.geher));
        rolle().zeige();
        return n < 2400;
      }, ziel);
    pruefe('der Isch Har HaBajit kommt mit seinen Fackeln', await vor(['vor-dir']));
    const sicht = await s.evaluate(() => {
      const { szene } = document.querySelector('.e3-bild').probe,
        f = szene.dienst.zustand.figuren,
        d = Math.PI - szene.geher.w,
        hin = Math.atan2(f.isch.x - f.ich.x, f.isch.y - f.ich.y);
      return { schief: Math.abs(Math.atan2(Math.sin(d - hin), Math.cos(d - hin))), fackeln: [f.f1, f.f2].filter((x) => [x?.prop].flat().includes('fackel')).length }; // prettier-ignore
    });
    pruefe('man sieht ihn an, und seine beiden Begleiter tragen Fackeln', sicht.schief < 0.25 && sicht.fackeln === 2, sicht); // prettier-ignore
    await h.druecke(s.getByRole('button', { name: '»Schalom« sagen' }));
    for (let i = 0; i < 60 && (await lage()) === 'vor-dir'; i++) await s.waitForTimeout(250); // bis der Kern den nächsten Schritt rechnet
    pruefe('nach dem Gruß geht er weiter', (await lage()) !== 'vor-dir', await lage());

    // Antippen: Der Kern geht dorthin
    const ging = await s.evaluate(async () => {
      const { szene } = document.querySelector('.e3-bild').probe,
        von = { ...szene.geher };
      szene.dienst.geheZu([szene.dienst.zustand.figuren.ich.x + 6, szene.dienst.zustand.figuren.ich.y]);
      for (let n = 0; n < 120; n++) (szene.dienst.dienst.geh(0.05), szene.dienst.folge(szene.geher));
      return Math.hypot(szene.geher.x - von.x, szene.geher.y - von.y);
    });
    pruefe('man kann auf dem Posten auf und ab gehen', ging > 4, ging);

    await s.evaluate(() => document.querySelector('.e3-bild').probe.beginneKern('isch'));
    await s.waitForFunction(() => document.querySelector('.e3-bild').probe.rolle()?.rolle === 'isch');
    await h.druecke(s.getByRole('button', { name: 'Den Fackeln folgen' }));
    // Der eine Wächter grüßt, der andere schläft: Das entscheidet der Startwert
    pruefe('als Isch Har HaBajit kommt man zur ersten Wache', await vor(['gruesst', 'vor-ihm', 'still']));

    // Am Schabbat trägt niemand eine Fackel; neben den Wachen stehen Lampen
    await s.evaluate(async () => {
      (await import('/src/simulation/engine.js')).setDay('2027-01-09', 10);
      await document.querySelector('.e3-bild').probe.beginneKern('levi', 8);
    });
    await s.waitForFunction(() => document.querySelector('.e3-bild').probe.rolle()?.rolle === 'levi');
    const ohne = await s.evaluate(() => Object.values(document.querySelector('.e3-bild').probe.szene.dienst.zustand.figuren).some((f) => [f.prop].flat().includes('fackel'))); // prettier-ignore
    pruefe('am Schabbat trägt niemand eine Fackel', !ohne);
    await s.evaluate(() => document.querySelector('.e3-bild').probe.beginneRolle('tamid', { nr: 14 }));
    await h.bei(14);
    pruefe('danach geht jede andere Rolle wie vorher', (await h.rolle())?.id === 'tamid', await h.rolle());
  });

/** Der Morgen des Kohen mit den Losen auf dem PC */
TEILE.lose = () =>
  seite({ viewport: { width: 800, height: 450 } }, async (s, h) => {
    await s.evaluate(async () => (await import('/src/simulation/engine.js')).setDay('2027-01-04', 10));
    await s.getByRole('button', { name: /^Ort:/ }).click();
    await h.waehle('Kohen · Die Lose am Morgen');
    await h.waehle('Erstes Los');
    await s.waitForFunction(() => document.querySelector('.e3-bild').probe.rolle()?.rolle === 'kohen');
    pruefe('man liegt in der Kammer der Kohanim, nicht im Beit HaMoked', /Kammer der Kohanim/.test(await s.locator('.er-aufgabe').innerText()), await s.locator('.er-aufgabe').innerText()); // prettier-ignore
    await h.druecke(s.getByRole('button', { name: 'Aufstehen' }));
    await s.waitForFunction(() => document.querySelector('.e3-bild').probe.szene.dienst.zustand.kohen.phase !== 'liegt'); // prettier-ignore
    /** Rechnet vor bis zu einer Lage und tut dabei, was der Knopf anbietet; `fliesst` = woran man den Kijor erkennt */
    const bis = (ziel) =>
      s.evaluate(async (ziel) => {
        const { szene, rolle } = document.querySelector('.e3-bild').probe,
          D = szene.dienst,
          [{ lageDesKohen }, { KOHENHAUS }] = await Promise.all([import('/src/kern/rollen/kohen.js'), import('/src/kuenftig/wachorte.js')]), // prettier-ignore
          l = () => lageDesKohen(D.zustand, KOHENHAUS);
        for (let n = 0; n < 12000; n++) {
          if (l().lage === ziel) break;
          const { lage, knopf } = l();
          if (n % 20 === 0 && knopf && knopf !== 'voraus' && lage !== 'fertig') D.kohen(lage === 'verloren' && D.zustand.kohen.los === 1 ? 'tauschen' : knopf); // prettier-ignore
          D.dienst.geh(0.05);
          D.folge(szene.geher);
        }
        for (let n = 0; n < 24; n++) (D.dienst.geh(0.05), D.folge(szene.geher));
        rolle().zeige();
        const f = D.zustand.figuren.ich;
        return { lage: l().lage, trocken: D.dienst.trocken, neigung: szene.geher.neigung, y: f.y, z: f.z, prop: f.prop, auge: szene.geher.fest - 2600 - f.z, im: Object.keys(D.zustand.figuren).length }; // prettier-ignore
      }, ziel);
    const friede = await bis('friede');
    pruefe('nach Tauchbad und Rundgang treffen sich die Gruppen', friede.lage === 'friede' && friede.im > 20, friede);
    const rad = await bis('vor-rad');
    pruefe('am Kijor fließt noch kein Wasser', rad.lage === 'vor-rad' && rad.trocken, rad);
    const heilig = await bis('heiligen');
    pruefe('erst wenn er heraufgezogen ist; man beugt sich zu Händen und Füßen', !heilig.trocken && heilig.neigung < -0.6 && heilig.auge < -0.6, heilig); // prettier-ignore
    const nimm = await bis('vor-schaufel-nehmen');
    pruefe('vor der Schaufel sieht man zu ihr hinab', nimm.neigung < -0.4, nimm);
    const oben = await bis('vor-asche-heben');
    pruefe('oben auf dem Altar hat man die Schaufel in der Hand', oben.z > 14 && oben.prop === 'machta', oben);
    await bis('fertig');
    pruefe('am Ende führt ein Knopf zum zweiten Los', await s.getByRole('button', { name: 'Zum zweiten Los' }).isVisible()); // prettier-ignore
    await h.druecke(s.getByRole('button', { name: 'Zum zweiten Los' }));
    await s.waitForFunction(() => document.querySelector('.e3-bild').probe.szene.dienst.zustand.kohen.los === 2);
    await bis('fertig');
    await h.druecke(s.getByRole('button', { name: 'Beenden' }));
    await s.waitForFunction(() => !document.querySelector('.e3-bild').probe.rolle());
    pruefe('danach steht man im Hof und ist wieder frei', (await h.geher()).fest == null, await h.geher());
    // Aus der Tagesliste: Wo gelost wird, lost man mit
    await s.getByRole('button', { name: /^Dienst:/ }).click();
    await h.waehle('Alle Dienste des Tages');
    await h.waehle('Pajis 2 · Los der Dienste');
    await s.waitForFunction(() => document.querySelector('.e3-bild').probe.rolle()?.rolle === 'kohen');
    pruefe('das zweite Los in der Tagesliste führt zum zweiten Los', (await h.rolle()).nr === 2, await h.rolle());
  });

/** »Dienst folgen«: Der Tag läuft von selbst, und man steht immer dort, wo gedient wird */
TEILE.folgen = () =>
  seite(TELEFON, async (s, h) => {
    const probe = (tu, mehr) => s.evaluate(([f, mehr]) => new Function('probe', 'mehr', `return (${f})(probe, mehr)`)(document.querySelector('.e3-bild').probe, mehr), [String(tu), mehr]), // prettier-ignore
      uhr = (iso, titel, sek = 0) =>
        s.evaluate(
          async ([iso, titel, sek]) => {
            const E = await import('/src/simulation/engine.js');
            if (E.sim.iso !== iso) E.setDay(iso, 6);
            const e = E.events.find((q) => new RegExp(titel).test(q.title));
            E.sim.h = e.h + sek / 3600;
            E.sim.speed = 86400;
          },
          [iso, titel, sek],
        ),
      titel = () => s.locator('.er-fp-titel').innerText(),
      wache = () => s.locator('.e3-wache').innerText(),
      wo = () => probe((p) => ({ ...p.begleiter()?.lage, x: p.szene.geher.x, y: p.szene.geher.y }));
    await s.waitForFunction(() => document.querySelector('.e3-bild').probe.szene.tagbild);
    await uhr('2027-01-04', '^Shechitat HaTamid', 5);
    await s.getByRole('button', { name: /^Dienst:/ }).click();
    await h.waehle('Dienst folgen');
    await s.waitForFunction(() => document.querySelector('.e3-bild').probe.begleiter()?.lage.steht);
    await s.keyboard.press('Escape');
    pruefe('der Kasten nennt den Dienst und wer ihn tut', /Schechitat/.test(await titel()) && /^Wache .+ Vaterhaus \d/.test(await wache()), [await titel(), await wache()]); // prettier-ignore
    await s.waitForFunction(() => document.querySelector('.e3-bild').probe.szene.tagbild.gezaehlt().figuren > 20);
    pruefe('ringsum wird gedient', true);
    const ring = await wo();
    await uhr('2027-01-04', '^Shechitat HaTamid', 45);
    await s.waitForFunction(() => /\|1$/.test(document.querySelector('.e3-bild').probe.begleiter().lage.steht));
    const ecke = await wo();
    pruefe('beim Blut steht man an der Ecke des Altars', Math.hypot(ecke.x - ring.x, ecke.y - ring.y) > 15 && /nordöstliche Ecke/.test(await h.text()), [ring, ecke]); // prettier-ignore
    await h.druecke(s.getByRole('button', { name: 'Zum nächsten Dienst' }));
    await s.waitForFunction(() => /Menora/.test(document.querySelector('.er-fp-titel').textContent));
    pruefe('ein Knopf führt zum nächsten Dienst', true);
    // Ist ein Dienst getan, beginnt von selbst der nächste
    await uhr('2027-01-04', 'Shir shel Yom', 440);
    await s.waitForFunction(() => /Jachid/.test(document.querySelector('.er-fp-titel').textContent), null, {
      timeout: 30000,
    });
    pruefe('ist ein Dienst getan, kommt von selbst der nächste', true);
    // Selbst losgehen und zurückkehren
    await probe((p) => void (p.szene.geher.x += 4));
    await h.druecke(s.getByRole('button', { name: 'Zurück zum Dienst' }));
    await s.waitForFunction(() => !document.querySelector('.e3-bild').probe.begleiter().lage.frei);
    pruefe('wer losgeht, findet zum Dienst zurück', true);
    // Mittun und danach weiter zusehen
    await uhr('2027-01-04', '^Shechitat HaTamid', 5);
    await h.druecke(s.getByRole('button', { name: 'Selbst mittun' }));
    await s.waitForFunction(() => document.querySelector('.e3-bild').probe.rolle());
    pruefe('»Selbst mittun« führt in die Rolle dieses Dienstes', (await h.rolle()).id === 'tamid', await h.rolle());
    await s.getByRole('button', { name: /^Ort:/ }).click();
    await h.waehle('Dienst beenden');
    await s.waitForFunction(() => !document.querySelector('.e3-bild').probe.rolle() && document.querySelector('.e3-bild').probe.begleiter()); // prettier-ignore
    pruefe('nach der Rolle folgt man wieder dem Dienst', true);
    await s.keyboard.press('Escape');
    // Schabbat: Die Wachen wechseln
    await uhr('2027-01-02', '^Shechitat HaTamid', 5);
    await s.waitForFunction(() => /löst .+ ab/.test(document.querySelector('.e3-wache').textContent));
    await uhr('2027-01-02', '^Tamid · Nachmittag', 5);
    await s.waitForFunction(() => /abgelöst/.test(document.querySelector('.e3-wache').textContent));
    pruefe('am Schabbat löst die kommende Wache die scheidende ab', true);
    // Nachts geht man mit dem Isch
    await uhr('2027-01-04', '^Nachtwache', 7200);
    await s.waitForFunction(() => document.querySelector('.e3-bild').probe.begleiter().lage.mit && document.querySelector('.e3-bild').probe.szene.tagbild.an); // prettier-ignore
    const abstand = async () => {
      const { sim } = await import('/src/simulation/engine.js'),
        { woIsch } = await import('/src/kuenftig/tagwache.js'),
        { nachHaus } = await import('/src/kuenftig/jecheskel.js'),
        { szene } = document.querySelector('.e3-bild').probe,
        p = woIsch(sim.iso, sim.h * 3600),
        [x, y] = nachHaus(szene.geher.x, szene.geher.y);
      return p ? Math.hypot(p.x - x, p.y - y) : Infinity; // null, solange die Wege seiner Runde noch gesucht werden
    };
    let naechtens = Infinity;
    for (let i = 0; i < 120 && !(naechtens < 30); i++) {
      if (i) await s.waitForTimeout(500);
      naechtens = await s.evaluate(abstand);
    }
    pruefe('nachts geht man wenige Schritte hinter dem Isch Har HaBajit', naechtens < 30, naechtens);
    await h.druecke(s.locator('.er-fp-kopf'));
    const ordnung = await s.getByRole('dialog').filter({ hasText: 'Ordnung des Tages' }).innerText();
    pruefe('ein Tipp auf den Kopf zeigt die ganze Ordnung des Tages', /Schechitat/.test(ordnung) && /Wache/.test(ordnung) && /Psalm/.test(ordnung), ordnung.slice(0, 200)); // prettier-ignore
    await s.keyboard.press('Escape');
    // Die wirkliche Stunde
    await s.getByRole('button', { name: /^Dienst:/ }).click();
    await h.waehle('Jetzt in Jerusalem');
    await s.waitForFunction(async () => (await import('/src/simulation/zeit.js')).mitlaufend());
    pruefe('»Jetzt in Jerusalem« folgt der wirklichen Uhr', !!(await wo()).steht, await wo());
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
        // Ohne Grafikkarte kommen wenige Bilder in der Sekunde: so lange, bis mindestens sechs Schritte zu hören waren
        const t = [];
        szene.aussen.schritt = (v) => (tempo.push(v), t.push(performance.now()), hin(v));
        for (let i = 0; i < 1200 && t.length < 6; i++) await new Promise((r) => setTimeout(r, 100));
        szene.aussen.schritt = hin;
        gang.rasch = 1;
        return { zahl: t.length, jeSekunde: ((t.length - 1) * 1000) / (t.at(-1) - t[0]), tempo: Math.max(...tempo) };
      }, eile);
    const geht = await gehe(1),
      eilt = await gehe(3);
    pruefe('beim Gehen klingt der ruhige Schritt wie im Zweiten Tempel, knapp zwei in der Sekunde', geht.zahl >= 6 && geht.tempo <= 2.81 && geht.jeSekunde < 2.3, geht); // prettier-ignore
    pruefe('»Zügig gehen« klingt wie Laufen, nicht schneller', eilt.zahl >= 6 && eilt.tempo === 5.8 && eilt.jeSekunde < 3.3, eilt); // prettier-ignore
  });

/** Der äußere Hof (Jecheskel 40:17–27; 46:21–24): Wer dort kocht, isst und wacht, und wann */
TEILE.hofrechnen = async () => {
  const J = await import('../src/kuenftig/jecheskel.js'),
    V = await import('../src/kuenftig/hofvolk.js'),
    { schedule } = await import('../src/simulation/tagesablauf.js'),
    { tagesplan } = await import('../src/simulation/kalender.js'),
    tag = (iso) => ({ iso, liste: schedule(tagesplan(iso)), plan: tagesplan(iso) }),
    werktag = tag('2027-01-04'),
    schabbat = tag('2027-01-02'),
    suehnetag = tag('2026-09-21');
  pruefe('am Werktag brennen die Herde, am Schabbat und an Jom Kippur nicht (Schemot 35:3)', V.hofzeiten(werktag).feuer && !V.hofzeiten(schabbat).feuer && !V.hofzeiten(suehnetag).feuer); // prettier-ignore
  pruefe('am Schabbat isst man in den Kammern, an Jom Kippur nicht', V.hofzeiten(schabbat).mahl && !V.hofzeiten(suehnetag).mahl); // prettier-ignore
  pruefe('der Nassi kommt am Schabbat ans Osttor, nicht am Werktag (46:1–3)', V.hofzeiten(schabbat).nassi && !V.hofzeiten(werktag).nassi); // prettier-ignore
  for (const art of ['raschi', 'malbim']) {
    J.setzeLesart(art);
    const oben = J.LESARTEN[art].galerie,
      kammern = J.dreissig(art),
      schlecht = [];
    for (const [i, k] of kammern.entries()) {
      const R = J.kammerraum(k, art),
        gaeste = V.gaeste(R, i);
      if (!gaeste.length) schlecht.push(`${i}: niemand`);
      for (const [n, g] of gaeste.entries())
        for (const b of gaeste.slice(n + 1)) if (Math.hypot(g.x - b.x, g.y - b.y) < 0.7) schlecht.push(`${i}: eng`);
    }
    pruefe(`${art}: in allen dreißig Kammern ist Platz zum Essen`, kammern.length === 30 && !schlecht.length, schlecht);
    const h = (oben ? 53.5 : 3.5) + 3.7,
      [x, y] = J.aufBlatt(
        J.TORE.find((q) => q.id === 'aussen-ost'),
        J.kammerraum(kammern[0], art).m,
        -3,
      ),
      da = (t, um, ort) => V.hofvolk(t, um * 3600, ort);
    if (kammern[0].seite === 'ost') pruefe(`${art}: wer davorsteht, sieht das Volk essen`, da(werktag, 13, [x, y, h]).leute.some((l) => l.clip === 'Sit')); // prettier-ignore
    for (const e of J.ECKHOEFE) {
      const mitte = [(e.x0 + e.x1) / 2, (e.y0 + e.y1) / 2],
        kocht = da(werktag, 13, [...mitte, 7.2]),
        ruht = da(schabbat, 13, [...mitte, 7.2]),
        imWeg = V.koeche(e).filter((k) => J.versperrt(k.x, k.y, 0.3));
      pruefe(`${art}: Küche ${e.x0}/${e.y0}: Köche am Herd, am Schabbat ruht sie, niemand steht in der Mauer`, kocht.flammen.length === J.toepfe(e).length && kocht.rauch.length && kocht.leute.filter((l) => l.clip === 'Work').length >= 4 && !ruht.flammen.length && !ruht.leute.some((l) => l.clip === 'Work') && !imWeg.length, [kocht.flammen.length, ruht.flammen.length, imWeg]); // prettier-ignore
    }
    pruefe(
      `${art}: achtzehn Wächter in den Zellen der drei Tore (40:7)`,
      V.torwachen().length === 18,
      V.torwachen().length,
    );
    pruefe(`${art}: nachts ist niemand mehr beim Essen`, !da(werktag, 2, [x, y, h]).leute.length);
  }
  J.setzeLesart('raschi');
  pruefe('Treppen führen hinauf, und oben kommt man zu jeder Kammer', J.treppen('raschi').length >= 3 && J.dreissig('raschi').every((k) => {
    const R = J.kammerraum(k, 'raschi'), tor = J.TORE.find((q) => q.id === 'aussen-' + k.seite);
    return J.obenFrei(...J.aufBlatt(tor, R.m, -3), 0.4) && J.obenFrei(...J.aufBlatt(tor, R.m, 1.4), 0.4);
  }) && !J.treppen('malbim').length); // prettier-ignore
};

/** Im Browser: die Treppe hinauf und hinab, auf der Galerie gehen, der Rundgang als Pilger, Küche und Torwache */
TEILE.vorhof = () =>
  seite(TELEFON, async (s, h) => {
    await s.evaluate(async () => {
      const { sim, setDay } = await import('/src/simulation/engine.js');
      setDay('2027-01-04', 12);
      sim.speed = 86400;
    });
    const stand = () => s.evaluate(async () => {
      const { nachHaus } = await import('/src/kuenftig/jecheskel.js'),
        { szene } = document.querySelector('.e3-bild').probe;
      return { oben: !!szene.oben, ort: nachHaus(szene.geher.x, szene.geher.y), titel: document.querySelector('.ob-leiste, .bt-leiste')?.innerText ?? '' };
    }); // prettier-ignore
    await s.getByRole('button', { name: /^Ort:/ }).click();
    await h.waehle('Am Fuß der Treppe');
    const treppe = s.locator('.e3-treppe');
    await treppe.waitFor();
    pruefe('am Fuß der Treppe steht der Knopf', /hinauf/.test(await treppe.innerText()), await treppe.innerText());
    await h.druecke(treppe);
    await s.waitForFunction(() => document.querySelector('.e3-bild').probe.szene.oben);
    await s.waitForFunction(() => /hinab/.test(document.querySelector('.e3-treppe').innerText));
    pruefe('oben heißt er »hinab«', true);
    // Auf der Galerie gehen: weiter am Gang entlang, nicht durch die Brüstung
    const vorher = await stand(),
      nachher = await s.evaluate(async () => {
        const { nachHaus } = await import('/src/kuenftig/jecheskel.js'),
          { szene } = document.querySelector('.e3-bild').probe,
          { x, y } = szene.geher;
        szene.gehNach([[x - 14, y]]);
        for (let i = 0; i < 300 && Math.abs(szene.geher.x - x + 14) > 1; i++)
          await new Promise((r) => setTimeout(r, 100));
        return { oben: !!szene.oben, ort: nachHaus(szene.geher.x, szene.geher.y) };
      });
    pruefe('auf der Galerie geht man weiter', nachher.oben && Math.hypot(nachher.ort[0] - vorher.ort[0], nachher.ort[1] - vorher.ort[1]) > 10, [vorher, nachher]); // prettier-ignore
    await s.getByRole('button', { name: /^Ort:/ }).click();
    await h.waehle('Am Fuß der Treppe');
    await s.waitForFunction(() => !document.querySelector('.e3-bild').probe.szene.oben);
    pruefe('ein Ort unten führt wieder hinunter', true);
    await s.evaluate(() => document.querySelector('.e3-bild').probe.beginneRolle('vorhof', { nr: 9 }));
    await h.bei(9);
    pruefe('zum Mahl sitzt man oben in der Kammer', (await h.geher()).fest > 2649, (await h.geher()).fest);
    // Wer drüben die Höfe nach Malbim sah, steht hier wieder in denen nach Raschi: Die Wege gehen über die Galerie
    const art = await s.evaluate(async () => {
      const { erlebenDritter } = await import('/src/oberflaechen/erleben3/index.js'),
        J = await import('/src/kuenftig/jecheskel.js');
      erlebenDritter.stopp();
      J.setzeLesart('malbim');
      await erlebenDritter.start();
      return J.welcheLesart();
    });
    pruefe('beim Öffnen stehen die Höfe nach Raschi, auch wenn man vorher Malbim wählte', art === 'raschi', art);
  });
/** Geht einen Dienst Handlung für Handlung durch; wer falsch antwortet, hört den Grund und antwortet noch einmal */
const durchgehen = (rolle, zahl) => () =>
  seite(TELEFON, async (s) => {
    await s.evaluate(async (rolle) => {
      const { sim, setDay } = await import('/src/simulation/engine.js');
      setDay('2027-01-04', 12);
      sim.speed = 86400;
      await document.querySelector('.e3-bild').probe.beginneRolle(rolle, { nr: 0 });
    }, rolle);
    const gesehen = new Set(),
      stumm = [];
    let falsch = 0,
      andere = false;
    for (let i = 0; i < 160; i++) {
      const z = await s.evaluate(() => {
        const r = document.querySelector('.e3-bild').probe.rolle(),
          k = document.querySelector('.er-tat');
        return r && { nr: r.nr, phase: r.phase, text: document.querySelector('.er-was')?.innerText ?? '', knopf: k?.offsetParent ? k.innerText : '' };
      }); // prettier-ignore
      if (!z) break;
      if (z.knopf && !['laedt', 'kommt'].includes(z.phase)) {
        gesehen.add(z.nr);
        if (z.text.length < 15) stumm.push(z);
        const nochmal = z.knopf === 'Noch einmal';
        if (nochmal) falsch++;
        await s.waitForTimeout(300); // so lange zählt ein Druck nicht
        const knopf = andere ? '.er-zweite' : '.er-tat';
        andere = nochmal;
        await s.locator(knopf).first().click({ timeout: 3000 }).catch(() => {}); // prettier-ignore
      }
      await s.waitForTimeout(300);
    }
    pruefe(`${rolle}: alle ${zahl} Schritte bis zum Schluss, jeder mit Text`, gesehen.size >= zahl && !stumm.length && !(await s.evaluate(() => document.querySelector('.e3-bild').probe.rolle())), [[...gesehen], stumm]); // prettier-ignore
    pruefe(`${rolle}: wer falsch antwortet, hört den Grund und kommt weiter`, falsch > 0 && falsch < 9, falsch);
  });
TEILE.rundgang = durchgehen('vorhof', 11);
TEILE.hofkueche = durchgehen('hofkueche', 6);
TEILE.torwache = durchgehen('torwache-aussen', 6);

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
