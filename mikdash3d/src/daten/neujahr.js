// Zwei Dienste zum Mittun an Rosch HaSchana: der Mussaf des Tages, der auf den von Rosch Chodesch folgt, und das Schofar
// zwischen den zwei silbernen Trompeten. Reine Daten, aufgebaut wie daten/schawuot.js. Bei jedem Schritt nimmt man den Platz
// dessen ein, der ihn an diesem Tag tut (mikdash/mussaf.js, mikdash/neujahr.js).
// ANNAHME sind Wege, Plätze, wer das Schofar bläst und das Tempo; belegt sind Reihenfolge und Handgriff, wo eine Quelle steht.
import { MUSSAF_ROSCH } from './mussaf.js';

const SCHOFAR = '^Tekiat Schofar',
  VOLK = [262, 67.5, 9.5];

// ---------- Der Mussaf ----------
const ANDERS = {
  'horn-suedost': {
    wer: 7301,
    text: 'Der Mussaf von Rosch Chodesch ist im Feuer. Nun kommt der des Tages, mit einem eigenen Bock. Du bist mit seinem Blut auf den Sowew gestiegen.',
    quelle: 'Sewachim 10:1–2; 5:3; Bamidbar 29:5–6; Rambam, Temidin 9:1',
    frage: {
      text: 'Welcher Mussaf ging voran?',
      wahl: ['Der von Rosch Chodesch', 'Der von Rosch HaSchana'],
      richtig: 0,
      falsch: 'Was häufiger kommt, geht vor: »Die Mussafim von Rosch Chodesch gehen denen von Rosch HaSchana voran.«',
      quelle: 'Sewachim 10:1; Rambam, Temidin 9:2',
    },
    texte: ({ schabbat }) =>
      schabbat
        ? {
            text: 'Heute sind es drei Mussafim. Der des Schabbat und der von Rosch Chodesch sind im Feuer, nun kommt der des Tages. Du bist mit dem Blut seines Bocks auf den Sowew gestiegen.',
          }
        : null,
  },
  'horn-nordost': { wer: 7301 },
  'horn-nordwest': { wer: 7301, dabei: 'Unten hat man inzwischen den Stier an den Ring geführt.' },
  'horn-suedwest': { wer: 7301 },
  nordost: {
    wer: 7307,
    titel: 'Das Blut des Stiers',
    text: 'Heute ist es ein einziger Stier, dann der Widder und sieben Lämmer. Du stehst unten an der Ecke im Nordosten.',
    dabei: 'Zwei Gaben, die vier sind, wie bei jeder Ola.',
    spruch: 'פַּר בֶּן בָּקָר אֶחָד אַיִל אֶחָד כְּבָשִׂים בְּנֵי שָׁנָה שִׁבְעָה תְּמִימִם',
    quelle: 'Bamidbar 29:2; Sewachim 5:4; Rambam, Temidin 9:1',
    annahme: undefined,
  },
  hafschata: { wer: 7308 },
  schechita: {
    wer: 7324,
    titel: 'Das zweite der sieben Lämmer',
    schau: [146.7, 37.75, 16.55],
    text: 'Nach dem Widder sieben Lämmer, eines nach dem anderen, alle im Norden. Das erste schächtet ein anderer Kohen, dieses du.',
    dabei: 'Mit den sieben von Rosch Chodesch sind es vierzehn Lämmer, und die beiden des Tamid kommen dazu.',
    texte: ({ schabbat }) =>
      schabbat
        ? { dabei: 'Mit den sieben von Rosch Chodesch, den zweien des Schabbat und denen des Tamid sind es achtzehn.' }
        : null,
    spruch: 'מִלְּבַד עֹלַת הַחֹדֶשׁ וּמִנְחָתָהּ וְעֹלַת הַתָּמִיד וּמִנְחָתָהּ',
    quelle: 'Bamidbar 29:2; 29:6; Sewachim 5:4',
    annahme: undefined,
  },
  oben: {
    id: 'rampe',
    titel: 'Auf die Rampe',
    he: 'בְּמִזְרָחוֹ',
    wer: 7400,
    schau: [156.2, 108.2, 20.4],
    vor: 6,
    text: 'Siebenundsechzig bringen die Glieder: achtzehn für den Stier, sieben für den Widder, zweiundvierzig für die Lämmer.',
    dabei: 'So nach dem Rambam. In der Mischna liegt der Mussaf im Westen und das Tamid im Osten.',
    spruch: 'וְשֶׁל מוּסָפִין הָיוּ נוֹתְנִין אוֹתָן מֵחֲצִי כֶּבֶשׁ וּלְמַטָּה בְּמִזְרָחוֹ',
    quelle: 'Rambam, Temidin 6:3; Joma 2:5–7; Schekalim 8:8; Wajikra 2:13',
    frage: {
      text: 'Vorhin lagen Glieder oben zwischen den Hörnern. Auch diese?',
      wahl: ['Ja, es ist derselbe Tag', 'Nein, sie kommen auf die Rampe'],
      richtig: 1,
      falsch: 'Oben liegt nur der Mussaf von Rosch Chodesch, damit alle vom neuen Monat erfahren.',
      quelle: 'Rambam, Temidin 6:3',
    },
  },
  feuer: {
    wer: 7505,
    text: 'Die Glieder sind gesalzen. Du nimmst eines nach dem anderen und wirfst es auf die große Maaracha.',
    dabei: 'Vierundzwanzig arbeiten zugleich, bis die Rampe leer ist.',
  },
  emurim: { wer: 7526 },
  mehl: {
    wer: 7530,
    text: 'Drei Zehntel für den Stier, zwei für den Widder, eines für jedes Lamm. Der Bock hat keines, denn er ist eine Chatat.',
    dabei:
      'Zwölf Kohanim tragen es herauf: drei für den Stier, zwei für den Widder, einer je Lamm. Salz ja, Lewona nein.',
    spruch: 'וּמִנְחָתָם סֹלֶת בְּלוּלָה בַשָּׁמֶן שְׁלֹשָׁה עֶשְׂרֹנִים לַפָּר שְׁנֵי עֶשְׂרֹנִים לָאָיִל',
    quelle: 'Bamidbar 29:3–4; Rambam, Maasse HaKorbanot 2:1–4; Joma 2:5–7',
  },
  wein: {
    spruch: 'הַרְנִינוּ לֵאלֹקִים עוּזֵּנוּ הָרִיעוּ לֵאלֹקֵי יַעֲקֹב',
    quelle: 'Rosch HaSchana 30b; Rambam, Temidin 6:9; Klei HaMikdasch 7:5; Maasse HaKorbanot 2:4',
    texte: ({ schabbat, wochentag }) => ({
      wer: schabbat ? 6667 : 6665,
      text: schabbat
        ? 'Der Wein aller drei Mussafim fließt nacheinander. Siebzehn Krüge sind geleert; du bist der Erste mit dem Wein des Tages.'
        : 'Der Wein beider Mussafim fließt nacheinander. Fünfzehn Krüge sind geleert; du bist der Erste mit dem Wein des Tages.',
      dabei:
        wochentag === 4
          ? 'Neun Töne für alle zusammen. Zum Lied des Donnerstags singt man heute nur ab Vers 7, damit Psalm 81 zum Mussaf nicht doppelt kommt.'
          : 'Neun Töne für alle Mussafim zusammen, und dazu singen die Levi’im Psalm 81.',
    }),
    annahme: 'dass man den Wein aller Mussafim zu einem Lied gießt',
  },
};
export const MUSSAF_NEUJAHR = {
  KAPITEL: [
    { nr: 1, name: 'Der Bock, eine Chatat', he: 'שְׂעִיר עִזִּים אֶחָד חַטָּאת', stelle: 'Bamidbar 29:5; Sewachim 10:1–2' },
    { nr: 2, name: 'Ein Stier, ein Widder, sieben Lämmer', he: 'פַּר אַיִל וּכְבָשִׂים', stelle: 'Bamidbar 29:2; Rambam, Temidin 9:1' }, // prettier-ignore
    { nr: 3, name: 'Rampe und Feuer', he: 'הַכֶּבֶשׁ וְהָאֵשׁ', stelle: 'Rambam, Temidin 6:3; Schekalim 8:8' },
    { nr: 4, name: 'Mehl und Wein', he: 'נְסָכִים', stelle: 'Bamidbar 29:3–6; Rosch HaSchana 30b' },
  ],
  // Er beginnt erst, wenn der Mussaf von Rosch Chodesch im Feuer ist; so weit voraus wird gesucht.
  SCHRITTE: MUSSAF_ROSCH.SCHRITTE.map((s) => ({ ...s, suche: 5400, ...ANDERS[s.id] })),
  SCHLUSS: {
    text: 'Der Mussaf von Rosch HaSchana ist dargebracht. Nun kommt das Schofar.',
    he: 'יוֹם תְּרוּעָה יִהְיֶה לָכֶם',
    de: 'Ein Tag der Terua soll er euch sein.',
    quelle: 'Bamidbar 29:1',
  },
};

