// Prüft den Mussaf an Schabbat, Rosch Chodesch, Pessach, Schawuot, Sukkot und Schemini Azeret, das Lamm des Omer, die zwei Brote und die Bikkurim ohne
// Bild: Stimmen die Tiere mit Bamidbar 28 überein, halten Blut, Glieder, Fettteile, Mehl, Lewona und Wein ihre Reihenfolge ein,
// bringen acht ein Lamm, elf einen Widder, vierundzwanzig einen Stier, und liegen die Glieder da, wo sie liegen sollen? Dazu die
// Verweise auf die Dienstblätter und die ausgearbeiteten Seiten.
// Start: npm run test:mussaf   (NETZ=1 ruft auch die Seiten auf)
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { LIEDER } from '../src/data/lieder.js';
import { BLATTNAME, blaetterZumDienst, seitenZumBlatt, seitenZumDienst } from '../src/daten/ausarbeitungen.js';
import { restguss } from '../src/mikdash/blutdienst.js';
import { weinguss } from '../src/mikdash/blutlehre.js';
import { standVon } from '../src/mikdash/begleiten.js';
import { ALTAR, LOECHER, MAARACHA } from '../src/mikdash/masse.js';
import {
  KOHANIM,
  LAST,
  brotopfer,
  mussafWein,
  mussafplan,
  nesachimZahl,
  omerlamm,
  rampenplatz,
  randplatz,
} from '../src/mikdash/mussaf.js';
import { SCHWINGT, backplan, brotplan, zugplan } from '../src/mikdash/schawuot.js';
import { addDays, backtagZweiBrote, bikkurimTag, festInfo, mussafVon, tagesplan } from '../src/simulation/kalender.js';
import { schedule } from '../src/simulation/tagesablauf.js'; // legt auch die Einstellungen an

let gut = 0;
const maengel = [];
const pruefe = (ok, was) => (ok ? gut++ : maengel.push(was));
const gleich = (a, b, was) => pruefe(JSON.stringify(a) === JSON.stringify(b), `${was}: ${JSON.stringify(a)}`);
const steigt = (l, was) => pruefe(l.every((z, i) => Number.isFinite(z) && (!i || z >= l[i - 1])), `${was}: ${l.map((z) => z?.toFixed(1))}`); // prettier-ignore
const ordne = (o) => ['par', 'ayil', 'keves', 'seir'].map((k) => o?.[k] ?? 0);

// ---------- Die Tiere: drei Jahre, jeder Tag (Bamidbar 28:9–24) ----------
const zahl = { schabbat: 0, rosch: 0, beide: 0, pessach: 0, schawuot: 0, sukkot: 0, schemini: 0, sieben: new Set() };
for (let i = 0; i < 1096; i++) {
  const iso = addDays('2026-01-01', i),
    plan = tagesplan(iso),
    code = plan.fest.code,
    teile = mussafVon(plan),
    pessach = code.includes('pesach'), // die sieben Tage, 15. bis 21. Nissan
    schawuot = code.includes('shavuot'),
    sukkot = code.includes('sukkot'),
    schemini = code.includes('sa'),
    nur = pessach || schawuot || sukkot || schemini || code.every((c) => c === 'shabbat' || c === 'rc'),
    da = (teile ?? []).map((t) => t.was);
  if (!nur) continue;
  if (pessach) zahl.sieben.add(plan.heb.day);
  const soll = [
    code.includes('shabbat') && 'schabbat',
    code.includes('rc') && 'rosch',
    pessach && 'pessach',
    schawuot && 'schawuot',
    sukkot && 'sukkot',
    schemini && 'schemini',
  ].filter(Boolean);
  gleich(da, soll, `${iso}: Mussaf, Schabbat vor dem Fest (Sewachim 10:1)`);
  for (const { was, tiere } of teile ?? []) {
    zahl[was]++;
    gleich(
      ordne(tiere),
      { schabbat: [0, 0, 2, 0], sukkot: [28 - plan.heb.day, 2, 14, 1], schemini: [1, 1, 7, 1] }[was] ?? [2, 1, 7, 1],
      `${iso}: Tiere ${was}`,
    );
  }
  if (da.length === 2 && da[1] === 'rosch') zahl.beide++;
  gleich(blaetterZumDienst('Musafim', plan), soll.map((w) => ({ schabbat: 'mussaf-schabbat', rosch: 'mussaf-rosch-chodesch', pessach: 'mussaf-pessach', schawuot: 'mussaf-schawuot', sukkot: 'mussaf-sukkot', schemini: 'mussaf-schemini-azeret' })[w]), `${iso}: Dienstblätter`); // prettier-ignore
}
pruefe(zahl.schabbat > 80 && zahl.rosch > 25 && zahl.beide > 2, `zu wenige Tage geprüft: ${JSON.stringify(zahl)}`);
gleich([zahl.pessach, [...zahl.sieben].sort().join()], [21, '15,16,17,18,19,20,21'], 'sieben Tage Pessach in drei Jahren (Bamidbar 28:24)'); // prettier-ignore
gleich(zahl.schawuot, 3, 'ein Tag Schawuot im Jahr (Bamidbar 28:26)');
gleich([zahl.sukkot, zahl.schemini], [21, 3], 'sieben Tage Sukkot, dann Schemini Azeret (Bamidbar 29:12–38)');

