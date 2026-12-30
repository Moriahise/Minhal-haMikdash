// Ein ganzer Tag aus einer Rolle: fünf Menschen, je ein Tag im Mikdasch, von der ersten Handlung bis zum Hinausgehen. Der größte
// Teil besteht aus den Diensten, die es schon einzeln gibt (daten/mitdienen.js); hier steht, wer welche davon an einem Tag
// tut und in welcher Reihenfolge, dazu die Schritte, die dazwischen fehlten.
// Wer was tun darf, sagt die Halacha:
//   Wer am Morgen einen Dienst gewonnen hat, tut ihn auch am Nachmittag; nur für das Ketoret lost man neu (Joma 26a; Rambam,
//   Temidin 4:8). Am Schabbat bringt die hinausgehende Wache Tamid und Mussaf dar, die neue das Tamid des Nachmittags
//   (Sukka 56b; Rambam, Temidin 4:9). Ein Sänger hilft keinem Torhüter und ein Torhüter keinem Sänger (Arachin 11b; Rambam,
//   Klei HaMikdasch 3:10). Und bei jedem Korban der Gemeinde steht ganz Jisrael durch die Anschei Maamad (Taanit 4:2).
// Reine Daten. TEILE eines Tages: { aus: Dienst, kapitel | nur | ohne: welche Schritte, als Liste oder (tag) => Liste }
// oder { schritte: eigene }; wenn(tag) = gibt es den Teil heute; ohne »name« gehört er zum Kapitel davor.
import { GAST } from './gaeste.js';
import { PSALMENTAG } from './leviim.js';

const HEICHAL = [112, 62, 26];
const wochentag = (n) => `der ${PSALMENTAG[n].replace(/en$/, 'e')} Tag`;

// ---------- Kohen ----------
const ERSTES_LOS = {
  id: 'erstes-los',
  titel: 'Das erste Los',
  he: 'הַפַּיִס הָרִאשׁוֹן',
  wer: 3440,
  als: 'einer im Kreis',
  um: ['Payis 1', 5],
  bei: { clip: 'Point', halt: 1 },
  vor: 8,
  dauer: 10,
  text: 'Wer untergetaucht ist, steht im Kreis der Lischkat HaGasit. Einer von euch wird die Asche heben.',
  dabei:
    'Früher liefen sie um die Wette die Rampe hinauf. Einmal stieß einer den anderen, und der brach sich das Bein. Seither gilt das Los.',
  spruch: 'הִתְקִינוּ שֶׁלֹּא יְהוּ תוֹרְמִין אֶת הַמִּזְבֵּחַ אֶלָּא בְּפַיִס',
  quelle: 'Joma 2:1–2; Tamid 1:2; Rambam, Temidin 4:5',
  frage: {
    text: 'Wer hebt heute die Asche?',
    wahl: ['Wer zuerst oben auf dem Altar ist', 'Wen das Los trifft'],
    richtig: 1,
    falsch: 'So war es einmal, bis sich einer dabei verletzte. Da richtete das Beit Din das Los ein.',
    quelle: 'Joma 2:2',
  },
};
const NACHTFEUER = {
  id: 'nachtfeuer',
  titel: 'Es brennt die ganze Nacht',
  he: 'כָּל הַלַּיְלָה עַד הַבֹּקֶר',
  wer: 3104,
  als: 'Kohen am Feuer',
  um: ({ hofZu, simchaAbend }) => (simchaAbend ? 21 : hofZu + 0.05),
  bei: { clip: 'Stoke', spaeter: true }, // er schürt schon, bevor die Tore zugehen
  suche: 9000,
  vor: 4,
  dauer: 9,
  text: 'Die Tore sind zu. Oben verbrennen die Glieder und das Fett von heute, und du schürst das Feuer.',
  dabei: 'Morgen dient ein anderes Vaterhaus. Heute warst du hier, von der Nachtwache bis wieder in die Nacht.',
  spruch: 'הִוא הָעֹלָה עַל מוֹקְדָה עַל הַמִּזְבֵּחַ כָּל הַלַּיְלָה עַד הַבֹּקֶר',
  de: 'Sie, die Ola, bleibe auf ihrer Brandstätte auf dem Altar die ganze Nacht bis zum Morgen.',
  quelle: 'Wajikra 6:2; Berachot 1:1; Rambam, Maasse HaKorbanot 4:2; Klei HaMikdasch 4:11',
  texte: ({ simchaAbend }) =>
    simchaAbend
      ? { text: 'Unten im Frauenhof tanzen und singen sie. Hier oben verbrennen die Glieder und das Fett von heute, und du schürst das Feuer.' } // prettier-ignore
      : null,
  frage: {
    text: 'Es ist Nacht. Darf man noch Glieder auflegen?',
    wahl: ['Ja, wenn das Blut am Tag gesprengt wurde', 'Nein, der Dienst endet mit der Sonne'],
    richtig: 0,
    falsch:
      'Das Blut sprengt man nur am Tag. Was es erlaubt hat, legt man die ganze Nacht auf; die Weisen sagten: bis Mitternacht, um nichts zu versäumen.',
    quelle: 'Berachot 1:1; Rambam, Maasse HaKorbanot 4:1–2',
  },
};
const NEUES_LOS = {
  id: 'nicht-noch-einmal',
  titel: 'Nicht noch einmal',
  he: 'חֲדָשִׁים לַקְּטֹרֶת',
  wer: 3440,
  als: 'der das Ketoret schon dargebracht hat',
  um: ['^Tamid · Nachmittag', 0],
  bei: { clip: 'Point' },
  vor: 7,
  dauer: 9,
  text: 'Der Memune ruft zum Los für das Ketoret am Nachmittag. Du hast es heute früh dargebracht.',
  dabei: 'Du trittst zurück, und ein anderer strahlt. So kommt es zu möglichst vielen.',
  spruch: 'חֲדָשִׁים לַקְּטֹרֶת, בּוֹאוּ וְהָפִיסוּ',
  de: 'Ihr Neuen zum Ketoret, kommt und lost!',
  quelle: 'Tamid 5:2; Joma 26a; Rambam, Temidin 4:7–8',
  frage: {
    text: 'Streckst du den Finger aus?',
    wahl: ['Ja, vielleicht trifft es mich wieder', 'Nein, die Neuen sind an der Reihe'],
    richtig: 1,
    falsch: 'Lost, wer es noch nie dargebracht hat. Nur wenn alle es schon einmal taten, behält es der vom Morgen.',
    quelle: 'Rambam, Temidin 4:7–8; Joma 26a',
  },
};

