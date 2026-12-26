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

const MASCHE = 12, // Ellen: Kantenlänge einer Masche des Sichtnetzes
  WAND = 8; // Quadratellen (doppelte Dreiecksfläche): Kleineres verdeckt niemanden

/**
 * Dieselbe Frage für viele Blicke in jedem Bild: Die Mauern liegen in einem Netz aus Maschen, ein Blick prüft nur, was
 * auf seinem Weg liegt. Wasser und Flammen (Stoff 3 und 4) verdecken nichts.
 */
export class Sichtnetz {
  constructor(daten) {
    const wo = [];
    let x0 = Infinity,
      z0 = Infinity,
      x1 = -Infinity,
      z1 = -Infinity;
    for (let o = 0; o < daten.length; o += 30) {
      const stoff = Math.round(daten[o + 9]);
      if (stoff === 3 || stoff === 4) continue;
      const ux = daten[o + 10] - daten[o],
        uy = daten[o + 11] - daten[o + 1],
        uz = daten[o + 12] - daten[o + 2],
        vx = daten[o + 20] - daten[o],
        vy = daten[o + 21] - daten[o + 1],
        vz = daten[o + 22] - daten[o + 2];
      if (Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) < WAND) continue;
      wo.push(o);
      x0 = Math.min(x0, daten[o], daten[o + 10], daten[o + 20]);
      x1 = Math.max(x1, daten[o], daten[o + 10], daten[o + 20]);
      z0 = Math.min(z0, daten[o + 2], daten[o + 12], daten[o + 22]);
      z1 = Math.max(z1, daten[o + 2], daten[o + 12], daten[o + 22]);
    }
    const n = wo.length;
    this.x0 = x0;
    this.z0 = z0;
    this.breit = n ? Math.floor((x1 - x0) / MASCHE) + 1 : 0;
    this.tief = n ? Math.floor((z1 - z0) / MASCHE) + 1 : 0;
    this.F = new Float32Array(n * 9);
    this.maschen = Array.from({ length: this.breit * this.tief }, () => []);
    this.gesehen = new Uint32Array(n);
    this.blick = 0;
    wo.forEach((o, i) => {
      const F = this.F,
        k = i * 9;
      for (let j = 0; j < 3; j++) {
        F[k + j] = daten[o + j];
        F[k + 3 + j] = daten[o + 10 + j] - daten[o + j];
        F[k + 6 + j] = daten[o + 20 + j] - daten[o + j];
      }
      const spanne = (j, ab) =>
          [Math.min, Math.max].map((f) => Math.floor((f(daten[o + j], daten[o + 10 + j], daten[o + 20 + j]) - ab) / MASCHE)), // prettier-ignore
        [a, b] = spanne(0, x0),
        [c, d] = spanne(2, z0);
      for (let z = c; z <= d; z++) for (let x = a; x <= b; x++) this.maschen[z * this.breit + x].push(i);
    });
  }
  /** Ist der Blick von einem Ort zum anderen frei? Beide als (x, Höhe, y) */
  frei(ax, ay, az, bx, by, bz) {
    const dx = bx - ax,
      dy = by - ay,
      dz = bz - az;
    this.blick++;
    // Masche für Masche den Weg entlang
    let x = Math.floor((ax - this.x0) / MASCHE),
      z = Math.floor((az - this.z0) / MASCHE);
    const ex = Math.floor((bx - this.x0) / MASCHE),
      ez = Math.floor((bz - this.z0) / MASCHE),
      sx = dx > 0 ? 1 : -1,
      sz = dz > 0 ? 1 : -1,
      schrittX = dx ? Math.abs(MASCHE / dx) : Infinity,
      schrittZ = dz ? Math.abs(MASCHE / dz) : Infinity;
    let naechstX = dx ? ((x + (dx > 0 ? 1 : 0)) * MASCHE + this.x0 - ax) / dx : Infinity,
      naechstZ = dz ? ((z + (dz > 0 ? 1 : 0)) * MASCHE + this.z0 - az) / dz : Infinity;
    for (let rest = Math.abs(ex - x) + Math.abs(ez - z); rest >= 0; rest--) {
      if (x >= 0 && z >= 0 && x < this.breit && z < this.tief)
        for (const i of this.maschen[z * this.breit + x])
          if (this.gesehen[i] !== this.blick) {
            this.gesehen[i] = this.blick;
            if (this.trifft(i * 9, ax, ay, az, dx, dy, dz)) return false;
          }
      if (naechstX < naechstZ) {
        x += sx;
        naechstX += schrittX;
      } else {
        z += sz;
        naechstZ += schrittZ;
      }
    }
    return true;
  }
  trifft(o, ax, ay, az, dx, dy, dz) {
    const F = this.F,
      ux = F[o + 3],
      uy = F[o + 4],
      uz = F[o + 5],
      vx = F[o + 6],
      vy = F[o + 7],
      vz = F[o + 8],
      px = dy * vz - dz * vy,
      py = dz * vx - dx * vz,
      pz = dx * vy - dy * vx,
      det = ux * px + uy * py + uz * pz;
    if (det > -1e-6 && det < 1e-6) return false;
    const tx = ax - F[o],
      ty = ay - F[o + 1],
      tz = az - F[o + 2],
      a = (tx * px + ty * py + tz * pz) / det;
    if (a < 0 || a > 1) return false;
    const qx = ty * uz - tz * uy,
      qy = tz * ux - tx * uz,
      qz = tx * uy - ty * ux,
      b = (dx * qx + dy * qy + dz * qz) / det;
    if (b < 0 || a + b > 1) return false;
    const t = (vx * qx + vy * qy + vz * qz) / det;
    return t > 0 && t < 1;
  }
}
