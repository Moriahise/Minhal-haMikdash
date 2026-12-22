// Halachische Stammdaten mit Mekor (identisch mit app/data.js und app/data2.js)

/* =====================================================================
   בית המקדש השלישי – Betriebswirtschaftsprogramm
   DATENBASIS (halachische Stammdaten) – jede Angabe mit מקור
   Grundsatz: strikte Trennung בזמן הזה (Hachana / Simulation)
              ↔ לעתיד לבוא (Betrieb nach Psak des Beit Din HaGadol)
   Alle Zahlen sind Stammdaten nach Mischna/Gemara/Rambam; wo Shitot
   auseinandergehen, ist das vermerkt und in den Einstellungen wählbar.
   ===================================================================== */

const DATA = {};

/* ---------- Maßeinheiten ---------- */
DATA.units = {
  // Grundverhältnisse (unstrittig)
  log_per_hin: 12, // Menachot 89a; Rambam Ma'ase HaKorbanot 2:5
  isaron_per_ephah: 10, // Bamidbar 28:5
  beitza_per_log: 6, // Eruvin 83a
  beitza_per_isaron: 43.2, // Eruvin 83b (43 1/5 Betzim)
  // Umrechnung je Shita (ml pro Beitza)
  shitot: {
    naeh: {
      name: "R. Chaim Na'eh (Shiurei Torah)",
      ml_beitza: 57.6,
      g_kesef_machatzit: 9.6,
    },
    chazon: { name: 'Chazon Ish', ml_beitza: 99.5, g_kesef_machatzit: 9.6 },
    rambam: {
      name: 'Rambam-Rechnung (Dirham-basiert, Näherung)',
      ml_beitza: 55.0,
      g_kesef_machatzit: 9.6,
    },
  },
  mekor: "Eruvin 83a–b; Menachot 89a; Shiurim: R. Ch. Na'eh / Chazon Ish – Umrechnung ist Richtwert, kein Psak",
};

/* ---------- Nesachim pro Tier (Bamidbar 15:1–16; Menachot 9:3; Rambam Ma'ase HaKorbanot 2:5) ---------- */
DATA.nesachim = {
  keves: {
    solet_isaron: 1,
    shemen_log: 3,
    yayin_log: 3,
    label: 'Keves / Kid (כבש / גדי)',
  },
  ayil: { solet_isaron: 2, shemen_log: 4, yayin_log: 4, label: 'Ayil (איל)' },
  par: { solet_isaron: 3, shemen_log: 6, yayin_log: 6, label: 'Par (פר)' },
  mekor:
    "Bamidbar 15:4–10; Menachot 9:3; Rambam Ma'ase HaKorbanot 2:5–6. Chatat und Asham ohne Nesachim (außer Metzora) – Menachot 9:6",
};

/* ---------- Tiere & Korban-Arten ---------- */
DATA.korbanTypes = [
  {
    id: 'olah',
    he: 'עולה',
    de: 'Ganzopfer',
    kodshei: 'Kodshei Kodashim',
    nesachim: true,
    mekor: 'Vayikra 1; Zevachim 5:4',
  },
  {
    id: 'chatat',
    he: 'חטאת',
    de: 'Sündopfer',
    kodshei: 'Kodshei Kodashim',
    nesachim: false,
    mekor: 'Vayikra 4; Zevachim 5:3',
  },
  {
    id: 'asham',
    he: 'אשם',
    de: 'Schuldopfer',
    kodshei: 'Kodshei Kodashim',
    nesachim: false,
    mekor: 'Vayikra 5; Zevachim 5:5',
  },
  {
    id: 'shelamim',
    he: 'שלמים',
    de: 'Friedensopfer',
    kodshei: 'Kodashim Kalim',
    nesachim: true,
    mekor: 'Vayikra 3; Zevachim 5:7',
  },
  {
    id: 'todah',
    he: 'תודה',
    de: 'Dankopfer (mit 40 Broten)',
    kodshei: 'Kodashim Kalim',
    nesachim: true,
    mekor: 'Vayikra 7:12; Menachot 7:1',
  },
  {
    id: 'bechor',
    he: 'בכור',
    de: 'Erstgeborenes',
    kodshei: 'Kodashim Kalim',
    nesachim: false,
    mekor: 'Zevachim 5:8',
  },
  {
    id: 'maaser',
    he: 'מעשר בהמה',
    de: 'Viehzehnt',
    kodshei: 'Kodashim Kalim',
    nesachim: false,
    mekor: 'Zevachim 5:8; Bechorot 9',
  },
  {
    id: 'pesach',
    he: 'פסח',
    de: 'Pessachopfer',
    kodshei: 'Kodashim Kalim',
    nesachim: false,
    mekor: 'Zevachim 5:8; Pesachim 5',
  },
  {
    id: 'mincha',
    he: 'מנחה',
    de: 'Speiseopfer (Nedava/Neder)',
    kodshei: 'Kodshei Kodashim',
    nesachim: false,
    mekor: 'Vayikra 2; Menachot 5',
  },
  {
    id: 'kinim',
    he: 'קינים',
    de: 'Vogelpaar (Tor/Bnei Yona)',
    kodshei: '—',
    nesachim: false,
    mekor: 'Vayikra 12:8; Massechet Kinim',
  },
  {
    id: 'olat_reiya',
    he: 'עולת ראייה',
    de: 'Erscheinungsopfer (Regel)',
    kodshei: 'Kodshei Kodashim',
    nesachim: true,
    mekor: 'Chagiga 1:2',
  },
  {
    id: 'chagiga',
    he: 'שלמי חגיגה',
    de: 'Festopfer (Regel)',
    kodshei: 'Kodashim Kalim',
    nesachim: true,
    mekor: 'Chagiga 1:2',
  },
  {
    id: 'simcha',
    he: 'שלמי שמחה',
    de: 'Freudenopfer (Regel)',
    kodshei: 'Kodashim Kalim',
    nesachim: true,
    mekor: 'Pesachim 109a; Rambam Chagiga 1:1',
  },
];

/* ---------- Tägliche Korbanot (Tamid usw.) ---------- */
DATA.daily = {
  tamid: {
    keves: 2,
    olah: true,
    note: 'Tamid shel Shachar + Tamid shel Bein HaArbayim',
    mekor: 'Bamidbar 28:3–8; Tamid',
  },
  chavitin: {
    solet_isaron: 1,
    shemen_log: 3,
    note: 'Minchat Chavitin des Kohen Gadol – ½ morgens, ½ abends',
    mekor: "Vayikra 6:13; Menachot 4:5; Rambam Ma'ase HaKorbanot 13:2–4",
  },
  ketoret: {
    maneh: 1,
    note: '½ Maneh morgens, ½ Maneh abends',
    mekor: 'Keritot 6a; Rambam Klei HaMikdash 2:4',
  },
  menorah: {
    shemen_log: 3.5,
    note: '½ Log pro Ner × 7 (Shemen Zayit Zach Katit)',
    mekor: 'Menachot 89a; Menachot 8:4–5',
  },
};

/* ---------- Musafim (Bamidbar 28–29) ---------- */
// par, ayil, keves = Olot; seir = Chatat
DATA.musaf = {
  shabbat: {
    par: 0,
    ayil: 0,
    keves: 2,
    seir: 0,
    he: 'מוסף שבת',
    mekor: 'Bamidbar 28:9–10',
  },
  roshChodesh: {
    par: 2,
    ayil: 1,
    keves: 7,
    seir: 1,
    he: 'מוסף ראש חודש',
    mekor: 'Bamidbar 28:11–15',
  },
  pesach: {
    par: 2,
    ayil: 1,
    keves: 7,
    seir: 1,
    he: 'מוסף פסח (ט״ו–כ״א ניסן)',
    mekor: 'Bamidbar 28:19–24',
  },
  shavuot: {
    par: 2,
    ayil: 1,
    keves: 7,
    seir: 1,
    he: 'מוסף שבועות',
    mekor: 'Bamidbar 28:26–31',
  },
  shteiHalechem: {
    par: 1,
    ayil: 2,
    keves: 7,
    seir: 1,
    shelamimKeves: 2,
    he: 'קרבנות שתי הלחם',
    mekor: 'Vayikra 23:18–19; Menachot 45b (getrennt vom Musaf)',
  },
  roshHashana: {
    par: 1,
    ayil: 1,
    keves: 7,
    seir: 1,
    he: 'מוסף ראש השנה',
    mekor: 'Bamidbar 29:1–6 (dazu Musaf Rosh Chodesh)',
  },
  yomKippur: {
    par: 1,
    ayil: 1,
    keves: 7,
    seir: 1,
    he: 'מוסף יום הכיפורים',
    mekor: 'Bamidbar 29:7–11',
  },
  sukkot: {
    par: [13, 12, 11, 10, 9, 8, 7],
    ayil: 2,
    keves: 14,
    seir: 1,
    he: 'מוסף סוכות',
    mekor: 'Bamidbar 29:12–34',
  },
  sheminiAtzeret: {
    par: 1,
    ayil: 1,
    keves: 7,
    seir: 1,
    he: 'מוסף שמיני עצרת',
    mekor: 'Bamidbar 29:35–38',
  },
};

DATA.yomKippurAvoda = {
  items: [
    {
      tier: 'par',
      typ: 'chatat',
      n: 1,
      who: 'Kohen Gadol (eigenes Vermögen)',
      he: 'פר כהן גדול',
    },
    { tier: 'ayil', typ: 'olah', n: 1, who: 'Kohen Gadol', he: 'איל כהן גדול' },
    { tier: 'seir', typ: 'chatat', n: 1, who: 'Tzibur – לה׳', he: 'שעיר לה׳' },
    {
      tier: 'seir',
      typ: '—',
      n: 1,
      who: 'Tzibur – לעזאזל (nicht auf dem Altar)',
      he: 'שעיר המשתלח',
    },
    { tier: 'ayil', typ: 'olah', n: 1, who: 'Tzibur', he: 'איל העם' },
  ],
  ketoret: 'Melo Chofnav – aus den 3 Zusatz-Maneh (Keritot 6a)',
  tevilot: 5,
  kiddushin: 10,
  mekor: 'Vayikra 16; Yoma 3:3–7:4; Rambam Avodat Yom HaKippurim',
};