// ---------- Levi, Sänger ----------
const SINGT = { wer: 3001, als: 'einer der zwölf Sänger' };
const LEHRE = {
  id: 'lehrjahre',
  titel: 'Fünf Jahre lernen',
  he: 'חָמֵשׁ לִלְמֹד',
  wer: GAST.lehrer,
  als: 'Sänger, der lehrt',
  um: 11.5,
  bei: { jetzt: true },
  vor: 4,
  dauer: 9,
  schau: [201.2, 43.4, 9],
  text: 'Vor der Kammer der Instrumente lernen die Jungen. Einer ist heute fünfundzwanzig geworden und möchte auf den Duchan.',
  dabei:
    'Er lernt weiter. Auch das hat man von hier: Wer nach fünf Jahren kein gutes Zeichen sieht, sieht keines mehr.',
  spruch: 'חֲמֵשׁ וְעֶשְׂרִים לְתַלְמוּד, וּשְׁלֹשִׁים לַעֲבוֹדָה',
  quelle: 'Chullin 24a; Rambam, Klei HaMikdasch 3:7',
  annahme: 'Ort und Stunde des Lernens sind nicht überliefert.',
  frage: {
    text: 'Darf er heute mitsingen?',
    wahl: ['Ja, das Alter hat er', 'Noch nicht, erst lernt er fünf Jahre'],
    richtig: 1,
    falsch: 'Einmal heißt es »von fünfundzwanzig an«, einmal »von dreißig an«: fünf Jahre zum Lernen, dann der Dienst.',
    quelle: 'Bamidbar 8:24; 4:3; Chullin 24a',
  },
};
const KNABEN = {
  id: 'knaben',
  titel: 'Würze im Lied',
  he: 'תֶּבֶל בַּנְּעִימָה',
  ...SINGT,
  um: ['^Ketoret & Menora', 90],
  suche: 3600,
  bei: { jetzt: true },
  vor: 3,
  dauer: 9,
  schau: [177.2, 62, 15],
  text: 'Am Nachmittag steht ihr wieder auf den Stufen. Unten am Boden stehen Knaben, ihre Köpfe zwischen euren Füßen.',
  dabei: 'Ihre hohen Stimmen geben dem Gesang Würze. »Knappen der Levi’im« heißen sie.',
  spruch: 'אֵין קָטָן נִכְנָס לָעֲזָרָה לַעֲבוֹדָה, אֶלָּא בְּשָׁעָה שֶׁהַלְוִיִּם עוֹמְדִים בַּשִּׁיר',
  quelle: 'Arachin 2:6; 13b',
  frage: {
    text: 'Zählen die Knaben zu den zwölf?',
    wahl: ['Ja, sie singen ja mit', 'Nein, sie zählen nicht mit'],
    richtig: 1,
    falsch:
      'Sie stehen am Boden, nicht auf dem Duchan, und zählen nicht zu den zwölf: So sagt es Rabbi Elieser ben Jaakow.',
    quelle: 'Arachin 2:6',
  },
};
const LIED2 = {
  id: 'lied-nachmittag',
  titel: 'Das Lied am Nachmittag',
  he: 'וְכֵן לָעָרֶב',
  ...SINGT,
  um: ['^Ketoret & Menora', 60],
  suche: 3600,
  nach: 3605,
  bei: { n: 'giesst', halt: 1 },
  vor: 8,
  dauer: 14,
  text: 'Das Ketoret ist dargebracht, die Lampen brennen. Nun gießt man den Wein zum zweiten Lamm.',
  tat: 'Singen',
  dabei: '',
  spruch: 'וְלַעֲמֹד בַּבֹּקֶר בַּבֹּקֶר לְהֹדוֹת וּלְהַלֵּל לַה׳, וְכֵן לָעָרֶב',
  de: 'Morgen für Morgen zu stehen, um Ihm zu danken und Ihn zu preisen, und ebenso am Abend.',
  quelle: 'I Chronik 23:30; Rambam, Temidin 6:11',
  texte: ({ schabbat, feste, schir }) =>
    schabbat
      ? {
          titel: 'Das Lied am Nachmittag des Schabbat',
          dabei:
            'Heute aus dem Lied am Meer: »As jaschir Mosche« und »Mi chamocha«. Jeden Schabbat ist ein anderer Teil an der Reihe.',
          spruch: 'בְּמִנְחָתָא דְשַׁבְּתָא מֶה הָיוּ אוֹמְרִים? אָז יָשִׁיר, וּמִי כָמֹכָה',
          de: 'Was sagten sie am Nachmittag des Schabbat? »Damals sang« und »Wer ist wie Du«.',
          quelle: 'Rosch HaSchana 31a; Rambam, Temidin 6:9',
        }
      : feste.has('rh')
        ? {
            titel: 'Das Lied am Nachmittag: Psalm 29',
            dabei: 'An Rosch HaSchana singt ihr am Nachmittag aus Psalm 29 von der Stimme, die die Wüste beben lässt.',
            spruch: 'קוֹל ה׳ יָחִיל מִדְבָּר',
            de: 'Seine Stimme lässt die Wüste beben.',
            quelle: 'Rosch HaSchana 30b; Tehillim 29:8; Rambam, Temidin 6:9',
          }
        : {
            dabei: `Wieder Psalm ${schir.psalm}, das Lied des Tages, und wieder neun Töne. Damit ist das Korban der Gemeinde für heute vollendet.`,
            quelle: 'I Chronik 23:30; Rosch HaSchana 30b; Sukka 5:5; Rambam, Temidin 6:11',
          },
};
const RUECKWAERTS = {
  he: 'אֵינוֹ יוֹצֵא וַאֲחוֹרָיו לַהֵיכָל',
  tat: 'Schritt für Schritt hinausgehen',
  spruch: 'אֵינוֹ יוֹצֵא וַאֲחוֹרָיו לַהֵיכָל, אֶלָּא מְהַלֵּךְ אֲחוֹרַנִּית מְעַט מְעַט',
  de: 'Er geht nicht mit dem Rücken zum Heichal hinaus, sondern rückwärts, ein wenig und wieder ein wenig.',
  quelle: 'Rambam, Beit HaBechira 7:4; Joma 53a',
  schau: HEICHAL,
  blickt: true,
};
const DUCHAN_HERAB = {
  ...RUECKWAERTS,
  id: 'duchan-herab',
  titel: 'Hinunter vom Duchan',
  ...SINGT,
  um: ['^Ketoret & Menora', 60],
  suche: 3600,
  bei: { i: -1 },
  vor: 3,
  dauer: 9,
  text: 'Das letzte Lied des Tages ist verklungen. Ihr geht vom Duchan und bringt die Instrumente in ihre Kammer.',
  dabei: 'Der Blick bleibt beim Heichal, bis ihr aus dem Hof seid: So gehen die Levi’im von ihrem Duchan.',
};

