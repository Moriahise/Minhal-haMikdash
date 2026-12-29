// Von wo aus man zu Fuß einem Dienst zusieht: so nah, dass man die Handelnden erkennt, und nie mit dem Misbeach oder
// einer Mauer dazwischen. Wechselt der Dienst den Ort, wechselt auch der Platz. Die Zeiten folgen den Handlungen in
// mikdash/tageslauf.js und festlauf.js; das Gegenstück für die freie Kamera ist betrachten/dienstblicke.js.
/** Platz [x, y, Blickrichtung, Neigung]: von [x, y] nach [zx, zy] */
const zu = (x, y, zx, zy, neige = 0) => [x, y, Math.atan2(zx - x, zy - y), neige];

const KOMMEN = zu(131, 125, 160, 130), // die Kohanim kommen aus ihrer Kammer im Südosten
  KIJOR = zu(136, 119, 125, 106),
  VORUEBER = zu(139, 119, 131.5, 100), // zwischen Kijor und Rampe: wer dort sammelt oder vorbeigeht
  RAMPE = zu(171, 118, 149, 97, 0.16), // Rampe und Feuer
  RING_FRUEH = zu(148, 46, 137, 37, -0.08),
  RING_ABEND = zu(148, 46, 160, 37, -0.08),
  // An den Ecken seitlich, sonst steht der Kohen vor seinem eigenen Wurf.
  ECKE_NO = zu(159, 45, 165.5, 59.5),
  ECKE_SW = zu(120, 84, 131.5, 95, -0.3),
  NORDEN = zu(152, 45, 147, 22), // Haken, Tische und die Reihe der Träger
  TOR = zu(123, 50, 130, 78), // zwischen Ulam und Misbeach
  INNEN = zu(92, 64, 78, 71),
  MENORA = zu(69, 68.5, 76.8, 74.2), // alle sieben Arme, dahinter auf dem Stein der Kohen; links das Tor, durch das er kommt
  SCHULCHAN = zu(88, 70, 77, 61),
  PAR = zu(142, 45, 132, 57), // Jom Kippur: der Stier zwischen Ulam und Misbeach
  SEIRIM = zu(150, 38, 164, 48), // Jom Kippur: die zwei Böcke
  ABSATZ = zu(127.4, 89, 121.6, 80.6, 0.08), // Jom Kippur: der vierte Absatz vor dem Heichal, wo man das Blut rührt
  HAUSTOR = zu(127, 55, 108, 68, 0.2), // zwischen Ulam und Misbeach, das große Tor im Blick
  DACHBAD = zu(157, 31, 165, 3),
  PARWA = zu(156, 40, 156, 2, 0.4), // hinauf zur Öffnung über dem Dach der Lischkat HaParwa
  WASSERTOR = zu(127.6, 107, 122, 135, 0.62), // hinauf zum Bad über dem Wassertor (Joma 19a)
  ZUR_GASIT = zu(170, 124, 148, 130),
  HOLZ = zu(290, 33, 300, 20),
  GASIT = zu(170.2, 137.6, 176, 146),
  WAND = zu(181, 368, 190, 381),
  /** Am Rand der Straße vom Schiloach, den Heraufkommenden zugewandt */
  AN_DER_STRASSE = (y) => zu(196, y - 14, 190, y + 14, -0.12),
  SCHALEN = zu(124, 112, 138, 90, 0.2), // die silbernen Schalen oben an der Südwestecke
  SCHWINGEN = zu(173.6, 66.6, 169.4, 73, -0.08),
  LESUNG = zu(167.4, 77.4, 169.8, 85, -0.06);

