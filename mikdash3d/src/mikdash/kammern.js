// Die Kammern der Mischna: was sie sind, wo sie liegen, wie sie gebaut und eingerichtet sind.
//
// baueKammern() beschreibt jede Wand und jedes Gerät nur einmal. bau.js zeichnet daraus das Bild, kern/gelaende.js macht
// daraus Hindernisse und Böden: Was hier einen Namen trägt, hält einen Gehenden auf; ohne Namen ist es nur zu sehen.
//
// Lage der sechs Kammern der Asara (Middot 5:3–4). Überliefert ist, was nebeneinander liegt, nicht wo:
//   · Von Madichin steigt eine Mesiba auf das Dach der Parwa (5:3): Beide stehen Wand an Wand.
//   · Ez liegt »hinter beiden, und das Dach aller drei ist gleich« (5:4): hinter Gola und Gasit (Raschi, Joma 19a), nach
//     Tosafot Jom Tow im Westen von ihnen, »ein Dach für alle drei« (Bartenura).
//   · Die Kammer des Kohen Gadol liegt neben der Tewila auf dem Wassertor (Joma 19a).
//   · Gasit ist »wie eine große Basilika«: im Osten, im Heiligen, das Los; im Westen, im Profanen, sitzt der Älteste;
//     eine Tür ins Heilige, eine ins Profane (Joma 25a).
// Deshalb stehen je drei unter einem Dach, östlich des Wassertors und ihm gegenüber. Alle Maße sind Annahme.
import { ASARA, HEICHAL, HOEHE, KELIM, MOKED, NASHIM, REIHE, WAND, bergboden } from './masse.js';
import { BRONZE, F, GOLDM, HOLZ, KALK, MARMOR, PFLASTER, QUADER, SILBER, STOFF, WASSER } from './stoffe.js';

const M = ASARA.mitte,
  Z = HOEHE.kohanim,
  VORN = 1.5, // Dicke der Wand zum Hof; dahinter ist die Mauer der Asara für den Raum ausgespart
  AUSSEN = 1.2, // Dicke der Außenwände
  DUNKEL = '#17130f',
  GRUND = 5, // Unterbau bis unter das Pflaster des Chel
  { PI, cos, sin, sqrt, abs, max } = Math,
  OST = PI / 2,
  WEST = -PI / 2,
  NORD = PI,
  SUED = 0;

/** Räume der Reihen: x innen, Tür zum Hof [Mitte, Breite, Höhe], Tür zum Chel */
const RAUM = {
  ez: { x: [135.9, 144.2], chel: { id: 'ez-chel', name: 'Tür der Ez-Kammer zum Chel', x: 140.2, b: 3.2, h: 8 } },
  gola: { x: [145, 153.6], tuer: [149.3, 4, 9] },
  gasit: {
    x: [154.4, 181.8],
    tuer: [170.1, 3.6, 10],
    chel: { id: 'gasit-chel', name: 'Tür der Gasit zum Chel', x: 165.9, b: 3.2, h: 10.5 },
  },
  melach: { x: [135.9, 147.6], tuer: [141.4, 4, 9] },
  parwa: { x: [148.4, 163.6], tuer: [156, 4, 9] },
  madichin: { x: [164.4, 181.8], tuer: [170.1, 4, 9] },
};
const HOCH = ['ez', 'gola', 'gasit'],
  NIEDER = ['melach', 'parwa', 'madichin'];
/** Grenze zwischen Heiligem und Profanem in der Gasit: Mitte des Raums (Joma 25a) */
export const GASIT = { grenze: 168.1, rund: [163.2, 9.65], los: [175, 9.65] };
/** Welche drei Kammern im Norden und welche im Süden stehen: Middot 5:3–4 oder Rambam, Beit HaBechira 5:17 */
export const seiten = (kammern) => (kammern === 'rambam' ? { nord: HOCH, sued: NIEDER } : { nord: NIEDER, sued: HOCH });
/** y zu einer Tiefe t hinter der inneren Mauerflucht der Asara */
const tiefe = (nord, t, dt = 0) => (nord ? -(t + dt) : ASARA.y1 + t);
/** Im Norden? Gilt für eine der sechs Kammern */
export const imNorden = (id, kammern) => seiten(kammern).nord.includes(id);

/** Aussparungen in der Nord- oder Südmauer der Asara, damit die Räume bis an die Hofwand reichen: [Mitte, Breite, unten, oben] */
export function kammeroeffnungen(kammern, nord) {
  const ids = seiten(kammern)[nord ? 'nord' : 'sued'],
    h = hoehe(ids),
    aus = ids
      .filter((id) => RAUM[id].tuer)
      // über dem Dach der Parwa offen: Dort hängt an Jom Kippur das Leinentuch (mikwen.js)
      .map((id) => [mitte(RAUM[id].x), breite(RAUM[id].x), Z - 0.3, Z + (id === 'parwa' ? 25 : h)]);
  if (!nord) aus.push([(KELIM.x0 + KELIM.x1) / 2, KELIM.x1 - KELIM.x0 - 2 * AUSSEN, Z - 0.3, Z + 12]);
  return aus;
}
/** Öffnungen der Kammern für die Instrumente in der Ostmauer der Asara (Middot 2:6), von der Ezrat Naschim aus */
export const SCHIR = { y: [47, 88], breite: 8, hoehe: 6.3, x: 179, tuer: [4, 5.6] };
export const schiroeffnungen = () => SCHIR.y.map((y) => [y, SCHIR.breite, HOEHE.nashim, HOEHE.nashim + SCHIR.hoehe]);
const mitte = ([a, b]) => (a + b) / 2,
  breite = ([a, b]) => b - a,
  hoehe = (ids) => (ids === HOCH ? 18 : 15);
const NEBEN = [
  // Pinchas HaMalbisch »rechts«, Osei Chawitin »links« von Nikanor (Middot 1:4; Rambam 5:17). Wer hineingeht, blickt nach
  // Westen: rechts ist der Norden.
  { id: 'pinchas', y0: M - 29, y1: M - 19 },
  { id: 'chawitin', y0: M + 19, y1: M + 29 },
];

// ---------- Verzeichnis ----------
/**
 * Jede Kammer: Name, Text und Stelle für die Tafel; fl = Flächen [x0, x1, y0, y1], auf denen die Tafel erscheint;
 * ort = [x, y, Blick] fürs Hingehen. grund statt ort: warum man nicht hineinkommt; mikwe statt ort: führt zu diesem Tauchbad.
 */
