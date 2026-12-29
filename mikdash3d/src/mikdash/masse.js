// Maße des Mikdash in Ellen (1 Einheit = 1 Elle, 6 Tefachim). x = Osten, y = Süden, z = Höhe.
// Nullpunkt: Nordwestecke der Asara innen; z = 0 ist die Schwelle des Osttors des Tempelbergs.
// Grundlage: Mischna Middot; Höhen und Nord-Süd-Kette nach Rambam, Hilchot Beit HaBechira 5–6.
const T = 1 / 6; // Tefach

export const ASARA = { x0: 0, x1: 187, y0: 0, y1: 135, mitte: 67.5 }; // Middot 5:1
export const HOEHE = {
  osttor: 0,
  nashim: 6,
  jisrael: 13.5,
  kohanim: 16,
  heichal: 22,
}; // Rambam 6:1–5
export const WAND = 5; // Mauerdicke der Höfe: Modellannahme
export const NASHIM = { x0: 192, x1: 327, y0: 0, y1: 135 }; // 135 × 135, Middot 2:5
export const BERG = { x0: -100, x1: 400, y0: -115, y1: 385 }; // 500 × 500, Middot 2:1
// Dreizehn Spendenbehälter im Heiligtum (Schekalim 6:1, 6:5); die Plätze in der Ezrat Naschim sind Modellannahme
export const SCHOFAROT = Array.from({ length: 13 }, (_, i) =>
  i < 7 ? [205 + i * 2.6, 41.1] : [206.3 + (i - 7) * 2.6, 93.9],
);

// West–Ost-Kette der Asara (Middot 5:1; Rambam 5:12)
export const KETTE_WO = [
  ['hinter dem Kapporet', 11],
  ['Heichal samt Ulam', 100],
  ['zwischen Ulam und Altar', 22],
  ['Altar', 32],
  ['Hof der Kohanim', 11],
  ['Hof Jisraels', 11],
];
// Nord–Süd-Kette (Middot 5:2; Rambam 5:13–15), von Norden
export const KETTE_NS = [
  ['Mauer bis Zwergsäulen', 8],
  ['Schlachthaus', 12.5],
  ['Tische', 8],
  ['Ringe', 24],
  ['Ringe bis Altar', 8],
  ['Altar', 32],
  ['Rampe am Boden', 30],
  ['Rampe bis Südmauer', 12.5],
];
// Heichal, West–Ost (Middot 4:7)
export const HEICHAL_WO = [
  ['Mauer des Ta', 5],
  ['Ta', 6],
  ['Mauer des Heichal', 6],
  ['Kodesch HaKodaschim', 20],
  ['Traksin (zwei Parochot)', 1],
  ['Heichal innen', 40],
  ['Mauer des Heichal', 6],
  ['Ulam', 11],
  ['Mauer des Ulam', 5],
];
// Heichal, Nord–Süd (Middot 4:7)
export const HEICHAL_NS = [
  ['Mauer der Mesiba', 5],
  ['Mesiba', 3],
  ['Mauer des Ta', 5],
  ['Ta', 6],
  ['Mauer des Heichal', 6],
  ['Heichal innen', 20],
  ['Mauer des Heichal', 6],
  ['Ta', 6],
  ['Mauer des Ta', 5],
  ['Raum für den Wasserablauf', 3],
  ['Mauer', 5],
];
// Höhe des Heichal (Middot 4:6)
export const HEICHAL_H = [
  ['Otem (Unterbau)', 6],
  ['Mauer', 40],
  ['Kijur', 1],
  ['Beit Dilfa', 2],
  ['Decke', 1],
  ['Maasiwa', 1],
  ['Alija (Obergemach)', 40],
  ['Kijur', 1],
  ['Beit Dilfa', 2],
  ['Decke', 1],
  ['Maasiwa', 1],
  ['Maake (Brüstung)', 3],
  ['Kale Orew', 1],
];
export const summe = (k) => k.reduce((a, b) => a + b[1], 0);
function stelle(kette, anfang, name, nr = 0) {
  let p = anfang,
    n = 0;
  for (const [k, w] of kette) {
    if (k === name && n++ === nr) return [p, p + w];
    p += w;
  }
  throw Error('Maß fehlt: ' + name);
}
const HX = 11;
export const HEICHAL = {
  x0: HX,
  x1: HX + summe(HEICHAL_WO),
  hinten: [ASARA.mitte - 35, ASARA.mitte + 35], // hinten 70 breit
  vorn: [ASARA.mitte - 50, ASARA.mitte + 50], // Ulam 100 breit
  innen: [ASARA.mitte - 10, ASARA.mitte + 10],
  kodaschim: stelle(HEICHAL_WO, HX, 'Kodesch HaKodaschim'),
  traksin: stelle(HEICHAL_WO, HX, 'Traksin (zwei Parochot)'),
  kodesch: stelle(HEICHAL_WO, HX, 'Heichal innen'),
  torwand: stelle(HEICHAL_WO, HX, 'Mauer des Heichal', 1),
  ulam: stelle(HEICHAL_WO, HX, 'Ulam'),
  ulamwand: stelle(HEICHAL_WO, HX, 'Mauer des Ulam'),
  boden: HOEHE.heichal,
  dach: HOEHE.kohanim + 100,
};
// Mizbeach (Middot 3:1; Rambam 2:5–13): 58 Tefachim hoch
export const ALTAR = {
  x0: 133,
  x1: 165,
  y0: 60.5,
  y1: 92.5,
  z: HOEHE.kohanim,
  jesod: 5 * T,
  sowew: 35 * T,
  maaracha: 53 * T,
  hoerner: 58 * T,
  faden: 29 * T, // Chut haSikra in der Mitte der Höhe
  einzug: 5 * T,
  rampe: { x0: 141, x1: 157, y1: 122.5 }, // 32 lang, 16 breit (Middot 3:3)
};
/**
 * Der Kanal (Amma) durch den Hof, eine Elle breit: Blut und Wein kommen hinein und laufen zum Bach Kidron (Middot 3:2;
 * Joma 5:6). Verlauf, Tiefe und die Stelle des Austritts an der Ostmauer sind Annahme.
 */
