// Prüft Böden und Hindernisse (src/kern/gelaende.js) gegen das gezeichnete Netz und gegen die Maße der Mischna.
// Aufruf: node tests/gelaende.mjs (ohne Browser)
import { baueMikdash } from './modell.mjs';
import * as K from '../src/mikdash/masse.js';
import { KANTE, erzeugeGelaende } from '../src/kern/gelaende.js';
import { TORSTAND } from '../src/mikdash/tore.js';

let fehler = 0,
  n = 0;
function pruefe(name, ok, zusatz = '') {
  n++;
  if (!ok) fehler++;
  if (!ok || process.env.AUSFUEHRLICH) console.log(ok ? 'ok    ' : 'FALSCH', name, zusatz);
}
const uhr = (name, t) => console.log(`${name}: ${((performance.now() - t) / 1000).toFixed(1)} s`);
const M = K.ASARA.mitte,
  { HOEHE, ALTAR, HEICHAL } = K;

// ---------- Das gezeichnete Netz ----------

const FELD = 0.25, // Kantenlänge einer Zelle, zugleich die Feinheit in der Höhe
  X0 = -112,
  Y0 = -127,
  Z0 = -2,
  NX = 524 / FELD,
  NY = 526 / FELD,
  // Der Berg zuerst, dann die Orte weit darüber und darunter, jeder mit eigener Sohle: die Mauer am Haus der Tekia, die
  // Treppe am östlichen Chulda-Tor, ein Stück der Straße, der Schiloach
  GEBIETE = [
    [X0, Y0, NX, NY, Z0],
    [K.BERG.x0 - 7, K.TEKIAHAUS.turm - 9, 9 / FELD, 59 / FELD, K.TEKIAHAUS.z - 6],
    [150, 392, 80 / FELD, 62 / FELD, -18],
    [176, 1000, 28 / FELD, 60 / FELD, Math.floor(K.strassenhoehe(1060)) - 6],
    [38, 1688, 206 / FELD, 146 / FELD, K.SCHILOACH.z - 14],
  ].map(([x0, y0, nx, ny, z0]) => ({ x0, y0, nx, ny, z0, ab: 0 })),
  liegtIn = (g, x, y, f) =>
    f >= g.z0 && f < g.z0 + 28 && x > g.x0 && y > g.y0 && x < g.x0 + g.nx * FELD && y < g.y0 + g.ny * FELD,
  gebiet = (x, y, f) => GEBIETE.findLast((g) => liegtIn(g, x, y, f)) ?? GEBIETE[0],
  zelle = (x, y, g) => g.ab + Math.floor((y - g.y0) / FELD) * g.nx + Math.floor((x - g.x0) / FELD);
for (let i = 1; i < GEBIETE.length; i++) GEBIETE[i].ab = GEBIETE[i - 1].ab + GEBIETE[i - 1].nx * GEBIETE[i - 1].ny;
const ZELLEN = GEBIETE.reduce((s, g) => s + g.nx * g.ny, 0),
  sohle = (nr) => GEBIETE.findLast((g) => nr >= g.ab).z0;
