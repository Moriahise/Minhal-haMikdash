// Prüft die Prüfung: Gute Dienstblätter gehen durch, und zu jeder Regel gibt es ein absichtlich kaputtes, das mit
// verständlicher Meldung an der richtigen Stelle abgelehnt wird. Die Proben von Nachtwache, Ketoret und Jom Kippur stehen hier nur als
// Belastungsprobe des Formats; die echten Blätter liegen in src/dienste/.
// Aufruf: node tests/dienstblatt.mjs (ohne Browser)
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { zerlege } from '../src/daten/quellenangabe.js';
import { nenntGottesnamen, ORTE, pruefeBlatt, quellenFehler } from '../src/dienste/schema.js';
import wache, { POSTEN, SAETZE } from '../src/dienste/nachtwache.js';
import terumat from '../src/dienste/terumat-hadeschen.js';
import { ORT } from '../src/mikdash/orte.js';
import { rang } from '../src/mikdash/kedusha.js';
import { pruefeOrdner } from '../werkzeuge/dienstpruefung.mjs';

let fehler = 0,
  n = 0;
const pruefe = (ok, text, dazu = '') => {
  n++;
  if (ok) return;
  fehler++;
  console.log('FALSCH', text, dazu);
};
const zeige = (m) => '\n' + m.map((x) => `         ${x.wo}: ${x.fehler}`).join('\n');

