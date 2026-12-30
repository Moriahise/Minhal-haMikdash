// Dienstblatt »Nacht im Beit HaMoked«. Aufbau und Lesehilfe: schema.js. Prüfen: node werkzeuge/dienstpruefung.mjs
// Jede Stelle wurde auf Sefaria im hebräischen Text nachgelesen; »he« ist der Wortlaut der zuerst genannten Stelle.
// Danach spielt die gemeinsame Nacht (kern/rollen/mokedraum.js); was ab dem Los geschieht, steht genauer in
// terumat-hadeschen.js.
export default {
  id: 'nacht-im-beit-hamoked',
  name: 'Nacht im Beit HaMoked',
  he: 'לֵיל בֵּית הַמּוֹקֵד',
  kurz:
    'Im Beit HaMoked schlafen die Kohanim, die am Morgen dienen: die Ältesten des Beit Aw auf Steinstufen, die jungen auf ' +
    'dem Boden, einer auf der Marmorplatte über den Schlüsseln. Einer wacht. Wer die Asche heben will, taucht unter, ehe ' +
    'der Memune an das Tor klopft.',
  quelle: 'Tamid 1:1–3; Middot 1:6–9; Tamid 26b; Rambam, Beit HaBechira 8:4–5',

  beginn: [
    {
      um: 'nachtbeginn',
      text: 'wenn die Tore geschlossen werden',
      quelle: 'Middot 1:9',
      annahme: 'Die Mischna sagt nur »wenn die Zeit des Schließens kam«; gezeigt ist sie, sobald der Hof leer ist.',
    },
  ],
  dauerAnnahme:
    'Die Quellen nennen keine Dauer. In der gemeinsamen Nacht vergeht die Zeit bis zum Klopfen schneller, in ungefähr sechs Minuten; danach geht die Uhr wie sonst.',

  meinungen: [
    {
      wer: 'Mefaresch, Piskei Tosafot, Tiferet Jisrael',
      sagt: 'Das erste Los ist im Beit HaMoked selbst, in seiner geweihten Hälfte; nur die übrigen Lose sind in der Lischkat HaGasit. So ist es hier gezeigt, und es entspricht der Reihenfolge der Mischna: erst das Los, dann der Gang durch den Hof.',
      quelle: 'Mefaresch zu Tamid 28a; Piskei Tosafot zu Tamid 15; Jachin zu Tamid 1:35; Tamid 1:2–3',
      gezeigt: true,
    },
    {
      wer: 'Rambam',
      sagt: 'Alle Lose sind in der Lischkat HaGasit, und den Hof prüfen sie vorher. So zeigt es das Blatt »Terumat HaDeschen« und die Rolle »Kohen«.',
      quelle: 'Rambam, Temidin 4:1; 6:1; Joma 25a',
    },
  ],

  rollen: {
    aeltester: {
      name: 'Ältester des Beit Aw',
      he: 'זִקְנֵי בֵית אָב',
      wer: 'kohen',
      anzahl: {
        zahl: 4,
        quelle: 'Tamid 1:1; Middot 1:8',
        annahme: 'Wie viele es waren, steht nirgends; vier ist Annahme.',
      },
      zugang: { bis: 'kohanim', quelle: 'Kelim 1:8' },
      quelle: 'Tamid 1:1; Middot 1:8; Jachin zu Tamid 1:9–10',
      voraussetzungen: [
        {
          text: 'Sie gehören zu dem Beit Aw, das an diesem Tag dient; jede der vierundzwanzig Mischmarot ist in sechs geteilt.',
          quelle: 'Jachin zu Tamid 1:9',
        },
      ],
    },
    junger: {
      name: 'Junger Kohen',
      he: 'פִּרְחֵי כְהֻנָּה',
      wer: 'kohen',
      anzahl: {
        zahl: 17,
        quelle: 'Tamid 1:1; Middot 1:8',
        annahme:
          'Die Quellen nennen keine Zahl. Neun haben hier ihr Bettzeug auf dem Boden, acht weitere sitzen am Feuer, wenn so viele Menschen mitspielen; mit den Ältesten und dem mit den Schlüsseln sind es höchstens zweiundzwanzig.',
      },
      zugang: { bis: 'kohanim', quelle: 'Kelim 1:8' },
      quelle: 'Tamid 1:1; Middot 1:8; Rambam, Beit HaBechira 8:5',
      voraussetzungen: [
        {
          text: 'Wer hier schläft, ist zum Dienst fähig, damit er morgen bereit ist.',
          quelle: 'Mefaresch zu Tamid 27a',
        },
        {
          text: 'Ehe er untergetaucht ist, betritt er weder den Hof noch die geweihte Hälfte.',
          quelle: 'Joma 3:3; Middot 1:6',
        },
      ],
    },
    schliesser: {
      name: 'Der mit den Schlüsseln',
      he: 'הַכֹּהֵן הַנּוֹעֵל',
      wer: 'kohen',
      anzahl: 1,
      zugang: { bis: 'kohanim', quelle: 'Kelim 1:8' },
      quelle: 'Middot 1:9; Rambam, Beit HaBechira 8:12',
    },
    memune: {
      name: 'Aufseher über die Lose (Memune)',
      he: 'הַמְּמֻנֶּה',
      wer: 'kohen',
      anzahl: 1,
      zugang: { bis: 'kohanim', quelle: 'Kelim 1:8' },
      quelle: 'Tamid 1:2; Schekalim 5:1',
    },
  },

  geraete: {
    schluessel: {
      name: 'Schlüssel des Hofs',
      he: 'מַפְתְּחוֹת הָעֲזָרָה',
      liegt: 'moked',
      quelle: 'Middot 1:8–9; Tamid 1:1',
    },
    fackeln: {
      name: 'zwei Fackeln',
      he: 'שְׁתֵּי אֲבוּקוֹת שֶׁל אוּר',
      liegt: 'moked',
      quelle: 'Tamid 1:3',
      annahme:
        'Am Schabbat und an Jom Kippur trägt sie niemand; dann brennen Lampen, die seit dem Vorabend stehen (Rambam, Beit HaBechira 8:12).',
    },
  },

  ablauf: [
    {
      id: 'schluessel-holen',
      wer: 'schliesser',
      ort: 'moked',
      um: 'nachtbeginn',
      nimmt: 'schluessel',
      tut: 'hebt die Marmorplatte am Ring und nimmt die Schlüssel von der Kette',
      he: 'הִגִּיעַ זְמַן הַנְּעִילָה, הִגְבִּיהַּ אֶת הַטַּבְלָא בַּטַּבַּעַת, וְנָטַל אֶת הַמַּפְתְּחוֹת מִן הַשַּׁלְשֶׁלֶת',
      dauer: 4,
      quelle: 'Middot 1:9',
    },
    {
      id: 'schliessen',
      wer: 'schliesser',
      ort: 'moked',
      nach: 'schluessel-holen',
      tut: 'schließt beide Tore von innen, erst das zum Cheil, dann das zum Hof; draußen schläft ein Levi',
      he: 'וְנָעַל הַכֹּהֵן מִבִּפְנִים, וּבֶן לֵוִי יָשֵׁן לוֹ מִבַּחוּץ',
      dauer: 6,
      quelle: 'Middot 1:9; 1:7',
      annahme: 'Die Reihenfolge der beiden Tore steht nicht da.',
    },
    {
      id: 'schluessel-zurueck',
      wer: 'schliesser',
      ort: 'moked',
      nach: 'schliessen',
      legt: 'schluessel',
      tut: 'hängt die Schlüssel zurück an die Kette, legt die Platte darüber, breitet sein Gewand darauf und schläft dort',
      he: 'הֶחֱזִיר אֶת הַמַּפְתְּחוֹת לַשַּׁלְשֶׁלֶת, וְאֶת הַטַּבְלָא לִמְקוֹמָהּ, נָתַן כְּסוּתוֹ עָלֶיהָ, יָשֵׁן לוֹ',
      dauer: 4,
      quelle: 'Middot 1:9',
    },
    {
      id: 'aelteste-schlafen',
      wer: 'aeltester',
      ort: 'moked',
      um: 'nachtbeginn',
      tut: 'schlafen auf den Steinstufen ringsum, und die Schlüssel des Hofs sind in ihrer Hand: Niemand nimmt sie ohne ihre Erlaubnis',
      he: 'וְזִקְנֵי בֵית אָב יְשֵׁנִים שָׁם, וּמַפְתְּחוֹת הָעֲזָרָה בְּיָדָם',
      quelle: 'Tamid 1:1; Middot 1:8; Jachin zu Tamid 1:8; 1:10',
    },
    {
      id: 'hinlegen',
      wer: 'junger',
      ort: 'moked',
      um: 'nachtbeginn',
      tut: 'zieht die heiligen Kleider aus, faltet sie, legt sie neben den Kopf und deckt sich mit dem eigenen Gewand zu',
      he: 'לֹא הָיוּ יְשֵׁנִים בְּבִגְדֵי קֹדֶשׁ, אֶלָּא פּוֹשְׁטִין, וּמְקַפְּלִין, וּמַנִּיחִים אוֹתָן תַּחַת רָאשֵׁיהֶן, וּמִתְכַּסִּין בִּכְסוּת עַצְמָן',
      dauer: 5,
      quelle: 'Tamid 1:1; Joma 69a; Bartenura zu Tamid 1:1',
      annahme: 'Der Kleiderwechsel wird nicht gezeigt.',
      meinungen: [
        { wer: 'Gemara', sagt: 'neben den Kopf, denn im Gürtel ist Wolle mit Leinen', quelle: 'Joma 69a; Bartenura zu Tamid 1:1', gezeigt: true }, // prettier-ignore
        { wer: 'Wortlaut der Mischna', sagt: 'unter den Kopf', quelle: 'Tamid 1:1' },
      ],
    },
    {
      id: 'wachen',
      wer: 'junger',
      ort: 'moked',
      um: 'nachtbeginn',
      tut: 'wacht, während die anderen schlafen, und blickt bald zum einen, bald zum anderen der zwei Tore; dann weckt er den Nächsten',
      quelle: 'Tamid 26b; Jachin zu Tamid 1:12; Middot 1:7',
      annahme:
        'Wie lange einer wacht und wer beginnt, steht nicht da. Hier löst man einander nach etwa einer Minute ab, erst alle Menschen, dann die vom Programm geführten.',
      meinungen: [
        {
          wer: 'Abaje',
          sagt: 'Ein Wächter genügt für beide Tore, denn sie liegen einander gegenüber: Er blickt hierhin und dorthin.',
          quelle: 'Tamid 26b; Rosch zu Tamid 26b',
          gezeigt: true,
        },
        {
          wer: 'Tiferet Jisrael',
          sagt: 'Nicht alle waren die ganze Nacht wach, sondern einer oder zwei, und sie wechselten von Stunde zu Stunde.',
          quelle: 'Jachin zu Tamid 1:12',
        },
      ],
    },
    {
      id: 'untertauchen',
      wer: 'junger',
      ort: 'tewila',
      nach: 'hinlegen',
      tut: 'steht früh auf und taucht unter, wenn er die Asche heben will, ehe der Memune kommt',
      he: 'מִי שֶׁהוּא רוֹצֶה לִתְרוֹם אֶת הַמִּזְבֵּחַ, מַשְׁכִּים, וְטוֹבֵל עַד שֶׁלֹּא יָבֹא הַמְמֻנֶּה',
      dauer: 6,
      quelle: 'Tamid 1:2; Joma 3:3; Middot 1:6',
      annahme: 'Das Tauchbad selbst wird nicht gezeigt.',
    },
    {
      id: 'waermen',
      wer: 'junger',
      ort: 'moked',
      nach: 'untertauchen',
      tut: 'kommt herauf und wärmt sich am Feuer',
      he: 'יָרַד וְטָבַל, עָלָה וְנִסְתַּפַּג, וְנִתְחַמַּם כְּנֶגֶד הַמְּדוּרָה',
      dauer: 9,
      quelle: 'Tamid 1:1',
      annahme:
        'Die Mischna sagt es von einem, der in der Nacht unrein wurde und wieder zu seinen Brüdern kommt, bis die Tore geöffnet werden. Dass sich auch die anderen nach dem Tauchbad am Feuer wärmen, ist Annahme.',
    },
    {
      id: 'anklopfen',
      wer: 'memune',
      ort: 'moked-chel',
      um: 'hahnenschrei',
      tut: 'kommt und klopft; wann genau, weiß niemand vorher',
      he: 'לֹא כָּל הָעִתִּים שָׁווֹת, פְּעָמִים שֶׁהוּא בָּא מִקְּרִיאַת הַגֶּבֶר, אוֹ סָמוּךְ לוֹ מִלְּפָנָיו אוֹ מִלְּאַחֲרָיו',
      dauer: 5,
      quelle: 'Tamid 1:2; Joma 1:8; 20b',
      annahme:
        'Sind alle Mitspieler untergetaucht, kommt er bald. An Jom Kippur beginnt der Dienst um Mitternacht, an den Wallfahrtsfesten in der ersten Nachtwache (Joma 1:8).',
    },
    {
      id: 'oeffnen',
      wer: 'junger',
      ort: 'moked',
      nach: 'anklopfen',
      tut: 'öffnet ihm',
      he: 'הַמְמֻנֶּה בָּא וְדוֹפֵק עֲלֵיהֶם, וְהֵם פָּתְחוּ לוֹ',
      dauer: 2,
      quelle: 'Tamid 1:2',
      annahme: 'Wer ihm öffnet, steht nicht da; hier ist es, wer wacht, wenn kein anderer schneller ist.',
    },
    {
      id: 'losen',
      wer: ['junger', 'aeltester'],
      ort: 'moked',
      nach: 'oeffnen',
      braucht: 'untertauchen',
      sonst: 'nicht-untergetaucht',
      tut: 'stellen sich in der südlichen, geweihten Hälfte im Kreis auf und losen; wer nicht untergetaucht ist, sieht zu',
      he: 'אָמַר לָהֶן: מִי שֶׁטָּבַל יָבֹא וְיָפִיס. הֵפִיסוּ, זָכָה מִי שֶׁזָּכָה',
      dauer: 60,
      quelle: 'Tamid 1:2; Joma 25a; Jachin zu Tamid 1:35',
      annahme: 'Dass auch die Ältesten mitlosen, ist Annahme. Wie gezählt wird, steht im Blatt »Die vier Lose«.',
    },
    {
      id: 'schluessel-nehmen',
      wer: 'memune',
      ort: 'moked',
      nach: 'losen',
      nimmt: 'schluessel',
      tut: 'nimmt den Schlüssel',
      he: 'נָטַל אֶת הַמַּפְתֵּחַ',
      dauer: 4,
      quelle: 'Tamid 1:3',
    },
    {
      id: 'fackeln-nehmen',
      wer: ['junger', 'aeltester'],
      ort: 'moked',
      nach: 'losen',
      nimmt: 'fackeln',
      tut: 'nehmen die zwei Fackeln in die Hand',
      he: 'וּשְׁתֵּי אֲבוּקוֹת שֶׁל אוּר בְּיָדָם',
      dauer: 3,
      quelle: 'Tamid 1:3',
    },
    {
      id: 'pforte',
      wer: 'memune',
      ort: 'moked-hof',
      nach: 'schluessel-nehmen',
      benutzt: 'schluessel',
      tut: 'öffnet das Pförtchen und tritt aus dem Beit HaMoked in den Hof',
      he: 'וּפָתַח אֶת הַפִּשְׁפֵּשׁ, וְנִכְנַס מִבֵּית הַמּוֹקֵד לָעֲזָרָה',
      dauer: 5,
      quelle: 'Tamid 1:3; Middot 1:7',
    },
    {
      id: 'pruefen',
      wer: ['junger', 'aeltester'],
      ort: 'chawitin',
      nach: ['pforte', 'fackeln-nehmen'],
      benutzt: 'fackeln',
      tut: 'folgen ihm mit zwei Fackeln, teilen sich in zwei Gruppen, eine durch die Hallen nach Osten, eine nach Westen, und treffen sich, wo die Chawitin bereitet werden',
      he: 'וְנִכְנְסוּ אַחֲרָיו, וּשְׁתֵּי אֲבוּקוֹת שֶׁל אוּר בְּיָדָם. וְנֶחְלְקוּ לִשְׁתֵּי כִתּוֹת',
      dauer: 110,
      quelle: 'Tamid 1:3; Rambam, Beit HaBechira 8:11–12',
    },
    {
      id: 'friede',
      wer: ['junger', 'aeltester', 'memune'],
      ort: 'chawitin',
      nach: 'pruefen',
      tut: 'sagen, dass alles an seinem Platz ist',
      sagt: { he: 'שָׁלוֹם, הַכֹּל שָׁלוֹם', de: 'Friede, alles in Frieden!', laut: true },
      dauer: 4,
      quelle: 'Tamid 1:3',
    },
    {
      id: 'warnen',
      wer: ['junger', 'aeltester'],
      ort: 'chawitin',
      nach: 'friede',
      tut: 'mahnen den, der das Los gewonnen hat; er geht allein und ohne Licht zum Kijor',
      he: 'וְהֵם אוֹמְרִים לוֹ: הִזָּהֵר',
      dauer: 7,
      quelle: 'Tamid 1:4',
      annahme: 'Der Ort ist Annahme. Wie es weitergeht, steht im Blatt »Terumat HaDeschen«.',
      weiter: 'ende',
    },
  ],

  folgen: {
    'nicht-untergetaucht': {
      name: 'Nicht untergetaucht',
      wann: 'Der Memune ruft, und einer ist noch nicht untergetaucht.',
      geschieht: 'Er lost nicht mit und bleibt im Haus, in der nördlichen Hälfte, bis die anderen vom Hof zurück sind.',
      art: 'szene',
      danach: 'weiter',
      quelle: 'Tamid 1:2; Joma 3:3',
      annahme: 'Dass er im Haus bleibt, ist Annahme; losen darf nur, »wer untergetaucht ist«.',
    },
    eingeschlafen: {
      name: 'Auf der Wache eingeschlafen',
      wann: 'Ein Kohen schläft auf seiner Wache ein.',
      geschieht:
        'Die Strafen des Isch Har HaBajit gelten den Levi’im draußen. Dass man einen Kohen nicht öffentlich beschämt, schreibt Tiferet Jisrael als eigene Ansicht. Im Spiel geschieht nichts dergleichen.',
      art: 'text',
      quelle: 'Middot 1:2; Jachin zu Middot 1:18',
    },
  },
};
