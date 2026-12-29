// Sechs Dienste zum Mittun an Sukkot und Schemini Azeret: der Mussaf der siebzig Stiere, das Wasser aus dem Schiloach, das
// goldene Fass am Rüsttag, die Arawa, die Freude des Wasserschöpfens und der Mussaf des achten Tages. Reine Daten, aufgebaut wie daten/schawuot.js. Bei
// jedem Schritt nimmt man den Platz dessen ein, der ihn an diesem Tag tut (mikdash/sukkot.js, mikdash/mussaf.js).
// ANNAHME sind Wege, Abstände, die Zahl der Begleiter und das Tempo; belegt sind Reihenfolge, Ort und Handgriff, wo eine Quelle steht.
import { MUSSAF_ROSCH } from './mussaf.js';

const MUSAF = '^Musaf',
  WASSER = '^Nisuch HaMayim',
  FASS = '^Millui HeChavit',
  ARAWA = '^Arava',
  SIMCHA = '^Simchat Beit';
/** Zahlen, wie man sie schreibt */
const ZAHL = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn']; // prettier-ignore
const gross = (t) => t[0].toUpperCase() + t.slice(1);
const TAGNAME = ['ersten', 'zweiten', 'dritten', 'vierten', 'fünften', 'sechsten', 'siebten'];
/** Die Zahl der Stiere in den Worten der Tora (Bamidbar 29:13–32) */
const STIERE_HE = {
  13: ['פָּרִים בְּנֵי בָקָר שְׁלֹשָׁה עָשָׂר אֵילִם שְׁנָיִם כְּבָשִׂים בְּנֵי שָׁנָה אַרְבָּעָה עָשָׂר', '29:13'],
  12: ['וּבַיּוֹם הַשֵּׁנִי פָּרִים בְּנֵי בָקָר שְׁנֵים עָשָׂר אֵילִם שְׁנָיִם', '29:17'],
  11: ['וּבַיּוֹם הַשְּׁלִישִׁי פָּרִים עַשְׁתֵּי עָשָׂר אֵילִם שְׁנָיִם', '29:20'],
  10: ['וּבַיּוֹם הָרְבִיעִי פָּרִים עֲשָׂרָה אֵילִם שְׁנָיִם', '29:23'],
  9: ['וּבַיּוֹם הַחֲמִישִׁי פָּרִים תִּשְׁעָה אֵילִם שְׁנָיִם', '29:26'],
  8: ['וּבַיּוֹם הַשִּׁשִּׁי פָּרִים שְׁמֹנָה אֵילִם שְׁנָיִם', '29:29'],
  7: ['וּבַיּוֹם הַשְּׁבִיעִי פָּרִים שִׁבְעָה אֵילִם שְׁנָיִם', '29:32'],
};
/** Das Lied zum Mussaf an den Tagen von Chol HaMoed (Sukka 55a; Rambam, Temidin 10:11) */
const LIEDER = ['Tehillim 29', 'Tehillim 50, ab Vers 16', 'Tehillim 94, ab Vers 16', 'Tehillim 94, ab Vers 8', 'Tehillim 81, ab Vers 7', 'Tehillim 82, ab Vers 5']; // prettier-ignore
export function festlied({ festtag = 1, schabbat, wochentag }) {
  if (festtag === 1 || schabbat) return null;
  // Fiel schon ein Schabbat in diese Tage, rückt alles um einen Tag; das letzte Lied fällt weg.
  const seitSchabbat = wochentag + 1; // Tage seit dem letzten Schabbat
  return LIEDER[festtag - 2 - (festtag - seitSchabbat >= 2 ? 1 : 0)];
}

