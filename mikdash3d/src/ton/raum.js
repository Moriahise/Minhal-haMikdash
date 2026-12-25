// Wo ein Geräusch herkommt, wie es mit der Entfernung abnimmt und wie der Ort nachhallt. Reine Rechnung.
// Achsen des Projekts: x = Osten, y = Süden, z = Höhe, in Ellen; Blick d: 0 = Süden, π/2 = Osten.
import { ASARA, BERG, HEICHAL, MOKED, NASHIM, WAND } from '../mikdash/masse.js';
import { filtere, zufallsfolge } from './klaenge.js';

export const SCHALL = 715; // Ellen je Sekunde
const STOA = 20; // Tiefe der doppelten Halle, wie in bau.js

/**
 * Richtung und Entfernung einer Quelle für die Ohren des Hörers.
 * Blick: (sin d, cos d); rechts davon liegt (−cos d, sin d): Wer nach Süden schaut, hat Westen zur Rechten.
 * @returns weit in Ellen; seite −1 (ganz links) … 1 (ganz rechts); hinten 0 … 1
 */
export function ortung(ohr, q) {
  const dx = q.x - ohr.x,
    dy = q.y - ohr.y,
    weit = Math.hypot(dx, dy, (q.z ?? 0) - ohr.z),
    // Was fast am Kopf oder unter den Füßen ist, wandert nicht ganz auf eine Seite.
    l = Math.max(weit, 1.5),
    s = Math.sin(ohr.d),
    c = Math.cos(ohr.d);
  return { weit, seite: (dy * s - dx * c) / l, hinten: Math.max(0, -(dx * s + dy * c) / l) };
}
/** Abnahme mit der Entfernung: bis »nah« voll, dann umgekehrt zur Entfernung, bei »reich« sanft ganz aus */
export function abnahme(weit, nah, reich) {
  const rest = Math.max(0, Math.min(1, (reich - weit) / (reich * 0.5)));
  return (nah / Math.max(nah, weit)) * rest * rest * (3 - 2 * rest);
}
/** Luft nimmt der Ferne die Höhen, der eigene Kopf dem, was hinter einem liegt. */
export const grenzfrequenz = (weit, hinten) => Math.max(500, (15000 / (1 + weit / 55)) * (1 - 0.55 * hinten));

/**
 * Wie jeder Ort antwortet. dauer: bis der Nachhall um 60 dB gefallen ist; hell: Grenze der Höhen am Anfang;
 * echos: einzelne Rückwürfe [Sekunden, Stärke]; dicht: Beginn des Nachhalls; pegel: Anteil im Ganzen.
 * Die Rückwürfe folgen den Maßen: Eine Wand in w Ellen Entfernung antwortet nach 2·w/715 Sekunden. Die Nachhallzeiten der
 * Räume sind nach Sabine aus Rauminhalt und Flächen geschätzt, die der Höfe Annahme.
 */
