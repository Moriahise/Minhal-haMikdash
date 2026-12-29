// Wohin die Kamera bei einem Dienst fährt: so nah, dass man die Handelnden erkennt, und von einer Seite, auf der weder
// Mauer noch Altar davorsteht. Dienste ohne Eintrag behalten den Blick aus »Dienst folgen«.
//
// ziel [Ost, Höhe, Süd] in Ellen wie in mikdash/orte.js; yaw 0 = von Osten, π/2 = von Süden.
// hoch: was auf hochkant gehaltenen Schirmen anders ist.
import { strassenhoehe } from '../../mikdash/masse.js';

const KIJOR = {
    ziel: [133, 18, 113],
    abstand: 42,
    yaw: -1.95,
    pitch: 0.52,
    hoch: { ziel: [131, 18, 111], abstand: 48 },
  },
  KREIS = { ziel: [121, 18, 122], abstand: 38, yaw: -1.35, pitch: 0.55 }, // vor der Lischkat HaGasit
  FEUER = { ziel: [150, 26, 80], abstand: 46, yaw: 0.95, pitch: 0.55 }, // oben auf dem Misbeach
  RAMPE = { ziel: [151, 21, 104], abstand: 44, yaw: 0.6, pitch: 0.62 },
  NORDEN = {
    ziel: [147, 17, 32],
    abstand: 42,
    yaw: 0.35,
    pitch: 0.5,
    hoch: { ziel: [142, 17, 32], abstand: 48, yaw: 0.2 },
  }, // Ringe, Pfeiler und Tische
  // danach zu den Haken und Tischen; aufrecht schaut man die Reihe der Träger entlang
  ZURUECK = { ...NORDEN, bogen: 1, hoch: { ziel: [141, 17, 21], abstand: 46, yaw: 0.13 } },
  RING_FRUEH = { ziel: [138, 17, 35], abstand: 27, yaw: 0.75, pitch: 0.42, hoch: { ziel: [135.6, 17, 37.5] } },
  RING_ABEND = { ziel: [160, 17, 35], abstand: 27, yaw: 0.9, pitch: 0.42, hoch: { ziel: [158, 17, 37] } },
  // Über Eck, damit man sieht, wie ein Wurf beide Wände trifft; der Flug dorthin geht im Bogen über den Misbeach.
  ECKE_NO = { ziel: [164, 19.5, 61.5], abstand: 23, yaw: -0.7, pitch: 0.34, bogen: 0.5 },
  ECKE_SW = { ziel: [134, 19.5, 91.5], abstand: 23, yaw: 2.3, pitch: 0.4, bogen: 1.3 },
  // Zwischen Misbeach und Ulam. Die Kamera dreht immer den kürzeren Weg: Mit yaw unter 1.19 führt er vom Kijor über
  // Osten hierher, sonst durch die Mauer des Ulam.
  TOR = { ziel: [118, 21, 70], abstand: 46, yaw: 1.12, pitch: 0.52, hoch: { ziel: [118, 22, 69], abstand: 48 } },
  // Jom Kippur: sein Stier zwischen Ulam und Misbeach, die Böcke im Nordosten, der vierte Absatz vor dem Heichal und
  // die Parochet von Osten her. Hinter die Parochet geht die Kamera nie.
  STIERRING = { ziel: [136, 16, 44], abstand: 27, yaw: 0.6, pitch: 0.42, hoch: { abstand: 34 } },
  STIER = { ziel: [134.4, 18, 57.6], abstand: 24, yaw: 2.6, pitch: 0.42, hoch: { abstand: 30 } },
  LOSE = { ziel: [161, 18, 48.6], abstand: 25, yaw: -0.95, pitch: 0.42, hoch: { abstand: 32 } },
  ABSATZ = { ziel: [121.6, 21, 81], abstand: 24, yaw: 1.1, pitch: 0.42, hoch: { abstand: 30 } },
  PAROCHET = { wie: 'innen', ziel: [60, 23, 68], abstand: 26, yaw: 0.22, pitch: 0.26, hoch: { ziel: [58, 23, 68] } },
  STUFEN = { ziel: [114, 24, 70], abstand: 56, yaw: 0.8, pitch: 0.5, hoch: { abstand: 60, yaw: 1.15 } },
  DUCHAN = { ziel: [172, 18, 72], abstand: 34, yaw: 1.85, pitch: 0.4 },
  INNEN = { wie: 'innen', ziel: [79, 24, 69], abstand: 21, yaw: 1.12, pitch: 0.36, hoch: { ziel: [80, 24, 69] } },
  WASSERTOR = { ziel: [122, 40, 137], abstand: 44, yaw: -1.4, pitch: 0.16 }, // von Norden, aus der Höhe des Bades
  PARWA = { ziel: [156, 37, -3], abstand: 44, yaw: 1.4, pitch: 0.18 }, // von Süden, durch die Öffnung in der Mauer
  HOF = { ziel: [142, 18, 68], abstand: 105, yaw: 0.62, pitch: 0.68 },
  // Pessach: über die Reihen der Kohanim hinweg, von den Ringen bis zum Jesod
  REIHEN = {
    ziel: [150, 17, 38],
    abstand: 46,
    yaw: -0.5,
    pitch: 0.5,
    hoch: { ziel: [149, 15, 39], abstand: 54, yaw: -0.35 },
  },
  FELD = { wie: 'gesamt', ziel: [588.5, -55, 208], abstand: 34, yaw: 1.2, pitch: 0.3 }, // die Schnitter, dahinter die Gerste
  OMERWERK = { ziel: [165, 17, 111], abstand: 33, yaw: -1.12, pitch: 0.6, hoch: { ziel: [165, 17, 111], abstand: 42 } }, // von Norden, über die Stufen
  OMERTISCH = { ziel: [170, 18, 75.5], abstand: 24, yaw: 0.9, pitch: 0.42 },
  SCHWINGEN = { ziel: [169.6, 18, 74], abstand: 25, yaw: 1.15, pitch: 0.4, hoch: { abstand: 30 } }, // Schawuot: Brote und Lämmer
  MATTE = { wie: 'gesamt', ziel: [56, 12, -30.5], abstand: 30, yaw: -1.25, pitch: 0.5, hoch: { abstand: 38 } }, // im Chel, von Norden
  OFEN = { wie: 'gesamt', ziel: [48.4, 18.4, -7.4], abstand: 4.4, yaw: -2.3, pitch: 0.12, hoch: {} }, // in der Kammer selbst
  LESUNG = { ziel: [168, 18, 87], abstand: 32, yaw: 1.1, pitch: 0.42, hoch: { abstand: 38 } },
  HERAUF = { wie: 'gesamt', ziel: [190, -6, 398], abstand: 46, yaw: 0.9, pitch: 0.35 }, // vor dem Chulda-Tor
  HALLE = { wie: 'gesamt', ziel: [215, 12, 344], abstand: 62, yaw: -1.2, pitch: 0.42 }, // auf dem Berg, von Norden, vor der Halle
  OSTSEITE = { wie: 'gesamt', ziel: [364, 12, 210], abstand: 80, yaw: 2.75, pitch: 0.4 }, // den Weg im Osten hinauf
  FRAUENHOF = { wie: 'nashim', ziel: [262, 9, 67.5], abstand: 60, yaw: 0.35, pitch: 0.5 },
  // Sukkot: am Teich, am Wassertor von innen, an den silbernen Schalen; die Arawa von oben über alle vier Seiten
  SCHILOACH = { wie: 'gesamt', ziel: [172, -202, 1738], abstand: 34, yaw: 0.5, pitch: 0.36, hoch: { abstand: 42 } },
  STRASSENBLICK = (y) => ({ wie: 'gesamt', ziel: [190, strassenhoehe(y) + 3, y], abstand: 76, yaw: 0.45, pitch: 0.24, hoch: { abstand: 96 } }), // prettier-ignore
  STRASSE = [1590, 1290, 990, 690].map(STRASSENBLICK),
  AUFWEG = { wie: 'gesamt', ziel: [192, -6, 425], abstand: 62, yaw: 0.6, pitch: 0.3, hoch: { abstand: 80 } },
  CHELWEG = { ziel: [230, 8, 162], abstand: 80, yaw: 1.2, pitch: 0.42, hoch: { abstand: 100 } },
  EMPFANG = { ziel: [126, 19, 133], abstand: 26, yaw: -0.95, pitch: 0.42, hoch: { abstand: 32 } },
  SCHALE = { ziel: [138, 26, 89], abstand: 20, yaw: 1.95, pitch: 0.42, hoch: { abstand: 25 } },
  ARAWA = { ziel: [148, 18, 74], abstand: 78, yaw: -0.75, pitch: 0.72, hoch: { abstand: 92 } },
  MAUER = { wie: 'gesamt', ziel: [-102, 46, 387], abstand: 34, yaw: 2.35, pitch: 0.22, hoch: { abstand: 40 } },
  SCHOFAR = { wie: 'nashim', ziel: [201, 17, 67.5], abstand: 21, yaw: 1.1, pitch: 0.16, hoch: { abstand: 26 } },
  VORLESUNG = { wie: 'nashim', ziel: [228, 9, 66], abstand: 46, yaw: 0.5, pitch: 0.45 };