// ---------- Der Mussaf der sieben Tage ----------
const RAMPE = {
  id: 'rampe',
  titel: 'Auf die Rampe',
  he: 'בְּמִזְרָחוֹ',
  schau: [156.2, 108.2, 20.4],
  vor: 6,
  spruch: 'וְשֶׁל מוּסָפִין הָיוּ נוֹתְנִין אוֹתָן מֵחֲצִי כֶּבֶשׁ וּלְמַטָּה בְּמִזְרָחוֹ',
};
const SUKKOT_ANDERS = {
  'horn-suedost': {
    wer: 11001,
    texte: ({ stiere = 13, festtag = 1 }) => ({
      text: `Am ${TAGNAME[festtag - 1]} Tag sind es ${ZAHL[stiere]} Stiere, zwei Widder, vierzehn Lämmer und ein Bock. Du bist mit dem Blut des Bocks auf den Sowew gestiegen.`,
    }),
    quelle: 'Sewachim 10:2; 5:3; Rambam, Temidin 10:3–4',
  },
  'horn-nordost': { wer: 11001 },
  'horn-nordwest': { wer: 11001 },
  'horn-suedwest': {
    wer: 11001,
    dabei: 'Den Rest gießt du unten auf den südlichen Jesod. Heute hat jede Mischmar ihr Tier: Den Bock bringt deine.',
  },
  nordost: {
    wer: 11007,
    text: 'Alle vierundzwanzig Mischmarot sind da und dienen zugleich. Die Stiere liegen an den Ringen in zwei Reihen. Du hast das Blut des ersten.',
    dabei: 'Siebzig Stiere in sieben Tagen, für die siebzig Völker der Welt.',
    spruch: 'הָנֵי שִׁבְעִים פָּרִים כְּנֶגֶד מִי — כְּנֶגֶד שִׁבְעִים אוּמּוֹת',
    quelle: 'Sukka 55b; 5:6; Rambam, Temidin 10:12; Sewachim 5:4',
  },
  hafschata: {
    wer: 11008,
    schau: [136.7, 49, 16.8],
    text: 'Neben dir liegt schon der nächste. Zwischen den Tieren sind nur schmale Gassen frei.',
    frage: {
      text: 'Morgen bringt man wieder Stiere. Ist deine Mischmar wieder dabei?',
      wahl: ['Ja, wer Stiere hatte, behält sie', 'Nein, es geht reihum'],
      richtig: 1,
      falsch: '»Wer heute Stiere darbrachte, bringt morgen keine dar; man wechselt reihum.«',
      quelle: 'Sukka 5:6',
    },
    texte: ({ festtag }) =>
      festtag === 7
        ? {
            frage: {
              text: 'Wie viele Tiere hat heute jede Mischmar?',
              wahl: ['Genau eines', 'Eines oder zwei, wie gestern'],
              richtig: 0,
              falsch:
                'Sieben Stiere, zwei Widder, ein Bock und vierzehn Lämmer: vierundzwanzig Tiere für vierundzwanzig Mischmarot. »Am siebten sind alle gleich.«',
              quelle: 'Sukka 5:6; Rambam, Temidin 10:12',
            },
          }
        : null,
  },
  schechita: {
    titel: 'Das erste der vierzehn Lämmer',
    schau: [146.7, 37.75, 16.55],
    texte({ stiere = 13 }) {
      const mischmarot = 21 - stiere,
        doppelt = 14 - mischmarot,
        [spruch, vers] = STIERE_HE[stiere];
      return {
        wer: 11000 + (stiere + 3) * 6,
        text: `Bock, Stiere und Widder nahmen ${ZAHL[stiere + 3]} Mischmarot. Für die vierzehn Lämmer bleiben ${ZAHL[mischmarot]}.`,
        dabei: doppelt
          ? `${gross(doppelt === 1 ? 'eine' : ZAHL[doppelt])} von ihnen ${doppelt === 1 ? 'bringt' : 'bringen'} zwei Lämmer dar, ${mischmarot - doppelt === 1 ? 'eine nur eines' : `die übrigen ${ZAHL[mischmarot - doppelt]} je eines`}.`
          : 'So kommt auf jede ein Lamm: Am siebten Tag sind alle gleich.',
        spruch,
        quelle: `Bamidbar ${vers}; Sukka 5:6; Rambam, Temidin 10:12`,
      };
    },
  },
  oben: {
    ...RAMPE,
    wer: 11200,
    texte: ({ stiere = 13 }) => ({
      text: `Hinter dir kommen die Träger: ${stiere * 18 + 14 + 84} mit den Gliedern, achtzehn für jeden Stier. Auf der Rampe liegt bald eine Schicht über der anderen.`,
    }),
    dabei: 'Der Erste streut gleich Salz darüber. Unten im Osten liegt der Mussaf, unten im Westen lag das Tamid.',
    quelle: 'Rambam, Temidin 6:3; Joma 2:5–7; Schekalim 8:8; Wajikra 2:13',
    annahme: 'dass man die Glieder an Sukkot übereinander legt; nebeneinander fänden sie keinen Platz',
    frage: {
      text: 'Wo legst du sie hin?',
      wahl: ['Auf die untere Hälfte der Rampe', 'Oben zwischen die Hörner'],
      richtig: 0,
      falsch: 'Oben liegt nur der Mussaf von Rosch Chodesch, damit alle vom neuen Monat erfahren.',
      quelle: 'Rambam, Temidin 6:3',
    },
  },
  feuer: {
    wer: 11605,
    suche: 3600,
    tat: undefined,
    text: 'Vierzig Kohanim nehmen die Glieder von der Rampe und werfen sie auf die große Maaracha, einer nach dem anderen.',
    dabei:
      '»Wehe den Völkern, die verloren haben und nicht wissen, was sie verloren haben: Als das Haus stand, sühnte der Mizbeach für sie.«',
    spruch: 'בִּזְמַן שֶׁבֵּית הַמִּקְדָּשׁ קַיָּים, מִזְבֵּחַ מְכַפֵּר עֲלֵיהֶן',
    quelle: 'Sukka 55b; Rambam, Maasse HaKorbanot 6:4',
    annahme: 'die Zahl derer, die werfen',
    frage: {
      text: 'Für wen steht der einzelne Stier von Schemini Azeret?',
      wahl: ['Für die Völker insgesamt', 'Für das eine Volk, Jisrael'],
      richtig: 1,
      falsch:
        'Die siebzig sind für die siebzig Völker. Danach bittet der König seinen Freund: »Mach mir ein kleines Mahl, damit ich mich an dir freue.«',
      quelle: 'Sukka 55b',
    },
  },
  emurim: { wer: 11680, suche: 3600 },
  mehl: {
    wer: 11700,
    suche: 3600,
    texte: ({ stiere = 13 }) => ({
      dabei: `${stiere * 3 + 18} Kohanim tragen es herauf: drei je Stier, zwei je Widder, einer je Lamm. Salz ja, Lewona nein.`,
    }),
    spruch: 'וּמִנְחָתָם סֹלֶת בְּלוּלָה בַשָּׁמֶן שְׁלֹשָׁה עֶשְׂרֹנִים לַפָּר הָאֶחָד',
    quelle: 'Bamidbar 29:14–15; Rambam, Maasse HaKorbanot 2:1–4; Joma 2:5–7',
  },
  wein: {
    suche: 3600,
    spruch: 'וּמִנְחָתָם וְנִסְכֵּיהֶם לַפָּרִים לָאֵילִם וְלַכְּבָשִׂים בְּמִסְפָּרָם כַּמִּשְׁפָּט',
    quelle: 'Bamidbar 29:18; 10:10; Rambam, Maasse HaKorbanot 2:1; 2:4; Sewachim 6:2',
    texte(tag) {
      const { schabbat, stiere = 13 } = tag,
        lied = festlied(tag);
      return {
        wer: schabbat ? 11802 : 11800,
        text: schabbat
          ? 'Heute ist auch Schabbat: Erst brannten die beiden Schalen mit Lewona, zwei gossen den Wein der Schabbatlämmer. Jetzt bist du an der Reihe.'
          : `Die Trompeten haben gerufen. Du stehst am Horn im Südwesten, hinter dir ${stiere * 3 + 17} weitere Krüge.`,
        dabei: lied
          ? `Zum Mussaf singen die Levi’im heute ${lied}, und nach jedem Abschnitt fällt das Volk nieder.`
          : 'Die Levi’im singen dazu, und nach jedem Abschnitt fällt das Volk nieder.',
        ...(lied ? { quelle: 'Bamidbar 29:18; 10:10; Sukka 55a; Rambam, Temidin 10:11; Sewachim 6:2' } : {}),
      };
    },
  },
};
export const MUSSAF_SUKKOT = {
  KAPITEL: [
    { nr: 1, name: 'Der Bock, eine Chatat', he: 'שְׂעִיר עִזִּים אֶחָד חַטָּאת', stelle: 'Bamidbar 29:16; Sewachim 10:2' },
    { nr: 2, name: 'Die Tiere der vierundzwanzig', he: 'שִׁבְעִים פָּרִים', stelle: 'Bamidbar 29:12–34; Sukka 5:6' },
    { nr: 3, name: 'Rampe und Feuer', he: 'הַכֶּבֶשׁ וְהָאֵשׁ', stelle: 'Rambam, Temidin 6:3; Sukka 55b' },
    { nr: 4, name: 'Mehl und Wein', he: 'נְסָכִים', stelle: 'Bamidbar 29:14–18; Rambam, Maasse HaKorbanot 2:4' },
  ],
  SCHRITTE: MUSSAF_ROSCH.SCHRITTE.map((s) => ({ ...s, ...SUKKOT_ANDERS[s.id] })),
  SCHLUSS: {
    text: 'Der Mussaf dieses Tages ist dargebracht.',
    he: 'וּמִנְחָתָם וְנִסְכֵּיהֶם בְּמִסְפָּרָם כַּמִּשְׁפָּט',
    de: 'Ihre Mincha und ihre Güsse nach ihrer Zahl, wie es sich gebührt.',
    quelle: 'Bamidbar 29:18',
  },
};