/** Trägt das Netz in Zellen ein: zeichnet[4 * Zelle] ff. = 128 Höhenstufen ab der Sohle, in denen etwas gezeichnet ist. */
function trageEin(netz) {
  const zeichnet = new Uint32Array(ZELLEN * 4);
  for (const g of GEBIETE) trageGebietEin(netz, zeichnet, g);
  return zeichnet;
}
function trageGebietEin(netz, zeichnet, g) {
  const v = netz.vertices,
    Z0 = g.z0,
    X1 = g.x0 + g.nx * FELD,
    Y1 = g.y0 + g.ny * FELD,
    zMax = Z0 + 128 * FELD - 0.01;
  for (let i = 0; i < v.length; i += 30) {
    const a = [v[i], v[i + 2], v[i + 1]],
      b = [v[i + 10], v[i + 12], v[i + 11]],
      c = [v[i + 20], v[i + 22], v[i + 21]];
    const lo = Math.min(a[2], b[2], c[2]),
      hi = Math.max(a[2], b[2], c[2]);
    if (hi < Z0 || lo > zMax) continue;
    if (Math.max(a[0], b[0], c[0]) < g.x0 || Math.min(a[0], b[0], c[0]) > X1) continue;
    if (Math.max(a[1], b[1], c[1]) < g.y0 || Math.min(a[1], b[1], c[1]) > Y1) continue;
    if (hi - lo < 0.001 && lo < 24 && flaeche(a, b, c) > 200) continue; // große Böden prüft der Bodenvergleich
    // Dreieck in waagerechte Streifen, jeden Streifen in Punkte zerlegen
    const e = [a, b, c].sort((p, q) => p[2] - q[2]),
      punkt = (x, y, z) => {
        if (x <= g.x0 || y <= g.y0 || x >= X1 || y >= Y1) return;
        const s = Math.floor((z - Z0) / FELD);
        zeichnet[zelle(x, y, g) * 4 + (s >> 5)] |= 1 << (s & 31);
      },
      strecke = (p, q) => {
        const m = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.2) || 1;
        for (let k = 0; k <= m; k++) {
          const z = p[2] + ((q[2] - p[2]) * k) / m;
          if (z > Z0 && z < zMax) punkt(p[0] + ((q[0] - p[0]) * k) / m, p[1] + ((q[1] - p[1]) * k) / m, z);
        }
      },
      auf = (p, q, z) => {
        const t = q[2] - p[2] < 1e-9 ? 0 : (z - p[2]) / (q[2] - p[2]);
        return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, z];
      };
    if (hi - lo < 0.2) {
      // flach: Fächer von der ersten Ecke
      const m = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 0.2) || 1;
      for (let k = 0; k <= m; k++) strecke(a, [0, 1, 2].map((j) => b[j] + ((c[j] - b[j]) * k) / m)); // prettier-ignore
      continue;
    }
    for (let z = Math.max(lo, Z0) + 0.05; z < Math.min(hi, zMax); z += 0.2)
      strecke(auf(e[0], e[2], z), z < e[1][2] ? auf(e[0], e[1], z) : auf(e[1], e[2], z));
  }
}
function flaeche(a, b, c) {
  return Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2;
}
/** Ist in der Zelle etwas zwischen den Höhen a und b gezeichnet? */
function gezeichnet(z, nr, a, b) {
  const Z0 = sohle(nr);
  for (let s = Math.max(0, Math.ceil((a - Z0) / FELD)); s < Math.min(128, Math.floor((b - Z0) / FELD)); s++)
    if (z[nr * 4 + (s >> 5)] & (1 << (s & 31))) return true;
  return false;
}
/** Sammelt Fundstellen und meldet je Gegend nur eine. */
function sammle() {
  const alle = new Map();
  return {
    alle,
    melde(was, x, y, mehr = '') {
      const k = was + '|' + Math.round(x / 6) + '|' + Math.round(y / 6);
      const e = alle.get(k) || { was, x, y, mehr, anzahl: 0 };
      e.anzahl++;
      alle.set(k, e);
    },
    text() {
      return [...alle.values()]
        .slice(0, 12)
        .map((e) => `\n         ${e.was} bei ${e.x.toFixed(2)}, ${e.y.toFixed(2)} ${e.mehr} (${e.anzahl}×)`)
        .join('');
    },
  };
}
const frei = (G, x, y) => !G.stoesst(x, y, G.boden(x, y));
const DREHUNG = Array.from({ length: 8 }, (_, i) => [Math.cos((i * Math.PI) / 4), Math.sin((i * Math.PI) / 4)]);
const KNIE = 1.05,
  KOPF = 3.45;

// Hindernisse ohne Zeichnung, jedes mit Grund
const OHNE_NETZ = new Set([
  'Rand des Modells', // draußen vor den Toren ist nichts Begehbares gezeichnet
]);
// Böden, die absichtlich nicht dem obersten gezeichneten Stück folgen, jeder mit Grund
const BODEN_ANDERS = [
  // Pflaster des Hofs (bau.js: box 0…175) verdeckt die drei halben Stufen des Duchan; begehbar sind sie nach Middot 2:6.
  { was: 'Duchan', x: [172.2, 175], y: [0, 135], hoechstens: 1 },
  // Man steigt über die Bügel der 24 Ringe; sie sind niedriger als eine Stufe.
  { was: 'Ringe', x: [136, 162], y: [31, 50], hoechstens: 0.85 },
  // Im Schiloach steht man auf den Stufen unter dem Wasser.
  { was: 'Schiloach', x: [K.SCHILOACH.x0, K.SCHILOACH.x1], y: [K.SCHILOACH.y0, K.SCHILOACH.y1], hoechstens: 1.4 },
  { was: 'Asche neben der Rampe', x: [159, 162], y: [120.5, 123.5], hoechstens: 0.4 },
];
// Laub und Trauben des goldenen Weinstocks hängen lückenhaft; das Hindernis ist ihr Umriss.
// Die silbernen Schalen (36 Hundertstel hoch) enden unter der ersten Rasterschicht, die hier zählt.
const LUECKENHAFT = new Set(['Goldener Weinstock', 'Silberne Schale']);
const imTeich = (x, y) => K.schiloachtiefe(x, y) !== null;
const amDuchan = (x) => x > 174.8 && x < 175.3;

