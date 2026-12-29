// Dienstblätter: Aufbau und Prüfung. Ein Dienstblatt beschreibt einen Dienst im Mikdasch als reine Daten, eine Datei je
// Dienst in src/dienste/. Der Rechenkern spielt es ab, ein Mensch kann darin eine Rolle übernehmen.
// Reine Rechnung: keine Seite, kein Three.js, keine Uhr, kein Zufall.
//
// SO LIEST MAN EIN BLATT
// · Jede Rolle geht ihre Schritte von oben nach unten durch. Verschiedene Rollen handeln gleichzeitig; muss einer auf
//   einen anderen warten, steht es da: »nach« = wenn jener Schritt fertig ist, »mit« = sobald jener Schritt beginnt,
//   »um« = nicht vor dieser Zeit. Wer wartet, bleibt, wo er ist, und tut weiter, was er zuletzt tat.
// · Zu jedem Schritt geht man hin; der Weg dorthin kommt zur angegebenen Dauer hinzu.
// · Stehen bei »wer« mehrere Rollen, handeln sie gemeinsam: Der Schritt beginnt, wenn alle da sind.
// · Hat eine Rolle mehrere Personen, geht jede für sich durch das Blatt; »nach« wartet auf alle.
// · »gewaehlt«: Einer aus einer anderen Rolle übernimmt diese, etwa durch das Los. Mit den übrigen geht es dort weiter.
// · »braucht … frist … sonst«: Das muss die Person vorher getan haben, so viel Zeit hat sie, sonst tritt diese Folge ein.
// · »weiter« führt an eine andere Stelle, auch verzweigt. Der erste zutreffende Fall gilt. »sonst« gilt, wenn bis zum
//   Ende der Dauer keiner eingetreten ist; ohne »sonst« wird gewartet, bis einer eintritt.
// · »reihum: 'waechter'« = tritt zum nächsten von ihnen, »bei: 'waechter'« = bleibt bei ihm. Alles zwischen den beiden
//   Rollen meint dann nur diesen einen; bei jeder Wiederholung zählt nur, was seit dem vorigen Mal geschah.
// · Alles hat eine »quelle« oder eine »annahme« mit Begründung, oft beides: Die Quelle nennt die Handlung, die Annahme,
//   was sie offen lässt.
import { zerlege } from '../daten/quellenangabe.js';
import { rang, stufe, STUFEN } from '../mikdash/kedusha.js';
import { ALTAR, ASARA, BERG, HEICHAL, SCHALEN, SCHOEPFORT, TEKIAHAUS } from '../mikdash/masse.js';

/**
 * @typedef {object} Beleg      Steht an allem, was etwas behauptet; mindestens eines von beiden.
 * @property {string} [quelle]  Stellen, mit Strichpunkt getrennt: »Tamid 1:4; Joma 24a; Rambam, Temidin 2:12«
 * @property {string} [annahme] was die Quellen offen lassen und warum es hier so steht, in einem Satz
 *
 * @typedef {object} Meinung    Mehrere nebeneinander, genau eine davon ist gezeigt.
 * @property {string} wer       »Mischna«, »Rambam«, »Rabbi Schila« …
 * @property {string} sagt      was er sagt
 * @property {string} quelle    wo es steht (hier genügt keine Annahme)
 * @property {boolean} [gezeigt] true bei der Meinung, der das Blatt folgt
 *
 * @typedef {number|{sekunden: number} & Beleg} Dauer
 *           Nur eine Zahl: Sekunden nach der gemeinsamen »dauerAnnahme« des Blatts. Sonst mit eigenem Beleg.
 *
 * @typedef {object} Blatt
 * @property {string} id        wie der Dateiname, klein, ohne Umlaute
 * @property {string} name
 * @property {string} he        Name auf Hebräisch
 * @property {string} kurz      worum es geht, ein bis drei Sätze
 * @property {string} quelle    die Hauptstellen
 * @property {string[]} [tage]  nur an diesen Tagen (TAGE); fehlt es, täglich
 * @property {Beginn[]} beginn  wann der Dienst beginnt
 * @property {string} [dauerAnnahme] Begründung für alle Dauern, die nur als Zahl dastehen
 * @property {({text: string} & Beleg)[]} [voraussetzungen] was vorher geschehen sein muss
 * @property {Object<string, Rolle>} rollen
 * @property {Object<string, Geraet>} [geraete]
 * @property {Object<string, {text: string} & Beleg>} [ereignisse] was außerhalb des Blatts geschieht und abgewartet wird
 * @property {Schritt[]} ablauf
 * @property {Object<string, Folge>} [folgen]
 * @property {Meinung[]} [meinungen] zum Dienst im Ganzen, etwa zur Reihenfolge
 *
 * @typedef {object} Beginn     mit Beleg; dazu [meinungen]
 * @property {string} [an]      Tag (TAGE), für den diese Zeit gilt; ohne Angabe: an allen übrigen
 * @property {string|number} um Zeitpunkt (ZEITEN) oder Tagesstunde 0–12 (8.5 = halb neun der zwölf Stunden)
 * @property {string} [text]    Genaueres in Worten
 *
 * @typedef {object} Rolle      mit Beleg; dazu [voraussetzungen], [meinungen]
 * @property {string} name
 * @property {string} he
 * @property {string} wer       'kohen-gadol' | 'kohen' | 'levi' | 'jisrael' | 'nichtjude' (ZUGANG)
 * @property {number|{zahl: number} & Beleg} anzahl nur eine Zahl: so steht es in der Quelle der Rolle
 * @property {string[]} [posten] feste Plätze (ORTE), je einer für jede Person
 * @property {{aus: string|string[], durch: string}} [gewaehlt] einer von jenen, bestimmt durch diesen Schritt (Los)
 * @property {{bis: string, quelle: string, anlass?: string}} zugang innerste Stufe der Heiligkeit (kedusha.js), die er
 *           hier betritt. Geht es weiter hinein als sonst für seinesgleichen, muss der Anlass dabeistehen.
 *
 * @typedef {object} Geraet     mit Beleg
 * @property {string} name
 * @property {string} [he]
 * @property {string} [liegt]   Ort, an dem es zu Beginn liegt – oder:
 * @property {string} [traegt]  Rolle, die es von Anfang an bei sich hat
 *
 * @typedef {object} Schritt    mit Beleg; dazu [meinungen]
 * @property {string} id
 * @property {string|string[]} wer Rolle oder Rollen
 * @property {string} [ort]     Name aus ORTE; statt dessen »reihum« oder »bei«, oder nichts: am eigenen Posten
 * @property {string} [reihum]  Rolle mit Posten: geht zum nächsten von ihnen
 * @property {string} [bei]     Rolle mit Posten: bleibt bei dem, zu dem er gegangen ist
 * @property {string} tut       was er tut, als Satz ohne Subjekt: »nimmt die silberne Schaufel«
 * @property {string} [he]      Wortlaut der zuerst genannten Stelle
 * @property {{he: string, de: string, an?: string, laut?: boolean}} [sagt] was gesprochen wird, zu welcher Rolle
 * @property {string|string[]} [nach] beginnt, wenn diese Schritte fertig oder Ereignisse eingetreten sind
 * @property {string|string[]} [mit]  beginnt, sobald diese Schritte beginnen
 * @property {string|number} [um]     beginnt nicht vor dieser Zeit
 * @property {Dauer} [dauer]
 * @property {string|string[]} [nimmt]   Geräte; in dieser Folge: nehmen, benutzen, geben oder ablegen
 * @property {string|string[]} [benutzt]
 * @property {string|string[]} [legt]    legt sie hier ab
 * @property {{geraet: string, an: string}} [gibt] reicht es einer anderen Rolle; diese wartet mit »nach« darauf
 * @property {string|string[]} [braucht] eigene Schritte, die vorher getan sein müssen
 * @property {Dauer} [frist]    so viel Zeit bleibt dafür
 * @property {string} [sonst]   Folge, wenn es daran fehlt
 * @property {string[]} [leer]  Stufen der Heiligkeit, in denen währenddessen niemand anderes sein darf
 * @property {string|{wenn: string, zu: string}[]} [weiter] nächster Schritt oder 'ende'; »wenn« nennt einen Schritt, ein
 *           Ereignis, einen Tag, eine Zeit oder 'sonst'
 *
 * @typedef {object} Folge      mit Beleg; dazu [he], [meinungen]
 * @property {{wer: string, he: string, de: string}[]} [sagt] was dabei gesprochen wird, der Reihe nach, und von welcher Rolle
 * @property {string} name
 * @property {string} wann      wodurch es dazu kommt
 * @property {string} geschieht was dann geschieht
 * @property {'szene'|'angehalten'|'text'} art gespielt, freundlich angehalten, oder nur erklärt
 * @property {string} [strafe]  eine aus NUR_TEXT; solche Folgen werden nie gespielt
 * @property {'weiter'|'noch-einmal'|'ende'} [danach] wie es für die Person weitergeht; ohne Angabe 'weiter'
 */