/* ---------- Ketoret (Keritot 6a – Pitum HaKetoret) ---------- */
DATA.ketoret = {
  jahresmenge_maneh: 368,
  aufteilung: '365 Maneh (1 je Tag) + 3 Maneh für Melo Chofnav am Yom Kippur',
  samanim: [
    { he: 'הַצֳּרִי', de: 'Tzori (Balsam)', maneh: 70 },
    { he: 'הַצִּפֹּרֶן', de: 'Tziporen (Onycha)', maneh: 70 },
    { he: 'הַחֶלְבְּנָה', de: 'Chelbena (Galbanum)', maneh: 70 },
    { he: 'הַלְּבוֹנָה', de: 'Levona (Weihrauch)', maneh: 70 },
    { he: 'מוֹר', de: 'Mor (Myrrhe)', maneh: 16 },
    { he: 'קְצִיעָה', de: "Ketzi'a (Kassie)", maneh: 16 },
    { he: 'שִׁבֹּלֶת נֵרְדְּ', de: 'Shibolet Nerd (Narde)', maneh: 16 },
    { he: 'כַּרְכֹּם', de: 'Karkom (Safran)', maneh: 16 },
    { he: 'קֹשְׁטְ', de: 'Kosht (Costus)', maneh: 12 },
    { he: 'קִלּוּפָה', de: 'Kilufa (Rinde)', maneh: 3 },
    { he: 'קִנָּמוֹן', de: 'Kinamon (Zimt)', maneh: 9 },
  ],
  zusaetze: [
    { he: 'בֹּרִית כַּרְשִׁינָה', de: 'Borit Karshina', menge: '9 Kav' },
    {
      he: 'יֵין קַפְרִיסִין',
      de: 'Yein Kafrisin (alt. Chamar Chivaryan atik)',
      menge: "3 Se'a + 3 Kav",
    },
    { he: 'מֶלַח סְדוֹמִית', de: 'Melach Sedomit', menge: '¼ Kav' },
    {
      he: 'מַעֲלֶה עָשָׁן',
      de: "Ma'ale Ashan",
      menge: 'כָּל שֶׁהוּא (minimale Menge – Rezeptur geheim, Beit Avtinas)',
    },
  ],
  hinweise: [
    'Fehlt eines der Samanim → Chiyuv Mita (Keritot 6b).',
    'Herstellung nur zum Gebrauch im Mikdash; Nachbildung zum Riechen verboten (Shemot 30:37–38; Rambam Klei HaMikdash 2:9).',
    "Zerstoßen: 'הָדֵק הֵיטֵב' – Stimme fördert die Besamim (Keritot 6b).",
    'Halbe/Drittel-Mengen: Machloket (Keritot 6b) – Programm rechnet proportional, Psak einholen.',
  ],
  mekor: 'Keritot 6a–b; Yerushalmi Yoma 4:5; Rambam Klei HaMikdash 2',
};

/* ---------- 24 Mishmerot Kehuna (Divrei HaYamim I 24:7–18) ---------- */
DATA.mishmarot = [
  'יְהוֹיָרִיב',
  'יְדַעְיָה',
  'חָרִם',
  'שְׂעֹרִים',
  'מַלְכִּיָּה',
  'מִיָּמִן',
  'הַקּוֹץ',
  'אֲבִיָּה',
  'יֵשׁוּעַ',
  'שְׁכַנְיָהוּ',
  'אֶלְיָשִׁיב',
  'יָקִים',
  'חֻפָּה',
  'יֶשֶׁבְאָב',
  'בִּלְגָּה',
  'אִמֵּר',
  'חֵזִיר',
  'הַפִּצֵּץ',
  'פְּתַחְיָה',
  'יְחֶזְקֵאל',
  'יָכִין',
  'גָּמוּל',
  'דְּלָיָהוּ',
  'מַעַזְיָהוּ',
];
DATA.mishmarotTranslit = [
  'Yehoyariv',
  'Yedaya',
  'Charim',
  "Se'orim",
  'Malkiya',
  'Miyamin',
  'HaKotz',
  'Aviya',
  'Yeshua',
  'Shechanyahu',
  'Elyashiv',
  'Yakim',
  'Chupa',
  'Yeshevav',
  'Bilga',
  'Imer',
  'Chezir',
  'HaPitzetz',
  'Petachya',
  'Yechezkel',
  'Yachin',
  'Gamul',
  'Delayahu',
  "Ma'azyahu",
];
DATA.mishmarRegeln = [
  'Wechsel am Schabbat: die abgehende Mishmar bringt Tamid shel Shachar und Musafim, die ankommende Tamid shel Bein HaArbayim und die Bezichin (Sukka 56b; Tosefta Sukka 4:24–25).',
  "Jede Mishmar ist in Batei Av geteilt – ein Beit Av je Wochentag (Ta'anit 27a; Tosefta Ta'anit 2:2).",
  'An den Regalim dienen alle 24 Mishmerot gleichberechtigt; Korbanot des Regel werden unter allen verteilt (Sukka 5:7; Sukka 55b).',
  'Lechem HaPanim am Schabbat: Teilung zwischen abgehender und ankommender Mishmar (Sukka 5:8).',
  "Ma'amadot: 24 Gruppen Yisraelim stehen bei den Korbanot ihrer Mishmar (Ta'anit 4:2).",
];

/* ---------- Shir shel Yom (Tamid 7:4) ---------- */
DATA.shirShelYom = [
  { tag: 'Yom Rishon', psalm: 24, he: 'לַה׳ הָאָרֶץ וּמְלוֹאָהּ' },
  { tag: 'Yom Sheni', psalm: 48, he: 'גָּדוֹל ה׳ וּמְהֻלָּל מְאֹד' },
  { tag: 'Yom Shlishi', psalm: 82, he: 'אֱלֹקִים נִצָּב בַּעֲדַת אֵל' },
  { tag: "Yom Revi'i", psalm: 94, he: 'אֵל נְקָמוֹת ה׳' },
  { tag: 'Yom Chamishi', psalm: 81, he: 'הַרְנִינוּ לֵאלֹקִים עוּזֵּנוּ' },
  { tag: 'Yom Shishi', psalm: 93, he: 'ה׳ מָלָךְ גֵּאוּת לָבֵשׁ' },
  { tag: 'Shabbat', psalm: 92, he: 'מִזְמוֹר שִׁיר לְיוֹם הַשַּׁבָּת' },
];
DATA.shirMusafShabbat = {
  text: "Shirat Ha'azinu in 6 Abschnitten (הזי״ו ל״ך) – je Schabbat ein Abschnitt, rotierend",
  teile: [
    'הַ – הַאֲזִינוּ (32:1–6)',
    'זְ – זְכֹר (32:7–12)',
    'יַ – יַרְכִּבֵהוּ (32:13–18)',
    'וַ – וַיַּרְא (32:19–28)',
    'לוּ – לוּ חָכְמוּ (32:29–39)',
    'כִּי – כִּי אֶשָּׂא (32:40–43)',
  ],
  mincha: "Bein HaArbayim am Schabbat: Az Yashir / Mi Chamocha / Az Yashir (Be'er)",
  mekor: 'Rosh HaShana 31a',
};
DATA.chalilTage = {
  text: '12 Tage spielt der Chalil vor dem Altar: Shechitat Pesach Rishon, Shechitat Pesach Sheni, 1. Tag Pesach, Atzeret (Shavuot), 8 Tage Sukkot',
  mekor: 'Arachin 2:3; Arachin 10a',
};

/* ---------- 15 Memunim (Shekalim 5:1) ---------- */
DATA.memunim = [
  {
    name: 'יוֹחָנָן בֶּן פִּנְחָס',
    amt: 'עַל הַחוֹתָמוֹת',
    de: 'Ausgabe der Chotamot (Nesachim-Marken)',
    modul: 'chotamot',
  },
  {
    name: 'אֲחִיָּה',
    amt: 'עַל הַנְּסָכִים',
    de: 'Ausgabe der Nesachim gegen Chotam',
    modul: 'chotamot',
  },
  {
    name: 'מַתִּתְיָה בֶּן שְׁמוּאֵל',
    amt: 'עַל הַפְּיָסוֹת',
    de: 'Leitung der Payisot',
    modul: 'payis',
  },
  { name: 'פְּתַחְיָה', amt: 'עַל הַקִּנִּין', de: 'Kinim (Vogelopfer)', modul: 'privat' },
  {
    name: 'בֶּן אֲחִיָּה',
    amt: 'עַל חוֹלֵי מֵעַיִם',
    de: 'Gesundheit der Kohanim (Darmleiden)',
    modul: 'personal',
  },
  {
    name: 'נְחוּנְיָא',
    amt: 'חוֹפֵר שִׁיחִין',
    de: 'Wasserversorgung, Zisternen',
    modul: 'lager',
  },
  { name: 'גְּבִינִי', amt: 'כָּרוֹז', de: 'Ausrufer (Weckruf)', modul: 'dashboard' },
  {
    name: 'בֶּן גֶּבֶר',
    amt: 'עַל נְעִילַת שְׁעָרִים',
    de: 'Öffnen/Schließen der Tore',
    modul: 'dashboard',
  },
  { name: 'בֶּן בֵּבַי', amt: 'עַל הַפְּקִיעַ', de: 'Dochte (Pekia)', modul: 'lager' },
  {
    name: 'בֶּן אַרְזָה',
    amt: 'עַל הַצִּלְצָל',
    de: "Zimbel – Signal für Levi'im",
    modul: 'personal',
  },
  {
    name: 'הֻגְרַס בֶּן לֵוִי',
    amt: 'עַל הַשִּׁיר',
    de: 'Leitung des Gesangs',
    modul: 'personal',
  },
  {
    name: 'בֵּית גַּרְמוּ',
    amt: 'עַל מַעֲשֵׂה לֶחֶם הַפָּנִים',
    de: 'Lechem HaPanim-Bäckerei',
    modul: 'lager',
  },
  {
    name: 'בֵּית אַבְטִינָס',
    amt: 'עַל מַעֲשֵׂה הַקְּטֹרֶת',
    de: 'Ketoret-Herstellung',
    modul: 'ketoret',
  },
  { name: 'אֶלְעָזָר', amt: 'עַל הַפָּרֹכֶת', de: 'Parochot (Vorhänge)', modul: 'lager' },
  {
    name: 'פִּנְחָס',
    amt: 'עַל הַמַּלְבּוּשׁ',
    de: 'Bigdei Kehuna – Ausgabe/Pflege',
    modul: 'lager',
  },
];
DATA.memunimMekor =
  'Shekalim 5:1–2 (Namen stehen für das Amt, nicht für Personen – Yerushalmi Shekalim 5:1); mind. 7 Amarkalim, 3 Gizbarim';