function vergleiche(name, bild, gelaende) {
  const G = erzeugeGelaende(gelaende),
    netz = baueMikdash(bild),
    z = trageEin(netz);
  // Hindernisse des Geländes unabhängig von dessen eigenem Raster auf Zellen verteilt
  const RAND = 0.25,
    in4 = new Map();
  G.hindernisse.forEach((q) => {
    if (OHNE_NETZ.has(q.was)) return;
    const [a, b, c, d] = q.art === 'rund' ? [q.x - q.r, q.x + q.r, q.y - q.r, q.y + q.r] : [q.x0, q.x1, q.y0, q.y1];
    for (let i = Math.floor((a - RAND) / 4); i <= Math.floor((b + RAND) / 4); i++)
      for (let j = Math.floor((c - RAND) / 4); j <= Math.floor((d + RAND) / 4); j++) {
        const k = i * 1000 + j;
        if (!in4.has(k)) in4.set(k, []);
        in4.get(k).push(q);
      }
  });
  const abstand = (q, x, y) =>
    q.art === 'rund'
      ? Math.hypot(x - q.x, y - q.y) - q.r
      : Math.hypot(Math.max(q.x0 - x, 0, x - q.x1), Math.max(q.y0 - y, 0, y - q.y1));

  // 1. Netz → Hindernis: Was neben einem Stehenden zwischen Knie und Kopf gezeichnet ist, ist auch ein Hindernis.
  const fehlt = sammle();
  let geprueft = 0;
  const suche = (g) => {
    for (let k = 0; k < g.nx * g.ny; k++) {
      const nr = g.ab + k;
      if (!(z[nr * 4] | z[nr * 4 + 1] | z[nr * 4 + 2] | z[nr * 4 + 3])) continue;
      const x = g.x0 + ((k % g.nx) + 0.5) * FELD,
        y = g.y0 + (Math.floor(k / g.nx) + 0.5) * FELD;
      if (g === GEBIETE[0] && (x < K.BERG.x0 - 6 || x > K.BERG.x1 + 6 || y < K.BERG.y0 - 6 || y > K.BERG.y1 + 7))
        continue;
      const boeden = new Set();
      if (frei(G, x, y)) boeden.add(G.boden(x, y));
      for (const [c, s] of DREHUNG)
        if (frei(G, x + c * 0.8, y + s * 0.8)) boeden.add(G.boden(x + c * 0.8, y + s * 0.8));
      for (const f of boeden) {
        if (gebiet(x, y, f) !== g || (imTeich(x, y) && f < K.SCHILOACH.z)) continue; // im Teich ist es das Wasser
        if (!gezeichnet(z, nr, f + KNIE, f + KOPF)) continue;
        geprueft++;
        const da = (in4.get(Math.floor(x / 4) * 1000 + Math.floor(y / 4)) || []).some(
          (q) => abstand(q, x, y) <= RAND && q.z1 > f + KNIE - 0.1 && q.z0 < f + KOPF,
        );
        if (!da && !(amDuchan(x) && f === 14.5)) fehlt.melde('kein Hindernis', x, y, 'Boden ' + f.toFixed(2));
      }
    }
  };
  GEBIETE.forEach(suche);
  pruefe(`${name}: jedes gezeichnete Bauteil ist ein Hindernis (${geprueft} Stellen)`, !fehlt.alle.size && geprueft > 9e3, fehlt.text()); // prettier-ignore

  // 2. Hindernis → Netz: Wo ein Hindernis einen Stehenden aufhält, ist dort auch etwas zu sehen.
  const leer = sammle(),
    gesehen = new Set();
  geprueft = 0;
  for (const q of G.hindernisse) {
    if (OHNE_NETZ.has(q.was)) continue;
    const rand = [];
    if (q.art === 'rund')
      for (let i = 0; i < 16; i++) {
        const [c, s] = [Math.cos((i * Math.PI) / 8), Math.sin((i * Math.PI) / 8)];
        rand.push([q.x + c * q.r, q.y + s * q.r, c, s]);
      }
    else {
      const teile = (a, b, tu) => {
        const m = Math.max(1, Math.round((b - a) / 0.5));
        for (let i = 0; i < m; i++) tu(a + ((b - a) * (i + 0.5)) / m);
      };
      teile(q.x0, q.x1, (x) => rand.push([x, q.y0, 0, -1], [x, q.y1, 0, 1]));
      teile(q.y0, q.y1, (y) => rand.push([q.x0, y, -1, 0], [q.x1, y, 1, 0]));
    }
    for (const [x, y, nx, ny] of rand) {
      const px = x + nx * 0.61,
        py = y + ny * 0.61;
      if (!frei(G, px, py)) continue;
      const f = G.boden(px, py);
      // Die Straße hinab ist überall gleich gebaut; geprüft wird das Stück, das eingetragen ist.
      if (y > Y0 + NY * FELD - 1 && !GEBIETE.some((g) => liegtIn(g, x, y, f))) continue;
      if (q.z0 >= f + KOPF || q.z1 <= f + (q.niedrig ? 0.1 : KNIE)) continue;
      geprueft++;
      gesehen.add(q.was);
      let da = false;
      for (let u = -2; u <= 2 && !da; u++)
        for (let v = -2; v <= 2 && !da; v++)
          da = gezeichnet(z, zelle(x + u * 0.2, y + v * 0.2, gebiet(x, y, f)), f + 0.2, f + KOPF);
      if (!da && !LUECKENHAFT.has(q.was)) leer.melde(q.was, x, y, 'Boden ' + f.toFixed(2));
    }
  }
  pruefe(`${name}: jedes Hindernis ist gezeichnet (${geprueft} Stellen, ${gesehen.size} Arten)`, !leer.alle.size && geprueft > 9e3, leer.text()); // prettier-ignore

  // 3. Boden: Wo man stehen kann, steht man auf dem obersten gezeichneten Stück bis Kniehöhe.
  const schief = sammle(),
    masse = sammle();
  geprueft = 0;
  for (const [bx0, by0, nx, ny] of [[-106, -121, 520 * 2, 508 * 2], [158, 388, 64 * 2, 56 * 2], [180, 430, 20 * 2, 1264 * 2], [42, 1692, 196 * 2, 136 * 2]]) bodenvergleich(bx0, by0, nx, ny); // prettier-ignore
  function bodenvergleich(bx0, by0, nx, ny) {
    const gx = (i) => bx0 + i * 0.5 + 0.23,
      gy = (j) => by0 + j * 0.5 + 0.23,
      soll = new Float32Array(nx * ny).fill(-99),
      ist = new Float32Array(nx * ny).fill(-99),
      v = netz.vertices;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (frei(G, gx(i), gy(j))) soll[j * nx + i] = G.boden(gx(i), gy(j)); // prettier-ignore
    for (let i = 0; i < v.length; i += 30) {
      const [ax, az, ay, bx, bz, by, cx, cz, cy] = [0, 1, 2, 10, 11, 12, 20, 21, 22].map((k) => v[i + k]);
      const det = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
      if (Math.abs(det) < 1e-6 || Math.min(az, bz, cz) > K.TEKIAHAUS.z + 2) continue;
      const i0 = Math.max(0, Math.ceil((Math.min(ax, bx, cx) - bx0 - 0.23) * 2)),
        i1 = Math.min(nx - 1, Math.floor((Math.max(ax, bx, cx) - bx0 - 0.23) * 2)),
        j0 = Math.max(0, Math.ceil((Math.min(ay, by, cy) - by0 - 0.23) * 2)),
        j1 = Math.min(ny - 1, Math.floor((Math.max(ay, by, cy) - by0 - 0.23) * 2));
      for (let j = j0; j <= j1; j++)
        for (let k = i0; k <= i1; k++) {
          const x = gx(k),
            y = gy(j),
            s = ((x - ax) * (cy - ay) - (cx - ax) * (y - ay)) / det,
            t = ((bx - ax) * (y - ay) - (x - ax) * (by - ay)) / det;
          if (s < 0 || t < 0 || s + t > 1) continue;
          const h = az + s * (bz - az) + t * (cz - az),
            nr = j * nx + k;
          if (h <= soll[nr] + KNIE && h > ist[nr]) ist[nr] = h;
        }
    }
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        const nr = j * nx + i,
          x = gx(i),
          y = gy(j);
        if (soll[nr] < -90) continue;
        geprueft++;
        const d = ist[nr] - soll[nr];
        // Die halbrunden Stufen sind im Bild Vielecke: Auf der Kante zählt auch die Stufe daneben.
        const kante = Math.abs(d) > 0.15 && DREHUNG.some(([c, s]) => Math.abs(G.boden(x + c * 0.06, y + s * 0.06) - ist[nr]) < 0.12); // prettier-ignore
        if (Math.abs(d) > 0.15 && !kante) {
          const a = BODEN_ANDERS.find((e) => x > e.x[0] && x < e.x[1] && y > e.y[0] && y < e.y[1]);
          if (!a || d < 0 || d > a.hoechstens + 0.05) schief.melde('Boden', x, y, `gezeichnet ${ist[nr].toFixed(2)}, gerechnet ${soll[nr].toFixed(2)}`); // prettier-ignore
        }
        const alt = K.standhoehe(x, y);
        if (Math.abs(alt - ist[nr]) > 0.12) masse.melde('standhoehe', x, y, `${alt.toFixed(2)} statt ${ist[nr].toFixed(2)}`); // prettier-ignore
      }
  }
  pruefe(`${name}: der Boden ist der gezeichnete (${geprueft} Stellen)`, !schief.alle.size && geprueft > 5e5, schief.text()); // prettier-ignore
  if (process.env.MASSE) for (const e of masse.alle.values()) console.log('standhoehe', e.x.toFixed(2), e.y.toFixed(2), e.mehr, e.anzahl); // prettier-ignore
}