// ---------- Schemini Azeret ----------
const SCHEMINI_ANDERS = {
  'horn-suedost': {
    text: 'Nur ein Stier, ein Widder, sieben Lämmer und ein Bock. Heute hat man wieder gelost wie an den anderen Festen. Du bist mit dem Blut des Bocks auf den Sowew gestiegen.',
    quelle: 'Sewachim 10:2; 5:3; Sukka 5:6; Rambam, Temidin 10:5',
  },
  nordost: {
    text: 'Der eine Stier. Gestern waren es noch sieben, am ersten Tag dreizehn.',
    dabei:
      'Ein König bat seine Diener um ein großes Festmahl. Am letzten Tag sagte er zu seinem Freund: »Mach mir ein kleines Mahl.«',
    spruch: 'לְיוֹם אַחֲרוֹן אָמַר לְאוֹהֲבוֹ: עֲשֵׂה לִי סְעוּדָה קְטַנָּה כְּדֵי שֶׁאֵהָנֶה מִמְּךָ',
    quelle: 'Sukka 55b; Bamidbar 29:36',
  },
  schechita: {
    wer: 6430,
    titel: 'Das dritte der sieben Lämmer',
    schau: [151.3, 37.75, 16.55],
    dabei: 'Der achte Tag ist ein Fest für sich: mit eigenem Los, eigenem Opfer und eigenem Lied.',
    spruch: 'פַּר אֶחָד אַיִל אֶחָד כְּבָשִׂים בְּנֵי שָׁנָה שִׁבְעָה תְּמִימִם',
    quelle: 'Bamidbar 29:36; Sukka 48a; Rambam, Temidin 10:5',
  },
  oben: {
    ...RAMPE,
    text: 'Siebenundsechzig bringen heute die Glieder: achtzehn für den Stier, sieben für den Widder, zweiundvierzig für die Lämmer.',
    dabei: 'So nach dem Rambam. In der Mischna liegt der Mussaf im Westen und das Tamid im Osten.',
    quelle: 'Rambam, Temidin 6:3; 10:5; Joma 2:5–7; Schekalim 8:8; Wajikra 2:13',
    frage: {
      text: 'Ist dieser Mussaf der achte Teil der Reihe von Sukkot?',
      wahl: ['Ja, es wird nur wieder weniger', 'Nein, er steht für sich'],
      richtig: 1,
      falsch: '»Und dieser Mussaf steht für sich.« Ein neues Fest beginnt, kein Rest der Reihe.',
      quelle: 'Rambam, Temidin 10:5; Sukka 48a',
    },
  },
  feuer: {
    tat: undefined,
    text: 'Die Glieder sind gesalzen. Du nimmst eines nach dem anderen und wirfst es auf die große Maaracha.',
    dabei: 'Kein Wasser mehr, keine Arawa, kein Umgang: Dies alles gehörte zu den sieben Tagen.',
    quelle: 'Rambam, Maasse HaKorbanot 6:4; Rambam, Temidin 10:6',
    frage: {
      text: 'Gießt man heute noch Wasser?',
      wahl: ['Ja, an allen acht Tagen', 'Nein, nur an den sieben Tagen von Sukkot'],
      richtig: 1,
      falsch: 'So sagt Rabbi Jehuda. Die Halacha ist: an sieben Tagen.',
      quelle: 'Sukka 4:9; Rambam, Temidin 10:6',
    },
  },
  mehl: {
    dabei:
      'Zwölf Kohanim tragen es herauf: drei für den Stier, zwei für den Widder, einer je Lamm. Salz ja, Lewona nein.',
    spruch: 'מִנְחָתָם וְנִסְכֵּיהֶם לַפָּר לָאַיִל וְלַכְּבָשִׂים בְּמִסְפָּרָם כַּמִּשְׁפָּט',
    quelle: 'Bamidbar 29:37; Rambam, Maasse HaKorbanot 2:1–4; Joma 2:5–7',
  },
  wein: {
    text: 'Die Trompeten haben gerufen. Du bist links hinaufgestiegen und stehst am Horn im Südwesten, hinter dir elf weitere Krüge.',
    spruch: 'וּבְיוֹם שִׂמְחַתְכֶם וּבְמוֹעֲדֵיכֶם וּבְרָאשֵׁי חׇדְשֵׁיכֶם וּתְקַעְתֶּם בַּחֲצֹצְרֹת',
    quelle: 'Bamidbar 10:10; 29:37; Rambam, Maasse HaKorbanot 2:1; 2:4; Sewachim 6:2',
    texte: ({ schabbat }) =>
      schabbat
        ? {
            wer: 6652,
            text: 'Heute ist auch Schabbat: Erst brannten die beiden Schalen mit Lewona, zwei gossen den Wein der Schabbatlämmer. Jetzt bist du an der Reihe.',
          }
        : null,
  },
};
export const MUSSAF_SCHEMINI = {
  KAPITEL: [
    { nr: 1, name: 'Der Bock, eine Chatat', he: 'שְׂעִיר חַטָּאת אֶחָד', stelle: 'Bamidbar 29:38; Sewachim 10:2' },
    { nr: 2, name: 'Ein Stier, ein Widder, sieben Lämmer', he: 'סְעוּדָה קְטַנָּה', stelle: 'Bamidbar 29:35–36; Sukka 55b' }, // prettier-ignore
    { nr: 3, name: 'Rampe und Feuer', he: 'הַכֶּבֶשׁ וְהָאֵשׁ', stelle: 'Rambam, Temidin 6:3; Schekalim 8:8' },
    { nr: 4, name: 'Mehl und Wein', he: 'נְסָכִים', stelle: 'Bamidbar 29:37; Rambam, Maasse HaKorbanot 2:4' },
  ],
  SCHRITTE: MUSSAF_ROSCH.SCHRITTE.map((s) => ({ ...s, ...SCHEMINI_ANDERS[s.id] })),
  SCHLUSS: {
    text: 'Der Mussaf von Schemini Azeret ist dargebracht.',
    he: 'בַּיּוֹם הַשְּׁמִינִי עֲצֶרֶת תִּהְיֶה לָכֶם',
    de: 'Am achten Tag soll euch eine festliche Versammlung sein.',
    quelle: 'Bamidbar 29:35',
  },
};