/** Zeitpunkte. Die Uhrzeit dazu rechnet der Kalender aus. */
export const ZEITEN = {
  nachtbeginn: { name: 'Nachtbeginn', he: 'צאת הכוכבים' },
  'erste-nachtwache': { name: 'in der ersten Nachtwache', he: 'אשמורה הראשונה' },
  'mittleres-nachtdrittel': { name: 'Beginn des mittleren Nachtdrittels', he: 'תחילת שליש אמצעי של לילה' },
  mitternacht: { name: 'Mitternacht', he: 'חצות' },
  hahnenschrei: { name: 'Hahnenschrei', he: 'קריאת הגבר' },
  morgengrauen: { name: 'Aufstieg des Morgengrauens', he: 'עלות השחר' },
  sonnenaufgang: { name: 'Sonnenaufgang', he: 'הנץ החמה' },
  sonnenuntergang: { name: 'Sonnenuntergang', he: 'שקיעת החמה' },
};
export const TAGE = {
  werktag: 'Werktag',
  schabbat: 'Schabbat',
  'rosch-chodesch': 'Rosch Chodesch',
  wallfahrtsfest: 'Wallfahrtsfest',
  freitag: 'Freitag',
  'erew-pessach': 'Erew Pessach',
  pessach: 'Pessach',
  omer: '16. Nissan',
  'pessach-scheni': 'Pessach Scheni',
  schawuot: 'Schawuot',
  sukkot: 'Sukkot',
  'schemini-azeret': 'Schemini Azeret',
  'rosch-haschana': 'Rosch HaSchana',
  'jom-kippur': 'Jom Kippur',
};
/** Wie weit jemand für gewöhnlich hineingeht (Kelim 1:8–9). Ausnahmen begründet das Blatt mit Anlass und Quelle. */
export const ZUGANG = {
  'kohen-gadol': 'heichal', // Kodesch HaKodaschim nur an Jom Kippur zur Stunde des Dienstes
  kohen: 'heichal',
  levi: 'jisrael',
  jisrael: 'jisrael', // weiter nur zum Handauflegen, Schlachten und Schwingen
  nichtjude: 'berg',
};
/** Folgen, die nur erklärt und nie gezeigt werden (PLAN.md, »Rollen, Zugang und Folgen«). */
export const NUR_TEXT = {
  himmel: 'Tod durch den Himmel',
  karet: 'Karet',
  malkot: 'Schläge des Gerichts',
  todesstrafe: 'Todesstrafe des Gerichts',
  eiferer: 'durch die jungen Kohanim (Sanhedrin 9:6)',
};
const ARTEN = ['szene', 'angehalten', 'text'];
const DANACH = ['weiter', 'noch-einmal', 'ende'];

// ---------- Orte ----------
// [Name, x, y, Stufe]. Die Lage folgt den Maßen (masse.js) und dem bisherigen Bild (tageslauf.js); wo in einem Raum jemand
// genau steht, ist Annahme. Die Stufe kommt aus kedusha.js; angegeben ist sie nur, wo ein Raum anders zählt als der Boden,
// über, unter oder neben dem er liegt.
const M = ASARA.mitte,
  R = ALTAR.rampe,
  MOKED = [35, -13];
