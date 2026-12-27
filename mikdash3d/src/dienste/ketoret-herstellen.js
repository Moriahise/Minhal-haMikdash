// Dienstblatt »Ketoret herstellen«. Aufbau und Lesehilfe: schema.js. Prüfen: node werkzeuge/dienstpruefung.mjs
// Jede Stelle wurde im hebräischen Text nachgelesen; »he« ist der Wortlaut der zuerst genannten Stelle. Gewichte und
// Deutungen der elf Gewürze: daten/ketoret.js. Umrechnungen für zu Hause fehlen mit Absicht (Schemot 30:37–38).
const asara = { bis: 'kohanim', quelle: 'Kelim 1:8; Rambam, Klei HaMikdasch 2:6' };
export default {
  id: 'ketoret-herstellen',
  name: 'Pitum HaKetoret · Das Ketoret herstellen',
  he: 'פִּטּוּם הַקְּטֹרֶת',
  kurz:
    'Einmal im Jahr bereitet das Haus Awtinas das Ketoret für alle Tage: elf Gewürze, zusammen 368 Mane, jedes für sich ' +
    'gestoßen und dann gemischt. 365 Mane sind für die Tage des Sonnenjahres, drei für Jom Kippur.',
  quelle: 'Schemot 30:34–38; Keritot 6a–b; Rambam, Klei HaMikdasch 2:1–10',

  beginn: [
    {
      um: 4,
      text: 'einmal im Jahr, aus der neuen Teruma, die mit Rosch Chodesch Nissan beginnt',
      quelle: 'Rambam, Klei HaMikdasch 2:1; Rambam, Schekalim 4:11–12; Schekalim 4:5',
      annahme: 'Tag und Stunde nennen die Quellen nicht; gezeigt ist der erste Werktag nach Rosch Chodesch Nissan.',
    },
    {
      an: 'jom-kippur',
      um: 4,
      text: 'die drei Mane, noch einmal gestoßen, am Tag davor',
      quelle: 'Keritot 6b; Rambam, Klei HaMikdasch 2:3',
      annahme: 'Die Stunde am Tag davor ist nicht genannt.',
    },
  ],
  dauerAnnahme:
    'Die Quellen nennen keine Dauer. Gezeigt ist ein kleiner Teil der Arbeit, und was Monate auseinanderliegt, folgt gleich aufeinander',
  voraussetzungen: [
    {
      text: 'Die Gewürze sind aus der Terumat HaLischka gekauft',
      quelle: 'Schekalim 4:5; Rambam, Schekalim 4:1; 4:12',
    },
    {
      text: 'Alle Gefäße sind geweiht; aus Ungeweihtem oder in einem ungeweihten Gefäß wird das Ketoret untauglich',
      quelle: 'Rambam, Klei HaMikdasch 2:6',
    },
  ],
  meinungen: [
    {
      wer: 'Weise',
      sagt: 'Man darf nach und nach bereiten, auch jeden Tag, solange die Gewichte im Verhältnis stimmen',
      quelle: 'Keritot 6b; Rambam, Klei HaMikdasch 2:8',
      gezeigt: true,
    },
    {
      wer: 'Rabban Schimon ben Gamliel im Namen des Segan',
      sagt: 'Einmal in sechzig oder siebzig Jahren machte man wegen des Übrigen nur die Hälfte; von einem Drittel oder Viertel hat er nichts gehört',
      quelle: 'Keritot 6b',
    },
  ],

  rollen: {
    meister: {
      name: 'einer vom Haus Awtinas',
      he: 'שֶׁל בֵּית אַבְטִינָס',
      wer: 'kohen',
      anzahl: { zahl: 1, annahme: 'Wie viele daran arbeiten, sagen die Quellen nicht; einer genügt, um es zu zeigen.' },
      voraussetzungen: [
        {
          text: 'kennt das Kraut, das den Rauch gerade aufsteigen lässt',
          quelle: 'Rambam, Klei HaMikdasch 2:2; Joma 38a',
        },
      ],
      zugang: asara,
      quelle: 'Joma 3:11; Joma 38a; Schekalim 5:1',
      annahme: 'Dass alle, die daran arbeiten, Kohanim sind, steht nicht ausdrücklich da.',
    },
    helfer: {
      name: 'der Gehilfe',
      he: 'הָאֻמָּנִין',
      wer: 'kohen',
      anzahl: { zahl: 1, annahme: 'Die Quellen sprechen von Handwerkern in der Mehrzahl, ohne Zahl.' },
      zugang: asara,
      quelle: 'Schekalim 4:5; Keritot 6a',
    },
    vorsteher: {
      name: 'der Vorsteher über das Ketoret',
      he: 'הַמְּמֻנֶּה עַל הַקְּטֹרֶת',
      wer: 'kohen',
      anzahl: 1,
      zugang: asara,
      quelle: 'Schekalim 5:1; Rambam, Klei HaMikdasch 7:15',
    },
  },
  geraete: {
    waage: { name: 'die Waage', liegt: 'ketoret-waage', annahme: 'Verlangt ist genaues Gewicht (Rambam, Klei HaMikdasch 2:2); wie die Waage aussah, ist nicht überliefert.' }, // prettier-ignore
    borit: { name: 'Borit Karschina, neun Kab', he: 'בֹּרִית כַּרְשִׁינָה', liegt: 'ketoret-bottich', quelle: 'Keritot 6a; Rambam, Klei HaMikdasch 2:5' }, // prettier-ignore
    wein: { name: 'Jein Kafrisin, einundzwanzig Kab', he: 'יֵין קַפְרִיסִין', liegt: 'ketoret-bottich', quelle: 'Keritot 6a; Rambam, Klei HaMikdasch 2:5' }, // prettier-ignore
    moerser: {
      name: 'der kupferne Mörser »aus den Tagen Mosches«',
      he: 'מַכְתֶּשֶׁת',
      liegt: 'ketoret-moerser',
      quelle: 'Arachin 10b',
      annahme: 'Form und Größe sind frei gestaltet.',
    },
    stoessel: { name: 'der Stößel', liegt: 'ketoret-moerser', annahme: 'Zum Stoßen gehört ein Stößel; beschrieben ist er nicht.' }, // prettier-ignore
  },

  ablauf: [
    {
      id: 'wiegen',
      wer: 'meister',
      ort: 'ketoret-waage',
      tut: 'wiegt die elf Gewürze, eines nach dem anderen, zusammen 368 Mane',
      he: 'מִשְׁקַל הַכֹּל שְׁלֹשׁ מֵאוֹת וְשִׁשִּׁים וּשְׁמוֹנָה מָנֶה',
      dauer: 31,
      nimmt: 'waage',
      benutzt: 'waage',
      legt: 'waage',
      quelle: 'Rambam, Klei HaMikdasch 2:3; Keritot 6a',
    },
    {
      id: 'tragen',
      wer: 'helfer',
      ort: 'ketoret-moerser',
      nach: 'wiegen',
      tut: 'trägt das Gewogene zum Mörser, jedes in seiner eigenen Schale',
      dauer: 5,
      annahme: 'Weil jedes für sich gestoßen wird, bleiben die Gewürze bis dahin getrennt.',
    },
    {
      id: 'abreiben',
      wer: 'meister',
      ort: 'ketoret-bottich',
      tut: 'reibt die Ziporen mit Borit Karschina ab, »damit sie schön wird«',
      he: 'בּוֹרִית כַּרְשִׁינָה, שֶׁשָּׁפִין בָּהּ אֶת הַצִּיפּוֹרֶן כְּדֵי שֶׁתְּהֵא נָאָה',
      dauer: 10,
      nimmt: 'borit',
      benutzt: 'borit',
      legt: 'borit',
      quelle: 'Keritot 6a; Rambam, Klei HaMikdasch 2:5',
    },
    {
      id: 'einlegen',
      wer: 'meister',
      ort: 'ketoret-bottich',
      tut: 'legt die Ziporen in Jein Kafrisin ein, »damit sie kräftig wird«; hat man keinen, in alten, sehr starken Weißwein',
      he: 'יֵין קַפְרִיסִין, שֶׁשּׁוֹרִין בּוֹ אֶת הַצִּיפּוֹרֶן כְּדֵי שֶׁתְּהֵא עַזָּה',
      dauer: 7,
      nimmt: 'wein',
      benutzt: 'wein',
      legt: 'wein',
      quelle: 'Keritot 6a; Rambam, Klei HaMikdasch 2:5',
    },
    {
      id: 'stossen',
      wer: 'meister',
      ort: 'ketoret-moerser',
      nach: 'tragen',
      tut: 'stößt jedes Gewürz für sich, sehr fein',
      he: 'וְאַחַר כָּךְ שׁוֹחֵק כָּל אֶחָד מִן הַסַּמָּנִים בִּפְנֵי עַצְמוֹ הָדֵק',
      dauer: 32,
      nimmt: ['moerser', 'stoessel'],
      benutzt: ['moerser', 'stoessel'],
      legt: ['moerser', 'stoessel'],
      quelle: 'Rambam, Klei HaMikdasch 2:5; Arachin 10b',
    },
    {
      id: 'rufen',
      wer: 'vorsteher',
      ort: 'ketoret-moerser',
      mit: 'stossen',
      tut: 'ruft im Takt der Schläge, denn »die Stimme tut den Gewürzen gut«',
      he: 'כְּשֵׁם שֶׁהַדִּיבּוּר רַע לַיַּיִן, כֵּן הַדִּיבּוּר יָפֶה לַבְּשָׂמִים',
      sagt: { he: 'הֵיטֵב הָדֵק, הָדֵק הֵיטֵב', de: 'Gut und fein, fein und gut!', an: 'meister', laut: true },
      dauer: 32,
      quelle: 'Keritot 6b',
      meinungen: [
        { wer: 'Raschi', sagt: 'Der Vorsteher sagt es zu dem, der stößt', quelle: 'Keritot 6b', gezeigt: true },
        { wer: 'Rambam', sagt: 'Wer stößt, sagt es selbst, solange er stößt', quelle: 'Rambam, Klei HaMikdasch 2:5' },
      ],
    },
    {
      id: 'mischen',
      wer: 'meister',
      ort: 'ketoret-trog',
      tut: 'mischt alle elf',
      he: 'וּמְעָרֵב הַכֹּל',
      dauer: 11,
      braucht: ['wiegen', 'stossen'],
      sonst: 'fehlt-eines',
      quelle: 'Rambam, Klei HaMikdasch 2:5',
    },
    {
      id: 'zusaetze',
      wer: 'meister',
      ort: 'ketoret-trog',
      tut: 'gibt ein Viertel Kab Salz aus Sedom dazu, ein wenig Kipat HaJarden und ein wenig Maale Aschan',
      he: 'מוֹסִיפִין לָהּ רֹבַע הַקַּב מֶלַח סְדוֹמִית, וְכִפַּת הַיַּרְדֵּן וּמַעֲלֶה עָשָׁן כָּל שֶׁהוּא',
      dauer: 11,
      quelle: 'Rambam, Klei HaMikdasch 2:3; Keritot 6a',
      annahme: 'Dass es erst nach dem Mischen dazukommt; Rambam nennt es nach dem Stoßen.',
    },
    {
      id: 'teilen',
      wer: 'meister',
      ort: 'ketoret-gefaesse',
      tut: 'legt 365 Mane für die Tage des Sonnenjahres zurück und drei für Jom Kippur',
      he: 'שְׁלֹשׁ מֵאוֹת וְשִׁשִּׁים וַחֲמִשָּׁה מָנֶה כְּנֶגֶד יְמוֹת הַחַמָּה',
      dauer: 11,
      quelle: 'Rambam, Klei HaMikdasch 2:3; Keritot 6a',
      annahme: 'Dass die drei gleich beiseitegelegt werden, und die beiden Gefäße.',
    },
    {
      id: 'ausbreiten',
      wer: 'meister',
      ort: 'ketoret-tuch',
      tut: 'gibt es im Lauf des Jahres zweimal in den Mörser zurück; im Sommer breitet er es aus, in der Regenzeit häuft er es auf',
      he: 'הָיוּ מַחֲזִירִין אוֹתָהּ לְמַכְתֶּשֶׁת פַּעֲמַיִם בְּשָׁנָה, בִּימוֹת הַחַמָּה פְּזוּרָה, שֶׁלֹּא תִּתְעַפֵּשׁ, בִּימוֹת הַגְּשָׁמִים צְבוּרָה, כְּדֵי שֶׁלֹּא תָּפוּג רֵיחָהּ',
      dauer: 15,
      quelle: 'Keritot 6b; Rambam, Klei HaMikdasch 2:7',
      annahme: 'Tuch und Brett.',
    },
    {
      id: 'feinst',
      wer: 'meister',
      ort: 'ketoret-moerser',
      tut: 'stößt am Tag vor Jom Kippur die drei Mane noch einmal, bis sie »fein vom Feinen« sind',
      he: 'נוֹתֵן אוֹתָהּ לְמַכְתֶּשֶׁת בְּעֶרֶב יוֹם הַכִּפּוּרִים, וְשׁוֹחֲקָן יָפֶה יָפֶה, כְּדֵי שֶׁתְּהֵא דַּקָּה מִן הַדַּקָּה',
      dauer: 16,
      nimmt: ['moerser', 'stoessel'],
      benutzt: ['moerser', 'stoessel'],
      legt: ['moerser', 'stoessel'],
      quelle: 'Keritot 6b; Rambam, Klei HaMikdasch 2:3; Joma 4:4',
    },
  ],

  folgen: {
    honig: {
      name: 'Honig im Ketoret',
      he: 'נָתַן לְתוֹכָהּ דְּבַשׁ כָּל שֶׁהוּא פְּסָלָהּ',
      wann: 'Man gibt auch nur ein klein wenig Honig hinein',
      geschieht: 'Das Ganze ist untauglich',
      art: 'text',
      quelle: 'Rambam, Klei HaMikdasch 2:8; Keritot 6a',
    },
    'fehlt-eines': {
      name: 'Eines der Gewürze fehlt',
      he: 'חִסֵּר אֶחָד מִסַּמְמָנֶיהָ חַיָּב מִיתָה, שֶׁהֲרֵי נַעֲשֵׂית קְטֹרֶת זָרָה',
      wann: 'Man lässt auch nur eines der Gewürze weg',
      geschieht: 'Es ist fremdes Ketoret, und darauf steht der Tod durch den Himmel',
      art: 'text',
      strafe: 'himmel',
      quelle: 'Rambam, Klei HaMikdasch 2:8; Keritot 6a',
    },
    eigennutz: {
      name: 'Für sich selbst bereitet',
      he: 'אִישׁ אֲשֶׁר יַעֲשֶׂה כָמוֹהָ לְהָרִיחַ בָּהּ וְנִכְרַת מֵעַמָּיו',
      wann: 'Man macht diese Mischung nach ihren Gewichten, um daran zu riechen, auch nur die Hälfte oder ein Drittel',
      geschieht:
        'Mit Absicht: Karet; aus Versehen: ein Chatat. Wer es tut, um es zu lernen oder um es der Gemeinde zu übergeben, ist frei',
      art: 'text',
      strafe: 'karet',
      quelle: 'Schemot 30:38; Rambam, Klei HaMikdasch 2:9–10; Keritot 6a',
    },
  },
};
