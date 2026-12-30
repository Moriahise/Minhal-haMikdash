// Prüft die fünf ganzen Tage (daten/ganzer-tag.js) ohne Bild: Sind die eigenen Schritte belegt, liegt an jedem Tag des Jahres
// jeder Schritt nach dem davor, steht jeder am rechten Ort, fehlt kein Dienst, und trägt der Tag von vorn bis hinten durch?
// Start: node tests/tag.mjs   (NUR=2026-06-10,2026-06-13 prüft nur diese Tage)
import { DIENST, GANZE_TAGE, MITDIENEN, naechsterTag, tagFuer } from '../src/daten/mitdienen.js';
import { TAGE as ROH } from '../src/daten/ganzer-tag.js';
import { GAST } from '../src/daten/gaeste.js';
import { nenntGottesnamen, quellenFehler } from '../src/dienste/schema.js';
import { erzeugeTamid, kennung } from '../src/kern/rollen/tamid.js';
import { standVon } from '../src/mikdash/begleiten.js';
import { addDays, tagesplan } from '../src/simulation/kalender.js';
import { schedule } from '../src/simulation/tagesablauf.js';

let gut = 0;
const maengel = [];
const pruefe = (ok, was) => (ok ? gut++ : maengel.push(was));
const TAGE = process.env.NUR
  ? process.env.NUR.split(',')
  : [
      ...['2026-06-10', '2026-06-12', '2026-06-13', '2026-06-15', '2026-12-06', '2026-12-10'], // Wochentag, Rüsttag, Schabbat, Rosch Chodesch, Chanukka, beides
      ...['2026-04-01', '2026-04-02', '2026-04-03', '2026-04-04', '2026-04-05', '2026-05-22'],
      ...[
        '2026-09-12',
        '2026-09-13',
        '2026-09-21',
        '2026-09-26',
        '2026-09-27',
        '2026-10-01',
        '2026-10-02',
        '2026-10-03',
      ],
      ...['2025-04-12', '2028-09-21', '2027-10-23'],
      ...Array.from({ length: 6 }, (_, i) => addDays('2026-01-08', i * 61 + (i % 7))),
    ];
const tagDes = (id, iso) => DIENST.get(id).schritteAm(iso);
const hat = (id, iso, k) => tagDes(id, iso).some((s) => kennung(s).startsWith(k));

// ---------- Aufbau ----------
pruefe(GANZE_TAGE.length === 5, `${GANZE_TAGE.length} Tage`);
for (const d of ROH) {
  for (const t of d.TEILE) {
    pruefe(!!t.aus !== !!t.schritte, `${d.id}: Teil ohne Dienst oder mit beidem`);
    if (t.stelle) pruefe(!quellenFehler(t.stelle), `${d.id} ${t.name}: ${quellenFehler(t.stelle)}`);
    if (!t.aus) continue;
    const q = MITDIENEN.find((m) => m.id === t.aus);
    pruefe(q, `${d.id}: Dienst »${t.aus}« gibt es nicht`);
    // Wer eine Kennung vergisst oder umbenennt, dem fiele der Schritt sonst still heraus.
    const alle = new Set(
      q?.SCHRITTE?.map((s) => s.id) ??
        DIENST.get(t.aus)
          .schritteAm('2026-06-10')
          .map((s) => s.id),
    );
    for (const l of [t.nur, t.ohne]) if (Array.isArray(l)) for (const id of l) pruefe(alle.has(id), `${d.id}: ${t.aus}/${id} gibt es nicht`); // prettier-ignore
  }
}

// ---------- Jeder Tag ----------
/** Wo die eigenen Schritte geschehen: [von x, bis x, von y, bis y] */
const HOF = [176, 187, 1, 134], // der Hof Jisraels (Middot 2:6)
  DUCHAN = [172, 176, 50, 85],
  ORT = {
    'erstes-los': [170, 192, 135, 153],
    'nicht-noch-einmal': [170, 192, 135, 153],
    nachtfeuer: [148, 160, 68, 86],
    lehrjahre: [195, 205, 40, 50],
    knaben: DUCHAN,
    'lied-nachmittag': DUCHAN,
    nachtposten: [190, 199, 60, 75],
    nachtrunde: [190, 199, 60, 75],
    'maamad-tor': [196, 206, 60, 75],
    'maamad-hinaus': [176, 202, 38, 75],
  };