/* ---------- 13 Shofarot & Fonds (Shekalim 6:5; Rambam Shekalim 2) ---------- */
DATA.fonds = [
  {
    id: 'terumat_halishka',
    he: 'תְּרוּמַת הַלִּשְׁכָּה',
    de: 'Terumat HaLishka (Machatzit HaShekel)',
    zweck:
      'Korbanot Tzibur, Ketoret, Lechem HaPanim, Omer, Shtei HaLechem, Para Aduma, Sechar der Bediensteten (Ketubot 106a)',
    mekor: 'Shekalim 4:1; Ketubot 106a',
  },
  {
    id: 'shiyarei',
    he: 'שְׁיָרֵי הַלִּשְׁכָּה',
    de: 'Shiyarei HaLishka (Rest)',
    zweck: 'Kevesh, Mauern, Türme, Bedürfnisse der Stadt',
    mekor: 'Shekalim 4:2',
  },
  {
    id: 'bedek',
    he: 'בֶּדֶק הַבַּיִת',
    de: 'Bedek HaBayit',
    zweck: 'Instandhaltung des Mikdash',
    mekor: 'Shekalim 4:6; Rambam Arachin 5',
  },
  {
    id: 'kelim',
    he: 'לִשְׁכַּת הַכֵּלִים',
    de: 'Lishkat HaKelim',
    zweck: 'Gespendete Gefäße',
    mekor: 'Shekalim 5:6',
  },
  {
    id: 'chashaim',
    he: 'לִשְׁכַּת חֲשָׁאִים',
    de: "Lishkat Chasha'im",
    zweck: 'Verdeckte Tzedaka für verarmte Vornehme',
    mekor: 'Shekalim 5:6',
  },
  {
    id: 'sh1',
    he: 'תִּקְלִין חַדְתִּין',
    de: 'Shofar 1 – Shekalim neues Jahr',
    zweck: 'Shekalim des laufenden Jahres',
    mekor: 'Shekalim 6:5',
  },
  {
    id: 'sh2',
    he: 'תִּקְלִין עַתִּיקִין',
    de: 'Shofar 2 – Shekalim Vorjahr',
    zweck: 'Verspätete Shekalim',
    mekor: 'Shekalim 6:5',
  },
  {
    id: 'sh3',
    he: 'קִנִּין',
    de: 'Shofar 3 – Kinin',
    zweck: 'Turteltauben (Olot)',
    mekor: 'Shekalim 6:5',
  },
  {
    id: 'sh4',
    he: 'גּוֹזְלֵי עוֹלָה',
    de: 'Shofar 4 – Gozlei Ola',
    zweck: 'Junge Tauben (Olot)',
    mekor: 'Shekalim 6:5',
  },
  {
    id: 'sh5',
    he: 'עֵצִים',
    de: 'Shofar 5 – Etzim',
    zweck: "Holz für die Ma'aracha",
    mekor: 'Shekalim 6:5',
  },
  {
    id: 'sh6',
    he: 'לְבוֹנָה',
    de: 'Shofar 6 – Levona',
    zweck: 'Weihrauch',
    mekor: 'Shekalim 6:5',
  },
  {
    id: 'sh7',
    he: 'זָהָב לַכַּפֹּרֶת',
    de: 'Shofar 7 – Zahav laKaporet',
    zweck: 'Gold für Kelim',
    mekor: 'Shekalim 6:5',
  },
  {
    id: 'nesachim',
    he: 'קֻפַּת הַנְּסָכִים',
    de: 'Kupat HaNesachim (Chotamot-Erlöse)',
    zweck: 'Erlöse aus Nesachim-Verkauf; Überschuss → Hekdesh',
    mekor: 'Shekalim 4:3; 5:4',
  },
  {
    id: 'sh8_13',
    he: 'נְדָבָה (ו׳ שׁוֹפָרוֹת)',
    de: 'Shofarot 8–13 – Nedava',
    zweck: "Kayitz HaMizbe'ach (Olot Nedava)",
    mekor: 'Shekalim 6:5–6',
  },
];
DATA.shekalimRegeln = [
  '1. Adar: Ankündigung der Shekalim (Shekalim 1:1).',
  '15. Adar: Shulchanot in der Provinz; 25. Adar: Shulchanot im Mikdash, Pfändung beginnt (Shekalim 1:3).',
  'Machatzit HaShekel: Männer ab 20 (Rambam Shekalim 1:7); Frauen, Sklaven, Minderjährige dürfen geben, werden nicht gepfändet (Shekalim 1:3–5).',
  'Kalbon (Aufgeld beim Wechsel) – Shekalim 1:6–7.',
  'Terumat HaLishka 3× jährlich: vor Pesach, vor Atzeret, vor Sukkot (Shekalim 3:1).',
  'Ab 1. Nisan werden Korbanot Tzibur aus neuen Shekalim bezahlt (Shekalim 4:1; Rosh HaShana 7a).',
];

/* ---------- Chotamot (Shekalim 5:3–4) ---------- */
DATA.chotamot = [
  { id: 'egel', he: 'עֵגֶל', de: 'Egel – Nesachim für Bakar (Par)', tier: 'par' },
  { id: 'zachar', he: 'זָכָר', de: 'Zachar – Nesachim für Ayil', tier: 'ayil' },
  { id: 'gedi', he: 'גְּדִי', de: 'Gedi – Nesachim für Keves/Kid', tier: 'keves' },
  {
    id: 'choteh',
    he: 'חוֹטֵא',
    de: 'Choteh – Nesachim des Metzora',
    tier: 'metzora',
  },
];
DATA.chotamNesachim = {
  egel: { solet: 3, shemen: 6, yayin: 6 },
  zachar: { solet: 2, shemen: 4, yayin: 4 },
  gedi: { solet: 1, shemen: 3, yayin: 3 },
  choteh: {
    solet: 3,
    shemen: 10,
    yayin: 9,
    hinweis: 'Richtwert: 3 Isaron + Log Shemen des Metzora (Vayikra 14:10; Menachot 9:6) – vor Betrieb prüfen',
  },
};
DATA.chotamotRegeln = [
  'Käufer zahlt bei Yochanan (al haChotamot) und erhält einen Chotam; gegen den Chotam gibt Achiya (al haNesachim) die Nesachim aus (Shekalim 5:4).',
  'Tägliche Abrechnung am Abend: Überschuss → Hekdesh; Fehlbetrag zahlt der Memune aus eigener Tasche (Shekalim 5:4).',
  'Verlorener Chotam: Wartezeit bis Abend; Rückgabe nur bei Abgleich (Shekalim 5:5).',
  "Chotam ist pro Tag datiert (Shekalim 5:5: 'יוֹם' auf dem Chotam).",
];

/* ---------- Payisot (Yoma 2; Tamid 1–3) ---------- */
DATA.payisot = [
  {
    nr: 1,
    he: 'תְּרוּמַת הַדֶּשֶׁן',
    de: 'Terumat HaDeshen',
    plaetze: 1,
    mekor: 'Yoma 2:1–2; Tamid 1:2',
  },
  {
    nr: 2,
    he: 'פַּיִס שֵׁנִי – שְׁלֹשָׁה עָשָׂר כֹּהֲנִים',
    de: "13 Kohanim: Shechita, Zerika, Dishun Mizbe'ach HaPnimi, Dishun HaMenorah, Rosh+Regel, 2 Yadayim, Ukatz+Regel, Chaze+Gera, 2 Dfanot, Kravayim, Solet, Chavitin, Yayin",
    plaetze: 13,
    rollen: [
      'שׁוֹחֵט',
      'זוֹרֵק',
      'מְדַשֵּׁן מִזְבֵּחַ הַפְּנִימִי',
      'מְדַשֵּׁן הַמְּנוֹרָה',
      'רֹאשׁ וְרֶגֶל',
      'שְׁתֵּי הַיָּדַיִם',
      'עֹקֶץ וְרֶגֶל',
      'חָזֶה וְגֵרָה',
      'שְׁתֵּי דְּפָנוֹת',
      'קְרָבַיִם',
      'סֹלֶת',
      'חֲבִתִּין',
      'יַיִן',
    ],
    mekor: 'Yoma 2:3; Tamid 3:1',
  },
  {
    nr: 3,
    he: 'קְטֹרֶת – חֲדָשִׁים',
    de: 'Ketoret – nur wer noch nie geräuchert hat',
    plaetze: 1,
    nurNeue: true,
    mekor: "Yoma 2:4; Yoma 26a ('מעשרת')",
  },
  {
    nr: 4,
    he: 'הַעֲלָאַת אֵבָרִים',
    de: "Hinauftragen der Glieder vom Kevesh zum Mizbe'ach",
    plaetze: 1,
    mekor: 'Yoma 2:4',
  },
];
DATA.payisVerfahren =
  'Kohanim stehen im Kreis (Lishkat HaGazit), jeder streckt einen Finger aus; der Memune nennt eine hohe Zahl und zählt ab, nimmt die Mitze ab des ersten (Yoma 22a–b). Man zählt Finger, nicht Personen (Yoma 22b).';

/* ---------- Bigdei Kehuna ---------- */
DATA.bigdei = {
  hedyot: ['כְּתֹנֶת', 'מִכְנָסַיִם', 'מִגְבַּעַת', 'אַבְנֵט'],
  gadol: ['כְּתֹנֶת', 'מִכְנָסַיִם', 'מִצְנֶפֶת', 'אַבְנֵט', 'מְעִיל', 'אֵפוֹד', 'חֹשֶׁן', 'צִיץ'],
  lavan: 'Bigdei Lavan am Yom Kippur: morgens Pelusin (12 Maneh), abends Hindoyin (800 Zuz) – Yoma 3:7',
  regeln: [
    'Ohne Bigdei Kehuna → Avoda pasul (Zevachim 17b).',
    'Zerrissen / verschmutzt / zu lang / zu kurz → pasul (Zevachim 18b; Rambam Klei HaMikdash 10:4–5).',
    "Getragen nur bei der Avoda; Avnet aus Sha'atnez (Rambam Klei HaMikdash 8:1).",
  ],
  mekor: 'Shemot 28; Yoma 7:5; Rambam Klei HaMikdash 8–10',
};

/* ---------- Lager-Stammartikel ---------- */
DATA.lagerVorlage = [
  {
    id: 'keves',
    name: 'Kevasim (כבשים) – geprüft',
    einheit: 'Stk',
    min: 6,
    kat: 'Tiere',
    mekor: "Mind. 6 geprüfte Lämmer in Lishkat HaTla'im, 4 Tage vorher geprüft – Arachin 13a; Menachot 49b",
  },
  {
    id: 'ayil',
    name: 'Eilim (אילים)',
    einheit: 'Stk',
    min: 2,
    kat: 'Tiere',
    mekor: '',
  },
  {
    id: 'par',
    name: 'Parim (פרים)',
    einheit: 'Stk',
    min: 2,
    kat: 'Tiere',
    mekor: '',
  },
  {
    id: 'seir',
    name: "Se'irei Izim (שעירים)",
    einheit: 'Stk',
    min: 1,
    kat: 'Tiere',
    mekor: '',
  },
  {
    id: 'kinim',
    name: 'Kinim (Tor/Bnei Yona)',
    einheit: 'Paar',
    min: 10,
    kat: 'Tiere',
    mekor: 'Petachya al haKinin – Shekalim 5:1',
  },
  {
    id: 'solet',
    name: 'Solet (סולת)',
    einheit: 'Isaron',
    min: 30,
    kat: 'Menachot',
    mekor: 'Beste Herkunft: Michmas, Zanoach – Menachot 8:1',
  },
  {
    id: 'shemen',
    name: 'Shemen Zayit (שמן)',
    einheit: 'Log',
    min: 40,
    kat: 'Menachot',
    mekor: 'Tekoa – Menachot 8:3',
  },
  {
    id: 'shemen_katit',
    name: 'Shemen Zayit Zach Katit (Menorah)',
    einheit: 'Log',
    min: 25,
    kat: 'Menorah',
    mekor: 'Menachot 8:4–5; Shemot 27:20',
  },
  {
    id: 'yayin',
    name: 'Yayin (יין) für Nesachim',
    einheit: 'Log',
    min: 40,
    kat: 'Nesachim',
    mekor: 'Keruchim, Atulin, Beit Rima, Beit Lavan – Menachot 8:6',
  },
  {
    id: 'melach',
    name: 'Melach (מלח)',
    einheit: 'Kav',
    min: 5,
    kat: "Mizbe'ach",
    mekor: 'Kein Korban ohne Salz – Vayikra 2:13; Lishkat HaMelach (Middot 5:3)',
  },
  {
    id: 'etzim',
    name: "Etzei Ma'aracha (Holz)",
    einheit: 'Last',
    min: 50,
    kat: "Mizbe'ach",
    mekor: 'Nicht Zayit, Gefen (Tamid 2:3); wurmgeprüft in Lishkat HaEtzim (Middot 2:5)',
  },
  {
    id: 'levona',
    name: 'Levona (לבונה)',
    einheit: 'Kometz',
    min: 10,
    kat: 'Menachot',
    mekor: '2 Bezichin zum Lechem HaPanim – Menachot 11:5',
  },
  {
    id: 'ketoret',
    name: 'Ketoret fertig',
    einheit: 'Maneh',
    min: 30,
    kat: 'Ketoret',
    mekor: 'Beit Avtinas',
  },
  {
    id: 'pekia',
    name: 'Pekia (Dochte, aus Bigdei Kehuna)',
    einheit: 'Stk',
    min: 50,
    kat: 'Menorah',
    mekor: 'Aus abgetragenen Michnasayim/Avnetim – Sukka 5:3',
  },
  {
    id: 'efer',
    name: 'Efer Para Aduma',
    einheit: 'Ration',
    min: 20,
    kat: 'Tahara',
    mekor: 'Para 3; Rambam Para Aduma',
  },
  {
    id: 'begged_ketonet',
    name: 'Ketonet (Hedyot)',
    einheit: 'Stk',
    min: 40,
    kat: 'Bigdei Kehuna',
    mekor: 'Pinchas al haMalbush',
  },
  {
    id: 'begged_michnasayim',
    name: 'Michnasayim',
    einheit: 'Stk',
    min: 40,
    kat: 'Bigdei Kehuna',
    mekor: '',
  },
  {
    id: 'begged_migbaat',
    name: "Migba'at",
    einheit: 'Stk',
    min: 40,
    kat: 'Bigdei Kehuna',
    mekor: '',
  },
  {
    id: 'begged_avnet',
    name: 'Avnet',
    einheit: 'Stk',
    min: 40,
    kat: 'Bigdei Kehuna',
    mekor: '',
  },
  {
    id: 'mayim',
    name: 'Wasser (Kiyor/Mikvaot)',
    einheit: 'm³',
    min: 100,
    kat: 'Infrastruktur',
    mekor: 'Nechunya Chofer Shichin; Kiyor-Mechanik Ben Katin – Yoma 3:10',
  },
];