// ---------- Gute Blätter ----------
const DAUER = 'Die Quellen nennen keine Dauer; angesetzt nur für diese Probe.';
/** Middot 1:1–2: 21 Posten der Levi’im, der Rundgang, wer nicht aufsteht, schläft */
const nachtwache = {
  id: 'nachtwache-probe',
  name: 'Nachtwache',
  he: 'שמירת המקדש',
  kurz: 'Levi’im stehen die Nacht über Wache; der Aufseher geht mit Fackeln von Posten zu Posten.',
  quelle: 'Middot 1:1–2; Rambam, Beit HaBechira 8:1–10',
  beginn: [{ um: 'nachtbeginn', quelle: 'Rambam, Beit HaBechira 8:2' }],
  dauerAnnahme: DAUER,
  rollen: {
    waechter: {
      name: 'Levi auf Wache',
      he: 'בן לוי',
      wer: 'levi',
      anzahl: 21,
      // prettier-ignore
      posten: [
        'chulda-west', 'chulda-ost', 'kiponos', 'tadi', 'schuschan',
        'berg-nordwest', 'berg-nordost', 'berg-suedwest', 'berg-suedost',
        'tor-delek', 'tor-bechorot', 'tor-majim', 'tor-korban', 'nikanor',
        'asara-nordwest', 'asara-nordost', 'asara-suedwest', 'asara-suedost',
        'kammer-korban', 'kammer-parochet', 'hinter-kapporet',
      ],
      zugang: { bis: 'nashim', quelle: 'Kelim 1:8; Rambam, Beit HaBechira 8:8' },
      quelle: 'Middot 1:1; Rambam, Beit HaBechira 8:8–9',
    },
    isch: {
      name: 'Isch Har HaBajit',
      he: 'איש הר הבית',
      wer: 'levi',
      anzahl: 1,
      zugang: { bis: 'nashim', quelle: 'Kelim 1:8' },
      quelle: 'Middot 1:2; Rambam, Beit HaBechira 8:10',
      annahme: 'Ob er Levi oder Kohen war, sagen Mischna und Rambam nicht.',
    },
  },
  geraete: {
    fackeln: { name: 'Fackeln', he: 'אבוקות', traegt: 'isch', quelle: 'Middot 1:2' },
    stab: { name: 'Stab', he: 'מקל', traegt: 'isch', quelle: 'Middot 1:2' },
  },
  ablauf: [
    {
      id: 'wachen',
      wer: 'waechter',
      tut: 'steht an seinem Posten und wacht',
      quelle: 'Middot 1:1',
      weiter: [
        { wenn: 'kommen', zu: 'aufstehen' },
        { wenn: 'morgengrauen', zu: 'ende' },
      ],
    },
    {
      id: 'aufstehen',
      wer: 'waechter',
      tut: 'steht vor ihm auf',
      nach: 'kommen',
      frist: 15,
      sonst: 'schlaeft',
      quelle: 'Middot 1:2',
      weiter: 'wachen',
    },
    {
      id: 'kommen',
      wer: 'isch',
      reihum: 'waechter',
      tut: 'tritt zum nächsten Posten, Fackeln brennen vor ihm',
      benutzt: 'fackeln',
      dauer: 5,
      quelle: 'Middot 1:2',
      weiter: [
        { wenn: 'aufstehen', zu: 'weitergehen' },
        { wenn: 'sonst', zu: 'gruessen' },
      ],
    },
    {
      id: 'gruessen',
      wer: 'isch',
      bei: 'waechter',
      tut: 'spricht den an, der nicht aufsteht',
      sagt: { he: 'שָׁלוֹם עָלֶיךָ', de: 'Friede sei mit dir!', an: 'waechter' },
      dauer: 10,
      quelle: 'Middot 1:2',
      weiter: [
        { wenn: 'aufstehen', zu: 'weitergehen' },
        { wenn: 'sonst', zu: 'wecken' },
      ],
    },
    {
      id: 'wecken',
      wer: 'isch',
      bei: 'waechter',
      tut: 'erkennt, dass er schläft, und schlägt ihn mit dem Stab',
      benutzt: 'stab',
      dauer: 4,
      quelle: 'Middot 1:2',
    },
    {
      id: 'weitergehen',
      wer: 'isch',
      bei: 'waechter',
      tut: 'geht weiter',
      quelle: 'Rambam, Beit HaBechira 8:10',
      weiter: [
        { wenn: 'morgengrauen', zu: 'ende' },
        { wenn: 'sonst', zu: 'kommen' },
      ],
    },
  ],
  folgen: {
    schlaeft: {
      name: 'Auf der Wache eingeschlafen',
      wann: 'Der Wächter steht nicht auf und antwortet nicht.',
      geschieht:
        'Ein Schlag mit dem Stab; der Aufseher durfte auch das Gewand verbrennen. Man fragt: Was ist der Lärm im Hof?',
      he: 'קול בן לוי לוקה ובגדיו נשרפין, שישן לו על משמרו',
      art: 'szene',
      danach: 'weiter',
      quelle: 'Middot 1:2',
    },
  },
};
const kohenRolle = (name, he, bis = 'heichal', anzahl = 1) => ({
  name,
  he,
  wer: 'kohen',
  anzahl,
  zugang: { bis, quelle: 'Kelim 1:9' },
  quelle: 'Tamid 6:1–3',
});
/** Tamid 6:1–3; Kelim 1:9: Übergabe von Hand zu Hand, alle weichen, einer bleibt allein */
const ketoret = {
  id: 'ketoret-probe',
  name: 'Ketoret',
  he: 'קטורת',
  kurz: 'Einer räuchert im Heichal; alle anderen verlassen das Haus und den Raum zwischen Ulam und Altar.',
  quelle: 'Tamid 6:1–3; Kelim 1:9; Rambam, Temidin 3:1–9',
  beginn: [{ um: 'sonnenaufgang', annahme: 'Die Quellen nennen die Reihenfolge, nicht die Uhrzeit.' }],
  dauerAnnahme: DAUER,
  rollen: {
    raeuchernder: kohenRolle('der Räuchernde', 'מי שזכה בקטרת'),
    freund: kohenRolle('sein Freund oder Verwandter', 'אוהבו או קרובו'),
    kohlentraeger: kohenRolle('der die Kohlen trägt', 'מי שזכה במחתה'),
    aufseher: kohenRolle('Aufseher', 'הממונה'),
    kohanim: kohenRolle('die übrigen Kohanim', 'העם', 'ulam-altar', {
      zahl: 20,
      annahme: 'Die Zahl ist nicht überliefert.',
    }),
  },
  geraete: {
    basach: { name: 'Schale mit Ketoret (Basach)', he: 'בזך', traegt: 'raeuchernder', quelle: 'Tamid 5:4; 6:3' },
    machta: { name: 'goldene Schaufel mit Kohlen', he: 'מחתה', traegt: 'kohlentraeger', quelle: 'Tamid 5:5; 6:2' },
  },
  ereignisse: {
    'tor-offen': { text: 'Das große Tor des Heichal steht offen', quelle: 'Tamid 3:7' },
  },
  ablauf: [
    { id: 'warten', wer: 'kohanim', ort: 'ulam-altar', tut: 'stehen zwischen Ulam und Altar', quelle: 'Tamid 6:1' },
    {
      id: 'hineingehen',
      wer: ['raeuchernder', 'freund', 'kohlentraeger'],
      ort: 'goldener-altar',
      nach: 'tor-offen',
      tut: 'steigen die Stufen des Ulam hinauf und gehen hinein',
      dauer: 5,
      quelle: 'Tamid 6:1',
    },
    {
      id: 'kohlen',
      wer: 'kohlentraeger',
      ort: 'goldener-altar',
      tut: 'häuft die Kohlen auf den Altar und breitet sie aus',
      benutzt: 'machta',
      dauer: 15,
      quelle: 'Tamid 6:2',
    },
    {
      id: 'kohlen-hinaus',
      wer: 'kohlentraeger',
      ort: 'hof-kohanim',
      tut: 'verneigt sich und geht hinaus',
      quelle: 'Tamid 6:2',
    },
    {
      id: 'reichen',
      wer: 'raeuchernder',
      ort: 'goldener-altar',
      nach: 'kohlen',
      tut: 'gibt dem Freund die Schale',
      gibt: { geraet: 'basach', an: 'freund' },
      dauer: 4,
      quelle: 'Tamid 6:3',
    },
    {
      id: 'schuetten',
      wer: 'freund',
      ort: 'goldener-altar',
      nach: 'reichen',
      tut: 'gibt ihm in die Hände, was verschüttet ist, und mahnt ihn',
      benutzt: 'basach',
      sagt: {
        he: 'הֱוֵי זָהִיר! שֶׁמָּא תַּתְחִיל לְפָנֶיךָ, שֶׁלֹּא תִּכָּוֶה',
        de: 'Gib acht: Beginne nicht vor dir, damit du dich nicht verbrennst!',
        an: 'raeuchernder',
      },
      dauer: 8,
      quelle: 'Tamid 6:3',
    },
    {
      id: 'freund-hinaus',
      wer: 'freund',
      ort: 'hof-kohanim',
      tut: 'verneigt sich und geht hinaus',
      quelle: 'Tamid 6:3',
    },
    {
      id: 'bereitstehen',
      wer: 'aufseher',
      ort: 'ulam',
      nach: 'freund-hinaus',
      tut: 'tritt vor',
      quelle: 'Tamid 6:3',
      weiter: [
        { wenn: 'jom-kippur', zu: 'ruf-gadol' },
        { wenn: 'sonst', zu: 'ruf' },
      ],
    },
    {
      id: 'ruf',
      wer: 'aufseher',
      ort: 'ulam',
      tut: 'gibt das Zeichen',
      sagt: { he: 'הַקְטֵר', de: 'Räuchere!', an: 'raeuchernder', laut: true },
      dauer: 3,
      quelle: 'Tamid 6:3',
      weiter: 'aufseher-hinaus',
    },
    {
      id: 'ruf-gadol',
      wer: 'aufseher',
      ort: 'ulam',
      tut: 'gibt dem Kohen Gadol das Zeichen',
      sagt: { he: 'אִישִׁי כֹּהֵן גָּדוֹל, הַקְטֵר', de: 'Mein Herr Kohen Gadol, räuchere!', an: 'raeuchernder', laut: true },
      dauer: 4,
      quelle: 'Tamid 6:3',
    },
    { id: 'aufseher-hinaus', wer: 'aufseher', ort: 'hof-kohanim', tut: 'geht hinaus', quelle: 'Tamid 6:3; Kelim 1:9' },
    {
      id: 'weichen',
      wer: 'kohanim',
      ort: 'hof-kohanim',
      mit: 'aufseher-hinaus',
      tut: 'verlassen den Raum zwischen Ulam und Altar',
      frist: 30,
      sonst: 'im-weg',
      quelle: 'Tamid 6:3; Kelim 1:9',
    },
    {
      id: 'raeuchern',
      wer: 'raeuchernder',
      ort: 'goldener-altar',
      nach: ['weichen', 'aufseher-hinaus', 'kohlen-hinaus'],
      tut: 'räuchert, allein im Haus',
      leer: ['heichal', 'ulam-altar'],
      dauer: 60,
      quelle: 'Tamid 6:3; Kelim 1:9; Rambam, Temidin 3:3',
    },
    {
      id: 'heraustreten',
      wer: 'raeuchernder',
      ort: 'ulam-stufen',
      tut: 'verneigt sich und geht hinaus',
      quelle: 'Tamid 6:3',
    },
    {
      id: 'zurueck',
      wer: 'kohanim',
      ort: 'ulam-stufen',
      nach: 'heraustreten',
      tut: 'kommen zum Segen',
      quelle: 'Tamid 7:2',
    },
  ],
  folgen: {
    'im-weg': {
      name: 'Noch zwischen Ulam und Altar',
      wann: 'Ein Kohen bleibt stehen, während geräuchert werden soll.',
      geschieht: 'Der Aufseher wartet und weist ihn hinaus.',
      art: 'angehalten',
      danach: 'noch-einmal',
      quelle: 'Kelim 1:9; Rambam, Temidin 3:3',
      annahme: 'Dass ihn der Aufseher hinausweist, ist angenommen.',
    },
  },
};
/** Kelim 1:9; Joma 5:1: der einzige, der einzige Tag */
const jomKippur = {
  id: 'jom-kippur-probe',
  name: 'Ketoret im Innersten',
  he: 'קטורת לפני ולפנים',
  kurz: 'Der Kohen Gadol geht an Jom Kippur ins Kodesch HaKodaschim.',
  quelle: 'Joma 5:1–2',
  tage: ['jom-kippur'],
  beginn: [{ um: 8.5, annahme: 'Die Stunde ist nur für diese Probe angesetzt.' }],
  rollen: {
    gadol: {
      name: 'Kohen Gadol',
      he: 'כהן גדול',
      wer: 'kohen-gadol',
      anzahl: 1,
      zugang: { bis: 'kodaschim', quelle: 'Kelim 1:9' },
      quelle: 'Joma 5:1',
    },
  },
  ablauf: [
    { id: 'hinein', wer: 'gadol', ort: 'kodaschim', tut: 'geht hinein', quelle: 'Joma 5:1' },
    {
      id: 'heraus',
      wer: 'gadol',
      ort: 'heichal',
      tut: 'geht rückwärts heraus',
      dauer: { sekunden: 9, quelle: 'Joma 5:1' },
      quelle: 'Joma 5:1',
    },
  ],
};
const GUT = { terumat, wache, nachtwache, ketoret, jomKippur };
for (const [name, b] of Object.entries(GUT)) {
  const vorher = JSON.stringify(b),
    m = pruefeBlatt(b);
  pruefe(m.length === 0, `gutes Blatt »${name}« wird abgelehnt`, zeige(m));
  pruefe(JSON.stringify(b) === vorher, `»${name}« wird beim Prüfen verändert`);
}
pruefe(nachtwache.rollen.waechter.posten.length + 3 === 24, '24 Wachen: 21 der Levi’im, 3 der Kohanim (Middot 1:1)');