export function kammerliste(kammern = 'mischna') {
  const innen = (id, x0 = RAUM[id].x[0], x1 = RAUM[id].x[1]) => {
      const n = imNorden(id, kammern),
        a = tiefe(n, 0),
        b = tiefe(n, REIHE.tief - AUSSEN);
      return [x0, x1, Math.min(a, b), max(a, b)];
    },
    ort = (id, x, t, zx, zt) => {
      const n = imNorden(id, kammern),
        [y, zy] = [tiefe(n, t), tiefe(n, zt)];
      return [x, y, Math.atan2(zx - x, zy - y)];
    },
    N = NASHIM;
  return [
    {
      id: 'moked-tlaim',
      gruppe: 'Beit HaMoked',
      name: 'Kammer der Lämmer',
      he: 'לִשְׁכַּת הַטְּלָאִים',
      text: 'Nie weniger als sechs geprüfte Lämmer stehen hier für den Tamid bereit (Arachin 2:5). Middot nennt die südwestliche Ecke, Tamid die nordwestliche.',
      stelle: 'Middot 1:6; Tamid 3:3',
      fl: [[19, 25, -14.5, -5]],
      ort: [23.4, -12, SUED - 0.6],
    },
    {
      id: 'moked-panim',
      gruppe: 'Beit HaMoked',
      name: 'Kammer des Lechem HaPanim',
      he: 'לִשְׁכַּת עוֹשֵׂי לֶחֶם הַפָּנִים',
      text: 'Hier bereitete das Haus Garmu das Lechem HaPanim.',
      stelle: 'Middot 1:6; Schekalim 5:1',
      fl: [[45, 51, -14.5, -5]],
      ort: [46.4, -8.6, 2.2],
    },
    {
      id: 'moked-steine',
      gruppe: 'Beit HaMoked',
      name: 'Kammer der Altarsteine',
      he: 'אַבְנֵי הַמִּזְבֵּחַ',
      text: 'Hier verwahrten die Chaschmonaim die Steine des Altars, die die Könige Jawans entweiht hatten. Tamid nennt sie Kammer der Siegel, für die Marken der Nesachim.',
      stelle: 'Middot 1:6; Tamid 3:3; Schekalim 5:3–4',
      fl: [[45, 51, -25, -15.5]],
      ort: [46.4, -18.4, 2.6],
    },
    {
      id: 'moked-bad',
      gruppe: 'Beit HaMoked',
      name: 'Kammer am Abstieg zum Tauchbad',
      he: 'יוֹרְדִים לְבֵית הַטְּבִילָה',
      text: 'Hier steigt man zum Tauchbad hinab, und hier wärmt man sich danach am Feuer. Ist die kleine Tür verschlossen, weiß man: Es ist jemand darin.',
      stelle: 'Middot 1:6; Tamid 1:1',
      fl: [[20.6, 25, -25, -15.5]],
      ort: [23.8, -19.2, -2.3],
    },
    {
      id: 'mesiba-bad',
      gruppe: 'Mikwen',
      name: 'Gang zum Tauchbad',
      he: 'מְסִבָּה הַהוֹלֶכֶת תַּחַת הַבִּירָה',
      text: 'Der Gang führt unter dem Mikdasch hindurch, Lichter zu beiden Seiten; nach Rabbi Elieser ben Jaakow unter dem Chel.',
      mikwe: 'moked',
      stelle: 'Middot 1:9; Tamid 1:1',
      fl: [[19, 20.6, -25, -22.6]],
    },
    {
      id: 'melach',
      gruppe: 'Kammern der Asara',
      name: 'Lischkat HaMelach',
      he: 'לִשְׁכַּת הַמֶּלַח',
      text: 'Hier lag das Salz für die Korbanot: »Auf jedem deiner Korbanot sollst du Salz darbringen« (Wajikra 2:13).',
      stelle: 'Middot 5:3; Rambam, Beit HaBechira 5:17',
      fl: [innen('melach')],
      ort: ort('melach', 141.4, 3, 141.4, 16),
    },
    {
      id: 'parwa',
      gruppe: 'Kammern der Asara',
      name: 'Lischkat HaParwa',
      he: 'לִשְׁכַּת הַפַּרְוָה',
      text: 'Hier salzte man die Häute der Kodaschim. Auf dem Dach lag das Tauchbad des Kohen Gadol für Jom Kippur.',
      stelle: 'Middot 5:3; Joma 3:3',
      fl: [innen('parwa')],
      ort: ort('parwa', 156, 3, 156, 16),
    },
    {
      id: 'madichin',
      gruppe: 'Kammern der Asara',
      name: 'Lischkat HaMadichin',
      he: 'לִשְׁכַּת הַמְּדִיחִין',
      text: 'Hier spülte man die Eingeweide der Kodaschim.',
      stelle: 'Middot 5:3',
      fl: [innen('madichin', 171)],
      ort: ort('madichin', 171.4, 3, 176, 14),
    },
    {
      id: 'mesiba-parwa',
      gruppe: 'Mikwen',
      name: 'Mesiba auf das Dach der Parwa',
      he: 'מְסִבָּה עוֹלָה לְגַג בֵּית הַפַּרְוָה',
      text: 'Eine Wendeltreppe führt aus der Lischkat HaMadichin auf das Dach zum Tauchbad des Kohen Gadol.',
      mikwe: 'parwa',
      stelle: 'Middot 5:3; Joma 3:3',
      fl: [innen('madichin', 164.4, 171)],
    },
    {
      id: 'gola',
      gruppe: 'Kammern der Asara',
      name: 'Lischkat HaGola',
      he: 'לִשְׁכַּת הַגּוֹלָה',
      text: 'Hier war ein fester Brunnen mit einem Rad darüber; von hier kam das Wasser für die ganze Asara.',
      stelle: 'Middot 5:4',
      fl: [innen('gola')],
      ort: ort('gola', 149.3, 3, 149.3, 12),
    },
    {
      id: 'gasit-chol',
      gruppe: 'Kammern der Asara',
      name: 'Lischkat HaGasit · im Profanen',
      he: 'לִשְׁכַּת הַגָּזִית',
      text: 'Hier sitzt der Sanhedrin, einundsiebzig in einem halben Kreis, »damit sie einander sehen«: im Westen, denn im Heiligen sitzen nur Könige aus dem Haus Dawid.',
      stelle: 'Middot 5:4; Joma 25a; Sanhedrin 4:3',
      fl: [innen('gasit', RAUM.gasit.x[0], GASIT.grenze)],
      ort: ort('gasit', 167, 9.65, 158, 9.65),
    },
    {
      id: 'gasit-kodesch',
      gruppe: 'Kammern der Asara',
      name: 'Lischkat HaGasit · im Heiligen',
      he: 'לִשְׁכַּת הַגָּזִית',
      text: 'Die östliche Hälfte ist geheiligt: Hier losen die Kohanim ihre Dienste aus und lesen das Schma.',
      stelle: 'Joma 25a; Tamid 5:1; Rambam, Beit HaBechira 5:17',
      fl: [innen('gasit', GASIT.grenze)],
      ort: ort('gasit', 170.1, 3, 178, 12),
    },
    {
      id: 'ez',
      gruppe: 'Kammern der Asara',
      name: 'Lischkat HaEz · Parhedrin',
      he: 'לִשְׁכַּת הָעֵץ',
      text: 'Rabbi Elieser ben Jaakow: »Ich habe vergessen, wozu sie diente.« Abba Schaul: Es ist die Kammer des Kohen Gadol. Hier wohnt er sieben Tage vor Jom Kippur.',
      stelle: 'Middot 5:4; Joma 1:1; Rambam, Beit HaBechira 5:17',
      fl: [innen('ez')],
      ort: ort('ez', 140.2, 15.6, 139, 6),
    },
    {
      id: 'pinchas',
      gruppe: 'Kammern der Asara',
      name: 'Kammer des Pinchas HaMalbisch',
      he: 'לִשְׁכַּת פִּנְחָס הַמַּלְבִּישׁ',
      text: 'Pinchas ist über die Gewänder gesetzt: Er kleidet die Kohanim zum Dienst und verwahrt die Bigdei Kehuna.',
      stelle: 'Middot 1:4; Schekalim 5:1; Tamid 5:3',
      fl: [[182.6, 187, NEBEN[0].y0, NEBEN[0].y1]],
      ort: [183.4, M - 24, OST],
    },
    {
      id: 'chawitin',
      gruppe: 'Kammern der Asara',
      name: 'Kammer der Osei Chawitin',
      he: 'לִשְׁכַּת עוֹשֵׂי חֲבִתִּין',
      text: 'Hier bereitet man die Chawitin, das tägliche Mehlopfer des Kohen Gadol: halb am Morgen, halb am Nachmittag.',
      stelle: 'Middot 1:4; Tamid 1:3; Menachot 4:5',
      fl: [[182.6, 187, NEBEN[1].y0, NEBEN[1].y1]],
      ort: [183.4, M + 24, OST],
    },
    {
      id: 'kelim',
      gruppe: 'Kammern der Asara',
      name: 'Lischkat HaKelim',
      he: 'לִשְׁכַּת הַכֵּלִים',
      text: 'Von hier holte man jeden Morgen dreiundneunzig silberne und goldene Geräte; so viele stehen hier. Ihr Ort ist nicht überliefert.',
      stelle: 'Tamid 3:4; Schekalim 5:6',
      fl: [[KELIM.x0 + AUSSEN, KELIM.x1 - AUSSEN, ASARA.y1, ASARA.y1 + KELIM.tief - AUSSEN]],
      ort: [100, 138, SUED],
    },
    {
      id: 'nesirim',
      gruppe: 'Ezrat Naschim',
      name: 'Kammer der Nesirim',
      he: 'לִשְׁכַּת הַנְּזִירִים',
      text: 'Hier kochten die Nesirim ihre Schelamim, schoren ihr Haar und legten es unter den Kessel. Die vier Eckkammern waren ohne Dach.',
      stelle: 'Middot 2:5',
      fl: [[N.x1 - 38.6, N.x1, N.y1 - 38.6, N.y1]],
      ort: [292, 104, 0.9],
    },
    {
      id: 'ezim',
      gruppe: 'Ezrat Naschim',
      name: 'Kammer des Holzes',
      he: 'לִשְׁכַּת הָעֵצִים',
      text: 'Kohanim mit einem Makel suchten hier das Holz nach Würmern ab; ein Stück mit einem Wurm ist für den Altar untauglich.',
      stelle: 'Middot 2:5; Schekalim 6:1–2',
      fl: [[N.x1 - 38.6, N.x1, 0, 38.6]],
      ort: [292, 31, 2.4],
    },
    {
      id: 'mezoraim',
      gruppe: 'Ezrat Naschim',
      name: 'Kammer der Mezoraim',
      he: 'לִשְׁכַּת הַמְּצֹרָעִים',
      text: 'Hier taucht der Mezora am achten Tag unter, bevor er in das Tor Nikanor tritt.',
      stelle: 'Middot 2:5; Negaim 14:8',
      fl: [[N.x0, N.x0 + 38.6, 0, 38.6]],
      ort: [227, 31, -2.3],
    },
    {
      id: 'schemanja',
      gruppe: 'Ezrat Naschim',
      name: 'Kammer Beit Schemanja',
      he: 'לִשְׁכַּת בֵּית שְׁמַנְיָה',
      text: 'Rabbi Elieser ben Jaakow: »Ich habe vergessen, wozu sie diente.« Abba Schaul: Hierhin gab man Wein und Öl.',
      stelle: 'Middot 2:5',
      fl: [[N.x0, N.x0 + 38.6, N.y1 - 38.6, N.y1]],
      ort: [227, 104, -0.9],
    },
    ...SCHIR.y.map((y, i) => ({
      id: 'schir-' + (i ? 'sued' : 'nord'),
      gruppe: 'Ezrat Naschim',
      name: `Kammer der Instrumente · ${i ? 'Süden' : 'Norden'}`,
      he: 'לִשְׁכוֹת כְּלֵי הַשִּׁיר',
      text: 'Unter dem Hof Jisraels, zur Ezrat Naschim hin offen: Hier legten die Levi’im Kinnorot, Newalim, Zimbeln und alle Instrumente ab.',
      stelle: 'Middot 2:6; Arachin 2:3–6',
      fl: [[186.9, 192, y - 4, y + 4]],
      ort: [190, y, WEST],
    })),
    {
      id: 'chalifot',
      gruppe: 'Im Haus',
      name: 'Beit HaChalifot',
      he: 'בֵּית הַחֲלִיפוֹת',
      text: 'Der Ulam ragt nach Norden und Süden je fünfzehn Ellen über das Haus hinaus. Dort verwahrte man die Messer.',
      stelle: 'Middot 4:7',
      fl: [
        [HEICHAL.ulam[0], HEICHAL.ulam[1], HEICHAL.vorn[0] + 5, HEICHAL.vorn[0] + 15],
        [HEICHAL.ulam[0], HEICHAL.ulam[1], HEICHAL.vorn[1] - 15, HEICHAL.vorn[1] - 5],
      ],
      ort: [102, 30, NORD],
    },
    {
      id: 'taim',
      gruppe: 'Nicht zu betreten',
      name: 'Ta’im · achtunddreißig Zellen',
      he: 'תָּאִים',
      text: 'Fünfzehn im Norden, fünfzehn im Süden, acht im Westen, in drei Geschossen um das Haus.',
      grund:
        'Die Mischna nennt keinen Zweck; der Weg hinein führt durch das Pförtchen neben dem großen Tor, das vor Tag geöffnet wird. Im Modell sind sie Mauer.',
      stelle: 'Middot 4:2–4',
      fl: [[HEICHAL.torwand[0] - 6, HEICHAL.torwand[0], HEICHAL.innen[0], HEICHAL.innen[0] + 5]],
    },
    {
      id: 'alija',
      gruppe: 'Nicht zu betreten',
      name: 'Alija · das Obergemach des Hauses',
      he: 'עֲלִיָּה',
      text: 'Über Heichal und Kodesch HaKodaschim. Durch Öffnungen im Boden ließ man Handwerker in Kästen hinab, »damit sie ihre Augen nicht am Kodesch HaKodaschim weiden«.',
      grund: 'Man betritt sie nur, um nachzusehen, was das Haus braucht. Das Modell zeigt sie nicht von innen.',
      stelle: 'Middot 4:5; Pessachim 86a',
    },
    {
      id: 'awtinas',
      gruppe: 'Nicht zu betreten',
      name: 'Beit Awtinas',
      he: 'בֵּית אַבְטִינָס',
      text: 'Das Obergemach über dem Wassertor, nach der Familie benannt, die das Ketoret bereitet; junge Kohanim wachen hier nachts. Gestoßen und gemischt wird unten in der Asara.',
      grund: 'Es liegt über dem Tor, durch das man geht. Das Modell kennt an jeder Stelle nur einen Boden.',
      stelle: 'Tamid 1:1; Schekalim 5:1; Joma 19a',
      fl: [[117, 127, 140, 149]],
    },
    {
      id: 'nizoz',
      gruppe: 'Nicht zu betreten',
      name: 'Beit HaNizoz',
      he: 'בֵּית הַנִּיצוֹץ',
      text: 'Eine offene Halle mit einem Obergemach darauf: oben wachen Kohanim, unten Levi’im.',
      grund: 'Das Obergemach liegt über dem Tor, durch das man geht. Das Modell kennt an jeder Stelle nur einen Boden.',
      stelle: 'Middot 1:5; Tamid 1:1',
      fl: [[117, 127, -14, -5]],
    },
    {
      id: 'korban',
      gruppe: 'Nicht zu betreten',
      name: 'Kammer des Korban',
      he: 'לִשְׁכַּת הַקָּרְבָּן',
      text: 'An ihr hält einer der einundzwanzig Posten der Levi’im Wache.',
      grund:
        'Die Mischna nennt nur die Wache an ihr. Wozu sie diente und wie es darin aussah, ist nicht überliefert; sie bleibt zu.',
      stelle: 'Middot 1:1; Rambam, Beit HaBechira 8:9',
      fl: [[54, 66, -23, -16]],
    },
    {
      id: 'parochet',
      gruppe: 'Nicht zu betreten',
      name: 'Kammer der Parochet',
      he: 'לִשְׁכַּת הַפָּרֹכֶת',
      text: 'An ihr hält einer der einundzwanzig Posten der Levi’im Wache. Zwei Parochot webte man in jedem Jahr (Schekalim 8:5).',
      grund: 'Die Mischna nennt nur die Wache an ihr. Wie es darin aussah, ist nicht überliefert; sie bleibt zu.',
      stelle: 'Middot 1:1; Rambam, Beit HaBechira 8:9',
      fl: [[54, 66, 151, 158]],
    },
    {
      id: 'chaschaim',
      gruppe: 'Nicht zu betreten',
      name: 'Kammer der Verschwiegenen',
      he: 'לִשְׁכַּת חֲשָׁאִים',
      text: 'Wer die Sünde scheut, gibt hier im Stillen, und Arme aus guter Familie leben im Stillen davon.',
      grund: 'Wo sie lag, sagt keine Quelle. Sie ist im Modell nicht gebaut.',
      stelle: 'Schekalim 5:6',
    },
    {
      id: 'lischka',
      gruppe: 'Nicht zu betreten',
      name: 'Kammer der Schekalim',
      he: 'תְּרוּמַת הַלִּשְׁכָּה',
      text: 'Dreimal im Jahr hob man daraus drei Körbe für die Korbanot der Gemeinde ab.',
      grund:
        'Wo sie lag, sagt keine Quelle. Sie ist im Modell nicht gebaut; die Hebe wird bei der Lischkat HaKelim gezeigt.',
      stelle: 'Schekalim 3:1–4',
    },
  ];
}
/**
 * Stufe der Heiligkeit in den Kammern der Asara, sonst null. »Kammern, ins Profane gebaut und zum Heiligen offen: ihr
 * Inneres ist heilig« (Maaser Scheni 3:8); die Gasit ist geteilt (Joma 25a), Ez hat hier nur die Tür zum Chel.
 */