for (const iso of TAGE) {
  const dienste = schedule(tagesplan(iso)),
    tag = tagFuer(iso);
  for (const d of GANZE_TAGE) {
    const wo = `${iso} ${d.id}`,
      zu = d.gesperrt(iso);
    if (zu) {
      pruefe(tag.feste.has('yk') || (d.id === 'tag-maamad' && (tag.schabbat || tag.feste.size)), `${wo}: gesperrt ohne Grund`); // prettier-ignore
      pruefe(naechsterTag(d, iso) > iso, `${wo}: kein nächster Tag`);
      continue;
    }
    const schritte = d.schritteAm(iso),
      kapitel = d.kapitelAm(iso),
      schluss = d.schlussAm(iso),
      r = erzeugeTamid({ dienste, standVon: (wer, t) => standVon(wer, iso, t), schritte });
    pruefe(new Set(schritte.map(kennung)).size === schritte.length, `${wo}: Kennungen doppelt`);
    pruefe(kapitel.every((k, i) => k.nr === i + 1 && k.name && k.he && k.stelle && schritte.some((s) => s.kapitel === k.nr)), `${wo}: Kapitel`); // prettier-ignore
    pruefe(schluss.text && schluss.he && !quellenFehler(schluss.quelle) && ![schluss.text, schluss.he, schluss.de].some((t) => t && nenntGottesnamen(t, true)), `${wo}: Schluss`); // prettier-ignore
    let vor = -1;
    schritte.forEach((s, n) => {
      const hier = `${wo} ${kennung(s)}`,
        z = r.zeit(n);
      pruefe(s.nr === n + 1 && (!n || s.kapitel >= schritte[n - 1].kapitel), `${hier}: Nummer`);
      pruefe(z, `${hier}: niemand gefunden`);
      if (!z) return;
      pruefe(z.start > vor, `${hier}: vor dem Schritt davor`);
      vor = z.start;
      if (s.kennung !== s.id) return; // die übernommenen Schritte prüft mitdienen.mjs
      const texte = [s.titel, s.text, s.dabei, s.de, s.annahme, s.frage?.text, s.frage?.falsch, ...(s.frage?.wahl ?? [])]; // prettier-ignore
      for (const k of ['titel', 'he', 'als', 'text', 'dabei', 'spruch', 'quelle'])
        pruefe(s[k], `${hier}: »${k}« fehlt`);
      for (const q of [s.quelle, s.frage?.quelle]) if (q) pruefe(!quellenFehler(q), `${hier}: ${quellenFehler(q)}`);
      pruefe(![...texte, s.spruch, s.he].some((t) => t && nenntGottesnamen(t, true)), `${hier}: Gottesname`);
      for (const t of texte) if (t) pruefe(t.length < 200 && !/undefined|null/.test(t), `${hier}: ${t.length} Zeichen, »${t.slice(0, 40)}«`); // prettier-ignore
      pruefe(
        s.frage ? s.frage.wahl.length === 2 && s.frage.falsch && !s.tat : s.tat,
        `${hier}: weder Knopf noch Frage`,
      );
      // Ein Schritt zu einer bestimmten Zeit beginnt nicht früher: Sonst wären die Tore, die laut Text zu sind, noch offen.
      if (typeof s.um === 'number') pruefe(z.halt >= s.um * 3600 - 1, `${hier}: ${((s.um * 3600 - z.halt) / 60).toFixed(0)} Minuten zu früh`); // prettier-ignore
      const p = standVon(s.wer, iso, z.halt + 0.05),
        o = ORT[s.id] ?? (s.wer === GAST.maamad ? HOF : null);
      pruefe(p, `${hier}: niemand steht da`);
      if (p && o) pruefe(p.x >= o[0] && p.x <= o[1] && p.y >= o[2] && p.y <= o[3], `${hier}: steht bei ${p.x.toFixed(1)}, ${p.y.toFixed(1)}`); // prettier-ignore
      // Der Levi auf Wache geht vor seinem Posten auf und ab, auch wenn der Isch Har HaBajit zu ihm tritt.
      if (p && !/hinaus|herab|nachtrunde/.test(s.id)) pruefe(!p.geht, `${hier}: ist noch unterwegs`);
    });
  }
}

