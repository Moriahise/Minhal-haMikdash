// Dienstblatt »Die vier Lose«. Aufbau und Lesehilfe: schema.js. Prüfen: node werkzeuge/dienstpruefung.mjs
// Jede Stelle wurde auf Sefaria im hebräischen Text nachgelesen; »he« ist der Wortlaut der zuerst genannten Stelle.
// SAETZE, LOSE, DIENSTE und ZAHLEN braucht auch der Rechenkern; das Blatt unten benutzt dieselben Daten.

/** Was beim Losen gesprochen wird */
export const SAETZE = {
  aufruf: { he: 'מִי שֶׁטָּבַל יָבֹא וְיָפִיס', de: 'Wer untergetaucht ist, komme und lose!', quelle: 'Tamid 1:2' },
  finger: { he: 'הַצְבִּיעוּ', de: 'Streckt die Finger aus!', quelle: 'Joma 2:1; Rambam, Temidin 4:3' },
  neue: {
    he: 'חֲדָשִׁים לַקְּטֹרֶת, בֹּאוּ וְהָפִיסוּ',
    de: 'Neue zum Ketoret, kommt und lost!',
    quelle: 'Joma 2:4; Tamid 5:2',
  },
  alle: {
    he: 'חֲדָשִׁים עִם יְשָׁנִים, מִי מַעֲלֶה אֵבָרִים מִן הַכֶּבֶשׁ לַמִּזְבֵּחַ',
    de: 'Neue und Alte: Wer trägt die Glieder von der Rampe auf den Altar?',
    quelle: 'Joma 2:4; Tamid 5:2',
  },
};
/** Auf welche Zahl man sich einigen kann. Rambam nennt auch tausend; das dauerte hier zu lange. */
export const ZAHLEN = [80, 100];

/** Die vier Lose eines Morgens; dienst = was der Gewinner tut (beim zweiten Los DIENSTE) */
export const LOSE = [
  {
    id: 'asche',
    name: 'Erstes Los',
    dienst: 'die Asche heben',
    he: 'וְזֶה הַפַּיִס הָרִאשׁוֹן',
    quelle: 'Joma 2:2; Rambam, Temidin 4:5',
  },
  {
    id: 'tamid',
    name: 'Zweites Los',
    dienst: 'die dreizehn Dienste am Tamid',
    he: 'הַפַּיִס הַשֵּׁנִי',
    quelle: 'Joma 2:3; Rambam, Temidin 4:6',
  },
  {
    id: 'ketoret',
    name: 'Drittes Los',
    dienst: 'das Ketoret darbringen',
    he: 'הַפַּיִס הַשְּׁלִישִׁי',
    quelle: 'Joma 2:4; Rambam, Temidin 4:7',
  },
  {
    id: 'glieder',
    name: 'Viertes Los',
    dienst: 'die Glieder von der Rampe auf den Altar tragen',
    he: 'וְהָרְבִיעִי',
    quelle: 'Joma 2:4; Rambam, Temidin 4:8',
  },
];
/** Die dreizehn Dienste des zweiten Loses: erst der Gewinner, dann die neben ihm stehen, der Reihe nach */
export const DIENSTE = [
  { name: 'das Tamid schlachten', he: 'מִי שׁוֹחֵט' },
  { name: 'das Blut empfangen und an den Altar sprengen', he: 'מִי זוֹרֵק' },
  { name: 'den goldenen Altar von der Asche reinigen', he: 'מִי מְדַשֵּׁן מִזְבֵּחַ הַפְּנִימִי' },
  { name: 'die Menora reinigen und die Lampen richten', he: 'וּמִי מְדַשֵּׁן אֶת הַמְּנוֹרָה' },
  { name: 'Kopf und Hinterbein auf die Rampe tragen', he: 'הָרֹאשׁ וְהָרֶגֶל' },
  { name: 'die beiden Vorderbeine auf die Rampe tragen', he: 'וּשְׁתֵּי הַיָּדַיִם' },
  { name: 'Schwanzstück und Hinterbein auf die Rampe tragen', he: 'הָעֹקֶץ וְהָרֶגֶל' },
  { name: 'Brust und Hals auf die Rampe tragen', he: 'וְהֶחָזֶה וְהַגֵּרָה' },
  { name: 'die beiden Seiten auf die Rampe tragen', he: 'וּשְׁתֵּי הַדְּפָנוֹת' },
  { name: 'die Eingeweide auf die Rampe tragen', he: 'וְהַקְּרָבַיִם' },
  { name: 'das feine Mehl darbringen', he: 'וְהַסֹּלֶת' },
  { name: 'die Chawitin darbringen', he: 'וְהַחֲבִתִּים' },
  { name: 'den Wein bringen', he: 'וְהַיָּיִן' },
];