/* ---------- Tum'a-Typen (Personalstatus) ---------- */
DATA.tumaTypen = [
  { id: 'tahor', de: 'Tahor', tage: 0 },
  { id: 'keri', de: "Tum'at Keri – Tevila, Ha'arev Shemesh", tage: 1 },
  {
    id: 'sheretz',
    de: "Tum'at Sheretz/Nevela – Tevila, Ha'arev Shemesh",
    tage: 1,
  },
  {
    id: 'met',
    de: "Tum'at Met – Hazaya Tag 3 & 7 (Efer Para Aduma), Tevila",
    tage: 7,
  },
  { id: 'zav', de: "Zav – 7 Neki'im + Korban", tage: 8 },
  { id: 'metzora', de: 'Metzora – Tahara-Prozess + Korbanot', tage: 8 },
  { id: 'onen', de: 'Onen (nur Kohen Hedyot gesperrt am Tag)', tage: 1 },
];
DATA.psulimRegeln = [
  "Ba'al Mum: Avoda pasul (Vayikra 21:17–23); darf in Lishkat HaEtzim Holz prüfen (Middot 2:5). Liste der Mumim: Bechorot 7; Rambam Bi'at HaMikdash 7–8.",
  "Shetuyei Yayin (Revi'it Wein) / Pru'ei Rosh / Kru'ei Begadim → Avoda verboten (Vayikra 10:6–9; Rambam Bi'at HaMikdash 1).",
  'Tevul Yom, Mechusar Kippurim → pasul (Zevachim 2:1).',
  'Ohne Kiddush Yadayim veRaglayim vom Kiyor → pasul (Zevachim 19b).',
  'Sitzen während der Avoda, Chatzitza zwischen Körper und Begged → pasul (Zevachim 2:1).',
];

/* ---------- Levi'im ---------- */
DATA.leviimRollen = [
  {
    id: 'meshorer',
    de: 'Meshorer (Sänger)',
    mekor: "Arachin 11a; mind. 12 Levi'im auf dem Duchan – Arachin 2:6",
  },
  { id: 'kinor', de: 'Kinor (mind. 9)', mekor: 'Arachin 2:5' },
  { id: 'nevel', de: 'Nevel (2–6)', mekor: 'Arachin 2:5' },
  { id: 'chalil', de: 'Chalil (2–12)', mekor: 'Arachin 2:3' },
  { id: 'tziltzal', de: 'Tziltzal (genau 1)', mekor: 'Arachin 2:5' },
  {
    id: 'shoer',
    de: "Sho'er (Torwache)",
    mekor: "Middot 1:1 – 21 Wachposten (3 Kohanim, 21 Levi'im)",
  },
  {
    id: 'kohen_chatzotzrot',
    de: 'Kohen – Chatzotzrot (mind. 2, max. 120)',
    mekor: 'Arachin 2:5',
  },
];
DATA.mishmarotShmira =
  "Nachtwache: Kohanim an 3 Stellen (Beit Avtinas, Beit HaNitzotz, Beit HaMoked), Levi'im an 21 Stellen; Ish Har HaBayit kontrolliert (Middot 1:1–2).";

/* ---------- Checklisten / Sedarim ---------- */
DATA.checklisten = {
  tamid: {
    titel: 'Seder HaTamid (Ablauf eines Tages)',
    mekor: "Massechet Tamid; Yoma 33a (Abaye: Seder HaMa'aracha)",
    schritte: [
      'Vor Tagesanbruch: Tevila, Payis 1 – Terumat HaDeshen',
      'Kiddush Yadayim veRaglayim, Terumat HaDeshen',
      "Sidur Ma'aracha Gedola, Ma'aracha Shniya (Ketoret), Kiyum HaEsh",
      'Payis 2 (13 Kohanim) in Lishkat HaGazit',
      "Bringen des Tamid aus Lishkat HaTla'im, Prüfung auf Mumim, Hashkaya aus Goldkelim",
      "'Barkai' – Ausruf beim Tageslicht bis Chevron",
      "Dishun Mizbe'ach HaPnimi, Hatavat 5 Nerot",
      'Shechitat HaTamid, Zerika (2 die 4 sind)',
      "Hatavat 2 Nerot, Hafshet & Nitu'ach",
      'Kriat Shma, Birkot Kohanim in Lishkat HaGazit',
      'Payis 3 – Ketoret (Chadashim) & Payis 4 – Evarim',
      'Haktarat Ketoret',
      'Birkat Kohanim auf den Stufen des Ulam',
      "Ha'ala'at Evarim, Minchat Nesachim, Chavitin, Nisuch HaYayin",
      "Magrefa-Signal, Chatzotzrot, Shir shel Yom der Levi'im",
      'Musafim (falls Schabbat/Rosh Chodesh/Yom Tov)',
      'Korbanot Yachid über den Tag',
      'Tamid shel Bein HaArbayim (8½ Std.), Ketoret, Hatavat Nerot',
      "Ne'ilat She'arim (Ben Gever), Nachtwachen",
    ],
  },
  yomKippur: {
    titel: 'Avodat Yom HaKippurim (Kohen Gadol)',
    mekor: 'Yoma 1–7; Rambam Avodat Yom HaKippurim 4',
    schritte: [
      '7 Tage vorher: Perishut in Lishkat Parhedrin, Ersatz-KG bestimmt (Yoma 1:1)',
      'Hazaya Tag 3 & 7 (Efer Para Aduma)',
      'Nacht: Wachbleiben, Lernen mit Zekenim (Yoma 1:6–7)',
      'Tevila 1 – Bigdei Zahav: Tamid shel Shachar, Ketoret, Nerot',
      'Tevila 2 – Bigdei Lavan: Vidui 1 über Par (sich & Haus)',
      "Goral über die 2 Se'irim (Kalpi, Ostrita/Gold)",
      'Vidui 2 über Par (Kohanim), Shechitat HaPar',
      'Ketoret lifnai veLifnim (Melo Chofnav), Gebet im Heichal',
      "Haza'at Dam HaPar (1 nach oben, 7 nach unten) vor dem Aron/Even Shtiya",
      "Shechitat Se'ir laShem, Haza'at Dam lifnai veLifnim",
      "Haza'ot auf die Parochet, dann Mizbe'ach HaZahav",
      "Vidui 3 über Se'ir laAzazel – Shilu'ach ins Midbar (Ish Iti)",
      "Kriat HaTorah (Acharei Mot, Be'asor) in Ezrat Nashim",
      'Tevila 3 – Bigdei Zahav: Eilo, Eil HaAm, Musaf (Teil)',
      'Tevila 4 – Bigdei Lavan: Herausnahme Kaf & Machta',
      'Tevila 5 – Bigdei Zahav: Tamid shel Bein HaArbayim, Ketoret, Nerot',
      'Yom Tov des KG für seine Freunde – sicherer Ausgang aus dem Kodesh (Yoma 7:4)',
    ],
  },
  pesach: {
    titel: 'Korban Pesach (14. Nisan)',
    mekor: 'Pesachim 5; Rambam Korban Pesach 1',
    schritte: [
      'Registrierung der Chaburot (Minui) bis zur Shechita',
      'Tamid shel Bein HaArbayim um 7½ Std. (Erev Pesach) – Pesachim 5:1',
      'Shechita in 3 Kitot (Gruppen), Tore der Azara schließen jeweils',
      'Reihen von Kohanim mit Bazichin aus Gold und Silber (keine flachen Böden)',
      "Levi'im lesen Hallel (wiederholt bis zu 3×), Chalil spielt",
      'Hafshet an Haken / Stöcken, Eimurim auf den Altar',
      'Shabbat: Shechita stößt Schabbat ab; Tragen erst danach',
      "Pesach Sheni: 14. Iyar für Teme'im / Derech Rechoka",
    ],
  },
  sukkot: {
    titel: 'Sukkot im Mikdash',
    mekor: 'Sukka 4–5',
    schritte: [
      'Nisuch HaMayim täglich (3 Log aus dem Shiloach) – Sukka 4:9',
      'Arava um den Altar, 1× täglich, 7× am 7. Tag – Sukka 4:5',
      "Simchat Beit HaSho'eva, Ezrat Nashim mit Tikun Gadol – Sukka 5:1–4",
      'Abnehmende Parim (13 → 7), Verteilung auf Mishmerot – Sukka 55b',
      "Hakhel im Jahr nach Shemita (Motza'ei Shemita, 1. Chol HaMoed) – Sota 7:8",
    ],
  },
  lechemHapanim: {
    titel: 'Lechem HaPanim (Beit Garmo)',
    mekor: 'Menachot 11; Vayikra 24:5–9',
    schritte: [
      '12 Challot à 2 Isaron = 24 Isaron Solet, Matza',
      'Backen am Erev Shabbat; fällt Yom Tov auf Freitag, am Erev Yom Tov (Verzehr am 9. Tag); bei 2 Tagen Rosh HaShana Do/Fr am Mittwoch (10. Tag) – Menachot 11:9',
      'Am Schabbat: 4 Kohanim nehmen ab, 4 legen auf (tefach-genau) – Menachot 11:7',
      '2 Bezichei Levona aufgelegt & am Schabbat verbrannt',
      'Verteilung: Hälfte abgehende, Hälfte ankommende Mishmar',
    ],
  },
  omer: {
    titel: 'Omer & Shtei HaLechem',
    mekor: 'Menachot 10; Vayikra 23',
    schritte: [
      "Motza'ei 15. Nisan: Ernte (Katzira) mit Ausruf, 3 Se'a Gerste – Menachot 10:3",
      'Rösten, Mahlen, 13 Siebe → 1 Isaron Solet',
      '16. Nisan: Tenufa, Kemitza, Haktara + Keves Olah (2 Isaron Mincha, ¼ Hin Wein)',
      'Ab dann Chadash erlaubt',
      'Shavuot: Shtei HaLechem (2 Challot Chametz à 1 Isaron) + Korbanot (Vayikra 23:18–19)',
      'Ab Shavuot: Bikkurim aus neuem Weizen erlaubt',
    ],
  },
};

