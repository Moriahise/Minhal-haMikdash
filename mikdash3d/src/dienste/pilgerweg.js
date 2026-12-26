// Dienstblatt »Pilgerweg«: Wer auf den Tempelberg kommt, geht rechts herum, wirft sich nieder, steht beim Gesang im Hof und
// geht, ohne dem Haus den Rücken zu kehren. Aufbau und Lesehilfe: schema.js. Prüfen: node werkzeuge/dienstpruefung.mjs
// Jede Stelle wurde auf Sefaria im hebräischen Text nachgelesen; »he« ist der Wortlaut der zuerst genannten Stelle.
// SAETZE und LINKS braucht auch der Rechenkern; das Blatt unten benutzt dieselben Daten.

/** Was auf dem Weg gesprochen wird */
export const SAETZE = {
  frage: {
    he: 'מַה לָּךְ מַקִּיף לִשְׂמֹאל?',
    de: 'Was ist dir, dass du links herum gehst?',
    quelle: 'Middot 2:2; Rambam, Beit HaBechira 7:3',
  },
};
/**
 * Wer links herum geht: »wen etwas getroffen hat« (Middot 2:2). Vier Gründe nennt Semachot 6:11. antwort = was er sagt,
 * wunsch = was man ihm darauf wünscht.
 */
export const LINKS = {
  trauer: {
    antwort: { he: 'שֶׁאֲנִי אָבֵל', de: 'Ich trauere.', quelle: 'Middot 2:2' },
    wunsch: {
      he: 'הַשּׁוֹכֵן בַּבַּיִת הַזֶּה יְנַחֶמְךָ',
      de: 'Der in diesem Haus wohnt, tröste dich!',
      quelle: 'Middot 2:2; Rambam, Beit HaBechira 7:3',
    },
  },
  bann: {
    antwort: { he: 'שֶׁאֲנִי מְנֻדֶּה', de: 'Ich bin im Bann.', quelle: 'Middot 2:2' },
    wunsch: {
      he: 'הַשּׁוֹכֵן בַּבַּיִת הַזֶּה, יִתֵּן בְּלִבָּךְ וְתִשְׁמַע לְדִבְרֵי חֲבֵרֶיךָ וִיקָרְבוּךָ',
      de: 'Der in diesem Haus wohnt, gebe dir ins Herz, dass du auf deine Gefährten hörst und sie dich wieder aufnehmen!',
      quelle: 'Middot 2:2; Rambam, Beit HaBechira 7:3; Bartenura zu Middot 2:2',
    },
  },
  krank: {
    antwort: {
      he: 'מי שיש לו חולה בתוך ביתו',
      de: 'Ich habe einen Kranken zu Hause.',
      quelle: 'Semachot 6:11',
    },
    wunsch: {
      he: 'השוכן בבית הזה ירחם עליו',
      de: 'Der in diesem Haus wohnt, erbarme sich seiner!',
      quelle: 'Semachot 6:11',
    },
  },
  verlust: {
    antwort: { he: 'מי שאבדה לו אבדה', de: 'Ich habe etwas verloren.', quelle: 'Semachot 6:11' },
    wunsch: {
      he: 'השוכן בבית הזה יתן בלב מי שמצאה ויחזירה לך מיד',
      de: 'Der in diesem Haus wohnt, gebe dem Finder ins Herz, dass er es dir sogleich zurückgibt!',
      quelle: 'Semachot 6:11',
    },
  },
};

