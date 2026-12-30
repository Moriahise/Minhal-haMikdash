// Dienstblatt »Nachtwache«. Aufbau und Lesehilfe: schema.js. Prüfen: node werkzeuge/dienstpruefung.mjs
// Jede Stelle wurde auf Sefaria im hebräischen Text nachgelesen; »he« ist der Wortlaut der zuerst genannten Stelle.
// POSTEN und SAETZE braucht auch der Rechenkern; das Blatt unten benutzt dieselben Daten.

const SUED = 0,
  OST = Math.PI / 2,
  NORD = Math.PI,
  WEST = -Math.PI / 2;

const BERGTOR = 'Middot 1:1; 1:3; Rambam, Beit HaBechira 8:8',
  BERGECKE = 'Middot 1:1; Tamid 27a; Rambam, Beit HaBechira 8:8',
  HOFTOR = 'Middot 1:1; 1:4–5; Tamid 27a; Rambam, Beit HaBechira 8:8',
  HOFECKE = 'Middot 1:1; 2:6; Tamid 27a; Rambam, Beit HaBechira 8:8',
  KAMMER = 'Middot 1:1; Rambam, Beit HaBechira 8:9';

/**
 * Die 24 Posten: 21 der Levi’im in der Reihenfolge der Runde (Annahme), danach drei der Kohanim.
 * d = Blickrichtung (0 = Süden, π/2 = Osten): am Tempelberg nach innen, an der Asara nach außen; Annahme.
 * Am Tempelberg stehen alle innerhalb der Mauer, an der Asara alle außerhalb, denn in der Asara darf man nicht sitzen
 * (Tamid 27a). innen = Wache in einem Haus.
 */
export const POSTEN = [
  {
    id: 'chulda-ost',
    name: 'Östliches Chulda-Tor',
    he: 'שַׁעֲרֵי חֻלְדָּה',
    ort: 'chulda-ost',
    wer: 'levi',
    d: NORD,
    quelle: BERGTOR,
  },
  {
    id: 'berg-suedost',
    name: 'Südostecke des Tempelbergs',
    ort: 'berg-suedost',
    wer: 'levi',
    d: WEST,
    quelle: BERGECKE,
  },
  {
    id: 'schuschan',
    name: 'Osttor des Tempelbergs',
    he: 'שַׁעַר הַמִּזְרָחִי',
    ort: 'schuschan',
    wer: 'levi',
    d: WEST,
    quelle: BERGTOR,
  },
  { id: 'nikanor', name: 'Tor Nikanor', he: 'שַׁעַר נִיקָנוֹר', ort: 'nikanor', wer: 'levi', d: OST, quelle: HOFTOR },
  { id: 'asara-nordost', name: 'Nordostecke der Asara', ort: 'asara-nordost', wer: 'levi', d: NORD, quelle: HOFECKE },
  { id: 'tor-korban', name: 'Korbantor', he: 'שַׁעַר הַקָּרְבָּן', ort: 'tor-korban', wer: 'levi', d: NORD, quelle: HOFTOR },
  {
    id: 'kammer-korban',
    name: 'Kammer des Korban',
    he: 'לִשְׁכַּת הַקָּרְבָּן',
    ort: 'kammer-korban',
    wer: 'levi',
    d: NORD,
    quelle: KAMMER,
  },
  {
    id: 'asara-nordwest',
    name: 'Nordwestecke der Asara',
    ort: 'asara-nordwest',
    wer: 'levi',
    d: NORD,
    quelle: HOFECKE,
  },
  {
    id: 'hinter-kapporet',
    name: 'Hinter dem Haus des Kapporet',
    he: 'אֲחוֹרֵי בֵּית הַכַּפֹּרֶת',
    ort: 'hinter-kapporet',
    wer: 'levi',
    d: WEST,
    quelle: KAMMER,
  },
  { id: 'asara-suedwest', name: 'Südwestecke der Asara', ort: 'asara-suedwest', wer: 'levi', d: SUED, quelle: HOFECKE },
  { id: 'tor-delek', name: 'Brennholztor', he: 'שַׁעַר הַדֶּלֶק', ort: 'tor-delek', wer: 'levi', d: SUED, quelle: HOFTOR },
  {
    id: 'kammer-parochet',
    name: 'Kammer der Parochet',
    he: 'לִשְׁכַּת הַפָּרֹכֶת',
    ort: 'kammer-parochet',
    wer: 'levi',
    d: SUED,
    quelle: KAMMER,
  },
  {
    id: 'tor-bechorot',
    name: 'Erstlingstor',
    he: 'שַׁעַר הַבְּכוֹרוֹת',
    ort: 'tor-bechorot',
    wer: 'levi',
    d: SUED,
    quelle: HOFTOR,
  },
  { id: 'tor-majim', name: 'Wassertor', he: 'שַׁעַר הַמַּיִם', ort: 'tor-majim', wer: 'levi', d: SUED, quelle: HOFTOR },
  { id: 'asara-suedost', name: 'Südostecke der Asara', ort: 'asara-suedost', wer: 'levi', d: SUED, quelle: HOFECKE },
  {
    id: 'berg-nordost',
    name: 'Nordostecke des Tempelbergs',
    ort: 'berg-nordost',
    wer: 'levi',
    d: WEST,
    quelle: BERGECKE,
  },
  { id: 'tadi', name: 'Tor Tadi', he: 'טָדִי', ort: 'tadi', wer: 'levi', d: SUED, quelle: BERGTOR },
  {
    id: 'berg-nordwest',
    name: 'Nordwestecke des Tempelbergs',
    ort: 'berg-nordwest',
    wer: 'levi',
    d: OST,
    quelle: BERGECKE,
  },
  { id: 'kiponos', name: 'Tor Kiponos', he: 'קִיפוֹנוֹס', ort: 'kiponos', wer: 'levi', d: OST, quelle: BERGTOR },
  {
    id: 'berg-suedwest',
    name: 'Südwestecke des Tempelbergs',
    ort: 'berg-suedwest',
    wer: 'levi',
    d: OST,
    quelle: BERGECKE,
  },
  {
    id: 'chulda-west',
    name: 'Westliches Chulda-Tor',
    he: 'שַׁעֲרֵי חֻלְדָּה',
    ort: 'chulda-west',
    wer: 'levi',
    d: NORD,
    quelle: BERGTOR,
  },
  {
    id: 'awtinas',
    name: 'Beit Awtinas, Obergemach',
    he: 'בֵּית אַבְטִינָס',
    ort: 'awtinas',
    wer: 'kohen',
    d: NORD,
    innen: true,
    quelle: 'Middot 1:1; Tamid 1:1; Rambam, Beit HaBechira 8:5',
  },
  {
    id: 'nizoz',
    name: 'Beit HaNizoz, Obergemach',
    he: 'בֵּית הַנִּיצוֹץ',
    ort: 'nizoz',
    wer: 'kohen',
    d: SUED,
    innen: true,
    quelle: 'Middot 1:1; 1:5; Tamid 1:1; Rambam, Beit HaBechira 8:5',
  },
  {
    id: 'moked',
    name: 'Beit HaMoked',
    he: 'בֵּית הַמּוֹקֵד',
    ort: 'moked',
    wer: 'kohen',
    d: SUED, // er sieht nach beiden Toren (Tamid 26b)
    innen: true,
    quelle: 'Middot 1:1; 1:7–8; Tamid 1:1; 26b; Rambam, Beit HaBechira 8:5',
  },
];
const orteVon = (wer) => POSTEN.filter((p) => p.wer === wer).map((p) => p.ort);