export default {
  id: 'vier-lose',
  name: 'Payis · Die vier Lose',
  he: 'אַרְבָּעָה פְיָסוֹת',
  kurz:
    'Viermal am Morgen entscheidet das Los in der Lischkat HaGasit, wer dient. Man einigt sich auf eine Zahl, jeder ' +
    'streckt einen oder zwei Finger aus, und der Aufseher zählt die Finger im Kreis, bis die Zahl voll ist.',
  quelle: 'Joma 2:1–4; Joma 25a; Rambam, Temidin 4:1–8',

  beginn: [
    {
      um: 'morgengrauen',
      text: 'das erste vor dem Heben der Asche; das dritte und vierte nach dem Schma, ehe man das Ketoret darbringt',
      quelle: 'Rambam, Temidin 4:1; 6:1; 6:4; Tamid 5:1–2',
    },
    { an: 'wallfahrtsfest', um: 'mittleres-nachtdrittel', quelle: 'Joma 1:8; Rambam, Temidin 2:11' },
    {
      an: 'jom-kippur',
      um: 'mitternacht',
      text: 'nur das erste; danach dient an diesem Tag der Kohen Gadol allein',
      quelle: 'Rambam, Awodat Jom HaKippurim 4:1; 1:2; Joma 1:8',
      meinungen: [
        {
          wer: 'Rambam, ebenso Riwa und ein Pijut, den Tosafot anführen',
          sagt: 'Auch in dieser Nacht lost man, wer die Asche hebt.',
          quelle: 'Rambam, Awodat Jom HaKippurim 4:1; Tosafot zu Joma 20b',
          gezeigt: true,
        },
        {
          wer: 'Eine Lesart im Talmud, die Tosafot besprechen',
          sagt: 'Man beginnt um Mitternacht, um den Kohen Gadol zu schonen; daraus folgern sie, dass er auch die Asche selbst hebt.',
          quelle: 'Joma 20b; Tosafot zu Joma 20b',
        },
      ],
    },
  ],
  dauerAnnahme: 'Die Quellen nennen keine Dauer; angesetzt ist, was Menschen ohne Hast dafür brauchen.',

  meinungen: [
    {
      wer: 'Mischna',
      sagt: 'Viermal kommt man zusammen; das zweite Los ist erst, wenn Holz und Feuer geordnet sind.',
      quelle: 'Joma 2:2; Tamid 2:5; 3:1',
      gezeigt: true,
    },
    {
      wer: 'Rambam',
      sagt: 'Das erste und das zweite Los folgen unmittelbar aufeinander.',
      quelle: 'Rambam, Temidin 6:1',
    },
  ],

  rollen: {
    aufseher: {
      name: 'Aufseher über die Lose (Memune)',
      he: 'הַמְּמֻנֶּה',
      wer: 'kohen',
      anzahl: 1,
      zugang: { bis: 'kohanim', quelle: 'Kelim 1:8' },
      quelle: 'Joma 2:1; Rambam, Temidin 4:1',
      annahme: 'Dass er selbst Kohen ist, sagt die Mischna nicht ausdrücklich.',
    },
    kohanim: {
      name: 'Kohanim des Beit Aw, der heute dient',
      he: 'כָּל כֹּהֲנֵי בָּתֵּי אָבוֹת שֶׁל יוֹם',
      wer: 'kohen',
      anzahl: {
        zahl: 22,
        annahme:
          'Überliefert ist nur, dass dreizehn von ihnen das zweite Los gewinnen; zweiundzwanzig wie im bisherigen Bild.',
      },
      voraussetzungen: [
        { text: 'sind untergetaucht', quelle: 'Tamid 1:2; Joma 3:3' },
        {
          text: 'tragen beim Losen schon die Priesterkleider',
          quelle: 'Rambam, Temidin 4:1; Joma 24b',
        },
      ],
      zugang: { bis: 'kohanim', quelle: 'Kelim 1:8' },
      quelle: 'Rambam, Temidin 4:1',
      meinungen: [
        { wer: 'Raw Scheschet, ebenso Rambam', sagt: 'Man lost in den heiligen Kleidern: Beim Losen hebt man einem die Mizneffet ab.', quelle: 'Joma 24b; 25a; Rambam, Temidin 4:1', gezeigt: true }, // prettier-ignore
        { wer: 'Raw Nachman', sagt: 'Man lost in gewöhnlichen Kleidern, damit sich niemand mit Gewalt vordrängt und gleich dient.', quelle: 'Joma 24b' }, // prettier-ignore
      ],
    },
  },

  ablauf: [
    {
      id: 'kreis',
      wer: ['aufseher', 'kohanim'],
      ort: 'gasit',
      tut: 'stellen sich im Kreis auf, der Aufseher bei ihnen',
      he: 'וְהֵן עוֹמְדִין בְּהַקָּפָה',
      dauer: 20,
      quelle: 'Rambam, Temidin 4:1; Joma 25a',
    },
    {
      id: 'mizneffet',
      wer: 'aufseher',
      ort: 'gasit',
      tut: 'hebt einem die Kopfbedeckung ab und setzt sie ihm wieder auf: Bei ihm beginnt das Zählen',
      he: 'וְהַמְמֻנֶּה נוֹטֵל מִצְנֶפֶת מֵעַל רֹאשׁוֹ שֶׁל אֶחָד מֵהֶן וּמַחֲזִירָהּ',
      dauer: 5,
      quelle: 'Rambam, Temidin 4:1; Joma 25a',
    },
    {
      id: 'zahl',
      wer: ['aufseher', 'kohanim'],
      ort: 'gasit',
      tut: 'einigen sich auf eine Zahl, größer als alle Finger zusammen, damit niemand vorausrechnet',
      he: 'וּמַסְכִּימִין עַל מִנְיַן שְׁמוֹנִים מֵאָה אוֹ אֶלֶף',
      dauer: 5,
      quelle: 'Rambam, Temidin 4:3',
      annahme: 'Den Grund für die große Zahl nennt Rambam hier nicht; er liegt nahe.',
    },
    {
      id: 'finger-heraus',
      wer: 'aufseher',
      ort: 'gasit',
      tut: 'fordert sie auf, die Finger auszustrecken',
      sagt: { he: SAETZE.finger.he, de: SAETZE.finger.de, an: 'kohanim', laut: true },
      dauer: 2,
      quelle: 'Joma 2:1; Rambam, Temidin 4:3',
    },
    {
      id: 'finger',
      wer: 'kohanim',
      ort: 'gasit',
      nach: 'finger-heraus',
      tut: 'strecken einen oder zwei Finger aus, nie den Daumen',
      he: 'וּמָה הֵן מוֹצִיאִין? אַחַת אוֹ שְׁתַּיִם, וְאֵין מוֹצִיאִין אֲגֻדָּל בַּמִּקְדָּשׁ',
      dauer: 3,
      quelle: 'Joma 2:1; Rambam, Temidin 4:3',
      meinungen: [
        { wer: 'Mischna und Rambam', sagt: 'Einen oder zwei; gezählt wird, was ausgestreckt ist.', quelle: 'Joma 2:1; Rambam, Temidin 4:3', gezeigt: true }, // prettier-ignore
        { wer: 'Baraita', sagt: 'Der Gesunde streckt einen aus; zwei nur der Kranke, und sie zählen ihm als einer.', quelle: 'Joma 23a' }, // prettier-ignore
      ],
    },
    {
      id: 'zaehlen',
      wer: 'aufseher',
      ort: 'gasit',
      nach: 'finger',
      tut: 'zählt reihum die Finger, nicht die Menschen, denn Jisrael zählt man nicht; bei wessen Finger die Zahl voll ist, der hat gewonnen',
      he: 'וּמוֹנֶה עַל אֶצְבְּעוֹתֵיהֶן וְחוֹזֵר חָלִילָה עַד שֶׁיַּשְׁלִים הַמִּנְיָן',
      dauer: 30,
      quelle: 'Rambam, Temidin 4:3–4; Joma 22b; I Schmuel 15:4',
    },
    {
      id: 'zuteilen',
      wer: 'aufseher',
      ort: 'gasit',
      nach: 'zaehlen',
      tut: 'nennt den Gewinner; beim zweiten Los gewinnen die zwölf neben ihm mit, der Reihe nach',
      he: 'שְׁלֹשָׁה עָשָׂר כֹּהֲנִים זָכוּ בוֹ',
      dauer: 6,
      quelle: 'Joma 2:3; Joma 25b; Rambam, Temidin 4:5–8',
      meinungen: [
        { wer: 'Mischna und Rambam', sagt: 'Wer die Glieder von der Rampe auf den Altar trägt, wird im vierten Los bestimmt.', quelle: 'Joma 2:4; Tamid 5:2; Rambam, Temidin 4:8', gezeigt: true }, // prettier-ignore
        { wer: 'Rabbi Elieser ben Jaakow', sagt: 'Wer sie auf die Rampe gebracht hat, trägt sie auch auf den Altar; dafür braucht es kein Los.', quelle: 'Tamid 5:2; Joma 26a' }, // prettier-ignore
      ],
    },
    {
      id: 'auskleiden',
      wer: 'kohanim',
      ort: 'gasit',
      nach: 'zuteilen',
      tut: 'die heute keinen Dienst bekommen haben, übergeben sich den Chasanim, die ihnen die heiligen Kleider abnehmen; bis sie die eigenen anhaben, behalten sie die Hosen an',
      he: 'מְסָרוּם לַחַזָּנִים, הָיוּ מַפְשִׁיטִין אוֹתָם אֶת בִּגְדֵיהֶם, וְלֹא הָיוּ מַנִּיחִין עֲלֵיהֶם אֶלָּא מִכְנָסַיִם בִּלְבָד',
      dauer: 30,
      quelle: 'Tamid 5:3; Rambam, Temidin 4:2',
    },
  ],

  folgen: {
    daumen: {
      name: 'Wer den Daumen ausstreckt',
      wann: 'Jemand streckt beim Losen den Daumen aus.',
      geschieht:
        'Er zählt nicht, denn den Daumen kann man schnell ausstrecken und wieder einziehen, um zu betrügen. Nach einer Baraita schlug ihn der Aufseher dafür mit einer Peitsche.',
      art: 'text',
      quelle: 'Joma 23a; Rambam, Temidin 4:3',
    },
    gedraenge: {
      name: 'Warum es das Los gibt',
      wann: 'Früher durfte jeder die Asche heben, der wollte. Waren es viele, liefen sie die Rampe hinauf, und wer zuerst oben war, durfte es.',
      geschieht:
        'Einmal stieß einer den anderen, und er brach sich das Bein. Da ordnete das Beit Din an, dass nur noch das Los entscheidet. Die Baraita erzählt sogar von einem Mord auf der Rampe.',
      art: 'text',
      quelle: 'Joma 2:1–2; Joma 23a',
    },
  },
};