const ORTSLISTE = {
  // Altar und Hof der Kohanim
  'altar-oben': ['oben auf dem Altar', 152, 83],
  'rampe-fuss': ['am Fuß der Rampe', (R.x0 + R.x1) / 2, R.y1 + 3],
  'rampe-west': ['im Winkel zwischen Rampe und Altar, westlich der Rampe', 137, 97.4], // Tamid 1:4
  'rampe-ost': ['östlich der Rampe, zehn Ellen nach Norden', R.x1 + 1.5, R.y1 - 10], // Tamid 1:4
  // Wo man beim Sprengen steht, der Ecke gegenüber, und oben auf dem Sowew vor den Hörnern (blutdienst.js; Sewachim 5:3–4)
  'altar-nordost': ['an der Nordostecke des Altars', 167.3, 58.2],
  'altar-suedwest': ['an der Südwestecke des Altars', 130.7, 94.8],
  'altar-west': ['an der Westseite des Altars', 131.6, 78],
  'altar-suedost': ['auf dem Sowew, an der Südostecke', ALTAR.x1 - 0.42, ALTAR.y1 - 3.6],
  'altar-nordost-oben': ['auf dem Sowew, an der Nordostecke', ALTAR.x1 - 0.42, ALTAR.y0 + 3.6],
  'altar-nordwest-oben': ['auf dem Sowew, an der Nordwestecke', ALTAR.x0 + 0.42, ALTAR.y0 + 3.6],
  'altar-suedwest-oben': ['auf dem Sowew, an der Südwestecke', ALTAR.x0 + 0.42, ALTAR.y1 - 3.6],
  'rampe-mitte': ['auf der Rampe', (R.x0 + R.x1) / 2, R.y1 - 16],
  zwergsaeulen: ['bei den Zwergsäulen im Norden, an den Haken', 149, 13], // Middot 3:5
  marmortische: ['an den Marmortischen zwischen den Säulen', 149, 21], // Middot 3:5
  'asara-suedosten': ['im Hof der Kohanim, südöstlich des Altars', 163.5, 103.5],
  kijor: ['am Kijor', 125.2, 105.5],
  'hof-kohanim': ['im Hof der Kohanim, östlich des Altars', 169, M],
  'hof-nordost': ['in der Halle an der Nordmauer, im Osten', 166, 5], // Tamid 1:3
  'hof-suedwest': ['in der Halle hinter dem Haus, im Südwesten', 5, 127],
  ringe: ['bei den Ringen', 149, 40],
  // Wo das Ketoret bereitet wird: »in der Asara« (Rambam, Klei HaMikdasch 2:6), der Platz ist Annahme (ketoretwerk.js)
  'ketoret-waage': ['in der Asara, südlich des Heichal, am Tisch mit der Waage', 66, 114.6],
  'ketoret-bottich': ['in der Asara, südlich des Heichal, an den Bottichen', 72.8, 119.8],
  'ketoret-moerser': ['in der Asara, südlich des Heichal, am Mörser', 66, 120.6],
  'ketoret-trog': ['in der Asara, südlich des Heichal, am Trog', 59.6, 124.6],
  'ketoret-gefaesse': ['in der Asara, südlich des Heichal, an den Gefäßen', 57.1, 124.4],
  'ketoret-tuch': ['in der Asara, südlich des Heichal, am Tuch', 66, 127.6],
  // Wo der Omer bereitet wird: »in der Asara« (Menachot 10:4); der Platz ist Annahme (omer.js)
  'omer-platz': ['in der Asara, südöstlich der Rampe', 165.5, 110],
  // Schawuot (schawuot.js): geknetet wird draußen, gebacken drinnen (Menachot 11:2); der Platz im Chel ist Annahme
  backplatz: ['im Chel, nördlich des Beit HaMoked', 48, -32, 'chel'],
  backkammer: ['in der Kammer des Lechem HaPanim, am Beit HaMoked', 47, -8, 'kohanim'], // Middot 1:6
  'bikkurim-platz': ['neben dem Altar, an der Südseite der südwestlichen Ecke', 134.6, 95.4], // Rambam, Bikkurim 3:12
  duchan: ['auf dem Duchan', 174, M],
  chawitin: ['bei der Kammer derer, die die Chawitin bereiten, neben Nikanor', 170.4, 46], // Middot 1:4
  // Ulam und Haus
  'ulam-altar': ['zwischen Ulam und Altar', 131.5, M],
  'ulam-stufen': ['auf den Stufen des Ulam', 124, M],
  ulam: ['im Ulam', (HEICHAL.ulam[0] + HEICHAL.ulam[1]) / 2, M],
  heichal: ['im Heichal', HEICHAL.kodesch[1] - 8, M],
  'goldener-altar': ['am goldenen Altar', 80, M],
  'goldaltar-ost': ['am goldenen Altar, auf der Seite zum Eingang', 82.5, M],
  parochet: ['vor der Parochet, dem Aron gegenüber', HEICHAL.kodesch[0] + 3, M],
  menora: ['an der Menora', 77, 72],
  schulchan: ['am Schulchan', 77, 63],
  kodaschim: ['im Kodesch HaKodaschim', (HEICHAL.kodaschim[0] + HEICHAL.kodaschim[1]) / 2, M],
  // Kammern und Tore der Asara
  // »alle im Heiligen, auf dem Beit HaParwa« (Joma 3:3); die Seite wechselt mit der Lage der Kammern, hier wie Middot 5:3
  'parwa-dach': ['auf dem Dach des Beit HaParwa', 168.4, -10.6, 'kohanim'],
  // halb Kodesch, halb Chol, Middot 1:6. Geschlafen und gesessen wird im profanen Teil, im Norden (Rosch zu Tamid 26b)
  moked: ['im Beit HaMoked, im profanen Teil', 32, -19, 'chel'],
  tewila: ['im Tauchbad unter dem Beit HaMoked', ...MOKED, 'berg'], // die Gänge sind nicht geheiligt, Rambam 8:7
  'moked-chel': ['vor dem Beit HaMoked, am Tor zum Chel', MOKED[0], -36, 'chel'], // Middot 1:7
  'moked-hof': ['an der kleinen Pforte vom Beit HaMoked in den Hof', MOKED[0], 6], // Middot 1:7
  gasit: ['in der Lischkat HaGasit, im geheiligten Teil', 172, 145, 'kohanim'], // Middot 5:4; Joma 25a; Rambam: im Norden
  // »Dächer und Obergemächer sind nicht geheiligt« (Rambam, Beit HaBechira 6:7)
  awtinas: ['im Obergemach des Beit Awtinas', 122, 138, 'chel'],
  nizoz: ['im Obergemach des Beit HaNizoz', 122, -6, 'chel'],
  nikanor: ['vor dem Tor Nikanor', 194, M], // außen vor dem Osttor der Asara, noch in der Ezrat Naschim
  'tor-delek': ['außen am Brennholztor', 40, 149, 'chel'],
  'tor-bechorot': ['außen am Erstlingstor', 80, 149, 'chel'],
  'tor-majim': ['außen am Wassertor', 122, 150, 'chel'],
  'tor-korban': ['außen am Korbantor', 80, -14, 'chel'],
  'kammer-korban': ['vor der Kammer des Korban', 68.6, -13, 'chel'],
  'kammer-parochet': ['vor der Kammer der Parochet', 69.6, 148.5, 'chel'],
  'hinter-kapporet': ['hinter dem Haus des Kapporet', -10, M],
  // Ecken der Asara selbst, 187 auf 135 Ellen (Middot 2:6); die Ezrat Naschim liegt davor (Rambam, Beit HaBechira 5:7)
  'asara-nordwest': ['außen an der Nordwestecke der Asara', -11, -11, 'chel'],
  'asara-nordost': ['außen an der Nordostecke der Asara', ASARA.x1, -11, 'chel'],
  'asara-suedwest': ['außen an der Südwestecke der Asara', -11, 146, 'chel'],
  'asara-suedost': ['außen an der Südostecke der Asara', ASARA.x1, 146, 'chel'],
  // Höfe und Tempelberg
  jisrael: ['im Hof Jisraels', 181, 100],
  'jisrael-mitte': ['im Hof Jisraels, gleich hinter dem Tor Nikanor', 181.5, 70.5],
  'nikanor-stufen': ['oben auf den fünfzehn Stufen, vor dem offenen Tor Nikanor', 197, M + 5],
  nashim: ['in der Ezrat Naschim', 262, M],
  'chel-ost': ['im Chel, vor dem Osttor der Ezrat Naschim', 334, 73],
  'soreg-ost': ['vor dem Soreg, im Osten', 359, M],
  omerfeld: ['auf dem Gerstenfeld im Tal des Kidron', 588, 214, 'land'], // Tosefta Menachot 10:5; Eruwin 23b
  // Sukkot (schiloach.js, sukkot.js): der Teich am Ende der Stufenstraße, rund 630 m vor den Chulda-Toren
  schiloach: ['auf den Stufen des Schiloach, unten in der Stadt', ...SCHOEPFORT, 'jerusalem'], // Sukka 4:9
  schalen: ['oben auf dem Altar, an der südwestlichen Ecke, bei den zwei silbernen Schalen', ...SCHALEN.wasser.stand],
  'altar-seiten': ['an den Seiten des Altars', 148.4, 57.4], // Sukka 4:5
  'majim-innen': ['am Wassertor, innen', 124, 130],
  'nikanor-innen': ['am Tor Nikanor, dem oberen Tor', 184, M],
  'ost-innen': ['am unteren Tor, das nach Osten hinausführt', 318, M], // Sukka 5:4
  leuchter: ['in der Ezrat Naschim, bei den goldenen Leuchtern', 262, 44], // Sukka 5:2
  tekiahaus: ['oben auf der Mauer, am südwestlichen Eck des Tempelbergs', TEKIAHAUS.x, TEKIAHAUS.y, 'berg'],
  'halle-sued': ['in der doppelten Halle, westlich der Chulda-Tore', 60, 340],
  'chulda-ost-aussen': ['draußen vor dem östlichen Chulda-Tor', 190, 391.6],
  'chulda-west-aussen': ['draußen vor dem westlichen Chulda-Tor', 110, 391.6],
  'chulda-west': ['am westlichen Chulda-Tor', 110, 380],
  'chulda-ost': ['am östlichen Chulda-Tor', 190, 380],
  kiponos: ['am Tor Kiponos', BERG.x0 + 8, M],
  tadi: ['am Tor Tadi', 150, BERG.y0 + 7],
  schuschan: ['am Osttor', BERG.x1 - 6, M],
  'berg-nordwest': ['in der Nordwestecke des Tempelbergs', BERG.x0 + 8, BERG.y0 + 8],
  'berg-nordost': ['in der Nordostecke des Tempelbergs', BERG.x1 - 8, BERG.y0 + 8],
  'berg-suedwest': ['in der Südwestecke des Tempelbergs', BERG.x0 + 8, BERG.y1 - 8],
  'berg-suedost': ['in der Südostecke des Tempelbergs', BERG.x1 - 8, BERG.y1 - 8],
};
/** Ortsliste der Dienstblätter: { [id]: { name, x, y, stufe } }, x = Osten, y = Süden in Ellen (masse.js) */
export const ORTE = Object.fromEntries(
  Object.entries(ORTSLISTE).map(([id, [name, x, y, s]]) => [id, { name, x, y, stufe: s || stufe(x, y) }]),
);