// ---------- Das Wasser aus dem Schiloach ----------
const GIESSER = 'der Kohen, der das Wasser gießt',
  werktags = ({ schabbat }) => !schabbat,
  amSchabbat = ({ schabbat }) => schabbat;
export const NISUCH_HAMAJIM = {
  KAPITEL: [
    { nr: 1, name: 'Das Wasser', he: 'מִן הַשִּׁילוֹחַ', stelle: 'Sukka 4:9–10; Rambam, Temidin 10:7–9' },
    { nr: 2, name: 'Am Mizbeach', he: 'נִסּוּךְ הַמַּיִם', stelle: 'Sukka 4:9; Rambam, Temidin 10:6–8' },
  ],
  SCHRITTE: [
    {
      id: 'wasser-schoepfen',
      kapitel: 1,
      titel: 'Am Teich Schiloach',
      he: 'הָיָה מְמַלֵּא מִן הַשִּׁילוֹחַ',
      nur: werktags,
      wer: 3860,
      als: GIESSER,
      um: ['^Kriat Shma', 0],
      suche: 5400,
      bei: { n: 'schoepft' },
      vor: 5,
      dauer: 12,
      schau: [172, 1742.8, -205.2],
      text: 'Unten in der Stadt, auf den Stufen des Teichs. Der Krug ist aus Gold und fasst drei Log.',
      tat: 'Schöpfen',
      dabei: '»Und ihr werdet mit Freude Wasser schöpfen aus den Quellen der Rettung.«',
      spruch: 'צְלוֹחִית שֶׁל זָהָב מַחֲזֶקֶת שְׁלֹשֶׁת לֻגִּים הָיָה מְמַלֵּא מִן הַשִּׁילוֹחַ',
      quelle: 'Sukka 4:9; 48b; Jeschajahu 12:3; Rambam, Temidin 10:7',
      annahme: 'Umriss und Wasserstand des Teichs, und wer mitging',
    },
    {
      id: 'wasser-hinauf',
      kapitel: 1,
      titel: 'Hinauf zum Haus',
      he: 'הָיוּ מַעֲלִין מִן הַשִּׁילוֹחַ',
      nur: werktags,
      wer: 3860,
      als: GIESSER,
      um: ['^Kriat Shma', 0],
      suche: 5400,
      bei: { n: 'zieht', halt: 14 },
      vor: 8,
      dauer: 16,
      schau: [190, 1560, -178],
      text: 'Mit dem vollen Krug die Straße hinauf, hunderte Stufen weit, durch das Chulda-Tor und um den Hof zum Wassertor.',
      spruch: 'וּשְׁאַבְתֶּם מַיִם בְּשָׂשׂוֹן מִמַּעַיְנֵי הַיְשׁוּעָה',
      dabei: 'Einige begleiten dich. Oben hat man inzwischen die Glieder des Tamid auf den Mizbeach gebracht.',
      quelle: 'Sukka 4:9; Jeschajahu 12:3',
      annahme: 'dass man diese Straße nahm; sie ist ausgegraben, die Mischna nennt den Weg nicht',
      frage: {
        text: 'Seit wann gießt man an Sukkot Wasser? In der Tora steht es nicht ausdrücklich.',
        wahl: ['Es ist Mosche am Sinai gesagt', 'Die Propheten haben es eingeführt'],
        richtig: 0,
        falsch:
          '»Eine Halacha, Mosche am Sinai gegeben.« Die Tora deutet es bei den Güssen von Sukkot in drei Buchstaben an.',
        quelle: 'Rambam, Temidin 10:6; Taanit 2b–3a',
      },
    },
    {
      id: 'wasser-fass',
      kapitel: 1,
      titel: 'Aus dem goldenen Fass',
      he: 'חָבִית שֶׁל זָהָב',
      nur: amSchabbat,
      wer: 3860,
      als: GIESSER,
      um: ['^Kriat Shma', 0],
      suche: 5400,
      bei: { n: 'fass' },
      vor: 4,
      dauer: 5,
      schau: [118.6, 131.4, 17.5],
      text: 'Heute ist Schabbat. Geschöpft hat man gestern, in ein goldenes Fass, und es in die Kammer gestellt.',
      dabei: 'Darum bläst man heute am Wassertor nicht.',
      spruch: 'שֶׁהָיָה מְמַלֵּא מֵעֶרֶב שַׁבָּת חָבִית שֶׁל זָהָב שֶׁאֵינָהּ מְקֻדֶּשֶׁת',
      quelle: 'Sukka 4:10; Rambam, Temidin 10:9; Klei HaMikdasch 7:6',
      annahme: 'in welcher Kammer es stand',
      frage: {
        text: 'Warum ein Fass, das kein geheiligtes Gerät ist?',
        wahl: ['Damit das Wasser über Nacht tauglich bleibt', 'Weil Gold am Schabbat verboten wäre'],
        richtig: 0,
        falsch:
          'Bei einem geheiligten Gerät könnte man meinen, es habe das Wasser geheiligt; dann wäre es über Nacht untauglich.',
        quelle: 'Sukka 50a',
      },
    },
    {
      id: 'wassertor',
      kapitel: 1,
      titel: 'Am Wassertor',
      he: 'הִגִּיעוּ לְשַׁעַר הַמַּיִם',
      nur: werktags,
      wer: 3860,
      als: GIESSER,
      um: [WASSER, 0],
      bei: { n: 'wassertor', halt: 4 },
      vor: 6,
      dauer: 18,
      schau: [128, 125.5, 18.4],
      text: 'Durch dieses Tor bringt man den Krug mit dem Wasser für Sukkot. Daher hat es seinen Namen.',
      tat: 'Eintreten',
      dabei: 'Tekia, Terua, Tekia: Zwei Kohanim mit silbernen Trompeten empfangen das Wasser.',
      spruch: 'הִגִּיעוּ לְשַׁעַר הַמַּיִם, תָּקְעוּ וְהֵרִיעוּ וְתָקְעוּ',
      quelle: 'Sukka 4:9; Middot 2:6; Rambam, Klei HaMikdasch 7:6',
    },
    {
      id: 'wasser-giessen',
      kapitel: 2,
      titel: 'In die westliche Schale',
      he: 'מַעֲרָבִי שֶׁל מַיִם',
      wer: 3860,
      als: GIESSER,
      um: [WASSER, 0],
      bei: { n: 'wasser' },
      vor: 6,
      dauer: 13,
      schau: [136.15, 90.35, 24.9],
      guss: true,
      geraet: 'krug_wasser',
      text: 'Die Rampe hinauf und nach links. Neben dir steht der Kohen mit dem Wein des Tamid. Zwei silberne Schalen stehen da, jede mit einem feinen Loch.',
      dabei:
        '»Hebe deine Hand!«, rufen sie dir zu. Einer goss es einmal über seine Füße, und das Volk bewarf ihn mit den Etrogim.',
      spruch: 'וְלַמְנַסֵּךְ אוֹמְרִים לוֹ: הַגְבַּהּ יָדְךָ',
      quelle: 'Sukka 4:9; Rambam, Temidin 10:6–8',
      frage: {
        text: 'In welche der beiden Schalen kommt das Wasser?',
        wahl: ['In die östliche', 'In die westliche'],
        richtig: 1,
        falsch:
          'Die östliche ist für den Wein. Ihr Loch ist weiter, denn Wein läuft langsamer; so werden beide zugleich leer.',
        quelle: 'Sukka 4:9; 48b; Rambam, Temidin 10:7',
      },
    },
  ],
  SCHLUSS: {
    text: 'Das Wasser ist gegossen, zugleich mit dem Wein.',
    he: 'וּשְׁאַבְתֶּם מַיִם בְּשָׂשׂוֹן מִמַּעַיְנֵי הַיְשׁוּעָה',
    de: 'Und ihr werdet mit Freude Wasser schöpfen aus den Quellen der Rettung.',
    quelle: 'Jeschajahu 12:3',
  },
};