export const AMMA = { x: 131.1, y: 127.6, breit: 1, tief: 1.7 };
export const KIDRON = { y: 118 };
/**
 * Beit HaMoked (Middot 1:6–9): großer Kuppelraum an der Nordmauer, vier Kammern darin, »wie Schlafkammern, die sich zu
 * einem Saal öffnen, zwei im Heiligen und zwei im Profanen«. Die Quellen nennen keine Maße: alle Zahlen sind Annahme.
 */
export const MOKED = {
  innen: [19, 51, -26.2, -2, HOEHE.kohanim + 28], // x, y, Höhe: So weit reicht der Feuerschein, bis an die Torflügel in den Laibungen
  x0: 17,
  x1: 53,
  y0: -27,
  y1: -5,
  wand: 2,
  z: HOEHE.kohanim,
  h: 16, // bis zur Decke
  saal: [26, 44], // dazwischen, x; die Trennwände sind eine Elle dick und stehen außen daran
  grenze: -15, // y: nördlich davon profan, südlich heilig; »Köpfe von Mosaiksteinen trennen«
  tueren: [-20.5, -9], // y der Kammertüren
  tuer: { b: 3.6, h: 8 },
  tor: { x: 35, b: 7, h: 12 }, // zum Chel
  feuer: [35, -19.5],
  waerme: [19.95, -16.45], // zweites Feuer, beim Tauchbad
  tafel: [31, -17], // Marmortafel von einer Elle mit Ring (Middot 1:9), im profanen Teil, denn darauf schläft einer
  // »Mit Stufen aus Stein umgeben«: [x0, x1, y0, y1, Höhe über dem Boden]
  stufen: [
    [26, 30, -25, -22.4, 0.5],
    [26, 30, -25, -23.7, 1],
    [40, 44, -25, -22.4, 0.5],
    [40, 44, -25, -23.7, 1],
    [26, 28.6, -18, -15.5, 0.5],
    [26, 27.3, -18, -15.5, 1],
    [41.4, 44, -18, -15.5, 0.5],
    [42.7, 44, -18, -15.5, 1],
  ],
  // Abstieg zum Tauchbad in der nordwestlichen Kammer: Stufen von einer halben Elle nach Westen hinab, dann der Gang
  abstieg: { x0: 19, x1: 24, y0: -25, y1: -22.6, n: 7 },
};
/**
 * Die sechs Kammern der Asara (Middot 5:3–4) stehen auf jeder Seite zu dritt unter einem Dach, östlich von Wassertor und Tor
 * HaNizoz. Tiefe von der inneren Mauerflucht nach außen; die Quellen nennen keine Maße. Gründe für die Lage: kammern.js.
 */