// ---------- Kleine Prüfungen ----------
const hat = (o, k) => o != null && Object.hasOwn(o, k);
const istObjekt = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
const istText = (t) => typeof t === 'string' && t.trim() !== '';
const istZahl = (z) => typeof z === 'number' && Number.isFinite(z) && z > 0;
const liste = (x) => (x == null ? [] : Array.isArray(x) ? x : [x]);
const istKennung = (k) => typeof k === 'string' && /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(k);
const ohnePunkte = (t) => t.normalize('NFKD').replace(/[\u0591-\u05bd\u05bf-\u05c7\u034f\u200b-\u200f\u2060]/g, '');

/** Was an einer Quellenangabe nicht stimmt, oder null */
export function quellenFehler(angabe) {
  if (!istText(angabe)) return 'Quelle fehlt';
  const teile = zerlege(angabe);
  if (!teile.length) return `»${angabe}« ist keine lesbare Stelle`;
  for (const t of teile) {
    if (!t.buch)
      return t.adresse
        ? `»${t.adresse}« ist eine Internetadresse; gesucht ist die Stelle, z. B. »Tamid 1:4«`
        : `»${t.text}«: Buch nicht bekannt oder Stelle nicht lesbar, z. B. »Tamid 1:4«, »Joma 24a«, »Rambam, Temidin 2:12« (Bücher: src/daten/quellenangabe.js)`;
    if (t.pauschal || !t.adresse)
      return `»${t.text}« ist zu ungenau; nötig sind Kapitel und Mischna, Vers oder Halacha (1:4) oder das Blatt (24a)`;
    if (/(?:^|[:–])0/.test(t.stelle)) return `»${t.text}« gibt es nicht`;
  }
  return null;
}
/**
 * Steht der Gottesname ausgeschrieben da? Das Tetragramm, seine Umschriften und die punktierte Anrede gelten überall als
 * Fehler, im gesprochenen Text auch die unpunktierte und die übrigen Namen ohne Ersatzbuchstaben. Hier selbst steht
 * nichts davon ausgeschrieben, nur die Nummern der Buchstaben.
 */
export function nenntGottesnamen(text, gesprochen = false) {
  const roh = String(text),
    t = ohnePunkte(roh);
  return (
    /\u05d9\u05d4\u05d5\u05d4/.test(t) ||
    /\u05d0\u05b2\u05d3(?:\u05b9|\u05d5\u05b9)\u05e0[\u05b7\u05b8]?\u05d9/.test(
      roh.normalize('NFKD').replace(/[\u0591-\u05af\u05bd]/g, ''),
    ) ||
    /\b(?:[JY]H[VW]H|Jahw[eéè]|Yahw|Jeho[vw]a|Ad[o]na[ijy]|Ad[o]no[ijy])/i.test(t) ||
    (gesprochen &&
      /\u05d0\u05d3\u05e0\u05d9(?![א-ת])|\u05d0\u05dc\u05d5?\u05d4(?:ים|ינו|יכם|יך|יהם|יו)(?![א-ת])/.test(t))
  );
}
/** Todes- und Leibesstrafen von Himmel und Gericht, auch wenn das Feld »strafe« fehlt */
const nenntStrafe = (t) =>
  istText(t) &&
  (/\bKaret\b|\bTode?s? .{0,24}Himmel|Himmel.{0,24}(?:\bTod|sterb|getötet)|\bMalk[ou]t|Geißel|Schläge.{0,12}Gericht|Gericht.{0,24}Schläge|Todesstrafe|hinrichte|hingericht|[Ss]teinig|erschlagen/.test(
    t,
  ) ||
    /(?:^|[^א-ת])[ובה]?כרת(?![א-ת])|בידי שמים|מלקות/.test(ohnePunkte(t)));

const FELDER = {
  blatt:
    'id name he kurz quelle tage beginn dauerAnnahme voraussetzungen rollen geraete ereignisse ablauf folgen meinungen',
  beginn: 'an um text quelle annahme meinungen',
  rolle: 'name he wer anzahl posten gewaehlt zugang voraussetzungen quelle annahme meinungen',
  geraet: 'name he liegt traegt quelle annahme',
  schritt:
    'id wer ort reihum bei tut he sagt nach mit um dauer nimmt benutzt legt gibt braucht frist sonst leer weiter quelle annahme meinungen',
  folge: 'name he wann geschieht sagt art strafe danach quelle annahme meinungen',
  satz: 'wer he de',
  meinung: 'wer sagt quelle gezeigt',
  text: 'text quelle annahme',
  sekunden: 'sekunden quelle annahme',
  zahl: 'zahl quelle annahme',
  zugang: 'bis anlass quelle',
  gewaehlt: 'aus durch',
  sagt: 'he de an laut',
  gibt: 'geraet an',
  fall: 'wenn zu',
};
const nenne = (o) => Object.keys(o).join(', ');

/**
 * Prüft ein Dienstblatt.
 * @param {Blatt} blatt
 * @returns {{wo: string, fehler: string}[]} leer = in Ordnung; »wo« ist der Weg im Blatt, etwa ablauf.heiligen.quelle
 */
