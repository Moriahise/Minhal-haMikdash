// Drei Dienste zum Mittun neben dem Tamid am Morgen (tamid.js): das Ketoret am Morgen, das Tamid und das Ketoret am
// Nachmittag. Handgriffe, die am Nachmittag dieselben sind, kommen aus tamid.js; hier steht, was anders ist: »In der Ordnung
// des Morgens tut man es auch am Nachmittag, außer Terumat HaDeschen, dem Ordnen der Maarachot und den Losen« (Rambam,
// Temidin 6:11). Für das Ketoret lost man am Nachmittag neu (Joma 26a; Rambam, Temidin 4:8).
import { SCHRITTE as MORGEN } from './tamid.js';

/** Ein Schritt aus tamid.js mit Änderungen; texte(tag) = was am heutigen Tag anders lautet */
function wie(id, { texte, ...neu } = {}) {
  const { schabbat, ...alt } = MORGEN.find((s) => s.id === id),
    s = { ...alt, ...neu };
  if (s.frage) delete s.tat;
  return { ...s, texte: (tag) => ({ ...(tag.schabbat ? schabbat : null), ...texte?.(tag) }) };
}
const NEU = 'einer der Neuen',
  RAEUCHERT = 'der das Ketoret darbringt';

// ---------- Ketoret am Morgen ----------
export const KETORET_MORGEN = {
  KAPITEL: [
    { nr: 1, name: 'Der goldene Altar', he: 'מִזְבַּח הַזָּהָב', stelle: 'Tamid 3:9; Rambam, Temidin 3:4' },
    { nr: 2, name: 'Los und Glut', he: 'פַּיִס וּמַחְתָּה', stelle: 'Tamid 5:2; 5:5' },
    { nr: 3, name: 'Der Zug ins Haus', he: 'הֵחֵלּוּ עוֹלִים', stelle: 'Tamid 5:4–6:1' },
    { nr: 4, name: 'Das Ketoret', he: 'קְטֹרֶת סַמִּים', stelle: 'Tamid 6:2–3; Rambam, Temidin 3:7–9' },
    { nr: 5, name: 'Mit dem Gerät zum Segen', he: 'חֲמִשָּׁה כֵלִים בְּיָדָם', stelle: 'Tamid 7:2' },
  ],
  SCHRITTE: [
    wie('teni', { kapitel: 1 }),
    wie('los-ketoret', { kapitel: 2, als: NEU }),
    wie('kohlen', { kapitel: 2 }),
    wie('umfuellen', { kapitel: 2 }),
    wie('kaf', {
      kapitel: 3,
      dabei: 'Fünfzig Dinar wiegt das Ketoret des Morgens, ebenso viel das des Nachmittags.',
      quelle: 'Tamid 5:4; Rambam, Temidin 3:2; 3:4',
    }),
    wie('magrefa', { kapitel: 3 }),
    wie('teni-holen', { kapitel: 3 }),
    wie('kus-holen', { kapitel: 3 }),
    wie('glut', { kapitel: 4 }),
    {
      id: 'basach',
      kapitel: 4,
      titel: 'Der Freund nimmt den Basach',
      he: 'נוֹתְנוֹ לְאוֹהֲבוֹ',
      wer: 3484,
      als: 'der Freund dessen, der das Ketoret darbringt',
      um: ['^Haktarat Ketoret', 50],
      bei: { clip: 'Prostrate', halt: -9 },
      vor: 5,
      dauer: 8,
      schau: [81.4, 67.3, 24],
      geraet: 'kaf',
      text: 'Er nimmt den Basach aus dem Kaf und gibt ihn dir, seinem Freund oder Verwandten.',
      tat: 'Den Basach halten',
      dabei:
        'Ist etwas in den Kaf gefallen, gibst du es ihm in die Hände zurück. Dann wirfst du dich nieder und gehst.',
      spruch: 'הָיָה נוֹטֵל אֶת הַבָּזֵךְ מִתּוֹךְ הַכַּף, וְנוֹתְנוֹ לְאוֹהֲבוֹ אוֹ לִקְרוֹבוֹ',
      quelle: 'Tamid 6:3; Rambam, Temidin 3:7',
    },
    wie('ketoret', { kapitel: 4 }),
    wie('verneigen', { kapitel: 4 }),
    {
      id: 'stufen',
      kapitel: 5,
      titel: 'Bei den fünf mit den Geräten',
      he: 'לִדְרוֹם אֲחֵיהֶם הַכֹּהֲנִים',
      wer: 3480,
      als: RAEUCHERT,
      um: ['Birkat Kohanim auf', 10],
      bei: { i: -2, halt: 4 },
      vor: 5,
      dauer: 16,
      neige: 0,
      geraet: 'kaf_leer',
      text: 'Ihr fünf steht auf den Stufen des Ulam, im Süden eurer Brüder, jeder mit seinem Gerät: Teni, Kus, Machta, Basach und Kaf.',
      tat: 'Beim Segen stehen',
      dabei: 'Das Ketoret des Morgens ist dargebracht. Jetzt segnen die Kohanim das Volk mit einem einzigen Segen.',
      spruch: 'עָמְדוּ הָרִאשׁוֹנִים לִדְרוֹם אֲחֵיהֶם הַכֹּהֲנִים, וַחֲמִשָּׁה כֵּלִים בְּיָדָם',
      quelle: 'Tamid 7:2; Rambam, Temidin 6:5',
    },
  ],
  SCHLUSS: {
    text: 'Das Ketoret des Morgens ist dargebracht.',
    he: 'וְהִקְטִיר עָלָיו אַהֲרֹן קְטֹרֶת סַמִּים בַּבֹּקֶר בַּבֹּקֶר בְּהֵיטִיבוֹ אֶת הַנֵּרֹת יַקְטִירֶנָּה',
    de: 'Aharon räuchere darauf Ketoret aus Spezereien, Morgen für Morgen; wenn er die Lampen richtet, räuchere er es.',
    quelle: 'Schemot 30:7',
  },
};