export function kammerstufe(x, y, kammern = 'mischna') {
  const t = max(-y, y - ASARA.y1);
  if (t <= 0) return null;
  if (y > 0 && x > KELIM.x0 && x < KELIM.x1 && t < KELIM.tief) return 'kohanim';
  if (x <= REIHE.x0 || x >= REIHE.x1 || t >= REIHE.tief) return null;
  if (seiten(kammern)[y < 0 ? 'nord' : 'sued'] === NIEDER) return 'kohanim';
  return x < RAUM.gola.x[0] - 0.4 || (x > RAUM.gola.x[1] + 0.4 && x < GASIT.grenze) ? 'chel' : 'kohanim';
}
/** Kammer, auf deren Fläche ein Punkt liegt */
export const kammerBei = (liste, x, y) =>
  liste.find((k) => k.fl?.some(([a, b, c, d]) => x > a && x < b && y > c && y < d));

// ---------- Bau ----------
/**
 * @param b Bauhelfer aus bau.js oder gelaende.js:
 *   kasten(x, y, z, w, d, h, farbe, stoff, name, merkmale)   rund(x, y, z, r, h, farbe, stoff, name, {n, oben, …merkmale})
 *   mauer(name, quer, von, bis, fest, dicke, unten, oben, Öffnungen, farbe, stoff)   tor(id, name, …)   treppe(name, …)
 *   platte(x0, x1, y0, y1, z)   zeichne(m => …): nur im Bild
 * offen: Das Dach der Gasit fehlt, damit man von oben das Los und das Schma sieht.
 */
export function baueKammern(b, { kammern = 'mischna', offen = false } = {}) {
  const { nord, sued } = seiten(kammern);
  reihe(b, true, nord, offen);
  reihe(b, false, sued, offen);
  // Holz für den Altar, durch das Brennholztor gebracht (Middot 1:4 nach Bartenura). Dass ein Vorrat im Hof liegt: Annahme
  stapel(b, 'Vorrat an Holz', 129.2, 132, Z, 4.8, 2.6, 4);
  kelim(b);
  for (const k of [true, false]) verschlossen(b, k);
  neben(b);
  schir(b);
  naschim(b);
  moked(b);
  chalifot(b);
}
/** Dasselbe für beide Seiten: t zählt von der inneren Mauerflucht nach außen */
export function seite(b, nord) {
  const Y = (t, dt = 0) => tiefe(nord, t, dt);
  return {
    nord,
    Y,
    kiste: (x, t, z, w, dt, h, ...r) => b.kasten(x, Y(t, dt), z, w, dt, h, ...r),
    rund: (x, t, z, ...r) => b.rund(x, Y(t), z, ...r),
    zeichne: (fn) =>
      b.zeichne((m) =>
        fn(m, {
          balken: (p, q, r, farbe, n = 6, stoff = 0) =>
            m.beam([p[0], p[2], Y(p[1])], [q[0], q[2], Y(q[1])], r, farbe, n, stoff),
          kugel: (x, t, z, rx, rt, rz, ...r) => m.ellipsoid(x, Y(t), z, rx, rt, rz, ...r),
        }),
      ),
  };
}
/** Tür: Rahmen zum Hof hin und zwei Flügel, innen an die Wand zurückgeschlagen */
function tuer(s, [x, w, h], name) {
  for (const [a, bb, c, d] of [
    [x - w / 2 - 0.6, 0.6, 0, h + 0.6],
    [x + w / 2, 0.6, 0, h + 0.6],
    [x - w / 2, w, h, 0.6],
  ])
    s.kiste(a, -0.16, Z + c, bb, 0.16, d, F.sims, MARMOR, name + ' · Türrahmen');
  for (const a of [x - w, x + w / 2]) {
    s.kiste(a, VORN + 0.02, Z, w / 2, 0.22, h - 0.1, F.zeder, HOLZ, name + ' · Türflügel');
    for (const u of [0.12, 0.8]) s.kiste(a + 0.1, VORN + 0.24, Z + h * u, w / 2 - 0.2, 0.05, 0.4, F.bronze, BRONZE);
  }
}
/** Hängende Öllampe; raum [x0, x1, y0, y1]: Ihr Licht bleibt zwischen den Wänden und unter der Decke. */
function lampe(b, x, y, z, oben, raum, licht = 0.5) {
  b.zeichne((m) => {
    for (const w of [0, 2.1, 4.2]) m.beam([x + cos(w) * 0.42, z + 0.2, y + sin(w) * 0.42], [x, z + 1.6, y], 0.03, F.bronze, 4, BRONZE); // prettier-ignore
    m.beam([x, z + 1.6, y], [x, oben, y], 0.04, F.bronze, 4, BRONZE);
    m.cylinder(x, y, z, 0.2, 0.28, F.bronze, 10, 0.5, BRONZE);
    m.fuege('flammen', { x, y, z: z + 0.26, breite: 0.4, hoehe: 0.6, licht, raum: [...raum, oben] });
  });
}
/** Lichter Raum einer Kammer an der Mauer der Asara, für ihre Lampe */
const lichtraum = (s, [x0, x1], T = REIHE.tief) => [x0, x1, ...[s.Y(VORN), s.Y(T - AUSSEN)].sort((p, q) => p - q)];
/** Offene Decke aus Zedernbalken */
function balkendecke(b, x0, x1, y0, y1, z) {
  const n = Math.round((x1 - x0) / 3.2);
  for (let i = 1; i < n; i++)
    b.kasten(x0 + ((x1 - x0) * i) / n - 0.28, y0, z - 0.7, 0.56, y1 - y0, 0.68, F.zeder, HOLZ);
}
function brueckenkopf(b, name, x, nord, t, w = 8) {
  // Zwölf Stufen vom Chel hinauf wie vor den Toren (Middot 2:3); Tosafot Jom Tow zu 5:4: »und von ihr stieg man zum Profanen
  // hinab, das niedriger ist«
  const y = tiefe(nord, t, 6);
  b.treppe(name, x - w / 2, x + w / 2, y, y + 6, bergboden(x), Z, nord ? 's' : 'n');
}
const NAME = {
  ez: 'Lischkat HaEz',
  gola: 'Lischkat HaGola',
  gasit: 'Lischkat HaGasit',
  melach: 'Lischkat HaMelach',
  parwa: 'Lischkat HaParwa',
  madichin: 'Lischkat HaMadichin',
};
/** Drei Kammern unter einem Dach */
function reihe(b, nord, ids, offen) {
  const s = seite(b, nord),
    { x0, x1, tief: T } = REIHE,
    h = hoehe(ids),
    dach = Z + h,
    hinten = T - AUSSEN,
    wand = 'Wand der Kammern',
    quer = (x, dicke, t0 = WAND) =>
      b.mauer(wand, true, ...[s.Y(t0), s.Y(hinten)].sort((p, q) => p - q), x, dicke, Z, dach, [], F.stein2, QUADER);
  s.kiste(x0, WAND, GRUND, x1 - x0, T - WAND, Z - 0.32 - GRUND, F.stein2, QUADER, 'Unterbau der Kammern');
  s.kiste(x0, WAND, Z - 0.32, x1 - x0, T - WAND, 0.3, F.boden, PFLASTER);
  b.platte(x0, x1, ...[s.Y(0), s.Y(T)].sort((p, q) => p - q), Z);
  quer(x0, AUSSEN);
  quer(x1 - AUSSEN, AUSSEN);
  for (const id of ids.slice(0, 2)) quer(RAUM[id].x[1], RAUM[ids[ids.indexOf(id) + 1]].x[0] - RAUM[id].x[1]);
  // Außenwand mit den Türen zum Chel und hohen Fenstern
  const y = s.Y(hinten, AUSSEN),
    oeffnungen = [];
  for (const id of ids) {
    const { x, chel } = RAUM[id];
    if (chel) oeffnungen.push([chel.x, chel.b, Z, Z + chel.h]);
    const n = Math.round(breite(x) / 8);
    for (let i = 0; i < n; i++) {
      const u = x[0] + (breite(x) * (i + 0.5)) / n;
      if (!chel || abs(u - chel.x) > 2.6) oeffnungen.push([u, 1.4, dach - 4.6, dach - 1.8]);
    }
  }
  b.mauer(wand, false, x0, x1, y, AUSSEN, Z, dach, oeffnungen, F.stein2, QUADER);
  for (const id of ids) {
    const { x, tuer: tr, chel } = RAUM[id];
    if (tr) {
      s.kiste(x[0], 0, Z - 0.32, breite(x), WAND, 0.3, F.boden, PFLASTER);
      b.mauer(NAME[id], false, ...x, s.Y(0, VORN), VORN, Z, dach, [[tr[0], tr[1], Z, Z + tr[2]]], F.stein, QUADER);
      tuer(s, tr, NAME[id]);
    }
    if (chel) {
      brueckenkopf(b, 'Stufen · ' + NAME[id], chel.x, nord, T, id === 'ez' ? 7 : 8);
      b.tor(chel.id, chel.name, false, chel.x, y, AUSSEN, Z, nord ? 1 : -1, { b: chel.b, h: chel.h });
    }
    const [y0, y1] = [s.Y(tr ? VORN : WAND), s.Y(hinten)].sort((p, q) => p - q);
    if (id !== 'gasit' || !offen) balkendecke(b, ...x, y0, y1, dach);
    EINRICHTUNG[id](b, s, x, dach, offen);
  }
  // Ein Dach für alle drei (Bartenura zu Middot 5:4), mit Brüstung
  const bis = offen && ids === HOCH ? RAUM.gasit.x[0] : x1 + 0.5;
  s.kiste(x0 - 0.5, WAND, dach, bis - x0 + 0.5, T - WAND + 0.5, 1, F.sims, MARMOR);
  s.kiste(x0, WAND, dach + 1, 0.8, T - WAND, 2, F.stein, QUADER);
  s.kiste(x1 - 0.8, WAND, dach + 1, 0.8, T - WAND, 2, F.stein, QUADER);
  s.kiste(x0, T - 0.8, dach + 1, x1 - x0, 0.8, 2, F.stein, QUADER);
}

