// Prüft die weiteren Dienste zum Mittun ohne Bild: Sänger, Torhüter, Kohen am Altar, Birkat Kohanim, Kohen auf Wache. Sind alle Schritte
// belegt, findet jeder an jedem Tag seinen Dienenden am rechten Ort, und trägt jeder Dienst von vorn bis hinten durch?
// Dazu die Flügel von Nikanor. Das Tamid am Morgen prüft tamid.mjs.
// Start: node tests/mitdienen.mjs   (NUR=2026-06-10 prüft nur diesen Tag)
import { MITDIENEN, naechsterTag, tagFuer } from '../src/daten/mitdienen.js';
import { nenntGottesnamen, quellenFehler } from '../src/dienste/schema.js';
import { erzeugeTamid } from '../src/kern/rollen/tamid.js';
import { standVon } from '../src/mikdash/begleiten.js';
import {
  FLUEGELZEIT,
  nikanorAngel,
  nikanorGriff,
  nikanorHeute,
  nikanorOffen,
  torzeiten,
} from '../src/mikdash/torzeiten.js';
import { addDays, festInfo, tagesplan } from '../src/simulation/kalender.js';
import { schedule } from '../src/simulation/tagesablauf.js';

let gut = 0;
const maengel = [];
const pruefe = (ok, was) => (ok ? gut++ : maengel.push(was));
const DIENSTE = MITDIENEN.filter((d) => d.id !== 'tamid');
const TAGE = process.env.NUR
  ? process.env.NUR.split(',')
  : [
      ...[
        '2026-06-10',
        '2026-06-13',
        '2026-06-16',
        '2026-04-18',
        '2026-04-01',
        '2026-04-02',
        '2026-05-22',
        '2026-09-12',
      ],
      ...['2026-09-21', '2026-09-26', '2026-09-28', '2026-10-03', '2026-12-08'],
      ...['2026-09-13', '2028-09-21', '2024-10-12', '2027-10-11'], // Rosch HaSchana am Sonntag und Donnerstag, Jom Kippur am Schabbat und spät im Jahr
      ...['2026-09-27', '2026-10-01', '2026-10-02', '2027-10-23', '2027-10-16', '2025-10-14'], // Sukkot: jeder Fall einmal
      ...['2026-04-03', '2026-04-04', '2026-05-01', '2025-04-12'], // Omer, Schabbat an Chol HaMoed, Pessach Scheni, Erew Pessach am Schabbat
      ...['2026-05-21', '2026-05-24', '2029-05-18'], // Backen, Bikkurim, Backen am Freitag vor Schabbat und Fest
      ...Array.from({ length: 12 }, (_, i) => addDays('2026-01-04', i * 61 + (i % 7))),
    ];

