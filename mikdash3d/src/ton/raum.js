// Wo ein Geräusch herkommt, wie es mit der Entfernung abnimmt und wie der Ort nachhallt. Reine Rechnung.
// Achsen des Projekts: x = Osten, y = Süden, z = Höhe, in Ellen; Blick d: 0 = Süden, π/2 = Osten.
import { filtere, zufallsfolge } from './klaenge.js';

export const SCHALL = 715; // Ellen je Sekunde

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
 * Drei Hallräume. dauer: bis der Nachhall um 60 dB gefallen ist; hell: Grenze der Höhen am Anfang;
 * echos: einzelne Rückwürfe [Sekunden, Stärke]; dicht: Beginn des Nachhalls; pegel: Anteil im Ganzen
 */
export const RAEUME = {
  // Hof unter freiem Himmel: Nur die hohen Mauern antworten, spät und dünn.
  offen: {
    dauer: 0.8,
    hell: 2600,
    dicht: 0.055,
    nachhall: 0.45,
    pegel: 0.2,
    echos: [
      [0.031, 0.5],
      [0.074, 0.42],
      [0.118, 0.3],
      [0.171, 0.22],
    ],
  },
  // Säulenhalle: viele kurze Rückwürfe von Säulen, Wand und Decke, eine Seite offen
  halle: {
    dauer: 1.35,
    hell: 4200,
    dicht: 0.018,
    nachhall: 1,
    pegel: 0.34,
    echos: [
      [0.009, 0.5],
      [0.016, 0.45],
      [0.024, 0.4],
      [0.037, 0.34],
      [0.052, 0.27],
      [0.071, 0.2],
    ],
  },
  // Überdachter Raum aus Stein
  innen: {
    dauer: 2.1,
    hell: 3600,
    dicht: 0.012,
    nachhall: 1,
    pegel: 0.42,
    echos: [
      [0.013, 0.45],
      [0.022, 0.4],
      [0.034, 0.3],
    ],
  },
};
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