// ---------- Tamid am Nachmittag ----------
const N = 'Tamid · Nachmittag',
  D = 'Darbringung · Nachmittag',
  A = 'Ketoret & Menora',
  OST = 23, // so weit liegt der zweite Ring des Nachmittags östlich von dem des Morgens
  ostwaerts = (id) => MORGEN.find((s) => s.id === id).schau.map((v, i) => v + (i ? 0 : OST)),
  AM_HAKEN = { platz: [163, 13], schau: [163, 10.5, 18.1] };
/** Wann es geschächtet und wann es dargebracht wird (Pessachim 5:1; Rambam, Temidin 1:5) */
const stunden = ({ feste, wochentag }) =>
  !feste.has('erevpesach')
    ? ['achteinhalb', 'neuneinhalb']
    : wochentag === 5
      ? ['sechseinhalb', 'siebeneinhalb']
      : ['siebeneinhalb', 'achteinhalb'];

export const TAMID_NACHMITTAG = {
  KAPITEL: [
    { nr: 1, name: 'Das Lamm', he: 'הַכֶּבֶשׂ הַשֵּׁנִי', stelle: 'Bamidbar 28:4; Rambam, Temidin 1:9–11' },
    { nr: 2, name: 'Schechita und Blutdienst', he: 'שְׁחִיטָה וּזְרִיקָה', stelle: 'Tamid 4:1; Pessachim 5:1' },
    { nr: 3, name: 'Zerlegen und salzen', he: 'הֶפְשֵׁט וְנִתּוּחַ', stelle: 'Tamid 4:2–3' },
    { nr: 4, name: 'Holz und Feuer', he: 'שְׁנֵי גִזְרֵי עֵצִים', stelle: 'Joma 2:5; Rambam, Temidin 2:2–3' },
    { nr: 5, name: 'Wein und Lied', he: 'נְסָכִים וְשִׁיר', stelle: 'Joma 3:5; Tamid 7:3–4' },
  ],
  SCHRITTE: [
    wie('lamm', {
      kapitel: 1,
      um: [N, -280],
      text: 'Wer am Morgen einen Dienst gewonnen hat, tut ihn auch am Nachmittag. Du hast geschächtet; nun holst du das zweite Lamm aus der Lischkat HaTla’im.',
      dabei: 'Mindestens sechs geprüfte Lämmer stehen dort immer bereit.',
      spruch: 'אֶת הַכֶּבֶשׂ אֶחָד תַּעֲשֶׂה בַבֹּקֶר וְאֵת הַכֶּבֶשׂ הַשֵּׁנִי תַּעֲשֶׂה בֵּין הָעַרְבָּיִם',
      de: 'Das eine Lamm bereite am Morgen, und das zweite Lamm bereite gegen Abend.',
      quelle: 'Bamidbar 28:4; Joma 26a; Rambam, Temidin 1:9; 4:8',
      texte: ({ schabbat }) =>
        schabbat
          ? {
              text: 'Am Schabbat wechselt die Wache: Am Nachmittag dient die neue, und sie hat eigene Lose. Du hast gewonnen und holst das zweite Lamm aus der Lischkat HaTla’im.',
              quelle: 'Bamidbar 28:4; Joma 26a; Rambam, Temidin 1:9; 4:9',
            }
          : null,
    }),
    wie('traenken', {
      kapitel: 1,
      um: [N, -280],
      text: 'Gib dem Lamm aus dem goldenen Becher zu trinken, und prüft es noch einmal, ehe es geschächtet wird.',
      spruch: 'כְּמַעֲשֵׂה תָּמִיד שֶׁל שַׁחַר כָּךְ מַעֲשֵׂה תָּמִיד שֶׁל בֵּין הָעַרְבַּיִם',
      de: 'Wie man das Tamid des Morgens bereitet, so bereitet man auch das Tamid des Nachmittags.',
      quelle: 'Rambam, Temidin 1:9–10; Tamid 3:4',
    }),
    wie('halten', {
      kapitel: 2,
      um: [N, -20],
      schau: ostwaerts('halten'),
      text: 'Ihr haltet das Lamm am zweiten Ring, der Kopf nach Süden, das Gesicht nach Westen.',
      dabei: 'Am Morgen liegt es im Nordwesten, am Nachmittag im Nordosten: beide Male der Sonne gegenüber.',
      spruch: 'שֶׁל בֵּין הָעַרְבַּיִם הָיָה נִשְׁחָט עַל קֶרֶן מִזְרָחִית צְפוֹנִית, עַל טַבַּעַת שְׁנִיָּה',
      quelle: 'Tamid 4:1; Rambam, Temidin 1:10–11',
      frage: {
        text: 'An welcher Ecke schächtet man am Nachmittag?',
        wahl: ['Nordwest, wie am Morgen', 'Nordost'],
        richtig: 1,
        falsch: 'Am Nachmittag steht die Sonne im Westen. Darum schächtet man im Nordosten, der Sonne gegenüber.',
        quelle: 'Tamid 4:1; Rambam, Temidin 1:11',
      },
    }),
    wie('schechita', {
      kapitel: 2,
      um: [N, -20],
      schau: ostwaerts('schechita'),
      spruch: 'תָּמִיד נִשְׁחָט בִּשְׁמוֹנֶה וּמֶחֱצָה וְקָרֵב בְּתֵשַׁע וּמֶחֱצָה',
      dabei: 'Nach dem Tamid des Nachmittags schächtet man kein Korban mehr, außer dem Pessach.',
      quelle: 'Pessachim 5:1; Tamid 4:1; Rambam, Temidin 1:3–5',
      texte: (tag) => {
        const [ab, kommt] = stunden(tag);
        return {
          text: `Du stehst im Osten, das Gesicht nach Westen. Um ${ab} Stunden des Tages wird es geschächtet, um ${kommt} dargebracht.`,
          ...(tag.feste.has('erevpesach')
            ? { dabei: 'Heute ist es früher als sonst, damit nachher Zeit für alle Pessach-Opfer bleibt.' }
            : null),
        };
      },
    }),
    wie('kabala', { kapitel: 2, um: [N, -20], schau: ostwaerts('kabala') }),
    wie('holacha', { kapitel: 2, um: [N, 10] }),
    wie('nordost', { kapitel: 2, um: [N, 10] }),
    wie('suedwest', { kapitel: 2, um: [N, 10] }),
    wie('rest', { kapitel: 2, um: [N, 10] }),
    wie('hafschata', { kapitel: 3, um: [N, 60], ...AM_HAKEN }),
    wie('nituach', { kapitel: 3, um: [N, 60], ...AM_HAKEN }),
    wie('reihe', { kapitel: 3, um: [N, 60] }),
    wie('rampe', {
      kapitel: 3,
      um: [N, 60],
      dabei:
        'Am Morgen folgen jetzt Schma und Ketoret. Am Nachmittag geht es gleich weiter: Das Ketoret kommt erst nach den Gliedern.',
      quelle: 'Tamid 4:3; Wajikra 2:13; Joma 3:5',
    }),
    {
      id: 'gezirim',
      kapitel: 4,
      titel: 'Zwei Scheite, zwei Kohanim',
      he: 'שְׁנֵי גִזְרֵי עֵצִים',
      wer: 3588,
      als: 'einer der zwei mit den Scheiten',
      um: [D, -70],
      bei: { clip: 'Work', k: 1 },
      vor: 9,
      dauer: 6,
      schau: [155, 74, 28.4],
      geraet: 'gezir',
      text: 'Elf dienen am Nachmittag: neun wie am Morgen, und ihr beide, jeder mit einem Scheit für die große Maaracha.',
      spruch: 'בֵּין הָעַרְבַּיִם — בְּאַחַד עָשָׂר: הוּא עַצְמוֹ בְּתִשְׁעָה, וּשְׁנַיִם בְּיָדָם שְׁנֵי גִּזְרֵי עֵצִים',
      dabei: '»Sie sollen Holz auf dem Feuer ordnen«: Mehrzahl, also zwei Kohanim.',
      quelle: 'Joma 2:5; 26b; Wajikra 1:7; Rambam, Temidin 2:2–3',
      frage: {
        text: 'Wer bringt am Morgen die zwei Scheite?',
        wahl: ['Ein Kohen beide', 'Auch dann zwei'],
        richtig: 0,
        falsch:
          'Vom Morgen heißt es »der Kohen lege Holz darauf«: ein einziger. Zwei Kohanim sind es nur am Nachmittag.',
        quelle: 'Wajikra 6:5; Joma 26b; Rambam, Temidin 2:3',
      },
    },
    wie('feuer', {
      kapitel: 4,
      um: [D, 8],
      dabei:
        'Nach dir kommen die anderen Glieder, Mehl und die zweite Hälfte der Chawitin. Sie brennen die ganze Nacht.',
      quelle: 'Tamid 7:3; Joma 2:5; Rambam, Temidin 1:6; 3:18',
    }),
    wie('tekia', {
      kapitel: 5,
      um: [A, 60],
      text: 'Das Ketoret ist dargebracht, die Lampen brennen. Jetzt folgt der Wein. Ihr zwei steht mit silbernen Trompeten auf dem Marmortisch.',
      dabei: 'Am Morgen liegt das Ketoret zwischen Blut und Gliedern, am Nachmittag zwischen Gliedern und Wein.',
      spruch: 'שֶׁל בֵּין הָעַרְבַּיִם — בֵּין אֵבָרִים לַנְּסָכִים',
      quelle: 'Joma 3:5; Tamid 7:3; Bamidbar 10:10',
    }),
    wie('wein', { kapitel: 5, um: [A, 60] }),
    wie('lied', { kapitel: 5, um: [A, 60] }),
  ],
  SCHLUSS: {
    text: 'Das Tamid des Nachmittags ist dargebracht.',
    he: 'וְאֵת הַכֶּבֶשׂ הַשֵּׁנִי תַּעֲשֶׂה בֵּין הָעַרְבָּיִם כְּמִנְחַת הַבֹּקֶר וּכְנִסְכּוֹ תַּעֲשֶׂה',
    de: 'Und das zweite Lamm bereite gegen Abend; wie die Mincha des Morgens und seinen Guss bereite es.',
    quelle: 'Bamidbar 28:8',
  },
};