// ---------- Inhalt ----------
pruefe(DIENSTE.length === 33, `${DIENSTE.length} Dienste`);
for (const d of DIENSTE) {
  pruefe(new Set(d.SCHRITTE.map((s) => s.id)).size === d.SCHRITTE.length, `${d.id}: Kennungen doppelt`);
  pruefe(d.KAPITEL.every((k) => d.SCHRITTE.some((s) => s.kapitel === k.nr) && k.stelle), `${d.id}: Kapitel ohne Schritt`); // prettier-ignore
  for (const q of [d.SCHLUSS.quelle, ...d.KAPITEL.map((k) => k.stelle)]) pruefe(!quellenFehler(q), `${d.id}: ${quellenFehler(q)}`); // prettier-ignore
  pruefe(!nenntGottesnamen(d.SCHLUSS.he, true) && !nenntGottesnamen(d.SCHLUSS.de, true), `${d.id}: Gottesname im Schluss`); // prettier-ignore
  for (const iso of TAGE)
    for (const [i, s] of d.schritteAm(iso).entries()) {
      const wo = `${d.id} ${s.id} ${iso}`,
        texte = [s.text, s.dabei, s.de, s.annahme, s.frage?.text, s.frage?.falsch, ...(s.frage?.wahl ?? [])];
      for (const k of ['titel', 'he', 'als', 'text', 'dabei', 'spruch', 'quelle']) pruefe(s[k], `${wo}: »${k}« fehlt`);
      for (const q of [s.quelle, s.frage?.quelle]) if (q) pruefe(!quellenFehler(q), `${wo}: ${quellenFehler(q)}`);
      pruefe(![...texte, s.titel, s.spruch, s.he].some((t) => t && nenntGottesnamen(t, true)), `${wo}: Gottesname`);
      for (const t of texte) if (t) pruefe(t.length < 200 && !/undefined|null/.test(t), `${wo}: ${t.length} Zeichen, »${t.slice(0, 40)}«`); // prettier-ignore
      pruefe(s.frage ? s.frage.wahl.length === 2 && s.frage.falsch && !s.tat : s.tat, `${wo}: weder Knopf noch Frage`);
      pruefe(s.nr === i + 1, `${wo}: Nummer`);
    }
}
{
  const [wochentag, schabbat, rosch] = ['2026-06-10', '2026-06-13', '2026-09-12'].map((t) =>
    DIENSTE.find((d) => d.id === 'saenger').schritteAm(t),
  );
  const text = (l, id) => JSON.stringify(l.find((s) => s.id === id));
  pruefe(/Psalm 94/.test(text(wochentag, 'psalm')) && !text(wochentag, 'musaf'), 'Mittwoch: Psalm 94, kein Mussaf (Tamid 7:4)'); // prettier-ignore
  pruefe(/Psalm 92/.test(text(schabbat, 'psalm')) && /Haasinu/.test(text(schabbat, 'musaf')), 'Schabbat: Psalm 92 und Haasinu'); // prettier-ignore
  pruefe(/Psalm 81/.test(text(rosch, 'musaf')), 'Rosch HaSchana: Psalm 81 zum Mussaf');
}