// ---------- Kaputte Blätter: [Regel, Blatt, Eingriff, wo, Meldung] ----------
const s = (b, id) => b.ablauf.find((x) => x.id === id);
const HEILIG = String.fromCharCode(0x5d9, 0x5d4, 0x5d5, 0x5d4); // nie ausgeschrieben, auch hier nicht
const ANREDE = String.fromCharCode(0x5d0, 0x5d3, 0x5e0, 0x5d9);
const REDE = 'folgen.eingeschlafen.sagt[0]',
  rede = (b) => b.folgen.eingeschlafen.sagt[0];
const KAPUTT = [
  // Quelle oder Annahme
  ['Schritt ohne Quelle', terumat, (b) => delete s(b, 'rad').quelle, 'ablauf.rad', /ohne Quelle/],
  ['Rolle ohne Quelle', terumat, (b) => delete b.rollen.kohen.quelle, 'rollen.kohen', /ohne Quelle/],
  ['Folge ohne Quelle', terumat, (b) => delete b.folgen.ungeheiligt.quelle, 'folgen.ungeheiligt', /ohne Quelle/],
  ['Gerät ohne Quelle', terumat, (b) => delete b.geraete.schaufel.quelle, 'geraete.schaufel', /ohne Quelle/],
  [
    'Ereignis ohne Quelle',
    ketoret,
    (b) => delete b.ereignisse['tor-offen'].quelle,
    'ereignisse.tor-offen',
    /ohne Quelle/,
  ],
  ['Beginn ohne Quelle', terumat, (b) => delete b.beginn[2].quelle, 'beginn[2]', /ohne Quelle/],
  ['Blatt ohne Quelle', terumat, (b) => delete b.quelle, 'quelle', /Quelle fehlt/],
  [
    'Zugang ohne Quelle',
    terumat,
    (b) => delete b.rollen.kohen.zugang.quelle,
    'rollen.kohen.zugang.quelle',
    /Quelle fehlt/,
  ],
  [
    'Voraussetzung ohne Quelle',
    terumat,
    (b) => delete b.rollen.ostgruppe.voraussetzungen[0].quelle,
    'rollen.ostgruppe.voraussetzungen[0]',
    /ohne Quelle/,
  ],
  ['Annahme ohne Begründung', terumat, (b) => (s(b, 'rad').annahme = true), 'ablauf.rad.annahme', /Begründung/],
  ['Annahme mit einem Wort', terumat, (b) => (s(b, 'rad').annahme = 'vermutet'), 'ablauf.rad.annahme', /Begründung/],
  ['unbekanntes Buch', terumat, (b) => (s(b, 'rad').quelle = 'Tamidus 1:4'), 'ablauf.rad.quelle', /Buch nicht bekannt/],
  ['nur das Buch', terumat, (b) => (s(b, 'rad').quelle = 'Tamid'), 'ablauf.rad.quelle', /zu ungenau/],
  ['nur das Kapitel', terumat, (b) => (s(b, 'rad').quelle = 'Tamid 1'), 'ablauf.rad.quelle', /zu ungenau/],
  [
    'zweite Stelle unlesbar',
    terumat,
    (b) => (s(b, 'rad').quelle = 'Tamid 1:4; irgendwo'),
    'ablauf.rad.quelle',
    /irgendwo/,
  ],
  [
    'Internetadresse statt Stelle',
    terumat,
    (b) => (s(b, 'rad').quelle = 'https://example.org/x'),
    'ablauf.rad.quelle',
    /Internetadresse/,
  ],
  ['Kapitel null', terumat, (b) => (s(b, 'rad').quelle = 'Tamid 0:4'), 'ablauf.rad.quelle', /gibt es nicht/],
  // Dauer, Zahl, Zeit
  ['Dauer ohne Annahme', terumat, (b) => delete b.dauerAnnahme, 'ablauf.rad.dauer', /Dauer ohne Quelle/],
  ['eigene Dauer ohne Beleg', terumat, (b) => (s(b, 'rad').dauer = { sekunden: 9 }), 'ablauf.rad.dauer', /ohne Quelle/],
  ['Dauer null', terumat, (b) => (s(b, 'rad').dauer = 0), 'ablauf.rad.dauer', /Zahl größer als null/],
  [
    'Anzahl ohne Beleg',
    terumat,
    (b) => (b.rollen.ostgruppe.anzahl = { zahl: 11 }),
    'rollen.ostgruppe.anzahl',
    /ohne Quelle/,
  ],
  ['halber Mensch', terumat, (b) => (b.rollen.aufseher.anzahl = 1.5), 'rollen.aufseher.anzahl', /halbe Menschen/],
  ['unbekannte Zeit', terumat, (b) => (b.beginn[0].um = 'frueh'), 'beginn[0].um', /ist keine Zeit/],
  ['Tagesstunde 13', jomKippur, (b) => (b.beginn[0].um = 13), 'beginn[0].um', /ist keine Zeit/],
  ['zwei Zeiten für einen Tag', terumat, (b) => (b.beginn[2].an = 'wallfahrtsfest'), 'beginn[2]', /zweite Zeit/],
  ['unbekannter Tag', jomKippur, (b) => (b.tage = ['purim']), 'tage', /Den Tag »purim«/],
  // Orte, Rollen, Verweise
  ['unbekannter Ort', terumat, (b) => (s(b, 'rad').ort = 'kiyor'), 'ablauf.rad.ort', /Den Ort »kiyor«/],
  ['Ort fehlt', terumat, (b) => delete s(b, 'rad').ort, 'ablauf.rad.ort', /keinen festen Posten/],
  ['Rolle gibt es nicht', terumat, (b) => (s(b, 'rad').wer = 'kohn'), 'ablauf.rad.wer', /Die Rolle »kohn«/],
  [
    'Rolle ohne Schritt',
    terumat,
    (b) => (b.rollen.zweiter = { ...b.rollen.aufseher }),
    'rollen.zweiter',
    /keinen einzigen Schritt/,
  ],
  [
    'Posten und Anzahl',
    nachtwache,
    (b) => b.rollen.waechter.posten.pop(),
    'rollen.waechter.posten',
    /20 Posten für 21/,
  ],
  [
    'bei jemandem ohne Posten',
    nachtwache,
    (b) => (s(b, 'gruessen').bei = 'isch'),
    'ablauf.gruessen.bei',
    /keine festen Posten/,
  ],
  [
    'ort und bei zugleich',
    nachtwache,
    (b) => (s(b, 'gruessen').ort = 'moked'),
    'ablauf.gruessen',
    /schließen einander aus/,
  ],
  ['doppelter Schritt', terumat, (b) => (s(b, 'rad').id = 'heiligen'), 'ablauf.heiligen.id', /kommt zweimal vor/],
  [
    'Schritt heißt wie eine Zeit',
    terumat,
    (b) => (s(b, 'rad').id = 'mitternacht'),
    'ablauf.mitternacht.id',
    /schon ein Tag, eine Zeit/,
  ],
  [
    'Sprung ins Leere',
    nachtwache,
    (b) => (s(b, 'aufstehen').weiter = 'nirgends'),
    'ablauf.aufstehen.weiter',
    /»nirgends«, diesen Schritt gibt es nicht/,
  ],
  [
    'Sprung zu fremdem Schritt',
    nachtwache,
    (b) => (s(b, 'aufstehen').weiter = 'kommen'),
    'ablauf.aufstehen.weiter',
    /kein Schritt von »waechter«/,
  ],
  [
    'Warten auf nichts',
    terumat,
    (b) => (s(b, 'oeffnen').nach = 'klopfen'),
    'ablauf.oeffnen.nach',
    /»klopfen« gibt es nicht/,
  ],
  [
    'unbekannter Fall',
    nachtwache,
    (b) => (s(b, 'gruessen').weiter[0].wenn = 'antwort'),
    'ablauf.gruessen.weiter[0].wenn',
    /weder Schritt noch Ereignis/,
  ],
  [
    'sonst nicht zuletzt',
    nachtwache,
    (b) => s(b, 'gruessen').weiter.reverse(),
    'ablauf.gruessen.weiter[0]',
    /steht als Letztes/,
  ],
  [
    'sonst ohne Wartezeit',
    nachtwache,
    (b) => delete s(b, 'gruessen').dauer,
    'ablauf.gruessen.dauer',
    /Wie lange wartet er/,
  ],
  [
    'Folge gibt es nicht',
    terumat,
    (b) => (s(b, 'schaufel-nehmen').sonst = 'pech'),
    'ablauf.schaufel-nehmen.sonst',
    /Die Folge »pech«/,
  ],
  [
    'braucht ohne Folge',
    terumat,
    (b) => delete s(b, 'schaufel-nehmen').sonst,
    'ablauf.schaufel-nehmen.sonst',
    /Welche Folge/,
  ],
  [
    'Folge ohne Anlass',
    terumat,
    (b) => delete s(b, 'schaufel-nehmen').braucht,
    'ablauf.schaufel-nehmen.sonst',
    /Es fehlt »braucht« oder »frist«/,
  ],
  ['Los nach dem Dienst', terumat, (b) => delete s(b, 'gewand').nach, 'ablauf.gewand.nach', /beginnt vor der Wahl/],
  [
    'Feld verschrieben',
    terumat,
    (b) => (s(b, 'rad').quele = 'Tamid 1:4'),
    'ablauf.rad.quele',
    /dieses Feld gibt es nicht/,
  ],
  [
    'Ereignis ungenutzt',
    ketoret,
    (b) => (s(b, 'hineingehen').nach = 'warten'),
    'ereignisse.tor-offen',
    /kein Schritt wartet/,
  ],
  ['Gerät ungenutzt', nachtwache, (b) => delete s(b, 'wecken').benutzt, 'geraete.stab', /kein Schritt gebraucht/],
  // Ablauf im Ganzen
  [
    'unerreichbarer Schritt',
    nachtwache,
    (b) => (s(b, 'gruessen').weiter[1].zu = 'weitergehen'),
    'ablauf.wecken',
    /kommt nie zu diesem Schritt/,
  ],
  ['kein Ende', nachtwache, (b) => (s(b, 'weitergehen').weiter = 'kommen'), 'ablauf.weitergehen', /endlos im Kreis/],
  [
    'Schleife ohne Warten',
    nachtwache,
    (b) => {
      s(b, 'weitergehen').weiter[1].zu = 'pause';
      b.ablauf.push({
        id: 'pause',
        wer: 'isch',
        bei: 'waechter',
        tut: 'zögert',
        quelle: 'Middot 1:2',
        weiter: [
          { wenn: 'schabbat', zu: 'kommen' },
          { wenn: 'sonst', zu: 'weitergehen' },
        ],
      });
    },
    'ablauf.pause',
    /im Kreis, ohne dass Zeit vergeht/,
  ],
  [
    'Warten im Kreis',
    terumat,
    (b) => (s(b, 'anklopfen').nach = 'aufruf'),
    'ablauf.anklopfen',
    /warten im Kreis aufeinander/,
  ],
  [
    'zwei warten aufeinander',
    ketoret,
    (b) => (s(b, 'kohlen').nach = 'reichen'),
    'ablauf.kohlen',
    /warten im Kreis aufeinander/,
  ],
  [
    'Warten auf Ungewisses',
    nachtwache,
    (b) => (s(b, 'weitergehen').nach = 'aufstehen'),
    'ablauf.weitergehen.nach',
    /»aufstehen« kann ausbleiben/,
  ],
  [
    'kein Fall tritt ein',
    nachtwache,
    (b) =>
      s(b, 'gruessen').weiter.pop() && (b.ablauf = b.ablauf.filter((x) => x.id !== 'wecken')) && delete b.geraete.stab,
    'ablauf.gruessen.weiter',
    /es fehlt »sonst«/,
  ],
  [
    'braucht kommt erst später',
    terumat,
    (b) => (s(b, 'schaufel-nehmen').braucht = 'ablegen'),
    'ablauf.schaufel-nehmen.braucht',
    /nicht sicher vorher/,
  ],
  [
    'einer bleibt im Raum',
    ketoret,
    (b) => (s(b, 'raeuchern').nach = ['aufseher-hinaus', 'kohlen-hinaus']),
    'ablauf.raeuchern.leer',
    /»kohanim« kann noch dort sein/,
  ],
  [
    'einer weicht nicht weit genug',
    ketoret,
    (b) => (s(b, 'weichen').ort = 'ulam-altar'),
    'ablauf.raeuchern.leer',
    /»kohanim« kann noch dort sein/,
  ],
  ['einer kommt zu früh zurück', ketoret, (b) => delete s(b, 'zurueck').nach, 'ablauf.raeuchern.leer', /»zurueck«/],
  // Geräte
  [
    'benutzt ohne zu nehmen',
    terumat,
    (b) => delete s(b, 'schaufel-nehmen').nimmt,
    'ablauf.raeumen.benutzt',
    /nicht sicher in der Hand/,
  ],
  [
    'legt ab, was er nicht hat',
    terumat,
    (b) => (s(b, 'heiligen').legt = 'schaufel'),
    'ablauf.heiligen.legt',
    /nicht sicher in der Hand/,
  ],
  [
    'benutzt nach dem Ablegen',
    nachtwache,
    (b) => (s(b, 'wecken').legt = 'stab'),
    'ablauf.wecken.benutzt',
    /nicht sicher in der Hand/,
  ],
  [
    'nimmt am falschen Ort',
    terumat,
    (b) => (b.geraete.schaufel.liegt = 'kijor'),
    'ablauf.schaufel-nehmen.nimmt',
    /liegt nicht hier, sondern: kijor/,
  ],
  ['nimmt zweimal', terumat, (b) => (s(b, 'raeumen').nimmt = 'schaufel'), 'ablauf.raeumen.nimmt', /schon in der Hand/],
  [
    'benutzt vor der Übergabe',
    ketoret,
    (b) => ((s(b, 'schuetten').nach = 'kohlen'), (s(b, 'freund-hinaus').nach = 'reichen')),
    'ablauf.schuetten.benutzt',
    /nicht sicher in der Hand/,
  ],
  [
    'Übergabe ohne Empfänger',
    ketoret,
    (b) => (s(b, 'schuetten').nach = 'kohlen'),
    'ablauf.reichen.gibt',
    /wartet in keinem Schritt/,
  ],
  [
    'unbekanntes Gerät',
    terumat,
    (b) => (s(b, 'raeumen').benutzt = 'besen'),
    'ablauf.raeumen.benutzt',
    /Das Gerät »besen«/,
  ],
  ['Gerät ohne Platz', terumat, (b) => delete b.geraete.schaufel.liegt, 'geraete.schaufel', /Wo ist es zu Beginn/],
  // Zugang nach den Stufen der Heiligkeit
  [
    'Ort über dem Zugang',
    terumat,
    (b) => (b.rollen.kohen.zugang.bis = 'kohanim'),
    'ablauf.rad.ort',
    /nur bis »kohanim«/,
  ],
  [
    'Levi im Heichal ohne Anlass',
    nachtwache,
    (b) => (b.rollen.isch.zugang.bis = 'heichal'),
    'rollen.isch.zugang.anlass',
    /fehlt der Anlass/,
  ],
  [
    'Levi steht im Heichal',
    nachtwache,
    (b) => (b.rollen.waechter.posten[0] = 'heichal'),
    'ablauf.wachen.ort',
    /Stufe »heichal«/,
  ],
  ['Zugang fehlt', terumat, (b) => delete b.rollen.kohen.zugang, 'rollen.kohen.zugang', /wie weit darf er hinein/],
  [
    'unbekannte Stufe',
    terumat,
    (b) => (b.rollen.kohen.zugang.bis = 'innen'),
    'rollen.kohen.zugang.bis',
    /ist keine Stufe/,
  ],
  ['unbekannter Stand', terumat, (b) => (b.rollen.kohen.wer = 'priester'), 'rollen.kohen.wer', /Den Stand »priester«/],
  ['Kodaschim an einem anderen Tag', jomKippur, (b) => delete b.tage, 'ablauf.hinein.ort', /nur an Jom Kippur/],
  [
    'Kodaschim auch am Schabbat',
    jomKippur,
    (b) => b.tage.push('schabbat'),
    'rollen.gadol.zugang.bis',
    /nur an Jom Kippur/,
  ],
  [
    'einfacher Kohen im Kodaschim',
    jomKippur,
    (b) => (b.rollen.gadol.wer = 'kohen'),
    'ablauf.hinein.ort',
    /nur der Kohen Gadol/,
  ],
  [
    'Kohen geht zum Kodaschim, Zugang bleibt',
    ketoret,
    (b) => (s(b, 'kohlen').ort = 'kodaschim'),
    'ablauf.kohlen.ort',
    /nur der Kohen Gadol/,
  ],
  // Folgen, die nur Text sein dürfen
  [
    'Tod durch den Himmel als Szene',
    terumat,
    (b) => (b.folgen.ungeheiligt.art = 'szene'),
    'folgen.ungeheiligt.art',
    /wird nie gezeigt/,
  ],
  [
    'dasselbe ohne Feld strafe',
    terumat,
    (b) => ((b.folgen.ungeheiligt.art = 'szene'), delete b.folgen.ungeheiligt.strafe),
    'folgen.ungeheiligt.art',
    /wird nie gezeigt/,
  ],
  [
    'Karet angehalten',
    nachtwache,
    (b) => ((b.folgen.schlaeft.art = 'angehalten'), (b.folgen.schlaeft.geschieht = 'Darauf steht Karet.')),
    'folgen.schlaeft.art',
    /wird nie gezeigt/,
  ],
  [
    'Karet auf Hebräisch',
    nachtwache,
    (b) => (b.folgen.schlaeft.he = 'חַיָּב כָּרֵת'),
    'folgen.schlaeft.art',
    /wird nie gezeigt/,
  ],
  [
    'Schläge des Gerichts als Szene',
    nachtwache,
    (b) => (b.folgen.schlaeft.strafe = 'malkot'),
    'folgen.schlaeft.art',
    /Schläge des Gerichts wird nie/,
  ],
  [
    'Strafe als Schritt',
    nachtwache,
    (b) => (s(b, 'wecken').tut = 'vollstreckt die Schläge des Gerichts'),
    'ablauf.wecken.tut',
    /nie gezeigt/,
  ],
  [
    'unbekannte Strafe',
    terumat,
    (b) => (b.folgen.ungeheiligt.strafe = 'busse'),
    'folgen.ungeheiligt.strafe',
    /Die Strafe »busse«/,
  ],
  ['Rede der Folge: Rolle', wache, (b) => (rede(b).wer = 'volk'), REDE + '.wer', /Die Rolle »volk«/],
  ['Rede der Folge: Hebräisch', wache, (b) => delete rede(b).he, REDE + '.he', /hebräischer Text fehlt/],
  ['Rede der Folge: Deutsch', wache, (b) => delete rede(b).de, REDE + '.de', /Text fehlt/],
  ['Rede der Folge: Name', wache, (b) => (rede(b).he = ANREDE), REDE + '.he', /Gottesname/],
  [
    'Rede der Folge ohne Liste',
    wache,
    (b) => (b.folgen.eingeschlafen.sagt = 'wer?'),
    'folgen.eingeschlafen.sagt',
    /Liste gesprochener Sätze/,
  ],
  ['unbekannte Art', nachtwache, (b) => (b.folgen.schlaeft.art = 'film'), 'folgen.schlaeft.art', /möglich sind/],
  [
    'Szene ohne Weg dorthin',
    nachtwache,
    (b) => (delete s(b, 'aufstehen').sonst, delete s(b, 'aufstehen').frist),
    'folgen.schlaeft',
    /kein Schritt führt/,
  ],
  // Hebräisch und der Gottesname
  [
    'Hebräisch in Umschrift',
    nachtwache,
    (b) => (s(b, 'gruessen').sagt.he = 'Schalom alecha'),
    'ablauf.gruessen.sagt.he',
    /keine hebräischen Buchstaben/,
  ],
  [
    'Hebräisch mit Lateinischem',
    nachtwache,
    (b) => (s(b, 'gruessen').sagt.he = 'שלום alecha'),
    'ablauf.gruessen.sagt.he',
    /lateinische Buchstaben/,
  ],
  [
    'Ruf ohne Hebräisch',
    nachtwache,
    (b) => delete s(b, 'gruessen').sagt.he,
    'ablauf.gruessen.sagt.he',
    /hebräischer Text fehlt/,
  ],
  ['Ruf ohne Deutsch', nachtwache, (b) => delete s(b, 'gruessen').sagt.de, 'ablauf.gruessen.sagt.de', /Text fehlt/],
  ['Name im Wortlaut', terumat, (b) => (s(b, 'rad').he = 'לפני ' + HEILIG), 'ablauf.rad.he', /Gottesname/],
  [
    'Name mit Punkten',
    terumat,
    (b) => (s(b, 'rad').he = 'לַ' + [...HEILIG].join('\u05b0')),
    'ablauf.rad.he',
    /Gottesname/,
  ],
  ['Name in Umschrift', terumat, (b) => (s(b, 'rad').tut = 'ruft J' + 'HWH an'), 'ablauf.rad.tut', /Gottesname/],
  [
    'Name als Sprechtext',
    nachtwache,
    (b) => (s(b, 'gruessen').sagt.he = 'ברוך ' + ANREDE),
    'ablauf.gruessen.sagt.he',
    /Gottesname/,
  ],
  [
    'Anrede auf Deutsch gesprochen',
    nachtwache,
    (b) => (s(b, 'gruessen').sagt.de = 'Gelobt sei Ado' + 'nai!'),
    'ablauf.gruessen.sagt.de',
    /Gottesname/,
  ],
  // Meinungen und reine Daten
  ['eine Meinung allein', terumat, (b) => b.meinungen.pop(), 'meinungen', /mindestens zwei Meinungen/],
  ['Meinung ohne Quelle', terumat, (b) => delete b.meinungen[0].quelle, 'meinungen[0].quelle', /Quelle fehlt/],
  ['keine ist gezeigt', terumat, (b) => delete b.meinungen[1].gezeigt, 'meinungen', /genau eine Meinung/],
  ['Programm im Blatt', terumat, (b) => (s(b, 'rad').tut = () => 'dreht'), 'ablauf.rad.tut', /nur Daten/],
  // Form
  ['Schritt ist nur Text', terumat, (b) => (b.ablauf[0] = 'klopft an'), 'ablauf[0]', /ein Schritt in/],
  [
    'Voraussetzung ist nur Text',
    terumat,
    (b) => (b.rollen.ostgruppe.voraussetzungen = ['getaucht']),
    'rollen.ostgruppe.voraussetzungen[0]',
    /Eintrag mit Feldern/,
  ],
  ['Voraussetzungen ohne Liste', terumat, (b) => (b.voraussetzungen = 'getaucht'), 'voraussetzungen', /Liste in \[ \]/],
  [
    'Posten ohne Liste',
    nachtwache,
    (b) => (b.rollen.waechter.posten = 'tadi'),
    'rollen.waechter.posten',
    /Liste von Orten/,
  ],
  ['Rollen als Liste', terumat, (b) => (b.rollen = []), 'rollen', /fehlt/],
  ['Geräte als Liste', terumat, (b) => (b.geraete = []), 'geraete', /kennung/],
  ['Tage ohne Liste', jomKippur, (b) => (b.tage = 'jom-kippur'), 'tage', /Liste in/],
  ['kein Beginn', terumat, (b) => delete b.beginn, 'beginn', /wann beginnt/],
  ['Kennung mit Umlaut', terumat, (b) => (b.id = 'schürze'), 'id', /ohne Umlaute/],
  ['Kennung einer Rolle', nachtwache, (b) => (b.geraete['Stab 2'] = b.geraete.stab), 'geraete.Stab 2', /ohne Umlaute/],
  ['Blatt ohne Kennung', terumat, (b) => delete b.id, 'id', /Kennung fehlt/],
  ['Schritt ohne Kennung', terumat, (b) => delete s(b, 'rad').id, 'ablauf[19].id', /Kennung fehlt/],
  ['Schritt ohne Rolle', terumat, (b) => delete s(b, 'rad').wer, 'ablauf.rad.wer', /Welche Rolle handelt/],
  ['Dauer für alle ohne Begründung', terumat, (b) => (b.dauerAnnahme = 'geschätzt'), 'dauerAnnahme', /Begründung/],
  [
    'eigene Dauer ohne Zahl',
    jomKippur,
    (b) => (s(b, 'heraus').dauer.sekunden = 'kurz'),
    'ablauf.heraus.dauer.sekunden',
    /Zahl größer als null/,
  ],
  [
    'Wahl aus nichts',
    terumat,
    (b) => delete b.rollen.kohen.gewaehlt.aus,
    'rollen.kohen.gewaehlt.aus',
    /Aus welcher Rolle/,
  ],
  [
    'Wahl durch nichts',
    terumat,
    (b) => (b.rollen.kohen.gewaehlt.durch = 'wahl'),
    'rollen.kohen.gewaehlt.durch',
    /»wahl« gibt es nicht/,
  ],
  ['wartet auf sich selbst', terumat, (b) => (s(b, 'rad').nach = 'rad'), 'ablauf.rad.nach', /auf sich selbst/],
  [
    'leere Verzweigung',
    nachtwache,
    (b) => (s(b, 'aufstehen').weiter = []),
    'ablauf.aufstehen.weiter',
    /Liste der Fälle ist leer/,
  ],
  [
    'räumen, aber was?',
    ketoret,
    (b) => (s(b, 'raeuchern').leer = ['haus']),
    'ablauf.raeuchern.leer',
    /keine Stufe der Heiligkeit/,
  ],
  ['Folge: danach', nachtwache, (b) => (b.folgen.schlaeft.danach = 'zurück'), 'folgen.schlaeft.danach', /möglich sind/],
  [
    'enthält sich selbst',
    nachtwache,
    (b) => (b.rollen.isch.meinungen = [b.rollen]),
    'rollen.isch.meinungen[0]',
    /enthält sich selbst/,
  ],
  ['keine Schritte', terumat, (b) => (b.ablauf = []), 'ablauf', /braucht Schritte/],
];
for (const [regel, blatt, eingriff, wo, meldung] of KAPUTT) {
  const b = structuredClone(blatt);
  eingriff(b);
  const m = pruefeBlatt(b);
  pruefe(
    m.some((x) => x.wo === wo && meldung.test(x.fehler)),
    `»${regel}« wird nicht wie erwartet gemeldet (${wo}, ${meldung})`,
    m.length ? zeige(m) : '– Blatt gilt als gut',
  );
}

