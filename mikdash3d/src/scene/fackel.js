// Die Flamme einer Fackel in der Hand: wo sie brennt und wie viel Licht sie gibt.

/** Handhöhe und Abstand der Flamme vom Leib, für eine Figur der Größe 1 (Bewegungen Torch… in werkzeuge/figuren.mjs) */
const VOR = 0.71,
  RECHTS = 0.35,
  HOCH = 2.62;
function stelle(x, y, z, d, k) {
  const s = Math.sin(d),
    c = Math.cos(d);
  return { x: x + (s * VOR - c * RECHTS) * k, y: y + (c * VOR + s * RECHTS) * k, z: z + HOCH * k };
}
/**
 * Setzt getragene Flammen auf die gezeichnete Fackel: Figuren drehen sich weich und sind verschieden groß.
 * @param traeger gezeichnete Figuren mit { id, x, y, z, dreht, mass }
 */
export function folgeTraegern(flammen, traeger) {
  for (const f of flammen) {
    if (!f.getragen) continue;
    const t = traeger.find((a) => a.id === f.id && Math.hypot(a.x - f.x, a.y - f.y) < 2);
    if (t?.mass) Object.assign(f, stelle(t.x, t.y, t.z, t.dreht, t.mass));
  }
  return flammen;
}
/**
 * @param netz Netz, dem die Flamme beigegeben wird
 * @param id Kennung; mit ihr bleibt das Licht bei derselben Fackel, während sie sich bewegt
 * @param d Blickrichtung des Trägers, 0 = Süden, π/2 = Osten
 * @param licht 0 = nur die Flamme, ohne Licht
 */
export function fackelflamme(netz, id, x, y, z, d, k = 1, licht = 1) {
  netz.fuege('flammen', {
    id,
    ...stelle(x, y, z, d, k),
    getragen: true,
    breite: 0.55 * k,
    hoehe: 0.95 * k,
    licht,
  });
}