// ---------- Jeder Tag ----------
/** Wo es geschieht: [von x, bis x, von y, bis y] (Middot; Tamid) */
const ORT = {
  'ketoret-morgen': { teni: [79, 82, 64, 68], kohlen: [144, 147, 86, 88], glut: [79, 82, 66, 69], basach: [82, 85, 68, 71], ketoret: [80, 83, 66, 69], stufen: [112, 117, 80, 100] }, // prettier-ignore
  // am zweiten Ring im Nordosten (Tamid 4:1), die Ecken wie am Morgen
  'tamid-nachmittag': { halten: [155, 166, 34, 42], schechita: [160, 166, 34, 41], kabala: [157, 167, 35, 43], nordost: [165, 170, 55, 60], suedwest: [128, 133, 93, 97], rampe: [142, 147, 119, 123], gezirim: [149, 154, 72, 78], feuer: [150, 154, 72, 84], wein: [133, 138, 86, 92] }, // prettier-ignore
  'ketoret-nachmittag': { 'los-ketoret': [170, 192, 135, 153], teni: [79, 82, 64, 68], kohlen: [144, 147, 86, 88], glut: [79, 82, 66, 69], ketoret: [80, 83, 66, 69], 'lampen-abend': [76, 79, 74, 76] }, // prettier-ignore
  // im Süden des Heichal (ketoretwerk.js)
  'ketoret-herstellen': { heiligtum: [65, 67, 114, 116], wiegen: [65, 67, 114, 116], abreiben: [71, 73, 119, 121], einlegen: [74, 75, 119, 121], stossen: [65, 67, 120, 121], mischen: [59, 60, 124, 126], zusaetze: [59, 60, 124, 126], teilen: [56, 58, 124, 126], ausbreiten: [65, 67, 127, 129], feinst: [65, 67, 120, 121] }, // prettier-ignore
  // Mussaf und Lechem HaPanim (mussaf.js, festlauf.js): Tiere im Norden, Rosch Chodesch oben zwischen den Hörnern (Temidin 6:3)
  'mussaf-schabbat': { 'segen-mischmar': [170, 192, 135, 153], schechita: [136, 144, 34, 41], kabala: [134, 142, 35, 43], nordost: [165, 170, 55, 60], suedwest: [128, 133, 93, 97], 'zweites-lamm': [165, 170, 55, 60], hafschata: [130, 145, 9, 16], rampe: [152, 156, 119, 124], feuer: [149, 155, 72, 84], mehl: [149, 155, 72, 84], bezichin: [149, 155, 72, 84], wein: [133, 138, 86, 92] }, // prettier-ignore
  'lechem-hapanim': { brote: [96, 101, 60, 63], stehen: [73, 80, 57, 59.5], auflegen: [73, 80, 57, 59.5], goldtisch: [96, 102, 73, 77], bezichin: [149, 155, 72, 84], chilluk: [112, 126, 10, 20] }, // prettier-ignore
  'mussaf-rosch-chodesch': { 'horn-suedost': [162, 165, 90, 92.5], 'horn-nordost': [162, 165, 60.5, 63], 'horn-nordwest': [133, 136, 60.5, 63], 'horn-suedwest': [133, 136, 90, 92.5], nordost: [165, 170, 55, 60], hafschata: [130, 145, 35, 50], schechita: [136, 166, 34, 41], oben: [134, 137.5, 62, 91], feuer: [150, 164, 70, 84], emurim: [149, 155, 72, 84], mehl: [149, 155, 72, 84], wein: [133, 138, 86, 92] }, // prettier-ignore
  // Pessach (pessach.js, omer.js, mussaf.js): Reihen im Norden, das Feld im Tal, die Arbeit am Omer im Südosten des Hofs
  'pessach-reihe': { 'schale-nehmen': [136, 141, 106, 118], 'tore-zu': [148, 152, 42, 48], 'schale-fuellen': [148, 152, 30, 34], weitergeben: [148, 152, 30, 34], 'nehmen-geben': [148, 152, 42, 48], jesod: [148, 152, 55, 59.5], fettteile: [148, 154, 24, 28], 'fett-feuer': [149, 155, 72, 84], spuelen: [136, 146, 40, 52] }, // prettier-ignore
  'pessach-jisrael': { gruppe: [120, 132, 8, 16], schechita: [141, 145, 30, 34], haken: [160, 168, 9, 16], haeuten: [160, 168, 9, 16], 'emurim-heraus': [160, 168, 9, 16], heim: [120, 132, 8, 16] }, // prettier-ignore
  'mussaf-pessach': { 'horn-suedost': [162, 165, 90, 92.5], 'horn-nordost': [162, 165, 60.5, 63], 'horn-nordwest': [133, 136, 60.5, 63], 'horn-suedwest': [133, 136, 90, 92.5], nordost: [165, 170, 55, 60], hafschata: [130, 145, 35, 50], schechita: [136, 166, 34, 41], rampe: [152, 157, 105, 110], feuer: [149, 155, 72, 84], emurim: [149, 155, 72, 84], mehl: [149, 155, 72, 84], wein: [133, 138, 86, 92] }, // prettier-ignore
  // Schawuot (schawuot.js, mussaf.js): Matte und Trog im Chel, der Ofen am Beit HaMoked, die Tenufa im Osten, die Körbe im Südwesten
  'mussaf-schawuot': { 'horn-suedost': [162, 165, 90, 92.5], 'horn-nordost': [162, 165, 60.5, 63], 'horn-nordwest': [133, 136, 60.5, 63], 'horn-suedwest': [133, 136, 90, 92.5], nordost: [165, 170, 55, 60], hafschata: [130, 145, 35, 50], schechita: [136, 166, 34, 41], rampe: [152, 157, 105, 110], feuer: [149, 155, 72, 84], emurim: [149, 155, 72, 84], mehl: [149, 155, 72, 84], wein: [133, 138, 86, 92] }, // prettier-ignore
  'brote-backen': { 'weizen-reiben': [61, 67, -35, -32], 'weizen-worfeln': [61, 67, -35, -32], 'zwoelf-siebe': [51, 55, -34, -31], sauerteig: [46, 50, -33, -31], 'brot-kneten': [46, 50, -33, -31], 'brot-formen': [46, 50, -33, -31], 'brot-schieben': [45, 48.5, -9, -5], 'brot-regal': [47, 50, -13, -10] }, // prettier-ignore
  'schte-halechem': { 'brot-auflegen': [167, 170, 73, 76], 'laemmer-schwingen': [169, 171, 71, 73.5], 'lamm-schechita': [154, 159, 34, 40], 'lamm-blut': [165, 170, 55, 60], 'alles-heben': [170, 172.5, 75.5, 78], 'zusammen-schwingen': [170, 172.5, 71, 73.5], 'emurim-laemmer': [149, 155, 72, 84], 'brot-teilen': [170, 172.5, 75.5, 78] }, // prettier-ignore
  bikkurim: { zug: [185, 193, 420, 475], 'auf-schulter': [185, 193, 355, 366], bekennen: [169, 172, 83, 86], 'korb-schwingen': [169, 172, 83, 86], arami: [169, 172, 83, 86], 'korb-hinstellen': [133, 136, 94, 96], verneigen: [133, 136, 95.5, 98] }, // prettier-ignore
  'omer-schnitt': Object.fromEntries(['korb-stellen', 'fragen', 'schneiden', 'warum', 'garbe-heben', 'korb-nehmen'].map((id) => [id, [584, 594, 204, 212]])), // prettier-ignore
  'omer-darbringung': { dreschen: [161, 165, 117, 121], worfeln: [163, 168, 119, 123], abuw: [166, 169, 109, 112], 'korn-ausbreiten': [161, 165, 102, 105], mahlen: [160, 163, 97, 101], sieben: [167, 171, 98, 101], pruefen: [170, 173, 96, 99], oel: [169, 174, 72, 77], ruehren: [166, 170, 74, 78], 'omer-tenufa': [166, 170, 74, 78], hagascha: [130, 133, 92.5, 96], kemiza: [135, 139, 105, 109], 'kidusch-komez': [135, 139, 105, 109], 'komez-feuer': [149, 155, 72, 84], schechita: [136, 144, 34, 41], nordost: [165, 170, 55, 60], feuer: [149, 155, 72, 84], mehl: [149, 155, 72, 84], wein: [133, 138, 86, 92] }, // prettier-ignore
  // Rosch HaSchana (mussaf.js, neujahr.js): ein Stier, ein Widder, sieben Lämmer; das Schofar vor dem Tor nach Osten
  'mussaf-rosch-haschana': { 'horn-suedost': [162, 165, 90, 92.5], 'horn-nordost': [162, 165, 60.5, 63], 'horn-nordwest': [133, 136, 60.5, 63], 'horn-suedwest': [133, 136, 90, 92.5], nordost: [165, 170, 55, 60], hafschata: [130, 145, 35, 50], schechita: [136, 166, 34, 41], rampe: [152, 157, 105, 110], feuer: [149, 155, 72, 84], emurim: [149, 155, 72, 84], mehl: [149, 155, 72, 84], wein: [133, 138, 86, 92] }, // prettier-ignore
  'schofar-rosch-haschana': Object.fromEntries(['schofar-horn', 'reihe-malchujot', 'reihe-sichronot', 'reihe-schofarot'].map((id) => [id, [199, 203, 65, 70]])), // prettier-ignore
  // Jom Kippur (kippur.js): Schechita im Norden, das Blut auf der vierten Stufe des Ulam, die Lose im Nordosten (Joma 3:9; 4:3; 6:3–7)
  'helfer-jom-kippur': { vollenden: [136, 146, 34, 41], 'blut-nehmen': [118, 123, 78, 83], 'kaf-reichen': [122, 127, 80, 85], 'blut-geben': [118, 123, 78, 83], 'emurim-gefaess': [134, 138, 54, 58], 'an-der-stange': [128, 134, 34, 44] }, // prettier-ignore
  'segan-jom-kippur': { 'segan-tuch': [138, 143, 87, 92], 'segan-kalpi': [158, 163, 40, 45], 'segan-ruft': [158, 163, 40, 45], 'segan-rolle': [225, 230, 64, 71] }, // prettier-ignore
  'isch-iti': { 'widui-hoeren': [163, 168, 52, 57], uebernehmen: [163, 168, 52, 57], geleit: [184, 192, 60, 75], 'speise-wasser': [350, 362, 60, 75] }, // prettier-ignore
  // Sukkot und Schemini Azeret (sukkot.js, mussaf.js): dreizehn Stiere in zwei Reihen, die Schalen im Südwesten (Sukka 4:9)
  'mussaf-sukkot': { 'horn-suedost': [162, 165, 90, 92.5], 'horn-nordost': [162, 165, 60.5, 63], 'horn-nordwest': [133, 136, 60.5, 63], 'horn-suedwest': [133, 136, 90, 92.5], nordost: [165, 170, 55, 60], hafschata: [130, 145, 40, 56], schechita: [142, 152, 34, 41], rampe: [152, 157, 105, 110], feuer: [149, 155, 72, 84], emurim: [149, 155, 72, 84], mehl: [149, 155, 72, 84], wein: [133, 138, 86, 92] }, // prettier-ignore
  'mussaf-schemini-azeret': { 'horn-suedost': [162, 165, 90, 92.5], 'horn-nordost': [162, 165, 60.5, 63], 'horn-nordwest': [133, 136, 60.5, 63], 'horn-suedwest': [133, 136, 90, 92.5], nordost: [165, 170, 55, 60], hafschata: [130, 145, 35, 50], schechita: [136, 166, 34, 41], rampe: [152, 157, 105, 110], feuer: [149, 155, 72, 84], emurim: [149, 155, 72, 84], mehl: [149, 155, 72, 84], wein: [133, 138, 86, 92] }, // prettier-ignore
  'nisuch-hamajim': { 'wasser-schoepfen': [170, 174, 1739, 1743], 'wasser-hinauf': [184, 194, 1600, 1712], 'wasser-fass': [112, 124, 126, 140], wassertor: [122, 134, 120, 138], 'wasser-giessen': [135, 137, 88, 90] }, // prettier-ignore
  'goldenes-fass': { 'fass-fuellen': [171, 175, 1739, 1742], 'fass-deckel': [171, 175, 1739, 1742], 'fass-hinauf': [184, 194, 1600, 1712], 'fass-kammer': [120, 124, 131, 135] }, // prettier-ignore
  arawa: { 'arawa-stellen': [140, 158, 56, 59], 'arawa-umgang': [140, 158, 56, 59], 'arawa-abschied': [140, 158, 56, 59] }, // prettier-ignore
  'beit-haschoewa': { hahnenruf: [184, 200, 60, 75], 'unteres-tor': [310, 335, 60, 75], augen: [310, 335, 60, 75], 'leuchter-oel': [253, 257, 48, 52], 'leuchter-schale': [252, 255, 47, 50], 'leuchter-licht': [252, 255, 47, 50] }, // prettier-ignore
  // auf dem Marmortisch westlich der Rampe, dann bei Ben Arza (Tamid 7:3); an den Festen an den Toren, zuletzt auf der Mauer
  chazozrot: { tore: [180, 188, 58, 77], 'tor-oben': [184, 200, 60, 75], 'tor-unten': [310, 335, 60, 75], 'zum-wasser': [122, 134, 120, 138], 'auf-dem-altar': [135, 142, 81, 85], 'mauer-arbeit': [-112, -95, 380, 396], 'mauer-lichter': [-112, -95, 380, 396], 'mauer-schabbat': [-112, -95, 380, 396],  marmortisch: [136, 141, 106, 112], perek: [168, 174, 66, 72], 'dritter-perek': [168, 174, 66, 72], 'mussaf-tisch': [136, 141, 106, 112], 'mussaf-perek': [168, 174, 66, 72] }, // prettier-ignore
  saenger: { ruf: [191, 199, 44, 50], schluss: [172, 176, 50, 85], psalm: [172, 176, 50, 85] },
  torhueter: { wort: [196, 199, 62, 68], oeffnen: [189, 195, 62, 68], wacht: [192, 196, 58, 64], schliessen: [189, 195, 62, 68] }, // prettier-ignore
  // Unten, auf dem Sowew oder oben am Feuer; die Ecken nach Sewachim 5:3–4 und 6:2–5
  altardienst: {
    ...{
      kabala: [138, 146, 30, 45],
      nordost: [165, 170, 55, 60],
      suedwest: [128, 133, 93, 97],
      rest: [131, 136, 93, 97],
    },
    ...{
      haktara: [149, 155, 76, 84],
      wein: [133, 138, 86, 92],
      tenufa: [165, 169, 84, 92],
      annehmen: [174, 177, 74, 82],
    },
    ...{
      'horn-suedost': [162, 165, 90, 92.5],
      'horn-nordost': [162, 165, 60.5, 63],
      'horn-nordwest': [133, 136, 60.5, 63],
    },
    ...{ 'horn-suedwest': [133, 136, 90, 92.5], 'chatat-rest': [131, 136, 93, 97], hagascha: [130, 133, 92.5, 96] },
    ...{ 'komez-feuer': [149, 155, 76, 84], melika: [129, 133, 92.5, 96], 'ola-melika': [162, 165, 86, 92.5] },
  },
  segen: { ruf: [165, 175, 120, 145], niederwerfen: [72, 90, 57, 78], stufen: [104, 122, 40, 95], segen: [104, 122, 40, 95] }, // prettier-ignore
  kohenwache: { nizoz: [111, 133, -14, 0], avtinas: [111, 133, 135, 149], kleider: [16, 58, -27, -2] },
};
/** Hier wartet die Uhr einen Augenblick, ehe er ankommt, oder er geht schon los: Es ist Teil des Handgriffs. */
const IM_GANG =
  /^(ruf|oeffnen|schliessen|lamm|holacha|rest|rampe|umfuellen|kaf|zug|auf-schulter|wasser-hinauf|fass-hinauf|leuchter-oel|arawa-umgang|an-der-stange|geleit|speise-wasser)$/;
