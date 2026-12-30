// Der Pförtner: Wie viele Räume dürfen zugleich offen sein, und reicht die kostenlose Menge des Tages noch? Reine Rechnung, ohne
// Netz und Uhr; beide Anschlüsse fragen ihn, bevor ein Raum aufgeht, und melden sich danach jede Minute.
// Er merkt sich, was heute verbraucht ist, und nur im Speicher, von welcher Adresse ein offener Raum eröffnet wurde.

const FRIST = 150_000; // ms; so lange gilt ein Raum ohne neue Meldung als offen
const NEUE = 0.9; // von diesem Anteil der Tagesmenge an geht kein neuer Raum mehr auf; offene laufen bis zum Ende

/** Tag, nach dem die Anbieter zählen: Mitternacht UTC */
export const tagVon = (zeit) => new Date(zeit).toISOString().slice(0, 10);

/**
 * @param o.raeume zugleich offene Räume
 * @param o.jeAdresse davon von derselben Adresse eröffnet
 * @param o.minuten Raumminuten am Tag, @param o.anfragen gezählte Anfragen am Tag (Infinity = ohne Grenze)
 * @param o.stand { tag, sekunden, anfragen } von vorhin
 */
export function erzeugePfoertner({ raeume, jeAdresse, minuten = Infinity, anfragen = Infinity, stand = null }) {
  const offen = new Map(); // Einladung → { adresse, bis }
  let heute = stand ?? { tag: '', sekunden: 0, anfragen: 0 };
  function stelle(zeit) {
    const tag = tagVon(zeit);
    if (heute.tag !== tag) heute = { tag, sekunden: 0, anfragen: 0 };
    for (const [code, r] of offen) if (r.bis <= zeit) offen.delete(code);
  }
  const verbraucht = () => Math.max(heute.sekunden / 60 / minuten, heute.anfragen / anfragen);
  return {
    /** Darf dieser Raum aufgehen? @returns 0 oder den Grund (GRUND in src/netz/protokoll.js) */
    oeffne(code, adresse, zeit) {
      stelle(zeit);
      heute.anfragen++;
      if (!offen.has(code)) {
        if (verbraucht() >= NEUE) return 4007;
        if (offen.size >= raeume) return 4006;
        if ([...offen.values()].filter((r) => r.adresse === adresse).length >= jeAdresse) return 4009;
      }
      offen.set(code, { adresse, bis: zeit + FRIST });
      return 0;
    },
    /** Der Raum läuft noch. @returns 0 oder 4007, wenn für heute Schluss ist */
    melde(code, adresse, { sekunden, nachrichten }, zeit) {
      stelle(zeit);
      heute.sekunden += sekunden;
      heute.anfragen += 1 + nachrichten / 20; // so zählt Cloudflare eingehende Nachrichten
      offen.set(code, { adresse, bis: zeit + FRIST });
      return verbraucht() >= 1 ? 4007 : 0;
    },
    schliesse: (code) => void offen.delete(code),
    get offen() {
      return offen.size;
    },
    get stand() {
      return { ...heute };
    },
  };
}