/** [Titelanfang, Blick, danach…]; »danach« ist [Sekunden nach Beginn, Blick], wenn der Dienst den Ort wechselt. */
const BLICKE = [
  [/Terumat HaDeshen/, KIJOR, [65, RAMPE], [200, FEUER]],
  [/^Sidur Ma'aracha/, FEUER],
  [/^(Payis|Kriat Shma)/, KREIS],
  [/^Bringen des Tamid/, KIJOR],
  // Jom Kippur: das Leinentuch über dem Wassertor und über der Parwa, danach der Dienst, zu dem er umgekleidet kommt
  [/^Tevila 1/, WASSERTOR, [64, RING_FRUEH], [110, ECKE_NO], [141, ECKE_SW], [185, FEUER], [230, TOR], [264, INNEN], [376, FEUER], [428, ECKE_SW]], // prettier-ignore
  [/^Musaf des Tages/, STIERRING, [36, ECKE_NO], [70, ECKE_SW], [96, NORDEN], [890, FEUER], [1062, ECKE_SW]],
  [/^Tevila 2/, PARWA, [62, STIER]],
  [/^Goral/, LOSE],
  [/^Vidui 2/, STIER, [82, ABSATZ]],
  [/^Ketoret lifnai/, FEUER, [80, ABSATZ], [134, TOR]],
  [/^Haza'at Dam HaPar/, ABSATZ, [12, TOR]],
  [/^Shechitat Se'ir/, LOSE, [42, TOR]],
  // Er steht im Heichal vor der Parochet, dann am goldenen Altar; danach gießt er den Rest an den westlichen Jesod.
  [/^Haza'ot auf die Parochet/, PAROCHET, [86, INNEN], [164, ABSATZ]],
  [/^Vidui 3/, LOSE, [110, STIER]],
  [/^Tevila 3/, PARWA, [62, RING_FRUEH], [152, FEUER], [286, NORDEN], [620, FEUER], [694, ECKE_SW], [742, RING_ABEND], [792, ECKE_NO], [823, ECKE_SW], [850, NORDEN], [986, FEUER], [1036, ECKE_SW]], // prettier-ignore
  [/^Tevila 4/, PARWA, [62, TOR]],
  [/^Tevila 5/, PARWA, [62, FEUER], [176, TOR], [206, INNEN], [318, KIJOR], [360, HOF]],
  [/^Dishun/, TOR, [38, INNEN]],
  [/^Shechitat HaTamid/, RING_FRUEH, [42, ECKE_NO], [62, ECKE_SW], [97, ZURUECK]],
  [/^Tamid · Nachmittag/, RING_ABEND, [28, ECKE_NO], [47, ECKE_SW], [82, ZURUECK]],
  [/^Korban Pesach/, REIHEN],
  [/^Ketzirat HaOmer/, FELD],
  [/^Omer · Zubereitung/, OMERWERK],
  [/^Minchat HaOmer/, OMERTISCH, [92, ECKE_SW], [118, KIJOR], [150, RAMPE]],
  [/^Keves HaOmer/, RING_FRUEH, [78, ECKE_NO], [108, NORDEN], [240, RAMPE]],
  [/^Korbanot der Shtei/, NORDEN, [470, RAMPE]],
  [/^Shtei HaLechem/, SCHWINGEN, [112, NORDEN], [296, SCHWINGEN]],
  [/^Backen der/, MATTE, [218, OFEN]],
  [/^Bikkurim/, HERAUF, [50, HALLE], [112, OSTSEITE], [232, FRAUENHOF], [290, LESUNG]],
  [/^Nisuch HaMayim · Schabbat/, EMPFANG, [20, SCHALE]],
  [
    /^Nisuch HaMayim/,
    SCHILOACH,
    [44, STRASSE[0]],
    [130, STRASSE[1]],
    [234, STRASSE[2]],
    [337, STRASSE[3]],
    [440, AUFWEG],
    [499, HALLE],
    [565, OSTSEITE],
    [673, CHELWEG],
    [737, EMPFANG],
    [785, SCHALE],
  ],
  [
    /^Millui HeChavit/,
    SCHILOACH,
    [66, STRASSE[0]],
    [167, STRASSE[1]],
    [278, STRASSE[2]],
    [390, STRASSE[3]],
    [500, AUFWEG],
    [556, HALLE],
    [630, OSTSEITE],
    [745, CHELWEG],
    [812, EMPFANG],
  ],
  [/^Arava/, ARAWA],
  [/^Tekiat Schofar/, SCHOFAR],
  [/^Erev Shabbat ·/, MAUER],
  [/^Hatavat 2/, NORDEN, [50, INNEN]], // danach bleibt sie drinnen, hinaus führte der Flug durch die Mauer
  [/^Haktarat Ketoret/, KIJOR, [52, TOR], [69, INNEN]],
  [/^Ketoret (?!lifnai)/, FEUER, [36, KIJOR], [66, TOR], [86, INNEN]],
  [/^Birkat Kohanim/, STUFEN],
  [/^(Ha'ala'at|Darbringung)/, RAMPE],
  [/Shir shel Yom/, DUCHAN],
  [/^Kriat HaTorah/, VORLESUNG],
];
/**
 * Wer im Menü »Menora« wählt, will die Menora sehen, nicht erst den Weg dorthin oder die Tische im Norden. Diese Dienste
 * beginnen darum nach so vielen Sekunden, wenn der Kohen in den Heichal tritt; ebenso der Omer, wenn man auf dem Feld die Körbe
 * abstellt und im Hof die Garben ausbreitet.
 */
const EINSTIEG = [
  [/^Dishun/, 52],
  [/^Hatavat 2/, 52],
  [/^Ketzirat HaOmer/, 56],
  [/^Omer · Zubereitung/, 72],
];
export const einstieg = (e) => EINSTIEG.find(([muster]) => muster.test(e.title))?.[1] ?? 0;
/** In den schnellen Stufen spielt die geraffte Szene dieser Dienste nur am letzten Ort; dort steht man dann von Anfang an. */
export const nurAmEnde = (e) => /^Bikkurim/.test(e.title);
/** Stationen eines Dienstes: [{ ab: Sekunden, blick }]; leer, wenn der vorhandene Blick genügt. */
export function stationen(e, vorhanden) {
  const zeile = BLICKE.find(([muster]) =>
    muster.test(e.title.replace(/[’‘`]/g, "'") + (e.schabbat ? ' · Schabbat' : '')),
  );
  if (!zeile) return vorhanden === 'asara' ? [{ ab: 0, blick: HOF }] : [];
  const [, erster, ...danach] = zeile;
  return [{ ab: 0, blick: erster }, ...danach.map(([ab, blick]) => ({ ab, blick }))];
}
/**
 * Ein Blick für diesen Schirm. form: 'hoch' (Telefon aufrecht), 'flach' (Telefon quer) oder ''.
 * Aufrecht verdeckt die Karte unten das Bild, also rückt das Ziel darüber; den Abgleich für hohe Schirme (passung)
 * rechnet er heraus, denn hier zählt der wirkliche Abstand, sonst stünde eine Mauer davor. Quer ist wenig Höhe da: Die
 * Kamera geht näher heran, und das Ziel rückt neben die Karte.
 */
export function fuerSchirm({ hoch, wie = 'asara', ...blick }, form, passung) {
  const b = { wie, ...blick, ...(form === 'hoch' && hoch) },
    [x, z, y] = b.ziel,
    d = b.abstand;
  if (form === 'hoch') {
    for (let i = 0; i < 20; i++) b.abstand = (b.abstand + d / passung(b.abstand)) / 2;
    b.ziel = [x, z - d * 0.13, y];
  } else if (form === 'flach' && wie !== 'innen') {
    b.abstand = d * 0.72;
    b.ziel = [x - Math.sin(b.yaw) * d * 0.09, z - d * 0.02, y + Math.cos(b.yaw) * d * 0.09];
  }
  return b;
}