let t = performance.now();
vergleiche('Mischna, Tore offen', { torOffen: true, kammern: 'mischna' }, {});
vergleiche('Rambam, alle Tore geschlossen', { torOffen: false, kammern: 'rambam', simcha: true }, { torOffen: false, kammern: 'rambam', simcha: true }); // prettier-ignore
for (const [name, torOffen] of Object.entries(TORSTAND).slice(1))
  vergleiche(`Zustand »${name}«`, { torOffen, kammern: 'mischna' }, { torOffen });
uhr('Netz und Hindernisse', t);

// ---------- Gehen ----------
const G = erzeugeGelaende({ torOffen: { tadi: true } }),
  ZU = erzeugeGelaende({ torOffen: false });
const nah = (a, b, e = 0.02) => Math.abs(a - b) <= e;
/** Geht mit festem Schritt geradeaus auf ein Ziel zu, wie es eine Figur täte. */
function geheZu(G, von, ziel, schritt = 0.14, o) {
  let p = { x: von[0], y: von[1], z: G.boden(...von) };
  for (let i = 0; i < 1e5; i++) {
    const dx = ziel[0] - p.x,
      dy = ziel[1] - p.y,
      l = Math.hypot(dx, dy);
    if (l < 0.005) break;
    const k = Math.min(1, schritt / l),
      q = G.bewege(p, dx * k, dy * k, o);
    if (Math.abs(q.z - p.z) > Math.max(1, schritt / 0.3) + 1e-6) throw Error(`Sprung in der Höhe bei ${p.x}, ${p.y}`);
    if (q.x === p.x && q.y === p.y) return { ...q, angekommen: false };
    p = q;
  }
  return { ...p, angekommen: nah(p.x, ziel[0]) && nah(p.y, ziel[1]) };
}
const SCHRITTE = [0.02, 0.14, 0.29, 7];