// ---------- Wie viele Kohanim (Joma 2:5–7; Rambam, Maasse HaKorbanot 6:10–19) ----------
for (const [tier, n] of Object.entries(KOHANIM)) gleich(LAST[tier].length + 2 * nesachimZahl([tier]), n, `Kohanim für ${tier}`); // prettier-ignore
gleich(2 * KOHANIM.par + KOHANIM.ayil + 7 * KOHANIM.keves, 115, 'alle Olot von Rosch Chodesch');

// ---------- Die Tekiot eines Tages (Sukka 5:5; Rambam, Klei HaMikdasch 7:5–6) ----------
// Je einer der beiden Blasenden an jedem Ort; was am Marmortisch geblasen wird (Tamid 7:3), gehört nicht zu den gezählten.
{
  const toene = (iso) => {
    const plaene = new Map();
    for (const [id, von, bis] of [
      [3793, 3, 7],
      [3930, 3, 7],
      [3862, 8, 10],
      [3864, 8, 10],
      [3600, 7, 20],
      [3868, 15, 20],
    ])
      // prettier-ignore
      for (let h = von; h < bis; h += 0.01) {
        const plan = standVon(id, iso, h * 3600)?.plan;
        if (plan) plaene.set(`${id} ${Math.round(plan.ab)}`, plan);
      }
    let n = 0;
    for (const { teile } of plaene.values())
      for (const { s } of teile)
        if (s.klang === 'tekia') n += 1;
        else if (s.klang === 'tekiot' && s.n !== 'blasen') n += 3;
    return n;
  };
  for (const [iso, n, was] of [
    ['2026-06-10', 21, 'an einem gewöhnlichen Tag'],
    ['2026-06-13', 30, 'am Schabbat mit Mussaf'],
    ['2026-06-12', 27, 'am Rüsttag des Schabbat'],
    ['2026-09-28', 42, 'an Chol HaMoed Sukkot'],
    ['2026-10-02', 48, 'am Rüsttag des Schabbat in Sukkot'],
  ])
    gleich(toene(iso), n, `Tekiot ${was} (${iso})`);
}

// ---------- Der Ablauf ----------
const SCHABBAT = { was: 'schabbat', tiere: { keves: 2 } },
  ROSCH = { was: 'rosch', tiere: { par: 2, ayil: 1, keves: 7, seir: 1 } },
  PESSACH = { ...ROSCH, was: 'pessach' },
  SCHAWUOT = { ...ROSCH, was: 'schawuot' },
  R = ALTAR.rampe;
