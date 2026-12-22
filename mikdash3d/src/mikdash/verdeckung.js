// Welche Beschriftungen sind vom Standpunkt aus frei sichtbar? Geprüft wird nur gegen große Flächen (Mauern, Dächer).
const MIN_FLAECHE = 45; // Quadratellen (doppelte Dreiecksfläche)
const NACHSICHT = 9; // Ellen vor dem Ort, die nicht zählen: Schilder schweben an der Fassade

export function grosseFlaechen(daten) {
  const aus = [];
  for (let o = 0; o < daten.length; o += 30) {
    const ax = daten[o],
      ay = daten[o + 1],
      az = daten[o + 2],
      ux = daten[o + 10] - ax,
      uy = daten[o + 11] - ay,
      uz = daten[o + 12] - az,
      vx = daten[o + 20] - ax,
      vy = daten[o + 21] - ay,
      vz = daten[o + 22] - az;
    if (Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) > MIN_FLAECHE)
      aus.push(ax, ay, az, ux, uy, uz, vx, vy, vz);
  }
  return Float32Array.from(aus);
}
export function verdeckt(F, von, nach) {
  let dx = nach[0] - von[0],
    dy = nach[1] - von[1],
    dz = nach[2] - von[2];
  const l = Math.hypot(dx, dy, dz),
    grenze = l - NACHSICHT;
  if (grenze <= 0) return false;
  dx /= l;
  dy /= l;
  dz /= l;
  for (let o = 0; o < F.length; o += 9) {
    const ux = F[o + 3],
      uy = F[o + 4],
      uz = F[o + 5],
      vx = F[o + 6],
      vy = F[o + 7],
      vz = F[o + 8],
      px = dy * vz - dz * vy,
      py = dz * vx - dx * vz,
      pz = dx * vy - dy * vx,
      det = ux * px + uy * py + uz * pz;
    if (det > -1e-6 && det < 1e-6) continue;
    const tx = von[0] - F[o],
      ty = von[1] - F[o + 1],
      tz = von[2] - F[o + 2],
      a = (tx * px + ty * py + tz * pz) / det;
    if (a < 0 || a > 1) continue;
    const qx = ty * uz - tz * uy,
      qy = tz * ux - tx * uz,
      qz = tx * uy - ty * ux,
      b = (dx * qx + dy * qy + dz * qz) / det;
    if (b < 0 || a + b > 1) continue;
    const t = (vx * qx + vy * qy + vz * qz) / det;
    if (t > 0.5 && t < grenze) return true;
  }
  return false;
}
