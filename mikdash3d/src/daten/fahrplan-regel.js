// Die Opfer der Pilger an den drei Wallfahrtsfesten: die Ola fürs Erscheinen (Re’ija), die Chagiga und die Schelamim der
// Freude (Simcha), dazu die Chagiga des 14. Nissan. Jedes ist ein eigener Fahrplan. Aufbau wie daten/fahrplan.js; { von, … }
// übernimmt einen Punkt von dort, so wie er für die Ola oder die Schelamim gilt. nurFuer = nur in diesen Listen;
// jeRegel = { Opfer: { … } } ersetzt einzelne Felder. Jede Stelle wurde im hebräischen Text nachgelesen.
// Am Altar ist der Dienst derselbe wie sonst; an welchen Tagen er möglich ist, sagt regeltage().
import { addDays, tagesplan } from '../simulation/kalender.js';

/** wie = welches der gewöhnlichen Opfer es am Altar ist */
export const REGELOPFER = [
  {
    id: 'reija',
    wie: 'ola',
    name: 'Olat Re’ija',
    he: 'עוֹלַת רְאִיָּה',
    deutsch: 'fürs Erscheinen',
    kurz: 'ganz für den Altar: Man kommt nicht mit leeren Händen',
    tiere: ['sheep', 'goat', 'cattle'],
    nurMann: 'nicht für Frauen (Rambam, Chagiga 1:1; 2:1)',
    tabelle: ['Pflicht', 'Männer', 'Ola', 'eine Maa Silber', 'aus eigenem Geld', 'alles', 'nichts', 'erster Tag, sonst nachholen', 'entfällt'], // prettier-ignore
    quelle: 'Chagiga 1:1–2; Devarim 16:16; Rambam, Chagiga 1:1',
  },
  {
    id: 'chagiga',
    wie: 'schelamim',
    name: 'Schalme Chagiga',
    he: 'שַׁלְמֵי חֲגִיגָה',
    deutsch: 'das Festopfer',
    kurz: '»Du sollst G-tt ein Fest feiern«: Altar, Kohanim und du haben teil',
    tiere: ['sheep', 'goat', 'cattle'],
    nurMann: 'nicht für Frauen (Rambam, Chagiga 1:1; 2:4)',
    tabelle: ['Pflicht', 'Männer', 'Schelamim', 'zwei Maa Silber', 'eigenes Geld, auch mit zweitem Zehnt', 'Emurim', 'das meiste Fleisch', 'erster Tag, sonst nachholen', 'zwei Tage und eine Nacht'], // prettier-ignore
    quelle: 'Chagiga 1:2–3; Devarim 16:15; Rambam, Chagiga 1:1; 2:8',
  },
  {
    id: 'simcha',
    wie: 'schelamim',
    name: 'Schalme Simcha',
    he: 'שַׁלְמֵי שִׂמְחָה',
    deutsch: 'das Freudenopfer',
    kurz: 'Fleisch zur Freude am Fest, auch für Frauen und mit Gästen',
    tiere: ['sheep', 'goat', 'cattle'],
    tabelle: ['Pflicht', 'Männer und Frauen', 'Schelamim', 'kein Maß', 'auch Gelübde und Zehnt vom Vieh', 'Emurim', 'das meiste Fleisch', 'an jedem Tag des Festes', 'zwei Tage und eine Nacht'], // prettier-ignore
    quelle: 'Devarim 16:14; Chagiga 1:4; Rambam, Chagiga 1:1; 2:10',
  },
  {
    id: 'chagiga14',
    wie: 'schelamim',
    name: 'Chagiga des 14. Nissan',
    he: 'חֲגִיגַת אַרְבָּעָה עָשָׂר',
    deutsch: 'zum Pessach dazu',
    kurz: 'freiwillig: damit man das Pessach satt isst',
    tiere: ['sheep', 'goat', 'cattle'],
    tabelle: ['freiwillig', 'wer zu einem Pessach zählt', 'Schelamim', 'kein Maß', 'auch mit zweitem Zehnt', 'Emurim', 'das meiste Fleisch', '14. Nissan, ein Werktag', 'zwei Tage und eine Nacht'], // prettier-ignore
    quelle: 'Pessachim 6:3–4; Rambam, Korban Pessach 10:12–13',
  },
];
export const REGEL = new Map(REGELOPFER.map((o) => [o.id, o]));
export const MERKMALE_REGEL = ['Gebot', 'Wer', 'Art', 'Mindestens', 'Bezahlt', 'Auf den Altar', 'Für den Eigentümer', 'Wann', 'Verzehr']; // prettier-ignore
/** Welches gewöhnliche Opfer es am Altar ist; alle anderen sind sie selbst */
export const dienstart = (opfer) => REGEL.get(opfer)?.wie ?? opfer;