/** Stange mit Handtüchern; quer = entlang y */
export function tuchstange(b, x, y, z, lang, quer = false, zahl = 3) {
  const an = (u, v, w, d) => (quer ? [x + v, y + u, d, w] : [x + u, y + v, w, d]),
    kiste = (u, v, h, w, d, hh, ...r) => {
      const [a, c, ww, dd] = an(u, v, w, d);
      b.kasten(a, c, z + h, ww, dd, hh, ...r);
    };
  for (const u of [0, lang - 0.2]) {
    kiste(u, 0, 0, 0.2, 0.2, 3.1, F.zeder, HOLZ);
    kiste(u - 0.05, -0.45, 0, 0.3, 1.1, 0.14, F.zeder, HOLZ);
  }
  kiste(0, 0.03, 2.95, lang, 0.14, 0.14, F.zeder, HOLZ);
  const je = (lang - 0.6) / zahl;
  for (let i = 0; i < zahl; i++) {
    const u = 0.3 + je * i + je * 0.1;
    kiste(u, -0.04, 1.35 + (i % 2) * 0.25, je * 0.8, 0.06, 1.76 - (i % 2) * 0.25, '#f2ede1', STOFF);
    kiste(u, 0.18, 1.7 - (i % 2) * 0.2, je * 0.8, 0.06, 1.41 + (i % 2) * 0.2, '#e6dfcf', STOFF);
    kiste(u, -0.04, 3.08, je * 0.8, 0.28, 0.05, '#f2ede1', STOFF);
  }
  kiste(-0.05, -0.1, 0, lang + 0.1, 0.4, 3.1, null, 0, 'Stange mit Handtüchern');
}
/** Gebinde, Krüge und Bänke, die mehrfach vorkommen */
function krug(b, x, y, z, r, h, farbe = '#b8794c', name = 'Krug') {
  b.zeichne((m) => {
    m.cylinder(x, y, z, r * 0.45, h * 0.18, farbe, 10, r * 0.8);
    m.cylinder(x, y, z + h * 0.18, r * 0.8, h * 0.34, farbe, 10, r);
    m.cylinder(x, y, z + h * 0.52, r, h * 0.3, farbe, 10, r * 0.42);
    m.cylinder(x, y, z + h * 0.82, r * 0.38, h * 0.18, farbe, 10, r * 0.5);
  });
  if (name) b.rund(x, y, z, r, h, null, 0, name);
}
function tisch(b, name, x, y, z, w, d, h, farbe = F.marmor, stoff = MARMOR) {
  b.kasten(x, y, z + h - 0.18, w, d, 0.18, farbe, stoff);
  for (const u of [0.12, w - 0.37]) for (const v of [0.12, d - 0.37]) b.kasten(x + u, y + v, z, 0.25, 0.25, h - 0.18, farbe, stoff); // prettier-ignore
  b.kasten(x, y, z, w, d, h, null, 0, name);
}
const EINRICHTUNG = {
  // Salz in Kästen und Haufen, dazu Blöcke, wie man sie bricht
  melach(b, s, [x0, x1], dach) {
    const t = REIHE.tief - AUSSEN;
    for (let i = 0; i < 3; i++) {
      const x = x0 + 0.5 + i * 3.7;
      s.kiste(x, t - 3.4, Z, 3.3, 0.22, 1.7, F.zeder, HOLZ);
      for (const u of [0, 3.08]) s.kiste(x + u, t - 3.4, Z, 0.22, 3.4, 1.7, F.zeder, HOLZ);
      s.kiste(x, t - 3.4, Z, 3.3, 3.4, 1.7, null, 0, 'Kasten mit Salz');
      s.zeichne((m, z) => z.kugel(x + 1.65, t - 1.6, Z + 1.2, 1.45, 1.55, 1.3 + (i % 2) * 0.4, '#ffffff', 14, 9));
    }
    s.zeichne((m, z) => z.kugel(x0 + 1.4, 7.8, Z, 2.1, 1.9, 1.5, '#ffffff', 16, 10));
    s.kiste(x0, 6.1, Z, 3.4, 3.4, 1.4, null, 0, 'Haufen Salz');
    for (const [x, u, k] of [
      [x1 - 1.5, 7, 0],
      [x1 - 1.5, 8.4, 0],
      [x1 - 1.4, 7.6, 1],
    ])
      s.kiste(x, u, Z + k * 0.9, 1.4, 1.3, 0.9, k ? '#f3ede6' : '#eee6dd', KALK);
    s.kiste(x1 - 1.5, 7, Z, 1.5, 2.7, 1.8, null, 0, 'Blöcke aus Salz');
    tisch(b, 'Tisch mit Waage', x1 - 2.2, s.Y(3.6, 2.6), Z, 2, 2.6, 1.9, F.zeder, HOLZ);
    s.zeichne((m, z) => {
      const x = x1 - 1.2;
      z.balken([x, 4.9, Z + 1.9], [x, 4.9, Z + 3.5], 0.06, F.bronze, 6, BRONZE);
      z.balken([x, 4, Z + 3.4], [x, 5.8, Z + 3.4], 0.05, F.bronze, 6, BRONZE);
      for (const u of [4, 5.8]) {
        m.cylinder(x, s.Y(u), Z + 2.4, 0.12, 0.12, F.bronze, 10, 0.4, BRONZE);
        for (const v of [-0.3, 0.3]) z.balken([x + v, u, Z + 2.5], [x, u, Z + 3.4], 0.02, F.bronze, 3, BRONZE);
      }
    });
    lampe(b, mitte([x0, x1]), s.Y(10), Z + 7.6, dach, lichtraum(s, [x0, x1]));
  },
  // Häute, gesalzen auf dem Stapel und aufgehängt
  parwa(b, s, [x0, x1], dach) {
    const HAUT = ['#d9c3a0', '#c9ab82', '#e6dac6', '#b58f66', '#efe7da', '#a67c55'];
    for (const [i, x] of [x0 + 1, x0 + 7, x0 + 13].entries()) {
      const u = 14.4;
      if (i < 2) {
        // Gestell quer durch den Raum
        for (const v of [0, 5]) {
          s.kiste(x + v, u, Z, 0.3, 0.3, 5.2, F.zeder, HOLZ);
          s.kiste(x + v - 0.1, u - 0.7, Z, 0.5, 1.7, 0.2, F.zeder, HOLZ);
        }
        s.kiste(x - 0.2, u + 0.02, Z + 5, 5.7, 0.26, 0.26, F.zeder, HOLZ);
        s.kiste(x - 0.1, u - 0.15, Z, 5.5, 0.6, 5.2, null, 0, 'Gestell mit Häuten');
        for (let k = 0; k < 3; k++) {
          const w = 1.35,
            a = x + 0.45 + k * 1.6;
          s.kiste(a, u - 0.06, Z + 1.3 + (k % 2) * 0.4, w, 0.1, 3.7 - (k % 2) * 0.4, HAUT[(i * 3 + k) % 6], STOFF);
          s.kiste(a + 0.1, u + 0.3, Z + 2 - (k % 2) * 0.4, w - 0.2, 0.1, 3 + (k % 2) * 0.4, HAUT[(i * 3 + k + 2) % 6], STOFF); // prettier-ignore
        }
      }
    }
    for (const [x, u] of [
      [x0 + 0.4, 7],
      [x0 + 0.4, 10.4],
    ]) {
      for (let k = 0; k < 6; k++) {
        s.kiste(
          x + (k % 2) * 0.12,
          u + (k % 3) * 0.08,
          Z + k * 0.27,
          3,
          2.4,
          0.15,
          HAUT[(k + (u > 8 ? 3 : 0)) % 6],
          STOFF,
        );
        s.kiste(x + 0.15, u + 0.15, Z + 0.15 + k * 0.27, 2.8, 2.2, 0.12, '#f4f1ea', KALK);
      }
      s.kiste(x, u, Z, 3.15, 2.6, 1.6, null, 0, 'Gesalzene Häute');
    }
    tisch(b, 'Tisch zum Salzen', x1 - 3.4, s.Y(6.4, 5), Z, 2.6, 5, 1.9);
    s.kiste(x1 - 3.1, 7, Z + 1.9, 2.1, 3, 0.08, HAUT[2], STOFF);
    s.zeichne((m, z) => z.kugel(x1 - 2, 10.3, Z + 1.95, 0.6, 0.7, 0.4, '#f7f5f0', 9, 6, KALK));
    s.rund(x1 - 1.4, 13.4, Z, 1.2, 1.7, F.zeder, HOLZ, 'Bottich mit Salz', { n: 14, oben: 1.3 });
    s.zeichne((m, z) => z.kugel(x1 - 1.4, 13.4, Z + 1.6, 1.1, 1.1, 0.5, '#f7f5f0', 12, 6, KALK));
    lampe(b, mitte([x0, x1]), s.Y(9), Z + 7.6, dach, lichtraum(s, [x0, x1]));
  },
  // Becken, Marmortische und eine Rinne; in der Ecke die Mesiba auf das Dach der Parwa
  madichin(b, s, [x0, x1], dach) {
    for (const u of [5.6, 10.4]) {
      s.kiste(x1 - 2.8, u, Z, 2.8, 3.8, 1.5, F.marmor, MARMOR, 'Becken zum Spülen');
      s.kiste(x1 - 2.45, u + 0.35, Z + 1.51, 2.1, 3.1, 0.03, '#5d99a8', WASSER);
      s.kiste(x1 - 0.3, u + 1.5, Z + 2.6, 0.3, 0.8, 0.8, F.bronze, BRONZE);
      s.zeichne((m, z) =>
        z.balken([x1 - 0.3, u + 1.9, Z + 2.8], [x1 - 1, u + 1.9, Z + 2.55], 0.1, F.bronze, 6, BRONZE),
      );
    }
    tisch(b, 'Marmortisch zum Spülen', 173.6, s.Y(7, 4.6), Z, 2, 4.6, 1.8);
    s.zeichne((m) => {
      for (const u of [8, 9.4, 10.7]) m.cylinder(174.6, s.Y(u), Z + 1.8, 0.4, 0.3, F.bronze, 12, 0.62, BRONZE);
    });
    s.kiste(177.2, 3.4, Z - 0.015, 0.6, 13.6, 0.02, '#4f8b9a', WASSER); // Rinne im Boden
    for (const [x, u] of [
      [180.8, 16.4],
      [179, 16.6],
      [177.2, 16.5],
    ])
      krug(b, x, s.Y(u), Z, 0.75, 2, '#a86f49', 'Krug mit Wasser');
    // Mesiba: »aus Steinen, Stufen, die sich drehen« (Bartenura)
    const [mx, mt, r] = [167.2, 14.9, 2.6],
      my = s.Y(mt),
      weg = s.nord ? 1 : -1; // Öffnung zum Raum hin
    b.zeichne((m) => {
      const n = 20;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 2 * PI,
          e = ((i + 1) / n) * 2 * PI,
          mi = (a + e) / 2,
          P = (w, z) => [mx + cos(w) * r, z, my + sin(w) * r],
          offen = abs(mi - (weg * PI) / 2 - (weg < 0 ? 2 * PI : 0)) < 0.42;
        m.quad(P(a, Z + (offen ? 6 : 0)), P(e, Z + (offen ? 6 : 0)), P(e, dach), P(a, dach), F.stein, QUADER, [
          cos(mi),
          0,
          sin(mi),
        ]);
        m.quad(P(a, dach + 1), P(e, dach + 1), P(e, dach + 7), P(a, dach + 7), F.stein, QUADER, [cos(mi), 0, sin(mi)]);
      }
      m.cylinder(mx, my, dach + 7, r + 0.3, 0.7, F.sims, 20, r + 0.3, MARMOR);
      m.box(mx - r - 0.05, my - 0.8, dach + 1, 0.12, 1.6, 4.4, DUNKEL, 0); // Tür zum Dach der Parwa
      m.cylinder(mx, my, Z, 0.35, 6.4, F.stein2, 8, 0.35, QUADER);
      for (let i = 0; i < 9; i++) {
        const w = (weg * PI) / 2 + 0.35 - i * 0.42;
        m.beam([mx, Z + 0.3 + i * 0.62, my], [mx + cos(w) * 2.45, Z + 0.3 + i * 0.62, my + sin(w) * 2.45], 0.42, F.sims, 5, PFLASTER); // prettier-ignore
      }
      m.box(mx - 1.8, my - 1.8, Z + 6.1, 3.6, 3.6, 0.05, '#8f8264', QUADER);
    });
    b.rund(mx, my, Z, r, h0(dach), null, 0, 'Mesiba auf das Dach der Parwa');
    lampe(b, 174.6, s.Y(4.8), Z + 7.6, dach, lichtraum(s, [x0, x1]));
  },
  // Ein fester Brunnen und das Rad darüber (Middot 5:4)
  gola(b, s, [x0, x1], dach) {
    const x = mitte([x0, x1]),
      t = 10.6,
      y = s.Y(t);
    b.zeichne((m) => {
      const n = 18,
        r = 2,
        d = 0.5;
      for (let i = 0; i < n; i++) {
        const [a, e] = [(i / n) * 2 * PI, ((i + 1) / n) * 2 * PI],
          P = (w, q, z) => [x + cos(w) * q, z, y + sin(w) * q],
          [c, si] = [cos((a + e) / 2), sin((a + e) / 2)];
        m.quad(P(a, r, Z), P(e, r, Z), P(e, r, Z + 1.4), P(a, r, Z + 1.4), F.stein2, QUADER, [c, 0, si]);
        m.quad(
          P(a, r - d, Z + 1.4),
          P(e, r - d, Z + 1.4),
          P(e, r, Z + 1.4),
          P(a, r, Z + 1.4),
          F.sims,
          MARMOR,
          [0, 1, 0],
        );
        m.quad(P(a, r - d, Z), P(e, r - d, Z), P(e, r - d, Z + 1.4), P(a, r - d, Z + 1.4), F.stein2, QUADER, [-c, 0, -si]); // prettier-ignore
      }
      m.cylinder(x, y, Z, r - d, 0.35, '#2c5662', 18, r - d, WASSER);
      // Rad an einer Welle zwischen zwei Pfosten, Seil und Eimer
      const w = [x, Z + 5.6, y],
        R = 1.7;
      m.beam([x - 2.2, w[1], y], [x + 2.2, w[1], y], 0.16, F.eiche, 8, HOLZ);
      for (let i = 0; i < 16; i++) {
        const P = (k) => [x, w[1] + cos((k / 16) * 2 * PI) * R, y + sin((k / 16) * 2 * PI) * R];
        m.beam(P(i), P(i + 1), 0.14, F.zeder, 6, HOLZ);
        if (i % 2) m.beam(w, P(i), 0.07, F.zeder, 5, HOLZ);
      }
      m.beam([x + 0.2, w[1] + 0.1, y], [x + 0.2, Z + 2.3, y], 0.05, '#c9b184', 5, STOFF);
      m.cylinder(x + 0.2, y, Z + 1.7, 0.32, 0.7, F.eiche, 10, 0.42, HOLZ);
      m.beam([x - 2.2, w[1], y], [x - 2.2, w[1] - 0.9, y + 0.5], 0.09, F.eiche, 6, HOLZ);
    });
    for (const u of [-2.35, 2.05]) s.kiste(x + u, t - 0.15, Z, 0.3, 0.3, 6, F.eiche, HOLZ);
    s.kiste(x - 2.38, t - 0.3, Z, 4.76, 0.6, 6, null, 0, 'Rad über dem Brunnen');
    b.rund(x, y, Z, 2, 1.4, null, 0, 'Brunnen der Gola');
    s.kiste(x0, 14.4, Z, 1.6, 3.2, 1.3, F.marmor, MARMOR, 'Trog');
    s.kiste(x0 + 0.25, 14.65, Z + 1.31, 1.1, 2.7, 0.03, '#5d99a8', WASSER);
    for (const [i, u] of [15, 16.8, 13.2].entries()) krug(b, x1 - 0.85, s.Y(u), Z, 0.75, 1.9 + (i % 2) * 0.3, '#b07850', 'Krug mit Wasser'); // prettier-ignore
    lampe(b, x, s.Y(5.4), Z + 8.4, dach, lichtraum(s, [x0, x1]));
  },
  // Sitze im halben Rund, zwei Schreiber, dazwischen die Grenze zum Heiligen
  gasit(b, s, [x0], dach, offen) {
    const [cx, ct] = GASIT.rund,
      cy = s.Y(ct),
      { innen, stufe, tief } = SITZE;
    b.zeichne((m) => {
      const n = 26;
      for (let k = 0; k < 4; k++) {
        const r0 = innen + k * tief,
          r1 = r0 + tief + (k === 3 ? 0.02 : 0),
          h = Z + (k + 1) * stufe;
        for (let i = 0; i < n; i++) {
          const [a, e] = [PI / 2 + (i / n) * PI, PI / 2 + ((i + 1) / n) * PI],
            P = (w, r, z) => [cx + cos(w) * r, z, cy + sin(w) * r],
            [c, si] = [cos((a + e) / 2), sin((a + e) / 2)];
          m.quad(P(a, r0, Z), P(e, r0, Z), P(e, r0, h), P(a, r0, h), F.sims, MARMOR, [-c, 0, -si]);
          m.quad(P(a, r0, h), P(e, r0, h), P(e, r1, h), P(a, r1, h), F.marmor, MARMOR, [0, 1, 0]);
          if (k === 3) m.quad(P(a, r1, Z), P(e, r1, Z), P(e, r1, h), P(a, r1, h), F.sims, MARMOR, [c, 0, si]);
        }
        for (const v of [-1, 1]) m.box(cx - 0.02, v < 0 ? cy - r1 : cy + r0, Z, 0.04, tief, h - Z, F.sims, MARMOR);
      }
    });
    // Hindernis: alles außerhalb des innersten Halbkreises, in schmalen Streifen
    const wand0 = VORN,
      wand1 = REIHE.tief - AUSSEN,
      sitz = 'Sitze des Sanhedrin';
    s.kiste(x0, wand0, Z, cx - innen - x0, wand1 - wand0, 1.8, null, 0, sitz);
    for (let i = 0; i < 8; i++) {
      const rechts = cx - (innen * i) / 8,
        halb = sqrt(innen ** 2 - ((innen * (i + 0.5)) / 8) ** 2);
      s.kiste(x0, wand0, Z, rechts - x0, ct - halb - wand0, 1.8, null, 0, sitz);
      s.kiste(x0, ct + halb, Z, rechts - x0, wand1 - ct - halb, 1.8, null, 0, sitz);
    }
    // »Zwei Schreiber stehen vor ihnen, einer rechts und einer links« (Sanhedrin 4:3)
    for (const u of [ct - 3.6, ct + 2.2]) {
      tisch(b, 'Pult eines Schreibers', cx + 0.6, s.Y(u, 1.4), Z, 1, 1.4, 2.3, F.zeder, HOLZ);
      s.kiste(cx + 0.7, u + 0.15, Z + 2.31, 0.8, 1.1, 0.06, '#efe3c6', STOFF);
    }
    // Zwei Säulen mit einem Balken bezeichnen die Mitte, »halb im Heiligen, halb im Profanen« (Joma 25a); Form: Annahme
    for (const u of [4.6, 14.7]) {
      const y = s.Y(u),
        r = 0.62,
        hh = dach - Z - 1.7;
      s.kiste(GASIT.grenze - 0.85, u - 0.85, Z, 1.7, 1.7, 0.4, F.marmor, MARMOR);
      s.kiste(GASIT.grenze - 0.85, u - 0.85, dach - 1.9, 1.7, 1.7, 0.3, F.marmor, MARMOR);
      b.zeichne((m) => m.cylinder(GASIT.grenze, y, Z + 0.4, r, hh - 0.6, F.marmor, 14, r * 0.86, MARMOR));
      s.kiste(GASIT.grenze - 0.85, u - 0.85, Z, 1.7, 1.7, hh, null, 0, 'Säule der Gasit');
    }
    if (offen) return;
    s.kiste(GASIT.grenze - 0.6, VORN, dach - 1.6, 1.2, wand1 - VORN, 0.95, F.sims, MARMOR);
    lampe(b, 161.6, s.Y(ct), Z + 9.2, dach, lichtraum(s, RAUM.gasit.x), 0.9);
    lampe(b, 175, s.Y(ct), Z + 8.4, dach, lichtraum(s, RAUM.gasit.x), 0.9);
  },
  // Lager, Tisch und Rollen des Kohen Gadol (Joma 1:1–6). »Bett und Leuchter« nach II Melachim 4:10; Einrichtung: Annahme
  ez(b, s, [x0, x1], dach) {
    s.kiste(x0 + 0.3, 5.4, Z, 2.6, 5, 0.9, F.zeder, HOLZ);
    s.kiste(x0 + 0.4, 5.5, Z + 0.9, 2.4, 4.8, 0.4, F.schesch, STOFF);
    s.kiste(x0 + 0.35, 7, Z + 1.31, 2.5, 3.4, 0.1, F.techelet, STOFF);
    s.kiste(x0 + 0.6, 5.6, Z + 1.3, 2, 0.9, 0.35, '#fbf9f3', STOFF);
    s.kiste(x0 + 0.3, 5.4, Z, 2.6, 5, 1.6, null, 0, 'Lager des Kohen Gadol');
    tisch(b, 'Tisch mit Rollen', x1 - 2.4, s.Y(6.4, 3), Z, 1.8, 3, 1.9, F.zeder, HOLZ);
    s.zeichne((m, z) => {
      for (const [u, r] of [
        [7, 0.16],
        [7.5, 0.16],
        [8.6, 0.2],
      ])
        z.balken([x1 - 2.1, u, Z + 2.05], [x1 - 0.9, u, Z + 2.05], r, '#efe3c6', 8, STOFF);
    });
    s.kiste(x1 - 4.3, 7.1, Z, 1.2, 1.4, 1.1, F.zeder, HOLZ, 'Stuhl');
    s.kiste(x1 - 4.3, 7.1, Z + 1.1, 0.18, 1.4, 1.7, F.zeder, HOLZ);
    s.kiste(x0, 12.4, Z, 1.6, 3, 1.7, F.eiche, HOLZ, 'Truhe');
    s.kiste(x0, 12.4, Z + 1.7, 1.7, 3, 0.2, F.bronze, BRONZE);
    s.kiste(x0 + 3.4, 11.4, Z - 0.01, 3.4, 4.4, 0.04, F.argaman, STOFF);
    s.kiste(x0 + 3.7, 11.7, Z + 0.032, 2.8, 3.8, 0.01, '#a4477f', STOFF);
    krug(b, x1 - 0.8, s.Y(12), Z, 0.65, 1.7, '#b8794c');
    lampe(b, mitte([x0, x1]), s.Y(9.4), Z + 7, dach, lichtraum(s, [x0, x1]));
  },
};
/** Sitzreihen der Gasit: innerster Halbmesser, Tiefe und Höhe einer Reihe; vier Reihen fassen einundsiebzig */
export const SITZE = { innen: 3.7, tief: 1.1, stufe: 0.9, zahl: [13, 16, 20, 22] };
const h0 = (dach) => dach - Z;

