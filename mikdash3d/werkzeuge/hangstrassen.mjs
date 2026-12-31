// Sucht für jede Straße der Hebe, die geradeaus zu steil wäre, einen Lauf in Kehren und schreibt src/kuenftig/hangstrassen.js.
// Nach jeder Änderung am Gelände, an den Orten oder am Straßennetz einmal ausführen:
//   node werkzeuge/hangstrassen.mjs
// Gesucht wird der günstigste Weg auf einem Gitter längs der alten Straße: Jeder Schritt bleibt unter der erlaubten Steigung, eine
// Kehre dreht mit gut sechzig Ellen Halbmesser. Städte, Strom, Bauten und andere Straßen sind gesperrt.
import fs from 'node:fs';
import path from 'node:path';

const ZIEL = path.resolve(import.meta.dirname, '../src/kuenftig/hangstrassen.js'),
  ALT = fs.existsSync(ZIEL) ? fs.readFileSync(ZIEL) : null;
fs.writeFileSync(ZIEL, 'export const HANGSTRASSEN = [];\n'); // gerechnet wird mit den geraden Straßen
const { abs, ceil, cos, floor, hypot, max, min, PI, round, sin } = Math;
try {
  const H = await import('../src/kuenftig/hebe.js'),
    M = await import('../src/kuenftig/masse.js');
  const HAUPT = 0.08, // Straßen ab 26 Ellen Breite
    LAND = 0.1,
    RESERVEN = [0.004, 0.012, 0.022], // so viel flacher läuft sie am Boden; der Damm unter den Kehren braucht den Rest
    DAMM = 33, // höher als 16 Meter soll kein Damm werden
    Z = 60, // Gitter
    // So viel höher darf der Boden am anderen Ende einer Kehre liegen, und so viel Umweg ist jede Elle davon wert
    KEHREN = [
      [45, 10],
      [30, 40],
    ];
  const strassen = [...H.NEBENWEGE.map((q) => [...q.slice(0, 4), 48]), ...H.LANDWEGE],
    haupt = strassen.filter((q) => q[4] >= 11),
    lot = ([x0, y0, x1, y1], x, y) => {
      const [u, v] = [x1 - x0, y1 - y0],
        t = min(1, max(0, ((x - x0) * u + (y - y0) * v) / (u * u + v * v)));
      return [t, hypot(x - x0 - t * u, y - y0 - t * v)];
    },
    steil = (a, b, d = 30) => {
      const l = hypot(b[0] - a[0], b[1] - a[1]),
        n = ceil(l / d);
      let [s, z] = [0, H.landboden(...a)];
      for (let i = 1; i <= n; i++) {
        const w = H.landboden(a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n);
        s = max(s, (abs(w - z) * n) / l);
        z = w;
      }
      return s;
    };

  // ---------- Welche Stücke sind zu steil? ----------
  const stuecke = [];
  for (const q of haupt) {
    const [x0, y0, x1, y1, w] = q,
      l = hypot(x1 - x0, y1 - y0),
      an = (s) => [x0 + ((x1 - x0) * s) / l, y0 + ((y1 - y0) * s) / l],
      grenze = w >= 26 ? HAUPT : LAND,
      fest = [0, l];
    // Einmündungen müssen bleiben, wo sie sind: jede Kreuzung mit einer Straße und jedes Ende eines Feldwegs
    for (const r of strassen) {
      if (r === q) continue;
      for (const [x, y] of [r.slice(0, 2), r.slice(2, 4)]) {
        const [t, d] = lot(q, x, y);
        if (d < 30) fest.push(t * l);
      }
      if (r[4] < 11) continue;
      const [ux, uy, vx, vy] = [(x1 - x0) / l, (y1 - y0) / l, r[2] - r[0], r[3] - r[1]],
        det = ux * vy - uy * vx;
      if (abs(det) < 1e-6) continue;
      const s = ((r[0] - x0) * vy - (r[1] - y0) * vx) / det,
        t = ((r[0] - x0) * uy - (r[1] - y0) * ux) / det;
      if (s >= 0 && s <= l && t >= 0 && t <= 1) fest.push(s);
    }
    // An den Brücken bleibt die Straße bis zum Ende der Rampe gerade
    for (const b of H.BRUECKEN) if (x0 === x1 && abs(b.x - x0) < 2) for (const z of [-1, 1]) fest.push(((b.y + z * (b.l + 40) - y0) / (y1 - y0)) * l); // prettier-ignore
    const F = [...new Set(fest.filter((s) => s >= 0 && s <= l).map((s) => round(s)))].sort((a, b) => a - b);
    for (let i = 1; i < F.length; i++) {
      if (H.BRUECKEN.some((b) => hypot(b.x - an((F[i] + F[i - 1]) / 2)[0], b.y - an((F[i] + F[i - 1]) / 2)[1]) < b.l)) continue; // prettier-ignore
      let [von, bis] = [null, null];
      for (let s = F[i - 1]; s + 30 <= F[i]; s += 30)
        if (steil(an(s), an(s + 30)) > grenze) [von, bis] = [von ?? s, s + 30];
      if (von !== null) stuecke.push({ q, an, w, grenze, ab: F[i - 1], zu: F[i], von, bis });
    }
  }

  // ---------- Suche ----------
  // 32 Fahrtrichtungen: So findet sich auch am steilen Hang eine passende Schräge
  const VIERTEL = [[1, 0], [5, 1], [5, 2], [3, 2], [1, 1], [2, 3], [2, 5], [1, 5]], // prettier-ignore
    RICHT = [0, 1, 2, 3].flatMap((v) => VIERTEL.map(([a, b]) => [[a, b], [-b, a], [-a, -b], [b, -a]][v])), // prettier-ignore
    fertig = [];
  function suche({ q, an }, a, b, G, seite, [KEHRE, wert], reserve) {
    const [A, B] = [an(a), an(b)],
      l = b - a,
      nahe = strassen.filter((r) => r !== q && [0, 1].every((t) => min(r[t], r[t + 2]) - seite - 1100 < max(A[t], B[t]) && max(r[t], r[t + 2]) + seite + 1100 > min(A[t], B[t]))), // prettier-ignore
      gebaut = fertig.map((f) => f.p.slice(1).map((c, n) => [...f.p[n], ...c]).filter((c) => [0, 1].every((t) => min(c[t], c[t + 2]) - 900 < max(A[t], B[t]) + seite && max(c[t], c[t + 2]) + 900 > min(A[t], B[t]) - seite))), // prettier-ignore
      orte = H.ORTE.filter((o) => hypot(o.x - A[0], o.y - A[1]) < l + seite + 5000),
      nu = max(2, round(l / Z)),
      zu = l / nu,
      [ux, uy] = [(B[0] - A[0]) / l, (B[1] - A[1]) / l],
      rand = 12,
      nv = ceil(seite / Z),
      [NU, NV] = [nu + 2 * rand + 1, 2 * nv + 1],
      welt = (i, j) => [
        A[0] + ux * (i - rand) * zu - uy * (j - nv) * Z,
        A[1] + uy * (i - rand) * zu + ux * (j - nv) * Z,
      ],
      nr = (i, j) => i * NV + j,
      h = new Float32Array(NU * NV),
      teuer = new Float32Array(NU * NV);
    for (let i = 0; i < NU; i++)
      for (let j = 0; j < NV; j++) {
        const [x, y] = welt(i, j),
          k = nr(i, j),
          ende = min(hypot(x - A[0], y - A[1]), hypot(x - B[0], y - B[1])),
          s = abs(x - M.HAUS.x) - M.HEILIG / 2;
        h[k] = H.landboden(x, y);
        let zu = max(abs(x), abs(y)) < 16600 || hypot(x - M.HAUS.x, y - M.HAUS.y) < 15500;
        if (s > 0) zu ||= abs(y - H.strommitte(s, x > M.HAUS.x ? 1 : -1)[1]) < H.strombreite(s, x > M.HAUS.x ? 1 : -1) + (ende < 260 ? 200 : 300); // prettier-ignore
        zu ||= orte.some((o) => max(abs(x - o.x), abs(y - o.y)) < M.FELD / 2 + (ende < 260 ? 0 : 60));
        zu ||= H.STANDORTE.some(([, [u, v]]) => max(abs(x - u), abs(y - v)) < 320);
        for (const r of nahe) {
          if (zu) break;
          const d = lot(r, x, y)[1];
          if (r[4] < 11) teuer[k] += d < 40 ? 2 : 0;
          else if (d < r[4] / 2 + 70 && ende > r[4] / 2 + 200) zu = true;
        }
        zu ||= abs(x) < 170 && y < 0 && ende > 260; // der Hauptweg
        zu ||= ende > 200 && gebaut.some((f) => f.some((c) => lot(c, x, y)[1] < 100));
        if (zu) teuer[k] = Infinity;
      }
    const N = NU * NV * 32,
      weit = new Float64Array(N).fill(Infinity),
      her = new Int32Array(N).fill(-1),
      halde = { d: [], z: [] };
    const frei = new Float32Array(N); // so weit muss es noch gehen, bis die nächste Kehre kommen darf
    const rein = (z, d, von, noch = 0) => {
      if (d >= weit[z]) return;
      weit[z] = d;
      her[z] = von;
      frei[z] = noch;
      const { d: D, z: S } = halde;
      let i = D.length;
      for (; i && D[(i - 1) >> 1] > d; i = (i - 1) >> 1) [D[i], S[i]] = [D[(i - 1) >> 1], S[(i - 1) >> 1]];
      [D[i], S[i]] = [d, z];
    };
    const raus = () => {
      const { d: D, z: S } = halde,
        aus = [D[0], S[0]],
        [d, z] = [D.pop(), S.pop()];
      if (!D.length) return aus;
      let i = 0;
      for (let k = 1; k < D.length; k = 2 * i + 1) {
        if (k + 1 < D.length && D[k + 1] < D[k]) k++;
        if (D[k] >= d) break;
        [D[i], S[i]] = [D[k], S[k]];
        i = k;
      }
      [D[i], S[i]] = [d, z];
      return aus;
    };
    const [start, ziel] = [nr(rand, nv), nr(rand + nu, nv)];
    if (teuer[start] === Infinity || teuer[ziel] === Infinity) return null;
    for (const r of [30, 31, 0, 1, 2]) rein(start * 32 + r, 0, -1);
    const proben = new Uint8Array(N); // Höhen zwischen zwei Gitterpunkten: höchste Steigung unterwegs
    const flach = (k, i, j, r) => {
      const s = k * 32 + r;
      proben[s] ||= steil(welt(i, j), welt(i + RICHT[r][0], j + RICHT[r][1])) <= G ? 1 : 2;
      return proben[s] === 1;
    };
    let ende = -1;
    while (halde.d.length) {
      const [d, z] = raus();
      if (d > weit[z]) continue;
      const k = z >> 5,
        r = z & 31,
        [i, j] = [floor(k / NV), k % NV];
      if (k === ziel && (r < 3 || r > 29)) {
        ende = z;
        break;
      }
      for (const dr of [-2, -1, 0, 1, 2]) {
        const n = (r + dr + 32) % 32,
          [di, dj] = RICHT[n],
          [a, b] = [i + di, j + dj];
        if (a < 0 || b < 0 || a >= NU || b >= NV) continue;
        const kk = nr(a, b);
        if (teuer[kk] === Infinity || !flach(k, i, j, n)) continue;
        const lang = hypot(di * zu, dj * Z);
        rein(kk * 32 + n, d + lang * (1 + teuer[kk]) + 12 * dr * dr, z, max(0, frei[z] - lang));
      }
      // Die Kehre: im Halbkreis auf die Gegenrichtung
      for (const s of frei[z] ? [] : [-1, 1]) {
        const [di, dj] = RICHT[(r + s * 8 + 32) % 32],
          m = 2.1 / hypot(di, dj),
          [a, b] = [i + round(di * m), j + round(dj * m)];
        if (a < 0 || b < 0 || a >= NU || b >= NV) continue;
        const kk = nr(a, b),
          hub = abs(h[kk] - h[k]);
        if (teuer[kk] === Infinity || hub > KEHRE) continue;
        rein(kk * 32 + ((r + 16) % 32), d + 300 + wert * hub, z, 300 + max(0, hub - 18) / max(reserve, 0.01));
      }
    }
    if (ende < 0) return null;
    // Zurück zum Anfang, dann die Ecken runden
    const kette = [];
    for (let z = ende; z >= 0; z = her[z]) kette.unshift(z);
    const roh = [];
    kette.forEach((z, n) => {
      const k = z >> 5,
        P = welt(floor(k / NV), k % NV);
      const v = n ? kette[n - 1] : z;
      if (n && ((z & 31) + 16) % 32 === (v & 31)) {
        const Q = roh.at(-1).p,
          m = [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2],
          R = hypot(P[0] - Q[0], P[1] - Q[1]) / 2,
          [di, dj] = RICHT[v & 31],
          f = [ux * di * zu - uy * dj * Z, uy * di * zu + ux * dj * Z],
          fl = hypot(...f);
        for (let i = 1; i < 10; i++) {
          const w = (i * PI) / 10;
          roh.push({ bogen: true, p: [m[0] + ((Q[0] - m[0]) * cos(w)) + (f[0] / fl) * R * sin(w), m[1] + ((Q[1] - m[1]) * cos(w)) + (f[1] / fl) * R * sin(w)] }); // prettier-ignore
        }
        roh.push({ bogen: true, p: P });
        roh.at(-11).bogen = true;
      } else roh.push({ p: P });
    });
    const p = [A];
    for (let i = 1; i < roh.length - 1; i++) {
      const [v, c, n] = [roh[i - 1].p, roh[i], roh[i + 1].p];
      if (c.bogen) {
        p.push(c.p);
        continue;
      }
      const [d, e] = [hypot(c.p[0] - v[0], c.p[1] - v[1]), hypot(n[0] - c.p[0], n[1] - c.p[1])],
        gerade = abs(((c.p[0] - v[0]) * (n[1] - c.p[1]) - (c.p[1] - v[1]) * (n[0] - c.p[0])) / d / e) < 0.01;
      if (gerade) continue;
      const m = min(d, e) * 0.45,
        [P, Q] = [c.p.map((w, t) => w + ((v[t] - w) * m) / d), c.p.map((w, t) => w + ((n[t] - w) * m) / e)];
      p.push(
        P,
        c.p.map((w, t) => w / 2 + (P[t] + Q[t]) / 4),
        Q,
      );
    }
    p.push(B);
    return p.map((c) => c.map((w) => round(w * 10) / 10));
  }

  // ---------- Vom kleinsten Umbau zum größten ----------
  const E = 0.48,
    T0 = performance.now(),
    laenge = (q) => q.reduce((l, c, i) => l + (i ? hypot(c[0] - q[i - 1][0], c[1] - q[i - 1][1]) : 0), 0);
  for (const s of stuecke) {
    if (process.env.NUR && !`${s.an(s.ab)}`.startsWith(process.env.NUR)) continue;
    let [p, wie] = [null, null];
    const name = `${s.an(s.ab).map(round)} → ${s.an(s.zu).map(round)}`,
      // Wie hoch wird der Damm, und schließt er an beiden Enden an den Boden an?
      damm = (q, grenze) => {
        const D = H.dammbau('strasse', q, H.HANG_BREIT, grenze),
          ueber = D.p.map((c, i) => D.H[i] - H.landboden(...c));
        return max(...ueber, 40 * ueber[0], 40 * ueber.at(-1));
      };
    // Zuerst bleibt sie gerade, wenn ein niedriger Damm genügt
    for (const mehr of [150, 400, 800, 1500]) {
      const [a, b] = [max(s.ab, s.von - mehr), min(s.zu, s.bis + mehr)],
        q = [s.an(a), s.an(b)];
      if (!p && damm(q, s.grenze) < DAMM / 2) [p, wie] = [q, { grenze: s.grenze, a, b }];
    }
    for (const grenze of s.grenze < LAND ? [HAUPT, LAND] : [LAND])
      for (const [mehr, seite] of [
        [300, 900],
        [1200, 2400],
        [30000, 4200],
        [30000, 9000],
      ]) {
        // prettier-ignore
        if (p) continue;
        const [a, b] = [max(s.ab, s.von - mehr), min(s.zu, s.bis + mehr)];
        let kurz = Infinity;
        for (const kehre of KEHREN)
          for (const r of RESERVEN) {
            const q = suche(s, a, b, grenze - r, seite, kehre, r);
            if (!q) break; // mit mehr Reserve geht es erst recht nicht
            const hoch = damm(q, grenze),
              l = laenge(q);
            if (process.env.LAUT) console.log('  ', grenze, r, seite, kehre, 'Damm', round(hoch), 'Länge', round(l));
            if (hoch <= DAMM && l < kurz) [p, wie, kurz] = [q, { grenze, a, b }, l];
          }
      }
    if (!p) {
      console.log('KEIN WEG', name, s.w);
      continue;
    }
    const l = laenge(p);
    fertig.push({ hoechstens: wie.grenze, p });
    console.log(
      name,
      `${wie.grenze * 100} %: ${(((wie.b - wie.a) * E) / 1000).toFixed(1)} km → ${((l * E) / 1000).toFixed(1)} km, Damm bis ${(damm(p, wie.grenze) * E).toFixed(0)} m`,
      `${((performance.now() - T0) / 1000).toFixed(0)} s`,
    );
  }
  fs.writeFileSync(
    ZIEL,
    '// Von werkzeuge/hangstrassen.mjs gerechnet, nicht von Hand ändern: Straßen in Kehren, wo es geradeaus zu steil wäre\n' +
      '// prettier-ignore\nexport const HANGSTRASSEN = [\n' +
      fertig.map((f) => `  { hoechstens: ${f.hoechstens}, p: ${JSON.stringify(f.p)} },\n`).join('') +
      '];\n',
  );
} catch (e) {
  if (ALT) fs.writeFileSync(ZIEL, ALT);
  throw e;
}