// ---------- Jeder einzelne Beleg zählt, und nichts bringt die Prüfung zum Absturz ----------
const wege = (x, w = []) =>
  x && typeof x === 'object' ? Object.entries(x).flatMap(([k, v]) => [[...w, k], ...wege(v, [...w, k])]) : [];
let belegt = 0,
  gestoert = 0;
for (const [name, blatt] of Object.entries(GUT))
  for (const w of wege(blatt)) {
    const holen = (b) => w.slice(0, -1).reduce((o, k) => o[k], b),
      k = w.at(-1);
    if (k === 'quelle' || k === 'annahme') {
      const b = structuredClone(blatt);
      delete holen(b).quelle;
      delete holen(b).annahme;
      belegt++;
      pruefe(pruefeBlatt(b).length > 0, `${name}: ohne Beleg angenommen bei ${w.join('.')}`);
    }
    for (const wert of [undefined, null, 5, 'xy', [], {}, [null], { a: 1 }, NaN]) {
      const b = structuredClone(blatt);
      holen(b)[k] = wert;
      gestoert++;
      try {
        if (!Array.isArray(pruefeBlatt(b))) throw Error('keine Liste');
      } catch (f) {
        pruefe(false, `${name}: Absturz bei ${w.join('.')} = ${JSON.stringify(wert)}`, f.message);
      }
    }
  }
