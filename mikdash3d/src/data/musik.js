// Welche Lieder gehören zu welcher Handlung? Die Lieder selbst liegen in acht Sammlungen auf derselben
// Domain und werden von dort abgespielt; lieder.js (erzeugt mit werkzeuge/lieder.mjs) hält Titel und Dateinamen.
// Kennung: Sammlung:Signatur. G = Ge'ulla & Mikdasch, N = Nigunei HaMo'adim, K = Korbanot baMikdash, S = Niggun,
// A–D = Shirei Torah u-Nevi'im, Teil A bis D (Lieder zu den Paraschijot, Jehoschua, Schoftim, Schmuel).
// Wort ohne Doppelpunkt = Ausschnitt aus stellen.js: Die langen Paraschalieder beginnen dort beim passenden Vers.
import { DATA } from './stammdaten.js';
import { STELLEN } from './stellen.js';
const li = (s) => s.split(' ');

/** Dienste nach ihrem Titel im Tagesplan. Reihenfolge zählt: Jom Kippur steht vor den Alltagsdiensten. */
export const DIENSTE = [
  // Jom Kippur (Joma 1–7)
  [/Wachbleiben, Lernen/, li('G:SED-57')], // Absonderung; »er wandte sich ab und weinte« (Joma 1:5)
  [/^Tevila 1$/, li('G:SED-58 N:RSH-11')], // danach Goldgewänder und Tamid (Joma 3:4)
  [/^Tevila 2$/, li('N:MSH-10 G:SED-58')], // weiße Gewänder (Joma 3:6)
  [/^Musaf des Tages/, li('G:SED-66 N:KIP-10')], // Stier und sieben Lämmer am Morgen (Rambam, Awodat Jom HaKippurim 4:1)
  [/^Tevila 3$/, li('N:KIP-08 N:KIP-09 N:KIP-13')], // danach die Widder und das Tamid des Nachmittags (Joma 7:3; Rambam 4:2)
  [/^Tevila 4$/, li('G:SED-58')], // Kaf und Machta werden herausgeholt (Joma 7:4)
  [/^Tevila 5$/, li('G:SED-58 G:SED-18 G:SED-19 licht')], // danach Ketoret und Lampen, dann das Geleit (Joma 7:4)
  [/Goral über/, li('G:SED-60 N:KIP-02')],
  [/Vidui 2 über Par/, li('N:RSH-12 G:SED-59 N:KIP-01')],
  [/Ketoret lifnai/, li('G:SED-61 N:KIP-03 G:SED-64')],
  [/Dam HaPar/, li('G:SED-62')],
  [/Shechitat Se'ir laShem/, li('N:KIP-04 G:SED-62')],
  [/auf die Parochet/, li('S:NIG-57 G:SED-62')],
  [/Vidui 3|laAzazel/, li('G:SED-63 N:KIP-05')],
  // Er liest »Acharei Mot« und »Ach beAsor« (Emor); »uveAsor« (Pinchas) sagt er auswendig; dann acht Berachot (Joma 7:1)
  [
    /Kriat HaTorah/,
    li(
      'G:SED-65 N:KIP-06 acharei beasor uveasor G:SED-22 G:SED-23 G:SED-24 G:SED-25 G:SED-26 G:SED-27 G:SED-28 G:SED-29',
    ),
  ],
  // Morgendienst (Tamid 1–7)
  [/^Nachtwache/, li('N:MSH-16 N:MSH-17 N:MSH-24')],
  [/Payis 1/, li('G:SED-34 N:MSH-08')],
  [/Kiddush Yadayim/, li('G:SED-01 G:SED-02 G:SED-03 deschen')],
  [/Ma'aracha Gedola/, li('G:SED-04 G:SED-35')],
  [/^Payis 2/, li('N:MSH-08 G:SED-34')],
  [/Bringen des Tamid/, li('K:NIG-06')],
  [/Barkai/, li('N:MSH-07')], // der zuständige Vorsteher schickt zum Ausschauen (Tamid 3:2)
  [/Dishun Mizbe'ach HaPnimi/, li('G:SED-40 G:SED-36 G:SED-14')],
  [/Shechitat HaTamid/, li('G:SED-05 G:SED-06 G:SED-07 G:SED-08')],
  [/Hatavat 2 Nerot/, li('G:SED-14 G:SED-39')],
  [/Kriat Shma/, li('G:SED-09 G:SED-10 G:SED-11')],
  [/^Payis 3/, li('G:SED-34 N:MSH-08')],
  [/^Haktarat Ketoret/, li('G:SED-13 K:NIG-22 S:NIG-56')],
  [/Birkat Kohanim auf/, li('G:SED-12 birkat')],
  [/Ha'ala'at Evarim/, li('G:SED-15 G:SED-38 G:SED-37 G:SED-16')],
  [/Shir shel Yom/, li('G:SED-41 N:MSH-13 G:SED-46 N:MSH-14')],
  // Feste und besondere Zeiten
  [/Korban Pesach · Gruppe 1/, li('G:SED-49 G:SED-50 K:NIG-10')],
  [/Korban Pesach · Gruppe 2/, li('G:SED-50 K:NIG-10')],
  [/Korban Pesach · Gruppe 3/, li('G:SED-50 G:SED-51 pessach')],
  [/Korban Pesach Sheni/, li('G:SED-50 K:NIG-10')],
  [/Ketzirat HaOmer/, li('G:SED-53')],
  [/^Omer · Zubereitung/, li('K:NIG-19 G:SED-53')],
  [/Minchat HaOmer/, li('K:NIG-19 G:SED-53')],
  [/Keves HaOmer/, li('K:NIG-19')],
  [/^Korbanot der Shtei/, li('K:NIG-135 K:NIG-134 K:NIG-20')], // Bock, Mehl und Wein zu den Broten
  [/^Shtei HaLechem/, li('K:NIG-132 K:NIG-136 K:NIG-20')],
  [/^Backen der/, li('K:NIG-20')],
  [/^Bikkurim/, li('K:NIG-137 bikkurim')],
  [/Nisuch HaMayim/, li('G:SED-68 N:SUK-08')],
  [/^Millui HeChavit/, li('G:SED-68 N:SUK-08')],
  [/^Arava/, li('G:SED-69 N:SUK-09')],
  [/Simchat Beit HaSho/, li('G:SED-71')],
  [/^Erev Shabbat ·/, li('G:SED-46')], // die sechs Töne am Rüsttag (Sukka 5:5)
  [/^Musafim/, []], // je nach Tag, siehe TAGE
  [/^Tekiat Schofar/, li('G:SED-55 N:RSH-07 G:SED-56 N:RSH-08 N:RSH-09 N:RSH-10')],
  [/Lechem HaPanim/, li('G:SED-20 K:NIG-21 S:NIG-54 haazinu')],
  [/Mishmar-Wechsel/, li('G:SED-44 G:SED-21 N:MSH-22')],
  // Tagsüber und Abend
  [/Korbanot Yachid · Olat/, li('K:NIG-11 N:SUK-11 K:NIG-02 K:NIG-01 B:DEV-04')],
  [/Korbanot Yachid/, li('K:NIG-01 K:NIG-02 K:NIG-03 K:NIG-04 K:NIG-05 K:NIG-16 A:WAJ-01')],
  [/Lishkot & Werk/, li('N:MSH-19 N:MSH-20 N:MSH-18')],
  [/^Tamid · Nachmittag/, li('G:SED-17 G:SED-30 G:SED-31 G:SED-32')],
  [/^Darbringung · Nachmittag/, li('G:SED-39 G:SED-38')],
  [/Ketoret & Menora · Abend/, li('G:SED-18 G:SED-19 licht')],
  [/Tore & Nachtwachen/, li('N:MSH-15 N:MSH-16 N:MSH-24')],
  [/Shekalim · Sammlung/, li('schekel N:MSH-06 G:SED-77')],
  [/Terumat HaLishka/, li('G:SED-77')],
  [/Kurban Etzim/, li('G:SED-35')],
  [/Kalkpflege/, li('S:NIG-52')],
  [/Kelim · Tevila/, li('G:HIL-47 G:HIL-49')],
];

/** Lieder, die nur an bestimmten Tagen vor den Alltagsliedern stehen: [Festkennung, Dienst, Lieder, Bedingung]. */
export const TAGE = [
  // »Das Häufigere geht vor«: Musaf Schabbat vor Rosch Chodesch, Rosch Chodesch vor Rosch HaSchana (Sewachim 10:1)
  ['shabbat', /^Musafim/, li('G:SED-43')],
  ['rc', /^Musafim/, li('G:SED-45')],
  ['rh', /^Musafim/, li('G:SED-45')],
  ['rh', /Shechitat HaTamid/, li('N:RSH-01')],
  ['rh', /^Haktarat Ketoret/, li('N:RSH-03')],
  ['rh', /^Tamid · Nachmittag/, li('N:RSH-02')],
  ['rh', /^Musafim/, li('G:SED-54 N:RSH-04 N:RSH-05 N:NIG-01 N:RSH-06')],
  ['sukkot', /Shechitat HaTamid/, li('N:SUK-01')],
  ['sukkot', /^Tamid · Nachmittag/, li('N:SUK-02')],
  ['sukkot', /^Musafim/, li('N:SUK-03'), (h) => h.day === 15],
  ['sukkot', /^Musafim/, li('N:SUK-04'), (h) => h.day > 15],
  ['sukkot', /^Musafim/, li('G:SED-67 N:SUK-05 N:SUK-06 N:SUK-07 N:SUK-11')],
  ['sukkot', /^Arava/, li('N:SMT-07'), (h) => h.day === 21], // »Schönheit dir, Altar« beim Abschied (Sukka 4:5)
  ['sa', /Shechitat HaTamid/, li('N:SMT-01')],
  ['sa', /^Musafim/, li('N:SMT-02 G:SED-72 N:SMT-03 N:SMT-04 N:SMT-06 B:DEV-11')],
  // Lieder der Levi'im am Schabbat (Rosch HaSchana 31a; Rambam, Temidin 6:9): zum Musaf ein Teil von Haasinu,
  // zum Tamid des Nachmittags das Schilfmeerlied, »Mi chamocha« und das Brunnenlied im Wochenwechsel.
  ['shabbat', /^Musafim/, li('haazinu')],
  ['shabbat', /^Darbringung · Nachmittag/, li('schira brunnen')],
  ['pesach', /^Musafim/, li('G:SED-52')],
  ['shavuot', /^Musafim/, li('K:NIG-133 K:NIG-134 K:NIG-135 dibrot')],
];
/** Die achtzehn Tage mit ganzem Hallel (Arachin 10a–b): acht Tage Sukkot, acht Chanukka, erster Tag Pesach, Schawuot. */
const hallel = (fest, h) =>
  fest.code.some((c) => ['sukkot', 'sa', 'chanukka', 'chanukah', 'shavuot'].includes(c)) ||
  (h.month === 'Nisan' && h.day === 15);

const SCHAAR = 'N:MSH-15';
/** Ansichten außerhalb des Tagesdienstes. nah = das Lied handelt davon; sonst schreibt die Leiste »Thematisch zu«. */
export const ANSICHTEN = {
  bikkurim: { nah: true, titel: 'Bikkurim-Reise', lieder: li('K:NIG-137 bikkurim G:HIL-51 K:NIG-11') },
  land: {
    nah: true,
    titel: 'Eretz Jisrael und die Erbteile der Stämme',
    lieder: li('C:JEH-08 grenzen A:WAJ-09 S:NIG-07'),
  },
  moon: { nah: true, titel: 'Heiligung des Neumonds', lieder: li('G:SED-47 monat G:SED-45') },
  para: { nah: true, titel: 'Para Aduma', lieder: li('G:SED-74 para G:HIL-48 G:HIL-22') },
  pidyon: { nah: true, titel: 'Pidjon HaBen', lieder: li('K:NIG-37 pidjon') },
  firstborn: { nah: true, titel: 'Erstgeburt', lieder: li('K:NIG-08 K:NIG-38 bechor') },
  tithes: {
    nah: true,
    titel: 'Teruma und Zehnte',
    lieder: li('K:NIG-32 G:HIL-50 K:NIG-33 G:HIL-33 teruma maaser widduj'),
  },
  tiere: { nah: true, titel: 'Zehnter vom Vieh', lieder: li('K:NIG-09') },
  refuge: { nah: true, titel: 'Ir Miklat · Zufluchtsstädte', lieder: li('C:JEH-11 miklat') }, // Jehoschua 20; Bamidbar 35
  eglah: { nah: true, titel: 'Egla Arufa', lieder: li('egla') }, // Devarim 21:1–9, siebte Alija
};
/** Kammern, Tore und Orte in der Innenansicht. */
export const RAEUME = {
  heichal: li('S:NIG-55 S:NIG-54 S:NIG-56 kelim'),
  inner: li('S:NIG-61 S:NIG-58 S:NIG-60'),
  ulam: li('G:SED-12'),
  altar: li('S:NIG-52 G:SED-04 tenne'),
  water: li('G:SED-01 S:NIG-53'),
  slaughter: li('G:SED-05'),
  moked: li('N:MSH-17'),
  animals: li('K:NIG-06'),
  bread: li('G:SED-20 S:NIG-54'),
  descent: li('S:NIG-14 G:HIL-49'),
  immersion: li('S:NIG-14 G:HIL-49'),
  roofbath: li('G:SED-58'),
  gazit: li('N:MSH-12 G:SED-34 gericht'),
  gola: li('N:MSH-19'),
  azaraWood: li('N:MSH-19'),
  salt: li('N:MSH-19'),
  parvah: li('N:MSH-19'),
  washing: li('N:MSH-19'),
  women: li('N:MSH-20 G:SED-71'),
  nazir: li('K:NIG-15 nasir N:MSH-20'),
  woodroom: li('G:SED-35 N:MSH-20'),
  metzora: li('G:SED-76 metzora N:MSH-20'),
  oils: li('N:MSH-20'),
  instruments: li('N:MSH-18 N:MSH-14'),
  levi: li('N:MSH-13 G:SED-41 G:KLCH-11'),
  nicanor: li('G:KLCH-13 G:SED-75 sota G:SED-76 metzora'),
  pinchas: li('N:MSH-11 N:MSH-09 bgadim'),
  chavitin: li('G:SED-37'),
  nitzotz: li('N:MSH-16'),
  parhedrin: li('G:SED-57'),
  avtinas: li('K:NIG-22 G:SED-13 ketoret'),
  shekalim: li('schekel G:SED-77 N:MSH-06'),
  vessels: li('kelim N:MSH-19 G:HIL-13'),
  outerCouncil: li('A:SCHEM-06 S:NIG-34'),
  library: li('S:NIG-37'),
  scribeHouse: li('S:NIG-32'),
  pilgrimHouse: li('K:NIG-11'),
  pilgrimWay: li('S:NIG-07 K:NIG-11'),
  shiloach: li('G:SED-68 N:SUK-08'),
  gihon: li('G:HIL-05'),
  kidron: li('oelberg'), // David geht über den Kidron den Ölberg hinauf (2. Schmuel 15:23, 30)
  olives: li('G:SED-74 oelberg para'),
  city_wall: li('zion G:KIB-08'),
  city_reuven: li('G:KLCH-01'),
  city_yehuda: li('G:KLCH-12'),
  city_levi: li('G:KLCH-11'),
  city_yosef: li('G:KLCH-08'),
  city_binyamin: li('G:KLCH-05'),
  city_dan: li('G:KLCH-02'),
  city_shimon: li('G:KLCH-04'),
  city_yissachar: li('G:KLCH-07'),
  city_zevulun: li('G:KLCH-06'),
  city_gad: li('G:KLCH-03'),
  city_asher: li('G:KLCH-09'),
  city_naftali: li('G:KLCH-10'),
  royalAudience: li('G:KIB-04 D:SHMB-03'),
  royalStudy: li('koenig G:KIB-06'),
  royalCourt: li('mischpat G:KIB-04 G:KIB-05'),
  royalTerrace: li('G:KIB-05'),
};
for (const t of ['outer_east', 'outer_north', 'outer_south', 'inner_east', 'inner_north', 'inner_south'])
  RAEUME['ez_' + t] = [SCHAAR, 'G:KIB-07'];

/** Lieder zu einem Dienst an einem bestimmten Tag. plan: Tagesplan mit heb und fest. */
export function liederZumDienst(titel, plan) {
  const l = [];
  for (const [code, regel, lieder, wenn] of TAGE)
    if (plan.fest.code.includes(code) && regel.test(titel) && (!wenn || wenn(plan.heb))) l.push(...lieder);
  l.push(...(DIENSTE.find(([regel]) => regel.test(titel))?.[1] || []));
  if (/Shir shel Yom/.test(titel) && hallel(plan.fest, plan.heb)) l.push('G:SED-48');
  // Ha-Asinu: am Schabbat singt der Chor nur den Abschnitt der Woche (HaSIW LaCh)
  const woche = DATA.shirMusafShabbat.teile.indexOf(plan.haazinu) + 1;
  return [...new Set(l)].map((id) => (id === 'haazinu' ? id + (woche || 1) : id));
}
/** Alle verwendeten Lieder, für Katalog und Prüfung */
export const alleLieder = () => [
  ...new Set(
    [
      ...DIENSTE.flatMap((d) => d[1]),
      ...TAGE.flatMap((t) => t[2]),
      'G:SED-48',
      ...Object.values(ANSICHTEN).flatMap((a) => a.lieder),
      ...Object.values(RAEUME).flat(),
    ]
      .map((id) => (id === 'haazinu' ? 'haazinu1' : id))
      .map((id) => STELLEN[id]?.[0] || id),
  ),
];