// ---------- Das goldene Fass am Rüsttag ----------
const SCHOEPFER = 'der Kohen, der das goldene Fass füllt';
export const GOLDENES_FASS = {
  KAPITEL: [
    { nr: 1, name: 'Am Schiloach', he: 'מִן הַשִּׁילוֹחַ', stelle: 'Sukka 4:10; Rambam, Temidin 10:9' },
    { nr: 2, name: 'In die Kammer', he: 'וּמַנִּיחָהּ בַּלִּשְׁכָּה', stelle: 'Sukka 4:10; Rambam, Temidin 10:9–10' },
  ],
  SCHRITTE: [
    {
      id: 'fass-fuellen',
      kapitel: 1,
      titel: 'Wasser für morgen',
      he: 'מְמַלֵּא מֵעֶרֶב שַׁבָּת',
      wer: 3914,
      als: SCHOEPFER,
      um: [FASS, 0],
      bei: { n: 'giesst0' },
      vor: 5,
      dauer: 8,
      schau: [172, 1740.6, -203.8],
      text: 'Morgen ist Schabbat. Darum schöpft ihr heute und füllt ein goldenes Fass.',
      dabei: 'Viermal gießt du den Krug aus. Geblasen wird dazu nicht.',
      spruch: 'אֶלָּא שֶׁהָיָה מְמַלֵּא מֵעֶרֶב שַׁבָּת חָבִית שֶׁל זָהָב',
      quelle: 'Sukka 4:10; Rambam, Temidin 10:9',
      annahme: 'die Stunde, wie oft man schöpft und wer trägt',
      frage: {
        text: 'Ist das goldene Fass ein geheiligtes Gerät?',
        wahl: ['Ja, wie der Krug für den Altar', 'Nein, mit Absicht nicht'],
        richtig: 1,
        falsch:
          'Ein geheiligtes Gerät würde das Wasser heiligen, und was darin über Nacht bleibt, ist untauglich. Darum nimmt man ein gewöhnliches.',
        quelle: 'Sukka 4:10; 50a',
      },
    },
    {
      id: 'fass-deckel',
      kapitel: 1,
      titel: 'Zudecken',
      he: 'שֶׁלֹּא תִתְגַּלֶּה',
      wer: 3914,
      als: SCHOEPFER,
      um: [FASS, 0],
      bei: { n: 'deckel' },
      vor: 3,
      dauer: 6,
      schau: [172, 1740.6, -203.6],
      text: 'Das Fass ist voll. Wasser, das offen über Nacht steht, ist für den Mizbeach untauglich.',
      tat: 'Deckel auflegen',
      dabei: 'Zugedeckt darf es über Nacht stehen, denn geheiligt ist das Fass nicht.',
      spruch: 'שֶׁהַיַּיִן וְהַמַּיִם הַמְּגֻלִּין פְּסוּלִים לְגַבֵּי הַמִּזְבֵּחַ',
      quelle: 'Sukka 4:10; Rambam, Temidin 10:10',
      annahme: 'der Deckel; verlangt ist, dass das Wasser nicht offen steht',
    },
    {
      id: 'fass-hinauf',
      kapitel: 2,
      titel: 'Die Straße hinauf',
      he: 'מִן הַשִּׁילוֹחַ',
      wer: 3914,
      als: SCHOEPFER,
      um: [FASS, 0],
      bei: { n: 'folgt', halt: 16 },
      vor: 7,
      dauer: 16,
      schau: [190, 1690, -198],
      text: 'Zwei tragen das Fass an einer Stange, du gehst hinter ihnen. Gut zwölfhundert Ellen sind es bis zum Fuß des Berges.',
      tat: 'Losgehen',
      dabei: 'Zwei Stufen und ein Absatz, immer wieder: Auf dieser Straße gingen die Pilger hinauf.',
      spruch: 'וּשְׁאַבְתֶּם מַיִם בְּשָׂשׂוֹן',
      quelle: 'Sukka 4:10; 48b; Jeschajahu 12:3',
      annahme: 'dass man diese Straße nahm; sie ist ausgegraben, die Mischna nennt den Weg nicht',
    },
    {
      id: 'fass-kammer',
      kapitel: 2,
      titel: 'In der Kammer am Wassertor',
      he: 'וּמַנִּיחָהּ בַּלִּשְׁכָּה',
      wer: 3914,
      als: SCHOEPFER,
      um: [FASS, 0],
      bei: { n: 'kammer' },
      vor: 4,
      dauer: 6,
      schau: [118.6, 131.4, 17],
      text: 'Hier bleibt das Fass bis morgen stehen. Dann füllt der Kohen daraus den Krug für den Mizbeach.',
      tat: 'Stehen lassen',
      dabei: 'Würde es verschüttet oder stünde es offen, nähme man morgen Wasser aus dem Kijor.',
      spruch: 'נִשְׁפְּכָה אוֹ נִתְגַּלְּתָה — הָיָה מְמַלֵּא מִן הַכִּיּוֹר',
      quelle: 'Sukka 4:10; Rambam, Temidin 10:9–10',
      annahme: 'welche Kammer; die Mischna sagt nur »in die Kammer«',
    },
  ],
  SCHLUSS: {
    text: 'Das Wasser für den Schabbat steht bereit.',
    he: 'כְּמַעֲשֵׂהוּ בַּחֹל כָּךְ מַעֲשֵׂהוּ בַּשַּׁבָּת',
    de: 'Wie man es am Werktag tut, so tut man es am Schabbat.',
    quelle: 'Sukka 4:10',
  },
};