export const REIHE = { x0: 134.7, x1: 183, tief: 19 };
/** Lischkat HaKelim (Tamid 3:4) zwischen Erstlings- und Wassertor: Lage und Maß sind Annahme. */
export const KELIM = { x0: 91, x1: 109, tief: 16 };
// Tore: 20 hoch, 10 breit (Middot 2:3)
export const TOR = { b: 10, h: 20 };
export const TORE_SUED = [
  ['delek', 'Schaar HaDelek · Brennholztor', 40],
  ['bechorot', 'Schaar HaBechorot · Erstlingstor', 80],
  ['majim', 'Schaar HaMajim · Wassertor', 122],
];
export const TORE_NORD = [
  ['moked', 'Schaar Beit HaMoked', 35],
  ['korban', 'Schaar HaKorban', 80],
  ['nizoz', 'Schaar HaNizoz', 122],
];
// Stufen des Ulam (Middot 3:6 nach Bartenura): 12 Stufen je ½ Elle hoch, Auftritte von unten nach oben
export const ULAMSTUFEN = [1, 1, 1, 3, 1, 1, 3, 1, 1, 1, 1, 4];
/** Bodenhöhe außerhalb der Höfe: Der Berg steigt von Osten nach Westen (Modell: 10 Ellen). */
export function bergboden(x) {
  return Math.max(0, Math.min(10, ((338 - x) / 150) * 10));
}
// Kidrontal im Osten, Ölberg gegenüber, Gehinnom im Süden – nur die Lage, keine Vermessung
export function talhoehe(x, y) {
  const dx = Math.max(BERG.x0 - x, 0, x - BERG.x1),
    dy = Math.max(BERG.y0 - y, 0, y - BERG.y1),
    d = Math.hypot(dx, dy),
    g = (t) => t * t * (3 - 2 * t),
    s = (a, b, v) => g(Math.max(0, Math.min(1, (v - a) / (b - a))));
  const ost = s(0, 160, x - BERG.x1),
    sued = s(0, 220, y - BERG.y1),
    west = s(0, 200, BERG.x0 - x),
    nord = s(0, 200, BERG.y0 - y);
  let z = -8 - 52 * ost - 30 * sued - 14 * west * (1 - s(150, 420, BERG.x0 - x)) - 4 * nord;
  z += 128 * s(210, 520, x - BERG.x1) * (0.82 + 0.18 * Math.cos((y - 120) / 260));
  z += d > 20 ? 3 * Math.sin(x * 0.021) * Math.cos(y * 0.017) + 1.6 * Math.sin(x * 0.051 + y * 0.043) : 0;
  // Nach Süden fällt das Land bis zum Schiloach; das Tal, durch das die Straße führt, am tiefsten, die Hügel zu beiden Seiten weniger
  const G = STRASSE,
    neben = Math.max(G.tal[0] - x, 0, x - G.tal[1]),
    grund = G.oben - G.gefaelle * Math.max(0, y - G.y0); // Sohle dieses Tals
  z += (grund - G.oben) * (1 - 0.4 * s(0, 420, neben));
  const imTal = (1 - s(0, 60, neben)) * s(BERG.y1 + 5, G.y0, y),
    [px0, px1, py0, py1] = SCHILOACH.platz,
    weg = Math.hypot(Math.max(px0 - x, 0, x - px1), Math.max(py0 - y, 0, y - py1));
  z += (grund - z) * imTal;
  return z + (SCHILOACH.z - z) * (1 - s(0, 30, weg)); // Um den Teich ist der Boden eben.
}
/**
 * Die Straße vom Schiloach hinauf zum Berg, in Stufen gepflastert: zwei Stufen, dann ein langer Absatz, und so fort, sechzehn
 * Ellen breit. Reste davon liegen im Stadttal, vom Teich bis an die Mauer des Berges. Dort sind es etwa 630 Meter und rund
 * hundert Meter Höhe; die Elle zu 48 Zentimetern gerechnet, sind das die Maße hier. ANNAHME: Sie führt gerade nach Süden, und die
 * Stadt ringsum fehlt noch. tal = von x bis x ist der Grund des Tals eben.
 */