// ---------- Was der Tag verlangt ----------
if (!process.env.NUR) {
  // Die hinausgehende Wache bringt am Schabbat Tamid und Mussaf dar, das Tamid des Nachmittags die neue (Temidin 4:9)
  pruefe(hat('tag-kohen', '2026-06-13', 'mussaf-schabbat') && !hat('tag-kohen', '2026-06-13', 'tamid-nachmittag'), 'Schabbat: Wechsel der Wachen'); // prettier-ignore
  pruefe(/Berachot 12a/.test(DIENST.get('tag-kohen').schlussAm('2026-06-13').quelle), 'Schabbat: der Segen der Hinausgehenden'); // prettier-ignore
  pruefe(hat('tag-kohen', '2026-06-10', 'altardienst') && !hat('tag-kohen', '2026-06-13', 'altardienst'), 'Korbanot der Einzelnen nur am Werktag'); // prettier-ignore
  // An jedem Tag mit Mussaf kommt er im Tag des Kohen, der Trompeten und des Sängers vor
  for (const [iso, id] of [
    ['2026-06-15', 'rosch-chodesch'],
    ['2026-04-02', 'pessach'],
    ['2026-05-22', 'schawuot'],
    ['2028-09-21', 'rosch-haschana'],
    ['2026-09-27', 'sukkot'],
    ['2028-10-12', 'schemini-azeret'],
  ]) {
    // prettier-ignore
    pruefe(hat('tag-kohen', iso, `mussaf-${id}`), `${iso}: der Mussaf fehlt`);
    pruefe(hat('tag-ketoret', iso, 'chazozrot/mussaf-tisch') && hat('tag-saenger', iso, 'saenger/musaf'), `${iso}: der Mussaf ohne Lied`); // prettier-ignore
  }
  pruefe(hat('tag-kohen', '2026-04-01', 'pessach-reihe'), '14. Nisan: die Reihen');
  pruefe(hat('tag-kohen', '2026-09-27', 'nisuch-hamajim') && hat('tag-kohen', '2026-09-27', 'beit-haschoewa'), 'Sukkot: Wasser und Licht'); // prettier-ignore
  pruefe(tagDes('tag-kohen', '2026-09-21').every((s) => /^(kohenwache|helfer-jom-kippur)\//.test(kennung(s))), 'Jom Kippur: nur helfen'); // prettier-ignore
  // Das Ketoret nicht zweimal am Tag (Temidin 4:8)
  pruefe(!hat('tag-ketoret', '2026-06-10', 'ketoret-nachmittag') && hat('tag-ketoret', '2026-06-10', 'nicht-noch-einmal'), 'Ketoret nur einmal'); // prettier-ignore
  // Maamad: was an welchem Tag gelesen und wann gefastet wird (Taanit 4:3–4; 27b)
  const maamad = (iso, id) => tagDes('tag-maamad', iso).find((s) => s.id === id);
  [
    ['2026-06-07', /Bereschit/, 0],
    ['2026-06-08', /Es werde eine Wölbung/, 1],
    ['2026-06-09', /Es sammle sich/, 1],
    ['2026-06-10', /Es seien Lichter/, 1],
    ['2026-06-11', /Es wimmle/, 1],
    ['2026-06-12', /So wurden vollendet/, 0],
  ].forEach(([iso, was, fastet]) => {
    pruefe(was.test(maamad(iso, 'maamad-lesung')?.text), `${iso}: Lesung`);
    pruefe(maamad(iso, 'maamad-fasten')?.frage.richtig === fastet, `${iso}: Fasten`);
  });
  pruefe(!maamad('2026-06-12', 'maamad-mincha') && maamad('2026-06-11', 'maamad-mincha'), 'Am Freitag keine Lesung zu Mincha'); // prettier-ignore
  pruefe(!maamad('2026-12-06', 'maamad-lesung') && maamad('2026-12-06', 'maamad-zusatz'), 'Chanukka: am Morgen kein Maamad'); // prettier-ignore
  pruefe(maamad('2026-06-15', 'maamad-lesung') && !maamad('2026-06-15', 'maamad-zusatz') && !maamad('2026-06-15', 'maamad-mincha'), 'Tag mit Mussaf: nur am Morgen'); // prettier-ignore
}

// ---------- Von vorn bis hinten ----------
if (!process.env.NUR)
  for (const d of GANZE_TAGE) {
    const iso = '2026-06-10',
      r = erzeugeTamid({ dienste: schedule(tagesplan(iso)), standVon: (wer, t) => standVon(wer, iso, t), schritte: d.schritteAm(iso) }), // prettier-ignore
      { z } = r;
    let t = r.betrete(0),
      runden = 0;
    while (z.phase !== 'ende' && runden++ < 40000) {
      const soll = r.takt(t);
      if (z.phase === 'wartet') {
        const s = r.schritte[z.nr];
        t = r.zeit(z.nr).halt;
        pruefe(r.tue('tat', s.frage?.richtig, t) && z.phase === 'tut', `${d.id} ${s.id}: der Knopf tut nichts`);
      } else if (z.phase === 'sprung') t = r.betrete(z.ziel);
      else r.takt((t = soll + 0.1));
    }
    pruefe(z.phase === 'ende' && Object.keys(z.getan).length === r.schritte.length, `${d.id}: Ende bei ${z.nr} ${z.phase}`); // prettier-ignore
  }

if (maengel.length) {
  console.log(`Ganzer Tag: ${maengel.length} Mängel`);
  for (const m of maengel.slice(0, Number(process.env.ZEIGE) || 40)) console.log('  ' + m);
  process.exit(1);
}
console.log(`Ganzer Tag: alles in Ordnung (${gut} Prüfungen, ${TAGE.length} Tage)`);
