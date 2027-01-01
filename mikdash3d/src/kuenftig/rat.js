// Das erste Beit Din Gadol, wie dieses Projekt es vorschlägt: 71 erdachte Gestalten aus dem Projekt Azara, als Bilder an der Brüstung
// der Empore. Sie hängen höher als ein Mensch und hinter den Betenden (Schulchan Aruch Orach Chajim 90:23; Mischna Berura 90:71).
// Die Reihe folgt dem Halbkreis des Sanhedrin: der Nasi in der Mitte, rechts von ihm der Aw Beit Din (Rambam Sanhedrin 1:3).
import { AUGE } from './reise.js';
import { EMPORE } from './saal.js';

const [C, T] = ['Chacham und Dajan', 'Talmid Chacham'];
/** Name und Würde in der Folge der Bilder auf dem Blatt public/bilder/beit-din.webp (neun Spalten, acht Zeilen) */
// prettier-ignore
export const NAMEN = [
  ['Aharon Mualem', C], ['Aharon Sutton', C], ['Amram Buskila', T], ['Avraham Fuzailov', C],
  ['Avraham Qorah', C], ['Avraham Sassoon', C], ['Chai Uzan', T], ['Chaim Arusi', C],
  ['Chaim Franco', C], ['Chaim Ohana', C], ['Chananya Levian', C], ['Chizkiyahu Hedaya', C],
  ['David Davitashvili', T], ['David Hamedani', C], ['David Maman', C], ['Eliyahu Bekhor', C],
  ['Eliyahu Yerushalmi', C], ['Ezra Dangoor', C], ['Ezra Hazan', C], ['Fraji Labi', T],
  ['Kes Avraham Adane', C], ['Kes Baruch Malede', C], ['Kes Refael Desta', T], ['Machluf Elbaz', C],
  ['Meir Ben Chetrit', C], ['Menashe Twena', C], ['Michael Michaeli', C], ['Mordechai Bibas', C],
  ['Mordechai Shrem', T], ['Moshe Aghai', T], ['Moshe Douek', C], ['Moshe Saltiel', C],
  ['Nissim Alhadeff', C], ['Nissim Aminov', C], ['Nissim Guedj', C], ['Nissim Sharabi', C],
  ['Ovadia Abergel', 'Nasi'], ['Ovadia Ades', C], ['Rachamim Tayeb', C], ['Refael Antebi', C],
  ['Refael Moshayev', T], ['Refael Toledano', C], ['Refael Toledano', C], ['Reuven Shina', T],
  ['Saadia Jamil', C], ['Sasson Zilkha', C], ['Shabtai Gabbai', C], ['Shalom Nahari', T],
  ['Shalom Wazana', C], ['Shaul Journo', C], ['Shimon Djerbi', C], ['Shimon Laniado', C],
  ['Shlomo Behar', C], ['Shlomo Cattaui', C], ['Shmuel Shirazi', C], ['Yaakov Assouline', C],
  ['Yaakov Dweck', C], ['Yaakov Gategno', T], ['Yechezkel Khalastchi', C], ['Yechiel Kashani', C],
  ['Yehuda Guetta', C], ['Yeshaya Yitzhari', T], ['Yichya Tzadok', C], ['Yitzhak Elashvili', C],
  ['Yitzhak Nawi', T], ['Yosef Hubara', C], ['Yosef Kalontarov', C], ['Yosef Somekh', 'Aw Beit Din'],
  ['Yosef Zaken', C], ['Yosef Zonana', C], ['Zecharya Damari', C],
];
export const SPALTEN = 9,
  ZEILEN = 8;
const NASI = NAMEN.findIndex((n) => n[1] === 'Nasi'),
  AW = NAMEN.findIndex((n) => n[1] === 'Aw Beit Din'),
  MITTE = 35;
/** Platz in der Reihe → Nummer in NAMEN; außer den beiden in der Mitte nach dem Alphabet, ohne Rang */
export const REIHE = (() => {
  const uebrige = NAMEN.map((_, i) => i).filter((i) => i !== NASI && i !== AW);
  return [...uebrige.slice(0, MITTE), NASI, AW, ...uebrige.slice(MITTE)];
})();
export const ERSTER = MITTE;
const SEITE = 26, // Bilder an jeder Seite, dazwischen neunzehn über dem Eingang
  VORN = EMPORE.h - 0.25; // Mitte der Bilder
/** Wo jedes Bild hängt: [{ x, y, h, w }], w = wohin es blickt (Drehung um die Hochachse), von Westen über Süden nach Osten */
export const TAFELN = REIHE.map((_, i) => {
  const ab = EMPORE.x - 0.66,
    u = (k, n, a, b) => a + ((k + 0.5) * (b - a)) / n;
  if (i < SEITE) return { x: -ab, y: u(i, SEITE, EMPORE.vorn + 0.6, EMPORE.y - 0.9), h: VORN, w: Math.PI / 2 };
  const k = i - SEITE;
  if (k < 19) return { x: u(k, 19, -ab + 0.4, ab - 0.4), y: EMPORE.y - 0.66, h: VORN, w: Math.PI };
  return { x: ab, y: u(SEITE - 1 - (k - 19), SEITE, EMPORE.vorn + 0.6, EMPORE.y - 0.9), h: VORN, w: -Math.PI / 2 };
});
export const KANTE = 1.36; // Ellen je Bild
/** Ausschnitt des Blattes für eine Nummer in NAMEN: [u, v] der oberen linken Ecke, 0 bis 1 */
export const ausschnitt = (nr) => [(nr % SPALTEN) / SPALTEN, Math.floor(nr / SPALTEN) / ZEILEN];
/** Blick von einem Platz im Saal zu einem Bild */
export const blickZu = (t, [x, y, h]) => ({
  w: Math.atan2(t.x - x, y - t.y),
  neigung: Math.atan2(t.h - h - AUGE, Math.hypot(t.x - x, t.y - y)),
});