// ---- Die Tage ----

const MONAT = { Nisan: ['pessach', 15, 21], Sivan: ['schawuot', 6, 12], Tishri: ['sukkot', 15, 22] },
  MONATSNAME = { Nisan: 'Nissan', Sivan: 'Siwan', Tishri: 'Tischri' };
export const REGALIM = [
  { id: 'pessach', name: 'Pessach' },
  { id: 'schawuot', name: 'Schawuot' },
  { id: 'sukkot', name: 'Sukkot' },
];
const fest = (iso) => tagesplan(iso).fest;
/** Schabbat, Jom Tow oder Jom Kippur: An so einem Tag kauft man nichts und macht sich nicht auf den Weg. */
export const ruht = (iso) => {
  const f = fest(iso);
  return f.shabbat || f.yomTov || f.code.includes('rh2');
};
/**
 * Alle Tage, an denen man die Opfer dieses Festes bringt: Pessach sieben, Schawuot sieben (der Tag und sechs zum Nachholen),
 * Sukkot acht mit Schemini Azeret (Chagiga 1:6; Rambam, Chagiga 1:7). Das Fest, in dem iso liegt, sonst das nächste.
 * Je Tag { iso, tag (1 = erster), datum, zu: Grund, warum es heute nicht geht, oder null }
 */
export function regeltage(iso, regel = null) {
  for (let i = 0; i < 400; i++) {
    const heute = addDays(iso, i),
      { month, day } = tagesplan(heute).heb,
      m = MONAT[month];
    if (!m || day < m[1] || day > m[2] || (regel && m[0] !== regel)) continue;
    const erster = addDays(heute, m[1] - day);
    return {
      regel: m[0],
      erster,
      tage: Array.from({ length: m[2] - m[1] + 1 }, (_, n) => {
        const t = addDays(erster, n);
        return {
          iso: t,
          tag: n + 1,
          datum: `${m[1] + n}. ${MONATSNAME[month]}`,
          zu: fest(t).shabbat ? 'Schabbat: Diese Opfer verdrängen ihn nicht (Rambam, Chagiga 1:8)' : null,
        };
      }),
    };
  }
  return null;
}
/** Der 14. Nissan, an dem es eine Chagiga gibt: Er ist kein Schabbat (Pessachim 6:3). Der nächste ab iso. */
export function tagChagiga14(iso) {
  for (let i = 0; i < 1200; i++) {
    const t = addDays(iso, i),
      f = fest(t);
    if (f.code.includes('erevpesach') && !f.shabbat) return t;
  }
  return iso;
}
/** Vorbereitet wird am letzten Werktag davor: Am Jom Tow kauft man nicht. Als Abstand in Tagen, höchstens −1 */
export function ruesttag(tag) {
  let n = -1;
  while (ruht(addDays(tag, n))) n--;
  return n;
}
/** Der erste Werktag, wenigstens so viele Tage danach: Übriges verbrennt man nicht am Jom Tow (Rambam, Pessulei HaMukdaschin 19:5) */
export function werktagDanach(tag, n) {
  while (ruht(addDays(tag, n))) n++;
  return n;
}

// ---- Die Punkte ----

const REISE = ['reija', 'chagiga', 'simcha'],
  MAHL = ['chagiga', 'simcha', 'chagiga14'];