export const STRASSE = {
  x0: 182,
  x1: 198,
  y0: 440,
  y1: 1700,
  oben: -16,
  gefaelle: 184 / 1260,
  tritt: 1.1,
  tal: [45, 235],
};
const PAAR = 1 / STRASSE.gefaelle; // Länge von zwei Stufen samt Absatz
/** Höhe der Straße, wo sie liegt: Jede Stufe ist eine halbe Elle hoch. */
export function strassenhoehe(y) {
  const G = STRASSE,
    n = Math.max(0, Math.ceil((G.y1 - y) / PAAR - 1e-9)), // so viele Paare liegen noch vor einem
    rest = G.y1 - (n - 1) * PAAR - y; // von der Unterkante dieses Paares herauf
  return SCHILOACH.z + n - (rest <= G.tritt ? 0.5 : 0);
}
/** Vor den Chulda-Toren führen 52 Stufen hinab, je eine halbe Elle hoch (Middot 2:3), mit kurzen und langen Tritten im Wechsel. */
export const CHULDATREPPE = {
  stufen: 52,
  y0: BERG.y1 + 8.5,
  y1: STRASSE.y0,
  halb: 30,
  paar: (STRASSE.y0 - BERG.y1 - 8.5) / 26,
};
/** Höhe auf der Treppe vor dem Chulda-Tor, dessen Mitte bei x liegt */
export const chuldahoehe = (x, y) =>
  bergboden(x) - ((bergboden(x) - STRASSE.oben) * chuldastufen(y)) / CHULDATREPPE.stufen;
/** So viele dieser Stufen ist man an dieser Stelle schon hinabgestiegen */
export function chuldastufen(y) {
  const { y0, paar, stufen } = CHULDATREPPE,
    t = y - y0;
  if (t <= 0) return 0;
  const n = Math.floor(t / paar);
  return Math.min(stufen, 2 * n + (t - n * paar > paar / 4 ? 2 : 1));
}
/**
 * Der Teich Schiloach südlich des Berges: Hier füllt man an Sukkot den goldenen Krug (Sukka 4:9). Dreimal fünf Stufen führen im
 * Norden, Osten und Süden hinab, dazwischen liegen Absätze; so fand man sie, die Seite über 140 Ellen lang. Im Westen tritt das
 * Wasser der Gichonquelle aus (II Könige 20:20; II Chronik 32:30). ANNAHME: Umriss, Wasserstand und der Ort auf zwei Dutzend Ellen.
 */
export const SCHILOACH = { x0: 64, x1: 207, y0: 1722, y1: 1800, z: -200, tritt: 1.2, stufen: 5, laeufe: 3, absatz: 4, hoch: 0.5, tief: 8.6, wasser: 5.2, platz: [50, 230, 1700, 1820] }; // prettier-ignore
/** Tiefe unter dem Platz ringsum, oder null, wo kein Becken ist */
export function schiloachtiefe(x, y) {
  const S = SCHILOACH;
  if (x < S.x0 || x > S.x1 || y < S.y0 || y > S.y1) return null;
  const lang = S.stufen * S.tritt + S.absatz,
    innen = Math.min(S.x1 - x, y - S.y0, S.y1 - y),
    lauf = Math.floor(innen / lang);
  if (lauf >= S.laeufe) return S.tief;
  return (lauf * S.stufen + Math.min(S.stufen, Math.floor((innen - lauf * lang) / S.tritt) + 1)) * S.hoch;
}
/** Wo jemand das Wasser schöpft: auf dem zweiten Absatz, eine Handbreit über dem Wasserspiegel */
export const SCHOEPFORT = [172, 1741];
/** Die Südwestecke der Mauer des Berges, hoch über der Stadt: »Zum Haus der Tekia« (Inschrift; Josephus, Bell. 4,9,12) */
export const TEKIAHAUS = { x: BERG.x0 - 3, y: BERG.y1 + 3, z: 45, turm: BERG.y1 - 42 };