export default {
  id: 'pilgerweg',
  name: 'Der Weg des Pilgers',
  he: 'כָּל הַנִּכְנָסִין לְהַר הַבַּיִת',
  kurz:
    'Ohne Stab, Schuhe und Geldgürtel durch das Tor, rechts herum, Niederwerfen am Soreg, Stehen im Hof beim Gesang der ' +
    'Levi’im, dann rückwärts hinaus und links zum Tor. Wie weit jemand hineingeht, entscheidet die Stufe der Heiligkeit.',
  quelle: 'Berachot 9:5; Middot 1:3; 2:2–3; Tamid 7:3; Kelim 1:8; Rambam, Beit HaBechira 7:1–6; 7:15–20',

  beginn: [
    {
      um: 'sonnenaufgang',
      text: 'Gezeigt ist der Morgen, damit man zum Gesang beim Tamid im Hof steht.',
      quelle: 'Tamid 7:3',
      annahme: 'Für das Kommen selbst nennt die Mischna keine Stunde; die Tore stehen den ganzen Tag offen.',
    },
  ],
  dauerAnnahme: 'Die Quellen nennen keine Dauer; angesetzt ist, was ein Mensch ohne Hast für die Handlung braucht.',
  voraussetzungen: [
    { text: 'kommt nur um einer Mizwa willen auf den Berg', quelle: 'Rambam, Beit HaBechira 7:2' },
    { text: 'nimmt ihn nicht als Abkürzung', quelle: 'Berachot 9:5; 62b; Rambam, Beit HaBechira 7:2' },
  ],

  rollen: {
    pilger: {
      name: 'der Pilger',
      he: 'הַנִּכְנָס לְהַר הַבַּיִת',
      wer: 'jisrael',
      anzahl: 1,
      voraussetzungen: [{ text: 'ist rein, und ihm fehlt kein Sühnopfer', quelle: 'Kelim 1:8' }],
      zugang: { bis: 'jisrael', quelle: 'Kelim 1:8; Rambam, Beit HaBechira 7:18–19' },
      quelle: 'Middot 2:2; Rambam, Beit HaBechira 7:2–5',
    },
    pilgerin: {
      name: 'die Pilgerin',
      he: 'אִשָּׁה',
      wer: 'jisrael',
      anzahl: 1,
      zugang: { bis: 'nashim', quelle: 'Tosefta Arachin 2:1; Middot 2:5' },
      quelle: 'Tosefta Arachin 2:1; Sota 1:5',
      annahme:
        'Im Hof selbst sah man Frauen nur, wenn sie ein Korban brachten; hier bringt sie keines und bleibt vor Schaar Nikanor.',
    },
    linksgeher: {
      name: 'wer links herum geht',
      he: 'מִי שֶׁאֵרְעוֹ דָּבָר, שֶׁהוּא מַקִּיף לִשְׂמֹאל',
      wer: 'jisrael',
      anzahl: 1,
      zugang: { bis: 'nashim', quelle: 'Kelim 1:8' },
      quelle: 'Middot 2:2; Semachot 6:11',
      annahme: 'Wie weit er danach hineingeht, sagen die Quellen nicht; gezeigt ist er in der Ezrat Naschim.',
    },
    begegnende: {
      name: 'die ihm begegnen',
      he: 'הָיוּ שׁוֹאֲלִין לוֹ',
      wer: 'jisrael',
      anzahl: { zahl: 2, annahme: 'Wie viele ihn fragen, steht nicht da; der Wunsch gilt in der Mehrzahl.' },
      zugang: { bis: 'berg', quelle: 'Middot 2:2' },
      quelle: 'Middot 2:2; Rambam, Beit HaBechira 7:3',
    },
    fremder: {
      name: 'der Besucher aus den Völkern',
      he: 'הַנָּכְרִי',
      wer: 'nichtjude',
      anzahl: 1,
      zugang: { bis: 'berg', quelle: 'Kelim 1:8; Rambam, Beit HaBechira 7:16' },
      quelle: 'I Melachim 8:41–43; Tosafot Jom Tow zu Middot 2:3',
    },
    torwaechter: {
      name: 'die Torhüter',
      he: 'הַשּׁוֹעֲרִים',
      wer: 'levi',
      anzahl: { zahl: 3, annahme: 'Gezeigt sind drei: am Chulda-Tor, am Soreg und vor Schaar Nikanor.' },
      posten: ['chulda-ost', 'soreg-ost', 'nikanor'],
      zugang: { bis: 'nashim', quelle: 'Kelim 1:8' },
      quelle: 'Divrei HaYamim II 23:19',
      annahme: 'Dass sie jeden Eintretenden ansprechen, steht so nicht da; im Spiel geschieht es freundlich.',
    },
  },

  geraete: {
    stab: { name: 'Wanderstab', he: 'מַקְלוֹ', traegt: 'pilger', quelle: 'Berachot 9:5' },
    schuhe: { name: 'Schuhe', he: 'מִנְעָלוֹ', traegt: 'pilger', quelle: 'Berachot 9:5' },
    geldguertel: {
      name: 'Geldgürtel',
      he: 'פֻּנְדָּתוֹ',
      traegt: 'pilger',
      quelle: 'Berachot 9:5; Bartenura zu Berachot 9:5',
    },
  },
  ereignisse: {
    tekia: {
      text: 'Nach jedem der drei Abschnitte des Gesangs blasen die Kohanim eine Tekia.',
      quelle: 'Tamid 7:3; Rambam, Temidin 6:7',
    },
  },

  ablauf: [
    {
      id: 'ablegen',
      wer: 'pilger',
      ort: 'chulda-ost-aussen',
      tut: 'legt Stab, Schuhe und Geldgürtel ab',
      he: 'לֹא יִכָּנֵס לְהַר הַבַּיִת בְּמַקְלוֹ, וּבְמִנְעָלוֹ, וּבְפֻנְדָּתוֹ',
      legt: ['stab', 'schuhe', 'geldguertel'],
      dauer: 4,
      quelle: 'Berachot 9:5; Rambam, Beit HaBechira 7:2',
      annahme: 'Wo man die Sachen lässt, steht nicht da; gezeigt ist die Schwelle vor dem Tor.',
    },
    {
      id: 'staub',
      wer: 'pilger',
      ort: 'chulda-ost-aussen',
      tut: 'wischt den Staub von den Füßen',
      he: 'וּבְאָבָק שֶׁעַל רַגְלָיו',
      dauer: 3,
      quelle: 'Berachot 9:5; Rambam, Beit HaBechira 7:2',
    },
    {
      id: 'rechts-herum',
      wer: 'pilger',
      ort: 'soreg-ost',
      braucht: ['ablegen', 'staub'],
      sonst: 'mit-stab',
      tut: 'tritt durch das rechte Tor ein und geht rechts herum',
      he: 'כָּל הַנִּכְנָסִין לְהַר הַבַּיִת, נִכְנָסִין דֶּרֶךְ יָמִין, וּמַקִּיפִין',
      quelle: 'Middot 2:2; 1:3; Rambam, Beit HaBechira 7:3; Bartenura zu Middot 2:2',
      annahme: 'Rechts ist, von Süden gesehen, der Osten; dort öffnet sich auch der Soreg.',
    },
    {
      id: 'am-soreg',
      wer: 'pilger',
      ort: 'soreg-ost',
      tut: 'wirft sich gegenüber einer der dreizehn Stellen nieder, an denen die griechischen Könige das Gitter durchbrochen hatten, und dankt für das Ende ihrer Herrschaft',
      he: 'חָזְרוּ וּגְדָרוּם, וְגָזְרוּ כְּנֶגְדָּם שְׁלֹשׁ עֶשְׂרֵה הִשְׁתַּחֲוָיוֹת',
      dauer: 7,
      quelle: 'Middot 2:3; Bartenura zu Middot 2:3; Megilla 22b',
      meinungen: [
        {
          wer: 'Mischna',
          sagt: 'Dreizehnmal, den Breschen im Soreg gegenüber.',
          quelle: 'Middot 2:3',
          gezeigt: true,
        },
        {
          wer: 'Abba Josse ben Chanan',
          sagt: 'Dreizehnmal, den dreizehn Toren gegenüber: vier im Norden, vier im Süden, drei im Osten, zwei im Westen.',
          quelle: 'Middot 2:6; Schekalim 6:3',
        },
        {
          wer: 'Haus Rabban Gamliels und Haus Rabbi Chananjas',
          sagt: 'Vierzehnmal: noch einmal vor der Holzkammer, denn dort sei der Aron verborgen.',
          quelle: 'Schekalim 6:1',
        },
      ],
    },
    {
      id: 'hinein',
      wer: 'pilger',
      ort: 'jisrael-mitte',
      tut: 'steigt durch die Ezrat Naschim und Schaar Nikanor in den Hof Jisraels und geht dabei in Ruhe und Ehrfurcht',
      he: 'וְכָל הַנִּכְנָס לָעֲזָרָה יְהַלֵּךְ בְּנַחַת',
      quelle: 'Rambam, Beit HaBechira 7:5; Berachot 9:5; Kelim 1:8',
    },
    {
      id: 'stehen',
      wer: 'pilger',
      ort: 'jisrael-mitte',
      tut: 'steht beim Gesang der Levi’im; sitzen darf im Hof niemand außer den Königen aus dem Haus Davids',
      dauer: 25,
      quelle: 'Rambam, Beit HaBechira 7:6; Tamid 7:3',
    },
    {
      id: 'niederwerfen',
      wer: 'pilger',
      ort: 'jisrael-mitte',
      nach: 'tekia',
      tut: 'wirft sich mit dem ganzen Volk nieder',
      he: 'הִגִּיעוּ לְפֶרֶק, תָּקְעוּ, וְהִשְׁתַּחֲווּ הָעָם. עַל כָּל פֶּרֶק — תְּקִיעָה, וְעַל כָּל תְּקִיעָה — הִשְׁתַּחֲוָיָה',
      dauer: 7,
      quelle: 'Tamid 7:3; Rambam, Temidin 6:7',
    },
    {
      id: 'rueckwaerts',
      wer: 'pilger',
      ort: 'nikanor-stufen',
      tut: 'geht langsam rückwärts und zur Seite hinaus, das Gesicht zum Heichal',
      he: 'וישראל במעמדן, כשהן נפטרין — לא היו מחזירין פניהן והולכין, אלא מצדדין פניהן והולכין',
      quelle: 'Joma 53a; Rambam, Beit HaBechira 7:4',
    },
    {
      id: 'links-hinaus',
      wer: 'pilger',
      ort: 'chulda-west-aussen',
      tut: 'geht weiter herum, im Norden und Westen um die Höfe, und verlässt den Berg durch das linke Tor',
      he: 'וְיוֹצְאִין דֶּרֶךְ שְׂמֹאל',
      quelle: 'Middot 2:2; 1:3; Rambam, Beit HaBechira 7:3',
    },
    {
      id: 'pilgerin-steht',
      wer: 'pilgerin',
      ort: 'nikanor-stufen',
      tut: 'steht oben auf den fünfzehn Stufen vor dem offenen Schaar Nikanor und sieht dem Dienst zu',
      dauer: 25,
      quelle: 'Middot 2:5; Sota 1:5; Tosefta Arachin 2:1',
      annahme:
        'Hier reinigte man die Wöchnerinnen, also standen Frauen an diesem Tor; dass sie auch zum Gesang dort standen, liegt nahe.',
    },
    {
      id: 'links-herum',
      wer: 'linksgeher',
      ort: 'halle-sued',
      tut: 'geht links herum, wie einer, den etwas getroffen hat',
      he: 'חוּץ מִמִּי שֶׁאֵרְעוֹ דָּבָר, שֶׁהוּא מַקִּיף לִשְׂמֹאל',
      quelle: 'Middot 2:2; Semachot 6:11',
    },
    {
      id: 'frage',
      wer: 'begegnende',
      ort: 'halle-sued',
      nach: 'links-herum',
      tut: 'kommen ihm entgegen und fragen ihn',
      sagt: { he: SAETZE.frage.he, de: SAETZE.frage.de, an: 'linksgeher' },
      dauer: 4,
      quelle: SAETZE.frage.quelle,
    },
    {
      id: 'antwort',
      wer: 'linksgeher',
      ort: 'halle-sued',
      nach: 'frage',
      tut: 'antwortet, was ihm geschehen ist',
      sagt: { he: LINKS.trauer.antwort.he, de: LINKS.trauer.antwort.de, an: 'begegnende' },
      dauer: 3,
      quelle: 'Middot 2:2; Semachot 6:11',
    },
    {
      id: 'trost',
      wer: 'begegnende',
      ort: 'halle-sued',
      nach: 'antwort',
      tut: 'wünschen ihm Trost',
      sagt: { he: LINKS.trauer.wunsch.he, de: LINKS.trauer.wunsch.de, an: 'linksgeher' },
      dauer: 5,
      quelle: 'Middot 2:2; Rambam, Beit HaBechira 7:3',
      meinungen: [
        {
          wer: 'Rabbi Meir',
          sagt: 'Zum Gebannten: »… gebe ihnen ins Herz, dass sie dich wieder aufnehmen.«',
          quelle: 'Middot 2:2',
        },
        {
          wer: 'Rabbi Josse, ebenso Rambam',
          sagt: 'Das klänge, als hätte man ihm Unrecht getan. Vielmehr: »… gebe dir ins Herz, dass du auf deine Gefährten hörst.«',
          quelle: 'Middot 2:2; Rambam, Beit HaBechira 7:3',
          gezeigt: true,
        },
      ],
    },
    {
      id: 'fremder-betet',
      wer: 'fremder',
      ort: 'soreg-ost',
      tut: 'betet vor dem Soreg zum Haus hin, wie Schlomo es bei der Einweihung für ihn erbeten hat',
      he: 'וגם אל הנכרי אשר לא מעמך ישראל הוא, ובא מארץ רחוקה למען שמך',
      dauer: 8,
      quelle: 'I Melachim 8:41–43; Tosafot Jom Tow zu Middot 2:3',
    },
    {
      id: 'tor-hueten',
      wer: 'torwaechter',
      tut: 'stehen an ihren Toren, damit niemand hineingeht, der unrein ist',
      he: 'ויעמד השוערים על שערי בית ה׳ ולא יבוא טמא לכל דבר',
      quelle: 'Divrei HaYamim II 23:19',
    },
  ],

  folgen: {
    'mit-stab': {
      name: 'Mit Stab und Schuhen auf den Berg',
      wann: 'Jemand will durch das Tor, ehe er Stab, Schuhe und Geldgürtel abgelegt und den Staub abgewischt hat.',
      geschieht: 'Ein Torhüter hält ihn freundlich an; danach geht er weiter.',
      art: 'angehalten',
      danach: 'weiter',
      quelle: 'Berachot 9:5; Rambam, Beit HaBechira 7:2',
      annahme: 'Wer ihn anhält, steht nicht da; die Levi’im hüten die Tore.',
    },
    // Wer weiter hinein will, als es ihm zusteht, bleibt an der Grenze stehen: Das gilt für alle Dienste (kern/zugang.js).
    'unrein-im-heiligtum': {
      name: 'Unrein in den Hof',
      wann: 'Ein Unreiner betritt wissentlich den Hof Jisraels oder geht noch weiter hinein.',
      geschieht: 'Darauf steht Karet; geschah es aus Versehen, bringt er ein Korban. Im Modell kommt es nicht dazu.',
      art: 'text',
      strafe: 'karet',
      quelle: 'Rambam, Biat HaMikdasch 3:12; Kelim 1:8; Bamidbar 19:13',
    },
  },
};