for (const [stufe, D] of [
  ['Ruhig', 252],
  ['Echtzeit', 2520],
])
  // prettier-ignore
  for (const [tag, teile] of Object.entries({ Schabbat: [SCHABBAT], 'Rosch Chodesch': [ROSCH], beide: [SCHABBAT, ROSCH], Pessach: [PESSACH], 'Schabbat an Pessach': [SCHABBAT, PESSACH], Schawuot: [SCHAWUOT] })) {
    const wo = `${tag}, ${stufe}`,
      schalen = teile[0] === SCHABBAT ? 1e5 + 9000 : null,
      P = mussafplan({ a: 1e5, D }, teile, schalen),
      wein = mussafWein(P, P.lied + 30);
    const { schabbat: s, rosch, pessach, schawuot } = P,
      r = rosch ?? pessach ?? schawuot;
    if (s) {
      for (const [k, p] of [s.erst, s.zweit].entries())
        steigt([s.da[k], p.zeit.nordost, p.zeit.suedwest, p.zeit.rest, s.offen, s.bis], `${wo}: Lamm ${k + 1}, Blut vor dem Enthäuten`); // prettier-ignore
      pruefe(s.erst.zeit.rest < s.da[1], `${wo}: erst das Blut des ersten Lamms, dann das zweite`);
      gleich([s.sieben.length, s.werfer.length], [7, 14], `${wo}: Träger und Werfer`);
      s.sieben.forEach((p, i) => {
        for (const k of [0, 1]) steigt([s.bis, p.zeit['nimmt' + k], p.zeit['legt' + k], s.werfer[k * 7 + i].zeit.nimmt, s.werfer[k * 7 + i].zeit.wirft], `${wo}: Teil ${i} von Lamm ${k + 1}`); // prettier-ignore
      });
      // Untere Hälfte der Rampe, im Osten (Rambam, Temidin 6:3)
      for (const w of s.sieben) {
        const stand = w.linie.filter(([x, y]) => x > R.x0 && x < R.x1 && y > ALTAR.y1 && y < R.y1);
        pruefe(stand.length && stand.every(([x, y]) => x > (R.x0 + R.x1) / 2 && y > (ALTAR.y1 + R.y1) / 2), `${wo}: Glieder nicht auf der unteren Hälfte im Osten`); // prettier-ignore
      }
      pruefe(wein[0].zeit.giesst > schalen, `${wo}: der Wein vor der Lewona (Rambam, Temidin 6:11)`);
    }
    if (r) {
      const bock = r.liste[0],
        olot = r.liste.slice(1);
      gleich(r.liste.map((t) => t.tier), ['seir', 'par', 'par', 'ayil', ...Array(7).fill('keves')], `${wo}: Reihe der Tiere`); // prettier-ignore
      if (s) pruefe(r.a >= s.frei, `${wo}: Rosch Chodesch vor dem Ende des Schabbat`);
      steigt(['suedost', 'nordost', 'nordwest', 'suedwest'].map((h) => bock.blut.zeit[h]), `${wo}: vier Hörner (Sewachim 5:3)`); // prettier-ignore
      steigt([bock.blut.zeit.suedwest, ...olot.map((t) => t.blut.zeit.nordost)], `${wo}: das Blut der Chatat zuerst (Sewachim 10:2)`); // prettier-ignore
      for (const t of olot) steigt([t.da, t.blut.zeit.nordost, t.blut.zeit.suedwest, t.offen, t.bis], `${wo}: ${t.tier}, Blut vor dem Enthäuten`); // prettier-ignore
      pruefe(olot.every((t) => t.haken === null || t.klein), `${wo}: ein Stier hängt (Maasse HaKorbanot 6:5)`);
      gleich([r.traeger.length, r.mehl.length, wein.length - (s ? 2 : 0)], [85, 15, 15], `${wo}: Glieder, Mehl, Wein`);
      const legt = r.traeger.map((p) => p.zeit.legt),
        feuer = r.wirft.map((z) => z.wirft);
      pruefe(Math.max(...legt) < Math.min(...feuer), `${wo}: ins Feuer, ehe alles oben liegt`);
      steigt([Math.max(...feuer), r.emurim[0].zeit.wirft, ...r.mehl.map((p) => p.zeit.wirft), wein[0].zeit.giesst], `${wo}: Glieder, Fettteile, Mehl, Wein`); // prettier-ignore
      // An Pessach auf der unteren Hälfte der Rampe, im Osten, wie bei jedem Mussaf außer Rosch Chodesch (Temidin 6:3)
      if (pessach || schawuot)
        for (let i = 0; i < 85; i++) {
          const [x, y] = rampenplatz(i, 85).liegt;
          pruefe(x > (R.x0 + R.x1) / 2 && x < R.x1 && y > (ALTAR.y1 + R.y1) / 2 && y < R.y1, `${wo}: Glied ${i} nicht auf der unteren Hälfte im Osten`); // prettier-ignore
          pruefe(r.traeger.some((w) => w.linie.some(([a, b]) => Math.hypot(a - x, b - y) < 1.4)), `${wo}: Glied ${i}, kein Träger kommt hin`); // prettier-ignore
        }
      // Zwischen Horn und Horn, wo die Kohanim gehen: auf der oberen Fläche, nicht auf der Rampe und nicht im Feuer
      for (let i = 0; i < 85; i++) {
        const { liegt, steht } = randplatz(i, 85);
        for (const [x, y] of [liegt, steht]) pruefe(x > ALTAR.x0 + 1.7 && x < ALTAR.x1 - 1.7 && y > ALTAR.y0 + 1.7 && y < ALTAR.y1 - 1.7, `Rand ${i}: nicht oben auf dem Altar`); // prettier-ignore
        pruefe(Math.hypot(steht[0] - 155, steht[1] - 75) > 6, `Rand ${i}: steht im Feuer`);
      }
    }
    steigt([P.lied, ...wein.map((p) => p.zeit.giesst)], `${wo}: Wein nach allem anderen`);
  }

