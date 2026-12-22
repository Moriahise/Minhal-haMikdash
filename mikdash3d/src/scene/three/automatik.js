// Passt Auflösung und Detailstufe laufend an das Gerät an.
// Die Leiter hat feine Sprossen: zuerst sinkt die Auflösung ein wenig, erst dann die Detailstufe.
export const LEITER = [
  ['hoch', 1],
  ['hoch', 0.8],
  ['mittel', 1],
  ['mittel', 0.8],
  ['schnell', 1],
  ['schnell', 0.8],
  ['schnell', 0.62],
];
const FENSTER = 24, // Bilder je Messung
  RUHE = 8; // Bilder nach einem Wechsel, die nicht zählen (neue Shader, neue Puffer)

export class Automatik {
  /** @param start Sprosse beim Start; gemerkt(n) wird bei jedem Wechsel gerufen */
  constructor(start, gemerkt = () => {}) {
    this.sprosse = Math.max(0, Math.min(LEITER.length - 1, start));
    this.gemerkt = gemerkt;
    this.decke = 0; // höher als diese Sprosse wird nicht mehr versucht
    this.gut = 0;
    this.neu();
  }
  neu() {
    this.n = -RUHE;
    this.zeit = 0;
    this.letzte = 0;
  }
  geh(s) {
    this.sprosse = Math.max(this.decke, Math.min(LEITER.length - 1, s));
    this.gut = 0;
    this.neu();
    this.gemerkt(this.sprosse);
    return true;
  }
  /** @returns true, wenn sich die Sprosse geändert hat */
  miss(ms) {
    const d = ms - this.letzte;
    this.letzte = ms;
    if (d <= 0 || d > 3000 || this.fest) return false; // Pause, Tab im Hintergrund, erstes Bild
    if (++this.n <= 0) return false;
    this.zeit += d;
    if (this.n < FENSTER && this.zeit < 1500) return false;
    const mittel = this.zeit / this.n,
      s = this.sprosse;
    this.n = this.zeit = 0;
    if (mittel > 25) {
      this.gut = 0;
      if (this.versuch) {
        // Der Versuch nach oben war zu viel: zurück und dort bleiben
        this.versuch = false;
        this.decke = s + 1;
        return this.geh(s + 1);
      }
      this.anker ||= { s, mittel };
      // Zwei Sprossen tiefer und kein bisschen schneller: Dann bremst nicht die Grafik, sondern etwa
      // der Stromsparmodus mit festen 30 Bildern. Schlechteres Bild brächte nichts.
      if (s >= this.anker.s + 2 && mittel < 42 && mittel > this.anker.mittel * 0.93) {
        this.fest = true;
        return this.geh(this.anker.s);
      }
      return s < LEITER.length - 1 && this.geh(s + (mittel > 110 ? 4 : mittel > 50 ? 2 : 1));
    }
    this.versuch = false;
    if (mittel > 18.5) return ((this.gut = 0), false);
    // Lange flüssig: eine Sprosse höher versuchen
    if (++this.gut >= 6 && s > this.decke) {
      this.anker = null;
      this.geh(s - 1);
      return (this.versuch = true);
    }
    return false;
  }
}
