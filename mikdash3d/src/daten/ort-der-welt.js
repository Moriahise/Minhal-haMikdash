// »Ort der Welt«: vom Punkt zum Kreis. Die Folge der Kreise ist wörtlich Tanchuma, Kedoschim 10; alle Stellen wurden im
// hebräischen Text auf Sefaria nachgelesen. Auswertung der Vorlage und Rechenproben: ORT_DER_WELT.md.
//
// Kreis: { id, name, he, weite (halbe Bildbreite in Ellen), text, stellen: [[Stelle, Vermerk]…], annahme? }
export const KREISE = [
  {
    id: 'punkt',
    name: 'Der Punkt',
    he: 'אֶבֶן הַשְּׁתִיָּה',
    weite: 7,
    text: 'Im Kodesch HaKodaschim liegt ein Stein, drei Finger hoch. Er heißt Schetija, »Gründung«, denn von ihm aus wurde die Welt gegründet.',
    stellen: [
      ['Joma 5:2', 'der Stein, drei Finger hoch, »Schetija hieß er«'],
      ['Joma 54b', '»von ihm aus wurde die Welt gegründet«'],
    ],
    annahme: 'Lage in der Raummitte und Form des Steins. Tanchuma setzt ihn »vor den Aron«.',
  },
  {
    id: 'kodaschim',
    name: 'Kodesch HaKodaschim',
    he: 'קֹדֶשׁ הַקֳּדָשִׁים',
    weite: 17,
    text: 'Zwanzig mal zwanzig Ellen um den Punkt. Ein Mensch, an einem Tag, zu einer Stunde: der Kohen Gadol an Jom Kippur.',
    stellen: [
      ['Kelim 1:9', 'wer eintreten darf'],
      ['Middot 4:7', 'zwanzig Ellen'],
    ],
  },
  {
    id: 'heichal',
    name: 'Heichal',
    he: 'הַהֵיכָל',
    weite: 78,
    text: 'Der Aron steht in der Mitte des Heichal. Eintreten darf nur, wer Hände und Füße geheiligt hat.',
    stellen: [
      ['Tanchuma, Kedoschim 10', '»und der Aron in der Mitte des Heichal«'],
      ['Kelim 1:9', 'nur mit geheiligten Händen und Füßen'],
    ],
  },
  {
    id: 'mikdasch',
    name: 'Beit HaMikdasch',
    he: 'בֵּית הַמִּקְדָּשׁ',
    weite: 385,
    text: 'Hof um Hof steigt die Heiligkeit zum Punkt hin an. Jede Grenze sagt, wer hier stehen darf.',
    stellen: [
      ['Tanchuma, Kedoschim 10', '»und der Heichal in der Mitte des Beit HaMikdasch«'],
      ['Kelim 1:8–9', 'die Stufen vom Tempelberg bis nach innen'],
      ['Middot 2:1', 'fünfhundert mal fünfhundert Ellen, nach allen Seiten ungleich weit'],
    ],
  },
  {
    id: 'jerusalem',
    name: 'Jerusalem',
    he: 'יְרוּשָׁלַיִם',
    weite: 2300,
    text: 'Das Beit HaMikdasch steht in der Mitte Jerusalems. Innerhalb der Mauer isst man Kodaschim Kalim und den zweiten Zehnten.',
    stellen: [
      ['Tanchuma, Kedoschim 10', '»und das Beit HaMikdasch in der Mitte Jerusalems«'],
      ['Kelim 1:8', 'innerhalb der Mauer'],
    ],
    annahme: 'Der Verlauf der Mauer ist nur angedeutet.',
  },
  {
    id: 'land',
    name: 'Land Israel',
    he: 'אֶרֶץ יִשְׂרָאֵל',
    weite: 560000,
    text: 'Jerusalem liegt in der Mitte des Landes. Nur von hier kommen Omer, Erstlinge und die zwei Brote.',
    stellen: [
      ['Tanchuma, Kedoschim 10', '»und Jerusalem in der Mitte des Landes Israel«'],
      ['Kelim 1:6', 'was nur aus dem Land gebracht wird'],
    ],
    annahme: 'Der Umriss ist eine Skizze, keine Grenzkarte.',
  },
  {
    id: 'welt',
    name: 'Die Welt',
    he: 'הָעוֹלָם',
    weite: 34e6,
    text: '»Er ist der Ort der Welt, und nicht ist Seine Welt Sein Ort.« Darum heißt der Ewige HaMakom, der Ort.',
    stellen: [
      ['Bereschit Rabba 68:9', 'warum man Ihn »Ort« nennt'],
      ['Tanchuma, Kedoschim 10', '»das Land Israel liegt in der Mitte der Welt«'],
      ['Bereschit 21:33', 'Awraham ruft dort den »E-l Olam« an'],
    ],
  },
];

/** Meinungen zur Frage, von wo aus die Welt erschaffen wurde (Joma 54b) */
export const MEINUNGEN = [
  ['Rabbi Elieser', 'von ihrer Mitte aus'],
  ['Rabbi Jehoschua', 'von den Seiten her'],
  ['Rabbi Jizchak', 'von einem Stein, den der Heilige ins Meer warf'],
  ['Die Weisen', 'von Zion aus'],
];

/** Zahlenwerte als Remes. Nur hier und in der Prüfung; Maße und Halacha hängen nie davon ab (Awot 3:18). */
export const REMES = [
  { he: 'מקום', wert: 186, name: 'Makom', sinn: 'Ort' },
  { he: 'נקודה', wert: 165, name: 'Nekuda', sinn: 'Punkt' },
  { he: 'אל עולם', wert: 177, name: 'E-l Olam', sinn: 'G-tt der Welt' },
  { he: 'בראשית', wert: 913, name: 'Bereschit', sinn: 'Am Anfang' },
];
/** Der erste Vers der Tora: 2701 = 37 × 73, zugleich das Dreieck 1 + 2 + … + 73 */
export const ERSTER_VERS = { he: 'בראשית ברא אלהים את השמים ואת הארץ', wert: 2701 };
/** Umfang und Durchmesser: geschrieben קוה (111), gelesen קו (106), 1 Melachim 7:23. 3 × 111/106 = 3,14151 */
export const KREISMASS = { geschrieben: 'קוה', gelesen: 'קו' };

const WERT = Object.fromEntries(
  [...'אבגדהוזחטיכלמנסעפצקרשת'].map((c, i) => [c, i < 10 ? i + 1 : i < 19 ? (i - 8) * 10 : (i - 17) * 100]),
);
const ENDE = { ך: 'כ', ם: 'מ', ן: 'נ', ף: 'פ', ץ: 'צ' };
/** Einfacher Zahlenwert (Mispar Hechrachi); Vokale und Zeichen zählen nicht. */
export const zahlenwert = (wort) => [...wort].reduce((s, c) => s + (WERT[ENDE[c] || c] || 0), 0);
