// Die Dienste des Kohen Gadol an Jom Kippur in der Reihenfolge von Rambam, Awodat Jom HaKippurim 4:1–2 (nach Joma 3–7).
// Die Reihenfolge ist belegt, die Uhrzeiten sind ANNAHME. Fest steht: das Tamid ab dem Morgengrauen (Joma 3:1), die Lesung erst,
// wenn der Bock die Wüste erreicht hat (6:8, drei Mil, etwa eine Stunde nach dem Aufbruch), das Tamid des Nachmittags nach
// sechseinhalb Tagesstunden (Pessachim 5:1), alles vor der Nacht.
const TAGE = [
  // [Stunden nach Sonnenaufgang, Titel, Ort, Beschreibung, Quelle]
  [-1.15, 'Tevila 1', 'altar', 'Tevila 1 – Bigdei Zahav: Tamid shel Shachar, Ketoret, Nerot', 'Yoma 3:1–5; Rambam 4:1'],
  [0.05, 'Musaf des Tages · Par und sieben Kevasim', 'altar', 'Musaf des Tages – Bigdei Zahav: Par und sieben Kevasim als Ola, dazu Mincha und Wein', 'Bamidbar 29:7–11; Rambam 4:1'], // prettier-ignore
  [2.95, 'Tevila 2', 'roofbath', 'Tevila 2 – Bigdei Lavan: Vidui 1 über Par (sich & Haus)', 'Yoma 3:6–8; Rambam 4:1'],
  [3.35, "Goral über die 2 Se'irim (Kalpi, Ostrita/Gold)", 'altar', "Goral über die 2 Se'irim (Kalpi, Ostrita/Gold)", 'Yoma 3:9; 4:1–2; Rambam 3:1–4'], // prettier-ignore
  [3.5, 'Vidui 2 über Par (Kohanim), Shechitat HaPar', 'altar', 'Vidui 2 über Par (Kohanim), Shechitat HaPar', 'Yoma 4:2–3; Rambam 4:1'], // prettier-ignore
  [3.8, 'Ketoret lifnai veLifnim (Melo Chofnav), Gebet im Heichal', 'inner', 'Ketoret lifnai veLifnim (Melo Chofnav), Gebet im Heichal', 'Yoma 4:3–5:1; Rambam 4:1'], // prettier-ignore
  [4.42, "Haza'at Dam HaPar (1 nach oben, 7 nach unten) vor dem Aron/Even Shtiya", 'inner', "Haza'at Dam HaPar (1 nach oben, 7 nach unten) vor dem Aron/Even Shtiya", 'Yoma 5:3; Rambam 3:5; 4:2'], // prettier-ignore
  [4.78, "Shechitat Se'ir laShem, Haza'at Dam lifnai veLifnim", 'inner', "Shechitat Se'ir laShem, Haza'at Dam lifnai veLifnim", 'Yoma 5:4; Rambam 4:2'], // prettier-ignore
  [5.15, "Haza'ot auf die Parochet, dann Mizbe'ach HaZahav", 'heichal', "Haza'ot auf die Parochet, dann Mizbe'ach HaZahav", 'Yoma 5:4–6; Rambam 3:5–6; 4:2'], // prettier-ignore
  [5.62, "Vidui 3 über Se'ir laAzazel", 'altar', "Vidui 3 über Se'ir laAzazel – Shilu'ach ins Midbar (Ish Iti); danach Emurim von Par und Se'ir, ihr Fleisch zum Beit HaDeshen", 'Yoma 6:2–8; Rambam 3:7; 4:2'], // prettier-ignore
  [6.63, "Kriat HaTorah (Acharei Mot, Be'asor) in Ezrat Nashim", 'women', "Kriat HaTorah (Acharei Mot, Be'asor) in Ezrat Nashim", 'Yoma 6:8; 7:1–2; Rambam 3:8–11'], // prettier-ignore
  [7.27, 'Tevila 3', 'roofbath', "Tevila 3 – Bigdei Zahav: Se'ir HaMusaf, Eilo, Eil HaAm, Emurim, Tamid shel Bein HaArbayim", 'Yoma 7:3; Rambam 4:2'], // prettier-ignore
  [9.95, 'Tevila 4', 'roofbath', 'Tevila 4 – Bigdei Lavan: Herausnahme Kaf & Machta', 'Yoma 7:4; Rambam 4:2'],
  [
    10.6,
    'Tevila 5',
    'roofbath',
    'Tevila 5 – Bigdei Zahav: Ketoret shel Bein HaArbayim, Nerot; Geleit nach Hause',
    'Yoma 7:4; Rambam 4:2',
  ],
];
/** Von diesem Dienst an reicht der Tag bis zum Ende: So viele Stunden nach Sonnenaufgang braucht der Plan einen Tag von zwölf. */
const LANG = 12.1;
/** [{ h, title, site, desc, source }] von der Nacht an; an kürzeren Tagen rückt alles nach dem Morgen gleichmäßig zusammen. */
export function kippurtag(auf, unter) {
  const k = Math.min(1, (unter - auf) / LANG);
  return [
    {
      h: 3,
      title: 'Nacht: Wachbleiben, Lernen mit Zekenim (Yoma 1:6–7)',
      site: 'moked',
      desc: 'Nacht: Wachbleiben, Lernen mit Zekenim (Yoma 1:6–7)',
      source: 'Yoma 1:6–7',
    },
    ...TAGE.map(([h, title, site, desc, source]) => ({
      h: auf + (h > 0 ? h * k : h),
      title,
      site,
      desc,
      source: source.replace('Rambam ', 'Rambam Avodat Yom HaKippurim '),
    })),
  ];
}