// Tore: offen von beiden Seiten zu durchschreiten, geschlossen von keiner
pruefe('19 Tore in beiden Zuständen', G.tore.length === 19 && ZU.tore.length === 19);
pruefe('alle Tore offen', G.tore.every((q) => q.offen)); // prettier-ignore
pruefe('alle Tore geschlossen', ZU.tore.every((q) => !q.offen)); // prettier-ignore
pruefe('Tadi ist gewöhnlich geschlossen', erzeugeGelaende().tore.filter((q) => !q.offen).map((q) => q.id).join() === 'tadi'); // prettier-ignore
for (const q of G.tore) {
  const aussen = ['kiponos', 'schuschan', 'tadi'].includes(q.id),
    weit = aussen ? 2.3 : 3.9;
  const an = (l, s = 0) => (q.quer ? [q.mitte[0] + l, q.mitte[1] + s] : [q.mitte[0] + s, q.mitte[1] + l]);
  for (const schritt of SCHRITTE)
    for (const s of q.breite > 5 ? [0, 1 - q.breite / 2, q.breite / 2 - 1] : [0, 0.5])
      for (const r of [-1, 1]) {
        if (q.blind && r > 0) continue; // blinde Tore: die Pförtchen, von Westen bis auf die Schwelle
        const p = geheZu(G, an(r * weit, s), q.blind ? an(-r * 1.8, s) : an(-r * weit, s), schritt);
        pruefe(`${q.name} offen, von ${r}, ${s} daneben, Schritt ${schritt}`, p.angekommen, JSON.stringify(p));
      }
  for (const schritt of [0.14, 100])
    for (const r of [-1, 1]) {
      if (q.blind && r > 0) continue;
      const von = an(r * (q.id === 'heichal' ? 4.5 : weit)),
        ziel = an(-r * 60),
        l = Math.hypot(ziel[0] - von[0], ziel[1] - von[1]);
      const p = schritt === 100 ? ZU.bewege({ x: von[0], y: von[1], z: 0 }, ((ziel[0] - von[0]) * 100) / l, ((ziel[1] - von[1]) * 100) / l) : geheZu(ZU, von, ziel, schritt); // prettier-ignore
      const quer = (q.quer ? p.x - q.mitte[0] : p.y - q.mitte[1]) * r;
      pruefe(`${q.name} geschlossen, von ${r}, Schritt ${schritt}`, quer > 0.2 && p.an, JSON.stringify(p));
    }
}
// Offene Kammern der Ezrat Naschim und der Durchlass im Soreg
for (const [name, a, b] of [
  ['Kammer der Mezoraim', [234, 31], [228, 31]],
  ['Kammer des Holzes', [285, 31], [291, 31]],
  ['Kammer Beit Schemanja', [234, 104], [228, 104]],
  ['Kammer der Nesirim', [285, 104], [291, 104]],
  ['Durchlass im Soreg', [360, M], [340, M]],
])
  for (const schritt of SCHRITTE) {
    pruefe(`${name} hinein`, geheZu(G, a, b, schritt).angekommen);
    pruefe(`${name} hinaus`, geheZu(G, b, a, schritt).angekommen);
  }
pruefe('Soreg hält auf', !geheZu(G, [360, 100], [345, 100]).angekommen);
pruefe('Abstand zur Südmauer', nah(G.platz(110, 130, 16, 8), 5, 1e-9) && G.platz(110, 130, 16, 2) === 2);
// Schließt die Kammerlage nach Rambam andere Stellen?
const RAMBAM = erzeugeGelaende({ kammern: 'rambam' });
pruefe('Gasit nach der Mischna im Süden', G.stoesst(158, 144.6, 16)?.was === 'Sitze des Sanhedrin' && !RAMBAM.stoesst(158, 144.6, 16)); // prettier-ignore
pruefe('Gasit nach Rambam im Norden', RAMBAM.stoesst(158, -9.6, 16)?.was === 'Sitze des Sanhedrin' && !G.stoesst(158, -9.6, 16)); // prettier-ignore

// Jede Fläche jedes Quaders: Wer senkrecht dagegen geht, bleibt mit seinem Halbmesser davor stehen.
t = performance.now();
let flaechen = 0;
const durch = sammle();
for (const o of [G, ZU, RAMBAM])
  for (const q of o.hindernisse) {
    if (q.art === 'rund') {
      for (let i = 0; i < 12; i++) {
        const [c, s] = [Math.cos((i * Math.PI) / 6), Math.sin((i * Math.PI) / 6)],
          x = q.x + c * (q.r + 0.9),
          y = q.y + s * (q.r + 0.9),
          f = o.boden(x, y);
        if (!frei(o, x, y) || q.z0 >= f + 3.5 || q.z1 <= f + (q.niedrig ? 0 : 1)) continue;
        flaechen++;
        // genau auf die Mitte zu gibt es kein Ausweichen; nach 0,9 + 2r stünde man sonst dahinter
        const p = o.bewege({ x, y, z: f }, -c * (q.r + 0.9), -s * (q.r + 0.9));
        if (Math.hypot(p.x - q.x, p.y - q.y) < q.r + 0.6 - 1e-5) durch.melde(q.was, x, y);
      }
      continue;
    }
    if (q.steig) continue; // Oberseite ist Boden; seitliches Betreten prüfen die Stufen
    for (const [fest, a, b, nx, ny] of [
      [q.x0, q.y0, q.y1, -1, 0],
      [q.x1, q.y0, q.y1, 1, 0],
      [q.y0, q.x0, q.x1, 0, -1],
      [q.y1, q.x0, q.x1, 0, 1],
    ]) {
      // (Drei Schofarot verschwinden unter den halbrunden Stufen; über sie geht man hinweg.)
      const m = Math.max(1, Math.min(40, Math.round((b - a) / 3)));
      for (let i = 0; i < m; i++) {
        const u = a + ((b - a) * (i + 0.5)) / m,
          x = nx ? fest + nx * 0.75 : u,
          y = ny ? fest + ny * 0.75 : u,
          f = o.boden(x, y);
        if (!frei(o, x, y) || q.z0 >= f + 3.5 || q.z1 <= f + (q.niedrig ? 0 : 1)) continue;
        for (const weit of [0.2, 100]) {
          flaechen++;
          const p = o.bewege({ x, y, z: f }, -nx * weit, -ny * weit),
            d = nx ? (p.x - fest) * nx : (p.y - fest) * ny;
          if ((d < 0.6 - 1e-5 && p.z < q.z1) || !p.an) durch.melde(q.was, x, y, `Schritt ${weit}, Abstand ${d.toFixed(3)}, an ${p.an?.was}`); // prettier-ignore
        }
      }
    }
  }