/* ---------- Jahreszyklus / Sonderzeiten ---------- */
DATA.sonder = {
  bikkurim: 'Bikkurim: von Shavuot bis Sukkot mit Mikra Bikkurim; bis Chanukka ohne Kriya (Bikkurim 1:6)',
  shemita: 'Shemita: Jahr ≡ 0 (mod 7) der Ära seit Schöpfung (z. B. 5782) – nach gängiger Zählung',
  hakhel: 'Hakhel: Sukkot des Jahres nach der Shemita',
  biur: "Bi'ur Ma'asrot: Erev Pesach im 4. und 7. Jahr (Ma'aser Sheni 5:6)",
  balTeacher:
    "Bal Te'acher: Neder/Nedava muss vor Ablauf von 3 Regalim (Pesach, Shavuot, Sukkot) gebracht sein – Rosh HaShana 4a–b",
};

/* Freeze for safety */

/* =====================================================================
   data2.js – ERWEITERTE DATENBASIS
   Entsorgung/Deshen, Holz, Textil & Färberei, Achilat Kodashim,
   Matanot Kehuna, Bikkurim, Agrar (Getreide, Öl, Wein, Früchte),
   Hekdesh/Arachin, Wasser & Tahara, Bauwerk & Lishkot
   Jede Angabe mit מקור. "(prüfen)" = Quellenstelle vor Betrieb verifizieren.
   ===================================================================== */
('use strict');

/* ---------- Zusätzliche Lagerartikel ---------- */
DATA.lagerVorlage.push(
  {
    id: 'chita',
    name: 'Chita (Weizen, ungemahlen)',
    einheit: "Se'a",
    min: 20,
    kat: 'Agrar',
    mekor: 'Alfa: Michmas & Zanoach – Menachot 8:1',
  },
  {
    id: 'seorim',
    name: "Se'orim (Gerste – Omer)",
    einheit: "Se'a",
    min: 3,
    kat: 'Agrar',
    mekor: "3 Se'a für das Omer – Menachot 10:3",
  },
  {
    id: 'zeitim',
    name: 'Zeitim (Oliven)',
    einheit: "Se'a",
    min: 0,
    kat: 'Agrar',
    mekor: 'Tekoa Alfa – Menachot 8:3',
  },
  {
    id: 'tzemer',
    name: 'Tzemer (Rohwolle)',
    einheit: 'kg',
    min: 20,
    kat: 'Textil',
    mekor: "Für Avnet, Me'il, Parochet",
  },
  {
    id: 'techelet',
    name: 'Tzemer Techelet (gefärbt lishma)',
    einheit: 'kg',
    min: 5,
    kat: 'Textil',
    mekor: 'Menachot 42b; Rambam Tzitzit 2:1–2',
  },
  {
    id: 'argaman',
    name: 'Tzemer Argaman',
    einheit: 'kg',
    min: 5,
    kat: 'Textil',
    mekor: 'Rambam Klei HaMikdash 8:13',
  },
  {
    id: 'shani',
    name: "Tzemer Tola'at Shani",
    einheit: 'kg',
    min: 5,
    kat: 'Textil',
    mekor: 'Rambam Klei HaMikdash 8:13',
  },
  {
    id: 'pishtan',
    name: 'Pishtan/Shesh (Leinengarn 6-fach)',
    einheit: 'kg',
    min: 30,
    kat: 'Textil',
    mekor: "'חוט כפול ששה' – Yoma 71b",
  },
  {
    id: 'zahav_chut',
    name: 'Zahav (Goldfaden)',
    einheit: 'g',
    min: 100,
    kat: 'Textil',
    mekor: 'Shemot 39:3; Yoma 72a',
  },
  {
    id: 'chilazon',
    name: 'Chilazon-Farbstoff',
    einheit: 'g',
    min: 0,
    kat: 'Textil',
    mekor: 'Menachot 44a',
  },
  {
    id: 'bigdei_kg',
    name: 'Bigdei Zahav (Satz KG)',
    einheit: 'Satz',
    min: 1,
    kat: 'Bigdei Kehuna',
    mekor: 'Shemot 28',
  },
  {
    id: 'bigdei_lavan',
    name: 'Bigdei Lavan (Satz YK)',
    einheit: 'Satz',
    min: 2,
    kat: 'Bigdei Kehuna',
    mekor: 'Yoma 3:7 – je 1 Satz morgens/abends, danach Genizah',
  },
  {
    id: 'parochet',
    name: 'Parochet',
    einheit: 'Stk',
    min: 1,
    kat: 'Textil',
    mekor: '2 pro Jahr – Shekalim 8:5',
  },
  {
    id: 'kinor',
    name: 'Kinor',
    einheit: 'Stk',
    min: 9,
    kat: 'Kelei Shir',
    mekor: 'Arachin 2:5',
  },
  {
    id: 'nevel',
    name: 'Nevel',
    einheit: 'Stk',
    min: 2,
    kat: 'Kelei Shir',
    mekor: 'Arachin 2:5',
  },
  {
    id: 'chalil',
    name: 'Chalil (Schilfrohr)',
    einheit: 'Stk',
    min: 2,
    kat: 'Kelei Shir',
    mekor: 'Arachin 2:3; 10b',
  },
  {
    id: 'tziltzal',
    name: 'Tziltzal',
    einheit: 'Stk',
    min: 1,
    kat: 'Kelei Shir',
    mekor: 'Arachin 2:5',
  },
  {
    id: 'chatzotzrot',
    name: 'Chatzotzrot (Silber)',
    einheit: 'Stk',
    min: 2,
    kat: 'Kelei Shir',
    mekor: 'Bamidbar 10:2; Arachin 2:5',
  },
  {
    id: 'shofar',
    name: 'Shofar',
    einheit: 'Stk',
    min: 2,
    kat: 'Kelei Shir',
    mekor: 'Rosh HaShana 3:3–4',
  },
);

/* ---------- Entsorgung, Deshen & Sereifa ---------- */
DATA.entsorgung = {
  kategorien: [
    {
      id: 'trumat_deshen',
      de: 'Terumat HaDeshen (täglich, 1 Machta)',
      ort: 'Östlich des Kevesh, 3 Tefachim vom Yesod – versinkt an Ort und Stelle',
      mekor: "Vayikra 6:3; Tamid 1:4; Me'ila 3:4 (nivla'in bimkoman)",
    },
    {
      id: 'tapuach',
      de: 'Tapuach (Aschehaufen auf dem Altar)',
      ort: "Mitte des Mizbe'ach; wenn voll: Hotza'a. An Regalim nicht geräumt (Noi laMizbe'ach)",
      mekor: 'Tamid 2:2',
    },
    {
      id: 'hotzaat_deshen',
      de: "Hotza'at HaDeshen (Abtransport)",
      ort: 'Beit HaDeshen außerhalb der Stadt',
      mekor: 'Vayikra 6:4; Tamid 2:2',
    },
    {
      id: 'deshen_pnimi',
      de: "Dishun Mizbe'ach HaPnimi & Menorah",
      ort: 'Neben dem Altar (östlich)',
      mekor: 'Tamid 3:9; 6:1',
    },
    {
      id: 'nisrafim',
      de: "Parim & Se'irim HaNisrafim (Kohen Mashiach, Edah, YK)",
      ort: 'Beit HaDeshen außerhalb der drei Machanot',
      mekor: 'Vayikra 4:12; 16:27; Zevachim 12:5–6',
    },
    {
      id: 'sereifa_pasul',
      de: 'Sereifa: Pigul, Notar, Tamei, Yotze',
      ort: 'Beit HaSereifa in der Azara (wenn innen pasul geworden)',
      mekor: 'Pesachim 82a; Zevachim 104b; Rambam Pesulei HaMukdashin 19',
    },
    {
      id: 'notar',
      de: 'Notar (Frist abgelaufen)',
      ort: 'Sereifa bei Tag, nicht an Schabbat/Yom Tov',
      mekor: 'Vayikra 7:17; Shabbat 24b; Pesachim 7:10',
    },
    {
      id: 'dam',
      de: 'Shiyarei HaDam (Blutreste)',
      ort: "Yesod → Ama → Nachal Kidron; an Gärtner als Dünger verkauft (Me'ila: Erlös an Hekdesh)",
      mekor: "Yoma 5:6; Me'ila 3:3; Middot 3:2",
    },
    {
      id: 'orot',
      de: 'Orot (Häute)',
      ort: 'Gesalzen in Lishkat HaParva; Olah & Kodshei Kodashim an Kohanim der Mishmar, Kodashim Kalim an Besitzer',
      mekor: 'Zevachim 12:2–3; Middot 5:3',
    },
    {
      id: 'kravayim',
      de: 'Kravayim / Pharsha (Darminhalt)',
      ort: 'Lishkat HaMedichin – Waschen; Pharsha des Par HaNisraf mitverbrannt',
      mekor: 'Middot 5:3; Vayikra 4:11–12',
    },
    {
      id: 'kli_cheres',
      de: 'Kli Cheres einer Chatat',
      ort: 'Zerbrechen; Metallgefäß: Merika & Shtifa',
      mekor: 'Vayikra 6:21; Zevachim 11:7',
    },
    {
      id: 'begged_pekia',
      de: 'Abgetragene Bigdei Kehuna (Hedyot)',
      ort: "Nicht waschen → Petilot (Dochte) für Simchat Beit HaSho'eva",
      mekor: 'Sukka 5:3; Rambam Klei HaMikdash 8:5',
    },
    {
      id: 'begged_genizah',
      de: 'Bigdei Lavan / Bigdei KG',
      ort: 'Genizah – Bigdei Lavan nur einmal getragen',
      mekor: 'Vayikra 16:23; Yoma 60a; Rambam Klei HaMikdash 8:5',
    },
    {
      id: 'avnei_mizbeach',
      de: 'Beschädigte Altarsteine',
      ort: "Genizah (vgl. Lishka im Beit HaMoked – Steine der Chashmona'im)",
      mekor: 'Middot 1:6; 3:4',
    },
    {
      id: 'zevel',
      de: 'Dung / sonstiger Abfall Har HaBayit',
      ort: 'Aus der Stadt (Yerushalayim: keine Mistgruben)',
      mekor: 'Bava Kama 82b (prüfen)',
    },
  ],
  orte: [
    "Tapuach (Mizbe'ach)",
    'Östlich des Kevesh',
    'Beit HaDeshen (außerhalb)',
    'Beit HaSereifa (Azara)',
    'Ama → Nachal Kidron',
    'Lishkat HaParva',
    'Lishkat HaMedichin',
    'Genizah',
    'Petilot / Pekia',
    'Außerhalb der Stadt',
  ],
  regeln: [
    "Terumat HaDeshen ist Avoda (Bigdei Kehuna nötig); Hotza'at HaDeshen geschieht in 'Begadim Acherim' – geringere Kleider (Vayikra 6:4; Yoma 23b).",
    'Notar und Pigul werden bei Tag verbrannt, nicht nachts, nicht an Schabbat und Yom Tov (Shabbat 24b; Pesachim 7:10).',
    "Blutreste: Me'ila – wer sie ohne Bezahlung nutzt, begeht Me'ila; Erlös an Hekdesh (Yoma 5:6).",
    'Häute der Kodashim werden täglich unter dem Beit Av verteilt, am Schabbat unter der ganzen Mishmar (Zevachim 12; Tosefta Zevachim 11 – prüfen).',
  ],
};

