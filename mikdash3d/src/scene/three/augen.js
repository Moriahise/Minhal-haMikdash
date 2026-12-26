// Maße der Augen und Lider der Figuren, in Metern im Ruhestand. Der Erzeuger (werkzeuge/kopf.mjs) formt danach die Lider,
// die Ansicht (figuren.js) schließt sie. Reine Zahlen und Rechnung.
const { atan2, cos, hypot, max, sin } = Math;
export const AUGE = { x: 0.0315, y: 1.6385, z: 0.0768, r: 0.0135, lid: 0.0148 };
const OBEN = 0.36, // so hoch über der Mitte liegt der Rand des oberen Lids, als Winkel
  UNTEN = -0.36,
  SCHLUSS = -0.2, // hier treffen sich die geschlossenen Lider
  WURZEL = 1.4; // bis hierhin reicht das Lid nach oben und unten, tief in der Haut
/** Weite: Augenwinkel spitz, Mitte offen; az = Winkel zur Seite */
const mandel = (az) => max(0, cos(az * 1.12)) ** 0.75;
/** Ecke eines Lids: oben ja/nein, az zur Seite, t = 0 am Rand … 1 an der Wurzel, zu = 0 offen … 1 geschlossen; seite ±1 */
export function lidpunkt(oben, az, t, zu, seite) {
  const m = mandel(az),
    rand = oben ? OBEN * m + (SCHLUSS * m - OBEN * m) * zu : UNTEN * m + (SCHLUSS * m - UNTEN * m) * zu,
    el = rand + ((oben ? WURZEL : -WURZEL) - rand) * t,
    r = AUGE.lid;
  // Der äußere Augenwinkel liegt etwas höher als der innere.
  return [
    seite * AUGE.x + r * cos(el) * sin(az),
    AUGE.y + r * sin(el) + 0.03 * r * sin(az) * seite,
    AUGE.z + r * cos(el) * cos(az),
  ];
}
/** Wohin eine Ecke des offenen Lids rückt, wenn das Auge sich schließt */
export function lidschluss([x, y, z]) {
  const seite = x > 0 ? 1 : -1,
    dx = x - seite * AUGE.x,
    dz = z - AUGE.z,
    az = atan2(dx, dz),
    h = (y - AUGE.y - 0.03 * AUGE.lid * sin(az) * seite) / AUGE.lid,
    el = atan2(h, hypot(dx, dz) / AUGE.lid),
    oben = el > SCHLUSS * mandel(az) * 0.5 && el > UNTEN * mandel(az) * 0.5,
    rand = (oben ? OBEN : UNTEN) * mandel(az),
    t = max(0, (el - rand) / ((oben ? WURZEL : -WURZEL) - rand));
  return lidpunkt(oben, az, t, 1, seite);
}