// ---------- Levi, Torhüter: die Nacht davor ----------
const WACHT = { wer: 3316, als: 'Levi auf Wache vor Nikanor', schau: [214, 67.5, 16] };
const NACHTPOSTEN = {
  id: 'nachtposten',
  titel: 'Wache vor Nikanor',
  he: 'בְּעֶשְׂרִים וְאֶחָד מָקוֹם',
  ...WACHT,
  um: 1 / 60,
  bei: { jetzt: true },
  suche: 900,
  vor: 3,
  dauer: 8,
  text: 'Mitternacht. Hinter dir ist das Tor zu. Du bist einer der Levi’im, die an einundzwanzig Orten wachen.',
  dabei: 'So bewacht man das Haus jede Nacht, auch wenn niemand droht: Es geschieht zu seiner Ehre.',
  texte: ({ auf, simchaMorgen }) =>
    !auf && simchaMorgen
      ? { text: 'Mitternacht. Die Tore stehen offen, unten im Frauenhof tanzen und singen sie. Du bist einer der Levi’im, die an einundzwanzig Orten wachen.' } // prettier-ignore
      : null,
  spruch: 'וְהַלְוִיִּם בְּעֶשְׂרִים וְאֶחָד מָקוֹם',
  quelle: 'Middot 1:1; Rambam, Beit HaBechira 8:1; 8:8',
  frage: {
    text: 'Drinnen wäre es wärmer. Warum wachst du draußen?',
    wahl: ['Weil drinnen kein Platz ist', 'Weil man in der Asara nicht sitzt'],
    richtig: 1,
    falsch: 'Wer müde wird, setzt sich. In der Asara ist das verboten, darum wachen die Levi’im außen davor.',
    quelle: 'Rambam, Beit HaBechira 8:8; Tamid 27a',
  },
};
const NACHTRUNDE = {
  id: 'nachtrunde',
  titel: 'Der Isch Har HaBajit kommt',
  he: 'אִישׁ הַר הַבַּיִת',
  ...WACHT,
  um: 2 / 60,
  nach: 3341,
  bei: { posten: 16, halt: 1.5 },
  suche: 3600,
  vor: 9,
  dauer: 9,
  text: 'Fackeln kommen näher. Der Isch Har HaBajit geht von Wache zu Wache, und jetzt steht er vor dir.',
  dabei: 'Er sieht, dass du wach bist, und geht weiter, von Posten zu Posten, die ganze Nacht.',
  spruch: 'אִישׁ הַר הַבַּיִת הָיָה מְחַזֵּר עַל כָּל מִשְׁמָר וּמִשְׁמָר, וַאֲבוּקוֹת דּוֹלְקִין לְפָנָיו',
  quelle: 'Middot 1:2; Rambam, Beit HaBechira 8:10',
  frage: {
    text: 'Was tust du?',
    wahl: ['Aufstehen und »Schalom alecha« sagen', 'Sitzen bleiben, er kennt mich ja'],
    richtig: 0,
    falsch: 'Wer nicht aufsteht und ihn grüßt, von dem nimmt er an, dass er schläft.',
    quelle: 'Rambam, Beit HaBechira 8:10; Middot 1:2',
  },
};

