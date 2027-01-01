// »Dienst im Haus«: das Tamid am Morgen zum Mittun, Schritt für Schritt. Anweisung, Handlung, Frage und Mischna kommen aus
// daten/tamid.js, derselben Quelle wie im Zweiten Tempel; hier steht, was im künftigen Haus anders liegt und warum.
// Orte und Wege: dienst.js, gebaut in dienstbau.js.
import { SCHRITTE as TAMID } from '../daten/tamid.js';
import { SCHRITTE } from './dienst.js';
import { GIPFEL } from './hebe.js';
import { nachWelt } from './jecheskel.js';

const GRUPPE = 'Dienst im Haus';
const welt = ([x, y, h]) => [...nachWelt(x, y), GIPFEL + h];

// punkte = was hier zur Mischna hinzukommt; kapitel = steht im Menü »Wohin?«; klang = [Name, Sekunde, Ort auf dem Blatt]
// prettier-ignore
const KARTEN = {
  kleider: {
    name: 'Die Gewänder anlegen',
    kurz: 'Gewänder',
    he: 'בִּגְדֵי פִשְׁתִּים',
    kapitel: ['Tamid am Morgen', 'Von den Gewändern bis zum Lied der Leviim, zum Mittun'],
    tipp: 'Du bist heute einer der Kohanim. In der heiligen Kammer liegen die Gewänder aus Leinen. Leg sie an, bevor du in den inneren Hof gehst.',
    tat: 'Gewänder anlegen',
    dabei: 'Erst die Hose, dann das Hemd, dann der Gürtel, zuletzt die Kopfbedeckung.',
    punkte: [
      ['vers', '»Wenn sie in die Tore des inneren Hofes kommen, ziehen sie Gewänder aus Leinen an.« Vor dem Weg zum Volk legen sie sie in den heiligen Kammern wieder ab.', 'Jecheskel 44:17–19; 42:14'],
      ['weise', 'Erst die Hose, dann das Hemd, dann den Gürtel.', 'Rambam Klei HaMikdasch 10:1'],
      ['weise', 'Die Opfer im gebauten Haus folgen den Worten der Tora. Man fügt nichts hinzu und nimmt nichts weg. Was Jecheskel an eigenen Opfern nennt, gehört zur Einweihung.', 'Rambam Maasse HaKorbanot 2:14–15'],
      ['weise', 'Nur Leinen? Raschi bezieht das auf den inneren Dienst am Jom Kippur. Radak sagt: Wörtlich genommen wäre es neu, denn sonst ist im Gürtel Wolle.', 'Raschi zu Jecheskel 44:17; Radak zu Jecheskel 44:17'],
      ['annahme', 'Darum gehen wir hier so vor: der Dienst nach Tora und Mischna, die Orte nach Jecheskel. Das Ankleiden selbst zeigen wir nicht.'],
    ],
  },
  kijor: {
    tipp: 'Vom schmalen Weg bist du in den inneren Hof gekommen. Heilige Hände und Füße aus dem Kijor, bevor du zum Altar gehst.',
    punkte: [
      ['weise', 'Zwölf Hähne hat er, damit sich alle heiligen können, die mit dem Tamid beschäftigt sind.', 'Joma 3:10; Joma 37a'],
      ['weise', 'Er steht zwischen Ulam und Altar, etwas nach Süden.', 'Middot 3:6; Zurat Beit HaMikdasch 45'],
      ['annahme', 'Jecheskel nennt den Kijor nicht. Wir stellen ihn wie im Zweiten Tempel auf.'],
    ],
  },
  holz: {
    tipp: 'Rechts auf der Rampe hinauf. Bring Scheite für die große Maaracha im Osten des Altars.',
    punkte: [
      ['vers', 'Nach Süden führt die Rampe. Oben auf dem Altar ist der Ariel, zwölf mal zwölf Ellen.', 'Jecheskel 43:16–17'],
      ['weise', 'Zwölf Ellen von der Mitte nach jeder Seite, zusammen vierundzwanzig: So groß ist der Platz des Feuers.', 'Raschi zu Jecheskel 43:16; Middot 3:1'],
      ['tora', '»Das Feuer soll immer auf dem Altar brennen, es darf nicht verlöschen.«', 'Wajikra 6:6'],
      ['annahme', 'Kijor und Holz gehören in die Zeit vor Tagesanbruch. Das Bild zeigt den hellen Hof, damit du alles siehst.'],
    ],
  },
  traenken: {
    name: 'Das Lamm empfangen',
    kurz: 'Das Lamm',
    he: 'הִשְׁקוּ אֶת הַתָּמִיד',
    kapitel: ['Tamid: das Lamm', 'Am inneren Nordtor, in der Halle mit den Tischen'],
    tipp: 'In der Halle des inneren Nordtors wartet das Lamm. Gib ihm aus einem goldenen Becher zu trinken und prüf es noch einmal.',
    punkte: [
      ['vers', 'In der Halle des Tores stehen zwei Tische hier und zwei dort, für Ganzopfer, Sündopfer und Schuldopfer.', 'Jecheskel 40:39'],
      ['weise', 'Diese Halle ist heilig wie der innere Hof.', 'Raschi zu Jecheskel 40:39'],
      ['tora', 'Ein Lamm am Morgen und eines am Nachmittag, jeden Tag.', 'Bamidbar 28:3–4'],
      ['annahme', 'Dass ein Levi das Lamm bis hierher bringt. Im Zweiten Tempel holte man es aus der Kammer der Lämmer; eine solche Kammer nennt Jecheskel nicht.'],
    ],
  },
  platz: {
    name: 'Der Platz der Schechita',
    kurz: 'Platz im Norden',
    he: 'צָפוֹן לַמִּזְבֵּחַ',
    unterzeile: 'Zwischen Nordtor, Tischen und Haken',
    tipp: 'Du hast das Lamm hergeführt. Die Brüder nehmen es dir ab und warten, bis das große Tor des Heichal offen ist.',
    punkte: [
      ['vers', 'Am Tor sind Tische »für das Schlachten«, acht zusammen.', 'Jecheskel 40:39–41'],
      ['weise', 'Auf den Tischen oder neben ihnen? Radak liest »auf ihnen«, Metzudat David »bei ihnen«. So zeigen wir es: auf dem Boden neben den Tischen.', 'Radak zu Jecheskel 40:39; Metzudat David zu Jecheskel 40:39'],
      ['haus2', 'Das Ganzopfer schlachtet man im Norden, das Tamid am Morgen gegenüber der nordwestlichen Ecke des Altars.', 'Wajikra 1:11; Sewachim 5:4; Tamid 4:1'],
      ['vers', '»Ein Lamm im ersten Jahr, ohne Fehler, Morgen für Morgen.«', 'Jecheskel 46:13'],
      ['weise', 'Metzudat David und Malbim verstehen das als weiteres Lamm in den Tagen der Einweihung. Das Tamid der Tora am Morgen und am Nachmittag bleibt. Radak sieht darin eine Neuerung: nur noch am Morgen.', 'Metzudat David zu Jecheskel 46:13; Malbim zu Jecheskel 46:13; Radak zu Jecheskel 46:13'],
    ],
  },
  teni: {
    kapitel: ['Tamid: im Heichal', 'Den goldenen Altar und die Menora richten'],
    punkte: [
      ['vers', '»Sie kommen in mein Heiligtum und treten an meinen Tisch, um mir zu dienen.«', 'Jecheskel 44:16'],
      ['weise', 'Der goldene Altar steht zwischen Tisch und Menora, ein wenig nach Osten.', 'Zurat Beit HaMikdasch 55; Joma 33b'],
    ],
  },
  'fuenf-lampen': {
    unterzeile: 'Auf dem Stein mit drei Stufen',
    dabei: 'Alten Docht und Öl heraus, auswischen, neuer Docht, ein halber Log Öl. Zwei Lampen bleiben noch.',
    frage: null,
    punkte: [
      ['haus2', 'Den Kus mit Dochten und altem Öl lässt man auf der zweiten Stufe stehen.', 'Tamid 3:9'],
      ['weise', 'Man richtet erst fünf Lampen, dann geschieht ein anderer Dienst, dann die zwei übrigen: So bleibt der ganze Hof in Bewegung.', 'Rambam Temidin 3:16'],
      ['annahme', 'Unsere Menora steht von Norden nach Süden. Darüber sind die Weisen verschiedener Meinung.', 'Menachot 98b; Rambam Beit HaBechira 3:12'],
    ],
  },
  halten: {
    kapitel: ['Tamid: Schechita und Blut', 'Im Norden des Altars, dann an zwei Ecken'],
    tipp: 'Legt das Lamm neben die Tische, der Kopf nach Süden, das Gesicht nach Westen. Ihr, die ihr die Glieder tragen werdet, haltet es.',
    punkte: [
      ['vers', 'Vier Tische stehen an der Schulter des Tores, auf jeder Seite.', 'Jecheskel 40:40–41'],
      ['annahme', 'Ringe im Boden wie im Zweiten Tempel (Middot 3:5) nennt Jecheskel nicht. Wir zeigen nur den Platz.'],
    ],
  },
  schechita: {
    dabei: 'Neben dir steht schon, der das Blut empfängt. Das Messer lag auf dem Steintisch am Tor.',
    punkte: [
      ['vers', '»Darauf legen sie die Geräte, mit denen man das Ganzopfer schlachtet.«', 'Jecheskel 40:42'],
      ['vers', 'Nach Jecheskel schlachten die Leviim für das Volk.', 'Jecheskel 44:11'],
      ['weise', 'Die Schechita ist auch gültig, wenn sie kein Kohen macht. Vom Empfangen des Blutes an dienen nur Kohanim.', 'Sewachim 3:1; Radak zu Jecheskel 44:11'],
    ],
  },
  kabala: {
    punkte: [
      ['vers', 'Die Kohanim, die Söhne Zadoks, »treten vor mich, um mir Fett und Blut darzubringen«.', 'Jecheskel 44:15'],
      ['weise', 'Zadok war der erste Kohen Gadol in Schlomos Haus.', 'Raschi zu Jecheskel 44:15'],
    ],
  },
  nordost: {
    tipp: 'Trag das Blut an die Ecke und bleib unten auf dem Boden, der Kante gegenüber. Ein Wurf trifft beide Wände zugleich, Osten und Norden.',
    punkte: [
      ['vers', '»Um darauf Ganzopfer darzubringen und Blut darauf zu sprengen.«', 'Jecheskel 43:18'],
      ['weise', 'Der Altar steht in der Mitte des Hofes. Zweiunddreißig Ellen misst er unten, der Jesod ist zwei Ellen hoch.', 'Jecheskel 43:13–14; Middot 3:1; Zurat Beit HaMikdasch 42'],
      ['weise', 'Warum nicht im Südosten? Dort hat der Altar keinen Jesod.', 'Sewachim 53b; Zurat Beit HaMikdasch 42'],
    ],
  },
  suedwest: { punkte: [['weise', 'Zwischen Altar und Ulam gehst du hinüber. Hier geht nur, wer dient.', 'Kelim 1:9']] },
  rest: {
    dabei: 'Dort sind zwei Löcher wie feine Nasenlöcher. Durch sie fließt das Blut hinab.',
    punkte: [
      ['annahme', 'Im Zweiten Tempel lief es durch den Kanal zum Bach Kidron. Wohin es im künftigen Haus fließt, sagt Jecheskel nicht.'],
    ],
  },
  'zwei-lampen': {
    kapitel: ['Tamid: Lampen, Haken, Waschen', 'Bis alle Teile auf der Rampe liegen'],
    punkte: [
      ['weise', 'Die Mischna zählt die zwei Lampen erst vor dem Ketoret auf. Hier steht die Folge nach Abba Schaul und Rambam.', 'Tamid 6:1; Joma 33a; Rambam Temidin 6:3'],
    ],
  },
  hafschata: {
    tipp: 'Das Lamm hängt am untersten Haken. Zieh das Fell nach unten ab. Gebrochen wird nichts.',
    punkte: [
      ['vers', '»Und die Haken, eine Handbreit, ringsum befestigt.«', 'Jecheskel 40:43'],
      ['weise', 'Acht niedrige Säulen mit Zedernblöcken, darin eiserne Haken in drei Reihen: hoch für das Rind, tief für das Lamm.', 'Middot 3:5; Raschi zu Jecheskel 40:43; Zurat Beit HaMikdasch 34'],
    ],
  },
  nituach: {
    dabei: 'Jedes Teil wird nach seiner Ordnung abgetrennt und dem gegeben, der es gewonnen hat.',
    punkte: [['vers', '»Und auf die Tische kommt das Fleisch des Opfers.«', 'Jecheskel 40:43']],
  },
  abspuelen: {
    name: 'Das Ganzopfer abspülen',
    kurz: 'Abspülen',
    he: 'שָׁם יָדִיחוּ אֶת הָעֹלָה',
    unterzeile: 'In der Kammer am inneren Nordtor',
    tipp: 'Bring die Eingeweide in die Kammer am Tor und spül sie ab.',
    tat: 'Abspülen',
    dabei: 'Mindestens dreimal (Tamid 4:2).',
    punkte: [
      ['vers', '»Eine Kammer … dort spült man das Ganzopfer ab.«', 'Jecheskel 40:38'],
      ['weise', 'Eingeweide und Beine wäscht man mit Wasser, bevor alles auf den Altar kommt.', 'Wajikra 1:9'],
      ['haus2', 'Im Zweiten Tempel geschah das auf den Marmortischen zwischen den Säulen.', 'Tamid 4:2'],
      ['annahme', 'Das Becken. Wir zeigen das Spülen dort, wo Jecheskel die Kammer nennt.'],
    ],
  },
  rampe: {
    unterzeile: 'Neun Kohanim in einer Reihe',
    tipp: 'Du bist der Erste von neun. Leg Kopf und Bein auf die untere Hälfte der Rampe, im Westen, und salze sie.',
    dabei: 'Nach dir legen die anderen acht ihren Teil hin. Dann lesen alle das Schma.',
    punkte: [
      ['vers', '»Die Kohanim werfen Salz darauf und bringen sie als Ganzopfer dar.«', 'Jecheskel 43:24'],
      ['haus2', 'Alle gehen danach in die Kammer aus behauenem Stein und lesen das Schma.', 'Tamid 4:3; 5:1'],
      ['annahme', 'Diese Kammer nennt Jecheskel nicht. Darum zeigen wir den Gang dorthin nicht.'],
    ],
  },
  kohlen: {
    kapitel: ['Tamid: das Ketoret', 'Glut vom Altar, das Räucherwerk im Heichal'],
    punkte: [['weise', 'Die zweite Maaracha liegt im Südwesten. Ihre Glut ist für das Ketoret.', 'Tamid 2:5; Rambam Temidin 2:4–5']],
  },
  umfuellen: { punkte: [] },
  glut: { punkte: [['tora', 'Auf dem goldenen Altar räuchert man jeden Morgen, wenn man die Lampen richtet.', 'Schemot 30:7']] },
  ketoret: {
    punkte: [
      ['tora', '»Morgen für Morgen, wenn er die Lampen richtet, soll er es in Rauch aufgehen lassen.«', 'Schemot 30:7'],
      ['weise', 'Der Rauch steigt gerade auf wie ein Stab.', 'Joma 53a'],
    ],
  },
  verneigen: { punkte: [] },
  segen: {
    kapitel: ['Tamid: Segen, Feuer, Lied', 'Von den Stufen des Ulam bis zum Ende des Dienstes'],
    unterzeile: 'Auf den Stufen des Ulam',
    punkte: [
      ['tora', '»So sollt ihr die Kinder Israel segnen.«', 'Bamidbar 6:23'],
      ['weise', 'Israel steht im Osten des Hofes auf seinem Platz, siebzehn Ellen tief.', 'Zurat Beit HaMikdasch 26'],
    ],
  },
  feuer: {
    tipp: 'Nimm Kopf und Bein von der Rampe und trag sie auf den Altar.',
    punkte: [
      ['tora', '»… und der Kohen lässt das Ganze auf dem Altar in Rauch aufgehen.«', 'Wajikra 1:9'],
      ['weise', 'Die Hörner sind nach oben gewandt, vier an der Zahl.', 'Jecheskel 43:15'],
    ],
  },
  wein: {
    dabei: 'Du beugst dich, der Segan schwenkt das Tuch, das Becken schlägt, und die Leviim beginnen zu singen.',
    klang: ['tekiot', 0.6, [-11.6, 39, 10]],
    punkte: [
      ['haus2', 'Zwei Kohanim blasen dazu: Tekia, Terua, Tekia.', 'Tamid 7:3'],
      ['annahme', 'Dass die Bläser hier unten neben der Rampe stehen. Im Zweiten Tempel standen sie auf dem Tisch für die Fette.'],
    ],
  },
  lied: {
    unterzeile: 'Vor dem Duchan der Leviim',
    tipp: 'Zwölf Leviim stehen auf dem Duchan. Sie sind am Ende eines Abschnitts. Blas mit dem Zweiten die Tekia.',
    klang: ['tekia', 0.7, [20.5, 4, 10.5]],
    punkte: [
      ['haus2', 'Wenigstens zwölf Leviim stehen auf dem Duchan, mit neun Kinnorot, zwei Newalim und einem Zimbel.', 'Arachin 2:3–6'],
      ['haus2', 'Jeder Tag hat seinen Psalm: 24, 48, 82, 94, 81, 93 und am Schabbat 92.', 'Tamid 7:4'],
      ['weise', 'Der Duchan liegt zwischen dem Platz Israels und dem der Kohanim.', 'Middot 2:6; Zurat Beit HaMikdasch 26'],
      ['haus2', '»Ein Lied für die Zukunft, für den Tag, der ganz Schabbat ist.«', 'Tamid 7:4'],
      ['annahme', 'Den Gesang geben wir nicht wieder. Du hörst nur die Trompeten.'],
    ],
  },
};
export const DIENSTBLICKE = SCHRITTE.map((s) => {
  const t = TAMID.find((q) => q.id === s.id),
    k = KARTEN[s.id],
    [x, y, fest] = welt(s.steht),
    nachbar = (n) => {
      const q = SCHRITTE[n];
      return q && { id: 'tamid-' + q.id, name: KARTEN[q.id].kurz ?? KARTEN[q.id].name ?? TAMID.find((a) => a.id === q.id).titel }; // prettier-ignore
    };
  const aus = {
    gruppe: GRUPPE,
    name: t?.titel,
    he: t?.he,
    unterzeile: `Schritt ${s.nr + 1} von ${SCHRITTE.length}`,
    tipp: t?.text,
    tat: s.dauer ? t?.tat : null,
    dabei: t?.dabei,
    frage: t?.frage ?? null,
    ...k,
    id: 'tamid-' + s.id,
    // Die Mischna zuerst, dann was das künftige Haus dazu sagt
    punkte: [...(t ? [['haus2', k.dabei && k.dabei !== t.dabei ? t.text : t.dabei, t.quelle]] : []), ...k.punkte],
    dienst: { nr: s.nr, fuss: { x, y, w: s.w, neigung: s.neigung, fest }, zug: s.zug.map(welt) },
    weiter: nachbar(s.nr + 1),
    zurueck: nachbar(s.nr - 1),
    ...(s.nr === SCHRITTE.length - 1 && { schluss: 'Das Tamid am Morgen ist dargebracht. Am Nachmittag folgt das zweite.', vonvorn: 'tamid-kleider' }), // prettier-ignore
    hinaus: ['Hinaus in den Hof', 'innenhof'],
  };
  return aus;
});