pruefe(`Mauern halten von jeder Seite (${flaechen} Stöße)`, !durch.alle.size && flaechen > 5000, durch.text());
uhr('Flächen', t);

// Gleiten: schräg gegen die Südmauer der Asara
{
  const p = G.bewege({ x: 105, y: 133, z: 16 }, 8, 8);
  pruefe('gleitet an der Mauer entlang', nah(p.y, 134.4) && p.x > 111 && p.an?.was === 'Mauer der Asara', JSON.stringify(p)); // prettier-ignore
}

// ---------- Stufen und Rampen ----------
const steigt = (name, von, ziel, z0, z1, o) => {
  for (const schritt of SCHRITTE)
    for (const [a, b, za, zb] of [
      [von, ziel, z0, z1],
      [ziel, von, z1, z0],
    ]) {
      const p = geheZu(G, a, b, schritt, o);
      pruefe(`${name}, Schritt ${schritt}, ${a} → ${b}`, p.angekommen && nah(G.boden(...a), za) && nah(p.z, zb), JSON.stringify(p)); // prettier-ignore
    }
};
/** Zahl und Höhe der Stufen auf einer Strecke */
const stufen = (von, ziel) => {
  const s = [];
  let alt = G.boden(...von);
  for (let i = 1; i <= 6000; i++) {
    const h = G.boden(von[0] + ((ziel[0] - von[0]) * i) / 6000, von[1] + ((ziel[1] - von[1]) * i) / 6000);
    if (Math.abs(h - alt) > 1e-6) s.push(h - alt);
    alt = h;
  }
  return s;
};
for (const y of [M, M - 25, M + 25, M - 29.9]) steigt(`Zwölf Stufen des Ulam (Middot 3:6), y ${y}`, [131.5, y], [112.5, y], 16, 22); // prettier-ignore
pruefe('Ulam: zwölf zu ½', stufen([131, M], [112, M]).join() === Array(12).fill(0.5).join());
for (const w of [0, 0.6, -0.6, 1.1])
  steigt(`Fünfzehn Stufen (Middot 2:5), Richtung ${w}`, [192 + Math.cos(w) * 19, M + Math.sin(w) * 19], [193, M], 6, 13.5); // prettier-ignore
pruefe('Naschim: fünfzehn zu ½', stufen([211, M], [193, M]).join() === Array(15).fill(0.5).join());
for (const y of [M, 5, 130, 40]) steigt(`Zwölf Stufen im Chel (Middot 2:3), y ${y}`, [340, y], [y === M ? 325 : 332.7, y], 0, y === M ? 6 : 5.5); // prettier-ignore
pruefe('Chel: zwölf zu ½', stufen([339, 20], [331, 20]).join() === Array(12).fill(0.5).join());
for (const y of [30, M, 100]) {
  steigt(`Stufe und Duchan (Middot 2:6), y ${y}`, [178, y], [170, y], HOEHE.jisrael, HOEHE.kohanim);
  pruefe('Duchan: eine Elle, dann drei halbe', stufen([178, y], [170, y]).join() === '1,0.5,0.5,0.5');
}
for (const [, name, x] of [...K.TORE_SUED, ...K.TORE_NORD]) {
  if (name.includes('Moked')) continue;
  const r = K.TORE_SUED.some((q) => q[1] === name) ? 1 : -1,
    kante = r > 0 ? 140 : -5;
  steigt('Stufen vor ' + name, [x, kante + r * 7.5], [x, kante - r * 8], 10, 16);
  for (const s of [-8, 8])
    steigt(`Stufen neben ${name}`, [x + s, kante + r * 7.5], [x + s, kante + r * 0.75], 10, 15.5);
}
// Rampe des Altars: gerade hinauf, seitlich kein Weg hinunter und keiner hinauf
const oben = ALTAR.z + ALTAR.maaracha;
for (const x of [142, 149, 156]) steigt(`Rampe des Altars, x ${x}`, [x, 125], [x, 89], 16, oben);
for (let y = 91; y < 118; y += 1.5)
  for (const [weit, rampe] of [[0.14], [3], [100]].flatMap(([w]) => [
    [w, -1],
    [w, 1],
  ])) {
    let p = { x: 149 + rampe * 7.5, y, z: G.boden(149 + rampe * 7.5, y) };
    for (let i = 0; i < 60; i++) p = G.bewege(p, rampe * weit, 0);
    pruefe(`Rampe hält seitlich bei y ${y}, Schritt ${weit}`, p.x >= 141 && p.x <= 157 && nah(p.y, y) && p.an === KANTE, JSON.stringify(p)); // prettier-ignore
    const q = G.bewege({ x: rampe < 0 ? 134 : 161.5, y: Math.max(y, 99), z: 16 }, -rampe * weit * 60, 0);
    pruefe(`neben der Rampe geht es nicht hinauf, y ${y}`, y > 110 || q.z < 17, JSON.stringify(q));
  }