// ---------- Jisrael aus dem Maamad ----------
const MA = { wer: GAST.maamad, als: 'Mann des Maamad' };
/** Was der Maamad an den sechs Tagen aus dem Werk der Schöpfung liest (Taanit 4:3; 27b) */
const LESUNG = [
  ['»Bereschit« und »Es werde eine Wölbung«', 'בְּרֵאשִׁית בָּרָא אֱלֹקִים אֵת הַשָּׁמַיִם וְאֵת הָאָרֶץ'],
  ['»Es werde eine Wölbung« und »Es sammle sich das Wasser«', 'יְהִי רָקִיעַ בְּתוֹךְ הַמָּיִם'],
  ['»Es sammle sich das Wasser« und »Es seien Lichter«', 'יִקָּווּ הַמַּיִם מִתַּחַת הַשָּׁמַיִם אֶל מָקוֹם אֶחָד'],
  ['»Es seien Lichter« und »Es wimmle das Wasser«', 'יְהִי מְאֹרֹת בִּרְקִיעַ הַשָּׁמַיִם'],
  ['»Es wimmle das Wasser« und »Die Erde bringe hervor«', 'יִשְׁרְצוּ הַמַּיִם שֶׁרֶץ נֶפֶשׁ חַיָּה'],
  ['»Die Erde bringe hervor« und »So wurden vollendet«', 'וַיְכֻלּוּ הַשָּׁמַיִם וְהָאָרֶץ וְכָל צְבָאָם'],
];
/** Wofür sie fasten, von Montag bis Donnerstag, und warum an den anderen Tagen nicht */
const FASTEN = [
  'Am ersten Tag fastet ihr nicht: Vom Schabbat, der Ruhe und Wonne ist, geht man nicht gleich in Mühe und Fasten.',
  'Heute betet und fastet ihr für die, die auf dem Meer unterwegs sind.',
  'Heute betet und fastet ihr für die, die durch Wüsten ziehen.',
  'Heute betet und fastet ihr für die kleinen Kinder, dass keine Halskrankheit sie trifft.',
  'Heute betet und fastet ihr für die Schwangeren und die Stillenden, dass sie ihre Kinder gesund tragen und nähren.',
  'Am Tag vor dem Schabbat fastet ihr nicht, zu Ehren des Schabbat.',
];
const fastet = (n) => n >= 1 && n <= 4;
const liest = {
  morgen: ({ chanukka }) => !chanukka, // »Jeder Tag mit Hallel hat keinen Maamad am Morgen« (Taanit 4:4; Rambam 6:8)
  zusatz: ({ mussaf }) => !mussaf,
  mincha: ({ mussaf, wochentag: n }) => !mussaf && n !== 5,
  neila: ({ holz }) => !holz,
};
const MAAMAD = {
  morgen: [
    {
      ...MA,
      id: 'maamad-tor',
      titel: 'Das Tor geht auf',
      he: 'אַנְשֵׁי מַעֲמָד',
      um: ({ hof }) => hof + 1 / 3600,
      bei: { jetzt: true },
      vor: 1,
      dauer: 20,
      schau: [190, 67.5, 14],
      text: 'Die Flügel von Nikanor öffnen sich. Du bist kein Kohen und kein Levi, und doch hast du hier heute einen Dienst.',
      dabei:
        'Vierundzwanzig Maamadot hat man eingeteilt, passend zu den Wachen der Kohanim und Levi’im. Diese Woche ist deine.',
      spruch: 'וְכִי הֵיאָךְ קָרְבָּנוֹ שֶׁל אָדָם קָרֵב, וְהוּא אֵינוֹ עוֹמֵד עַל גַּבָּיו',
      de: 'Wie könnte das Korban eines Menschen dargebracht werden, und er steht nicht dabei?',
      quelle: 'Taanit 4:2; Rambam, Klei HaMikdasch 6:1–2',
      frage: {
        text: 'Für wen stehst du hier?',
        wahl: ['Für mich und mein Haus', 'Für ganz Jisrael'],
        richtig: 1,
        falsch: 'Das Tamid gehört allen, aber alle können nicht im Hof stehen. Ihr seid ihre Gesandten.',
        quelle: 'Rambam, Klei HaMikdasch 6:1',
      },
    },
    {
      ...MA,
      id: 'maamad-schechita',
      titel: 'Beim Korban stehen',
      he: 'עוֹמֵד עַל גַּבָּיו',
      um: ['Shechitat HaTamid', 5],
      nach: 3540,
      bei: { n: 'schechita' },
      vor: 9,
      dauer: 9,
      schau: [142, 38, 17.5],
      text: 'Du stehst im Hof Jisraels. Drüben, nördlich vom Altar, schächtet man das Lamm des Morgens: auch für dich.',
      tat: 'Dabeistehen',
      dabei: 'Mehr verlangt man nicht von dir, und nicht weniger: hier zu stehen und mit dem Herzen dabei zu sein.',
      spruch: 'אֶת קָרְבָּנִי לַחְמִי לְאִשַּׁי … תִּשְׁמְרוּ לְהַקְרִיב לִי בְּמוֹעֲדוֹ',
      quelle: 'Bamidbar 28:2; Taanit 4:2; Kelim 1:8',
    },
  ],
  ketoret: [
    {
      ...MA,
      id: 'maamad-magrefa',
      titel: 'Der Klang der Magrefa',
      he: 'קוֹל הַמַּגְרֵפָה',
      um: ['^Haktarat Ketoret', 32],
      nach: 3485,
      bei: { n: 'magrefa' },
      vor: 5,
      dauer: 9,
      klang: 'magrefa',
      klangNach: 0.4,
      schau: [118, 60, 16],
      text: 'Gleich wirft man zwischen Ulam und Altar die Magrefa. Drei hören auf sie: der Kohen, der Levi und das Haupt eures Maamad.',
      tat: 'Hinhören',
      dabei:
        'Euer Haupt geht zum Osttor und stellt dort die hin, deren Sühne noch aussteht, damit alle es wissen und niemand sie verdächtigt.',
      spruch: 'וְרֹאשׁ הַמַּעֲמָד, כְּשֶׁהָיָה שׁוֹמֵעַ אֶת קוֹלָהּ, הָיָה מַעֲמִיד אֶת הַטְּמֵאִים בְּשַׁעַר הַמִּזְרָח',
      quelle: 'Tamid 5:6; Rambam, Temidin 6:5',
    },
    {
      ...MA,
      id: 'maamad-ketoret',
      titel: 'Zurücktreten für das Ketoret',
      he: 'פָּרְשׁוּ הָעָם',
      um: ['^Haktarat Ketoret', 95],
      bei: { jetzt: true },
      vor: 4,
      dauer: 9,
      schau: HEICHAL,
      text: 'Drinnen legt einer das Ketoret auf die Glut. Hier draußen wird es ganz still.',
      dabei: 'Zwischen Ulam und Altar steht jetzt niemand. Du bleibst an deinem Platz und betest.',
      spruch: 'וּפוֹרְשִׁין מִבֵּין הָאוּלָם וְלַמִּזְבֵּחַ בִּשְׁעַת הַקְטָרָה',
      quelle: 'Kelim 1:9; Tamid 6:3; Rambam, Temidin 3:9',
      frage: {
        text: 'Darfst du jetzt nach vorn zum Altar, um besser zu sehen?',
        wahl: ['Nein, der Hof der Kohanim ist nicht mein Platz', 'Ja, ich bin ja ein Gesandter'],
        richtig: 0,
        falsch:
          'In den Hof der Kohanim geht ein Jisrael nur für das, was sein Korban verlangt: Semicha, Schechita, Tenufa.',
        quelle: 'Kelim 1:8',
      },
    },
    {
      ...MA,
      id: 'maamad-segen',
      titel: 'Der Segen gilt euch',
      he: 'בִּרְכַּת כֹּהֲנִים',
      um: ['Birkat Kohanim auf', 10],
      nach: 3495,
      bei: { clip: 'Bless', halt: 5 },
      vor: 9,
      dauer: 12,
      schau: [113, 53, 24],
      text: 'Auf den Stufen des Ulam heben die Kohanim die Hände. Die drei Verse sprechen sie hier wie einen einzigen Segen.',
      tat: 'Antworten',
      dabei: 'Im Land sagt man nach jedem Vers Amen. Hier antwortet ihr einmal, nach allen dreien.',
      spruch: 'בָּרוּךְ ה׳ אֱלֹקִים אֱלֹקֵי יִשְׂרָאֵל מִן הָעוֹלָם וְעַד הָעוֹלָם',
      de: 'Gesegnet sei Er, der G-tt Israels, von Ewigkeit zu Ewigkeit.',
      quelle: 'Tamid 7:2; Sota 7:6; Rambam, Tefilla 14:9',
    },
    {
      ...MA,
      id: 'maamad-lied',
      titel: 'Tekia, und das Volk wirft sich nieder',
      he: 'וְהִשְׁתַּחֲווּ הָעָם',
      um: ['Shir shel Yom', 5],
      nach: 3600,
      bei: { n: 'tekia0', halt: 1 },
      vor: 10,
      dauer: 11,
      schau: HEICHAL,
      text: 'Die Levi’im haben den ersten Abschnitt gesungen. Zwei Trompeten antworten ihnen.',
      tat: 'Sich niederwerfen',
      dabei: 'Mit dir wirft sich der ganze Hof nieder, nach jedem Abschnitt einmal.',
      spruch: 'הִגִּיעוּ לַפֶּרֶק, תָּקְעוּ, וְהִשְׁתַּחֲווּ הָעָם',
      quelle: 'Tamid 7:3; Rambam, Temidin 6:7',
    },
  ],
  lesen: [
    {
      ...MA,
      id: 'maamad-lesung',
      titel: 'Das Werk der Schöpfung',
      he: 'מַעֲשֵׂה בְרֵאשִׁית',
      nur: liest.morgen,
      um: ['Shir shel Yom', 1200],
      bei: { jetzt: true },
      vor: 4,
      dauer: 13,
      schau: [178.6, 36.6, 16.6],
      text: '',
      dabei:
        'Drei Männer lesen aus der Torarolle. Ohne die Maamadot, sagt Rabbi Assi, bestünden Himmel und Erde nicht.',
      spruch: '',
      quelle: 'Taanit 4:3; 27b; Rambam, Klei HaMikdasch 6:4–7',
      annahme: 'Ort und Stunde der Lesung im Hof',
      texte: ({ wochentag: n }) => ({
        text: `Heute ist ${wochentag(n)} der Woche. Nach dem Tamid lest ihr ${LESUNG[n][0]}.`,
        spruch: LESUNG[n][1],
      }),
      frage: {
        text: 'Wie teilt ihr zwei Abschnitte auf drei Männer?',
        wahl: ['Den großen lesen zwei, den kleinen einer', 'Den dritten Mann lasst ihr weg'],
        richtig: 0,
        falsch: 'Drei lesen immer. Ein großer Abschnitt reicht für zwei, ein kleiner für einen.',
        quelle: 'Taanit 4:3; Rambam, Klei HaMikdasch 6:4; 6:7',
      },
    },
    {
      ...MA,
      id: 'maamad-fasten',
      titel: 'Für wen ihr betet',
      he: 'אַרְבַּע תַּעֲנִיּוֹת',
      um: ['Shir shel Yom', 3300],
      bei: { jetzt: true },
      vor: 4,
      dauer: 9,
      schau: HEICHAL,
      text: 'Einer der Männer neben dir hat Brot dabei und sieht dich fragend an.',
      dabei: '',
      spruch: 'וְאַנְשֵׁי הַמַּעֲמָד הָיוּ מִתְעַנִּין אַרְבָּעָה יָמִים בַּשָּׁבוּעַ, מִיּוֹם שֵׁנִי וְעַד יוֹם חֲמִישִׁי',
      quelle: 'Taanit 4:3; 27b; Rambam, Klei HaMikdasch 6:3',
      // An Rosch Chodesch, Chanukka und Purim verhängt man kein Fasten (Taanit 2:10); die Fasttage gelten ohnehin allen.
      nur: ({ rosch, chanukka, eigen }) => !rosch && !chanukka && !eigen,
      texte: ({ wochentag: n }) => ({
        dabei: FASTEN[n],
        frage: {
          text: 'Esst ihr heute?',
          wahl: ['Ja, heute wird gegessen', 'Nein, heute fastet der Maamad'],
          richtig: fastet(n) ? 1 : 0,
          falsch: 'Der Maamad fastet vier Tage in seiner Woche: vom zweiten bis zum fünften Tag.',
          quelle: 'Taanit 4:3',
        },
      }),
    },
    {
      ...MA,
      id: 'maamad-zusatz',
      titel: 'Ein Gebet mehr als sonst',
      he: 'תְּפִלָּה יְתֵרָה',
      nur: liest.zusatz,
      um: 10.75,
      bei: { jetzt: true },
      vor: 4,
      dauer: 9,
      schau: HEICHAL,
      text: 'Zwischen dem Morgengebet und Mincha steht ihr noch einmal auf. Auch jetzt lest ihr die zwei Abschnitte aus der Rolle.',
      dabei: 'Und auch jetzt heben die Kohanim die Hände zum Segen.',
      spruch: 'וְעוֹד מוֹסִיפִין תְּפִלָּה אַחֶרֶת בֵּין שַׁחֲרִית וּמִנְחָה, וְהִיא יְתֵרָה לָהֶן',
      quelle: 'Rambam, Klei HaMikdasch 6:4; Taanit 4:1; 26b',
      frage: {
        text: 'Wie oft am Tag betet der Maamad?',
        wahl: ['Dreimal', 'Viermal'],
        richtig: 1,
        falsch: 'Schacharit, das zusätzliche Gebet, Mincha und Neila: viermal.',
        quelle: 'Rambam, Klei HaMikdasch 6:4',
      },
    },
  ],
  nachmittag: [
    {
      ...MA,
      id: 'maamad-zweites-lamm',
      titel: 'Beim zweiten Lamm',
      he: 'הַכֶּבֶשׂ הַשֵּׁנִי',
      um: ['^Tamid · Nachmittag', 0],
      nach: 3540,
      bei: { n: 'schechita' },
      vor: 9,
      dauer: 9,
      schau: [162, 38, 17.5],
      text: 'Es ist Nachmittag, und du stehst wieder an deinem Platz. Heute früh war es der Ring im Nordwesten.',
      dabei: 'Am Morgen im Westen, am Nachmittag im Osten: immer der Sonne gegenüber.',
      spruch: 'שֶׁל בֵּין הָעַרְבַּיִם הָיָה נִשְׁחָט עַל קֶרֶן צְפוֹנִית מִזְרָחִית, עַל טַבַּעַת שְׁנִיָּה',
      quelle: 'Tamid 4:1; Taanit 4:2; Rambam, Temidin 1:11',
      frage: {
        text: 'Wo schächtet man das zweite Lamm?',
        wahl: ['Wieder im Nordwesten', 'Im Nordosten, der Sonne gegenüber'],
        richtig: 1,
        falsch: '»Zwei für den Tag«: Man schächtet dort, wo das Licht des Tages hinfällt, am Nachmittag also im Osten.',
        quelle: 'Tamid 4:1; Joma 62b',
      },
    },
    {
      ...MA,
      id: 'maamad-mincha',
      titel: 'Auswendig wie das Schma',
      he: 'עַל פִּיהֶן כְּקוֹרִין אֶת שְׁמַע',
      nur: liest.mincha,
      um: ['^Tamid · Nachmittag', 2300],
      bei: { jetzt: true },
      vor: 4,
      dauer: 10,
      schau: HEICHAL,
      text: 'Zu Mincha kommt ihr wieder zusammen und lest dieselben zwei Abschnitte.',
      dabei: 'Jeder spricht sie für sich. Die Rolle bleibt geschlossen.',
      spruch: 'וּבַמִּנְחָה נִכְנָסִין וְקוֹרִין עַל פִּיהֶן, כְּקוֹרִין אֶת שְׁמַע',
      quelle: 'Taanit 4:3; Rambam, Klei HaMikdasch 6:4; 6:7',
      frage: {
        text: 'Holt ihr die Torarolle noch einmal?',
        wahl: ['Ja, ohne Rolle liest man nicht', 'Nein, am Nachmittag sagt man es auswendig'],
        richtig: 1,
        falsch: 'Aus der Rolle liest man am Morgen und beim zusätzlichen Gebet, zu Mincha auswendig wie das Schma.',
        quelle: 'Taanit 4:3',
      },
    },
    {
      ...MA,
      id: 'maamad-lied-abend',
      titel: 'Das Lied am Nachmittag',
      he: 'וְכֵן לָעָרֶב',
      um: ['^Ketoret & Menora', 60],
      suche: 3600,
      nach: 3600,
      bei: { n: 'tekia0', halt: 1 },
      vor: 10,
      dauer: 11,
      schau: HEICHAL,
      text: 'Ketoret, Lampen, Wein und Lied: Das zweite Lamm ist dargebracht. Wieder erklingen die Trompeten.',
      tat: 'Sich niederwerfen',
      dabei: 'Beide Lämmer der Gemeinde sind dargebracht, und beide Male standest du dabei.',
      spruch: 'עַל כָּל פֶּרֶק — תְּקִיעָה, וְעַל כָּל תְּקִיעָה — הִשְׁתַּחֲוָיָה',
      quelle: 'Tamid 7:3; Sukka 5:5; Rambam, Temidin 6:11',
    },
  ],
  abend: [
    {
      ...MA,
      id: 'maamad-neila',
      titel: 'Neila',
      he: 'נְעִילַת שְׁעָרִים',
      nur: liest.neila,
      um: ({ dunkel }) => dunkel - 0.35,
      bei: { jetzt: true },
      vor: 4,
      dauer: 9,
      schau: HEICHAL,
      text: 'Die Sonne steht tief. Zum letzten Mal heute steht ihr auf, kurz bevor man die Tore schließt.',
      tat: 'Beten',
      dabei: 'Noch einmal segnen euch die Kohanim. So Rambam nach der Mischna; andere Weise sagen: zu Neila nicht.',
      spruch: 'בְּשַׁחֲרִית, בְּמוּסָף וּבְמִנְחָה וּבִנְעִילַת שְׁעָרִים — בְּתַעֲנִיּוֹת וּבְמַעֲמָדוֹת וּבְיוֹם הַכִּפּוּרִים',
      quelle: 'Taanit 4:1; 26b; Rambam, Klei HaMikdasch 6:4',
    },
    {
      ...RUECKWAERTS,
      ...MA,
      id: 'maamad-hinaus',
      titel: 'Hinausgehen, ohne sich abzuwenden',
      um: ({ dunkel }) => dunkel - 0.1,
      bei: { n: 'hinaus' },
      vor: 5,
      dauer: 12,
      text: 'Du verlässt den Hof. Wie kehrt man einem solchen Ort den Rücken? Gar nicht.',
      dabei:
        'So gehen alle hinaus: die Kohanim nach ihrem Dienst, die Levi’im vom Duchan und ihr, die Männer des Maamad.',
    },
  ],
};

