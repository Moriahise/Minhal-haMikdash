// Wohin die Kamera bei einem Dienst fährt: so nah, dass man die Handelnden erkennt, und von einer Seite, auf der weder
// Mauer noch Altar davorsteht. Dienste ohne Eintrag behalten den Blick aus »Dienst folgen«.
//
// ziel [Ost, Höhe, Süd] in Ellen wie in mikdash/orte.js; yaw 0 = von Osten, π/2 = von Süden.
// hoch: was auf hochkant gehaltenen Schirmen anders ist.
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
  // Zwischen Misbeach und Ulam. Die Kamera dreht immer den kürzeren Weg: Mit yaw unter 1.19 führt er vom Kijor über
  // Osten hierher, sonst durch die Mauer des Ulam.
  TOR = { ziel: [118, 21, 70], abstand: 46, yaw: 1.12, pitch: 0.52, hoch: { ziel: [118, 22, 69], abstand: 48 } },
  NORDWEST = { ziel: [140, 17, 50], abstand: 46, yaw: -0.65, pitch: 0.5 }, // Kohen Gadol an Jom Kippur
  STUFEN = { ziel: [114, 24, 70], abstand: 56, yaw: 0.8, pitch: 0.5, hoch: { abstand: 60, yaw: 1.15 } },
  DUCHAN = { ziel: [172, 18, 72], abstand: 34, yaw: 1.85, pitch: 0.4 },
  INNEN = { wie: 'innen', ziel: [79, 24, 69], abstand: 21, yaw: 1.12, pitch: 0.36, hoch: { ziel: [80, 24, 69] } },
  HOF = { ziel: [142, 18, 68], abstand: 105, yaw: 0.62, pitch: 0.68 },
  VORLESUNG = { wie: 'nashim', ziel: [228, 9, 66], abstand: 46, yaw: 0.5, pitch: 0.45 };

/** [Titelanfang, Blick, danach…]; »danach« ist [Sekunden nach Beginn, Blick], wenn der Dienst den Ort wechselt. */
const BLICKE = [
  [/Terumat HaDeshen/, KIJOR, [65, RAMPE], [200, FEUER]],
  [/^Sidur Ma'aracha/, FEUER],
  [/^(Payis|Kriat Shma)/, KREIS],
  [/^Bringen des Tamid/, KIJOR],
  [/^Dishun/, TOR, [38, INNEN]],
  [/^(Shechitat HaTamid|Hatavat 2|Tamid · Nachmittag)/, NORDEN],
  [/^Haktarat Ketoret/, KIJOR, [52, TOR], [69, INNEN]],
  [/^Ketoret (?!lifnai)/, FEUER, [36, KIJOR], [66, TOR], [86, INNEN]],
  [/^Birkat Kohanim/, STUFEN],
  [/^(Ha'ala'at|Darbringung)/, RAMPE],
  [/Shir shel Yom/, DUCHAN],
  // Jom Kippur: Hinter die Parochet geht die Kamera nie; man sieht den Kohen Gadol im Hof.
  [/^(Goral|Vidui|Haza'|Shechitat Se'ir)/, NORDWEST],
  [/^Ketoret lifnai/, KIJOR],
  [/^Kriat HaTorah/, VORLESUNG],
];
/** Stationen eines Dienstes: [{ ab: Sekunden, blick }]; leer, wenn der vorhandene Blick genügt. */
export function stationen(e, vorhanden) {
  const zeile = BLICKE.find(([muster]) => muster.test(e.title.replace(/[’‘`]/g, "'")));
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