for (const x of [null, undefined, 5, 'x', [], {}, () => 1])
  pruefe(pruefeBlatt(x).length > 0, 'kein Blatt gilt als gut', String(x));
const selbst = structuredClone(nachtwache);
selbst.rollen.isch.zugang.anlass = selbst;
pruefe(pruefeBlatt(selbst).length > 0, 'ein Blatt, das sich selbst enthält, gilt als gut');

// ---------- Nachtwache: Posten und Sätze (Middot 1:1–2) ----------
{
  const gleich = (ist, soll, was) => pruefe(JSON.stringify(ist) === JSON.stringify(soll), was, JSON.stringify(ist)),
    orte = (wer) => POSTEN.filter((p) => p.wer === wer).map((p) => p.ort);
  gleich([POSTEN.length, orte('levi').length, orte('kohen').length], [24, 21, 3], '24 Posten: 21 Levi’im, 3 Kohanim');
  // »fünf an den fünf Toren des Tempelbergs, vier an seinen vier Ecken innen, fünf an fünf Toren der Asara, vier an ihren
  // vier Ecken außen, einer bei der Kammer des Korban, einer bei der Kammer der Parochet, einer hinter dem Haus des Kapporet«
  const ecken = (wo) => ['nordwest', 'nordost', 'suedwest', 'suedost'].map((e) => `${wo}-${e}`),
    tore = ['chulda-west', 'chulda-ost', 'kiponos', 'tadi', 'schuschan'],
    hoftore = ['tor-delek', 'tor-bechorot', 'tor-majim', 'tor-korban', 'nikanor'],
    einzeln = ['kammer-korban', 'kammer-parochet', 'hinter-kapporet'];
  gleich(
    orte('levi').sort(),
    [...tore, ...ecken('berg'), ...hoftore, ...ecken('asara'), ...einzeln].sort(),
    'Levi’im: fünf, vier, fünf, vier, eins, eins, eins',
  );
  gleich(orte('kohen').sort(), ['awtinas', 'moked', 'nizoz'], 'Kohanim: Awtinas, Nizoz, Moked');
  for (const k of ['id', 'ort'])
    pruefe(new Set(POSTEN.map((p) => p[k])).size === 24, `jeder Posten hat ein eigenes »${k}«`);
  for (const p of POSTEN) {
    const o = ORTE[p.ort];
    pruefe(!!o && !!p.name && Number.isFinite(p.d), `Posten ${p.id}: Ort, Name, Blick`);
    pruefe(quellenFehler(p.quelle) === null, `Posten ${p.id}: Quelle`, quellenFehler(p.quelle));
    pruefe((p.wer === 'kohen') === (p.innen === true), `Posten ${p.id}: Kohanim innen, Levi’im außen`);
    if (!o) continue;
    // In der Asara darf man nicht sitzen (Tamid 27a): Kein Posten liegt darin
    pruefe(rang(o.stufe) < rang('jisrael'), `Posten ${p.id} liegt nicht in der Asara`, o.stufe);
    const amBerg = [...tore, ...ecken('berg')].includes(p.ort);
    if (amBerg) pruefe(o.stufe === 'berg', `Posten ${p.id} liegt innerhalb der Mauer des Tempelbergs`, o.stufe);
  }
  gleich(wache.rollen.levi.posten, orte('levi'), 'das Blatt benutzt dieselben Posten: Levi’im');
  gleich(wache.rollen.kohanim.posten, orte('kohen'), 'das Blatt benutzt dieselben Posten: Kohanim');
  const teile = (o) => [o.he, o.de],
    folge = wache.folgen.eingeschlafen;
  for (const [k, x] of Object.entries(SAETZE))
    pruefe(/[א-ת]/.test(x.he) && !!x.de && quellenFehler(x.quelle) === null, `Satz »${k}« ist belegt`);
  gleich(teile(s(wache, 'gruessen').sagt), teile(SAETZE.gruss), 'der Gruß im Blatt');
  gleich(s(wache, 'gruessen').wer, 'levi', 'der Wächter grüßt');
  gleich(folge.sagt.map(teile), [SAETZE.frage, SAETZE.auskunft].map(teile), 'Frage und Auskunft im Blatt');
  gleich(
    s(wache, 'aufstehen').frist,
    s(wache, 'warten').dauer + s(wache, 'pruefen').dauer,
    'die Frist endet, wenn der Aufseher lange genug gewartet und hingesehen hat',
  );
}