/* ---------- Holz (Etzei HaMa'aracha) ---------- */
DATA.holz = {
  arten: [
    { id: 'teena', de: "Te'ena (Feige) – bevorzugt", ok: true },
    { id: 'egoz', de: 'Egoz (Walnuss) – bevorzugt', ok: true },
    { id: 'etz_shemen', de: 'Etz Shemen – bevorzugt', ok: true },
    { id: 'andere', de: 'Anderes zulässiges Holz', ok: true },
    { id: 'zayit', de: 'Zayit (Olive) – PASUL', ok: false },
    { id: 'gefen', de: 'Gefen (Weinstock) – PASUL', ok: false },
  ],
  artenMekor: 'Tamid 2:3 (außer Zayit und Gefen; üblich: Feige, Walnuss, Etz Shemen)',
  kurbanEtzim: [
    { m: 'Nisan', d: 1, he: 'בְּנֵי אָרַח בֶּן יְהוּדָה' },
    { m: 'Tamuz', d: 20, he: 'בְּנֵי דָּוִד בֶּן יְהוּדָה' },
    { m: 'Av', d: 5, he: 'בְּנֵי פַרְעֹשׁ בֶּן יְהוּדָה' },
    { m: 'Av', d: 7, he: 'בְּנֵי יוֹנָדָב בֶּן רֵכָב' },
    { m: 'Av', d: 10, he: 'בְּנֵי סְנָאָה בֶּן בִּנְיָמִין' },
    {
      m: 'Av',
      d: 15,
      he: 'בְּנֵי זַתּוּא בֶּן יְהוּדָה – עִמָּהֶם כֹּהֲנִים, לְוִיִּם, כָּל מִי שֶׁטָּעָה בְשִׁבְטוֹ, בְּנֵי גּוֹנְבֵי עֱלִי, בְּנֵי קוֹצְעֵי קְצִיעוֹת',
    },
    { m: 'Av', d: 20, he: 'בְּנֵי פַחַת מוֹאָב בֶּן יְהוּדָה' },
    { m: 'Elul', d: 20, he: 'בְּנֵי עָדִין בֶּן יְהוּדָה' },
    { m: 'Tevet', d: 1, he: 'שָׁבוּ בְנֵי פַרְעֹשׁ שְׁנִיָּה' },
  ],
  kurbanEtzimMekor: "Ta'anit 4:5; Ta'anit 28a",
  regeln: [
    "Wurmiges Holz ist pasul; Prüfung durch Kohanim Ba'alei Mumim in Lishkat HaEtzim (Ezrat Nashim) – Middot 2:5.",
    "Ab 15. Av wird kein Holz mehr geschlagen – es trocknet nicht mehr ('יום תבר מגל') – Ta'anit 31a.",
    "Mit jedem Tamid: 2 Gezirei Etzim auf die Ma'aracha – Yoma 26b; Menachot 106b.",
    "Ma'arachot: Gedola, für Ketoret, Kiyum HaEsh; am YK eine weitere (Machloket) – Yoma 4:6; 45a.",
    'Kurban Etzim gilt als Korban – Mindestmaß 2 Gezirin (Menachot 106b).',
  ],
};

/* ---------- Textil, Wolle, Leinen, Färben ---------- */
DATA.textil = {
  artikel: [
    {
      id: 'ketonet',
      de: 'Ketonet (Hedyot)',
      material: 'Shesh (Leinen 6-fach), Tashbetz-Gewebe, Ärmel separat gewebt',
      lager: 'begged_ketonet',
      mekor: 'Shemot 28:39; Yoma 72b; Rambam Klei HaMikdash 8:16–17',
    },
    {
      id: 'michnasayim',
      de: 'Michnasayim',
      material: 'Shesh – von Hüfte bis Knie',
      lager: 'begged_michnasayim',
      mekor: 'Shemot 28:42; Rambam Klei HaMikdash 8:18',
    },
    {
      id: 'migbaat',
      de: "Migba'at (Hedyot)",
      material: 'Shesh – Länge 16 Amot',
      lager: 'begged_migbaat',
      mekor: 'Rambam Klei HaMikdash 8:19',
    },
    {
      id: 'avnet',
      de: 'Avnet',
      material:
        "Sha'atnez: Shesh + Techelet, Argaman, Tola'at Shani – Machloket für Hedyot (Yoma 6a/12b); Länge 32 Amot, Breite 3 Etzba'ot",
      lager: 'begged_avnet',
      mekor: 'Shemot 39:29; Rambam Klei HaMikdash 8:1–2, 19',
    },
    {
      id: 'meil',
      de: "Me'il (KG)",
      material: "Kulo Techelet; Rimonim aus Techelet/Argaman/Shani, 72 goldene Pa'amonim",
      lager: 'bigdei_kg',
      mekor: 'Shemot 28:31–35; Zevachim 88b; Rambam Klei HaMikdash 9:3',
    },
    {
      id: 'ephod',
      de: 'Ephod (KG)',
      material: "Zahav, Techelet, Argaman, Tola'at Shani, Shesh – Faden 28-fach",
      lager: 'bigdei_kg',
      mekor: 'Shemot 28:6; Yoma 71b–72a',
    },
    {
      id: 'choshen',
      de: 'Choshen (KG)',
      material: 'Wie Ephod; 12 Avanim',
      lager: 'bigdei_kg',
      mekor: 'Shemot 28:15–21; Yoma 73a',
    },
    {
      id: 'mitznefet',
      de: 'Mitznefet (KG)',
      material: 'Shesh',
      lager: 'bigdei_kg',
      mekor: 'Shemot 28:39',
    },
    {
      id: 'lavan',
      de: 'Bigdei Lavan (YK)',
      material: 'Pelusin (12 Maneh) morgens / Hindoyin (800 Zuz) abends – nur Bad (Leinen)',
      lager: 'bigdei_lavan',
      mekor: 'Vayikra 16:4; Yoma 3:7',
    },
    {
      id: 'parochet',
      de: 'Parochet',
      material: 'Dicke 1 Tefach; 72 Nimin à 24 Fäden; 40 × 20 Amot; 4 Farben (Techelet, Argaman, Shani, Shesh)',
      lager: 'parochet',
      mekor: 'Shekalim 8:5; Shemot 26:31',
    },
  ],
  schritte: [
    'Einkauf / Schur',
    'Waschen',
    'Spinnen',
    'Zwirnen (Fadenzahl)',
    'Färben',
    'Weben',
    'Nähen / Fertigung',
    'Prüfung (Pasul-Kontrolle)',
    'Fertig',
  ],
  farben: [
    {
      he: 'תְּכֵלֶת',
      de: 'Techelet',
      regel: 'Aus dem Chilazon; Färben lishma; Prüfung echt/falsch (Kala Ilan)',
      mekor: 'Menachot 42b–44a; Rambam Tzitzit 2:1–3',
    },
    {
      he: 'אַרְגָּמָן',
      de: 'Argaman',
      regel: 'Wolle rot-purpur gefärbt',
      mekor: 'Rambam Klei HaMikdash 8:13',
    },
    {
      he: 'תּוֹלַעַת שָׁנִי',
      de: "Tola'at Shani",
      regel: 'Wolle mit dem Wurm (Shani) gefärbt',
      mekor: 'Rambam Klei HaMikdash 8:13; Para 3:10',
    },
    {
      he: 'שֵׁשׁ',
      de: 'Shesh',
      regel: 'Leinen (Pishtan), Faden 6-fach gezwirnt',
      mekor: 'Yoma 71b',
    },
    {
      he: 'זָהָב',
      de: 'Zahav',
      regel: 'Gold zu dünnen Platten gehämmert, zu Fäden geschnitten',
      mekor: 'Shemot 39:3',
    },
  ],
  regeln: [
    'Bigdei Kehuna werden aus Terumat HaLishka finanziert (Rambam Shekalim 4:1; Yerushalmi Shekalim 4:1).',
    "Sha'atnez nur dort, wo die Torah es vorschreibt (Avnet, Ephod/Choshen) – sonst Issur (Kil'ayim 9:1; Yoma 69a).",
    'Gewebt, nicht genäht (Ketonet) – Zevachim 88a; Ärmel separat gewebt und angenäht (Yoma 72b).',
    'Zerrissen, beschmutzt, zu lang/kurz → pasul (Zevachim 18b); schmutzige werden nicht gewaschen (Rambam Klei HaMikdash 8:5).',
    'Parochet: 2 pro Jahr; Tamei gewordene Parochet wird von 300 Kohanim getaucht (Shekalim 8:5).',
    'Weberinnen der Parochet werden aus Terumat HaLishka bezahlt (Ketubot 106a).',
    'Memunim: Elazar al haParochet, Pinchas al haMalbush (Shekalim 5:1).',
  ],
};

/* ---------- Achilat Kodashim (Zevachim 5) ---------- */
DATA.achila = {
  // frist: tagNacht | zweiTage | nachtPesach | keine
  regeln: {
    olah: {
      frist: 'keine',
      wer: '—',
      wo: 'Kalil – ganz auf dem Altar; Haut an die Kohanim',
      mekor: 'Zevachim 5:4; 12:2',
    },
    chatat: {
      frist: 'tagNacht',
      wer: 'Zichrei Kehuna',
      wo: "Azara (lifnim min haKla'im)",
      mekor: 'Zevachim 5:3',
    },
    asham: {
      frist: 'tagNacht',
      wer: 'Zichrei Kehuna',
      wo: 'Azara',
      mekor: 'Zevachim 5:5',
    },
    todah: {
      frist: 'tagNacht',
      wer: 'Jeder Tahor (4 der 40 Brote + Chaze veShok an Kohen)',
      wo: 'Ganz Yerushalayim',
      mekor: 'Zevachim 5:6; Menachot 7:2',
    },
    shelamim: {
      frist: 'zweiTage',
      wer: 'Jeder Tahor; Chaze veShok an Kohanim, Frauen, Kinder, Sklaven',
      wo: 'Ganz Yerushalayim',
      mekor: 'Zevachim 5:7',
    },
    chagiga: {
      frist: 'zweiTage',
      wer: 'wie Shelamim',
      wo: 'Ganz Yerushalayim',
      mekor: 'Zevachim 5:7',
    },
    simcha: {
      frist: 'zweiTage',
      wer: 'wie Shelamim',
      wo: 'Ganz Yerushalayim',
      mekor: 'Zevachim 5:7',
    },
    bechor: {
      frist: 'zweiTage',
      wer: 'Kohanim und ihre Familien',
      wo: 'Ganz Yerushalayim',
      mekor: 'Zevachim 5:8',
    },
    maaser: {
      frist: 'zweiTage',
      wer: 'Jeder Tahor',
      wo: 'Ganz Yerushalayim',
      mekor: 'Zevachim 5:8',
    },
    pesach: {
      frist: 'nachtPesach',
      wer: 'Nur Menuyim (Registrierte)',
      wo: 'Ganz Yerushalayim, nur gebraten (Tzli)',
      mekor: 'Zevachim 5:8; Pesachim 7',
    },
    mincha: {
      frist: 'tagNacht',
      wer: 'Zichrei Kehuna (Shirayim)',
      wo: 'Azara',
      mekor: 'Vayikra 6:9; Zevachim 5:3 (Analogie) – prüfen',
    },
    kinim: {
      frist: 'tagNacht',
      wer: 'Chatat HaOf: Zichrei Kehuna; Olat HaOf: Kalil',
      wo: 'Azara',
      mekor: "Zevachim 6:4–5; Rambam Ma'ase HaKorbanot 10",
    },
    olat_reiya: { frist: 'keine', wer: '—', wo: 'Kalil', mekor: 'Chagiga 1:2' },
  },
  hinweise: [
    'Chatzot (Mitternacht) ist Seyag der Chachamim; Torah-Frist bis Alot HaShachar (Berachot 1:1; Zevachim 57b).',
    'Lechem HaPanim: Kohanim in der Azara am Schabbat (Vayikra 24:9; Menachot 11:7).',
    'Shtei HaLechem & Kivsei Atzeret: Zichrei Kehuna, Azara, Tag + Nacht (Zevachim 5:5).',
    "Kodashim werden 'למשחה' – in Gedolah-Art – gegessen: gebraten, mit Senf (Zevachim 91a; Chulin 132b – prüfen).",
    "Übermäßiges Fleischessen: Ben Achiya al Cholei Me'ayim (Shekalim 5:1; Yerushalmi Shekalim 5:1).",
  ],
};

