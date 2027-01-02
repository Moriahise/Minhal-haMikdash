// Was in der Nacht im Mikdasch steht oder liegt: die Öllampe auf ihrem Ständer und das Gewand eines Wächters, der einschlief.

/** Ein Leuchter aus Holz mit einer Öllampe aus Ton; am Schabbat brennt sie seit dem Vorabend */
export function standlampe(netz, id, x, y, z) {
  netz.cylinder(x, y, z, 0.09, 2.7, '#6d4a2c', 6, 0.12);
  netz.cylinder(x, y, z, 0.34, 0.12, '#6d4a2c', 8, 0.2); // Fuß
  netz.cylinder(x, y, z + 2.7, 0.14, 0.2, '#a5673f', 8, 0.34);
  netz.fuege('flammen', { id, x, y, z: z + 2.84, breite: 0.4, hoehe: 0.65, licht: 0.8 });
}
/** Ein Gewand, zusammengelegt am Boden, an einer Ecke brennt es (Middot 1:2) */
export function gewand(netz, { x, y, z }) {
  for (const [dx, dy, h, b, l] of [
    [0, 0, 0, 1.9, 1.3],
    [0.12, -0.08, 0.16, 1.55, 1.05],
    [-0.1, 0.1, 0.32, 1.1, 0.8],
  ])
    netz.box(x + dx - b / 2, y + dy - l / 2, z + h, b, l, 0.17, h > 0.3 ? '#b9ab90' : '#e9e1cf', 0);
  netz.fuege('flammen', { id: 9001, x: x + 0.45, y: y + 0.2, z: z + 0.4, breite: 0.7, hoehe: 0.9, licht: 0.6 });
}
/**
 * Wo neben einem Wächter eine Lampe Platz hat: hinter ihm und seitlich; vor ihm stünde sie im Weg der Runde.
 * @param frei (x, y) => z, wenn dort Platz ist, sonst null
 * @param gast [x, y], woher die Runde kommt: Dann steht die Lampe auf der anderen Seite und verdeckt niemanden
 */
export function lampenplatz({ x: px, y: py, d }, frei, gast = null) {
  let bester = null,
    wert = Infinity;
  for (const hinten of [2.4, 1.6, 0.8, 0])
    for (const seite of [2.8, -2.8, 3.6, -3.6]) {
      const x = px - Math.sin(d) * hinten + Math.cos(d) * seite,
        y = py - Math.cos(d) * hinten - Math.sin(d) * seite,
        z = frei(x, y);
      if (z === null) continue;
      if (!gast) return { x, y, z };
      const [gx, gy] = [gast[0] - px, gast[1] - py],
        zugewandt = ((x - px) * gx + (y - py) * gy) / (Math.hypot(x - px, y - py) * Math.hypot(gx, gy) || 1);
      if (zugewandt < wert - 0.05) [bester, wert] = [{ x, y, z }, zugewandt];
    }
  return bester;
}