const PUNKTE = [
  // ---------- I. Vorbereitung, am Tag davor ----------
  {
    id: 'anlass',
    phase: 'vorbereitung',
    titel: 'Drei Gebote des Festes',
    he: 'רְאִיָּה, חֲגִיגָה, שִׂמְחָה',
    ort: 'lehrer',
    jeRegel: {
      reija: {
        text: 'Dreimal im Jahr: erscheinen, feiern, sich freuen. Zum Erscheinen gehört eine Ola. »Man soll nicht mit leeren Händen vor Mir erscheinen.«',
        he2: 'וְלֹא יֵרָאוּ פָנַי רֵיקָם',
        quelle: 'Schemot 23:15; Devarim 16:16; Rambam, Chagiga 1:1',
      },
      chagiga: {
        text: 'Dreimal im Jahr: erscheinen, feiern, sich freuen. »Sieben Tage sollst du G-tt ein Fest feiern«: Dazu bringst du Schelamim dar.',
        he2: 'שִׁבְעַת יָמִים תָּחֹג לַה׳ אֱלֹקֶיךָ',
        quelle: 'Devarim 16:15; Rambam, Chagiga 1:1',
      },
      simcha: {
        text: 'Dreimal im Jahr: erscheinen, feiern, sich freuen. »Du sollst dich an deinem Fest freuen«: mit Schelamim, über die der Chagiga hinaus.',
        he2: 'וְשָׂמַחְתָּ בְּחַגֶּךָ',
        quelle: 'Devarim 16:14; 27:7; Rambam, Chagiga 1:1',
      },
      chagiga14: {
        titel: 'Eine Chagiga zum Pessach',
        he: 'חֲגִיגָה הַבָּאָה עִם הַפֶּסַח',
        text: 'Sind viele zu einem Lamm gezählt, bleibt für jeden wenig. Dann bringt man Schelamim dazu: Man isst sie zuerst und das Pessach zuletzt, wenn man satt ist.',
        quelle: 'Pessachim 6:3; 70a; Rambam, Korban Pessach 8:3; 10:12',
      },
    },
  },
  {
    id: 'r-wer',
    phase: 'vorbereitung',
    titel: 'Wer dazu verpflichtet ist',
    he: 'מִי חַיָּב',
    ort: 'lehrer',
    jeRegel: {
      reija: {
        text: 'Alle Männer. Frei sind unter anderen Kinder, Blinde, Gehörlose, Kranke, Alte und wer nicht selbst hinaufgehen kann. Frauen sind nicht verpflichtet.',
        quelle: 'Chagiga 1:1; Rambam, Chagiga 2:1',
      },
      chagiga: {
        text: 'Wer zum Erscheinen verpflichtet ist, der auch zur Chagiga; wer davon frei ist, ist auch hiervon frei.',
        quelle: 'Rambam, Chagiga 2:4',
      },
      simcha: {
        text: 'Zur Freude sind alle verpflichtet, Männer und Frauen, auch wer vom Erscheinen frei ist.',
        quelle: 'Chagiga 6b; Rambam, Chagiga 1:1; 2:4',
        annahme: 'Nach dem Raawad gilt die Pflicht der Frau der Freude selbst, nicht einem eigenen Opfer.',
      },
      chagiga14: {
        titel: 'Freiwillig',
        he: 'רְשׁוּת',
        text: 'Niemand muss sie bringen. Die Chagiga des ersten Festtags ersetzt sie nicht; zur Freude am Fest zählt sie.',
        quelle: 'Rambam, Korban Pessach 10:13; Rambam, Chagiga 2:10',
      },
    },
  },
  {
    id: 'r-mass',
    phase: 'vorbereitung',
    titel: 'Wie viel?',
    he: 'אִישׁ כְּמַתְּנַת יָדוֹ',
    ort: 'lehrer',
    jeRegel: {
      reija: {
        text: 'Die Tora nennt kein Maß. Die Weisen sagten: wenigstens eine Maa Silber. »Jeder nach der Gabe seiner Hand«: Wer mehr hat, gibt mehr.',
        quelle: 'Devarim 16:17; Chagiga 1:2; 1:5; Rambam, Chagiga 1:2',
      },
      chagiga: {
        text: 'Wenigstens zwei Maa Silber. Wer viele Esser und wenig Geld hat, bringt mehr Schelamim und weniger Olot; wer es umgekehrt hat, mehr Olot.',
        quelle: 'Chagiga 1:2; 1:5; Rambam, Chagiga 1:2; 1:11',
      },
      simcha: {
        text: 'Ein Maß haben die Weisen nicht genannt. Es soll reichen, damit alle fröhlich sind, die mit dir essen.',
        quelle: 'Rambam, Chagiga 1:3; 2:14',
      },
      chagiga14: {
        titel: 'Wann man sie bringt',
        he: 'בְּחֹל, בְּטָהֳרָה וּבְמוּעָט',
        text: 'Nur wenn der 14. Nissan ein Werktag ist, das Pessach in Reinheit kommt und auf jeden wenig davon fällt.',
        quelle: 'Pessachim 6:3; Rambam, Korban Pessach 10:12',
      },
    },
  },
  {
    id: 'r-frist',
    phase: 'vorbereitung',
    titel: 'Der erste Tag, und das Nachholen',
    he: 'תַּשְׁלוּמִין',
    ort: 'lehrer',
    nurFuer: REISE,
    text: 'Am besten gleich am ersten Tag. Versäumt? Dann an jedem Tag des Festes, an Sukkot bis zum achten, nach Schawuot noch sechs Tage. Danach nicht mehr.',
    he2: 'מְעֻוָּת לֹא יוּכַל לִתְקֹן',
    quelle: 'Chagiga 1:6; Kohelet 1:15; Rambam, Chagiga 1:4–7',
    jeRegel: {
      simcha: {
        text: 'An jedem Tag des Festes, an Sukkot acht Tage lang. Auch was du vorher geschlachtet hast, zählt, wenn du am Fest davon isst.',
        he2: undefined,
        quelle: 'Sukka 4:8; Rambam, Chagiga 2:12',
      },
    },
  },
  {
    von: 'tier',
    jeRegel: {
      reija: {
        annahme: 'Nach Rambam darf es auch ein Vogel sein; die Baraita in Chagiga 7a spricht von Schlachtopfern. Gezeigt sind Tiere.', // prettier-ignore
        quelle: 'Wajikra 1:2; 22:19; Rambam, Chagiga 1:1',
      },
      chagiga14: {
        text: 'Aus Rindern, Schafen oder Ziegen. Anders als das Pessach darf es groß sein und jedes Alter haben.',
        quelle: 'Pessachim 6:4; Rambam, Korban Pessach 10:12',
      },
    },
  },
  { von: 'alter' },
  { von: 'geschlecht' },
  { von: 'mumim' },
  {
    von: 'beschaffen',
    jeRegel: {
      reija: {
        text: 'Wer sein Tier nicht mitbringt, bringt Geld und kauft es hier, vor dem Fest. Waren nimmt man nicht mit: Vielleicht findet man keinen Käufer.',
        quelle: 'Chagiga 1:3; Rambam, Chagiga 1:3; 2:8',
      },
      chagiga: {
        text: 'Kaufe es vor dem Fest. Geld vom zweiten Zehnt darfst du dazulegen, wenn der erste Bissen aus eigenem Geld bezahlt ist.',
        quelle: 'Chagiga 1:3; Rambam, Chagiga 2:8',
      },
      simcha: {
        text: 'Dafür taugt auch ein gelobtes Opfer oder der Zehnt vom Vieh. Vögel und Mehlopfer nicht: Zur Freude gehört Fleisch.',
        quelle: 'Chagiga 1:4; Rambam, Chagiga 2:10',
      },
      chagiga14: {
        text: 'Kaufe es am Tag davor. Auch Geld vom zweiten Zehnt ist recht, denn sie ist freiwillig.',
        quelle: 'Menachot 7:6; Devarim 14:25–26; Rambam, Chagiga 2:8',
        annahme: 'Dass man sie schon am Tag davor kauft, ist Annahme.',
      },
    },
  },
  {
    von: 'begleitopfer',
    annahme: 'Bereitgelegt am Tag davor, weil man am Jom Tow nichts kauft; dieser Zeitpunkt ist Annahme.',
  },
  {
    von: 'tahara',
    titel: 'Sich für das Fest reinigen',
    he: 'חַיָּב אָדָם לְטַהֵר אֶת עַצְמוֹ בָּרֶגֶל',
    text: 'Zum Fest ist jeder verpflichtet, sich zu reinigen. Nach der Berührung eines Toten braucht es davor die Besprengung am dritten und siebten Tag.',
    quelle: 'Rosch HaSchana 16b; Bamidbar 19:19; Rambam, Tumat Ochlin 16:10',
    jeRegel: {
      chagiga14: {
        titel: 'Tahara herstellen',
        he: 'טָהֳרָה',
        text: 'Taucht unter, wer unrein ist: Chagiga und Pessach isst man in Reinheit.',
        quelle: 'Wajikra 7:20; Pessachim 6:3; Kelim 1:8',
      },
    },
  },
  { von: 'abschluss-tahara' },
  {
    von: 'aufstieg',
    zeit: 'r-aufstieg',
    jeRegel: {
      reija: {
        titel: 'Hinauf, das Kind an der Hand',
        he: 'לֶאֱחֹז בְּיָדוֹ שֶׁל אָבִיו',
        text: 'Kann ein Kind an der Hand des Vaters von Jerusalem auf den Tempelberg gehen, nimmt er es mit und zeigt sich mit ihm. So lernt es die Gebote.',
        he2: 'שָׁלֹשׁ רְגָלִים',
        quelle: 'Chagiga 1:1; Rambam, Chagiga 2:3',
      },
      chagiga14: {
        text: 'Am Vormittag des 14. Nissan nimmst du dein Tier am Strick und gehst hinauf. Das Pessach folgt erst am Nachmittag.',
        he2: 'וְזָבַחְתָּ פֶּסַח לַה׳ אֱלֹקֶיךָ צֹאן וּבָקָר',
        quelle: 'Devarim 16:2; Rambam, Korban Pessach 10:12; Rambam, Temidin 1:3',
      },
    },
  },
  // ---------- II. Ankunft ----------
  { von: 'berg' },
  {
    von: 'aussen',
    ort: 'r-rechts',
    text: 'Geh rechts herum, mit allen anderen. »Ein Lied der Aufstiege: Ich freute mich, als man mir sagte: Lasst uns zum Haus G-ttes gehen.«',
    he2: 'שָׂמַחְתִּי בְּאֹמְרִים לִי בֵּית ה׳ נֵלֵךְ',
    quelle: 'Middot 2:2; Tehillim 122:1; Bikkurim 3:2',
    annahme: undefined,
  },
  { von: 'soreg' },
  {
    id: 'r-chawerim',
    phase: 'ankunft',
    titel: 'Am Fest sind alle Chawerim',
    he: 'כְּאִישׁ אֶחָד חֲבֵרִים',
    ort: 'chel',
    nurFuer: REISE,
    text: 'Sonst fragt man bei Reinheit, ob einer genau darin ist. Am Fest gilt ganz Jisrael als zuverlässig: »wie ein Mann, Gefährten«.',
    quelle: 'Chagiga 26a; Schoftim 20:11; Rambam, Metamei Mischkaw 11:9',
  },
  { von: 'chel' },
  { von: 'nashim' },
  { von: 'tevila' },
  { von: 'stufen' },
  { von: 'nikanor' },
  { von: 'jisrael' },
  {
    id: 'r-panim',
    phase: 'ankunft',
    titel: 'Re’ijat Panim: vor Ihm erscheinen',
    he: 'רְאִיַּת פָּנִים בָּעֲזָרָה',
    ort: 'jisrael',
    nurFuer: ['reija'],
    text: 'Dazu bist du gekommen: Du stehst in der Asara vor G-tt. »Wie man kommt, um zu sehen, so kommt man, um gesehen zu werden.«',
    he2: 'כְּדֶרֶךְ שֶׁבָּא לִרְאוֹת כָּךְ בָּא לֵירָאוֹת',
    quelle: 'Chagiga 2a; 7a; Rambam, Chagiga 1:1; 2:1',
  },
  { von: 'pruefung' },
  {
    von: 'hekdesch',
    jeRegel: {
      ...Object.fromEntries(
        REISE.map((o) => [
          o,
          {
            text: 'Ist es noch nicht geweiht, sagst du jetzt, wofür es ist. Sonst weiht man am Jom Tow nichts; ein Opfer, das seine feste Zeit hat, schon.',
            he2: 'מַקְדִּישׁ אָדָם … חֲגִיגָתוֹ בְּיוֹם טוֹב',
            quelle: 'Pessachim 66b; Beiza 5:2; Nedarim 9b',
          },
        ]),
      ),
    },
  },
  { von: 'schlachtort' },
  { von: 'kohanim' },
  // ---------- III. Vor der Schechita ----------
  { von: 'positionieren' },
  { von: 'kawana' },
  { von: 'beracha' },
  {
    von: 'aufstuetzen',
    jeRegel: Object.fromEntries(
      REISE.map((o) => [
        o,
        {
          text: 'Beide Hände auf den Kopf, mit ganzer Kraft, auch am Jom Tow. Darüber stritten Schammai und Hillel; so wie Hillel hielt man es.',
          quelle: 'Chagiga 2:3; Beiza 20a–b; Rambam, Chagiga 1:9; Rambam, Maasse HaKorbanot 3:13',
        },
      ]),
    ),
  },
  { von: 'widui' },
  { von: 'schewach' },
  { von: 'techef' },
  // ---------- IV.–VI. Der Dienst ist der einer Ola oder von Schelamim ----------
  ...['schechita', 'kabala', 'holacha', 'zerika', 'hafschat', 'nituach', 'oeffnen', 'emurim', 'rechiza', 'anteile', 'tenufa', 'melicha', 'holaa', 'haktara', 'mincha', 'solet', 'schemen', 'mincha-salz', 'mincha-haktara', 'nisuch', 'priester', 'eigentuemer'].map((von) => ({ von })), // prettier-ignore
  // ---------- VII. Abschluss ----------
  {
    id: 'r-tisch',
    phase: 'abschluss',
    titel: 'Man zeigt euch die Brote',
    he: 'רְאוּ חִבַּתְכֶם לִפְנֵי הַמָּקוֹם',
    ort: 'r-tisch',
    nurFuer: REISE,
    text: 'Kohanim heben den goldenen Tisch heraus: »Seht, wie lieb ihr G-tt seid!« Das Brot ist noch so warm wie am Tag, als man es hinlegte. Anrühren soll ihn keiner.',
    he2: 'סִלּוּקוֹ כְּסִדּוּרוֹ',
    quelle: 'Chagiga 26b; Joma 21a–b; Chagiga 3:8; Rambam, Metamei Mischkaw 11:11',
    annahme: 'Wie weit man ihn heraustrug und von wo aus das Volk zusah, sagt die Gemara nicht.',
  },
  {
    von: 'hischtachawaja',
    jeRegel: Object.fromEntries(
      REISE.map((o) => [
        o,
        {
          text: 'Du wirfst dich nieder, das Gesicht zum Haus. Eines der zehn Wunder: Man stand gedrängt, und beim Niederwerfen hatte jeder Platz.',
          he2: 'עוֹמְדִים צְפוּפִים וּמִשְׁתַּחֲוִים רְוָחִים',
          quelle: 'Awot 5:5; Joma 21a; Rambam, Beit HaBechira 7:4',
        },
      ]),
    ),
  },
  { von: 'asara-verlassen' },
  { von: 'berg-verlassen' },
  { von: 'zubereiten' },
  {
    id: 'r-gaeste',
    phase: 'abschluss',
    titel: 'Gäste einladen',
    he: 'הַלֵּוִי וְהַגֵּר וְהַיָּתוֹם וְהָאַלְמָנָה',
    ort: 'hoftor',
    zeit: 'nachmittag',
    nurFuer: MAHL,
    text: 'Den Leviten, den Fremden, die Waise und die Witwe lädst du ein. Wer nur mit den Seinen isst und an sie nicht denkt, hat »Freude des Bauches«, nicht die des Gebots.',
    quelle: 'Devarim 16:14; 12:19; Rambam, Chagiga 2:14; Rambam, Jom Tow 6:18',
    jeRegel: {
      chagiga14: {
        titel: 'Wer mitisst',
        he: 'בְּנֵי חֲבוּרָה',
        text: 'Mit dir isst, wer zu deinem Pessach gezählt ist. Für die Chagiga braucht es das Zählen nicht; ihr Fleisch steht aber auf demselben Tisch.',
        quelle: 'Sewachim 5:7–8; Rambam, Korban Pessach 10:14',
      },
    },
  },
  {
    von: 'achila',
    jeRegel: {
      ...Object.fromEntries(
        ['chagiga', 'simcha'].map((o) => [
          o,
          {
            text: 'Du isst in Reinheit, mit Familie und Gästen, und sprichst zuvor den Segen. Solange das Haus stand, war Freude nur mit Fleisch.',
            quelle: 'Tosefta Berachot 5:23; Pessachim 109a; Rambam, Chagiga 2:10',
          },
        ]),
      ),
      chagiga14: {
        titel: 'Zuerst die Chagiga',
        he: 'חֲגִיגָה נֶאֱכֶלֶת תְּחִלָּה',
        text: 'Am Sederabend isst man zuerst von ihr und dann das Pessach, damit man es satt isst. Zuvor sprichst du den Segen.',
        he2: 'אֵין הַפֶּסַח נֶאֱכָל אֶלָּא עַל הַשֹּׂבַע',
        quelle: 'Pessachim 70a; Rambam, Korban Pessach 8:3; Tosefta Berachot 5:23',
      },
    },
  },
  {
    von: 'frist',
    jeRegel: {
      chagiga14: {
        text: 'Zwei Tage und die Nacht dazwischen: bis zum Ende des 15. Nissan. Was mit dem Pessach auf dem Tisch stand, nur bis Mitternacht.',
        quelle: 'Pessachim 6:4; Rambam, Korban Pessach 10:13–14',
      },
    },
  },
  {
    von: 'lina',
    jeRegel: Object.fromEntries(
      REISE.map((o) => [
        o,
        {
          text: 'Du bleibst in Jerusalem. So voll die Stadt am Fest ist: Keiner sagte je zu einem anderen, der Platz sei ihm zu eng.',
          he2: 'וְלֹא אָמַר אָדָם לַחֲבֵרוֹ: צַר לִי הַמָּקוֹם שֶׁאָלִין בִּירוּשָׁלַיִם',
          quelle: 'Awot 5:5; Devarim 16:7; Chagiga 17a',
        },
      ]),
    ),
  },
  {
    von: 'notar',
    text: 'Was am dritten Tag noch übrig ist, wird verbrannt, bei Tag, nicht in der Nacht. Am Schabbat und Jom Tow nicht, dann am Tag danach.',
    quelle: 'Wajikra 7:17; Rambam, Pessulei HaMukdaschin 19:4–5',
    jeRegel: {
      chagiga14: {
        text: 'Bis zum Morgen des 16. Nissan darf nichts bleiben. Was übrig ist, verbrennt man dann, bei Tag; am Schabbat nicht.',
        he2: 'וְלֹא יָלִין מִן הַבָּשָׂר',
        quelle: 'Devarim 16:4; Rambam, Korban Pessach 10:13; Rambam, Pessulei HaMukdaschin 19:5',
      },
    },
  },
  {
    von: 'heimkehr',
    jeRegel: {
      reija: {
        text: 'Du gehst heim, fröhlich und guten Herzens. Kommst du am selben Fest noch einmal, brauchst du keine neue Ola; bringst du eine, nimmt man sie an.',
        quelle: 'I Melachim 8:66; Rambam, Chagiga 2:6',
      },
    },
  },
];

const mische = (p, eigen) => ({ ...p, ...eigen });
/**
 * Die Liste eines Opfers. gemeinsam = Punkte aus daten/fahrplan.js; übernommen wird, was dort für Ola oder Schelamim gilt.
 */
export function punkteRegel(opfer, gemeinsam) {
  const wie = dienstart(opfer);
  return PUNKTE.filter((p) => !p.nurFuer || p.nurFuer.includes(opfer)).flatMap(
    ({ von, jeRegel, nurFuer, ...eigen }) => {
      if (!von) return [mische(eigen, jeRegel?.[opfer])];
      const { je, fuer, sonst, ...p } = gemeinsam.find((q) => q.id === von);
      if (fuer && !fuer.includes(wie)) return []; // entfällt bei dieser Art ganz
      const neu = mische(mische(mische(p, je?.[wie]), eigen), jeRegel?.[opfer]);
      // Ein eigener Text gilt für jedes Tier; sonst bleibt der für Rind oder Schaf.
      if (eigen.text || jeRegel?.[opfer]?.text) (delete neu.rind, delete neu.schaf);
      return [neu];
    },
  );
}