/** Höhe des gezeichneten Talbodens: Er besteht aus Dreiecken über einem Netz von 30 Ellen. */
export function talboden(x, y) {
  const x0 = -640 + 30 * Math.floor((x + 640) / 30),
    y0 = -640 + 30 * Math.floor((y + 640) / 30),
    [u, v] = [(x - x0) / 30, (y - y0) / 30],
    [a, b, c, d] = [talhoehe(x0, y0), talhoehe(x0, y0 + 30), talhoehe(x0 + 30, y0 + 30), talhoehe(x0 + 30, y0)];
  return v >= u ? a + (b - a) * v + (c - b) * u : a + (d - a) * u + (c - d) * v;
}
/** Standhöhe an jedem Ort des Modells, für Figuren und Wege. */
export function standhoehe(x, y) {
  if (x > BERG.x1 + 10) return talboden(x, y); // jenseits der Ostmauer
  if (y > BERG.y1 + 6) {
    const T = CHULDATREPPE,
      G = STRASSE,
      tor = [110, 190].find((t) => Math.abs(x - t) <= T.halb);
    if (tor && y <= T.y1) return Math.max(talboden(x, y), chuldahoehe(tor, y));
    if (x >= G.x0 && x <= G.x1 && y <= G.y1) return y < G.y0 ? G.oben : strassenhoehe(y);
    const becken = schiloachtiefe(x, y);
    return becken === null ? talboden(x, y) : SCHILOACH.z - becken;
  }
  if (x > MOKED.x0 && x < MOKED.x1 && y > MOKED.y0 && y < 0) return MOKED.z;
  if (Math.abs(x - MOKED.tor.x) < 9 && y <= MOKED.y0 && y > MOKED.y0 - 6)
    return Math.max(bergboden(x), MOKED.z - Math.ceil((MOKED.y0 - y) / 0.5) * 0.5); // zwölf Stufen zum Chel
  const inY = y >= ASARA.y0 && y <= ASARA.y1,
    aussen = Math.max(ASARA.y0 - y, y - ASARA.y1); // so weit jenseits der inneren Mauerflucht
  if (aussen > 0 && x > REIHE.x0 && x < REIHE.x1 && aussen < REIHE.tief) return HOEHE.kohanim;
  if (aussen > 0 && y > 0 && x > KELIM.x0 && x < KELIM.x1 && aussen < KELIM.tief) return HOEHE.kohanim;
  if (inY && x >= 0 && x <= 187) {
    const A = ALTAR,
      R = A.rampe;
    if (x >= HEICHAL.torwand[0] && x < HEICHAL.x1 && y > HEICHAL.vorn[0] && y < HEICHAL.vorn[1]) return HOEHE.heichal;
    if (x >= HEICHAL.kodesch[0] && x < HEICHAL.x1 && y > HEICHAL.innen[0] && y < HEICHAL.innen[1]) return HOEHE.heichal;
    if (x >= R.x0 && x <= R.x1 && y > 90.83 && y <= R.y1) return A.z + ((R.y1 - y) / (R.y1 - 90.83)) * A.maaracha;
    if (x >= A.x0 && x <= A.x1 && y >= A.y0 && y <= A.y1) {
      const rand = Math.min(x - A.x0, A.x1 - x, y - A.y0, A.y1 - y);
      return A.z + (rand > 1.6 ? A.maaracha : rand > 0.8 ? A.sowew : A.jesod);
    }
    if (x > HEICHAL.x1 && x < 130 && Math.abs(y - ASARA.mitte) < 30) {
      let p = 130,
        z = HOEHE.kohanim;
      for (const t of ULAMSTUFEN) {
        z += 0.5;
        if (x >= p - t) return z;
        p -= t;
      }
    }
    if (x > 176) return HOEHE.jisrael;
    if (x > 175) return 14.5;
    if (x > 173.6) return 15;
    if (x > 172.2) return 15.5;
    return HOEHE.kohanim;
  }
  if (inY && x > 187 && x < NASHIM.x1 + WAND) {
    const r = Math.hypot(x - 192, y - ASARA.mitte);
    if (x <= 192) return HOEHE.jisrael;
    if (r < 17.5) return Math.max(HOEHE.nashim, HOEHE.jisrael - Math.max(0, Math.ceil((r - 10) / 0.5)) * 0.5);
    return HOEHE.nashim;
  }
  if (inY && x >= 332 && x < 338) return HOEHE.nashim - Math.ceil((x - 332) / 0.5) * 0.5;
  // Stufen vor den Nord- und Südtoren
  for (const [liste, richtung, kante] of [
    [TORE_NORD, -1, -5],
    [TORE_SUED, 1, 140],
  ])
    for (const [, , tx] of liste)
      if (Math.abs(x - tx) < 9) {
        const d = (y - kante) * richtung;
        if (d <= 0 && d > -6) return HOEHE.kohanim;
        if (d > 0 && d < 6) return Math.max(bergboden(x), HOEHE.kohanim - Math.ceil(d / 0.5) * 0.5);
      }
  return bergboden(x);
}

