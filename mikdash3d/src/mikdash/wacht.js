// Welche Rolle gerade gespielt wird, soweit es das Bild des Tages angeht: Was die Rolle selbst zeichnet, lässt der
// Tageslauf weg.
/** Spielt jemand die Nachtwache (oberflaechen/erleben), zeichnet sie der Rechenkern; hier bleiben die Kohanim innen. */
export const WACHT = {
  spiel: false,
  moked: false, // jemand verbringt mit anderen die Nacht im Beit HaMoked: Der Server führt alle, die dort sind und losen
  opfert: false, // jemand geht den Fahrplan: Dann gehört der Platz am Ring seinem Opfer (opfergang.js)
  mikwe: false, // jemand ist bei einer Mikwe: Tuch und Helfer zeichnet dann seine Rolle (erleben/mikwen.js)
  kohen: 0, // Nummer des Loses, das jemand als Kohen mitspielt; dann zeichnet der Kern alle, die losen und die Asche heben
};
