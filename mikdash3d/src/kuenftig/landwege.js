// Straßen und Wanderwege zwischen den Städten des ganzen Landes: Verlauf, Boden, Brücken, Tunnel, Reisen und wer sonst
// unterwegs ist. Reine Rechnung, in Ellen vom Haus aus; die Linien kommen aus blaupause/data/land/wege.hoehe (staedtebau/wege.py).
//
// Belegt: Der öffentliche Weg ist 16 Ellen breit, der zu den Zufluchtsstädten 32, der Weg eines Einzelnen 4 (Bawa Batra 6:7;
// 100a–b). Hier sind alle Straßen 32 breit: 16 für die Wagen, auf jeder Seite 8 für Räder und Fußgänger. ANNAHME: Verlauf, Tempo, Halte.
import { ELLE } from './masse.js';
import { BAND, HOCH, KM, STEIG, TIEF, lesePlatten } from './bahn.js';
import { STAEDTE, STAMM_VON } from './land.js';
import { zufall } from './ort.js';

const { min, max, abs, floor, round, hypot, atan2, sqrt, PI, ceil, sign, sin, cos } = Math;
const m = (meter) => meter / ELLE;
/** halbe Breite des Unterbaus, Höhe der Decke darüber, halbe Breite der Decke */
export const MASS = {
  strasse: { PLANUM: 17, UNTERBAU: 0.45, halb: 16, wagen: 8 },
  pfad: { PLANUM: 2.6, UNTERBAU: 0.14, halb: 2, wagen: 0 },
};
/** Womit man durch das Land kommt. v = Ellen je Sekunde; quer = Abstand der Spur von der Mitte nach rechts; steil = wohin noch */
export const LANDMITTEL = {
  fuss: { v: 3.1, bremst: 9, quer: 13.6, lang: 1.5, raffungen: [1, 10, 100, 400] },
  rad: { v: 12.5, bremst: 4, quer: 11, lang: 5, raffungen: [1, 10, 100, 300], steil: 0.18 },
  auto: { v: 58, bremst: 6, quer: 4, lang: 7, raffungen: [1, 10, 40, 100] },
  taxi: { v: 58, bremst: 5, quer: 4, lang: 7, raffungen: [1, 10, 40, 100] },
  shuttle: { v: 52, bremst: 4, quer: 4, lang: 9, raffungen: [1, 10, 40, 100] },
  bus: { v: 48, bremst: 3, quer: 4, lang: 14, raffungen: [1, 10, 40, 100] },
};
/** Name und Gruppe der Orte am Weg; die Städte kommen aus der Blaupause dazu */
export const ORTE = {
  levanon: 'Hang des Levanon',
  dan: 'Quellen des Jordan bei Dan',
  kinneret: 'Am See Kinneret',
  tawor: 'Am Fuß des Tawor',
  karmel: 'Oben auf dem Karmel',
  meer: 'Küste südlich des Karmel',
  schechem: 'Schechem, zwischen den Bergen',
  schilo: 'Schilo',
};
export const PFADE = {
  levanon: 'Den Hang des Levanon hinauf',
  dan: 'Am Fuß des Hermon',
  arbel: 'Zum Arbel über dem Kinneret',
  tawor: 'Auf den Berg Tawor',
  karmel: 'Über den Karmel',
  gilboa: 'Am Gilboa entlang',
  ewal: 'Auf den Berg Ewal',
  schilo: 'Im Hügelland von Schilo',
  machtesch: 'Zum Rand des Kraters',
  akrabim: 'Zum Aufstieg der Skorpione',
  kadesch: 'In der Wüste Kadesch',
};

export async function entpackeWege(puffer) {
  const strom = new Blob([puffer]).stream().pipeThrough(new DecompressionStream('deflate')),
    roh = new Uint8Array(await new Response(strom).arrayBuffer()),
    ende = roh.indexOf(10),
    kopf = JSON.parse(new TextDecoder().decode(roh.subarray(0, ende))),
    werte = new DataView(roh.buffer, roh.byteOffset + ende + 1);
  let k = 0;
  for (const l of kopf.linien)
    for (const a of ['px', 'py', 'ph']) {
      l[a] = new Float64Array(l.n);
      for (let i = 0, v = 0; i < l.n; i++, k += 4) l[a][i] = (v += werte.getInt32(k, true)) / 10 / ELLE;
    }
  return { ...kopf, platten: lesePlatten(werte, k, kopf.kacheln, kopf.block) };
}

const spline = (a, b, c, d, t) => b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
const steilt = (a, b, c, d, t) => 0.5 * (c - a + t * (2 * (2 * a - 5 * b + 4 * c - d) + t * 3 * (3 * (b - c) + d - a)));