/* ---------- 24 Matanot Kehuna (Chulin 133b; Bava Kama 110b) ---------- */
DATA.matanot = {
  mikdash: [
    'Chatat Behema',
    'Chatat HaOf',
    'Asham Vadai',
    'Asham Taluy',
    'Zivchei Shalmei Tzibur',
    'Log Shemen des Metzora',
    'Shtei HaLechem',
    'Lechem HaPanim',
    'Shirei Menachot',
    'Omer (Shirayim)',
  ],
  yerushalayim: ['Bechor', 'Bikkurim', "HaMuram min HaTodah ve'Eil Nazir", 'Orot Kodashim'],
  gevulin: [
    'Teruma',
    "Terumat Ma'aser",
    'Challa',
    'Reishit HaGez',
    'Matanot (Zeroa, Lechayayim, Keiva)',
    'Pidyon HaBen',
    'Pidyon Petter Chamor',
    'Sde Achuza',
    'Sde Charamim',
    'Gezel HaGer',
  ],
  mekor: 'Chulin 133b; Bava Kama 110b; Rambam Bikkurim 1:1–6',
};

/* ---------- Bikkurim ---------- */
DATA.bikkurim = {
  minim: [
    { id: 'chita', he: 'חִטָּה', de: 'Weizen' },
    { id: 'seora', he: 'שְׂעוֹרָה', de: 'Gerste' },
    { id: 'gefen', he: 'גֶּפֶן', de: 'Trauben' },
    { id: 'teena', he: 'תְּאֵנָה', de: 'Feigen' },
    { id: 'rimon', he: 'רִמּוֹן', de: 'Granatäpfel' },
    { id: 'zayit', he: 'זֵית שֶׁמֶן', de: 'Oliven' },
    { id: 'tamar', he: 'דְּבַשׁ (תְּמָרִים)', de: 'Datteln' },
  ],
  regeln: [
    'Nur die 7 Minim, nur aus Eretz Yisrael (Ever HaYarden: Machloket) – Bikkurim 1:3, 1:10.',
    'Nicht vor Shavuot – Bikkurim 1:3; Shavuot bis Sukkot: bringen und lesen; Sukkot bis Chanukka: bringen, nicht lesen – Bikkurim 1:6.',
    "Auswahl am Feld: Schilfband, 'הרי אלו ביכורים' – Bikkurim 3:1.",
    "Prozession: Ma'amad sammelt sich, Ochse mit vergoldeten Hörnern und Olivenkranz, Chalil; ab Har HaBayit Levi'im: Tehillim 30 – Bikkurim 3:2–4.",
    'Mikra Bikkurim (Devarim 26:5–10), Tenufa, neben den Altar gelegt – Bikkurim 3:6.',
    'Gehören den Kohanim der Mishmar; Gold-/Silberkörbe zurück, Weidenkörbe an den Kohen – Bikkurim 3:8, 3:12.',
    'Pflichten: Korban (Shelamim), Shir, Tenufa, Lina in Yerushalayim – Bikkurim 2:4.',
    'Nicht lesen: Frau, Apotropos, Eved, Shaliach, Androginos – Bikkurim 1:5. Ger liest nach Yerushalmi / Rambam Bikkurim 4:3.',
    "Kein Shiur (Torah); Chachamim: 1/60 – Bikkurim 2:3; Pe'ah 1:1.",
  ],
};

/* ---------- Agrar: Herkunft & Güte (Menachot 8) ---------- */
DATA.agrar = {
  artikel: {
    solet: {
      de: 'Solet (Weizengrieß)',
      lager: 'solet',
      einheit: 'Isaron',
      orte: [
        { n: 'Michmas', g: 'Alfa' },
        { n: 'Zanoach', g: 'Alfa' },
        { n: "Chafarayim (Bik'a)", g: 'Sheniya' },
      ],
      checks: ['tevel', 'chadash', 'orla_na', 'kilayim'],
      mekor: 'Menachot 8:1',
    },
    chita: {
      de: 'Chita (Weizen)',
      lager: 'chita',
      einheit: "Se'a",
      orte: [
        { n: 'Michmas', g: 'Alfa' },
        { n: 'Zanoach', g: 'Alfa' },
        { n: "Chafarayim (Bik'a)", g: 'Sheniya' },
      ],
      checks: ['tevel', 'chadash', 'kilayim'],
      mekor: 'Menachot 8:1',
    },
    seorim: {
      de: "Se'orim (Gerste für das Omer)",
      lager: 'seorim',
      einheit: "Se'a",
      orte: [
        { n: 'Nahe Yerushalayim', g: 'Alfa' },
        { n: 'Gagot Tzrifin', g: 'Sheniya' },
        { n: 'Ein Socher', g: 'Sheniya' },
      ],
      checks: ['eretz', 'chadash_omer', 'tevel_omer'],
      mekor: 'Menachot 10:2; 64b; 8:1 (Omer nur aus Eretz & Chadash)',
    },
    shemen: {
      de: 'Shemen (Öl für Menachot)',
      lager: 'shemen',
      einheit: 'Log',
      orte: [
        { n: 'Tekoa', g: 'Alfa' },
        { n: 'Regev (Ever HaYarden)', g: 'Sheniya' },
      ],
      checks: ['tevel', 'zevalim', 'shelachin', 'zaruaa', 'orla'],
      mekor: 'Menachot 8:3',
    },
    shemen_katit: {
      de: 'Shemen Zayit Zach Katit (Menorah)',
      lager: 'shemen_katit',
      einheit: 'Log',
      orte: [
        { n: 'Tekoa', g: 'Alfa' },
        { n: 'Regev (Ever HaYarden)', g: 'Sheniya' },
      ],
      checks: ['tevel', 'zevalim', 'shelachin', 'zaruaa', 'orla', 'katit'],
      mekor: 'Menachot 8:3–5; Shemot 27:20',
    },
    yayin: {
      de: 'Yayin (Nesachim)',
      lager: 'yayin',
      einheit: 'Log',
      orte: [
        { n: 'Keruchim', g: 'Alfa' },
        { n: 'Atulin', g: 'Alfa' },
        { n: 'Beit Rima (Har)', g: 'Sheniya' },
        { n: 'Beit Lavan (Har)', g: 'Sheniya' },
        { n: "Kfar Signa (Bik'a)", g: 'Sheniya' },
      ],
      checks: ['tevel', 'orla', 'kilei_kerem', 'zevalim', 'shelachin', 'metok', 'dalit', 'nesech'],
      mekor: 'Menachot 8:6–7',
    },
  },
  checks: {
    tevel: {
      de: "Terumot & Ma'asrot abgesondert (kein Tevel)",
      mekor: "'ממשקה ישראל' – Pesachim 48a; Menachot 6a",
    },
    tevel_omer: {
      de: 'Kein Tevel-Problem geklärt (Omer: Machloket Menachot 66a – prüfen)',
      mekor: 'Menachot 66a',
    },
    chadash: {
      de: 'Kein Chadash vor Omer / Shtei HaLechem',
      mekor: 'Menachot 10:6',
    },
    chadash_omer: {
      de: 'Ernte dieses Jahres (Chadash) – Pflicht beim Omer',
      mekor: 'Menachot 8:1',
    },
    eretz: { de: 'Aus Eretz Yisrael', mekor: 'Menachot 8:1' },
    orla: { de: 'Keine Orla', mekor: "'ממשקה ישראל' – Pesachim 48a" },
    orla_na: { de: 'Keine verbotene Beimischung', mekor: 'Pesachim 48a' },
    kilayim: { de: "Keine Kil'ayim", mekor: 'Pesachim 48a' },
    kilei_kerem: {
      de: "Keine Kil'ei HaKerem",
      mekor: 'Pesachim 48a; Menachot 8:6',
    },
    zevalim: {
      de: 'Nicht von gedüngtem Feld (Beit HaZevalim)',
      mekor: 'Menachot 8:3, 8:6',
    },
    shelachin: {
      de: 'Nicht von bewässertem Feld (Beit HaShlachin)',
      mekor: 'Menachot 8:3, 8:6',
    },
    zaruaa: { de: 'Nicht von Baum mit Saat dazwischen', mekor: 'Menachot 8:3' },
    katit: {
      de: 'Erste Pressung, gestoßen (Katit) – für Menorah',
      mekor: 'Menachot 8:4–5',
    },
    metok: {
      de: 'Nicht süß, nicht geräuchert, nicht gekocht',
      mekor: 'Menachot 8:7',
    },
    dalit: {
      de: 'Nicht von Dalit (Rankenrebe), sondern von Bodenrebe aus bearbeitetem Weinberg',
      mekor: 'Menachot 8:7; 86b',
    },
    nesech: { de: 'Kein Yayin Nesech / Stam Yeinam', mekor: 'Avoda Zara 29b' },
  },
  hinweise: [
    'Alle Korbanot dürfen aus Eretz Yisrael und Chutz LaAretz, Chadash und Yashan kommen – außer Omer und Shtei HaLechem (nur Chadash & Eretz) – Menachot 8:1.',
    'Der Gizbar prüft den Wein mit dem Kana (Rohr) beim Fass – Menachot 8:7 (prüfen).',
    "Shevi'it-Früchte für Korbanot: Psak einholen (vgl. Shekalim 4:1 / Sukka 39a – prüfen).",
    "Ma'aser-Zyklus: Jahre 1, 2, 4, 5 → Ma'aser Sheni; 3, 6 → Ma'aser Ani; 7 → Shemita (Rambam Ma'aser Sheni 1:1).",
  ],
};