/** Lischkat HaKelim: dreiundneunzig Geräte aus Silber und Gold (Tamid 3:4) auf Borden */
function kelim(b) {
  const s = seite(b, false),
    { x0, x1, tief: T } = KELIM,
    [i0, i1] = [x0 + AUSSEN, x1 - AUSSEN],
    hinten = T - AUSSEN,
    dach = Z + 12,
    name = 'Lischkat HaKelim',
    quer = (x) => b.mauer(name, true, s.Y(WAND), s.Y(T), x, AUSSEN, Z, dach, [], F.stein2, QUADER);
  s.kiste(x0, WAND, GRUND, x1 - x0, T - WAND, Z - 0.32 - GRUND, F.stein2, QUADER, 'Unterbau der Kammern');
  s.kiste(x0, WAND, Z - 0.32, x1 - x0, T - WAND, 0.3, F.boden, PFLASTER);
  s.kiste(i0, 0, Z - 0.32, i1 - i0, WAND, 0.3, F.boden, PFLASTER);
  b.platte(x0, x1, s.Y(0), s.Y(T), Z);
  quer(x0);
  quer(x1 - AUSSEN);
  b.mauer(name, false, i0, i1, s.Y(hinten), AUSSEN, Z, dach, [96, 104].map((x) => [x, 1.4, dach - 4, dach - 1.6]), F.stein2, QUADER); // prettier-ignore
  b.mauer(name, false, i0, i1, s.Y(0), VORN, Z, dach, [[100, 4, Z, Z + 9]], F.stein, QUADER);
  tuer(s, [100, 4, 9], name);
  balkendecke(b, i0, i1, s.Y(VORN), s.Y(hinten), dach);
  s.kiste(x0 - 0.5, WAND, dach, x1 - x0 + 1, T - WAND + 0.5, 1, F.sims, MARMOR);
  let nr = 0;
  const geraet = (m, x, y, z) => {
    const i = nr++,
      gold = i % 3 === 0,
      [f, st] = gold ? [F.gold, GOLDM] : [F.silber, SILBER];
    if (i % 4 === 0) {
      m.cylinder(x, y, z, 0.16, 0.3, f, 8, 0.1, st);
      m.cylinder(x, y, z + 0.3, 0.12, 0.45, f, 8, 0.34, st); // Becher
    } else if (i % 4 === 1)
      m.cylinder(x, y, z, 0.2, 0.34, f, 10, 0.44, st); // Schale
    else if (i % 4 === 2) {
      m.cylinder(x, y, z, 0.18, 0.5, f, 8, 0.32, st);
      m.cylinder(x, y, z + 0.5, 0.32, 0.4, f, 8, 0.14, st); // Kanne
    } else m.cylinder(x, y, z, 0.3, 0.75, f, 8, 0.36, st); // Misrak
  };
  // drei Borde an drei Wänden: 3 × 15 und 2 × 3 × 8 = 93
  for (const k of [0, 1, 2]) {
    const z = Z + 1.5 + k * 1.7;
    s.kiste(i0, hinten - 1, z - 0.14, i1 - i0, 1, 0.14, F.zeder, HOLZ);
    for (const x of [i0, i1 - 1]) s.kiste(x, 3.8, z - 0.14, 1, hinten - 4.8, 0.14, F.zeder, HOLZ);
    b.zeichne((m) => {
      for (let i = 0; i < 15; i++) geraet(m, i0 + 1.4 + i * 0.915, s.Y(hinten - 0.5), z);
      for (const x of [i0 + 0.5, i1 - 0.5]) for (let i = 0; i < 8; i++) geraet(m, x, s.Y(4.4 + i * 1.15), z);
    });
  }
  s.kiste(i0, hinten - 1, Z, i1 - i0, 1, 5.2, null, 0, 'Bord mit Geräten');
  for (const x of [i0, i1 - 1]) s.kiste(x, 3.8, Z, 1, hinten - 4.8, 5.2, null, 0, 'Bord mit Geräten');
  tisch(b, 'Tisch für die Geräte', 98, s.Y(8, 2), Z, 4, 2, 1.8);
  lampe(b, 100, s.Y(5.8), Z + 7, dach, lichtraum(s, [i0, i1], KELIM.tief));
}
/** Kammer des Korban und Kammer der Parochet: Nur die Wache an ihnen ist überliefert (Middot 1:1). Sie bleiben zu. */
function verschlossen(b, nord) {
  const s = seite(b, nord),
    name = nord ? 'Kammer des Korban' : 'Kammer der Parochet',
    [x0, x1, T, h] = [54, 66, 16, 15],
    g = bergboden(60);
  s.kiste(x0, WAND, g - 1, x1 - x0, T - WAND, Z + h - g + 1, F.stein2, QUADER, name);
  s.kiste(x0 - 0.5, WAND, Z + h, x1 - x0 + 1, T - WAND + 0.5, 1, F.sims, MARMOR);
  for (const [x, t, w, d] of [
    [x0, WAND, 0.8, T - WAND],
    [x1 - 0.8, WAND, 0.8, T - WAND],
    [x0, T - 0.8, x1 - x0, 0.8],
  ])
    s.kiste(x, t, Z + h + 1, w, d, 2, F.stein, QUADER);
  s.kiste(57.4, T, Z, 5.2, 0.2, 9.6, F.sims, MARMOR, name + ' · Tür');
  s.kiste(58, T + 0.2, Z, 4, 0.12, 9, F.zeder, HOLZ, name + ' · Tür');
  for (const u of [1, 4.2, 7.4]) s.kiste(58, T + 0.3, Z + u, 4, 0.08, 0.5, F.bronze, BRONZE);
  s.kiste(58.6, T + 0.34, Z + 3.4, 2.8, 0.24, 0.5, F.eiche, HOLZ); // Riegel
  brueckenkopf(b, 'Stufen · ' + name, 60, nord, T);
}
/** Pinchas HaMalbisch und Osei Chawitin neben Nikanor (Middot 1:4) */
function neben(b) {
  const z = HOEHE.jisrael,
    [x0, x1, d, h] = [182, 187, 0.6, 9];
  for (const { id, y0, y1 } of NEBEN) {
    const name = id === 'pinchas' ? 'Kammer des Pinchas HaMalbisch' : 'Kammer der Osei Chawitin',
      y = (y0 + y1) / 2;
    b.mauer(name, true, y0, y1, x0, d, z, z + h, [[y, 2.8, z, z + 6.4]], F.stein2, QUADER);
    for (const v of [y0, y1 - d]) b.kasten(x0 + d, v, z, x1 - x0 - d, d, h, F.stein2, QUADER, name);
    b.kasten(x0 - 0.4, y0 - 0.4, z + h, x1 - x0 + 0.4, y1 - y0 + 0.8, 0.7, F.sims, MARMOR);
    for (const v of [y - 1.4 - 0.4, y + 1.4]) b.kasten(x0 - 0.12, v, z, 0.12, 0.4, 6.8, F.zeder, HOLZ, name + ' · Türrahmen'); // prettier-ignore
    b.kasten(x0 - 0.12, y - 1.4, z + 6.4, 0.12, 2.8, 0.4, F.zeder, HOLZ);
    const [a, e] = [y0 + d, y1 - d];
    lampe(b, 184.2, y, z + 6, z + h, [x0 + d, x1, a, e]);
    if (id === 'pinchas') {
      // Borde mit gefalteten Kutonot, Gürteln und Kopfbedeckungen
      for (const k of [0, 1, 2, 3]) {
        const zz = z + 0.4 + k * 1.35;
        b.kasten(x1 - 1, a, zz - 0.12, 1, e - a, 0.12, F.zeder, HOLZ);
        for (let i = 0; i < 6; i++) {
          const v = a + 0.25 + i * 1.42;
          for (let q = 0; q < 3 + ((i + k) % 3); q++)
            b.kasten(x1 - 0.95 + (q % 2) * 0.05, v + ((q * 7 + i) % 3) * 0.03, zz + q * 0.17, 0.82, 1.02, 0.15, q % 2 ? '#efeadc' : '#faf8f1', STOFF); // prettier-ignore
          if ((i + k) % 3 === 0) b.kasten(x1 - 0.97, v + 0.35, zz + 0.05, 0.05, 0.3, 0.4, [F.techelet, F.argaman, F.rot][k % 3], STOFF); // prettier-ignore
        }
      }
      b.kasten(x1 - 1, a, z, 1, e - a, 5.2, null, 0, 'Bord mit Gewändern');
      b.kasten(183, a, z, 2.6, 0.9, 1.3, F.zeder, HOLZ, 'Truhe mit Gewändern');
      b.kasten(183, a, z + 1.3, 2.6, 0.9, 0.12, F.eiche, HOLZ);
      b.zeichne((m) => {
        m.beam([183.2, z + 5.4, e - 0.35], [185.7, z + 5.4, e - 0.35], 0.07, F.bronze, 6, BRONZE);
        for (const x of [183.5, 184.3, 185.1]) m.box(x, e - 0.45, z + 1.9, 0.6, 0.16, 3.5, '#f8f5ee', STOFF);
      });
      b.kasten(183.3, e - 0.5, z, 2.5, 0.5, 5.4, null, 0, 'Aufgehängte Gewänder');
    } else {
      // Herd mit der Pfanne, Tisch mit Mehl und Öl (Wajikra 6:13–15; Menachot 9:3)
      b.kasten(x1 - 1.9, a, z, 1.9, 2.3, 1.6, '#a5714d', QUADER, 'Herd der Osei Chawitin');
      b.zeichne((m) => {
        m.box(x1 - 1.95, a + 0.7, z + 0.3, 0.1, 0.9, 0.7, DUNKEL, 0);
        m.cylinder(x1 - 0.95, a + 1.15, z + 1.62, 0.6, 0.14, '#3a3029', 14, 0.75, BRONZE);
        for (const [u, v] of [
          [-0.28, 0],
          [0.28, 0.1],
          [0, -0.3],
        ])
          m.cylinder(x1 - 0.95 + u, a + 1.15 + v, z + 1.76, 0.22, 0.1, '#c99a55', 8, 0.2);
        m.fuege('flammen', {
          x: x1 - 1.75,
          y: a + 1.15,
          z: z + 0.35,
          breite: 0.5,
          hoehe: 0.55,
          licht: 0.35,
          raum: [x0 + d, x1, a, e, z + h],
        });
      });
      tisch(b, 'Tisch der Osei Chawitin', x1 - 1.6, a + 3.4, z, 1.5, 3.4, 1.8);
      b.zeichne((m) => {
        m.cylinder(x1 - 0.85, a + 4.1, z + 1.8, 0.3, 0.3, F.eiche, 10, 0.5, HOLZ);
        m.ellipsoid(x1 - 0.85, a + 4.1, z + 2.08, 0.42, 0.42, 0.2, '#f3ead6', 10, 5);
        for (let i = 0; i < 6; i++) m.cylinder(x1 - 1.25 + (i % 2) * 0.5, a + 5 + (i >> 1) * 0.5, z + 1.8, 0.2, 0.14, '#e8d3a4', 8, 0.18); // prettier-ignore
      });
      for (const v of [0.6, 1.9]) krug(b, x1 - 0.7, e - v, z, 0.55, 1.5, v > 1 ? '#a86f49' : '#8f8a56', 'Krug mit Öl');
    }
  }
}
/** Kammern unter dem Hof Jisraels, offen zur Ezrat Naschim (Middot 2:6) */
function schir(b) {
  const z = HOEHE.nashim,
    X = NASHIM.x0,
    {
      x: hinten,
      breite: w,
      hoehe: h,
      tuer: [tb, th],
    } = SCHIR;
  for (const [nr, y] of SCHIR.y.entries()) {
    const name = 'Kammer der Instrumente';
    b.platte(187, X, y - w / 2, y + w / 2, z);
    b.mauer(name, true, y - w / 2, y + w / 2, X - 1, 1, z, z + h, [[y, tb, z, z + th]], F.stein, QUADER);
    for (const v of [y - tb / 2 - 0.4, y + tb / 2]) b.kasten(X, v, z, 0.12, 0.4, th + 0.4, F.zeder, HOLZ, name + ' · Türrahmen'); // prettier-ignore
    b.kasten(X, y - tb / 2, z + th, 0.12, tb, 0.4, F.zeder, HOLZ);
    // Wände und Decke des Raums unter dem Hof
    for (const v of [y - w / 2, y + w / 2 - 0.05]) b.kasten(hinten, v, z, 8, 0.05, h, F.stein2, QUADER);
    b.kasten(hinten, y - w / 2, z, 0.05, w, h, F.stein2, QUADER);
    // Ein Geländer hält die Instrumente beisammen; bis dahin geht man.
    b.kasten(186.6, y - w / 2, z + 1.5, 0.16, w, 0.16, F.zeder, HOLZ);
    for (let i = 0; i <= 4; i++) b.kasten(186.6, y - w / 2 + ((w - 0.16) * i) / 4, z, 0.16, 0.16, 1.5, F.zeder, HOLZ);
    b.kasten(186.6, y - w / 2, z, 0.3, w, 1.66, null, 0, 'Geländer vor den Instrumenten');
    for (const k of [0, 1]) b.kasten(180, y - w / 2, z + 0.7 + k * 2.6, 1.6, w, 0.14, F.zeder, HOLZ);
    b.kasten(182.6, y - w / 2, z + 0.5, 2.4, w, 0.14, F.zeder, HOLZ);
    b.zeichne((m) => {
      const saiten = (x, v, zz, g, n, farbe) => {
        // Schallkasten unten, zwei Arme, Joch und Saiten
        m.box(x - 0.18, v - 0.45 * g, zz, 0.36, 0.9 * g, 0.5 * g, farbe, HOLZ);
        m.beam([x, zz + 0.45 * g, v - 0.4 * g], [x, zz + 1.7 * g, v - 0.62 * g], 0.07 * g, farbe, 6, HOLZ);
        m.beam([x, zz + 0.45 * g, v + 0.4 * g], [x, zz + 1.7 * g, v + 0.62 * g], 0.07 * g, farbe, 6, HOLZ);
        m.beam([x, zz + 1.62 * g, v - 0.72 * g], [x, zz + 1.62 * g, v + 0.72 * g], 0.06 * g, farbe, 6, HOLZ);
        for (let i = 0; i < n; i++) {
          const u = (i / (n - 1) - 0.5) * 0.6 * g;
          m.beam(
            [x + 0.06, zz + 0.4 * g, v + u * 0.8],
            [x + 0.06, zz + 1.6 * g, v + u * 1.5],
            0.012,
            '#efe3c6',
            3,
            STOFF,
          );
        }
      };
      if (nr) {
        // Süden: sechs Newalim, Chalilim und die eine Zimbel (Arachin 2:3, 2:5)
        for (let i = 0; i < 4; i++) saiten(183.8, y - 2.9 + i * 1.95, z + 0.64, 1.25, 6, '#8a5a34');
        for (let i = 0; i < 2; i++) saiten(180.8, y - 1.6 + i * 3.2, z + 0.84, 1.1, 6, '#9b6a3d');
        for (let i = 0; i < 4; i++) m.beam([180.4, z + 3.6, y - 3 + i * 0.5], [181.4, z + 3.6, y - 2.9 + i * 0.5], 0.07, '#d8b06a', 7, HOLZ); // prettier-ignore
        for (const v of [1, 2.2]) m.cylinder(180.8, y + v, z + 3.44, 0.5, 0.12, F.bronze, 16, 0.2, BRONZE);
      } else {
        // Norden: neun Kinnorot, »nicht weniger als neun« (Arachin 2:5)
        for (let i = 0; i < 5; i++) saiten(183.8, y - 3.1 + i * 1.55, z + 0.64, 1, 7, i % 2 ? '#a8693f' : '#8d6238');
        for (let i = 0; i < 4; i++) saiten(180.8, y - 2.7 + i * 1.8, z + 0.84, 1, 7, i % 2 ? '#8d6238' : '#b57a48');
      }
    });
    lampe(b, 189, y, z + 4.3, z + h, [SCHIR.x, 192, y - SCHIR.breite / 2, y + SCHIR.breite / 2]);
  }
}
/** Holzstoß, die Lagen abwechselnd längs und quer */
function stapel(b, name, x, y, z, l, bb, lagen, farbe = '#9a7550') {
  b.zeichne((m) => {
    for (let k = 0; k < lagen; k++)
      for (let i = 0; i < bb; i++) {
        const h = z + 0.4 + k * 0.72;
        if (k % 2)
          m.beam([x + (i + 0.5) * (l / bb), h, y], [x + (i + 0.5) * (l / bb), h, y + bb], 0.38, farbe, 6, HOLZ);
        else m.beam([x, h, y + i + 0.5], [x + l, h, y + i + 0.5], 0.38, i % 2 ? farbe : '#8b6846', 6, HOLZ);
      }
  });
  b.kasten(x, y, z, l, bb, 0.78 + (lagen - 1) * 0.72, null, 0, name);
}
/** Einrichtung der vier ungedeckten Höfe in den Ecken der Ezrat Naschim (Middot 2:5) */
function naschim(b) {
  const z = HOEHE.nashim;
  // Nordosten: Holz, geprüft und ungeprüft. Alles Holz ist recht außer Ölbaum und Weinstock (Tamid 2:3).
  stapel(b, 'Holz für den Altar', 300, 8, z, 12, 6, 5);
  stapel(b, 'Holz für den Altar', 300, 19, z, 12, 6, 4);
  stapel(b, 'Holz für den Altar', 316.4, 2, z, 8, 5, 4, '#a5825c');
  stapel(b, 'Ungeprüftes Holz', 317, 26, z, 7, 5, 2, '#7d5f43');
  for (const y of [28.6, 32.6]) {
    tisch(b, 'Tisch zum Prüfen des Holzes', 299, y, z, 5, 1.8, 1.8, F.zeder, HOLZ);
    b.zeichne((m) => {
      for (let i = 0; i < 3; i++) m.beam([299.5, z + 2, y + 0.4 + i * 0.5], [303.4, z + 2, y + 0.4 + i * 0.5], 0.2, i % 2 ? '#8b6846' : '#a5825c', 6, HOLZ); // prettier-ignore
    });
  }
  b.zeichne((m) => {
    for (let i = 0; i < 9; i++)
      m.beam([308.6 + (i % 3) * 0.9, z + 0.25 + (i % 2) * 0.35, 29 + (i % 4)], [310.6 + (i % 4) * 0.5, z + 0.3 + (i % 3) * 0.3, 31.6 + (i % 3) * 0.7], 0.24, '#5f4a36', 5, HOLZ); // prettier-ignore
  });
  // in einem Verschlag, damit es nicht unter das geprüfte gerät
  for (const [x, y, w, d] of [
    [308.2, 28.6, 4.6, 0.2],
    [308.2, 33.8, 4.6, 0.2],
    [308.2, 28.6, 0.2, 5.4],
    [312.6, 28.6, 0.2, 5.4],
  ])
    b.kasten(x, y, z, w, d, 0.9, F.zeder, HOLZ);
  b.kasten(308.2, 28.6, z, 4.6, 5.4, 0.9, null, 0, 'Wurmstichiges Holz', { niedrig: true });

  // Südosten: Kessel über dem Feuer, Tische, Holz. »Und sie legen es unter den Kessel« (Middot 2:5; Bamidbar 6:18)
  for (let i = 0; i < 3; i++) {
    const [x, y, r] = [298 + i * 9, 122, 2.2];
    b.zeichne((m) => {
      for (let k = 0; k < 3; k++) {
        const w = (k / 3) * 2 * PI + 0.5;
        m.box(x + cos(w) * 1.7 - 0.4, y + sin(w) * 1.7 - 0.4, z, 0.8, 0.8, 1, '#8c8071', QUADER);
      }
      m.cylinder(x, y, z + 1, 1.3, 0.5, '#5f4c3b', 14, 2, BRONZE);
      m.cylinder(x, y, z + 1.5, 2, 1.3, '#6c5b4a', 14, 2.15, BRONZE);
      m.cylinder(x, y, z + 2.82, 1.95, 0.02, '#7a5a38', 14, 1.95);
      for (let k = 0; k < 5; k++) {
        const w = k * 1.3;
        m.beam([x - cos(w) * 1.3, z + 0.14, y - sin(w) * 1.3], [x + cos(w) * 1.1, z + 0.36, y + sin(w) * 1.1], 0.14, '#4d3526', 5, HOLZ); // prettier-ignore
      }
      m.fuege('flammen', {
        x,
        y,
        z: z + 0.2,
        breite: 1.8,
        hoehe: 1.1,
        licht: 0.7,
        raum: [NASHIM.x1 - 38.6, NASHIM.x1, NASHIM.y1 - 38.6, NASHIM.y1, z + 40],
      });
      m.fuege('rauch', { x, y, z: z + 2.8, breite: 1.4, hoehe: 9, staerke: 0.25, tempo: 0.4 });
    });
    b.rund(x, y, z, r, 2.85, null, 0, 'Kessel der Nesirim');
  }
  tisch(b, 'Tisch der Nesirim', 300, 129, z, 7, 2, 1.8);
  tisch(b, 'Tisch der Nesirim', 311, 129, z, 7, 2, 1.8);
  b.zeichne((m) => {
    for (const x of [301, 303, 305.4, 312, 314.6, 316.6]) m.cylinder(x, 130, z + 1.8, 0.4, 0.3, '#b8794c', 10, 0.65);
  });
  stapel(b, 'Brennholz der Nesirim', 318.6, 108, z, 6, 4, 2, '#7d5f43');
  for (const [x, y] of [
    [292.6, 131],
    [294.6, 132],
  ])
    krug(b, x, y, z, 0.9, 2.3, '#a86f49', 'Krug mit Wasser');
  for (const y of [111, 114]) b.kasten(290, y, z, 1.2, 2.4, 0.9, F.sims, MARMOR, 'Steinbank', { niedrig: true }); // hier schert man das Haar

  // Nordwesten: in den Boden eingelassenes Tauchbad mit Stufen, daneben ein Raum zum Entkleiden
  const { x0, x1, y0, y1 } = BAD;
  b.zeichne((m) => {
    for (const [x, y, w, d] of [
      [x0 - 0.6, y0 - 0.6, x1 - x0 + 1.2, 0.6],
      [x0 - 0.6, y1, x1 - x0 + 1.2, 0.6],
      [x0 - 0.6, y0, 0.6, y1 - y0],
      [x1, y0, 0.6, y1 - y0],
    ])
      m.box(x, y, z, w, d, 0.5, F.marmor, MARMOR);
    for (let i = 0; i < 5; i++) m.box(x1 - (i + 1) * 0.8, y0, z - 4, 0.8, y1 - y0, 3.4 - i * 0.6, F.marmor, MARMOR);
    m.box(x0, y0, z - 0.95, x1 - x0, y1 - y0, 0.03, '#5d99a8', WASSER);
  });
  b.kasten(x0 - 0.6, y0 - 0.6, z, x1 - x0 + 1.2, y1 - y0 + 1.2, 0.5, null, 0, 'Tauchbad der Mezoraim', {
    niedrig: true,
  });
  tuchstange(b, 220.4, 12.4, z, 4.4, true, 4);
  b.kasten(218.6, 20.4, z, 4.4, 1.2, 0.9, F.sims, MARMOR, 'Steinbank', { niedrig: true });
  for (const [i, f] of ['#e9e0cd', '#d8ccb2', '#f2ede1'].entries()) b.kasten(219 + i * 1.3, 20.6, z + 0.9, 1, 0.8, 0.3, f, STOFF); // prettier-ignore
  b.mauer('Trennwand am Tauchbad', false, 192, 200, 25, 0.8, z, z + 6, [[196.6, 3, z, z + 5.4]], F.stein2, QUADER);
  b.mauer('Trennwand am Tauchbad', true, 25.8, 34, 200, 0.8, z, z + 6, [], F.stein2, QUADER);
  b.kasten(192, 30, z, 1.2, 5, 0.9, F.sims, MARMOR, 'Steinbank', { niedrig: true });
  b.kasten(192.2, 31, z + 0.9, 0.8, 1.2, 0.12, '#e9e0cd', STOFF);

  // Südwesten: Wein in großen Krügen, Öl in kleinen, Maße auf dem Tisch
  for (let i = 0; i < 12; i++) krug(b, 199 + (i % 4) * 3.4, 119.4 + Math.floor(i / 4) * 4.4, z, 1.25, 3.5, i % 5 ? '#b8794c' : '#a4643c', 'Krug mit Wein'); // prettier-ignore
  for (let i = 0; i < 10; i++) krug(b, 215 + (i % 5) * 1.9, 128.6 + Math.floor(i / 5) * 2.4, z, 0.7, 1.9, i % 3 ? '#97905a' : '#a68b58', 'Krug mit Öl'); // prettier-ignore
  tisch(b, 'Tisch mit Maßen', 214, 114, z, 6, 2, 1.8);
  b.zeichne((m) => {
    // Hin, Halbhin und kleiner (Menachot 9:2)
    for (let i = 0; i < 6; i++) m.cylinder(214.7 + i * 0.95, 115, z + 1.8, 0.36 - i * 0.04, 0.8 - i * 0.1, F.bronze, 10, 0.32 - i * 0.035, BRONZE); // prettier-ignore
  });
  // Bord mit Lagen kleiner Krüge an der Westwand
  for (const k of [0, 1]) {
    b.kasten(192, 101, z + 1.4 + k * 1.9, 1.3, 9, 0.16, F.zeder, HOLZ);
    for (let i = 0; i < 7; i++) krug(b, 192.65, 101.8 + i * 1.22, z + 1.56 + k * 1.9, 0.42, 1.1, (i + k) % 2 ? '#97905a' : '#b8794c', null); // prettier-ignore
  }
  b.kasten(192, 101, z, 1.3, 9, 4.6, null, 0, 'Bord mit Krügen');
}
/** Tauchbad der Mezoraim im Boden der Ezrat Naschim; bau.js spart das Pflaster aus */
export const BAD = { x0: 203, x1: 215, y0: 10, y1: 20, tief: 4 };