for (let i = 0; i < 64; i++) {
  const w = (i / 32) * Math.PI;
  let p = { x: 160, y: 88, z: oben },
    abseits = false;
  for (let k = 0; k < 300; k++) {
    p = G.bewege(p, Math.cos(w) * 0.25, Math.sin(w) * 0.25);
    if (p.z > 17 && p.z < oben - 1e-6 && !(p.x >= 141 && p.x <= 157 && p.y > 90.8)) abseits = true;
  }
  pruefe(
    `Vom Altar führt nur die Rampe hinunter, Richtung ${i}`,
    !abseits && (p.z === oben || p.y > 90.8),
    JSON.stringify(p),
  );
}
steigt('Kleine Rampe zum Sowew', [158.8, 114], [158.8, 91.55], 16, 16 + ALTAR.sowew);
steigt('Kleine Rampe zum Jesod', [139.4, 99], [139.4, 92.52], 16, 16 + (ALTAR.jesod * 4.98) / 5);
{
  // Umgang auf dem Sowew (Sewachim 5:3): von der kleinen Rampe rings um den Altar
  let p = geheZu(G, [158.8, 114], [158.8, 91.55]);
  for (const ziel of [[164.05, 91.55], [164.05, 61.45], [133.95, 61.45], [133.95, 91.55]]) p = geheZu(G, [p.x, p.y], ziel, 0.1); // prettier-ignore
  pruefe('Umgang auf dem Sowew', p.angekommen && nah(p.z, 16 + ALTAR.sowew), JSON.stringify(p));
}

// ---------- Kodesch HaKodaschim ----------
const drin = (p) => p.x > HEICHAL.kodaschim[0] - 6 && p.x < HEICHAL.kodesch[0] + 0.6 && p.y > HEICHAL.innen[0] - 6 && p.y < HEICHAL.innen[1] + 6; // prettier-ignore
for (let y = 58.5; y < 77; y += 0.5)
  for (const weit of [0.05, 0.4, 100]) {
    let p = { x: 60, y, z: 22 };
    for (let i = 0; i < 300; i++) p = G.bewege(p, -weit, i % 2 ? 0.01 : -0.01);
    pruefe(`Parochet bleibt geschlossen, y ${y}, Schritt ${weit}`, !drin(p) && p.x < 50 && p.an?.was === 'Parochot', JSON.stringify(p)); // prettier-ignore
  }
for (let x = 22; x < 49; x += 0.9)
  for (let y = 52; y < 84; y += 0.9) {
    const p = G.bewege({ x, y, z: 22 }, 0, 0);
    if (drin(p) || !frei(G, p.x, p.y)) pruefe(`Start im Verschlossenen bei ${x}, ${y} führt hinaus`, false, JSON.stringify(p)); // prettier-ignore
  }

// ---------- Start im Hindernis ----------
for (const [x, y, weit, name] of [
  [152.6, 135.7, 3, 'in der Wand einer Kammer'],
  [60, -10, 12, 'mitten in einer verschlossenen Kammer'],
  [78, M, 1.3, 'im goldenen Altar'],
  [500, 60, 100, 'weit draußen'],
  [-300, -300, 300, 'jenseits der Ecke'],
]) {
  const p = G.bewege({ x, y, z: 0 }, 0, 0);
  pruefe('Start ' + name, frei(G, p.x, p.y) && p.an && Math.hypot(p.x - x, p.y - y) <= weit, JSON.stringify(p));
}

// ---------- Viele zufällige Bewegungen ----------
function zufall(s) {
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let q = Math.imul(s ^ (s >>> 15), 1 | s);
    q = (q + Math.imul(q ^ (q >>> 7), 61 | q)) ^ q;
    return ((q ^ (q >>> 14)) >>> 0) / 4294967296;
  };
}
/** Unabhängig vom Raster: steckt ein Mensch an dieser Stelle in irgendeinem Hindernis? */
const steckt = (G, p) =>
  G.hindernisse.find((q) => {
    const d = q.art === 'rund' ? Math.hypot(p.x - q.x, p.y - q.y) - q.r : Math.hypot(Math.max(q.x0 - p.x, 0, p.x - q.x1), Math.max(q.y0 - p.y, 0, p.y - q.y1)); // prettier-ignore
    return d < 0.6 - 1e-5 && q.z0 < p.z + 3.5 - 1e-5 && q.z1 > p.z + (q.niedrig ? 0 : q.steig ? 1 + d : 1) + 1e-5;
  });