// ---------- Sukkot und Schemini Azeret (Bamidbar 29:12–38; Sukka 5:6) ----------
for (const D of [252, 2520])
  for (let tag = 1; tag <= 8; tag++) {
    const tiere = tag < 8 ? { par: 14 - tag, ayil: 2, keves: 14, seir: 1 } : { par: 1, ayil: 1, keves: 7, seir: 1 },
      P = mussafplan({ a: 1e5, D }, [{ was: tag < 8 ? 'sukkot' : 'schemini', tiere }], null),
      { liste, traeger, wirft, mehl, emurim } = P.fest,
      [bock, ...olot] = liste,
      wein = mussafWein(P, P.lied + 30),
      wo = `${tag < 8 ? 'Sukkot, Tag ' + tag : 'Schemini Azeret'} (${D})`,
      je = (art, n) => Array(n).fill(art);
    gleich(liste.map((t) => t.tier), ['seir', ...je('par', tiere.par), ...je('ayil', tiere.ayil), ...je('keves', tiere.keves)], `${wo}: Reihe der Tiere`); // prettier-ignore
    steigt(['suedost', 'nordost', 'nordwest', 'suedwest'].map((h) => bock.blut.zeit[h]), `${wo}: vier Hörner (Sewachim 5:3)`); // prettier-ignore
    steigt([bock.blut.zeit.suedwest, ...olot.map((t) => t.blut.zeit.nordost)], `${wo}: das Blut der Chatat zuerst (Sewachim 10:2)`); // prettier-ignore
    for (const t of olot) steigt([t.da, t.blut.zeit.nordost, t.blut.zeit.suedwest, t.offen, t.bis], `${wo}: ${t.tier}, Blut vor dem Enthäuten`); // prettier-ignore
    const glieder = olot.reduce((n, t) => n + LAST[t.tier].length, 0);
    gleich([traeger.length, mehl.length], [glieder, nesachimZahl(olot.map((t) => t.tier))], `${wo}: Glieder und Mehl`);
    const feuer = wirft.map((z) => z.wirft);
    pruefe(feuer.length === glieder && feuer.every(Number.isFinite), `${wo}: jedes Glied ins Feuer`);
    pruefe(Math.max(...traeger.map((p) => p.zeit.legt)) < Math.min(...feuer), `${wo}: ins Feuer, ehe alles oben liegt`);
    steigt([Math.max(...feuer), emurim[0].zeit.wirft, ...mehl.map((p) => p.zeit.wirft), P.lied, ...wein.map((p) => p.zeit.giesst)], `${wo}: Glieder, Fettteile, Mehl, Wein`); // prettier-ignore
  }