/** Eine Straße oder ein Pfad, mit denselben Auskünften wie die Bahn (bahn.js) */
function erzeugeLinie(roh, nr) {
  const { n, px, py, ph, art } = roh,
    S = m(roh.schritt),
    LAENGE = (n - 1) * S,
    M = MASS[art],
    bau = new Uint8Array(n),
    bei = (a, i) => a[max(0, min(n - 1, i))];
  function ort(s) {
    const u = max(0, min(n - 1.0001, s / S)),
      i = floor(u),
      t = u - i,
      f = (a, w) => w(bei(a, i - 1), bei(a, i), bei(a, i + 1), bei(a, i + 2), t),
      [tx, ty] = [f(px, steilt), f(py, steilt)],
      l = hypot(tx, ty) || 1;
    return { x: f(px, spline), y: f(py, spline), h: f(ph, spline), tx: tx / l, ty: ty / l, w: atan2(ty, tx), steil: f(ph, steilt) / S }; // prettier-ignore
  }
  const L = {
    ...M,
    id: (roh.id ?? roh.von + '-' + roh.nach) + nr,
    nr,
    art,
    von: roh.von,
    nach: roh.nach,
    n,
    S,
    LAENGE,
    px,
    py,
    ph,
    bau,
    halte: [],
    stuecke: [],
    ort,
    neben(s, b) {
      const o = ort(s);
      return [o.x - o.ty * b, o.y + o.tx * b, o];
    },
    bauart: (s) => bau[max(0, min(n - 1, round(s / S)))],
    gebaut(g, a, planum, b) {
      const w = abs(b) - M.PLANUM;
      if (a) return g;
      if (w <= 0) return planum;
      return g > planum ? min(g, planum + w * 0.9) : max(g, planum - w * 0.62);
    },
    /** Engster Halbmesser zwischen a und b, in Ellen */
    bogen(a, b) {
      let r = 1e5;
      for (let i = max(1, floor(a / S)); i <= min(n - 2, ceil(b / S)); i++) {
        const [ux, uy, wx, wy] = [px[i] - px[i - 1], py[i] - py[i - 1], px[i + 1] - px[i], py[i + 1] - py[i]],
          k = abs(ux * wy - uy * wx);
        if (k > 1e-6) r = min(r, (hypot(ux, uy) * hypot(wx, wy) * hypot(ux + wx, uy + wy)) / (2 * k));
      }
      return r;
    },
  };
  return L;
}