export function pruefeBlatt(blatt) {
  const maengel = [];
  const melde = (wo, fehler) => maengel.push({ wo, fehler });
  if (!istObjekt(blatt)) return [{ wo: 'blatt', fehler: 'ist kein Dienstblatt, sondern ' + typeof blatt }];

  // ----- Bausteine, die überall vorkommen; wo = '' ist das Blatt selbst -----
  const an = (wo, feld) => (wo ? `${wo}.${feld}` : feld);
  function felder(o, art, wo) {
    if (!istObjekt(o)) return (melde(wo, 'hier wird ein Eintrag mit Feldern in { } erwartet'), false);
    const erlaubt = FELDER[art].split(' ');
    for (const k of Object.keys(o))
      if (!erlaubt.includes(k)) melde(an(wo, k), `dieses Feld gibt es nicht; bekannt sind: ${erlaubt.join(', ')}`);
    return true;
  }
  function text(o, feld, wo) {
    if (!istText(o[feld])) melde(an(wo, feld), 'Text fehlt');
  }
  function hebraeisch(o, feld, wo, noetig) {
    if (o[feld] === undefined && !noetig) return;
    if (!istText(o[feld])) melde(an(wo, feld), 'hebräischer Text fehlt');
    else if (!/[א-ת]/.test(o[feld])) melde(an(wo, feld), `»${o[feld]}« enthält keine hebräischen Buchstaben`);
    else if (/[A-Za-zÄÖÜäöüß]/.test(o[feld]))
      melde(an(wo, feld), 'zwischen dem Hebräischen stehen lateinische Buchstaben');
  }
  function quelle(o, wo) {
    const f = quellenFehler(o.quelle);
    if (f) melde(an(wo, 'quelle'), f);
  }
  function beleg(o, wo) {
    if (o.quelle === undefined && o.annahme === undefined)
      melde(wo, 'ohne Quelle: nötig ist »quelle« oder »annahme« mit Begründung');
    if (o.quelle !== undefined) quelle(o, wo);
    if (o.annahme !== undefined && !(istText(o.annahme) && o.annahme.trim().length >= 15))
      melde(an(wo, 'annahme'), 'eine Annahme braucht eine Begründung in Worten');
  }
  function meinungen(o, wo) {
    if (o.meinungen === undefined) return;
    wo = an(wo, 'meinungen');
    if (!Array.isArray(o.meinungen) || o.meinungen.length < 2)
      return melde(wo, 'hier stehen mindestens zwei Meinungen nebeneinander');
    o.meinungen.forEach((m, i) => {
      if (!felder(m, 'meinung', `${wo}[${i}]`)) return;
      text(m, 'wer', `${wo}[${i}]`);
      text(m, 'sagt', `${wo}[${i}]`);
      quelle(m, `${wo}[${i}]`);
    });
    if (o.meinungen.filter((m) => m?.gezeigt === true).length !== 1)
      melde(wo, 'genau eine Meinung trägt »gezeigt: true«, nämlich die, der das Blatt folgt');
  }
  function texte(o, wo) {
    if (o.voraussetzungen === undefined) return;
    if (!Array.isArray(o.voraussetzungen))
      return melde(an(wo, 'voraussetzungen'), 'hier wird eine Liste in [ ] erwartet');
    o.voraussetzungen.forEach((v, i) => {
      const w = `${an(wo, 'voraussetzungen')}[${i}]`;
      if (!felder(v, 'text', w)) return;
      text(v, 'text', w);
      beleg(v, w);
    });
  }
  /** Zahl mit gemeinsamer oder eigener Begründung; feld = 'sekunden' | 'zahl' */
  function menge(wert, feld, wo, gemeinsam) {
    if (istObjekt(wert)) {
      felder(wert, feld, wo);
      if (!istZahl(wert[feld])) melde(`${wo}.${feld}`, 'hier wird eine Zahl größer als null erwartet');
      beleg(wert, wo);
    } else if (!istZahl(wert)) melde(wo, 'hier wird eine Zahl größer als null erwartet');
    else if (gemeinsam) melde(wo, gemeinsam);
  }
  const ohneGrund =
    !istText(blatt.dauerAnnahme) && 'Dauer ohne Quelle: »dauerAnnahme« im Blatt oder eigener Beleg nötig';
  const dauer = (wert, wo) => wert !== undefined && menge(wert, 'sekunden', wo, ohneGrund);
  function zeit(um, wo) {
    if (typeof um === 'number' ? !(um >= 0 && um <= 12) : !hat(ZEITEN, um))
      melde(wo, `»${um}« ist keine Zeit; möglich sind Tagesstunden 0–12 oder: ${nenne(ZEITEN)}`);
  }
  function tafel(name, noetig) {
    if (blatt[name] === undefined && !noetig) return {};
    if (istObjekt(blatt[name])) {
      for (const k of Object.keys(blatt[name]))
        if (!istKennung(k)) melde(`${name}.${k}`, 'Kennung: nur Kleinbuchstaben ohne Umlaute, Ziffern, Bindestriche');
      return blatt[name];
    }
    melde(name, noetig ? 'fehlt' : 'hier wird { kennung: { … } } erwartet');
    return {};
  }
  function bekannt(id, tab, wo, was) {
    if (hat(tab, id)) return true;
    melde(wo, `${was} »${id}« gibt es nicht; bekannt sind: ${nenne(tab) || 'keine'}`);
    return false;
  }

  // ----- Kopf -----
  felder(blatt, 'blatt', '');
  if (!istKennung(blatt.id)) melde('id', 'Kennung fehlt: nur Kleinbuchstaben ohne Umlaute, Ziffern, Bindestriche');
  text(blatt, 'name', '');
  text(blatt, 'kurz', '');
  hebraeisch(blatt, 'he', '', true);
  quelle(blatt, '');
  meinungen(blatt, '');
  texte(blatt, '');
  if (blatt.dauerAnnahme !== undefined && !(istText(blatt.dauerAnnahme) && blatt.dauerAnnahme.trim().length >= 15))
    melde('dauerAnnahme', 'eine Annahme braucht eine Begründung in Worten');
  if (blatt.tage !== undefined) {
    if (!Array.isArray(blatt.tage) || !blatt.tage.length) melde('tage', 'hier wird eine Liste in [ ] erwartet');
    for (const t of liste(blatt.tage)) bekannt(t, TAGE, 'tage', 'Den Tag');
  }
  const nurJomKippur = liste(blatt.tage).length === 1 && liste(blatt.tage)[0] === 'jom-kippur';
  if (!Array.isArray(blatt.beginn) || !blatt.beginn.length) melde('beginn', 'fehlt: wann beginnt der Dienst?');
  else {
    const tage = blatt.beginn.map((b) => b?.an);
    blatt.beginn.forEach((b, i) => {
      const wo = `beginn[${i}]`;
      if (!felder(b, 'beginn', wo)) return;
      zeit(b.um, `${wo}.um`);
      if (b.an !== undefined) bekannt(b.an, TAGE, `${wo}.an`, 'Den Tag');
      if (tage.indexOf(b.an) !== i) melde(wo, `zweite Zeit für ${b.an ? TAGE[b.an] || b.an : 'dieselben Tage'}`);
      beleg(b, wo);
      meinungen(b, wo);
    });
  }

  // ----- Rollen, Geräte, Ereignisse, Folgen -----
  const rollen = tafel('rollen', true),
    geraete = tafel('geraete'),
    ereignisse = tafel('ereignisse'),
    folgen = tafel('folgen');
  const ablauf = Array.isArray(blatt.ablauf) ? blatt.ablauf.filter(istObjekt) : [];
  if (!Array.isArray(blatt.ablauf) || !blatt.ablauf.length) melde('ablauf', 'fehlt: ein Dienst braucht Schritte');
  const wege = new Map(
    ablauf.map((s) => [s, `ablauf${istKennung(s.id) ? '.' + s.id : `[${blatt.ablauf.indexOf(s)}]`}`]),
  );
  const SCHRITT = new Map(ablauf.filter((s) => istText(s.id)).map((s) => [s.id, s]));
  const stufenVon = (orte) => liste(orte).flatMap((o) => (hat(ORTE, o) ? [ORTE[o].stufe] : []));

  for (const [id, r] of Object.entries(rollen)) {
    const wo = `rollen.${id}`;
    if (!felder(r, 'rolle', wo)) continue;
    text(r, 'name', wo);
    hebraeisch(r, 'he', wo, true);
    beleg(r, wo);
    meinungen(r, wo);
    texte(r, wo);
    const kennt = bekannt(r.wer, ZUGANG, `${wo}.wer`, 'Den Stand');
    menge(r.anzahl, 'zahl', `${wo}.anzahl`);
    const zahl = r.anzahl?.zahl ?? r.anzahl;
    if (istZahl(zahl) && !Number.isInteger(zahl)) melde(`${wo}.anzahl`, 'halbe Menschen gibt es nicht');
    if (r.posten !== undefined) {
      if (!Array.isArray(r.posten) || !r.posten.length)
        melde(`${wo}.posten`, 'hier wird eine Liste von Orten erwartet');
      else if (r.posten.length !== zahl) melde(`${wo}.posten`, `${r.posten.length} Posten für ${zahl} Personen`);
      for (const o of liste(r.posten)) bekannt(o, ORTE, `${wo}.posten`, 'Den Ort');
    }
    if (r.gewaehlt !== undefined) {
      const g = r.gewaehlt;
      if (felder(g, 'gewaehlt', `${wo}.gewaehlt`)) {
        if (!liste(g.aus).length) melde(`${wo}.gewaehlt.aus`, 'fehlt: Aus welcher Rolle wird gewählt?');
        for (const a of liste(g.aus)) bekannt(a, rollen, `${wo}.gewaehlt.aus`, 'Die Rolle');
        const erster = ablauf.find((s) => liste(s.wer).includes(id));
        if (!SCHRITT.has(g.durch)) melde(`${wo}.gewaehlt.durch`, `den Schritt »${g.durch}« gibt es nicht`);
        else if (erster && !liste(erster.nach).includes(g.durch))
          melde(`${wege.get(erster)}.nach`, `beginnt vor der Wahl; hier gehört »nach: '${g.durch}'« hin`);
      }
    }
    const z = r.zugang;
    if (!istObjekt(z)) melde(`${wo}.zugang`, 'fehlt: wie weit darf er hinein, und wo steht das?');
    else {
      const w = `${wo}.zugang`;
      felder(z, 'zugang', w);
      quelle(z, w);
      if (rang(z.bis) < 0)
        melde(`${w}.bis`, `»${z.bis}« ist keine Stufe; bekannt sind: ${STUFEN.map((s) => s.id).join(', ')}`);
      else if (z.bis === 'kodaschim') {
        if (r.wer !== 'kohen-gadol' || !nurJomKippur)
          melde(`${w}.bis`, 'ins Kodesch HaKodaschim geht nur der Kohen Gadol, nur an Jom Kippur (Kelim 1:9)');
      } else if (kennt && rang(z.bis) > rang(ZUGANG[r.wer]) && !istText(z.anlass))
        melde(`${w}.anlass`, `${r.wer} geht sonst nur bis »${ZUGANG[r.wer]}«; für »${z.bis}« fehlt der Anlass`);
    }
    if (!ablauf.some((s) => liste(s.wer).includes(id))) melde(wo, 'diese Rolle hat keinen einzigen Schritt');
  }
  for (const [id, g] of Object.entries(geraete)) {
    const wo = `geraete.${id}`;
    if (!felder(g, 'geraet', wo)) continue;
    text(g, 'name', wo);
    hebraeisch(g, 'he', wo);
    beleg(g, wo);
    if ((g.liegt === undefined) === (g.traegt === undefined))
      melde(wo, 'entweder »liegt: Ort« oder »traegt: Rolle«: Wo ist es zu Beginn?');
    if (g.liegt !== undefined) bekannt(g.liegt, ORTE, `${wo}.liegt`, 'Den Ort');
    if (g.traegt !== undefined) bekannt(g.traegt, rollen, `${wo}.traegt`, 'Die Rolle');
  }
  for (const [id, e] of Object.entries(ereignisse)) {
    const wo = `ereignisse.${id}`;
    if (!felder(e, 'text', wo)) continue;
    text(e, 'text', wo);
    beleg(e, wo);
  }
  for (const [id, f] of Object.entries(folgen)) {
    const wo = `folgen.${id}`;
    if (!felder(f, 'folge', wo)) continue;
    for (const k of ['name', 'wann', 'geschieht']) text(f, k, wo);
    hebraeisch(f, 'he', wo);
    beleg(f, wo);
    meinungen(f, wo);
    if (f.sagt !== undefined && !(Array.isArray(f.sagt) && f.sagt.length))
      melde(`${wo}.sagt`, 'hier wird eine Liste gesprochener Sätze in [ ] erwartet');
    else
      liste(f.sagt).forEach((x, i) => {
        const w = `${wo}.sagt[${i}]`;
        if (!felder(x, 'satz', w)) return;
        bekannt(x.wer, rollen, `${w}.wer`, 'Die Rolle');
        hebraeisch(x, 'he', w, true);
        text(x, 'de', w);
      });
    if (!ARTEN.includes(f.art)) melde(`${wo}.art`, `»${f.art}« gibt es nicht; möglich sind: ${ARTEN.join(', ')}`);
    if (f.danach !== undefined && !DANACH.includes(f.danach))
      melde(`${wo}.danach`, `»${f.danach}« gibt es nicht; möglich sind: ${DANACH.join(', ')}`);
    const schwer = f.strafe !== undefined && bekannt(f.strafe, NUR_TEXT, `${wo}.strafe`, 'Die Strafe');
    if (f.art !== 'text' && (schwer || [f.name, f.wann, f.geschieht, f.he].some(nenntStrafe)))
      melde(
        `${wo}.art`,
        `${NUR_TEXT[f.strafe] || 'eine solche Strafe'} wird nie gezeigt; hier ist nur art: 'text' erlaubt`,
      );
    if (f.art !== 'text' && !ablauf.some((s) => s.sonst === id))
      melde(wo, 'kein Schritt führt mit »sonst« zu dieser Folge');
  }

  // ----- Schritte, jeder für sich -----
  if (Array.isArray(blatt.ablauf))
    blatt.ablauf.forEach((s, i) => istObjekt(s) || melde(`ablauf[${i}]`, 'hier wird ein Schritt in { } erwartet'));
  const rollenVon = (s) => liste(s.wer).filter((r) => istObjekt(hat(rollen, r) && rollen[r]));
  /** Orte, an denen die Rolle in diesem Schritt steht */
  const orteVon = (s, r) =>
    liste(
      s.ort ??
        ((s.bei ?? s.reihum)
          ? hat(rollen, s.bei ?? s.reihum) && rollen[s.bei ?? s.reihum]?.posten
          : rollen[r]?.posten) ??
        [],
    );
  const vergeben = { ...ereignisse, ...TAGE, ...ZEITEN, ende: 1, sonst: 1 };
  /** Verweis auf Schritte oder Ereignisse */
  function verweise(s, feld, auchEreignis) {
    for (const id of liste(s[feld]))
      if (id === s.id) melde(`${wege.get(s)}.${feld}`, 'der Schritt wartet auf sich selbst');
      else if (!SCHRITT.has(id) && !(auchEreignis && hat(ereignisse, id)))
        melde(`${wege.get(s)}.${feld}`, `den Schritt »${id}« gibt es nicht`);
  }
  for (const s of ablauf) {
    const wo = wege.get(s);
    felder(s, 'schritt', wo);
    if (!istKennung(s.id)) melde(`${wo}.id`, 'Kennung fehlt: nur Kleinbuchstaben ohne Umlaute, Ziffern, Bindestriche');
    else if (SCHRITT.get(s.id) !== s) melde(`${wo}.id`, `»${s.id}« kommt zweimal vor`);
    else if (hat(vergeben, s.id)) melde(`${wo}.id`, `»${s.id}« ist schon ein Tag, eine Zeit oder ein Ereignis`);
    text(s, 'tut', wo);
    if (nenntStrafe(s.tut))
      melde(`${wo}.tut`, "eine solche Strafe wird nie gezeigt; sie gehört als art: 'text' zu den Folgen");
    hebraeisch(s, 'he', wo);
    beleg(s, wo);
    meinungen(s, wo);
    if (!liste(s.wer).length) melde(`${wo}.wer`, 'fehlt: Welche Rolle handelt?');
    for (const r of liste(s.wer)) bekannt(r, rollen, `${wo}.wer`, 'Die Rolle');
    // Ort und Zugang
    const angaben = ['ort', 'reihum', 'bei'].filter((k) => s[k] !== undefined);
    if (angaben.length > 1) melde(wo, `»${angaben.join('« und »')}« schließen einander aus`);
    if (s.ort !== undefined) bekannt(s.ort, ORTE, `${wo}.ort`, 'Den Ort');
    for (const k of ['reihum', 'bei'])
      if (s[k] !== undefined && bekannt(s[k], rollen, `${wo}.${k}`, 'Die Rolle') && !rollen[s[k]]?.posten)
        melde(`${wo}.${k}`, `die Rolle »${s[k]}« hat keine festen Posten`);
    for (const r of rollenVon(s)) {
      if (!angaben.length && !rollen[r].posten) melde(`${wo}.ort`, `fehlt, und »${r}« hat keinen festen Posten`);
      const bis = rollen[r].zugang?.bis;
      for (const st of new Set(stufenVon(orteVon(s, r))))
        if (st === 'kodaschim' && !(rollen[r].wer === 'kohen-gadol' && nurJomKippur))
          melde(`${wo}.ort`, 'ins Kodesch HaKodaschim geht nur der Kohen Gadol, nur an Jom Kippur (Kelim 1:9)');
        else if (rang(bis) >= 0 && rang(st) > rang(bis))
          melde(
            `${wo}.ort`,
            `»${r}« darf nach seinem Zugang nur bis »${bis}«, der Ort liegt aber auf der Stufe »${st}«`,
          );
    }
    // Zeit und Verweise
    if (s.um !== undefined) zeit(s.um, `${wo}.um`);
    dauer(s.dauer, `${wo}.dauer`);
    dauer(s.frist, `${wo}.frist`);
    verweise(s, 'nach', true);
    verweise(s, 'mit');
    verweise(s, 'braucht');
    if (s.sonst !== undefined) {
      bekannt(s.sonst, folgen, `${wo}.sonst`, 'Die Folge');
      if (s.braucht === undefined && s.frist === undefined)
        melde(`${wo}.sonst`, 'wann? Es fehlt »braucht« oder »frist«');
    } else if (s.braucht !== undefined || s.frist !== undefined)
      melde(`${wo}.sonst`, 'fehlt: Welche Folge tritt ein, wenn es nicht geschieht?');
    for (const st of liste(s.leer)) if (rang(st) < 0) melde(`${wo}.leer`, `»${st}« ist keine Stufe der Heiligkeit`);
    // Gesprochenes
    if (s.sagt !== undefined) {
      if (felder(s.sagt, 'sagt', `${wo}.sagt`)) {
        hebraeisch(s.sagt, 'he', `${wo}.sagt`, true);
        text(s.sagt, 'de', `${wo}.sagt`);
        for (const r of liste(s.sagt.an)) bekannt(r, rollen, `${wo}.sagt.an`, 'Die Rolle');
      }
    }
    for (const k of ['nimmt', 'benutzt', 'legt'])
      for (const g of liste(s[k])) bekannt(g, geraete, `${wo}.${k}`, 'Das Gerät');
    if (s.gibt !== undefined) {
      if (felder(s.gibt, 'gibt', `${wo}.gibt`)) {
        bekannt(s.gibt.geraet, geraete, `${wo}.gibt.geraet`, 'Das Gerät');
        if (bekannt(s.gibt.an, rollen, `${wo}.gibt.an`, 'Die Rolle')) {
          if (!ablauf.some((t) => liste(t.nach).includes(s.id) && liste(t.wer).includes(s.gibt.an)))
            melde(`${wo}.gibt`, `»${s.gibt.an}« wartet in keinem Schritt mit »nach: '${s.id}'« darauf`);
        }
      }
    }
    // Verzweigung
    if (Array.isArray(s.weiter)) {
      if (!s.weiter.length) melde(`${wo}.weiter`, 'die Liste der Fälle ist leer');
      s.weiter.forEach((f, i) => {
        const w = `${wo}.weiter[${i}]`;
        if (!felder(f, 'fall', w)) return;
        if (f.wenn === 'sonst') {
          if (i < s.weiter.length - 1) melde(w, '»sonst« steht als Letztes');
          else if (s.dauer === undefined && s.weiter.some((g) => SCHRITT.has(g?.wenn)))
            melde(`${wo}.dauer`, 'fehlt: Wie lange wartet er, bis »sonst« gilt?');
        } else if (!SCHRITT.has(f.wenn) && ![ereignisse, TAGE, ZEITEN].some((t) => hat(t, f.wenn)))
          melde(`${w}.wenn`, `»${f.wenn}« ist weder Schritt noch Ereignis, Tag, Zeit oder »sonst«`);
      });
    }
    for (const ziel of ziele(s))
      if (ziel !== 'ende') {
        if (!SCHRITT.has(ziel)) melde(`${wo}.weiter`, `führt zu »${ziel}«, diesen Schritt gibt es nicht`);
        else
          for (const r of liste(s.wer))
            if (!liste(SCHRITT.get(ziel).wer).includes(r))
              melde(`${wo}.weiter`, `»${ziel}« ist kein Schritt von »${r}«`);
      }
  }
  for (const id of Object.keys(ereignisse))
    if (!ablauf.some((s) => liste(s.nach).includes(id) || liste(s.weiter).some((f) => f?.wenn === id)))
      melde(`ereignisse.${id}`, 'kein Schritt wartet darauf');
  for (const id of Object.keys(geraete))
    if (!ablauf.some((s) => [...liste(s.nimmt), ...liste(s.benutzt), ...liste(s.legt), s.gibt?.geraet].includes(id)))
      melde(`geraete.${id}`, 'kein Schritt gebraucht es');

  // ----- Das Blatt im Ganzen -----
  reineDaten(blatt, melde);
  if (!maengel.length)
    zusammenhang({ rollen, geraete, ereignisse, folgen, ablauf, wege, SCHRITT, orteVon, stufenVon }, melde);
  return maengel;
}