function irre(G, start, startwert, anzahl, gebiet) {
  const w = zufall(startwert);
  let p = { x: start[0], y: start[1], z: G.boden(...start) },
    richtung = 0,
    summe = 0;
  const f = { drin: 0, boden: 0, stufe: 0, raus: 0, fest: 0 };
  for (let i = 0; i < anzahl; i++) {
    if (w() < 0.1) richtung = w() * 2 * Math.PI;
    const art = w(),
      l = art < 0.9 ? w() * 0.3 : art < 0.99 ? w() * 5 : 100 * w(),
      q = G.bewege(p, Math.cos(richtung) * l, Math.sin(richtung) * l);
    if (i % 5 === 0 ? steckt(G, q) : G.stoesst(q.x, q.y, q.z)) f.drin++;
    if (q.z !== G.boden(q.x, q.y)) f.boden++;
    if (l <= 0.3 && Math.abs(q.z - p.z) > 1 + 1e-6) f.stufe++;
    if (gebiet ? !gebiet(q) : drin(q)) f.raus++;
    if (q.an) {
      // Wer irgendwo ansteht, kommt in mindestens eine Richtung wieder weg.
      let weg = 0;
      for (const [c, s] of DREHUNG) {
        const z = G.bewege(q, c * 0.2, s * 0.2);
        weg = Math.max(weg, Math.hypot(z.x - q.x, z.y - q.y));
      }
      if (weg < 0.15) f.fest++;
    }
    summe = (Math.imul(summe, 31) + Math.round(q.x * 1e6) + 7 * Math.round(q.y * 1e6)) | 0;
    p = q;
  }
  return { f, summe, gut: !Object.values(f).some(Boolean) };
}
t = performance.now();
for (const [i, start] of [
  [190, 380],
  [260, M],
  [180, 20],
  [160, 45],
  [70, M],
  [150, 88],
  [340, 160],
  [345, 300],
  [-50, 200],
  [307, 100],
].entries()) {
  // prettier-ignore
  const a = irre(G, start, 1000 + i, 10000);
  pruefe(`10 000 zufällige Schritte ab ${start}`, a.gut, JSON.stringify(a.f));
  if (i < 3) pruefe('gleiche Eingabe, gleiche Ausgabe', irre(erzeugeGelaende({ torOffen: { tadi: true } }), start, 1000 + i, 10000).summe === a.summe); // prettier-ignore
}
// Bei geschlossenen Toren bleibt jeder in seinem Hof, auch mit Schritten von 100 Ellen: Es gibt kein Durchtunneln.
const in4 = (a, b, c, d) => (p) => p.x > a && p.x < b && p.y > c && p.y < d;
const kammer = (p) => p.x > 91.6 && p.x < 182.4 && p.y > -18.7 && p.y < 153.7 && !(p.x > 108.4 && p.x < 135.3), // hinter der Mauer der Asara
  hof = (p) => in4(0, 189.5, -2.5, 137.5)(p) || kammer(p),
  schir = (p) => p.x > 186 && p.x < 193 && Math.min(Math.abs(p.y - 47), Math.abs(p.y - 88)) < 4 && p.z === 6;
for (const [name, start, gebiet] of [
  ['Ezrat Naschim', [260, M], (p) => in4(192, 329.5, 0, 135)(p) || schir(p)],
  ['Asara', [160, 40], (p) => hof(p) && !schir(p)],
  ['Heichal', [70, 66], in4(49, 89, 57.5, 77.5)],
  ['Ulam und Hof', [100, M], (p) => hof(p) && !in4(11, 94.9, 32.5, 102.5)(p)],
  [
    'Tempelberg',
    [200, 300],
    (p) => !in4(-2.5, 329.4, -2.4, 137.4)(p) && (!kammer(p) || p.z < 16) && in4(-103, 403, -118, 389)(p),
  ],
])
  for (let k = 0; k < 4; k++) {
    const a = irre(ZU, start, 77 + k, 5000, gebiet);
    pruefe(`${name} geschlossen, Lauf ${k}`, a.gut, JSON.stringify(a.f));
  }
uhr('zufällige Bewegungen', t);

// ---------- Geschwindigkeit ----------
{
  const w = zufall(5),
    orte = [];
  while (orte.length < 2000) {
    const p = { x: -90 + w() * 480, y: -105 + w() * 480, z: 0 };
    if (frei(G, p.x, p.y)) orte.push(p);
  }
  const miss = (l, runden) => {
    const a = performance.now();
    for (let k = 0; k < runden; k++) for (let i = 0; i < orte.length; i++) G.bewege(orte[i], Math.cos(i + k) * l, Math.sin(i + k) * l); // prettier-ignore
    return ((performance.now() - a) * 1000) / runden / orte.length;
  };
  miss(0.14, 20);
  const kurz = miss(0.14, 50),
    lang = miss(100, 3);
  pruefe('ein gewöhnlicher Schritt unter 20 µs', kurz < 20, kurz);
  console.log(`Ein Schritt: ${kurz.toFixed(2)} µs, einer von 100 Ellen: ${lang.toFixed(1)} µs`);
  const a = performance.now();
  for (let i = 0; i < 5; i++) erzeugeGelaende();
  console.log(`Aufbau: ${((performance.now() - a) / 5).toFixed(1)} ms, ${G.hindernisse.length} Hindernisse`);
}
console.log(`Gelände: ${n} Prüfungen, ${fehler} Fehler`);
process.exit(fehler ? 1 : 0);
