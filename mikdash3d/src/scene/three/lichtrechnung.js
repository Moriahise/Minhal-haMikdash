// Wie viel Himmelslicht kommt wo an? Reine Rechnung ohne Seite und Grafik, läuft im Hintergrund (lichtarbeiter.js).
// Aus den Dreiecken des Modells wird ein grobes Raster dichter Zellen. Durch dieses Raster wandert das Licht des Himmels
// aus vielen Richtungen, Schicht für Schicht; dichte Zellen halten es auf und werfen einen Teil zurück (Widerschein).
// Ergebnis je Zelle: mittlere Helligkeit und die Richtung, aus der es hell ist. Offener Himmel über hellem Boden ist 1.

const WURF = 0.52, // so viel Licht gibt eine Fläche zurück: heller Kalkstein, dazwischen Dunkleres
  UMLAND = 0.42, // Helligkeit des Bodens außerhalb des Rasters
  RUNDEN = 3; // Himmel allein, dann zweimal Widerschein

/** n gleichmäßig verteilte Richtungen (Fibonacci-Kugel) */
export function richtungen(n) {
  return Array.from({ length: n }, (_, i) => {
    const y = 1 - (2 * i + 1) / n,
      r = Math.sqrt(1 - y * y),
      w = i * Math.PI * (3 - Math.sqrt(5));
    return [Math.cos(w) * r, y, Math.sin(w) * r];
  });
}

/** Raster über einem Quader; ab, bis in Weltkoordinaten (y ist die Höhe), z = Kantenlänge einer Zelle */
export function raster(ab, bis, z) {
  const n = ab.map((a, i) => Math.round((bis[i] - a) / z));
  return { ab, z, n, mass: n.map((k) => k * z) };
}

/** Dichte je Zelle (0 leer … 1 lichtdicht) aus Dreiecken [x, y, z] × 3 */
export function dichte(orte, { ab, z, n }) {
  const flaeche = new Float32Array(n[0] * n[1] * n[2]),
    [nx, ny, nz] = n;
  const bis = n.map((k, a) => ab[a] + k * z),
    daneben = (a, p, q, r) => Math.max(p, q, r) < ab[a] || Math.min(p, q, r) > bis[a];
  /** Verteilt ein Dreieck auf die Zellen. Was neben dem Raster liegt, fällt weg; großes Gelände wird dafür geviertelt. */
  function lege(ax, ay, az, bx, by, bz, cx, cy, cz) {
    if (daneben(0, ax, bx, cx) || daneben(1, ay, by, cy) || daneben(2, az, bz, cz)) return;
    const ux = bx - ax,
      uy = by - ay,
      uz = bz - az,
      vx = cx - ax,
      vy = cy - ay,
      vz = cz - az;
    const F = Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) / 2;
    if (F < 1e-6) return;
    const lang = Math.max(Math.hypot(ux, uy, uz), Math.hypot(vx, vy, vz), Math.hypot(ux - vx, uy - vy, uz - vz)),
      k = Math.max(1, Math.ceil(lang / (z * 0.45)));
    if (k > 200) {
      const [dx, dy, dz] = [(ax + bx) / 2, (ay + by) / 2, (az + bz) / 2],
        [ex, ey, ez] = [(bx + cx) / 2, (by + cy) / 2, (bz + cz) / 2],
        [gx, gy, gz] = [(cx + ax) / 2, (cy + ay) / 2, (cz + az) / 2];
      lege(ax, ay, az, dx, dy, dz, gx, gy, gz);
      lege(dx, dy, dz, bx, by, bz, ex, ey, ez);
      lege(gx, gy, gz, ex, ey, ez, cx, cy, cz);
      lege(dx, dy, dz, ex, ey, ez, gx, gy, gz);
      return;
    }
    const stueck = F / (k * k) / (z * z);
    // Schwerpunkte der k² Teildreiecke
    for (let a = 0; a < k; a++)
      for (let b = 0; b < k - a; b++)
        for (let h = 0; h < (b < k - a - 1 ? 2 : 1); h++) {
          const s = (a + (h ? 2 : 1) / 3) / k,
            t = (b + (h ? 2 : 1) / 3) / k,
            x = Math.floor((ax + ux * s + vx * t - ab[0]) / z),
            y = Math.floor((ay + uy * s + vy * t - ab[1]) / z),
            q = Math.floor((az + uz * s + vz * t - ab[2]) / z);
          if (x >= 0 && y >= 0 && q >= 0 && x < nx && y < ny && q < nz) flaeche[x + nx * (y + ny * q)] += stueck;
        }
  }
  for (let i = 0; i < orte.length; i += 9)
    lege(orte[i], orte[i + 1], orte[i + 2], orte[i + 3], orte[i + 4], orte[i + 5], orte[i + 6], orte[i + 7], orte[i + 8]); // prettier-ignore
  // Eine Fläche quer durch die Zelle deckt sie ganz; Kleinteile dämpfen nur.
  for (let i = 0; i < flaeche.length; i++) flaeche[i] = flaeche[i] > 0.6 ? 1 : flaeche[i] * flaeche[i] * 1.6;
  return flaeche;
}