const spielFuer = (d, iso, o = {}) =>
  erzeugeTamid({
    dienste: schedule(tagesplan(iso)),
    standVon: (wer, t) => standVon(wer, iso, t),
    schritte: d.schritteAm(iso),
    ...o,
  });
for (const iso of TAGE)
  for (const d of DIENSTE) {
    if (d.gesperrt(iso)) {
      const { fest } = tagesplan(iso);
      const { mussaf } = tagFuer(iso),
        grund = {
          altardienst: fest.shabbat || fest.yomTov,
          'ketoret-herstellen': fest.shabbat || fest.yomTov,
          'mussaf-schabbat': !mussaf?.includes('schabbat'),
          'mussaf-rosch-chodesch': !mussaf?.includes('rosch'),
          'lechem-hapanim': !fest.shabbat,
          'pessach-reihe': !['erevpesach', 'pesachsheni'].some((c) => fest.code.includes(c)),
          'pessach-jisrael': !['erevpesach', 'pesachsheni'].some((c) => fest.code.includes(c)),
          'mussaf-pessach': !mussaf?.includes('pessach'),
          'mussaf-schawuot': !mussaf?.includes('schawuot'),
          'brote-backen': !['2026-05-21', '2029-05-18'].includes(iso),
          'schte-halechem': !fest.code.includes('shavuot'),
          bikkurim: iso !== '2026-05-24',
          'omer-schnitt': addDays(iso, 1) !== '2026-04-03',
          'omer-darbringung': !fest.code.includes('omer'),
          'mussaf-rosch-haschana': !fest.code.includes('rh'),
          'schofar-rosch-haschana': !fest.code.includes('rh'),
          'helfer-jom-kippur': !fest.code.includes('yk'),
          'segan-jom-kippur': !fest.code.includes('yk'),
          'isch-iti': !fest.code.includes('yk'),
          'mussaf-sukkot': !fest.code.includes('sukkot'),
          'nisuch-hamajim': !fest.code.includes('sukkot'),
          'goldenes-fass': !(festInfo(addDays(iso, 1)).shabbat && festInfo(addDays(iso, 1)).code.includes('sukkot')),
          arawa: !fest.code.includes('sukkot') || (fest.shabbat && tagFuer(iso).festtag !== 7),
          'beit-haschoewa': !fest.code.includes('sukkot') || fest.shabbat || fest.yomTov,
          'mussaf-schemini-azeret': !fest.code.includes('sa'),
        }[d.id];
      pruefe(fest.code.includes('yk') || grund, `${iso} ${d.id}: gesperrt ohne Grund`);
      const tag = naechsterTag(d, iso);
      pruefe(tag > iso && !d.gesperrt(tag), `${iso} ${d.id}: kein nächster Tag`);
      continue;
    }
    const r = spielFuer(d, iso);
    let vor = -1;
    r.schritte.forEach((s, n) => {
      const z = r.zeit(n),
        wo = `${iso} ${d.id} ${s.id}`;
      pruefe(z, `${wo}: niemand gefunden`);
      if (!z) return;
      const p = standVon(s.wer, iso, z.halt + 0.05),
        o = ORT[d.id][s.id];
      pruefe(p, `${wo}: niemand steht da`);
      pruefe(z.start > vor, `${wo}: vor dem Schritt davor`);
      vor = z.start;
      if (p && o) pruefe(p.x >= o[0] && p.x <= o[1] && p.y >= o[2] && p.y <= o[3], `${wo}: steht bei ${p.x.toFixed(1)}, ${p.y.toFixed(1)}`); // prettier-ignore
      // Solange die Uhr wartet, steht er; nur wer eben losläuft oder am Flügel zieht, ist unterwegs.
      if (p && !IM_GANG.test(s.id)) pruefe(!p.geht, `${wo}: ist noch unterwegs`);
    });
  }