/** [Titelanfang, Platz, danach…]; »danach« ist [Sekunden nach Beginn, Platz]. */
const PLAETZE = [
  [/^Nachtwache/, zu(138, -92, 113, -101), [12, zu(138, -96, 150, -108)]],
  [
    /^Vor Tagesanbruch/,
    zu(38, -10, 26, -8),
    [10, zu(66, 15, 44, 6)],
    [32, zu(141, 15, 105, 6)],
    [66, zu(157, 20, 170, 35)],
    [90, zu(155, 52, 170, 48)],
    [186, GASIT],
  ],
  [/Terumat HaDeshen/, KOMMEN, [18, KIJOR], [42, VORUEBER], [64, RAMPE]],
  [/^Sidur Ma'aracha/, RAMPE],
  [/^(Ha'ala'at|Darbringung|Musafim)/, KOMMEN, [18, RAMPE]],
  [/^(Payis|Kriat Shma)/, ZUR_GASIT, [11, GASIT]],
  [/^'Barkai'/, zu(81, 26, 81, 0, 0.3)],
  [/^Bringen des Tamid/, zu(142, 124, 118, 122)],
  [/^Dishun/, KOMMEN, [16, TOR], [50, MENORA]],
  [/^Shechitat HaTamid/, RING_FRUEH, [41, ECKE_NO], [62, ECKE_SW], [97, NORDEN]],
  [/^Tamid · Nachmittag/, RING_ABEND, [28, ECKE_NO], [47, ECKE_SW], [82, NORDEN]],
  [/^Hatavat 2/, NORDEN, [50, MENORA], [250, NORDEN]],
  [/^Haktarat Ketoret/, KOMMEN, [18, VORUEBER], [48, TOR], [67, INNEN]],
  [/^Ketoret (?!lifnai)/, KOMMEN, [18, RAMPE], [42, KOMMEN], [56, VORUEBER], [70, TOR], [90, INNEN]],
  [/^Birkat Kohanim/, zu(131, 98, 115, 70, 0.08)],
  [/Shir shel Yom/, zu(181, 88, 174, 67.5)],
  [/^Korbanot Yachid/, zu(131, 31, 106, 9), [32, zu(152, 45, 139, 34)]],
  [/^Lechem HaPanim/, KOMMEN, [22, VORUEBER], [33, TOR], [58, SCHULCHAN], [112, TOR]],
  [/^Mishmar/, zu(133, 31, 117, 14), [70, zu(127, 113, 112, 126)]],
  // Sukkot: am Teich, dann am Wassertor und unten an der Südwestecke; an der Arawa, wo sie hereinkommen, und im Nordosten
  [/^Nisuch HaMayim · Schabbat/, zu(130, 120, 121, 131), [18, SCHALEN]],
  [/^Nisuch HaMayim/, zu(184, 1734, 172, 1741, -0.1), [48, AN_DER_STRASSE(1560)], [120, AN_DER_STRASSE(1200)], [240, AN_DER_STRASSE(850)], [360, AN_DER_STRASSE(500)], [468, zu(186.2, 391.6, 199, 425, -0.3)], [507, zu(200, 356, 192, 366)], [737, zu(130, 120, 124, 131)], [783, SCHALEN]], // prettier-ignore
  [/^Millui HeChavit/, zu(184, 1734, 172, 1741, -0.1), [66, AN_DER_STRASSE(1560)], [140, AN_DER_STRASSE(1200)], [270, AN_DER_STRASSE(850)], [400, AN_DER_STRASSE(500)], [520, zu(186.2, 391.6, 199, 425, -0.3)], [562, zu(200, 356, 192, 366)], [800, zu(130, 120, 121, 132)]], // prettier-ignore
  [/^Arava/, zu(139, 119, 126, 130), [30, zu(125, 109, 131, 85)], [92, zu(179, 46, 165, 63)]],
  [/^Erev Shabbat ·/, zu(-72, 354, -103, 388, 0.7)],
  [/^Simchat/, zu(285, 67.5, 200, 67.5)],
  // Rosch HaSchana: unter dem Volk, von unten zu den dreien auf der obersten Stufe
  [/^Tekiat Schofar/, zu(214, 72, 201, 67.5, 0.24)],
  [/^Lishkot/, zu(268, 60, 225, 62), [42, HOLZ]],
  [/^Kurban Etzim/, zu(268, 60, 225, 62), [42, HOLZ], [205, zu(284, 54, 299, 45)]],
  [/^Ketzirat HaOmer/, zu(598, 214, 588.5, 207, -0.05)],
  [
    /^Omer · Zubereitung/,
    zu(173.5, 124, 165, 118, -0.08),
    [118, zu(172, 108, 164, 109, -0.1)],
    [170, zu(175, 104, 165, 97, -0.1)],
  ],
  [
    /^Minchat HaOmer/,
    zu(174, 82, 169.5, 75.5, -0.1),
    [92, zu(124, 100, 132, 95, -0.08)],
    [118, zu(128.5, 113, 137, 106.5, -0.1)],
    [150, RAMPE],
  ],
  [/^Keves HaOmer/, RING_FRUEH, [78, ECKE_NO], [108, NORDEN], [240, RAMPE]],
  [/^Korbanot der Shtei/, RING_FRUEH, [140, NORDEN], [470, RAMPE]],
  // Schawuot: neben der Tenufa, dann zu den Lämmern in den Norden und zur zweiten Tenufa zurück
  [/^Shtei HaLechem/, SCHWINGEN, [110, RING_FRUEH], [205, NORDEN], [290, SCHWINGEN]],
  [
    /^Backen der/,
    zu(54, -39, 57, -31, -0.1),
    [118, zu(47.5, -36, 48, -30.4, -0.12)],
    [214, zu(45.9, -11.2, 48.6, -7.2, -0.12)],
  ],
  // Mit dem Zug: draußen vor dem Chulda-Tor, auf dem Har HaBajit, dann bei der Lesung und neben dem Altar
  [
    /^Bikkurim/,
    zu(193.8, 390, 189, 409, -0.42),
    [44, zu(196, 352, 188, 368)],
    [110, zu(375, 172, 366, 196)],
    [228, zu(300, 60, 325, 67)],
    [280, LESUNG],
  ],
  [/^Korban Pesach/, zu(166, 46, 146, 34, -0.06)],
  [/^Mizbe'ach · Kalk/, zu(175, 86, 166, 68)],
  [/^Terumat HaLishka/, KOMMEN, [18, zu(115, 118, 101, 126)]],
  // Die Spender gehen vom Chulda-Tor bis zu den Schofarot; man geht mit den ersten mit.
  [/^Shekalim/, WAND, [100, zu(372, 160, 364, 200)], [215, zu(292, 60, 325, 67)], [300, zu(209, 56, 197, 44)]],
  [
    /^Kelim · Tevila/,
    zu(118, 124, 100, 134),
    [20, zu(16, 112, 30, 129)],
    [36, zu(14, 22, 6, 60)],
    [76, zu(38, -10, 30, -6)],
  ],
  [/^Tore & Nachtwachen/, WAND],
  // Jom Kippur. Hinter die Parochet führt kein Platz; man bleibt im Heichal, bis der Kohen Gadol herauskommt.
  [/^Nacht: Wachbleiben/, zu(123, 111, 114, 122)],
  // Wenn er im Innersten räuchert, verlässt das Volk den Heichal, und beim Räuchern und Sprengen im Heichal auch den Platz zwischen Ulam und Misbeach
  // (Wajikra 16:17; Joma 44a; Rambam, Awodat Jom HaKippurim 4:2). Darum steht hier niemand im Haus.
  [/^Tevila 1/, WASSERTOR, [50, VORUEBER], [64, RING_FRUEH], [112, ECKE_NO], [143, ECKE_SW], [180, RAMPE], [222, VORUEBER], [376, RAMPE], [426, ECKE_SW]], // prettier-ignore
  [/^Musaf des Tages/, RING_FRUEH, [38, ECKE_NO], [70, ECKE_SW], [98, NORDEN], [890, RAMPE], [1060, ECKE_SW]],
  [/^Tevila 2/, DACHBAD, [8, PARWA], [56, DACHBAD], [84, PAR]],
  [/^Goral/, SEIRIM],
  [/^Vidui 2/, PAR, [82, ABSATZ]],
  [/^Ketoret lifnai/, RAMPE, [80, ABSATZ], [134, HAUSTOR]],
  [/^Haza'at Dam HaPar/, ABSATZ, [12, HAUSTOR]],
  [/^Shechitat Se'ir/, SEIRIM, [42, HAUSTOR]],
  [/^Haza'ot auf die Parochet/, VORUEBER],
  [/^Vidui 3/, SEIRIM, [110, PAR]],
  [/^Kriat HaTorah/, zu(246, 75, 228, 66)],
  [/^Tevila 3/, DACHBAD, [8, PARWA], [56, DACHBAD], [84, RING_FRUEH], [148, RAMPE], [286, NORDEN], [620, RAMPE], [694, ECKE_SW], [742, RING_ABEND], [792, ECKE_NO], [823, ECKE_SW], [850, NORDEN], [986, RAMPE], [1036, ECKE_SW]], // prettier-ignore
  [/^Tevila 4/, DACHBAD, [8, PARWA], [56, DACHBAD], [84, HAUSTOR], [232, VORUEBER]],
  [/^Tevila 5/, DACHBAD, [8, PARWA], [56, DACHBAD], [84, RAMPE], [168, VORUEBER], [396, zu(236, 76, 206, 67.5, 0.1)]],
];
const zeile = (e) => {
  const titel = (e?.title ?? '').replace(/[’‘`]/g, "'") + (e?.schabbat ? ' · Schabbat' : '');
  return PLAETZE.find(([muster]) => muster.test(titel));
};
/** Plätze eines Dienstes: [{ ab: Sekunden, platz }] */
export function plaetze(e) {
  const [, erster = RAMPE, ...danach] = zeile(e) ?? [];
  return [{ ab: 0, platz: erster }, ...danach.map(([ab, platz]) => ({ ab, platz }))];
}
/** Hat dieser Dienst einen eigenen Platz? (für die Prüfung) */
export const hatPlatz = (e) => !!zeile(e);
/** Alle Plätze (für die Prüfung) */
export const ALLE_PLAETZE = PLAETZE.flatMap(([muster, erster, ...danach]) =>
  [erster, ...danach.map(([, platz]) => platz)].map((platz) => [String(muster), ...platz]),
);