// ---------- Quellen, Gottesname, Orte ----------
for (const q of [
  'Tamid 1:4',
  'Middot 1:1–2',
  'Joma 22b–23a',
  'Rambam, Biat HaMikdasch 9:8',
  'Wajikra 6:3–4; Joma 24a',
  'Berachot 9:5',
  'Bartenura zu Middot 1:9; Rosch zu Tamid 26b',
  'Har HaMorija zu Rambam, Beit HaBechira 8:10',
])
  pruefe(quellenFehler(q) === null, `»${q}« ist lesbar`, quellenFehler(q));
for (const [q, soll] of [
  ['Bartenura zu Middot 1:9', 'Bartenura_on_Mishnah_Middot.1.9'],
  ['Rosch zu Tamid 26b', 'Commentary_of_the_Rosh_on_Tamid.26b'],
  ['Har HaMorija zu Rambam, Beit HaBechira 8:10', 'Har_HaMoriyah_on_Mishneh_Torah,_The_Chosen_Temple.8.10'],
])
  pruefe(
    zerlege(q)[0].adresse === 'https://www.sefaria.org/' + soll,
    `»${q}« führt zum Kommentar`,
    zerlege(q)[0].adresse,
  );
pruefe(quellenFehler('Unbekannt zu Middot 1:9') !== null, 'ein unbekannter Kommentar gilt als lesbar');
for (const t of ['הר הבית', 'ה׳', 'בני יהודה', 'Jehoschua', 'Adonija', 'אדני הכסף', 'HaSchem'])
  pruefe(!nenntGottesnamen(t), `»${t}« ist erlaubt`);