// ---------- Die Arawa ----------
const ZWEIGE = 'einer von denen, die die Zweige bringen';
export const ARAWA_UMGANG = {
  KAPITEL: [
    { nr: 1, name: 'Die Zweige', he: 'מֻרְבִּיּוֹת שֶׁל עֲרָבָה', stelle: 'Sukka 4:5; Rambam, Lulaw 7:20–22' },
    { nr: 2, name: 'Um den Mizbeach', he: 'מַקִּיפִין אֶת הַמִּזְבֵּחַ', stelle: 'Sukka 4:5; Rambam, Lulaw 7:23' },
  ],
  SCHRITTE: [
    {
      id: 'arawa-stellen',
      kapitel: 1,
      titel: 'An die Seite des Mizbeach',
      he: 'וְזוֹקְפִין אוֹתָן',
      wer: 3886,
      als: ZWEIGE,
      um: [ARAWA, 0],
      suche: 7200,
      bei: { n: 'stellt' },
      vor: 8,
      dauer: 6,
      schau: [148.4, 61, 18.4],
      text: 'Unterhalb von Jeruschalajim, in Moza, habt ihr lange Weidenzweige geschnitten. Nun stellst du deinen auf den Jesod.',
      dabei: 'Elf Ellen sind sie lang, damit ihre Spitzen sich eine Elle weit über den Mizbeach neigen.',
      spruch: 'וְזוֹקְפִין אוֹתָן בְּצִדֵּי הַמִּזְבֵּחַ, וְרָאשֵׁיהֶן כְּפוּפִין עַל גַּבֵּי הַמִּזְבֵּחַ',
      quelle: 'Sukka 4:5; 45a; Rambam, Lulaw 7:21',
      annahme: 'wie viele Zweige und an welchen Stellen',
      texte: ({ schabbat }) =>
        schabbat
          ? {
              text: 'Heute ist Schabbat und der siebte Tag. Die Zweige aus Moza standen über Nacht in goldenen Becken im Wasser, damit ihre Blätter nicht welken.',
              quelle: 'Sukka 4:3; 4:5–6; Rambam, Lulaw 7:21–22',
            }
          : null,
      frage: {
        text: 'Ist das die Arawa, die am Lulaw gebunden ist?',
        wahl: ['Ja, dieselbe', 'Nein, eine andere'],
        richtig: 1,
        falsch: 'Es ist »eine andere Arawa, außer der im Lulaw«, eine Halacha, Mosche am Sinai gegeben.',
        quelle: 'Rambam, Lulaw 7:20; Sukka 44a',
      },
    },
    {
      id: 'arawa-umgang',
      kapitel: 2,
      titel: 'Der Umgang',
      he: 'אֲנִי וָהוֹ הוֹשִׁיעָה נָּא',
      wer: 3886,
      als: ZWEIGE,
      um: [ARAWA, 0],
      suche: 7200,
      bei: { n: 'umgang', halt: 0.5 },
      vor: 7,
      dauer: 34,
      schau: [168, 57.2, 18],
      text: 'Tekia, Terua, Tekia sind verklungen. Mit Lulaw und Etrog in den Händen geht ihr einmal um den Mizbeach.',
      dabei: '»Ani waho, hoschia na!«, ruft ihr dabei, »bitte rette uns!«',
      spruch: 'בְּכָל יוֹם מַקִּיפִין אֶת הַמִּזְבֵּחַ פַּעַם אַחַת',
      quelle: 'Sukka 4:5; Rambam, Lulaw 7:23; Tehillim 118:25',
      texte: ({ festtag }) =>
        festtag === 7
          ? {
              titel: 'Sieben Umgänge',
              text: 'Tekia, Terua, Tekia sind verklungen. Mit Lulaw und Etrog in den Händen geht ihr um den Mizbeach, heute siebenmal.',
              spruch: 'וְאוֹתוֹ הַיּוֹם מַקִּיפִין אֶת הַמִּזְבֵּחַ שֶׁבַע פְּעָמִים',
            }
          : null,
      frage: {
        text: 'Womit gehst du nach dem Rambam um den Mizbeach?',
        wahl: ['Mit dem Lulaw', 'Mit der Arawa'],
        richtig: 0,
        falsch: 'Auch das ist eine Meinung im Talmud. Der Rambam schreibt: »mit ihren Lulawim in den Händen«.',
        quelle: 'Rambam, Lulaw 7:23; Sukka 43b',
      },
    },
    {
      id: 'arawa-abschied',
      kapitel: 2,
      titel: '»Schönheit dir, Mizbeach!«',
      he: 'יֹפִי לָךְ מִזְבֵּחַ',
      wer: 3886,
      als: ZWEIGE,
      um: [ARAWA, 0],
      suche: 7200,
      bei: { n: 'abschied' },
      vor: 6,
      dauer: 6,
      schau: [148.4, 60.4, 22],
      text: 'Der Umgang ist vollendet. Noch einmal wendet ihr euch ihm zu.',
      tat: 'Rufen',
      dabei: 'Rabbi Elieser sagt es so: »Ihm und dir, Mizbeach! Ihm und dir, Mizbeach!«',
      spruch: 'בְּשָׁעַת פְּטִירָתָן, מָה הֵן אוֹמְרִים? יֹפִי לָךְ, מִזְבֵּחַ! יֹפִי לָךְ, מִזְבֵּחַ',
      quelle: 'Sukka 4:5; 45b',
    },
  ],
  SCHLUSS: {
    text: 'Die Zweige bleiben am Mizbeach stehen.',
    he: 'אִסְרוּ חַג בַּעֲבֹתִים עַד קַרְנוֹת הַמִּזְבֵּחַ',
    de: 'Bindet das Fest mit Zweigen bis an die Hörner des Mizbeach.',
    quelle: 'Tehillim 118:27; Sukka 45a',
  },
};