const wand = (ellen, staerke) => [(2 * ellen) / SCHALL, staerke];
export const RAEUME = {
  // Der Berg, 500 × 500 (Middot 2:1): Boden und ferne Mauern, fast kein Hall
  berg: { dauer: 0.6, hell: 2200, dicht: 0.09, nachhall: 0.35, pegel: 0.11, echos: [wand(64, 0.4), wand(118, 0.24)] },
  // Ezrat Naschim, 135 × 135 (Middot 2:5): die Kammern in den Ecken nah, die Mauern in der Mitte 67 Ellen fern
  nashim: {
    dauer: 1,
    hell: 2600,
    dicht: 0.06,
    nachhall: 0.45,
    pegel: 0.19,
    echos: [wand(12, 0.4), wand(27.5, 0.44), wand(48, 0.34), wand(67.5, 0.36)],
  },
  // Asara, 187 × 135 (Middot 5:1): Altar, Mauern und die hundert Ellen hohe Front des Hauses antworten hart
  asara: {
    dauer: 1.3,
    hell: 3000,
    dicht: 0.05,
    nachhall: 0.55,
    pegel: 0.24,
    echos: [wand(11, 0.48), wand(24, 0.44), wand(36, 0.4), wand(58, 0.36)],
  },
  // »Stoa innerhalb der Stoa« (Pessachim 13b): viele kurze Rückwürfe von Säulen, Wand und Decke, eine Seite offen
  halle: {
    dauer: 1.5,
    hell: 4200,
    dicht: 0.018,
    nachhall: 1,
    pegel: 0.32,
    echos: [wand(3.2, 0.5), wand(5.7, 0.45), wand(8.6, 0.4), wand(13, 0.34), wand(18.6, 0.27), wand(25, 0.2)],
  },
  // Ulam (Middot 4:7): elf Ellen tief, neunzig hoch; der Schall läuft zwischen den Mauern hin und her
  ulam: {
    dauer: 2.2,
    hell: 3800,
    dicht: 0.02,
    nachhall: 0.9,
    pegel: 0.36,
    echos: [wand(5.5, 0.5), wand(11, 0.44), wand(22, 0.36), wand(33, 0.28), wand(44, 0.2)],
  },
  // Beit HaMoked (Middot 1:8): überwölbter Raum aus Stein
  moked: {
    dauer: 1.9,
    hell: 3400,
    dicht: 0.012,
    nachhall: 1,
    pegel: 0.42,
    echos: [wand(4.6, 0.45), wand(7.9, 0.4), wand(12, 0.3)],
  },
  // Heichal, 40 × 20 × 40 (Middot 4:6–7): Gold auf allen Wänden, nur die Parochot dämpfen
  heichal: {
    dauer: 2.8,
    hell: 5000,
    dicht: 0.022,
    nachhall: 1,
    pegel: 0.42,
    echos: [wand(7, 0.42), wand(10, 0.42), wand(20, 0.34), wand(30, 0.24)],
  },
};
const drin = (x, y, [x0, x1], [y0, y1]) => x > x0 && x < x1 && y > y0 && y < y1;
/** In welchem Hallraum man steht */
export function klangraum(x, y) {
  const { traksin, torwand, innen, ulam, ulamwand, vorn } = HEICHAL;
  if (drin(x, y, [MOKED.x0, MOKED.x1], [MOKED.y0, MOKED.y1])) return 'moked';
  if (drin(x, y, [traksin[0], torwand[1]], innen)) return 'heichal';
  if (drin(x, y, [ulam[0], ulamwand[1]], vorn)) return 'ulam';
  if (drin(x, y, [ASARA.x0 - WAND, ASARA.x1 + WAND / 2], [ASARA.y0 - WAND, ASARA.y1 + WAND])) return 'asara';
  if (drin(x, y, [NASHIM.x0 - WAND / 2, NASHIM.x1 + WAND], [NASHIM.y0 - WAND, NASHIM.y1 + WAND])) return 'nashim';
  if (!drin(x, y, [BERG.x0 + STOA, BERG.x1 - STOA], [BERG.y0 + STOA, BERG.y1 - STOA])) return 'halle';
  return 'berg';
}
/** Impulsantwort für zwei Ohren; die Höhen verklingen früher als die Tiefen. */
export function impulsantwort(rate, raum) {
  const { dauer, hell, dicht, nachhall, pegel, echos } = RAEUME[raum],
    n = Math.round(rate * dauer),
    kanaele = [0, 1].map((ohr) => {
      const zufall = zufallsfolge(71 + ohr * 13),
        d = new Float32Array(n);
      let tief = 0;
      for (let i = Math.round(dicht * rate); i < n; i++) {
        const s = i / rate,
          k = 1 - Math.exp((-2 * Math.PI * hell * (0.18 + 0.82 * Math.exp((-4 * s) / dauer))) / rate);
        tief += k * (zufall() * 2 - 1 - tief);
        d[i] = tief * nachhall * Math.exp((-6.9 * s) / dauer) * Math.min(1, (s - dicht) / 0.02);
      }
      // Ein Rückwurf ist kein Knack, sondern über eine gute Millisekunde verschmiert; jedes Ohr hört ihn etwas anders.
      for (const [t, staerke] of echos) {
        const ab = Math.round(t * (1 + (zufall() - 0.5) * 0.12) * rate),
          b = Math.round(rate * 0.0016);
        for (let i = 0; i < b; i++)
          d[ab + i] += staerke * Math.sin((Math.PI * i) / b) * 0.55 * (zufall() < 0.5 ? 1 : 0.6);
      }
      filtere(d, rate, 'hoch', 90);
      const aus = Math.round(0.08 * rate);
      for (let i = 0; i < aus; i++) d[n - 1 - i] *= i / aus;
      return d;
    }),
    kraft = Math.sqrt(kanaele.reduce((a, d) => a + d.reduce((s, x) => s + x * x, 0), 0) / 2);
  return kanaele.map((d) => d.map((x) => (x * pegel) / kraft));
}