// ---------- Die fünf Tage ----------
const JOM_KIPPUR = ({ feste }) => feste.has('yk'),
  SUKKOT = ({ feste }) => feste.has('sukkot'),
  WECHSEL = ({ schabbat }) => !!schabbat; // Am Schabbat wechselt die Wache
const MUSSAF = { name: 'Der Mussaf', he: 'מוּסָף', stelle: 'Bamidbar 28:9–29:39; Rambam, Temidin 6:3' };
const VERLASSEN = {
  text: 'Deine Wache ist um. Die Hinausgehenden sagen zu denen, die kommen: »Er, der Seinen Namen in diesem Haus wohnen ließ, lasse unter euch Liebe, Brüderlichkeit, Frieden und Freundschaft wohnen.«',
  he: 'הוּא יַשְׁכִּין בֵּינֵיכֶם אַהֲבָה וְאַחֲוָה וְשָׁלוֹם וְרֵעוּת',
  quelle: 'Berachot 12a; Sukka 56b; Rambam, Temidin 4:9',
};
export const TAGE = [
  {
    id: 'tag-kohen',
    herkunft: 'kohen',
    name: 'Kohen am Altar',
    titel: 'Ein Tag als Kohen',
    he: 'בֵּית אָב שֶׁל אוֹתוֹ הַיּוֹם',
    speicher: 'minhal_3d_tag_kohen',
    zusatz: 'Nachtwache, Los und Asche, Tamid, Mussaf, Korbanot der Einzelnen, Tamid am Nachmittag, Nachtfeuer',
    beginn: 'um Mitternacht, auf Wache über dem Tor HaNizoz',
    gesperrt: () => null,
    TEILE: [
      { aus: 'kohenwache', name: 'Die Nachtwache', he: 'שְׁמִירַת הַמִּקְדָּשׁ', stelle: 'Tamid 1:1–2; Middot 1:8–9' },
      { schritte: [ERSTES_LOS], wenn: (t) => !JOM_KIPPUR(t), name: 'Los, Asche und Holz', he: 'פַּיִס וּתְרוּמַת הַדֶּשֶׁן', stelle: 'Joma 2:1–2; Tamid 1:4–2:5' }, // prettier-ignore
      { aus: 'tamid', kapitel: [2] },
      { aus: 'beit-haschoewa', nur: ['hahnenruf', 'unteres-tor', 'augen'], name: 'Vom Wasserschöpfen herauf', he: 'קְרִיאַת הַגֶּבֶר', stelle: 'Sukka 5:4' }, // prettier-ignore
      { aus: 'omer-darbringung', kapitel: [1, 2], wenn: (t) => !WECHSEL(t), name: 'Mehl aus dem neuen Korn', he: 'עִשָּׂרוֹן מְנֻפֶּה', stelle: 'Menachot 6:7; 10:4' }, // prettier-ignore
      { aus: 'tamid', kapitel: [3], name: 'Los, Lamm und Leuchter', he: 'פַּיִס, כֶּבֶשׂ וּמְנוֹרָה', stelle: 'Tamid 3:1–9' },
      { aus: 'tamid', kapitel: [4], name: 'Schechita und Blutdienst', he: 'שְׁחִיטָה וּזְרִיקָה', stelle: 'Tamid 4:1–3' },
      { aus: 'tamid', nur: ['schma'], name: 'Schma, Los und Glut', he: 'קְרִיאַת שְׁמַע', stelle: 'Tamid 5:1–6' },
      { aus: 'mussaf-schabbat', nur: ['segen-mischmar'] },
      { aus: 'tamid', kapitel: [5], ohne: ['schma'] },
      { aus: 'tamid', kapitel: [6], name: 'Das Ketoret', he: 'קְטֹרֶת', stelle: 'Tamid 6:1–3' },
      { aus: 'tamid', kapitel: [7], ohne: (t) => (SUKKOT(t) ? ['tekia', 'wein', 'lied'] : []), name: 'Segen, Feuer und Lied', he: 'בְּרָכָה, אֵשׁ וְשִׁיר', stelle: 'Tamid 7:1–3' }, // prettier-ignore
      { aus: 'nisuch-hamajim', name: 'Wasser auf den Altar', he: 'נִסּוּךְ הַמַּיִם', stelle: 'Sukka 4:9–10' },
      { aus: 'tamid', wenn: SUKKOT, nur: ['lied'] },
      { aus: 'mussaf-schabbat', ohne: ['segen-mischmar', 'bezichin', 'wein'], ...MUSSAF },
      { aus: 'mussaf-rosch-chodesch', wenn: ({ mussaf }) => mussaf?.length === 1, ...MUSSAF },
      { aus: 'mussaf-pessach', wenn: (t) => !WECHSEL(t), ...MUSSAF },
      { aus: 'mussaf-schawuot', wenn: (t) => !WECHSEL(t), ...MUSSAF },
      { aus: 'mussaf-rosch-haschana', wenn: (t) => !WECHSEL(t), ...MUSSAF },
      { aus: 'mussaf-sukkot', wenn: (t) => !WECHSEL(t), ...MUSSAF },
      { aus: 'mussaf-schemini-azeret', wenn: (t) => !WECHSEL(t), ...MUSSAF },
      {
        aus: 'omer-darbringung',
        kapitel: [3, 4, 5],
        wenn: (t) => !WECHSEL(t),
        name: 'Der Omer',
        he: 'עֹמֶר',
        stelle: 'Menachot 5:6; 10:4',
      },
      { aus: 'schte-halechem', wenn: (t) => !WECHSEL(t), name: 'Die zwei Brote', he: 'שְׁתֵּי הַלֶּחֶם', stelle: 'Menachot 5:6; 11:1–4' }, // prettier-ignore
      {
        aus: 'altardienst',
        name: 'Die Korbanot der Einzelnen',
        he: 'קָרְבְּנוֹת יָחִיד',
        stelle: 'Sewachim 5:3–8; 6:2–5; Menachot 5:5–6',
      },
      { aus: 'arawa', wenn: (t) => !WECHSEL(t), name: 'Die Arawa', he: 'עֲרָבָה', stelle: 'Sukka 4:5–6' },
      { aus: 'lechem-hapanim', ohne: ['bezichin', 'chilluk'], name: 'Die Brote und der Wechsel der Wachen', he: 'לֶחֶם הַפָּנִים', stelle: 'Menachot 11:7; Sukka 5:8' }, // prettier-ignore
      { aus: 'mussaf-schabbat', nur: ['bezichin', 'wein'] },
      { aus: 'lechem-hapanim', nur: ['chilluk'] },
      {
        aus: 'helfer-jom-kippur',
        name: 'Der Kohen Gadol dient',
        he: 'עֲבוֹדַת יוֹם הַכִּפּוּרִים',
        stelle: 'Joma 3:4; 4:3; 5:3–6',
      },
      { aus: 'tamid-nachmittag', kapitel: [1, 2, 3], wenn: (t) => !WECHSEL(t), name: 'Das zweite Lamm', he: 'תָּמִיד שֶׁל בֵּין הָעַרְבַּיִם', stelle: 'Tamid 4:1; Joma 26a; Rambam, Temidin 4:8' }, // prettier-ignore
      { aus: 'tamid-nachmittag', kapitel: [4, 5], wenn: (t) => !WECHSEL(t), name: 'Feuer, Wein und Lied', he: 'אֵבָרִים וּנְסָכִים', stelle: 'Joma 2:5; 3:5' }, // prettier-ignore
      {
        aus: 'pessach-reihe',
        wenn: (t) => !WECHSEL(t),
        name: 'In der Reihe beim Pessach',
        he: 'שׁוּרוֹת',
        stelle: 'Pessachim 5:5–10',
      },
      { aus: 'beit-haschoewa', nur: ['leuchter-oel', 'leuchter-schale', 'leuchter-licht'], wenn: (t) => !WECHSEL(t), name: 'Das Licht des Wasserschöpfens', he: 'שִׂמְחַת בֵּית הַשּׁוֹאֵבָה', stelle: 'Sukka 5:2–3' }, // prettier-ignore
      { schritte: [NACHTFEUER], wenn: (t) => !WECHSEL(t) && !JOM_KIPPUR(t), name: 'Die Nacht', he: 'כָּל הַלַּיְלָה', stelle: 'Wajikra 6:2; Berachot 1:1' }, // prettier-ignore
    ],
    SCHLUSS: (tag) =>
      WECHSEL(tag) && !JOM_KIPPUR(tag)
        ? VERLASSEN
        : {
            text: JOM_KIPPUR(tag)
              ? 'Was heute zu tun war, hat der Kohen Gadol getan. Du hast ihm gereicht, was er brauchte.'
              : 'Ein ganzer Tag im Dienst liegt hinter dir.',
            he: 'אַשְׁרֵי יוֹשְׁבֵי בֵיתֶךָ, עוֹד יְהַלְלוּךָ סֶּלָה',
            de: 'Glücklich, die in Deinem Haus wohnen; immerfort preisen sie Dich.',
            quelle: 'Tehillim 84:5',
          },
  },
  {
    id: 'tag-ketoret',
    herkunft: 'kohen',
    name: 'Kohen des Ketoret',
    titel: 'Der Tag, an dem dich das Los trifft',
    he: 'חֲדָשִׁים לַקְּטֹרֶת',
    speicher: 'minhal_3d_tag_ketoret',
    zusatz: 'die Trompeten am Tor, das Ketoret, der Segen auf den Stufen, neun Töne am Morgen und neun am Nachmittag',
    beginn: 'vor Tag, mit der Trompete am Tor Nikanor',
    gesperrt: (tag) =>
      JOM_KIPPUR(tag) ? 'An Jom Kippur bringt der Kohen Gadol das Ketoret dar (Joma 1:2; Wajikra 16:12–13)' : null,
    TEILE: [
      { aus: 'chazozrot', kapitel: [1], name: 'Die ersten Töne', he: 'פְּתִיחַת שְׁעָרִים', stelle: 'Sukka 5:5; Rambam, Klei HaMikdasch 7:3' }, // prettier-ignore
      { aus: 'ketoret-morgen', kapitel: [1, 2], name: 'Der goldene Altar und das Los', he: 'פַּיִס הַקְּטֹרֶת', stelle: 'Tamid 3:9; 5:2' }, // prettier-ignore
      { aus: 'ketoret-morgen', kapitel: [3, 4, 5], name: 'Das Ketoret', he: 'קְטֹרֶת שֶׁל שַׁחַר', stelle: 'Tamid 5:4–6:3' },
      { aus: 'segen', ohne: ['ruf', 'zurueck'], name: 'Der Segen auf den Stufen', he: 'בִּרְכַּת כֹּהֲנִים', stelle: 'Tamid 7:1–2' }, // prettier-ignore
      { aus: 'chazozrot', kapitel: [2], name: 'Neun Töne für das Tamid', he: 'תֵּשַׁע לְתָמִיד שֶׁל שַׁחַר', stelle: 'Tamid 7:3; Sukka 5:5' }, // prettier-ignore
      { aus: 'chazozrot', kapitel: [3], name: 'Die Töne zum Mussaf', he: 'וּבַמּוּסָפִין', stelle: 'Sukka 5:5; Bamidbar 10:10' }, // prettier-ignore
      { schritte: [NEUES_LOS], wenn: (t) => !WECHSEL(t), name: 'Der Nachmittag', he: 'בֵּין הָעַרְבַּיִם', stelle: 'Joma 26a; Sukka 5:5' }, // prettier-ignore
      { aus: 'tamid-nachmittag', nur: ['tekia', 'lied'], wenn: (t) => !WECHSEL(t) && !t.ruesttag },
      { aus: 'chazozrot', kapitel: [4], name: 'Die Töne vor dem Schabbat', he: 'שֵׁשׁ בְּעֶרֶב שַׁבָּת', stelle: 'Sukka 5:5; Rambam, Klei HaMikdasch 7:6' }, // prettier-ignore
    ],
    SCHLUSS: (tag) =>
      WECHSEL(tag)
        ? VERLASSEN
        : {
            text: 'So ein Tag kommt kaum ein zweites Mal: »Niemals hat einer es zweimal getan, weil es reich macht.«',
            he: 'יָשִׂימוּ קְטוֹרָה בְּאַפֶּךָ',
            de: 'Sie legen Ketoret vor Dich.',
            quelle: 'Joma 26a; Dewarim 33:10–11',
          },
  },
  {
    id: 'tag-saenger',
    herkunft: 'levi',
    name: 'Levi · Sänger',
    titel: 'Ein Tag als Sänger',
    he: 'הַמְשׁוֹרְרִים',
    speicher: 'minhal_3d_tag_saenger',
    zusatz: 'vom Ruf der Magrefa über die Lehrjahre bis zum Lied am Nachmittag',
    beginn: 'an der Kammer der Instrumente',
    gesperrt: (tag) =>
      JOM_KIPPUR(tag)
        ? 'An Jom Kippur ist der Dienst anders geordnet; diese Schritte gelten für die übrigen Tage'
        : null,
    TEILE: [
      { aus: 'saenger', kapitel: [1, 2], name: 'Ruf und Segen', he: 'קוֹל הַמַּגְרֵפָה', stelle: 'Tamid 5:6; 7:2; Arachin 2:3–6' }, // prettier-ignore
      {
        aus: 'saenger',
        kapitel: [3],
        ohne: ['musaf'],
        name: 'Das Lied des Tages',
        he: 'שִׁיר שֶׁל יוֹם',
        stelle: 'Tamid 7:3–4',
      },
      { aus: 'saenger', nur: ['musaf'], wenn: (t) => !WECHSEL(t), name: 'Das Lied zum Mussaf', he: 'שִׁיר שֶׁל מוּסָף', stelle: 'Rosch HaSchana 31a; Sukka 5:5' }, // prettier-ignore
      { schritte: [LEHRE], name: 'Lernen', he: 'תַּלְמוּד', stelle: 'Chullin 24a; Rambam, Klei HaMikdasch 3:7' },
      { aus: 'saenger', nur: ['musaf'], wenn: WECHSEL, name: 'Das Lied zum Mussaf', he: 'שִׁיר שֶׁל מוּסָף', stelle: 'Rosch HaSchana 31a; Sukka 5:5' }, // prettier-ignore
      { schritte: [KNABEN, LIED2], name: 'Das Lied am Nachmittag', he: 'וְכֵן לָעָרֶב', stelle: 'I Chronik 23:30; Arachin 2:6' }, // prettier-ignore
      { schritte: [DUCHAN_HERAB], wenn: ({ feste }) => !feste.has('erevpesach'), name: 'Hinausgehen', he: 'יוֹצְאִין מִן הַמִּקְדָּשׁ', stelle: 'Rambam, Beit HaBechira 7:4' }, // prettier-ignore
    ],
    SCHLUSS: () => ({
      text: 'Tag und Nacht oblag den Sängern ihr Werk; von anderem waren sie befreit.',
      he: 'וְאֵלֶּה הַמְשֹׁרְרִים … כִּי יוֹמָם וָלַיְלָה עֲלֵיהֶם בַּמְּלָאכָה',
      de: 'Und dies sind die Sänger … denn Tag und Nacht oblag ihnen das Werk.',
      quelle: 'I Chronik 9:33',
    }),
  },
  {
    id: 'tag-torhueter',
    herkunft: 'levi',
    name: 'Levi · Wächter am Tor',
    titel: 'Ein Tag und eine Nacht am Tor',
    he: 'שׁוֹמְרֵי הַסַּף',
    speicher: 'minhal_3d_tag_torhueter',
    ohneTafel: true,
    zusatz: 'die Nacht vor Nikanor, das Öffnen, der Tag am Tor und das Schließen am Abend',
    beginn: 'um Mitternacht, vor dem geschlossenen Tor',
    gesperrt: () => null,
    TEILE: [
      { schritte: [NACHTPOSTEN, NACHTRUNDE], name: 'Die Nachtwache', he: 'שְׁמִירַת הַלְוִיִּם', stelle: 'Middot 1:1–2; Rambam, Beit HaBechira 8:1–10' }, // prettier-ignore
      {
        aus: 'torhueter',
        kapitel: [1],
        name: 'Öffnen',
        he: 'פְּתִיחַת שְׁעָרִים',
        stelle: 'Sukka 5:5; Rambam, Klei HaMikdasch 7:3',
      },
      { aus: 'torhueter', kapitel: [2], name: 'Am Tag', he: 'שׁוֹמְרֵי הַסִּפִּים', stelle: 'II Chronik 23:19; Tamid 5:6' },
      { aus: 'torhueter', kapitel: [3], name: 'Schließen', he: 'נְעִילַת שְׁעָרִים', stelle: 'Middot 1:9; Schekalim 5:1' },
    ],
    SCHLUSS: () => ({
      text: 'Tag und Nacht war das Haus bewacht, und du hast an der Schwelle gestanden.',
      he: 'טוֹב יוֹם בַּחֲצֵרֶיךָ מֵאָלֶף, בָּחַרְתִּי הִסְתּוֹפֵף בְּבֵית אֱלֹקַי',
      de: 'Besser ist ein Tag in Deinen Höfen als tausend; ich wähle, an der Schwelle zu stehen im Haus meines G-ttes.',
      quelle: 'Tehillim 84:11',
    }),
  },
  {
    id: 'tag-maamad',
    herkunft: 'jisrael',
    name: 'Jisrael im Maamad',
    titel: 'Ein Tag mit dem Maamad',
    he: 'אַנְשֵׁי מַעֲמָד',
    speicher: 'minhal_3d_tag_maamad',
    ohneTafel: true,
    zusatz: 'beim Korban der Gemeinde stehen, vier Gebete, das Werk der Schöpfung lesen',
    beginn: 'wenn das Tor Nikanor aufgeht',
    gesperrt: ({ schabbat, feste, regel }) =>
      feste.has('yk')
        ? 'An Jom Kippur ist der Dienst anders geordnet; dieser Tag gilt für die übrigen Wochentage'
        : schabbat
          ? 'Am Schabbat wechseln die Wachen; der Maamad liest an den sechs Werktagen (Taanit 4:3)'
          : feste.has('erevpesach')
            ? 'Heute bringt ganz Jisrael das Korban Pessach dar: »Jisrael beim Pessach« unter den Festen'
            : regel || feste.has('rh') || feste.has('rh2')
              ? 'Dieser Tag zeigt den Maamad an Werktagen; für die drei Feste gibt es den Fahrplan der Pilger'
              : null,
    TEILE: [
      { schritte: MAAMAD.morgen, name: 'Beim Lamm des Morgens', he: 'תָּמִיד שֶׁל שַׁחַר', stelle: 'Taanit 4:2; Rambam, Klei HaMikdasch 6:1–2' }, // prettier-ignore
      { schritte: MAAMAD.ketoret, name: 'Ketoret, Segen und Lied', he: 'קְטֹרֶת, בְּרָכָה וְשִׁיר', stelle: 'Tamid 5:6–7:3' },
      { schritte: MAAMAD.lesen, name: 'Lesen und beten', he: 'מַעֲשֵׂה בְרֵאשִׁית', stelle: 'Taanit 4:3; Rambam, Klei HaMikdasch 6:3–7' }, // prettier-ignore
      { schritte: MAAMAD.nachmittag, name: 'Am Nachmittag', he: 'בֵּין הָעַרְבַּיִם', stelle: 'Tamid 4:1; Taanit 4:3' },
      {
        schritte: MAAMAD.abend,
        name: 'Neila und Hinausgehen',
        he: 'נְעִילָה',
        stelle: 'Taanit 4:1; Rambam, Beit HaBechira 7:4',
      },
    ],
    SCHLUSS: () => ({
      text: 'Du standest für alle, die heute nicht hier sein konnten. Zur selben Stunde lasen sie in ihren Städten dieselben Verse.',
      he: 'וְיִשְׂרָאֵל שֶׁבְּאוֹתוֹ מִשְׁמָר מִתְכַּנְּסִין לְעָרֵיהֶן וְקוֹרְאִין בְּמַעֲשֵׂה בְרֵאשִׁית',
      quelle: 'Taanit 4:2; Rambam, Klei HaMikdasch 6:2',
    }),
  },
];