pruefe(!nenntGottesnamen('ברוך ה׳ אלקינו', true), 'Ersatzbuchstaben sind im Sprechtext erlaubt');
for (const [id, o] of Object.entries(ORTE)) {
  // Vor den Chulda-Toren beginnt der Pilgerweg, der Omer kommt aus dem Tal; alle anderen Orte liegen auf dem Tempelberg.
  pruefe(
    rang(o.stufe) >=
      rang(id.endsWith('-aussen') ? 'jerusalem' : ({ omerfeld: 'land', schiloach: 'jerusalem' }[id] ?? 'berg')) &&
      Number.isFinite(o.x + o.y),
    `Ort ${id} hat Lage und Stufe`,
  );
  // Orte, die auch das Bild kennt, liegen dort, wo das Bild sie zeigt; Heichal und Ulam zeigt es im Ganzen
  const bild = ORT.get(id);
  if (bild && !['heichal', 'ulam'].includes(id))
    pruefe(Math.hypot(bild.pos[0] - o.x, bild.pos[1] - o.y) < 8, `Ort ${id} liegt wie im Bild`, `${o.x}, ${o.y}`);
}

// ---------- Prüfprogramm auf einem Ordner ----------
const ordner = mkdtempSync(path.join(tmpdir(), 'dienstblatt-'));
try {
  const quelltext = readFileSync(new URL('../src/dienste/terumat-hadeschen.js', import.meta.url), 'utf8');
  const lege = (datei, text) => writeFileSync(path.join(ordner, datei), text);
  lege('package.json', '{ "type": "module" }');
  lege('terumat-hadeschen.js', quelltext);
  lege('anderer-name.js', quelltext);
  lege('mit-einfuhr.js', "import x from './terumat-hadeschen.js';\nexport default x;\n");
  lege('kein-programm.js', 'export default {');
  lege('ohne-blatt.js', 'export const x = 1;\n');
  lege('anmerkung.js', `// ${HEILIG}\n${quelltext.replace("id: 'terumat-hadeschen'", "id: 'anmerkung'")}`);
  const erg = Object.fromEntries(
    (await pruefeOrdner(ordner)).map((e) => [e.datei, e.maengel.map((m) => m.fehler).join(' | ')]),
  );
  pruefe(erg['terumat-hadeschen.js'] === '', 'Ordner: gutes Blatt', erg['terumat-hadeschen.js']);
  for (const [datei, was] of [
    ['anderer-name.js', /muss wie die Datei heißen/],
    ['mit-einfuhr.js', /reine Daten/],
    ['kein-programm.js', /lässt sich nicht lesen/],
    ['ohne-blatt.js', /kein Dienstblatt/],
    ['anmerkung.js', /Gottesname/],
  ])
    pruefe(was.test(erg[datei]), `Ordner: ${datei} wird abgelehnt`, erg[datei]);
} finally {
  rmSync(ordner, { recursive: true, force: true });
}

console.log(
  fehler
    ? `${fehler} von ${n} Prüfungen fehlgeschlagen`
    : `Dienstblätter in Ordnung: ${n} Prüfungen, ${Object.keys(GUT).length} gute und ${KAPUTT.length} kaputte Blätter, ${belegt} einzeln entfernte Belege, ${gestoert} Störungen ohne Absturz`,
);
process.exit(fehler ? 1 : 0);