/** daten: entpackeWege; B: erzeugeBahn mit den Kacheln von daten */
export function erzeugeWege(daten, B) {
  // Gleich lange Schritte gehen nicht genau auf: die Enden auf ihre Plätze ziehen
  for (const { px, py, n, von, nach } of daten.linien) {
    const [a, b] = [von, nach].map((id) => daten.knoten[id].map(m)),
      [ax, ay, bx, by] = [a[0] - px[0], a[1] - py[0], b[0] - px[n - 1], b[1] - py[n - 1]];
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1);
      px[i] += ax * (1 - u) + bx * u;
      py[i] += ay * (1 - u) + by * u;
    }
  }
  const linien = daten.linien.map(erzeugeLinie),
    alle = [B, ...linien];
  // ---------- Was ist in der Nähe ----------
  const eimer = new Map(),
    E = KM;
  alle.forEach((L, q) => {
    const [X, Y] = L === B ? [B.kopf.px, B.kopf.py] : [L.px, L.py];
    for (let i = 0; i < L.n; i++) {
      const k = floor(X[i] / E) * 4096 + floor(Y[i] / E);
      if (!eimer.has(k)) eimer.set(k, []);
      eimer.get(k).push([X[i], Y[i], q, i]);
    }
  });
  let [ux, uy, uliste] = [NaN, NaN, []];
  /**
   * Alle Linien bis einen Kilometer: { L, s, b, d, ende } mit b = Abstand nach rechts, d = Abstand überhaupt, ende = der
   * nächste Punkt ist der Anfang oder das Ende der Linie
   */
  function umgebung(x, y) {
    if (x === ux && y === uy) return uliste;
    const best = new Map(),
      [a, b] = [floor(x / E), floor(y / E)];
    for (let i = a - 1; i <= a + 1; i++)
      for (let j = b - 1; j <= b + 1; j++)
        for (const [px, py, q, k] of eimer.get(i * 4096 + j) ?? []) {
          const d = (px - x) ** 2 + (py - y) ** 2,
            v = best.get(q);
          if (d < E * E && (!v || d < v[0])) best.set(q, [d, k]);
        }
    const liste = [];
    for (const [q, [, k]] of best) {
      const L = alle[q];
      let s = k * L.S,
        o;
      for (let i = 0; i < 3; i++) {
        o = L.ort(s);
        s = max(0, min(L.LAENGE, s + max(-L.S, min(L.S, (x - o.x) * o.tx + (y - o.y) * o.ty))));
      }
      o = L.ort(s);
      const quer = (y - o.y) * o.tx - (x - o.x) * o.ty,
        ende = s < 0.5 || s > L.LAENGE - 0.5;
      liste.push({ L, s, b: quer, d: hypot(x - o.x, y - o.y), ende, h: o.h, bau: L.bauart(s) });
    }
    [ux, uy, uliste] = [x, y, liste];
    return liste;
  }
  // ---------- Knoten ----------
  const knoten = new Map(
    Object.entries(daten.knoten).map(([id, [x, y]]) => [id, { id, x: m(x), y: m(y), h: 0, r: 0, linien: [] }]),
  );
  for (const L of linien)
    for (const [id, s] of [
      [L.von, 0],
      [L.nach, L.LAENGE],
    ]) {
      const k = knoten.get(id);
      k.linien.push({ L, s, r: s ? -1 : 1 });
      if (L.art === 'strasse') k.h = L.ph[s ? L.n - 1 : 0];
    }
  for (const k of knoten.values()) {
    const wege = k.linien.filter((q) => q.L.art === 'strasse').length;
    k.r = k.id.startsWith('ziel-') ? 7 : wege ? 42 : 0;
  }
  const kliste = [...knoten.values()].filter((k) => k.linien.length);
  // Pfade liegen auf dem Gelände, am Anfang auf der Höhe der Straße
  for (const L of linien)
    if (L.art === 'pfad')
      for (let i = 0; i < L.n; i++) L.ph[i] = i || !knoten.get(L.von).r ? B.natur(L.px[i], L.py[i]) + 0.14 : knoten.get(L.von).h; // prettier-ignore
  for (const k of kliste) if (!k.linien.some((q) => q.L.art === 'strasse')) k.h = k.linien[0].L.ort(k.linien[0].s).h;
  // Der Platz am Knoten neigt sich wie die Wege, die dort zusammenkommen
  for (const k of kliste) {
    let [a, b, c, u, v] = [0.3, 0, 0.3, 0, 0];
    if (k.r > 20)
      for (const { L, s, r } of k.linien) {
        const o = L.ort(s),
          q = L.ort(s + r * 40),
          [x, y, h] = [o.tx * r, o.ty * r, (q.h - k.h) / 40];
        if (L.art === 'strasse') [a, b, c, u, v] = [a + x * x, b + x * y, c + y * y, u + x * h, v + y * h];
      }
    const det = a * c - b * b;
    k.neigt = [(u * c - v * b) / det, (v * a - u * b) / det];
  }
  // ---------- Erde, Brücke oder Tunnel ----------
  for (const L of linien) {
    const { bau, n, px, py, ph, S } = L;
    if (L.art === 'strasse')
      for (let i = 2; i < n - 2; i++) {
        const d = ph[i] - B.natur(px[i], py[i]);
        bau[i] = d > HOCH ? 1 : d < -TIEF ? 2 : 0;
      }
    const laeufe = () => {
      const l = [];
      for (let i = 0; i < n; i++) (l.at(-1)?.art === bau[i] ? l.at(-1) : l[l.push({ art: bau[i], a: i }) - 1]).b = i;
      return l;
    };
    const kurz = max(1, round(110 / roh(S)));
    laeufe().forEach((q, i, l) => {
      if (q.b - q.a + 1 > kurz || !i || i === l.length - 1) return;
      if (q.art === 0 ? l[i - 1].art === l[i + 1].art : true) bau.fill(q.art === 0 ? l[i - 1].art : 0, q.a, q.b + 1);
    });
    // Über die Bahn führt immer eine Brücke; der Pfad steigt dafür an
    for (let i = 1; i < n - 1; i++) {
      const q = B.naechst(px[i], py[i]);
      if (!q || B.bauart(q.s)) continue;
      const g = B.ort(q.s).h;
      if (L.art === 'pfad' && abs(q.b) < 75) ((ph[i] = g + 20), (bau[i] = 1));
      else if (L.art === 'strasse' && abs(q.b) < 50 + S / 2 && ph[i] > g) bau[i] = 1;
    }
    L.stuecke = laeufe().map((q) => ({ art: q.art, s0: q.a ? (q.a - 0.5) * S : 0, s1: q.b < n - 1 ? (q.b + 0.5) * S : L.LAENGE })); // prettier-ignore
    L.steilste = 0;
    for (let i = 1; i < n; i++) L.steilste = max(L.steilste, abs(ph[i] - ph[i - 1]) / S);
  }
  function roh(S) {
    return S * ELLE;
  }
  // ---------- Boden ----------
  const knotenhoehe = (k, x, y) => k.h + k.neigt[0] * (x - k.x) + k.neigt[1] * (y - k.y);
  const scheibe = (g, k, x, y) => {
    const w = hypot(x - k.x, y - k.y) - k.r,
      h = knotenhoehe(k, x, y) - (k.id.startsWith('ziel-') ? 0.14 : 0.45);
    if (w <= 0) return h;
    return g > h ? min(g, h + w * 0.9) : max(g, h - w * 0.62);
  };
  const kn = new Map();
  for (const k of kliste) {
    const [a, b] = [floor(k.x / E), floor(k.y / E)];
    for (const i of [-1, 0, 1])
      for (const j of [-1, 0, 1]) {
        const q = (a + i) * 4096 + b + j;
        if (!kn.has(q)) kn.set(q, []);
        kn.get(q).push(k);
      }
  }
  const knotenBei = (x, y, r) => (kn.get(floor(x / E) * 4096 + floor(y / E)) ?? []).filter((k) => hypot(k.x - x, k.y - y) < r); // prettier-ignore
  /** Boden mit allem, was gebaut ist; ohne = diese Linie nicht */
  function boden(x, y, ohne) {
    let g = B.natur(x, y);
    const nah = umgebung(x, y);
    for (const art of ['pfad', 'strasse', 'knoten', 'bahn'])
      if (art === 'knoten') for (const k of knotenBei(x, y, 200)) g = scheibe(g, k, x, y);
      else
        for (const q of nah)
          if (q.L.art === art && q.L !== ohne && q.d < 150)
            g = q.L.gebaut(g, q.bau, q.h - q.L.UNTERBAU, q.ende ? q.d : q.b);
    return g;
  }
  /** Zeichnet diese Linie (oder der Knoten) hier den Boden? Der Nächste, aber nicht die Brücke über einem anderen Weg */
  const rang = (q) =>
    q.d +
    (q.bau ? 330 : 0) +
    // So weit reicht sein Band nicht: seitlich nicht, und die Bahn hört an ihrem Ende auf
    (q.d > BAND - 30 || (q.L === B && q.ende && q.d * q.d - q.b * q.b > 9) ? 1e4 : 0);
  function besitzt(L, x, y, b) {
    const nah = umgebung(x, y),
      ich = nah.find((q) => q.L === L);
    if (!ich || abs(b) > ich.d * 1.03 + 3) return false;
    const r = rang(ich) - 0.5;
    return nah.every((q) => q.L === L || rang(q) >= r);
  }
  const besitztKnoten = (k, x, y) => {
    const d = hypot(x - k.x, y - k.y);
    return umgebung(x, y).every((q) => rang(q) > d * 0.98 - 3);
  };
  /** Wer hier den genauen Boden zeichnet: { L, s }, { k } oder null */
  function zeichner(x, y) {
    const nah = umgebung(x, y);
    if (!nah.length) return null;
    const k = knotenBei(x, y, BAND).find((q) => besitztKnoten(q, x, y));
    return k ? { k } : nah.reduce((a, b) => (rang(b) < rang(a) ? b : a));
  }
  /** Liegt hier genauer Boden, sodass die grobe Kachel wegbleiben kann? */
  const genau = (x, y) =>
    umgebung(x, y).some((q) => q.d < BAND - 230 && !(q.L === B && (q.s < 260 || q.s > B.LAENGE - 260)));

  // ---------- Städte und Orte ----------
  const staedte = [...knoten.keys()]
    .filter((id) => knoten.has('tor-' + id))
    .map((id) => {
      const s = id === 'stadt' ? { name: 'Jerusalem', x: 0, y: 50.4 } : STAEDTE.find((q) => q.id === id),
        tor = knoten.get('tor-' + id),
        x = s.x * KM,
        y = s.y * KM;
      return { id, name: s.name.replace(/ \(.*/, ''), stamm: STAMM_VON[id] ?? null, x, y, r: hypot(tor.x - x, tor.y - y) - 70, tor, platz: knoten.get(id) }; // prettier-ignore
    });
  /** Alle Ziele: { id, knoten, name, art: 'stadt' | 'ort' | 'pfad' } */
  const ziele = [
    ...staedte.map((s) => ({ id: s.id, knoten: 'tor-' + s.id, name: s.name, art: 'stadt', stamm: s.stamm })),
    ...Object.entries(ORTE).map(([id, name]) => ({ id, knoten: id, name, art: 'ort' })),
  ];
  const pfade = Object.entries(PFADE).map(([id, name]) => {
    const L = linien.find((l) => l.nach === 'ziel-' + id);
    return { id, name, von: L.von, nach: L.nach, L, l: L.LAENGE, auf: L.ort(L.LAENGE).h - L.ort(0).h };
  });
  const namen = (id) => ziele.find((z) => z.knoten === id || z.id === id)?.name ?? null;

  // ---------- Höhe, auf der man steht ----------
  let zuletzt = null; // auf welcher Höhe man eben war: entscheidet zwischen Brücke und Boden darunter
  function ebene(x, y) {
    const nah = umgebung(x, y);
    let h = boden(x, y) + 0.16;
    for (const k of knotenBei(x, y, 42)) if (hypot(k.x - x, k.y - y) < k.r) h = max(h, knotenhoehe(k, x, y));
    for (const q of nah) if (!q.bau && q.L !== B && q.d <= q.L.halb) h = max(h, q.h);
    let best = h;
    if (zuletzt != null)
      for (const q of nah)
        if (q.bau && q.L !== B && q.d <= q.L.halb && abs(q.h - zuletzt) < min(7, abs(best - zuletzt) + 0.01))
          best = q.h;
    return best;
  }
  const stand = (x, y) => (zuletzt = ebene(x, y));
  /** Zu Fuß: nicht ins Wasser, nicht auf die Gleise, nicht durch Häuser, keine Wand hinauf */
  function frei(x, y, vx, vy) {
    const nah = umgebung(x, y),
      weg = nah.some((q) => q.L !== B && q.d <= q.L.halb),
      bahn = nah.find((q) => q.L === B);
    if (bahn && !bahn.bau && abs(bahn.b) < 15) {
      const oben = nah.some((q) => q.bau && q.L !== B && q.d <= q.L.halb && zuletzt != null && abs(q.h - zuletzt) < 7);
      if (!oben) return false;
    }
    if (bahn && !bahn.bau && abs(bahn.b) < STEIG.innen + STEIG.breit + 2 && B.halte.some((h) => h.art === 'stadt' && abs(h.s - bahn.s) < STEIG.l / 2 + 26)) return false; // prettier-ignore
    if (!weg && !B.klasse(x, y)) return false;
    for (const s of staedte) if (hypot(x - s.x, y - s.y) < s.r) return false;
    const vor = zuletzt ?? ebene(vx, vy),
      neu = ebene(x, y);
    return abs(neu - vor) < 0.5 + 1.1 * hypot(x - vx, y - vy);
  }
  /** Am Steuer: auf der Fahrbahn, mit dem Rad auf der ganzen Straße und auf Pfaden, die nicht zu steil sind */
  function fahrbar(x, y, vx, vy, mittel) {
    const rad = mittel === 'rad';
    if (knotenBei(x, y, 39).some((k) => k.r > 20 && hypot(k.x - x, k.y - y) < k.r - 3)) return true;
    return umgebung(x, y).some((q) => {
      if (q.L === B || q.d > (q.L.art === 'pfad' ? 1.9 : rad ? 15 : 9.5) || (zuletzt != null && abs(q.h - zuletzt) > 7)) return false; // prettier-ignore
      return q.L.art === 'strasse' || (rad && abs(q.L.ort(q.s).steil) <= LANDMITTEL.rad.steil);
    });
  }

  // ---------- Plätze ----------
  const winkelweit = (a, b) => abs(((((a - b + PI) % (2 * PI)) + 2 * PI) % (2 * PI)) - PI);
  for (const k of kliste) {
    // Wegweiser und Wartedach stehen dort, wo zwischen den Wegen am meisten Platz ist
    const winkel = k.linien.map(({ L, s, r }) => {
        const q = L.ort(s + r * 40);
        return atan2(q.y - k.y, q.x - k.x);
      }),
      weit = (w) => min(...winkel.map((v) => winkelweit(w, v))),
      reihe = Array.from({ length: 48 }, (_, i) => (i / 48) * 2 * PI).sort((a, b) => weit(b) - weit(a));
    k.mast = reihe[0];
    k.dach = reihe.find((w) => weit(w) > 0.5 && winkelweit(w, k.mast) > 0.9) ?? k.mast + PI;
  }
  /** Wo man am Platz eines Knotens steht, mit Blick auf den Wegweiser; am Ende eines Pfades mit Blick weiter hinaus */
  function platz(id) {
    const k = knoten.get(id),
      r = k.r > 20 ? 8 : 0;
    if (r) return { x: k.x + r * cos(k.mast - 0.5), y: k.y + r * sin(k.mast - 0.5), w: k.mast + 0.1 + PI / 2, h: null };
    const { L, s, r: hin } = k.linien[0],
      o = L.ort(s);
    return { x: k.x, y: k.y, w: atan2(-o.ty * hin, -o.tx * hin) + PI / 2, h: null };
  }
  /** Der nächste Platz mit Namen: { k, d } */
  function naechster(x, y) {
    let best = null;
    for (const k of kliste) {
      const d = hypot(k.x - x, k.y - y);
      if (!k.id.startsWith('x') && (!best || d < best.d)) best = { k, d };
    }
    return best;
  }

  // ---------- Reisen ----------
  const darf = (L, mittel) => L.art === 'strasse' || mittel === 'fuss' || (mittel === 'rad' && L.steilste <= LANDMITTEL.rad.steil); // prettier-ignore
  /** Entfernung aller Knoten von einem aus: Map id → { l, ueber } */
  function entfernungen(ziel, mittel) {
    const weit = new Map([[ziel, { l: 0, ueber: null }]]),
      offen = new Set([ziel]);
    while (offen.size) {
      const id = [...offen].reduce((a, b) => (weit.get(a).l <= weit.get(b).l ? a : b));
      offen.delete(id);
      for (const q of knoten.get(id).linien) {
        if (!darf(q.L, mittel)) continue;
        const nach = q.s ? q.L.von : q.L.nach,
          l = weit.get(id).l + q.L.LAENGE;
        if (weit.has(nach) && weit.get(nach).l <= l) continue;
        weit.set(nach, { l, ueber: q.L, zu: id });
        offen.add(nach);
      }
    }
    return weit;
  }
  /** Nächste Stelle am Netz: { L, s, d } oder null, wenn im Umkreis von einem Kilometer kein Weg liegt */
  function anschluss(x, y, mittel) {
    const l = umgebung(x, y).filter((q) => q.L !== B && darf(q.L, mittel));
    return l.length ? l.reduce((a, b) => (b.d < a.d ? b : a)) : null;
  }
  /** Stücke [{ L, s0, s1 }] von [x, y] zum Knoten nach */
  function suche([x, y], nach, mittel, weit = entfernungen(nach, mittel)) {
    const a = anschluss(x, y, mittel);
    if (!a) return null;
    const wahl = [
      [a.L.von, a.s, 0],
      [a.L.nach, a.L.LAENGE - a.s, a.L.LAENGE],
    ]
      .filter(([id]) => weit.has(id))
      .map(([id, l, s1]) => ({ id, l: l + weit.get(id).l, s1 }))
      .sort((p, q) => p.l - q.l)[0];
    if (!wahl) return null;
    const teile = abs(wahl.s1 - a.s) > 1 ? [{ L: a.L, s0: a.s, s1: wahl.s1 }] : [];
    for (let id = wahl.id; weit.get(id).ueber; id = weit.get(id).zu) {
      const { ueber: L } = weit.get(id),
        vor = L.von === id;
      teile.push({ L, s0: vor ? 0 : L.LAENGE, s1: vor ? L.LAENGE : 0 });
    }
    return { teile, l: wahl.l };
  }
  /** Die Fahrt über diese Stücke, wie hebewege.linie: { l, ort(s), tempo(s, bis) }; ort gibt auch die Höhe der Fahrbahn */
  function linie(teile, mittel) {
    const M = LANDMITTEL[mittel],
      T = 30; // so weit vor und hinter einem Knoten wird die Ecke rund
    let l = 0;
    const st = teile.map((t) => {
      const q = {
        ...t,
        r: sign(t.s1 - t.s0) || 1,
        ab: l,
        lang: abs(t.s1 - t.s0),
        quer: t.L.art === 'pfad' ? 0 : M.quer,
      };
      l += q.lang;
      return q;
    });
    const auf = (q, a) => {
      const o = q.L.ort(q.s0 + q.r * a),
        b = q.quer * q.r;
      return { x: o.x - o.ty * b, y: o.y + o.tx * b, h: o.h, tx: o.tx * q.r, ty: o.ty * q.r };
    };
    function punkt(s) {
      s = max(0, min(l, s));
      let i = 0;
      while (i < st.length - 1 && s >= st[i + 1].ab) i++;
      const q = st[i],
        a = s - q.ab,
        ecke = a < T && i ? [st[i - 1], q] : q.lang - a < T && i < st.length - 1 ? [q, st[i + 1]] : null;
      if (!ecke) return auf(q, a);
      const [p0, p2] = [auf(ecke[0], max(0, ecke[0].lang - T)), auf(ecke[1], min(ecke[1].lang, T))],
        u = (s - (ecke[1].ab - T)) / (2 * T),
        kreuz = p0.tx * p2.ty - p0.ty * p2.tx,
        t = abs(kreuz) > 0.12 ? ((p2.x - p0.x) * p2.ty - (p2.y - p0.y) * p2.tx) / kreuz : T,
        w = max(0, min(1.9 * T, t)),
        [cx, cy] = abs(kreuz) > 0.12 ? [p0.x + p0.tx * w, p0.y + p0.ty * w] : [(p0.x + p2.x) / 2, (p0.y + p2.y) / 2],
        f = (k, c) => (1 - u) ** 2 * p0[k] + 2 * u * (1 - u) * c + u * u * p2[k];
      return { x: f('x', cx), y: f('y', cy), h: p0.h + (p2.h - p0.h) * u };
    }
    const ort = (s) => {
      const p = punkt(s),
        [a, b] = [punkt(s - M.lang / 2), punkt(s + M.lang / 2)];
      return { ...p, w: atan2(b.x - a.x, a.y - b.y) };
    };
    // In Kurven langsamer, bergauf mit dem Rad auch
    const D = 24,
      n = ceil(l / D) + 1,
      v = new Float32Array(n);
    let [p, q] = [punkt(0), punkt(D)];
    for (let i = 1; i <= n; i++) {
      const z = punkt((i + 1) * D),
        w0 = atan2(q.y - p.y, q.x - p.x),
        w1 = atan2(z.y - q.y, z.x - q.x),
        knick = (i + 1) * D < l ? abs(((((w1 - w0 + PI) % (2 * PI)) + 2 * PI) % (2 * PI)) - PI) / D : 0,
        steigt = (q.h - p.h) / D;
      v[i - 1] = max(mittel === 'fuss' ? M.v * 0.5 : 5, min(M.v * (mittel === 'rad' || mittel === 'fuss' ? max(0.5, 1 - 3.5 * max(0, steigt)) : 1), knick > 1e-5 ? sqrt(7 / knick) : M.v)); // prettier-ignore
      [p, q] = [q, z];
    }
    let zeit = 0;
    for (let i = 0; i < n - 1; i++) zeit += D / (v[i] * 0.96);
    return {
      l,
      st,
      zeit,
      ort,
      tempo(s, bis = l) {
        let t = Infinity;
        const i0 = floor(max(0, s) / D),
          voraus = ceil(M.v ** 2 / (2 * M.bremst) / D) + 1;
        for (let i = i0; i <= min(n - 1, i0 + voraus); i++) t = min(t, sqrt(v[i] ** 2 + 2 * M.bremst * max(0, i * D - s))); // prettier-ignore
        return min(t, sqrt(2 * M.bremst * max(0, bis - s)));
      },
    };
  }
  /** Auf einem Pfad, wo dieses Mittel nicht fährt: der Platz an der Straße, zu dem man erst zurückgeht; sonst null */
  function zubringer([x, y], mittel) {
    const a = anschluss(x, y, 'fuss');
    return a && !darf(a.L, mittel) ? knoten.get(a.L.von) : null;
  }
  /** Der Pfad zum Ziel, wenn dieses Mittel dort nicht fährt: Ab der Straße geht man zu Fuß */
  const endeZuFuss = (nach, mittel) => {
    const L = mittel !== 'fuss' && nach.startsWith('ziel-') && knoten.get(nach).linien[0].L;
    return L && !darf(L, mittel) ? L : null;
  };
  /** Eine Reise von [x, y] zum Knoten nach: Etappen für reise.js; null, wenn es so nicht geht */
  function plane(von, nach, mittel) {
    const z = mittel !== 'fuss' && zubringer(von, mittel);
    if (z) {
      const [a, b] = [plane(von, z.id, 'fuss'), plane([z.x, z.y], nach, mittel)];
      return b && [...(a ?? []), ...b];
    }
    const e = endeZuFuss(nach, mittel);
    if (e) {
      const k = knoten.get(e.von),
        a = plane(von, e.von, mittel),
        hier = hypot(k.x - von[0], k.y - von[1]) < 60;
      return a || hier ? [...(a ?? []), ...plane([k.x, k.y], nach, 'fuss')] : null;
    }
    const w = suche(von, nach, mittel);
    if (!w || w.l < 30) return null;
    const bahn = linie(w.teile, mittel),
      halte = [];
    // Der Bus hält überall, wo ein Ort am Weg liegt
    if (mittel === 'bus') for (const q of bahn.st.slice(1)) {
      const id = q.r > 0 ? q.L.von : q.L.nach,
        name = namen(id);
      if (name && q.ab > 600 && q.ab < bahn.l - 600) halte.push({ s: q.ab - 46, name });
    } // prettier-ignore
    return [{ mittel, bahn, halte, zeit: bahn.zeit + halte.length * 20 }];
  }
  /** Länge und Zeit zu allen Zielen; rechnet nur grob, damit das Menü gleich dasteht */
  function weiten(von, mittel) {
    const z = mittel !== 'fuss' && zubringer(von, mittel),
      zu = z ? (suche(von, z.id, 'fuss')?.l ?? 0) : 0,
      ab = z ? [z.x, z.y] : von,
      dauert = (l, m) => l / (LANDMITTEL[m].v * (m === 'rad' ? 0.82 : 0.9));
    if (!anschluss(...ab, mittel)) return () => null;
    return (nach) => {
      const e = endeZuFuss(nach, mittel),
        an = e ? e.von : nach,
        w = suche(ab, an, mittel, rueck(an, mittel)),
        geht = zu + (e ? e.LAENGE : 0);
      return w && { l: w.l + geht, zu: geht, zeit: dauert(w.l, mittel) + dauert(geht, 'fuss') };
    };
  }
  const gemerkt = new Map(),
    rueck = (nach, mittel) => {
      const k = nach + (['fuss', 'rad'].includes(mittel) ? mittel : '');
      if (!gemerkt.has(k)) gemerkt.set(k, entfernungen(nach, mittel));
      return gemerkt.get(k);
    };
  /** Auf dieser Straße liegt kein Ort am kürzesten; dann zählt der nächste hinter ihrem Ende, den kein anderes Schild nennt */
  function ueberHin(L, ende, schon) {
    if (L.art === 'pfad') return null;
    const weit = rueck(ende, 'auto');
    return ziele
      .filter((z) => weit.has(z.knoten) && !schon.some((q) => q.z === z))
      .map((z) => ({ z, l: L.LAENGE + weit.get(knoten.has('tor-' + z.id) ? z.id : z.knoten).l }))
      .reduce((a, b) => (b.l < a.l ? b : a));
  }
  /** Wegweiser an einem Knoten: je Richtung der nächste Ort, zu dem es dort am kürzesten ist, und seine Entfernung */
  function wegweiser(k) {
    const weit = rueck(k.id, 'auto'),
      best = new Map();
    for (const z of ziele) {
      const q = weit.get(z.knoten);
      if (!q?.ueber || z.knoten === k.id) continue;
      // Zu einer Stadt weist das Schild schon an ihrem Bahnhof
      let [id, l] = [z.knoten, q.l];
      if (z.art === 'stadt' && id !== 'tor-' + k.id && weit.get(z.id)) l = weit.get(z.id).l;
      while (weit.get(id).zu !== k.id) id = weit.get(id).zu;
      const { ueber } = weit.get(id);
      if (!best.has(ueber) || best.get(ueber).l > l) best.set(ueber, { z, l });
    }
    return k.linien.flatMap(({ L, s, r }) => {
      const o = L.ort(s + r * 50),
        pfad = L.art === 'pfad',
        b = best.get(L) ?? ueberHin(L, s ? L.von : L.nach, [...best.values()]);
      if (!pfad && !b) return [];
      const name = pfad ? PFADE[L.nach.slice(5)] : b.z.knoten === 'tor-' + k.id ? 'Stadttor' : b.z.name;
      return [{ name, km: (pfad ? L.LAENGE : b.l) / KM, tx: o.tx * r, ty: o.ty * r, pfad, L, s, r }];
    });
  }

  // ---------- Wer sonst unterwegs ist ----------
  const ABSTAND = { auto: 1400, rad: 1900, mensch: 1100 };
  const laeufer = (t, x, y, weit, wie, schabbat) => {
    const aus = [];
    for (const { L, s: hier } of umgebung(x, y)) {
      if (L === B || (L.art === 'pfad' && wie !== 'mensch')) continue;
      const A = ABSTAND[wie] * (L.art === 'pfad' ? 0.6 : 1),
        n = max(1, floor(L.LAENGE / A)),
        fest = { auto: 50, rad: 11.5, mensch: 2.8 }[wie];
      for (const r of [-1, 1])
        for (let i = 0; i < n; i++) {
          const z = zufall(i * 7.3 + L.nr * 3.1 + r),
            s0 = (i * L.LAENGE) / n + z * 0.7 * A + t * fest,
            weg = s0 % L.LAENGE,
            s = r > 0 ? weg : L.LAENGE - weg;
          if (abs(s - hier) > weit * 1.5 || weg < 50 || weg > L.LAENGE - 50) continue;
          if (schabbat && min(s, L.LAENGE - s) > 1600) continue; // zu Fuß nur nahe beim Ort
          const art = wie === 'auto' ? (z < 0.12 ? 'bus' : z < 0.3 ? 'liefer' : 'wagen') : wie,
            b = r * (L.art === 'pfad' ? 0.9 : ({ rad: 10.6, mensch: 14.6 - z * 1.6 }[art] ?? 4)),
            o = L.ort(s),
            [X, Y] = [o.x - o.ty * b, o.y + o.tx * b];
          if (abs(X - x) > weit || abs(Y - y) > weit) continue;
          aus.push({ art, x: X, y: Y, h: o.h, w: o.w + (r < 0 ? PI : 0), steil: Math.atan(o.steil) * r, z });
        }
    }
    return aus;
  };
  const fahrende = (t, x, y, weit) => [...laeufer(t, x, y, weit, 'auto'), ...laeufer(t, x, y, weit, 'rad')];
  const wandernde = (t, x, y, weit, schabbat) => laeufer(t, x, y, weit, 'mensch', schabbat);

  return {
    linien,
    knoten,
    kliste,
    staedte,
    ziele,
    pfade,
    umgebung,
    knotenBei,
    knotenhoehe,
    boden,
    besitzt,
    besitztKnoten,
    genau,
    zeichner,
    ebene,
    stand,
    /** Neu hingestellt: h = Höhe, auf der man steht, oder null für den Boden */
    setze: (h = null) => (zuletzt = h),
    frei,
    fahrbar,
    anschluss,
    suche,
    linie,
    plane,
    weiten,
    wegweiser,
    platz,
    naechster,
    fahrende,
    wandernde,
    namen,
  };
}
/** Auskünfte über Zeit und Raffung für reise.js */
export const LANDREISE = {
  raffungen: (mittel) => LANDMITTEL[mittel].raffungen,
  raffung: (sekunden, mittel) => LANDMITTEL[mittel].raffungen.find((r) => sekunden / r < 75) ?? LANDMITTEL[mittel].raffungen.at(-1), // prettier-ignore
  dauer: (E) => E.zeit,
  tempo: (mittel) => LANDMITTEL[mittel].v,
};