/**
 * @param dicht Dichte je Zelle
 * @returns Float32Array mit vier Werten je Zelle: Richtung × Stärke (x, y, z), mittlere Helligkeit
 */
export function himmelslicht(dicht, { n }, zahl = 40) {
  const N = dicht.length,
    schritt = [1, n[0], n[0] * n[1]],
    rand = n.map((k) => k + 2), // ein Rahmen ringsum trägt das Licht von außen
    rs = [1, rand[0], rand[0] * rand[1]],
    L = new Float32Array(rand[0] * rand[1] * rand[2]),
    alle = richtungen(zahl); // von oben nach unten: erst Himmel, dann Boden
  let aus = new Float32Array(N * 4),
    vor = new Float32Array(N * 4); // vorige Runde
  for (let runde = 0; runde < RUNDEN; runde++) {
    [aus, vor] = [vor, aus];
    aus.fill(0);
    let rahmen = -1;
    for (const s of alle) {
      const fern = s[1] > 0 ? 1 : UMLAND;
      if (fern !== rahmen) L.fill((rahmen = fern));
      // s zeigt zur Quelle. Gewandert wird entlang der Achse, zu der s am meisten neigt.
      const g = s.map(Math.abs),
        m = g[0] > g[1] ? (g[0] > g[2] ? 0 : 2) : g[1] > g[2] ? 1 : 2,
        [p, q] = m === 0 ? [1, 2] : m === 1 ? [0, 2] : [0, 1],
        auf = s[m] > 0,
        dp = s[p] / g[m],
        dq = s[q] / g[m],
        ip = Math.floor(dp),
        iq = Math.floor(dq),
        tp = dp - ip,
        tq = dq - iq,
        w00 = (1 - tp) * (1 - tq),
        w10 = tp * (1 - tq),
        w01 = (1 - tp) * tq,
        w11 = tp * tq,
        [sp, sq, rp, rq] = [schritt[p], schritt[q], rs[p], rs[q]],
        o00 = (auf ? rs[m] : -rs[m]) + ip * rp + iq * rq,
        o10 = o00 + rp,
        o01 = o00 + rq,
        o11 = o01 + rp,
        [sx, sy, sz] = s,
        [np, nq, nm] = [n[p], n[q], n[m]];
      for (let k = 0; k < nm; k++) {
        const e = auf ? nm - 1 - k : k;
        for (let b = 0; b < nq; b++) {
          let i = e * schritt[m] + b * sq,
            r = (e + 1) * rs[m] + (b + 1) * rq + rp;
          for (let a = 0; a < np; a++, i += sp, r += rp) {
            const ein = L[r + o00] * w00 + L[r + o10] * w10 + L[r + o01] * w01 + L[r + o11] * w11,
              j = i * 4,
              d = dicht[i];
            aus[j] += ein * sx;
            aus[j + 1] += ein * sy;
            aus[j + 2] += ein * sz;
            aus[j + 3] += ein;
            if (d === 0) L[r] = ein;
            else {
              // Zurückgeworfen wird, was die Seite trifft, die in Wanderrichtung schaut.
              const h = vor[j + 3] - 2 * (vor[j] * sx + vor[j + 1] * sy + vor[j + 2] * sz);
              L[r] = ein * (1 - d) + (h > 0 ? d * WURF * h : 0);
            }
          }
        }
      }
    }
    for (let i = 0; i < N * 4; i++) aus[i] /= zahl;
  }
  return aus;
}

/** Vier Bytes je Zelle für die Grafikkarte: Richtung um 128 herum, Helligkeit 0 … 255 */
export function packe(licht) {
  const b = new Uint8Array(licht.length);
  for (let i = 0; i < licht.length; i++) {
    const v = i % 4 === 3 ? licht[i] : licht[i] + 0.5;
    b[i] = Math.max(0, Math.min(255, Math.round(v * 255)));
  }
  return b;
}

/** Offener Himmel: mittlere Helligkeit und Neigung nach oben, der Bezugswert 1 */
export function offen(zahl = 40) {
  let mittel = 0,
    hoch = 0;
  for (const s of richtungen(zahl)) {
    const l = s[1] > 0 ? 1 : UMLAND;
    mittel += l / zahl;
    hoch += (l * s[1]) / zahl;
  }
  return [mittel, hoch];
}
export function rechne(orte, netz) {
  return packe(himmelslicht(dichte(orte, netz), netz));
}