/**
 * Was in der Nacht gesprochen wird. Eine Antwort des Isch Har HaBajit auf den Gruß ist nicht überliefert; deshalb gibt
 * es hier keine.
 */
export const SAETZE = {
  /** der Wächter zum Isch Har HaBajit */
  gruss: {
    he: 'אִישׁ הַר הַבַּיִת, שָׁלוֹם עָלֶיךָ',
    de: 'Mann des Tempelbergs, Friede sei mit dir!',
    quelle: 'Tamid 27b–28a; Middot 1:2; Rambam, Beit HaBechira 8:10',
  },
  /** die anderen Wächter untereinander, wenn einer geschlafen hat */
  frage: { he: 'מַה קּוֹל בָּעֲזָרָה', de: 'Was ist das für ein Geschrei in der Asara?', quelle: 'Middot 1:2' },
  auskunft: {
    he: 'קוֹל בֶּן לֵוִי לוֹקֶה וּבְגָדָיו נִשְׂרָפִין, שֶׁיָּשֵׁן לוֹ עַל מִשְׁמָרוֹ',
    de: 'Die Stimme eines Levi, der geschlagen wird und dessen Kleider verbrannt werden, weil er auf seiner Wache geschlafen hat.',
    quelle: 'Middot 1:2',
  },
};
const rede = ({ he, de }) => ({ he, de });

const OHNE_SCHUHE = {
  text: 'ohne Schuhe und ohne Wanderstab, wie jeder auf dem Tempelberg',
  quelle: 'Berachot 9:5; Rambam, Beit HaBechira 7:2',
};