const ziele = (s) => (Array.isArray(s.weiter) ? s.weiter.map((f) => f?.zu) : s.weiter === undefined ? [] : [s.weiter]);

/** Nur Texte, Zahlen, wahr/falsch, Listen und Einträge; der Gottesname nirgends ausgeschrieben */
function reineDaten(blatt, melde) {
  const offen = new Set();
  (function gehe(x, wo, gesprochen) {
    if (typeof x === 'string') {
      if (nenntGottesnamen(x, gesprochen))
        melde(wo, 'der Gottesname wird nicht ausgeschrieben; üblich sind »ה׳«, »אלקים«, »HaSchem«');
    } else if (x && typeof x === 'object') {
      if (offen.has(x)) return melde(wo, 'der Eintrag enthält sich selbst');
      offen.add(x);
      for (const [k, v] of Object.entries(x)) {
        const name =
          !Array.isArray(x) || (x === blatt.ablauf && istKennung(v?.id))
            ? `.${v?.id && Array.isArray(x) ? v.id : k}`
            : `[${k}]`;
        gehe(v, wo ? wo + name : k, gesprochen || k === 'sagt');
      }
      offen.delete(x);
    } else if (typeof x !== 'boolean' && !Number.isFinite(x))
      melde(wo, 'ein Blatt enthält nur Daten: Texte, Zahlen, Listen');
  })(blatt, '', false);
}