/** Beit HaMoked: was über den Bau in bau.js hinaus zur Einrichtung gehört */
function moked(b) {
  const z = MOKED.z,
    [kx, ky, w, d, h] = [22.5, -18.1, 2.5, 2.6, 6];
  // »Und ein Beit Kisse schel Kawod: Fand man es verschlossen, wusste man, dass jemand darin ist« (Tamid 1:1). Lage: Annahme
  b.kasten(kx, ky, z, 0.2, d, h, F.zeder, HOLZ);
  b.kasten(kx, ky, z, w, 0.2, h, F.zeder, HOLZ);
  b.kasten(kx, ky, z + h, w, d, 0.2, F.eiche, HOLZ);
  b.kasten(kx, ky - 0.2, z, w, d + 0.2, h, null, 0, 'Beit Kisse schel Kawod');
  b.kasten(kx + 0.55, ky - 0.08, z + 0.1, 1.5, 0.08, 5, F.eiche, HOLZ);
  for (const u of [0.7, 4.2]) b.kasten(kx + 0.55, ky - 0.13, z + u, 1.5, 0.05, 0.3, F.bronze, BRONZE);
  b.kasten(kx + 0.35, ky - 0.17, z + 2.5, 0.75, 0.09, 0.22, F.bronze, BRONZE); // Riegel
  // Zwölf Brote und ihre Formen (Menachot 11:1)
  b.zeichne((m) => {
    for (let i = 0; i < 5; i++)
      m.box(47.5 + i * 0.66, -13.6, z + 1.85, 0.5, 0.9, 0.35, i % 2 ? '#c9954f' : '#d6a864', 0);
    for (const k of [1.2, 2.4, 3.6]) for (let i = 0; i < 3; i++) m.box(50.45, -11.2 + i * 0.95, z + k + 0.13, 0.5, 0.7, 0.32, (i + k) % 2 > 1 ? '#c9954f' : F.gold, 0); // prettier-ignore
    m.ellipsoid(49.4, -6.7, z + 1.85, 1, 1, 0.7, '#a5714d', 12, 6);
    m.box(47.98, -7.2, z + 0.4, 0.12, 1, 0.9, DUNKEL, 0);
    m.fuege('flammen', { x: 48.15, y: -6.7, z: z + 0.45, breite: 0.5, hoehe: 0.5, licht: 0.4, raum: MOKED.innen });
  });
  lampe(b, 47.6, -9.2, z + 6.4, z + MOKED.h, MOKED.innen.slice(0, 4), 0.42);
  krug(b, 46, -5.9, z, 0.6, 1.6, '#b8794c', 'Krug mit Wasser');
  // Hürden für die Lämmer
  for (const [x, y, bb, dd] of [
    [19, -11.1, 3.2, 0.14],
    [22.1, -14.5, 0.14, 1],
  ])
    for (const u of [0.5, 1.1, 1.6]) b.kasten(x, y, z + u, bb, dd, 0.16, F.eiche, HOLZ);
  for (const [x, y] of [
    [19, -11.1],
    [20.6, -11.1],
    [22.1, -11.1],
    [22.1, -13.6],
  ])
    b.kasten(x - 0.05, y - 0.03, z, 0.2, 0.2, 1.9, F.eiche, HOLZ);
  b.kasten(19, -11.13, z, 3.3, 0.2, 1.9, null, 0, 'Hürde für die Lämmer');
  b.kasten(22.05, -14.5, z, 0.24, 1, 1.9, null, 0, 'Hürde für die Lämmer');
}
/** Beit HaChalifot: Borde für die Messer an beiden Enden des Ulam (Middot 4:7); »Messer« nach Esra 1:9 */
function chalifot(b) {
  const z = HEICHAL.boden,
    x = HEICHAL.ulam[0] + 1.6;
  for (const y of [HEICHAL.vorn[0] + 5, HEICHAL.vorn[1] - 5.8]) {
    b.kasten(x, y, z, 7.6, 0.8, 5.6, F.zeder, HOLZ, 'Bord mit Messern');
    const vorn = y < M ? y + 0.8 : y - 0.05;
    b.zeichne((m) => {
      for (let k = 0; k < 3; k++)
        for (let i = 0; i < 8; i++) {
          const u = x + 0.4 + i * 0.92,
            zz = z + 0.9 + k * 1.6;
          m.box(u, vorn, zz, 0.56, 0.05, 1.1, '#3a2a1c', 0);
          m.box(u + 0.2, vorn + (y < M ? 0.05 : -0.05), zz + 0.12, 0.14, 0.05, 0.62, '#dfe3e6', SILBER);
          m.box(u + 0.17, vorn + (y < M ? 0.05 : -0.05), zz + 0.72, 0.2, 0.06, 0.26, F.gold, GOLDM);
        }
    });
  }
}