export default {
  id: 'nachtwache',
  name: 'Schmirat HaMikdasch · Nachtwache',
  he: 'שְׁמִירַת הַמִּקְדָּשׁ',
  kurz:
    'Die ganze Nacht wachen Kohanim an drei und Levi’im an einundzwanzig Orten, nicht aus Furcht, sondern zur Ehre des ' +
    'Hauses. Der Isch Har HaBajit geht mit Fackeln von Wache zu Wache; wer wach ist, steht vor ihm auf und grüßt ihn.',
  quelle: 'Middot 1:1–2; Tamid 1:1; Tamid 25b–28a; Bamidbar 3:38; 18:2–5; Rambam, Beit HaBechira 8:1–10',

  beginn: [
    {
      um: 'nachtbeginn',
      text: 'jede Nacht, die ganze Nacht',
      quelle: 'Rambam, Beit HaBechira 8:2; 8:4',
      meinungen: [
        {
          wer: 'Rambam, ebenso Rabbi Schemaja und Bartenura',
          sagt: 'Die Mizwa gilt die ganze Nacht.',
          quelle: 'Rambam, Beit HaBechira 8:2; Rabbi Schemaja zu Middot 1:1; Bartenura zu Middot 1:1',
          gezeigt: true,
        },
        {
          wer: 'Mefaresch und Rosch zu Tamid, ebenso Lechem Schamajim',
          sagt: 'Sie wachten bei Tag und bei Nacht. Tosafot Jom Tow und Mischne LaMelech widersprechen.',
          quelle:
            'Mefaresch zu Tamid 25b; Rosch zu Tamid 25b; Lechem Schamajim zu Middot 1:1; Tosafot Jom Tow zu Middot 1:1; Mischne LaMelech zu Rambam, Beit HaBechira 8:2',
        },
      ],
    },
  ],
  dauerAnnahme:
    'Die Quellen nennen keine Dauer. Angesetzt ist, was ein Mensch ohne Hast braucht; aufzustehen und zu grüßen bleiben 15 Sekunden: zehn, in denen der Aufseher wartet, und fünf, in denen er näher hinsieht.',

  rollen: {
    levi: {
      name: 'Levi auf Wache',
      he: 'בֶּן לֵוִי',
      wer: 'levi',
      anzahl: {
        zahl: 21,
        quelle: 'Middot 1:1; Tamid 27a; Rambam, Beit HaBechira 8:4',
        annahme:
          'Die Mischna nennt 21 Orte, keine Zahl der Wächter. Der Rosch (zu Tamid 27a) sagt, an jedem Ort stand einer allein; auch Tamid 26b fragt beim Beit HaMoked nur nach einem oder zwei. Nach Lechem Schamajim lösten sie einander nach Stunden ab. Nur am Parbar saß ein zweiter zur Gesellschaft dabei, weil der Ort draußen und abseits lag (Tamid 27a); er gilt nicht als Wächter und kommt hier hinzu. Als Parbar gezeigt ist der Posten hinter dem Haus des Kapporet, wie Raschi zu Sewachim 55b; auf welcher Seite der zweite saß, ist Annahme.',
      },
      posten: orteVon('levi'),
      voraussetzungen: [
        { text: 'gehört zu den Levi’im, die an diesem Tag Dienst haben', quelle: 'Rambam, Klei HaMikdasch 3:9' },
        OHNE_SCHUHE,
        {
          text: 'trägt eigene Kleidung, darüber ein Obergewand',
          annahme:
            'Von einer Dienstkleidung der Wächter steht nichts da; überliefert ist nur »sein Gewand« (Middot 1:2).',
        },
      ],
      zugang: { bis: 'nashim', quelle: 'Kelim 1:8; Rambam, Beit HaBechira 8:4; 8:8' },
      quelle: 'Middot 1:1–2; Bamidbar 18:2–4; Rambam, Beit HaBechira 8:8–9; Rosch zu Tamid 27a',
      annahme:
        'Der fünfte Torposten der Asara steht vor Nikanor: Die Asara hat nach Middot 1:4 sieben Tore, im Osten nur dieses; an zweien wachen Kohanim, also bleiben fünf. Das Osttor der Ezrat Naschim zählt die Mischna nicht zu den Toren der Asara. Wo die Kammer der Parochet lag, ist nicht überliefert, die Lage der Kammer des Korban ist umstritten; beide Orte sind angesetzt. Die östlichen Eckposten stehen an den Ecken der eigentlichen Asara von 187 mal 135 Ellen (Middot 2:6); die Ezrat Naschim liegt vor ihr (Rambam, Beit HaBechira 5:7).',
      meinungen: [
        {
          wer: 'Rambam, ebenso Mefaresch zu Abaje',
          sagt: 'Von den sieben Toren der Asara haben zwei keine Leviwache, Moked und Nizoz, denn dort wachen die Kohanim.',
          quelle: 'Rambam, Beit HaBechira 8:8; Mefaresch zu Tamid 27a; Tamid 27a',
          gezeigt: true,
        },
        {
          wer: 'Rabbi Schemaja, ebenso Jachin',
          sagt: 'Die zwei Tore ohne Wache liegen dicht neben anderen und brauchen deshalb keine.',
          quelle: 'Rabbi Schemaja zu Middot 1:1; Jachin zu Middot 1:7',
        },
        {
          wer: 'Rosch',
          sagt: 'Ohne eigene Wache sind das mittlere Tor im Norden und das mittlere im Süden.',
          quelle: 'Rosch zu Tamid 27b',
        },
        {
          wer: 'Rawa, ebenso der Mischnakommentar des Rambam',
          sagt: 'Diese Mischna zählt überhaupt nur fünf Tore der Asara.',
          quelle: 'Tamid 27a; Mischnakommentar des Rambam zu Middot 1:1',
        },
        {
          wer: 'Rosch',
          sagt: 'Die beiden östlichen Eckposten stehen an den Ecken der Ezrat Naschim, ein weiterer am Tor Nikanor.',
          quelle: 'Rosch zu Tamid 27a',
        },
        {
          wer: 'Rosch',
          sagt: 'An jedem Ort wacht einer allein; nur am Parbar sitzt ein zweiter dabei, denn er liegt draußen und weit weg. So ist es gezeigt.',
          quelle: 'Rosch zu Tamid 27a; Tamid 27a',
        },
        {
          wer: 'Rambam',
          sagt: 'An den vierundzwanzig Orten wachen vierundzwanzig Gruppen, also jeweils mehrere.',
          quelle: 'Rambam, Beit HaBechira 8:4',
        },
        {
          wer: 'Raschi',
          sagt: 'Der Parbar ist die kleine Öffnung hinter dem Haus des Kapporet; dort standen die zwei. So ist es gezeigt.',
          quelle: 'Raschi zu Sewachim 55b; Sewachim 55b',
        },
        {
          wer: 'Ralbag, Metzudat David, Malbim',
          sagt: 'Der Parbar ist ein eigener Ort im Westen (Ralbag), eine Kammer dort (Metzudat David) oder der abgelegene Platz, an den man die Asche warf (Malbim).',
          quelle: 'Ralbag zu I Chronik 26:18; Metzudat David zu I Chronik 26:18; Malbim zu I Chronik 26:18',
        },
        {
          wer: 'Jachin, ebenso Har HaMorija; Rosch als eine Möglichkeit',
          sagt: 'Die Kammer des Korban ist die Kammer der Lämmer im Beit HaMoked.',
          quelle: 'Jachin zu Middot 1:9; Har HaMorija zu Rambam, Beit HaBechira 8:9; Rosch zu Tamid 27a',
        },
      ],
    },
    kohanim: {
      name: 'Kohen auf Wache',
      he: 'הַכֹּהֲנִים שׁוֹמְרִים',
      wer: 'kohen',
      anzahl: {
        zahl: 3,
        quelle: 'Middot 1:1; Tamid 26a–26b; Rambam, Beit HaBechira 8:4–5',
        annahme:
          'Überliefert sind drei Orte; für das Beit HaMoked genügt ein Wächter (Tamid 26b), ebenso ist es gezeigt.',
      },
      posten: orteVon('kohen'),
      voraussetzungen: [
        {
          text: 'In den Obergemächern wachen die Rowim, junge Kohanim, die noch nicht dienen.',
          quelle: 'Tamid 1:1; Tamid 27a; Rambam, Beit HaBechira 8:5',
        },
        {
          text: 'Im Beit HaMoked wacht einer der Pirchei Kehuna.',
          quelle: 'Bartenura zu Tamid 1:1',
        },
        OHNE_SCHUHE,
      ],
      zugang: { bis: 'chel', quelle: 'Rambam, Beit HaBechira 6:7; 8:5; Kelim 1:8' },
      quelle: 'Middot 1:1; Tamid 1:1; Bamidbar 3:38; Rambam, Beit HaBechira 8:4–5',
      meinungen: [
        {
          wer: 'Rambam, ebenso Mefaresch',
          sagt: 'An diesen drei Orten wachen nur Kohanim.',
          quelle: 'Rambam, Beit HaBechira 8:4; 8:8; Mefaresch zu Tamid 26b',
          gezeigt: true,
        },
        {
          wer: 'Bartenura, ebenso Sefer Mizwot Gadol',
          sagt: 'Auch hier wachen Levi’im mit, unten, wo die Kohanim oben sind, und im Beit HaMoked von außen.',
          quelle: 'Bartenura zu Middot 1:9; Mischne LaMelech zu Rambam, Beit HaBechira 8:4; Middot 1:5',
        },
      ],
    },
    isch: {
      name: 'Isch Har HaBajit',
      he: 'אִישׁ הַר הַבַּיִת',
      wer: 'levi',
      anzahl: 1,
      voraussetzungen: [{ text: 'ohne Schuhe', quelle: 'Berachot 9:5; Rambam, Beit HaBechira 7:2' }],
      zugang: { bis: 'nashim', quelle: 'Kelim 1:8' },
      quelle: 'Middot 1:2; Rambam, Beit HaBechira 8:10; Rambam, Klei HaMikdasch 7:4',
      annahme:
        'Ob er Levi oder Kohen war, sagen Mischna und Rambam nicht; gezeigt ist ein Levi, weil er Levi’im beaufsichtigt.',
      meinungen: [
        {
          wer: 'Rambam, ebenso Bartenura',
          sagt: 'Ein Aufseher ist über alle Wachen gesetzt; er heißt Isch Har HaBajit.',
          quelle: 'Rambam, Beit HaBechira 8:10; Bartenura zu Middot 1:2',
          gezeigt: true,
        },
        {
          wer: 'Rambam im Mischnakommentar, ebenso Beer Schewa',
          sagt: 'Es ist Ben Bewai aus der Liste der Beauftragten.',
          quelle: 'Mischnakommentar des Rambam zu Schekalim 5:1; Beer Schewa zu Tamid 27b; Schekalim 5:1; Joma 23a',
        },
        {
          wer: 'Jachin',
          sagt: 'Mehrere Aufseher wechselten sich Nacht für Nacht ab; Ben Bewai stand über ihnen.',
          quelle: 'Jachin zu Middot 1:12',
        },
        {
          wer: 'Lechem Schamajim',
          sagt: 'Es ist der Segan, der auch die Lose leitet.',
          quelle: 'Lechem Schamajim zu Middot 1:2',
        },
      ],
    },
    fackeltraeger: {
      name: 'Fackelträger des Isch Har HaBajit',
      he: 'וַאֲבוּקוֹת דּוֹלְקִין לְפָנָיו',
      wer: 'levi',
      anzahl: { zahl: 2, annahme: 'Überliefert ist nur die Mehrzahl »Fackeln«; zwei ist die kleinste.' },
      voraussetzungen: [OHNE_SCHUHE],
      zugang: { bis: 'nashim', quelle: 'Kelim 1:8' },
      quelle: 'Middot 1:2; Rambam, Beit HaBechira 8:10',
      annahme: 'Wer die Fackeln trägt, steht nicht da; gezeigt sind zwei Levi’im.',
      meinungen: [
        {
          wer: 'Mischnat Erez Jisrael, ein neuerer Kommentar',
          sagt: 'Er geht mit Leuten, die ihm die Fackeln tragen.',
          quelle: 'Mischnat Erez Jisrael zu Middot 1:2',
          gezeigt: true,
        },
        {
          wer: 'Jachin',
          sagt: 'Die Fackeln brennen fest in Laternen ringsum, denn von Trägern sagt die Mischna nichts.',
          quelle: 'Jachin zu Middot 1:14',
        },
        {
          wer: 'Lechem Schamajim, ebenso Rambam über den Rundgang der Kohanim',
          sagt: 'Am Schabbat leuchten nur Lichter, die seit dem Vorabend brennen.',
          quelle: 'Lechem Schamajim zu Middot 1:2; Rambam, Beit HaBechira 8:12',
        },
        {
          wer: 'Tosafot Jom Tow als Erwägung',
          sagt: 'Aus dem schlichten Wortlaut der Mischna könnte man schließen, dass sie die Fackeln auch dann trugen; er selbst fürchtet, dass das ein Entzünden wäre.',
          quelle: 'Tosafot Jom Tow zu Tamid 1:3',
        },
      ],
    },
    schliesser: {
      name: 'der Kohen, der die Tore schließt',
      he: 'וְנָעַל הַכֹּהֵן מִבִּפְנִים',
      wer: 'kohen',
      anzahl: 1,
      zugang: { bis: 'kohanim', quelle: 'Kelim 1:8' },
      quelle: 'Middot 1:9',
    },
    aelteste: {
      name: 'Ältester des Beit Aw',
      he: 'זִקְנֵי בֵּית אָב',
      wer: 'kohen',
      anzahl: { zahl: 5, annahme: 'Die Zahl ist nicht überliefert; angesetzt ist, was der Saal gut fasst.' },
      zugang: { bis: 'chel', quelle: 'Kelim 1:8; Rosch zu Tamid 26b' },
      quelle: 'Tamid 1:1; Middot 1:8; Rambam, Beit HaBechira 8:5',
    },
    junge: {
      name: 'junger Kohen (Pirchei Kehuna)',
      he: 'פִּרְחֵי כְהֻנָּה',
      wer: 'kohen',
      anzahl: { zahl: 6, annahme: 'Die Zahl ist nicht überliefert; angesetzt ist, was der Saal gut fasst.' },
      zugang: { bis: 'chel', quelle: 'Kelim 1:8; Rosch zu Tamid 26b' },
      quelle: 'Tamid 1:1; Middot 1:8; Rambam, Beit HaBechira 8:6',
      meinungen: [
        {
          wer: 'Jachin',
          sagt: 'Einer ist wach, die übrigen schlafen; sie wechseln sich nach Stunden ab.',
          quelle: 'Jachin zu Middot 1:60',
          gezeigt: true,
        },
        {
          wer: 'Rosch',
          sagt: 'Die Pirchei Kehuna schliefen dort nur und wachten nicht.',
          quelle: 'Rosch zu Tamid 27a',
        },
      ],
    },
  },

  geraete: {
    fackeln: {
      name: 'Fackeln',
      he: 'אֲבוּקוֹת',
      traegt: 'fackeltraeger',
      quelle: 'Middot 1:2; Rambam, Beit HaBechira 8:10',
      annahme:
        'Am Schabbat wird keine Fackel angezündet oder getragen. Er geht die Runde auch dann, im Schein von Lichtern, die seit dem Vorabend brennen, und notfalls im Dunkeln (Lechem Schamajim); ebenso prüfen die Kohanim am Schabbat den Hof bei solchen Lichtern (Rambam 8:12). Dass sie fest an ihrem Platz stehen, ist angenommen. Zu Jom Tow ist für die Wache nichts überliefert.',
    },
    stab: {
      name: 'Stab des Aufsehers',
      he: 'מַקְלוֹ',
      traegt: 'isch',
      quelle: 'Middot 1:2; Rambam, Klei HaMikdasch 7:4',
      annahme: 'Mit einem Wanderstab geht niemand auf den Tempelberg (Berachot 9:5); dieser Stab gehört zu seinem Amt.',
    },
    schluessel: {
      name: 'Schlüssel der Asara',
      he: 'מַפְתְּחוֹת הָעֲזָרָה',
      liegt: 'moked',
      quelle: 'Middot 1:8–9; Tamid 1:1',
    },
  },

  ablauf: [
    // ----- Antreten und wachen (Middot 1:1; Tamid 27a) -----
    {
      id: 'antreten',
      wer: 'levi',
      tut: 'tritt an seinem Posten die Wache an',
      he: 'וְהַלְוִיִּם בְּעֶשְׂרִים וְאֶחָד מָקוֹם',
      dauer: 4,
      quelle: 'Middot 1:1; Rambam, Beit HaBechira 8:2',
      annahme: 'Wie sie antreten, ist nicht überliefert; gezeigt ist, dass jeder an seinen Platz geht.',
    },
    {
      id: 'wachen',
      wer: 'levi',
      tut: 'wacht; wird er müde, darf er sich setzen, nur nicht schlafen',
      he: 'דְּאִי תָּמַהּ וּבָעֵי מֵיתַב – יָתֵיב',
      quelle: 'Tamid 27a; Rambam, Beit HaBechira 8:8; Bartenura zu Middot 1:1',
      weiter: [
        { wenn: 'kommen', zu: 'aufstehen' },
        { wenn: 'morgengrauen', zu: 'abtreten' },
      ],
      meinungen: [
        {
          wer: 'Talmud, Rambam',
          sagt: 'Wer Wache hat, darf sitzen, aber nicht schlafen.',
          quelle: 'Tamid 27a; Middot 1:2; Rambam, Beit HaBechira 8:8; 8:10',
          gezeigt: true,
        },
        {
          wer: 'Piskei Tosafot',
          sagt: 'Es gab feste Zeiten zum Schlafen: Schläft eine Wache, so ist die zweite wach. Geschlagen wird, wer darüber hinaus schläft und nicht zuvor aufsteht und grüßt.',
          quelle: 'Piskei Tosafot zu Tamid 1',
        },
      ],
    },

    // ----- Der Isch Har HaBajit kommt (Middot 1:2; Tamid 27b–28a) -----
    {
      id: 'aufstehen',
      wer: 'levi',
      nach: 'kommen',
      tut: 'steht auf und stellt sich vor ihn hin',
      frist: 15,
      sonst: 'eingeschlafen',
      dauer: 3,
      quelle: 'Middot 1:2; Tamid 27b; Mefaresch zu Tamid 27b; Jachin zu Middot 1:14',
      annahme: 'Wie lange der Aufseher wartet, steht nicht da.',
      weiter: [
        { wenn: 'wecken', zu: 'erwachen' },
        { wenn: 'sonst', zu: 'gruessen' },
      ],
    },
    {
      id: 'gruessen',
      wer: 'levi',
      tut: 'grüßt ihn',
      sagt: { ...rede(SAETZE.gruss), an: 'isch' },
      dauer: 4,
      quelle: SAETZE.gruss.quelle,
      weiter: 'wachen',
      meinungen: [
        {
          wer: 'Talmud, Handschrift Kaufmann der Mischna, Rambam',
          sagt: '»Jede Wache, die nicht steht und zu ihm sagt: Isch Har HaBajit, Friede sei mit dir« – der Wächter grüßt.',
          quelle: 'Tamid 27b–28a; Middot 1:2; Rambam, Beit HaBechira 8:10; Har HaMorija zu Rambam, Beit HaBechira 8:10',
          gezeigt: true,
        },
        {
          wer: 'gedruckter Text der Mischna, Jachin',
          sagt: '»Jede Wache, die nicht steht, zu der sagt der Isch Har HaBajit: Friede sei mit dir« – er fragt, ob der Wächter nur schwach oder in Gedanken ist; wer wach ist, antwortet.',
          quelle: 'Middot 1:2; Jachin zu Middot 1:15',
        },
      ],
    },
    {
      id: 'erwachen',
      wer: 'levi',
      tut: 'fährt aus dem Schlaf auf und wacht weiter',
      dauer: 6,
      annahme: 'Was danach mit ihm geschieht, sagen die Quellen nicht; von einer Ablösung ist keine Rede.',
      weiter: 'wachen',
    },
    {
      id: 'abtreten',
      wer: 'levi',
      um: 'morgengrauen',
      tut: 'beendet die Wache',
      quelle: 'Rambam, Beit HaBechira 8:2',
      annahme: 'Überliefert ist »die ganze Nacht«; das Ende ist deshalb mit dem Morgengrauen angesetzt.',
    },

    // ----- Der Rundgang -----
    {
      id: 'aufbrechen',
      wer: ['isch', 'fackeltraeger'],
      ort: 'chulda-ost',
      nach: 'antreten',
      tut: 'brechen zur Runde auf; er geht die ganze Nacht umher',
      dauer: 5,
      quelle: 'Middot 1:2; Rambam, Beit HaBechira 8:10',
      annahme:
        'Wo er beginnt und in welcher Folge er geht, ist nicht überliefert. Gezeigt ist ein Weg wie im bisherigen Bild, der jeden Posten einmal berührt: von den Chulda-Toren nach Osten, um die Asara, dann durch Norden und Westen des Tempelbergs.',
    },
    {
      id: 'kommen',
      wer: 'isch',
      reihum: 'levi',
      tut: 'tritt zur nächsten Wache, vor ihm brennen Fackeln',
      he: 'הָיָה מְחַזֵּר עַל כָּל מִשְׁמָר וּמִשְׁמָר, וַאֲבוּקוֹת דּוֹלְקִין לְפָנָיו',
      dauer: 2,
      quelle: 'Middot 1:2; Rambam, Beit HaBechira 8:10; Rambam, Klei HaMikdasch 7:4',
      meinungen: [
        {
          wer: 'Tosafot Jom Tow nach dem Mefaresch, ebenso Har HaMorija',
          sagt: 'Er sucht nur die Wachen der Levi’im auf. Er hat die Schlüssel des Tempelbergs, die Kohanim aber sind in der Asara eingeschlossen, bis der Aufseher am Morgen anklopft.',
          quelle:
            'Tosafot Jom Tow zu Middot 1:2; Har HaMorija zu Rambam, Beit HaBechira 8:10; Mefaresch zu Tamid 27b; Rambam, Klei HaMikdasch 7:4',
          gezeigt: true,
        },
        {
          wer: 'Rambam im Mischnakommentar, Bartenura, Beer Schewa, Jachin, Lechem Schamajim',
          sagt: '»Jede Wache« heißt: auch die der Kohanim. Nach Jachin hat er dafür auch die Schlüssel der Asara.',
          quelle:
            'Mischnakommentar des Rambam zu Schekalim 5:1; Bartenura zu Schekalim 5:1; Beer Schewa zu Tamid 28a; Jachin zu Middot 1:13; Lechem Schamajim zu Middot 1:2; Mischne LaMelech zu Rambam, Beit HaBechira 8:6',
        },
        {
          wer: 'Rosch',
          sagt: 'Durch die kleine Pforte des Beit HaMoked ging man auch hinein, um nach den Wächtern der Asara zu sehen; wer schlief, bekam Schläge.',
          quelle: 'Rosch zu Tamid 26b',
        },
      ],
    },
    {
      id: 'warten',
      wer: 'isch',
      bei: 'levi',
      tut: 'bleibt vor ihm stehen und lässt ihn aufstehen und grüßen',
      dauer: 10,
      quelle: 'Middot 1:2; Tamid 27b',
      annahme: 'Dass er den Gruß erwidert, ist nicht überliefert; er nickt und geht weiter.',
      weiter: [
        { wenn: 'gruessen', zu: 'weitergehen' },
        { wenn: 'sonst', zu: 'pruefen' },
      ],
    },
    {
      id: 'pruefen',
      wer: 'isch',
      bei: 'levi',
      tut: 'sieht im Licht der Fackeln nach, ob er schläft',
      he: 'נִכָּר שֶׁהוּא יָשֵׁן',
      dauer: 5,
      quelle: 'Middot 1:2; Rambam, Beit HaBechira 8:10; Jachin zu Middot 1:15',
      annahme:
        'Wer aufgestanden ist und nur nicht grüßt, wird nicht geschlagen: Entscheidend ist, ob er erkennbar schläft, und nach Jachin zeigt schon das Aufstehen, dass er wach ist.',
      weiter: [
        { wenn: 'aufstehen', zu: 'weitergehen' },
        { wenn: 'sonst', zu: 'wecken' },
      ],
    },
    {
      id: 'wecken',
      wer: 'isch',
      bei: 'levi',
      tut: 'gibt dem Schlafenden einen Schlag mit dem Stab',
      he: 'חוֹבְטוֹ בְּמַקְלוֹ',
      benutzt: 'stab',
      dauer: 4,
      quelle: 'Middot 1:2; Tamid 28a; Rambam, Beit HaBechira 8:10',
    },
    {
      id: 'weitergehen',
      wer: 'isch',
      bei: 'levi',
      tut: 'wendet sich zum Gehen',
      quelle: 'Middot 1:2; Rambam, Beit HaBechira 8:10',
      annahme:
        'Wie oft er in einer Nacht herumkommt, ist nicht überliefert; Mischnat Erez Jisrael schätzt zwei- bis dreimal. Gezeigt ist: Er geht bis zum Morgengrauen Runde um Runde.',
      weiter: [
        { wenn: 'morgengrauen', zu: 'ende' },
        { wenn: 'sonst', zu: 'kommen' },
      ],
    },
    {
      id: 'leuchten',
      wer: 'fackeltraeger',
      reihum: 'levi',
      mit: 'kommen',
      tut: 'gehen mit den Fackeln voran, damit der Wächter den Aufseher kommen sieht',
      benutzt: 'fackeln',
      quelle: 'Middot 1:2; Jachin zu Middot 1:14',
    },
    {
      id: 'mitgehen',
      wer: 'fackeltraeger',
      bei: 'levi',
      nach: 'weitergehen',
      tut: 'leuchten ihm, bis er weitergeht',
      benutzt: 'fackeln',
      quelle: 'Middot 1:2',
      weiter: [
        { wenn: 'morgengrauen', zu: 'ende' },
        { wenn: 'sonst', zu: 'leuchten' },
      ],
    },

    // ----- Die Kohanim, innen (Tamid 1:1; Middot 1:8–9) -----
    {
      id: 'kohanim-wachen',
      wer: 'kohanim',
      tut: 'wacht: in den Obergemächern von Awtinas und Nizoz, im Beit HaMoked einer für beide Tore',
      he: 'בִּשְׁלֹשָׁה מְקוֹמוֹת הַכֹּהֲנִים שׁוֹמְרִים בְּבֵית הַמִּקְדָּשׁ',
      quelle: 'Middot 1:1; Tamid 1:1; 26b; Mefaresch zu Tamid 25b; Rosch zu Tamid 26b',
      annahme:
        'Auch sie dürfen sitzen: Obergemächer sind nicht geheiligt, und im Beit HaMoked setzt sich der Wächter in den profanen Teil.',
      dauer: 4,
    },
    {
      id: 'kohanim-abtreten',
      wer: 'kohanim',
      um: 'morgengrauen',
      tut: 'beendet die Wache',
      quelle: 'Rambam, Beit HaBechira 8:2',
      annahme: 'Überliefert ist »die ganze Nacht«; das Ende ist deshalb mit dem Morgengrauen angesetzt.',
    },
    {
      id: 'platte-heben',
      wer: 'schliesser',
      ort: 'moked',
      tut: 'hebt die Marmorplatte am Ring und nimmt die Schlüssel von der Kette',
      he: 'הִגִּיעַ זְמַן הַנְּעִילָה, הִגְבִּיהַּ אֶת הַטַּבְלָא בַּטַּבַּעַת, וְנָטַל אֶת הַמַּפְתְּחוֹת מִן הַשַּׁלְשֶׁלֶת',
      nimmt: 'schluessel',
      dauer: 10,
      quelle: 'Middot 1:9',
    },
    {
      id: 'schliessen',
      wer: 'schliesser',
      ort: 'moked-hof',
      tut: 'schließt von innen ab',
      he: 'וְנָעַל הַכֹּהֵן מִבִּפְנִים, וּבֶן לֵוִי יָשֵׁן לוֹ מִבַּחוּץ',
      benutzt: 'schluessel',
      dauer: 12,
      quelle: 'Middot 1:9; Rabbi Schemaja zu Middot 1:9; Melechet Schlomo zu Middot 1:9',
      annahme:
        'Er schließt nach Rabbi Schemaja alle Tore; gezeigt ist nur das zur Asara. Dass ein Levi »draußen schläft«, erklärt der Raawad (bei Melechet Schlomo): nur bis zum Schließen, dann weckt ihn der Kohen zur Wache. Nach Rambam und Mefaresch wacht dort kein Levi, nach dem Rosch (zu Tamid 27a) gehört er zu den 21; gezeigt ist er nicht. Bartenura liest »sitzt« statt »schläft«. Wer der Kohen ist, steht nicht da: nach dem Raawad einer der Ältesten; Schekalim 5:1 nennt Ben Gewer über das Schließen der Tore.',
    },
    {
      id: 'schluessel-zurueck',
      wer: 'schliesser',
      ort: 'moked',
      tut: 'hängt die Schlüssel zurück und legt die Platte wieder auf',
      he: 'גָּמַר מִלִּנְעוֹל, הֶחֱזִיר אֶת הַמַּפְתְּחוֹת לַשַּׁלְשֶׁלֶת, וְאֶת הַטַּבְלָא לִמְקוֹמָהּ',
      legt: 'schluessel',
      dauer: 8,
      quelle: 'Middot 1:9',
    },
    {
      id: 'auf-platte-schlafen',
      wer: 'schliesser',
      ort: 'moked',
      tut: 'breitet sein Gewand darüber und schläft darauf',
      he: 'נָתַן כְּסוּתוֹ עָלֶיהָ, יָשֵׁן לוֹ',
      quelle: 'Middot 1:9',
      meinungen: [
        {
          wer: 'Tosafot Jom Tow, ebenso Raawad bei Melechet Schlomo',
          sagt: 'Der Kohen, der geschlossen hat, legt sich auf die Platte.',
          quelle: 'Tosafot Jom Tow zu Middot 1:9; Melechet Schlomo zu Middot 1:9',
          gezeigt: true,
        },
        {
          wer: 'Rabbi Schemaja',
          sagt: 'Der Levi legt sein Gewand darauf und schläft dort.',
          quelle: 'Rabbi Schemaja zu Middot 1:9',
        },
      ],
    },
    {
      id: 'aelteste-schlafen',
      wer: 'aelteste',
      ort: 'moked',
      tut: 'schlafen auf den Steinstufen ringsum, die Schlüssel der Asara in ihrer Obhut',
      he: 'וְזִקְנֵי בֵּית אָב יְשֵׁנִים שָׁם, וּמַפְתְּחוֹת הָעֲזָרָה בְּיָדָם',
      quelle: 'Tamid 1:1; Middot 1:8; Tosafot Jom Tow zu Tamid 1:1; Mefaresch zu Tamid 25b',
      annahme: 'Dass sie im profanen Teil des Saals liegen, ist belegt; wer auf welcher Stufe liegt, ist angesetzt.',
    },
    {
      id: 'kleider-falten',
      wer: 'junge',
      ort: 'moked',
      tut: 'ziehen die Priesterkleider aus, falten sie, legen sie neben den Kopf und decken sich mit dem eigenen Gewand zu',
      he: 'לֹא הָיוּ יְשֵׁנִים בְּבִגְדֵי קֹדֶשׁ, אֶלָּא פּוֹשְׁטִין, וּמְקַפְּלִין, וּמַנִּיחִים אוֹתָן תַּחַת רָאשֵׁיהֶן, וּמִתְכַּסִּין בִּכְסוּת עַצְמָן',
      dauer: 40,
      quelle: 'Tamid 1:1; Tamid 27a; Rambam, Beit HaBechira 8:6',
      meinungen: [
        {
          wer: 'Talmud, ebenso Rambam und Bartenura',
          sagt: '»Unter ihren Kopf« heißt: neben den Kopf.',
          quelle: 'Tamid 27a; Rambam, Beit HaBechira 8:6; Bartenura zu Tamid 1:1',
          gezeigt: true,
        },
        {
          wer: 'Rav Aschi',
          sagt: 'Die Priesterkleider sind steif; deshalb steht das Verbot des Mischgewebes hier nicht im Weg.',
          quelle: 'Tamid 27b',
        },
      ],
    },
    {
      id: 'junge-schlafen',
      wer: 'junge',
      ort: 'moked',
      tut: 'schlafen auf dem Boden, jeder auf seinem Polster, wie die Wächter an Königshöfen',
      he: 'וּפִרְחֵי כְהֻנָּה, אִישׁ כִּסְתּוֹ בָּאָרֶץ',
      quelle: 'Tamid 1:1; Middot 1:8; Rambam, Beit HaBechira 8:6; Mefaresch zu Tamid 25b',
      annahme: 'Am Morgen weckt sie der Aufseher (Blatt »Terumat HaDeschen«).',
    },
  ],

  folgen: {
    eingeschlafen: {
      name: 'Auf der Wache eingeschlafen',
      he: 'נִכָּר שֶׁהוּא יָשֵׁן, חוֹבְטוֹ בְּמַקְלוֹ. וּרְשׁוּת הָיָה לוֹ לִשְׂרוֹף אֶת כְּסוּתוֹ',
      wann: 'Der Isch Har HaBajit steht vor ihm, und der Wächter steht nicht auf und grüßt nicht: Er schläft.',
      geschieht:
        'Ein Schlag mit dem Stab weckt ihn. Der Aufseher durfte auch sein Gewand verbrennen. Die anderen Wächter hören es und fragen, was geschehen ist.',
      sagt: [
        { wer: 'levi', ...rede(SAETZE.frage) },
        { wer: 'levi', ...rede(SAETZE.auskunft) },
      ],
      art: 'szene',
      danach: 'weiter',
      quelle: 'Middot 1:2; Tamid 28a; Rambam, Beit HaBechira 8:10; Rambam, Klei HaMikdasch 7:4',
      annahme:
        'Gezeigt ist ein einziger Schlag. Das Verbrennen war erlaubt, nicht geboten; es betrifft nach Jachin (1:19) nur das Obergewand. Gezeigt wird es abgelegt, nie am Leib.',
      meinungen: [
        {
          wer: 'Rabbenu Gerschom und Jachin',
          sagt: 'Es fragen und antworten die anderen Wächter, die den Ruf in der Nacht hören.',
          quelle: 'Rabbenu Gerschom zu Tamid 28a; Jachin zu Middot 1:20',
          gezeigt: true,
        },
        { wer: 'Rambam', sagt: 'So sagte man in Jerusalem.', quelle: 'Rambam, Beit HaBechira 8:10' },
        {
          wer: 'Rabbi Elieser ben Jaakow',
          sagt: '»Einmal fand man den Bruder meiner Mutter schlafend, und man verbrannte sein Gewand.« Nach Jachin widerspricht er damit: Es gab nur eine Strafe, nicht Schlag und Feuer zusammen.',
          quelle: 'Middot 1:2; Tamid 28a; Jachin zu Middot 1:22',
        },
      ],
    },
    'kohen-schlaeft': {
      name: 'Ein Kohen schläft auf der Wache',
      wann: 'Ein Kohen, der Wache hat, ist eingeschlafen.',
      geschieht: 'Ob ihn dasselbe trifft wie einen Levi, ist umstritten; deshalb wird es nur erklärt.',
      art: 'text',
      quelle: 'Middot 1:2; Schekalim 5:1',
      meinungen: [
        {
          wer: 'Jachin',
          sagt: 'Ihn traf eine andere Buße, nicht Schlag und Feuer, denn einen Kohen soll man ehren.',
          quelle: 'Jachin zu Middot 1:21; Wajikra 21:8',
          gezeigt: true,
        },
        {
          wer: 'Tosafot Jom Tow',
          sagt: 'Dass Kohanim geschlagen wurden, finden wir nicht.',
          quelle: 'Tosafot Jom Tow zu Middot 1:2',
        },
        {
          wer: 'Rambam im Mischnakommentar, Bartenura, Beer Schewa',
          sagt: 'Ihn trifft dasselbe wie einen Levi.',
          quelle: 'Mischnakommentar des Rambam zu Schekalim 5:1; Bartenura zu Schekalim 5:1; Beer Schewa zu Tamid 28a',
        },
      ],
    },
  },
};