// ---------- Das Lamm des Omer: zwei Zehntel Mehl, doch nur ein Viertel Hin Wein (Wajikra 23:12–13; Menachot 9:4) ----------
{
  const P = omerlamm(1e5),
    [lamm] = P.fest.liste;
  gleich(P.fest.liste.map((t) => t.tier), ['keves'], 'Omer: ein Lamm'); // prettier-ignore
  steigt([lamm.da, lamm.blut.zeit.nordost, lamm.blut.zeit.suedwest, lamm.offen, lamm.bis], 'Lamm des Omer, Blut vor dem Enthäuten'); // prettier-ignore
  steigt([Math.max(...P.fest.wirft.map((z) => z.wirft)), ...P.fest.mehl.map((p) => p.zeit.wirft)], 'Lamm des Omer, Glieder vor dem Mehl'); // prettier-ignore
}

// ---------- Schawuot: die Opfer zu den Broten, das Backen, die Tenufa ----------
{
  const TIERE = { seir: 1, par: 1, ayil: 2, keves: 7 };
  for (const D of [252, 2520]) {
    const P = brotopfer(1e5, D, TIERE),
      [bock, ...olot] = P.fest.liste,
      feuer = P.fest.wirft.map((z) => z.wirft);
    gleich([bock.tier, ...olot.map((t) => t.tier)], ['seir', 'par', 'ayil', 'ayil', ...Array(7).fill('keves')], `Brotopfer ${D}: Reihenfolge (Rambam, Temidin 8:1; Sewachim 10:2)`); // prettier-ignore
    steigt([bock.blut.zeit.suedwest, ...olot.map((t) => t.blut.zeit.nordost)], `Brotopfer ${D}: das Blut des Bocks zuerst (Temidin 9:5)`); // prettier-ignore
    steigt([Math.max(...feuer), ...P.fest.mehl.map((p) => p.zeit.wirft)], `Brotopfer ${D}: Glieder vor dem Mehl`);
  }
  // Mussaf 11, zu den Broten 11 und die zwei Lämmer der Schelamim: vierundzwanzig (Rambam, Temidin 8:1)
  const S = tagesplan('2026-05-22'),
    summe = (o) => ordne(o).reduce((a, b) => a + b, 0);
  gleich(summe(mussafVon(S)[0].tiere) + summe(TIERE) + 2, 24, 'Schawuot: Tiere an diesem Tag');
  const titel = schedule(S).map((e) => e.title),
    platz = (r) => titel.findIndex((t) => r.test(t));
  steigt([platz(/^Musafim/), platz(/^Korbanot der Shtei/), platz(/^Shtei HaLechem/)], 'Schawuot: erst der Tag, dann das Brot (Temidin 9:9)'); // prettier-ignore

  // Gebacken wird am Tag davor, nie an Schabbat oder Fest (Menachot 11:9); Bikkurim erst danach, an einem Werktag (Bikkurim 1:3)
  for (let i = 0, n = [0, 0]; i < 3650; i++) {
    const iso = addDays('2026-01-01', i),
      f = festInfo(iso);
    if (backtagZweiBrote(iso)) {
      n[0]++;
      pruefe(!f.shabbat && !f.yomTov && [1, 2].some((k) => festInfo(addDays(iso, k)).code.includes('shavuot')), `${iso}: Backen der zwei Brote`); // prettier-ignore
    }
    if (bikkurimTag(iso)) {
      n[1]++;
      pruefe(!f.shabbat && !f.yomTov && [-1, -2, -3].some((k) => festInfo(addDays(iso, k)).code.includes('shavuot')), `${iso}: Bikkurim`); // prettier-ignore
    }
    if (i === 3649) gleich(n, [10, 10], 'einmal im Jahr gebacken, ein Zug nach Schawuot');
  }

  const B = brotplan(1e5),
    { tenufa, tenufa2, stellt } = B.kohen.zeit,
    [l0, l1] = B.tiere;
  steigt([tenufa, l0.da, l1.da], 'Schwingen, solange sie leben, dann Schechita (Rambam, Temidin 8:11)');
  steigt([Math.max(l0.bis, l1.bis), tenufa2, stellt, ...B.emurim.map((p) => p.zeit.wirft), B.gadol.zeit.nimmt], 'zweite Tenufa, Fettteile, dann die Verteilung'); // prettier-ignore
  gleich(B.mischmar.length, 24, 'alle Mischmarot (Sukka 5:7)');
  pruefe(SCHWINGT[0] > ALTAR.x1, 'Tenufa im Osten des Altars (Rambam, Temidin 8:11)');

  const G = backplan(1e5),
    [z0, z1, z] = [G.leute[2].zeit, G.leute[3].zeit].flatMap((q, i) => (i ? [q] : [q, q]));
  steigt([z0.reibt, z0.sauer0, z0.knetet0, z0.formt0, z0.sauer1, z0.knetet1, z0.formt1], 'eines nach dem anderen geknetet (Menachot 11:1)'); // prettier-ignore
  steigt([z.holt0, z1.schiebt1], 'das zweite erst, wenn das erste heraus ist (Menachot 11:1)');

  const Z = zugplan(1e5);
  for (const [i, p] of Z.leute.entries()) {
    const { schultert, bekennt, senkt, tenufa: t, liest, stellt: ab } = p.zeit;
    if (liest !== undefined) steigt([schultert, bekennt, senkt, t, liest, ab], `Bikkurim ${i}: Schulter, erster Satz, Tenufa, Lesung, hinstellen (Bikkurim 3:6)`); // prettier-ignore
  }
  pruefe(Z.leute.filter((p) => p.zeit.liest === undefined).length === 2, 'Bikkurim: Frauen bringen und lesen nicht (Bikkurim 1:5)'); // prettier-ignore
}