{
  const d = MITDIENEN.find((q) => q.id === 'altardienst');
  pruefe(/Temura 2:1/.test(d.gesperrt('2026-06-13')), 'Schabbat: keine Korbanot der Einzelnen');
  pruefe(/Beiza 2:4/.test(d.gesperrt('2026-04-02')), 'Jom Tow: nur Ola und Schelamim');
  pruefe(d.gesperrt('2026-09-28') === null, 'Chol HaMoed: offen');
}
// ---------- Die Flügel von Nikanor ----------
for (const iso of TAGE) {
  const { auf, zu } = nikanorHeute(iso),
    { hof, hofZu } = torzeiten(iso),
    s = 1 / 3600;
  if (auf !== null) {
    pruefe(nikanorOffen(iso, hof - s) === 0 && nikanorOffen(iso, hof + (FLUEGELZEIT + 1) * s) === 1, `${iso}: Öffnen`);
    // Der Torhüter hält die Kante des Flügels, aber steht nie in ihm.
    for (let t = 0; t <= FLUEGELZEIT; t += 0.5) {
      const p = standVon(3791, iso, hof * 3600 + t),
        w = (nikanorOffen(iso, hof + t * s) * Math.PI) / 2,
        angel = nikanorAngel(nikanorOffen(iso, hof + t * s), -1),
        [a, b] = [p.x - angel[0], p.y - angel[1]],
        laengs = a * Math.sin(w) + b * Math.cos(w),
        davor = a * Math.cos(w) - b * Math.sin(w);
      pruefe(davor > 0.7 || laengs > 5.3, `${iso}: nach ${t} s steht er im Flügel (${laengs.toFixed(2)}, ${davor.toFixed(2)})`); // prettier-ignore
      const g = nikanorGriff(nikanorOffen(iso, hof + t * s));
      pruefe(Math.hypot(p.x - g[0], p.y - g[1]) < 1.75, `${iso}: nach ${t} s reicht die Hand nicht an den Griff`);
    }
  } else pruefe(nikanorOffen(iso, 0.5) === 1, `${iso}: nachts offen`);
  pruefe(nikanorOffen(iso, 12) === 1, `${iso}: mittags offen`);
  pruefe(nikanorOffen(iso, 23.9) === (zu === null ? 1 : 0), `${iso}: spät am Abend`);
  if (zu !== null) {
    const kohen = standVon(3790, iso, hofZu * 3600 + FLUEGELZEIT + 1);
    pruefe(kohen && Math.hypot(kohen.x - 184.6, kohen.y - 67.5) < 1, `${iso}: innen steht niemand am Riegel`);
  }
  pruefe(tagFuer(iso).auf === (auf !== null), `${iso}: tagFuer`);
}