// ---------- Die Freude des Wasserschöpfens ----------
const BLAESER = 'einer der zwei mit den Trompeten',
  JUNG = 'einer von den jungen Kohanim',
  morgens = ({ simchaMorgen }) => simchaMorgen,
  abends = ({ simchaAbend }) => simchaAbend;
export const BEIT_HASCHOEWA = {
  KAPITEL: [
    { nr: 1, name: 'Wenn der Hahn ruft', he: 'קָרָא הַגֶּבֶר', stelle: 'Sukka 5:4; Rambam, Klei HaMikdasch 7:6' },
    { nr: 2, name: 'Das Licht der Nacht', he: 'מְנוֹרוֹת שֶׁל זָהָב', stelle: 'Sukka 5:1–3; Rambam, Lulaw 8:12–14' },
  ],
  SCHRITTE: [
    {
      id: 'hahnenruf',
      kapitel: 1,
      titel: 'Am oberen Tor',
      he: 'קָרָא הַגֶּבֶר, תָּקְעוּ',
      nur: morgens,
      wer: 3930,
      als: BLAESER,
      um: 4.5,
      suche: 4500,
      bei: { n: 'oben', halt: 0.02 },
      vor: 8,
      dauer: 8,
      schau: [262, 66, 20],
      text: 'Die ganze Nacht haben sie getanzt. Zu zweit steht ihr am Tor Nikanor und wartet auf den Hahnenruf.',
      tat: 'Blasen',
      dabei: 'Tekia, Terua, Tekia: Nun geht man das Wasser schöpfen.',
      spruch: 'קָרָא הַגֶּבֶר, תָּקְעוּ וְהֵרִיעוּ וְתָקְעוּ',
      quelle: 'Sukka 5:4; Rambam, Klei HaMikdasch 7:6',
    },
    {
      id: 'unteres-tor',
      kapitel: 1,
      titel: 'Am unteren Tor',
      he: 'שַׁעַר הַתַּחְתּוֹן',
      nur: morgens,
      wer: 3930,
      als: BLAESER,
      um: 4.5,
      suche: 4500,
      bei: { n: 'unten', halt: 0.02 },
      vor: 7,
      dauer: 8,
      schau: [340, 67.5, 10],
      text: 'Die fünfzehn Stufen hinab und durch die ganze Esrat Naschim bis zum Tor nach Osten.',
      tat: 'Blasen',
      dabei:
        'Die Mischna nennt dazwischen die zehnte Stufe und den Hof. Hier zählen, mit dem Rambam, die drei Töne auf dem Mizbeach.',
      spruch: 'הָיוּ תּוֹקְעִין וְהוֹלְכִין, עַד שֶׁמַּגִּיעִין לְשַׁעַר הַיּוֹצֵא לַמִּזְרָח',
      quelle: 'Sukka 5:4–5; 53b–54a; Rambam, Klei HaMikdasch 7:6',
    },
    {
      id: 'augen',
      kapitel: 1,
      titel: 'Das Gesicht nach Westen',
      he: 'וְאָנוּ לְיָהּ עֵינֵינוּ',
      nur: morgens,
      wer: 3930,
      als: BLAESER,
      um: 4.5,
      suche: 4500,
      bei: { n: 'gewandt', halt: 0.5 },
      vor: 5,
      dauer: 9,
      schau: [200, 67.5, 34],
      text: 'Am Tor, das nach Osten hinausführt, wendet ihr euch um.',
      dabei:
        '»Unsere Väter an diesem Ort wandten dem Heichal den Rücken zu und beugten sich vor der Sonne. Wir aber: Unsere Augen sind auf Ihn gerichtet.«',
      spruch: 'הָפְכוּ פְּנֵיהֶן לַמַּעֲרָב',
      quelle: 'Sukka 5:4; Jecheskel 8:16',
      frage: {
        text: 'Wohin?',
        wahl: ['Nach Osten, zur aufgehenden Sonne', 'Nach Westen, zum Heichal'],
        richtig: 1,
        falsch: 'So taten es die, von denen Jecheskel spricht. Ihr wendet euch um, zum Haus.',
        quelle: 'Sukka 5:4; Jecheskel 8:16',
      },
    },
    {
      id: 'leuchter-oel',
      kapitel: 2,
      titel: 'Öl für die goldenen Leuchter',
      he: 'אַרְבָּעָה יְלָדִים מִפִּרְחֵי כְהֻנָּה',
      nur: abends,
      wer: 3920,
      als: JUNG,
      um: [SIMCHA, -260],
      bei: { n: 'steigt' },
      vor: 5,
      dauer: 16,
      schau: [250, 45, 40],
      text: 'In der Esrat Naschim stehen goldene Leuchter, jeder mit vier Schalen und vier Leitern. Dein Krug ist schwer.',
      dabei:
        'Dreißig Log trägt jeder von euch vieren, zusammen sind es hundertzwanzig. Fünfzig Ellen hoch ist der Leuchter.',
      spruch: 'וְאַרְבָּעָה יְלָדִים מִפִּרְחֵי כְהֻנָּה וּבִידֵיהֶם כַּדִּים שֶׁל שֶׁמֶן',
      quelle: 'Sukka 5:2; 52b',
      annahme: 'Dicke, Abstand und Neigung der Leitern; dass es zwei Leuchter sind',
      frage: {
        text: 'Was sagten die Weisen über diese jungen Kohanim?',
        wahl: ['Sie waren stärker als der Sohn der Marta bat Bajtos', 'Sie waren die jüngsten im Haus'],
        richtig: 0,
        falsch:
          'Jener trug zwei Schenkel eines großen Ochsen, doch über die ebene Rampe. Sie steigen mit ihrer Last eine steile Leiter hinauf.',
        quelle: 'Sukka 52b',
      },
    },
    {
      id: 'leuchter-schale',
      kapitel: 2,
      titel: 'In die goldene Schale',
      he: 'מַטִּילִין לְכָל סֵפֶל וָסֵפֶל',
      nur: abends,
      wer: 3920,
      als: JUNG,
      um: [SIMCHA, -260],
      bei: { n: 'oel' },
      vor: 4,
      dauer: 6,
      schau: [252.26, 47.26, 52.6],
      text: 'Oben angekommen. Vor dir die Schale des Leuchters, unter dir die ganze Esrat Naschim.',
      tat: 'Öl eingießen',
      dabei: 'Alle vier am Leuchter gießen zugleich, jeder in seine Schale.',
      spruch: 'וְאַרְבָּעָה סֻלָּמוֹת לְכָל אֶחָד וְאֶחָד',
      quelle: 'Sukka 5:2',
    },
    {
      id: 'leuchter-licht',
      kapitel: 2,
      titel: 'Das Licht über Jeruschalajim',
      he: 'אוֹר בֵּית הַשּׁוֹאֵבָה',
      nur: abends,
      wer: 3920,
      als: JUNG,
      um: [SIMCHA, -260],
      bei: { n: 'docht' },
      vor: 0.8,
      dauer: 18,
      schau: [252.26, 47.26, 53.4],
      text: 'Gleich brennen die Dochte. Fromme und Männer der Tat werden mit Fackeln tanzen, die Levi’im spielen auf den fünfzehn Stufen.',
      dabei: '»Wer die Freude des Wasserschöpfens nicht gesehen hat, hat in seinem Leben keine Freude gesehen.«',
      spruch: 'וְלֹא הָיְתָה חָצֵר בִּירוּשָׁלַיִם שֶׁאֵינָהּ מְאִירָה מֵאוֹר בֵּית הַשּׁוֹאֵבָה',
      quelle: 'Sukka 5:1; 5:3–4; Rambam, Lulaw 8:12–14',
      frage: {
        text: 'Woraus sind die Dochte?',
        wahl: ['Aus neuem Flachs', 'Aus abgetragenen Hosen und Gürteln der Kohanim'],
        richtig: 1,
        falsch: '»Aus den abgetragenen Hosen der Kohanim und ihren Gürteln riss man sie, und damit zündete man an.«',
        quelle: 'Sukka 5:3',
      },
    },
  ],
  SCHLUSS: {
    text: 'So geht es in jeder dieser Nächte, außer am Schabbat.',
    he: 'וּשְׂמַחְתֶּם לִפְנֵי ה׳ אֱלֹקֵיכֶם שִׁבְעַת יָמִים',
    de: 'Freut euch vor dem Ewigen, eurem G-tt, sieben Tage.',
    quelle: 'Wajikra 23:40; Rambam, Lulaw 8:12',
  },
};