// ---------- Was ins Feuer geworfen wird, landet auf dem Holzstoß und nicht daneben ----------
{
  const [x0, y0, x1, y1] = MAARACHA,
    drauf = ([x, y]) => x > x0 + 0.6 && x < x1 - 0.6 && y > y0 + 0.6 && y < y1 - 0.6,
    suche = (o, name, tief = 0) => {
      if (!o || typeof o !== 'object' || tief > 7) return;
      if (
        o.id &&
        Array.isArray(o.schau) &&
        o.schau[2] >= 27.9 &&
        o.schau[2] < 29 &&
        /^(wirft|feuer|raeuchert)/.test(o.bei?.n ?? '')
      )
        pruefe(drauf(o.schau), `${name}, ${o.id}: ${o.schau} liegt neben dem Feuer`);
      for (const w of Object.values(o)) suche(w, name, tief + 1);
    };
  const vorher = gut;
  for (const name of ['altardienst', 'mussaf', 'pessach', 'schawuot', 'sukkot', 'tamid', 'tamid-nachmittag'])
    if (existsSync(new URL(`../src/daten/${name}.js`, import.meta.url))) suche({ ...(await import(`../src/daten/${name}.js`)) }, name); // prettier-ignore
  pruefe(gut - vorher > 8, `nur ${gut - vorher} Würfe ins Feuer gefunden`);
  // und das, was die Figuren im Tagesablauf werfen
  for (const f of ['jachid', 'mussaf', 'opfergang', 'opfergang-gaben', 'tageslauf']) {
    const text = readFileSync(new URL(`../src/mikdash/${f}.js`, import.meta.url), 'utf8');
    for (const [, x, y] of text.matchAll(/(?:glied\(m, [^,]+, |- 1\.3, )(155\.4), (\d+(?:\.\d+)?)[ ,]/g))
      pruefe(drauf([+x, +y]), `${f}: ${x}, ${y} liegt neben dem Feuer`);
  }
}

// ---------- Ausgießen: Wein und der Rest des Blutes treffen die zwei Löcher auf dem Jesod (Middot 3:2; Rambam, Maasse 2:1) ----------
for (const [name, giesse] of Object.entries({ Wein: weinguss, 'Rest des Blutes': restguss })) {
  const bogen = [];
  giesse({ beam: (a, b) => bogen.push(a, b), ellipsoid() {} });
  const [x, z, y] = bogen.at(-1);
  pruefe(
    LOECHER.some(([lx, ly]) => Math.hypot(x - lx, y - ly) < 0.05),
    `${name}: trifft kein Loch, sondern ${x}, ${y}`,
  );
  pruefe(Math.abs(z - ALTAR.z - ALTAR.jesod) < 0.05, `${name}: endet nicht auf dem Jesod`);
  // Der Strahl geht nicht durch den Stein: Jesod, Wand mit Sowew, Maaracha, Horn
  const { x0, y1, einzug: e } = ALTAR,
    stein = ([x, z, y]) =>
      [[0, ALTAR.jesod], [e, ALTAR.sowew], [2 * e, ALTAR.maaracha]].some(([r, h]) => x > x0 + r && y < y1 - r && z < ALTAR.z + h - 0.01) || // prettier-ignore
      (x > x0 + 2 * e && x < x0 + 2 * e + 1 && y < y1 - 2 * e && y > y1 - 2 * e - 1 && z < ALTAR.z + ALTAR.hoerner);
  const durch = bogen.flatMap((a, i) => (i % 2 ? [0.25, 0.5, 0.75].map((k) => bogen[i - 1].map((v, j) => v + (a[j] - v) * k)) : [])).filter(stein); // prettier-ignore
  pruefe(!durch.length, `${name}: läuft durch den Stein bei ${durch[0]}`);
}

// ---------- Verweise ----------
const blaetter = readdirSync(new URL('../src/dienste/', import.meta.url)),
  zuordnung = JSON.parse(readFileSync(new URL('../unterlagen/Festopfer_HTML_Zuordnungen_2026-12-27.json', import.meta.url), 'utf8')), // prettier-ignore
  bekannt = new Set(zuordnung.assignments.map((a) => decodeURI(a.url))),
  inLiedern = (adresse) => Object.values(LIEDER).some((l) => l[4] && decodeURI(adresse.split('#')[0]).endsWith(decodeURI(new URL(l[4], 'https://x.de/').pathname))); // prettier-ignore
for (const id of Object.keys(BLATTNAME)) {
  pruefe(blaetter.includes(`${id}.js`), `${id}: kein Dienstblatt`);
  const seiten = seitenZumBlatt(id);
  pruefe(
    seiten.length >= ({ tekiot: 0, 'jom-kippur-blut': 2, 'simchat-beit-haschoewa': 2 }[id] ?? 3),
    `${id}: nur ${seiten.length} Seiten`,
  );
  for (const s of seiten) {
    pruefe(
      bekannt.has(decodeURI(s.adresse)) || inLiedern(s.adresse),
      `${id}: »${s.titel}« steht nicht in der Zuordnung`,
    );
    if (!process.env.NETZ) continue;
    const a = await fetch(s.adresse);
    pruefe(a.ok, `${id}: »${s.titel}« antwortet mit ${a.status}`);
  }
}
const tag = (iso) => tagesplan(iso);
pruefe(seitenZumDienst('Musafim', tag('2026-06-13')).length === 6 && !seitenZumDienst('Musafim', tag('2026-06-10')).length, 'Seiten zum Mussaf am Schabbat, keine am Werktag'); // prettier-ignore
pruefe(seitenZumDienst('Lechem HaPanim · Wechsel', tag('2026-06-13')).length === 3, 'Seiten zum Lechem HaPanim');
{
  const l = seitenZumDienst('Musafim', tag('2026-04-18')).map((s) => s.adresse);
  pruefe(
    l.length === 9 && new Set(l).size === l.length,
    `Schabbat und Rosch Chodesch: ${l.length} Seiten, jede einmal`,
  );
}

if (maengel.length) {
  console.log(`Mussaf: ${maengel.length} Mängel`);
  for (const m of [...new Set(maengel)].slice(0, 40)) console.log('  ', m);
  process.exit(1);
}
console.log(`Mussaf in Ordnung: ${gut} Prüfungen, ${zahl.schabbat} Schabbatot, ${zahl.rosch}-mal Rosch Chodesch, ${zahl.beide}-mal beides`); // prettier-ignore