/**
 * Mitte der zwei Löcher »wie zwei feine Nasenlöcher« auf dem Jesod an der südwestlichen Ecke (Middot 3:2): Hier laufen der
 * Rest des Blutes und der tägliche Wein hinab (Rambam, Maasse HaKorbanot 2:1; Bartenura zu Tamid 7:3).
 */
export const LOECHER = [
  [ALTAR.x0 + 0.24, ALTAR.y1 - 0.62],
  [ALTAR.x0 + 0.24, ALTAR.y1 - 0.25],
];
/** Wohin sieht, wer oben den Wein gießt, und wie weit er sich dabei über den Rand beugt (»er beugt sich zum Gießen«, Tamid 7:3) */
export const WEINSTELLE = [...LOECHER[0], ALTAR.z + ALTAR.jesod];
export const WEINPLATZ = [134.4, 88.85];

/**
 * Zwei silberne Schalen neben dem südwestlichen Horn, durchbohrt »wie zwei feine Nasenlöcher«: westlich für das Wasser,
 * östlich für den Wein (Sukka 4:9). Durch ihre »Nase« läuft es auf den Altar und in
 * ein Loch (Raschi, Sukka 48b). Der tägliche Wein wird über den Rand zu den Löchern auf dem Jesod gegossen.
 */
/** Der Holzstoß der großen Maaracha, im Osten auf dem Altar: [x0, y0, x1, y1] (Tamid 2:4). Größe: Annahme */
export const MAARACHA = [153, 70, 162, 79];
export const SCHALEN = {
  // mund = wo die Öffnung des Krugs ist, wenn man selbst gießt: Er neigt sich von der Seite, damit man die Schale sieht
  wasser: { x: 136.15, y: 90.35, stand: [136.0, 89.1], mund: [135.86, 90.3], seite: 1 },
  wein: { x: 136.95, y: 90.35, stand: [137.5, 89.1], mund: [137.24, 90.3], seite: -1 },
  hoch: 1.35, // so hoch über dem Altar ist sie dann
  z: ALTAR.z + ALTAR.maaracha,
  loch: 0.4, // so weit südlich der Schale ist das Loch im Altar
};

/** Die goldenen Leuchter in der Esrat Naschim an Sukkot, fünfzig Ellen hoch, jeder mit vier Schalen und vier Leitern (Sukka 5:2; 52b) */
export const LEUCHTER = [[250, 45], [250, 90]]; // prettier-ignore
/** Eine ihrer Leitern: Abstand ihres Fußes und ihres oberen Endes von der Mitte, Höhe, Zahl der Sprossen; Schale bei schale */
export const LEITER = { unten: 7, oben: 3.9, hoch: 49.4, sprossen: 64, schale: 3.2 };
/** Richtung der Leiter i an einem Leuchter */
export const leiterwinkel = (i) => (i / 4) * 2 * Math.PI + Math.PI / 4;