/* ---------- Hekdesh, Arachin, Pidyonot ---------- */
DATA.hekdesh = {
  arachin: [
    { von: 0.083, bis: 5, m: 5, w: 3 },
    { von: 5, bis: 20, m: 20, w: 10 },
    { von: 20, bis: 60, m: 50, w: 30 },
    { von: 60, bis: 999, m: 15, w: 10 },
  ],
  arachinMekor: 'Vayikra 27:3–7; Arachin 4:4 – Werte in Shekel HaKodesh (Sela). Unter 1 Monat: kein Erech',
  regeln: [
    'Arachin und Stam Hekdesh → Bedek HaBayit (Rambam Arachin 1:1; Shekalim 4:6 – prüfen).',
    'Pidyon von Hekdesh: Wert + Chomesh (¼ des Werts = ⅕ der Summe) für den Bringer selbst – Vayikra 27:13–19.',
    "Me'ila: Keren + Chomesh + Korban Asham Me'ilot (mind. 2 Sela'im) – Vayikra 5:15–16; Me'ila 5:1.",
    "Pidyon HaBen: 5 Sela'im an den Kohen (nicht Hekdesh) – Bamidbar 18:16; Bechorot 8:7.",
    'Petter Chamor: Auslösung mit einem Lamm (Seh) an den Kohen – Shemot 13:13; Bechorot 1:7.',
    'Dal BeErech: Armer gibt nach Vermögen (mind. 1 Sela) – Arachin 4:1.',
  ],
};

/* ---------- Wasser & Tahara ---------- */
DATA.tahara = {
  arten: [
    {
      id: 'mei_chatat',
      de: 'Kiddush Mei Chatat (Wasser + Efer)',
      mekor: 'Bamidbar 19:17; Para 6',
    },
    {
      id: 'hazaya',
      de: 'Hazaya mit Ezov (Tag 3 & 7)',
      mekor: 'Bamidbar 19:18–19; Para 12',
    },
    { id: 'para', de: 'Sereifat Para Aduma', mekor: 'Bamidbar 19; Para 3' },
    {
      id: 'mikveh',
      de: "Mikveh-Prüfung (40 Se'a)",
      mekor: 'Mikvaot 1:7; Eruvin 4b',
    },
    {
      id: 'kiyor',
      de: 'Kiyor füllen / Mukhni (Nacht: Wasser absenken)',
      mekor: 'Yoma 3:10; Zevachim 20a',
    },
    {
      id: 'tevilat_kelim',
      de: 'Tevilat Kelim nach dem Regel',
      mekor: 'Chagiga 3:8',
    },
    {
      id: 'ama',
      de: 'Ama / Wasserzufuhr (Ein Eitam)',
      mekor: 'Middot 3:2; Yoma 31a',
    },
    {
      id: 'tevila_kg',
      de: 'Tevilot des KG am YK (Beit HaParva)',
      mekor: 'Yoma 3:3; Middot 5:3',
    },
  ],
  regeln: [
    'Efer der Para Aduma wird in 3 Teile geteilt: am Chel, am Har HaMishcha, unter den Mishmerot – Para 3:11.',
    'Bisher 9 Parot Adumot; die 10. durch Melech HaMashiach – Para 3:5; Rambam Para Aduma 3:4.',
    'Jeder Eintritt in die Azara zur Avoda erfordert Tevila, auch bei Tahara – Yoma 3:3.',
    'Kiddush Yadayim veRaglayim aus dem Kiyor; 12 Hähne (Ben Katin) – Shemot 30:19–21; Yoma 37a.',
    'Wasser im Kli Sharet über Nacht wird pasul → Mukhni senkt den Kiyor in den Brunnen – Yoma 37a; Zevachim 20a.',
    "Beit HaTevila unter dem Beit HaMoked für Ba'al Keri – Tamid 1:1; Middot 1:9.",
  ],
};

/* ---------- Bauwerk, Lishkot, Instandhaltung ---------- */
DATA.bau = {
  lishkot: [
    {
      n: 'Lishkat HaMelach',
      ort: 'Azara Nord',
      f: 'Salz für alle Korbanot',
      mekor: 'Middot 5:3',
    },
    {
      n: 'Lishkat HaParva',
      ort: 'Azara Nord',
      f: 'Salzen der Häute; auf dem Dach Tevila des KG am YK',
      mekor: 'Middot 5:3',
    },
    {
      n: 'Lishkat HaMedichin',
      ort: 'Azara Nord',
      f: 'Waschen der Kravayim',
      mekor: 'Middot 5:3',
    },
    {
      n: 'Lishkat HaGazit',
      ort: 'Azara Süd',
      f: 'Sanhedrin Gedola; Payisot',
      mekor: 'Middot 5:4; Yoma 25a',
    },
    {
      n: 'Lishkat HaGola',
      ort: 'Azara Süd',
      f: 'Brunnen mit Galgal – Wasser für die Azara',
      mekor: 'Middot 5:4',
    },
    {
      n: 'Lishkat HaEtzim (Azara)',
      ort: 'Azara Süd',
      f: 'Funktion umstritten; Abba Shaul: Lishka des Kohen Gadol',
      mekor: 'Middot 5:4 – prüfen',
    },
    {
      n: 'Lishkat HaNezirim',
      ort: 'Ezrat Nashim SO',
      f: 'Kochen der Shelamim der Nezirim; Haar unter den Topf',
      mekor: 'Middot 2:5',
    },
    {
      n: 'Lishkat HaEtzim',
      ort: 'Ezrat Nashim NO',
      f: "Holzprüfung durch Ba'alei Mumim",
      mekor: 'Middot 2:5',
    },
    {
      n: "Lishkat HaMetzora'im",
      ort: 'Ezrat Nashim NW',
      f: "Tevila der Metzora'im",
      mekor: 'Middot 2:5',
    },
    {
      n: 'Lishkat Beit Shemanya',
      ort: 'Ezrat Nashim SW',
      f: 'Wein und Öl (Abba Shaul)',
      mekor: 'Middot 2:5',
    },
    {
      n: 'Beit HaMoked',
      ort: 'Nordseite',
      f: 'Feuerraum, Nachtlager der Kohanim; 4 Lishkot',
      mekor: 'Middot 1:6–8; Tamid 1:1',
    },
    {
      n: "Lishkat HaTla'im",
      ort: 'Beit HaMoked',
      f: 'Geprüfte Lämmer für den Tamid',
      mekor: 'Middot 1:6',
    },
    {
      n: 'Lishkat Osei Lechem HaPanim',
      ort: 'Beit HaMoked',
      f: 'Beit Garmo',
      mekor: 'Middot 1:6',
    },
    {
      n: "Lishka der Avnei Mizbe'ach",
      ort: 'Beit HaMoked',
      f: "Genizah der Steine (Chashmona'im)",
      mekor: 'Middot 1:6',
    },
    {
      n: 'Lishkat Pinchas HaMalbish',
      ort: "Sha'ar Nikanor",
      f: 'Bigdei Kehuna',
      mekor: 'Middot 1:4',
    },
    {
      n: 'Lishkat Osei Chavitin',
      ort: "Sha'ar Nikanor",
      f: 'Minchat Chavitin',
      mekor: 'Middot 1:4',
    },
    {
      n: 'Lishkat Parhedrin',
      ort: '—',
      f: '7 Tage Perishut des KG',
      mekor: 'Yoma 1:1',
    },
    {
      n: 'Beit Avtinas',
      ort: 'Oberstock',
      f: 'Ketoret-Herstellung; Wachposten',
      mekor: 'Yoma 1:5; Middot 1:1',
    },
    {
      n: 'Lishkat HaShekalim',
      ort: '—',
      f: 'Kuppot der Terumat HaLishka',
      mekor: 'Shekalim 3:2',
    },
    {
      n: "Lishkat Chasha'im / HaKelim",
      ort: '—',
      f: 'Verdeckte Tzedaka; gespendete Kelim',
      mekor: 'Shekalim 5:6',
    },
    {
      n: 'Beit HaMitbechayim',
      ort: 'Nördlich des Altars',
      f: "24 Taba'ot, Haken, Schlachttische",
      mekor: 'Middot 3:5',
    },
  ],
  wartung: [
    {
      objekt: "Mizbe'ach",
      arbeit: 'Sid (Kalken) – vor Pesach und vor Sukkot',
      intervall: '2× jährlich',
      mekor: 'Middot 3:4',
    },
    {
      objekt: 'Heichal',
      arbeit: 'Sid – vor Pesach',
      intervall: '1× jährlich',
      mekor: 'Middot 3:4',
    },
    {
      objekt: "Mizbe'ach",
      arbeit: 'Mapa (nach Rebbi jeden Erev Shabbat) wegen Blut',
      intervall: 'wöchentlich',
      mekor: 'Middot 3:4',
    },
    {
      objekt: 'Altarsteine',
      arbeit: 'Prüfung auf Sprünge – kein Eisen',
      intervall: 'laufend',
      mekor: 'Middot 3:4; Shemot 20:22',
    },
    {
      objekt: 'Parochet',
      arbeit: 'Neuanfertigung',
      intervall: '2× jährlich',
      mekor: 'Shekalim 8:5',
    },
    {
      objekt: 'Kelim',
      arbeit: 'Tevila nach jedem Regel; Menorah & Shulchan',
      intervall: '3× jährlich',
      mekor: 'Chagiga 3:8',
    },
    {
      objekt: 'Kiyor / Mukhni',
      arbeit: 'Mechanik, 12 Hähne',
      intervall: 'laufend',
      mekor: 'Yoma 3:10',
    },
    {
      objekt: 'Kodesh HaKodashim',
      arbeit: 'Reparatur nur aus Teivot (Kästen) von oben',
      intervall: 'bei Bedarf',
      mekor: 'Middot 4:5',
    },
    {
      objekt: 'Kelei Sharet',
      arbeit: 'Inventur: 93 Kelim für den täglichen Dienst',
      intervall: 'monatlich',
      mekor: 'Tamid 3:4',
    },
    {
      objekt: 'Har HaBayit',
      arbeit: 'Kontrolle der Wachen (Ish Har HaBayit)',
      intervall: 'nachts',
      mekor: 'Middot 1:2',
    },
  ],
};

/* ---------- Zusätzliche Kalendertermine ---------- */
function festExtra(h, iso, L) {
  for (const k of DATA.holz.kurbanEtzim) if (h.month === k.m && h.day === k.d) L(`Kurban Etzim: ${k.he}`, 'etzim');
  if (h.month === 'Av' && h.day === 15) L("Ende Holzschlag (Ta'anit 31a)", 'etzim');
  if (h.month === 'Sivan' && h.day === 6) L('Bikkurim: ab heute bringen & lesen', 'bikkurim');
  if (h.month === 'Tishri' && h.day === 15) L('Bikkurim: ab heute ohne Mikra', 'bikkurim');
  if (h.month === 'Kislev' && h.day === 24) L('Bikkurim: letzter Tag (bis Chanukka)', 'bikkurim');
  if ((h.month === 'Nisan' && h.day === 14) || (h.month === 'Tishri' && h.day === 14))
    L("Sid HaMizbe'ach (Middot 3:4)", 'bau');
  if (
    (h.month === 'Nisan' && h.day === 22) ||
    (h.month === 'Sivan' && h.day === 7) ||
    (h.month === 'Tishri' && h.day === 23)
  )
    L('Tevilat Kelim nach dem Regel (Chagiga 3:8)', 'tahara');
  if (h.month === 'Elul' && h.day === 1) L("Rosh HaShana LeMa'aser Behema (R. Meir)", 'maaser');
  if (h.month === 'Shevat' && h.day === 15) L("Rosh HaShana LaIlan (Orla, Ma'asrot)", 'maaser');
  if (h.month === 'Nisan' && h.day === 1) L('Rosh HaShana LaRegalim & für Korbanot Tzibur', 'trumah');
}

/* =====================================================================
   core.js – Kalender, Berechnungen, Datenhaltung
   ===================================================================== */

export { DATA, festExtra };