/**
 * Prüft, ob der Ablauf aufgeht. Läuft erst, wenn jeder Schritt für sich stimmt.
 * Jede Rolle hat einen Weg durch ihre Schritte; »vorher« sagt, was vor einem Schritt sicher geschehen ist.
 */
function zusammenhang({ rollen, geraete, folgen, ablauf, wege, SCHRITT, orteVon, stufenVon }, melde) {
  const ENDE = 'ende';
  const bahnen = {}; // Rolle → { reihe, folge: Schritt → [Schritt | ENDE], vor: Schritt → [Schritt] }
  for (const r of Object.keys(rollen)) {
    const reihe = ablauf.filter((s) => liste(s.wer).includes(r)),
      folge = new Map(),
      vor = new Map(reihe.map((s) => [s, []]));
    reihe.forEach((s, i) => {
      const n =
        s.weiter === undefined ? [reihe[i + 1] || ENDE] : ziele(s).map((z) => (z === ENDE ? ENDE : SCHRITT.get(z)));
      if (folgen[s.sonst]?.danach === 'ende') n.push(ENDE);
      folge.set(s, [...new Set(n)]);
    });
    for (const [s, n] of folge) for (const z of n) if (z !== ENDE) vor.get(z).push(s);
    bahnen[r] = { reihe, folge, vor };
  }
  /** Alles, was von a aus erreichbar ist, ohne über »ohne« zu gehen */
  const erreichbar = (folge, a, ohne) => {
    const da = new Set(),
      offen = a === ohne ? [] : [a];
    while (offen.length) {
      const s = offen.pop();
      if (da.has(s)) continue;
      da.add(s);
      if (s !== ENDE) offen.push(...folge.get(s).filter((n) => n !== ohne));
    }
    return da;
  };

  // Jeder Schritt erreichbar, jeder Weg hat ein Ende, keine Schleife ohne Zeit
  const brauchtZeit = (s) =>
    s.dauer !== undefined ||
    s.nach ||
    s.mit ||
    s.um !== undefined ||
    (Array.isArray(s.weiter) && !s.weiter.some((f) => f.wenn === 'sonst'));
  let heil = true;
  const schlecht = (...a) => ((heil = false), melde(...a));
  for (const [r, { reihe, folge }] of Object.entries(bahnen)) {
    const da = erreichbar(folge, reihe[0]);
    for (const s of reihe) {
      if (!da.has(s)) schlecht(wege.get(s), `»${r}« kommt nie zu diesem Schritt`);
      else if (!erreichbar(folge, s).has(ENDE))
        schlecht(wege.get(s), `ab hier geht »${r}« endlos im Kreis; es fehlt ein Fall mit zu: 'ende'`);
      const eilig = new Map(reihe.map((t) => [t, folge.get(t).filter((n) => n !== ENDE && !brauchtZeit(n))]));
      if (!brauchtZeit(s) && eilig.get(s).some((n) => erreichbar(eilig, n).has(s)))
        schlecht(wege.get(s), `»${r}« läuft hier im Kreis, ohne dass Zeit vergeht oder er auf etwas wartet`);
    }
  }
  if (!heil) return;

  // Worauf man wartet, das muss auch kommen
  const sicher = (s) =>
    !(s.frist !== undefined && folgen[s.sonst].danach !== 'noch-einmal') &&
    liste(s.wer).every((r) => !erreichbar(bahnen[r].folge, bahnen[r].reihe[0], s).has(ENDE));
  for (const s of ablauf) {
    for (const feld of ['nach', 'mit'])
      for (const id of liste(s[feld]))
        if (SCHRITT.has(id) && !sicher(SCHRITT.get(id)))
          schlecht(
            `${wege.get(s)}.${feld}`,
            `»${id}« kann ausbleiben, dann wartet er ewig; besser im Schritt davor mit »weiter« verzweigen`,
          );
    if (
      Array.isArray(s.weiter) &&
      s.weiter.every(({ wenn }) => hat(TAGE, wenn) || (SCHRITT.has(wenn) && !sicher(SCHRITT.get(wenn))))
    )
      schlecht(`${wege.get(s)}.weiter`, 'es kann sein, dass keiner dieser Fälle eintritt; es fehlt »sonst«');
  }
  // vorher(s): Schritte, die sicher fertig sind, ehe s beginnt. Anfangs alle, dann streichen, bis nichts mehr wegfällt.
  const vorher = new Map(ablauf.map((s) => [s, new Set(ablauf)]));
  for (let geaendert = true; geaendert;) {
    geaendert = false;
    for (const s of ablauf) {
      const neu = new Set();
      const dazu = (t, samt) => {
        if (samt) neu.add(t);
        for (const v of vorher.get(t)) neu.add(v);
      };
      for (const id of liste(s.nach)) if (SCHRITT.has(id)) dazu(SCHRITT.get(id), true);
      for (const id of liste(s.mit)) dazu(SCHRITT.get(id), false);
      for (const r of liste(s.wer)) {
        const { vor, reihe } = bahnen[r];
        if (s === reihe[0]) continue;
        const [a, ...rest] = vor.get(s).map((p) => new Set([p, ...vorher.get(p)]));
        for (const v of a) if (rest.every((m) => m.has(v))) neu.add(v);
      }
      if (neu.size !== vorher.get(s).size) {
        vorher.set(s, neu);
        geaendert = true;
      }
    }
  }
  for (const s of ablauf)
    if (vorher.get(s).has(s))
      schlecht(
        wege.get(s),
        `kann nie beginnen: Schritte warten im Kreis aufeinander (${[...vorher.get(s)]
          .filter((t) => vorher.get(t).has(t))
          .map((t) => t.id)
          .join(', ')})`,
      );
  if (!heil) return;

  for (const s of ablauf) {
    for (const id of liste(s.braucht))
      if (!vorher.get(s).has(SCHRITT.get(id)))
        melde(`${wege.get(s)}.braucht`, `»${id}« geschieht nach dem Blatt selbst nicht sicher vorher`);
    // Räumen: Wer dort war, muss vorher an einem anderen Ort angekommen sein; wer später kommt, wartet auf das Ende.
    for (const t of ablauf)
      for (const r of liste(t.wer)) {
        const drin = (u) => stufenVon(orteVon(u, r)).some((st) => liste(s.leer).includes(st));
        if (liste(s.wer).includes(r) || !drin(t) || vorher.get(t).has(s)) continue;
        // Es gibt einen Schritt draußen, zu dem er von dort auf jedem Weg kommt und der vor dem Räumen fertig ist
        const { reihe, folge } = bahnen[r];
        if (!reihe.some((u) => !drin(u) && vorher.get(s).has(u) && !erreichbar(folge, t, u).has(ENDE)))
          melde(
            `${wege.get(s)}.leer`,
            `»${r}« kann noch dort sein (Schritt »${t.id}«); es fehlt, dass alle vorher hinausgehen`,
          );
      }
  }

  // Geräte: was eine Rolle vor jedem Schritt auf jedem Weg in der Hand hat. Handeln mehrere Rollen gemeinsam, genügt es,
  // dass eine von ihnen das Gerät hat.
  const alle = Object.keys(geraete);
  const erhaelt = (s, r) =>
    liste(s.nach).flatMap((id) => (SCHRITT.get(id)?.gibt?.an === r ? [SCHRITT.get(id).gibt.geraet] : []));
  const haende = {}; // Rolle → Schritt → Geräte
  for (const [r, { reihe, vor }] of Object.entries(bahnen)) {
    const danach = (s, h) => {
      const weg = [...liste(s.legt), s.gibt?.geraet];
      return new Set([...h, ...erhaelt(s, r), ...liste(s.nimmt)].filter((g) => !weg.includes(g)));
    };
    const hand = (haende[r] = new Map(reihe.map((s) => [s, new Set(alle)])));
    for (let geaendert = true; geaendert;) {
      geaendert = false;
      for (const s of reihe) {
        const zugaenge = vor.get(s).map((p) => danach(p, hand.get(p)));
        if (s === reihe[0]) zugaenge.push(new Set(alle.filter((g) => geraete[g].traegt === r)));
        const neu = new Set(alle.filter((g) => zugaenge.every((h) => h.has(g))));
        if (neu.size !== hand.get(s).size) {
          hand.set(s, neu);
          geaendert = true;
        }
      }
    }
  }
  for (const s of ablauf) {
    const wo = wege.get(s),
      wer = liste(s.wer).join('« / »'),
      orte = (u) => liste(u.wer).flatMap((r) => orteVon(u, r)),
      da = new Set(liste(s.wer).flatMap((r) => [...haende[r].get(s), ...erhaelt(s, r)]));
    for (const g of liste(s.nimmt)) {
      if (da.has(g)) melde(`${wo}.nimmt`, `»${g}« hat »${wer}« schon in der Hand`);
      const abgelegt = ablauf.some(
        (t) => liste(t.legt).includes(g) && vorher.get(s).has(t) && orte(t).some((o) => orte(s).includes(o)),
      );
      if (!orte(s).includes(geraete[g].liegt) && !abgelegt)
        melde(`${wo}.nimmt`, `»${g}« liegt nicht hier${geraete[g].liegt ? `, sondern: ${geraete[g].liegt}` : ''}`);
      da.add(g);
    }
    for (const feld of ['benutzt', 'legt', 'gibt'])
      for (const g of feld === 'gibt' ? liste(s.gibt?.geraet) : liste(s[feld]))
        if (!da.has(g)) melde(`${wo}.${feld}`, `»${wer}« hat »${g}« nicht sicher in der Hand; vorher fehlt »nimmt«`);
  }
}