// ---------- Das Schofar ----------
const REIHE = { kapitel: 2, wer: 3990, als: 'der das Schofar bläst', um: [SCHOFAR, 0], suche: 5400, vor: 4, dauer: 9, schau: VOLK }; // prettier-ignore
export const SCHOFAR_BLASEN = {
  KAPITEL: [
    { nr: 1, name: 'Das Horn', he: 'קֶרֶן הַכְּבָשִׂים הַכָּפוּף', stelle: 'Rambam, Schofar 1:1–6; Rosch HaSchana 3:3' },
    { nr: 2, name: 'Drei Reihen', he: 'שָׁלֹשׁ שֶׁל שָׁלֹשׁ שָׁלֹשׁ', stelle: 'Rosch HaSchana 4:5; 4:9; 27a' },
  ],
  SCHRITTE: [
    {
      ...REIHE,
      id: 'schofar-horn',
      kapitel: 1,
      titel: 'Zwischen zwei Trompeten',
      he: 'שׁוֹפָר אֶחָד וּשְׁתֵּי חֲצוֹצְרוֹת',
      bei: { n: 'steht0', halt: 3 },
      dauer: 12,
      text: 'Du stehst auf der obersten Stufe vor Nikanor, links und rechts je einer mit einer silbernen Trompete. Vor dir das Volk in der Esrat Naschim.',
      dabei: 'Dein Horn ist gebogen, vom Widder. In der Mischna ist es das gerade Horn des Ja’el, mit Gold belegt.',
      spruch: 'וְשׁוֹפָר שֶׁתּוֹקְעִין בּוֹ בֵּין בְּרֹאשׁ הַשָּׁנָה בֵּין בְּיוֹבֵל הוּא קֶרֶן הַכְּבָשִׂים הַכָּפוּף',
      quelle: 'Rambam, Schofar 1:1–2; Rosch HaSchana 3:3; 26b',
      annahme: 'der Platz vor Nikanor, dass es nach dem Mussaf geschieht und dass ein Kohen das Schofar bläst',
      frage: {
        text: 'Wo darf an diesem Horn kein Gold sein?',
        wahl: ['Dort, wo der Mund anliegt', 'Außen am Rohr'],
        richtig: 0,
        falsch:
          'Außen darf es sein, solange der Klang sich nicht ändert. Unter den Lippen macht es das Schofar ungültig.',
        quelle: 'Rosch HaSchana 27a; Rambam, Schofar 1:6',
      },
    },
    {
      ...REIHE,
      id: 'reihe-malchujot',
      titel: 'Nach Malchujot',
      he: 'שׁוֹפָר מַאֲרִיךְ וַחֲצוֹצְרוֹת מְקַצְּרוֹת',
      bei: { n: 'reihe0', halt: 0.05 },
      text: 'Zehn Verse davon, dass Er König ist. Jetzt Tekia, Terua, Tekia, alle drei zugleich.',
      tat: 'Blasen',
      dabei: 'Die Trompeten schweigen zuerst, dein Ton steht noch: »Denn das Gebot des Tages ist das Schofar.«',
      spruch: 'שׁוֹפָר מַאֲרִיךְ וַחֲצוֹצְרוֹת מְקַצְּרוֹת, שֶׁמִּצְוַת הַיּוֹם בְּשׁוֹפָר',
      quelle: 'Rosch HaSchana 3:3; 4:5–6; 4:9; Rambam, Schofar 3:7',
    },
    {
      ...REIHE,
      id: 'reihe-sichronot',
      titel: 'Nach Sichronot',
      he: 'לִפְנֵי הַמֶּלֶךְ ה׳',
      bei: { n: 'reihe1', halt: 0.05 },
      text: 'Zehn Verse davon, dass Er gedenkt. Dann die zweite Reihe.',
      dabei: 'Trompeten und Schofar zusammen gibt es nur hier: »Vor dem König« soll man so rufen.',
      spruch: 'בַּחֲצֹצְרוֹת וְקוֹל שׁוֹפָר הָרִיעוּ לִפְנֵי הַמֶּלֶךְ ה׳',
      quelle: 'Tehillim 98:6; Rosch HaSchana 27a; 4:5',
      frage: {
        text: 'Und in den Städten des Landes?',
        wahl: ['Dort bläst man nur das Schofar', 'Dort ebenso mit zwei Trompeten'],
        richtig: 0,
        falsch:
          'Rabbi Chalafta in Zippori hielt es so. Die Weisen sagten: Das tat man nur an den östlichen Toren und auf dem Berg.',
        quelle: 'Rosch HaSchana 27a; Rambam, Schofar 1:2',
      },
      texte: ({ schabbat }) =>
        schabbat
          ? {
              text: 'Zehn Verse davon, dass Er gedenkt. Heute ist Schabbat.',
              quelle: 'Rosch HaSchana 4:1; Rambam, Schofar 2:6–8',
              frage: {
                text: 'Bläst man auch am Schabbat?',
                wahl: ['Ja, im Mikdasch', 'Nein, heute schweigt das Schofar überall'],
                richtig: 0,
                falsch: '»Im Mikdasch blies man, aber nicht im übrigen Land.«',
                quelle: 'Rosch HaSchana 4:1',
              },
            }
          : null,
    },
    {
      ...REIHE,
      id: 'reihe-schofarot',
      titel: 'Nach Schofarot',
      he: 'וּשְׁמַע קוֹל שׁוֹפָר',
      bei: { n: 'reihe2', halt: 0.05 },
      text: 'Zehn Verse vom Klang des Schofars, am Sinai und am Tag, der kommt. Die letzte Reihe.',
      tat: 'Blasen',
      dabei: 'Mit der dritten sind es neun Töne, dreimal drei.',
      spruch: 'סֵדֶר תְּקִיעוֹת, שָׁלֹשׁ שֶׁל שָׁלֹשׁ שָׁלֹשׁ',
      quelle: 'Rosch HaSchana 4:9; 4:5–6; Jeschajahu 27:13',
    },
  ],
  SCHLUSS: {
    text: 'Dreimal ist das Schofar erklungen, dreimal die Trompeten.',
    he: 'אַשְׁרֵי הָעָם יוֹדְעֵי תְרוּעָה',
    de: 'Wohl dem Volk, das die Terua kennt.',
    quelle: 'Tehillim 89:16',
  },
};