// ---------- Von vorn bis hinten ----------
for (const d of DIENSTE) {
  // ein Mittwoch, der Rosch Chodesch, ein Tag Pessach oder ein Schabbat: was es für diesen Dienst braucht
  const iso = { altardienst: '2026-06-10', 'mussaf-rosch-chodesch': '2026-06-16', 'pessach-reihe': '2026-04-01', 'pessach-jisrael': '2026-05-01', 'mussaf-pessach': '2026-04-04', 'omer-schnitt': '2026-04-02', 'omer-darbringung': '2026-04-03', 'mussaf-schawuot': '2026-05-22', 'brote-backen': '2026-05-21', 'schte-halechem': '2026-05-22', bikkurim: '2026-05-24', 'mussaf-rosch-haschana': '2028-09-21', 'schofar-rosch-haschana': '2028-09-21', 'helfer-jom-kippur': '2026-09-21', 'segan-jom-kippur': '2026-09-21', 'isch-iti': '2026-09-21', 'mussaf-sukkot': '2026-09-28', 'nisuch-hamajim': '2026-09-28', 'goldenes-fass': '2026-09-25', arawa: '2026-10-02', 'beit-haschoewa': '2026-09-28', 'mussaf-schemini-azeret': '2026-10-03', chazozrot: '2026-10-02' }[d.id] ?? '2026-06-13', // prettier-ignore
    r = spielFuer(d, iso),
    { z } = r;
  const fehlt = r.schritte.findIndex((_, i) => !r.zeit(i));
  pruefe(fehlt < 0, `${d.id} ${iso}: Schritt ${fehlt + 1} findet niemand`);
  if (fehlt >= 0) continue;
  let t = r.betrete(0),
    runden = 0;
  while (z.phase !== 'ende' && runden++ < 40000) {
    const soll = r.takt(t);
    if (z.phase === 'wartet') {
      const s = r.schritte[z.nr];
      t = r.zeit(z.nr).halt;
      if (s.frage) {
        r.tue('tat', 1 - s.frage.richtig, t);
        pruefe(z.falsch && z.phase === 'wartet', `${d.id} ${s.id}: falsche Antwort nicht erkannt`);
        r.tue('nochmal');
      }
      pruefe(r.tue('tat', s.frage?.richtig, t) && z.phase === 'tut', `${d.id} ${s.id}: der Knopf tut nichts`);
    } else if (z.phase === 'sprung') t = r.betrete(z.ziel);
    else r.takt((t = soll + 0.1));
  }
  pruefe(z.phase === 'ende' && Object.keys(z.getan).length === r.schritte.length, `${d.id}: Ende bei ${z.nr} ${z.phase}`); // prettier-ignore
}

if (maengel.length) {
  console.log(`Mitdienen: ${maengel.length} Mängel`);
  for (const m of maengel.slice(0, Number(process.env.ZEIGE) || 40)) console.log('  ' + m);
  process.exit(1);
}
console.log(`Mitdienen: alles in Ordnung (${gut} Prüfungen, ${TAGE.length} Tage)`);