// ---------- Ketoret am Nachmittag ----------
export const KETORET_NACHMITTAG = {
  KAPITEL: [
    { nr: 1, name: 'Neues Los', he: 'פַּיִס אַחֵר בֵּין הָעַרְבַּיִם', stelle: 'Joma 26a; Rambam, Temidin 4:8' },
    { nr: 2, name: 'Altar und Glut', he: 'דִּשּׁוּן וּמַחְתָּה', stelle: 'Rambam, Temidin 3:4–5; 6:11' },
    { nr: 3, name: 'Der Zug ins Haus', he: 'הֵחֵלּוּ עוֹלִים', stelle: 'Tamid 5:4–6:1' },
    { nr: 4, name: 'Das Ketoret', he: 'קְטֹרֶת תָּמִיד', stelle: 'Schemot 30:8; Tamid 6:2–3' },
    { nr: 5, name: 'Die Lampen für die Nacht', he: 'הַדְלָקַת הַנֵּרוֹת', stelle: 'Schemot 27:21; Rambam, Temidin 3:10–12' },
  ],
  SCHRITTE: [
    wie('los-ketoret', {
      kapitel: 1,
      als: NEU,
      um: [N, 0],
      titel: 'Ein neues Los für den Nachmittag',
      text: 'Für das Tamid lost man nicht noch einmal. Nur für das Ketoret ruft der Memune wieder die, die es noch nie dargebracht haben.',
      dabei: 'Das Los trifft dich. Haben alle schon einmal geräuchert, bringt es der dar, der am Morgen gewonnen hat.',
      spruch: 'חוּץ מִן הַקְּטֹרֶת, שֶׁהֵן מְפִיסִין לָהּ פַּיִס אַחֵר בֵּין הָעַרְבַּיִם',
      de: 'Außer dem Ketoret: Dafür lost man am Nachmittag ein weiteres Mal.',
      quelle: 'Joma 26a; Rambam, Temidin 4:8',
      annahme: 'Uhrzeit des Loses; Rambam, Temidin 6:11 nennt am Nachmittag keine Lose, 4:8 nimmt das Ketoret aus.',
      texte: ({ schabbat }) =>
        schabbat
          ? {
              text: 'Am Nachmittag des Schabbat dient die neue Wache und hat eigene Lose. Für das Ketoret ruft der Memune die, die es noch nie dargebracht haben.',
              quelle: 'Joma 26a; Rambam, Temidin 4:8–9',
            }
          : null,
    }),
    wie('teni', {
      kapitel: 2,
      um: [N, 0],
      text: 'Stell den goldenen Teni vor dich hin und nimm die Asche des Morgens mit beiden Händen aus dem goldenen Altar.',
      spruch: 'מַנִּיחַ הַטֶּנִי בָּאָרֶץ לְפָנָיו וְחוֹפֵן בְּיָדָיו הָאֵפֶר וְהַפֶּחָם שֶׁבְּתוֹךְ הַמִּזְבֵּחַ',
      quelle: 'Rambam, Temidin 3:4; 6:11',
      annahme: 'Am Nachmittag wie am Morgen, weil Rambam das Entaschen des goldenen Altars nicht ausnimmt.',
    }),
    wie('kohlen', { kapitel: 2, um: [A, 0] }),
    wie('umfuellen', { kapitel: 2, um: [A, 0] }),
    wie('kaf', {
      kapitel: 3,
      um: [A, 0],
      text: 'Du trägst den Kaf mit dem Basach, gehäuft voll mit Ketoret. Fünfzig Dinar sind es für den Nachmittag.',
      dabei: 'Mit den fünfzig vom Morgen sind es hundert Dinar am Tag, eine Mine.',
      spruch: 'מִשְׁקַל מֵאָה דִּינָרִין. חֲמִשִּׁים בַּבֹּקֶר וַחֲמִשִּׁים בֵּין הָעַרְבַּיִם',
      quelle: 'Rambam, Temidin 3:2; Tamid 5:4',
      frage: {
        text: 'Wann bringst du es dar?',
        wahl: ['Zwischen Blut und Gliedern', 'Zwischen Gliedern und Wein'],
        richtig: 1,
        falsch: 'So ist es am Morgen. Am Nachmittag kommt das Ketoret nach den Gliedern und vor dem Weinguss.',
        quelle: 'Joma 3:5; 34a',
      },
    }),
    wie('magrefa', { kapitel: 3, um: [A, 0] }),
    wie('teni-holen', {
      kapitel: 3,
      um: [A, 0],
      text: 'Ihr steigt die Stufen des Ulam hinauf. Du gehst voran und nimmst den Teni, den du stehen gelassen hast.',
      quelle: 'Tamid 6:1; Rambam, Temidin 3:7; 6:11',
    }),
    wie('glut', { kapitel: 4, um: [A, 68] }),
    wie('ketoret', { kapitel: 4, um: [A, 68] }),
    wie('verneigen', {
      kapitel: 4,
      um: [A, 68],
      dabei:
        'Erst wenn du draußen bist, dürfen die anderen wieder zwischen Ulam und Altar. Den Segen der Kohanim gibt es hier am Nachmittag nur an Fasttagen.',
      quelle: 'Tamid 6:3; Rambam, Temidin 3:3; 3:9; Taanit 4:1',
    }),
    {
      id: 'lampen-abend',
      kapitel: 5,
      titel: 'Die Lampen entzünden',
      he: 'לְהַעֲלֹת נֵר תָּמִיד',
      wer: 3483,
      als: 'der die Menora richtet',
      um: [A, 200],
      bei: { clip: 'Work' },
      vor: 9,
      dauer: 20,
      schau: [76, 75, 25],
      geraet: 'oelkrug',
      text: 'Nach dem Ketoret kommen die Lampen. Jede bekommt einen neuen Docht und ein halbes Log Öl, genug vom Abend bis zum Morgen.',
      dabei: 'Vom Ner Maarawi, der den ganzen Tag gebrannt hat, nimmst du das Feuer für die übrigen.',
      spruch: 'וּבְהַעֲלֹת אַהֲרֹן אֶת הַנֵּרֹת בֵּין הָעַרְבַּיִם יַקְטִירֶנָּה',
      de: 'Und wenn Aharon die Lampen gegen Abend aufsteigen lässt, räuchere er es.',
      quelle: 'Schemot 30:8; Pessachim 59a; Tamid 6:1; Rambam, Temidin 3:11–12',
      frage: {
        text: 'Woran entzündest du die Menora?',
        wahl: ['Am Ner Maarawi', 'An einer Fackel aus dem Hof'],
        richtig: 0,
        falsch:
          'Der Ner Maarawi hat den ganzen Tag gebrannt, damit man an ihm entzündet. Nur wenn er erloschen ist, holt man Feuer vom äußeren Altar.',
        quelle: 'Tamid 6:1; Rambam, Temidin 3:13',
      },
    },
  ],
  SCHLUSS: {
    text: 'Das Ketoret des Nachmittags ist dargebracht, und die Lampen brennen für die Nacht.',
    he: 'קְטֹרֶת תָּמִיד לִפְנֵי ה׳ לְדֹרֹתֵיכֶם',
    de: 'Beständiges Ketoret vor G-tt für eure Geschlechter.',
    quelle: 'Schemot 30:8',
  },
};
