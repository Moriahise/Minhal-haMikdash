// Zeichnet die Dienste aus eigen.js: wer dabeisteht, was daliegt und die eigenen Hände. Das Bild fügt opferbau.js zusammen.
import { Mesh3D } from '../scene/mesh3d.js';
import { fackelflamme } from '../scene/fackel.js';
import { glied } from '../mikdash/blutdienst.js';
import { arme } from '../mikdash/haende.js';
import { lieger } from '../mikdash/kammerleben.js';
import { HOEHE } from '../mikdash/masse.js';
import { GOLDM, HOLZ } from '../mikdash/stoffe.js';
import { grundBei, wo } from './eigen.js';
import { HOCH, LESARTEN, welcheLesart } from './jecheskel.js';

const { PI, sin, cos, min, max, hypot } = Math,
  K = 1.13; // Größe der Figuren wie im Zweiten Tempel
const klemme = (v) => max(0, min(1, v)),
  weich = (u) => ((u = klemme(u)), u * u * (3 - 2 * u));
const TIERE = { cattle: ['rind', '#9a7650', 1.35], sheep: ['schaf', '#efe6d2', 1] };

/**
 * Was die Schritte aus eigen.js und fahrplan.js zum Zeichnen brauchen. um = [x, y, Höhe]: wo ihr Nullpunkt auf dem Blatt des
 * Hauses liegt; boden = so hoch liegt das Pflaster über dem Grund
 */
export function helfer(m, uhr, [ux, uy, uh] = [0, 0, 0], boden = 0) {
  const grund = (x, y) => grundBei(ux + x, uy + y) - uh + boden;
  const B = {
    m,
    uhr,
    grund,
    geht: false,
    halfter: null,
    /** stand = 0 … 1: so weit ist die Bewegung, für alle gleich; sonst läuft sie bei jedem für sich */
    steh(
      id,
      a,
      b,
      {
        modell = 'levi',
        dreh = 0,
        geht = false,
        clip = 'Idle',
        fackel = false,
        schuhe = false,
        stand = null,
        hub = 0,
        hoehe = null,
      } = {},
    ) {
      const z = hoehe ?? grund(a, b) + hub; // hub = so hoch über dem Boden, etwa auf einer Stufe
      if (fackel) fackelflamme(m, id, a, b, z, dreh, K, 0.5);
      m.fuege('agenten', { modell, id, x: a, y: b, z, k: K, dreh, clip: fackel ? (geht ? 'TorchWalk' : 'TorchIdle') : geht ? 'Walk' : clip, props: [...(fackel ? ['fackel'] : []), ...(schuhe ? ['sandalen'] : [])], ...(stand !== null && { takt: 0, phase: min(0.999, stand) }) }); // prettier-ignore
    },
    tier(was, id, a, b, dreh, geht = false) {
      const [modell, gewand, k] = TIERE[was],
        z = grund(a, b);
      m.fuege('agenten', { modell, gewand, id: 9200 + id, x: a, y: b, z, k, dreh, roll: 0, clip: geht ? 'Walk' : 'Idle', props: [], gleich: true }); // prettier-ignore
      if (id === 1) B.halfter = [a + sin(dreh) * 1.9 * k, z + 2.5 * k, b + cos(dreh) * 1.9 * k];
    },
    /** Einer schläft auf seiner Matte */
    liegt: (id, a, b, kopf, nr) =>
      lieger(m, { nr: 700 + nr, bett: { x: a, y: b, hub: grund(a, b) - HOEHE.kohanim, kopf }, alt: false, da: true, zeit: uhr }), // prettier-ignore
    rauch: (a, b, h, breite, hoehe) => m.fuege('rauch', { x: a, y: b, z: h, breite, hoehe }),
    flamme: (a, b, h, breite, hoehe, licht = 0) => m.fuege('flammen', { id: `e${a}|${b}`, x: a, y: b, z: h, breite, hoehe, licht }), // prettier-ignore
  };
  return B;
}
/** Ein Augenblick eines eigenen Schritts: t = Sekunden seit Beginn der Handlung, −1 davor; uhr läuft immer */
export function eigenesBild(s, t, uhr) {
  const m = new Mesh3D(),
    B = helfer(m, uhr, s.ort.d, s.roh.boden), // boden = so hoch liegt das Pflaster darüber
    [x, y, d, geht] = wo(s.roh, t);
  B.geht = geht;
  s.roh.zeige(B, t, { ich: [x, y, d ?? 0] });
  if (s.roh.tuer !== undefined) tuer(m, s.roh.tuer, t);
  const stand = { x, y, z: B.grund(x, y) + (s.roh.hoch ?? 0), d: d ?? PI - s.w, geht, s: {}, halfter: B.halfter };
  return { m, stand };
}
/** Die beiden Flügel des inneren Osttors; auf = 0 zu, 1 offen, [von, bis] gehen in diesen Sekunden auf, [bis, von] zu */
function tuer(m, auf, t) {
  const u = Array.isArray(auf) ? (auf[0] < auf[1] ? weich((t - auf[0]) / (auf[1] - auf[0])) : 1 - weich((t - auf[1]) / (auf[0] - auf[1]))) : auf, // prettier-ignore
    hoch = LESARTEN[welcheLesart()].tor,
    h = HOCH.innen,
    w = (u * PI) / 2;
  for (const v of [-1, 1]) {
    // Angel innen an der Laibung: zu liegt der Flügel quer im Tor, offen an der Wand
    const [x, y] = [49.1, v * 5.25],
      r = [-sin(w), -cos(w) * v],
      q = [cos(w), -sin(w) * v];
    const platte = (von, bis, dick, h0, h1, farbe, stoff) => {
      const P = (l, k, z) => [x + r[0] * l + q[0] * k, z, y + r[1] * l + q[1] * k],
        n = (a, b) => [r[0] * a + q[0] * b, 0, r[1] * a + q[1] * b];
      for (const k of [-dick, dick]) m.quad(P(von, k, h0), P(bis, k, h0), P(bis, k, h1), P(von, k, h1), farbe, stoff, n(0, k < 0 ? -1 : 1)); // prettier-ignore
      for (const l of [von, bis]) m.quad(P(l, -dick, h0), P(l, dick, h0), P(l, dick, h1), P(l, -dick, h1), farbe, stoff, n(l === von ? -1 : 1, 0)); // prettier-ignore
    };
    platte(0, 5.24, 0.3, h + 0.04, h + hoch, '#8a5a34', HOLZ);
    for (let k = 4; k < hoch; k += 7.5) platte(0.04, 5.2, 0.36, h + k, h + k + 0.8, '#c9a24a', GOLDM);
  }
}

// ---------- Die eigenen Hände ----------
/**
 * @param art Gebärde aus eigen.js
 * @param kamera { auge: [x, Höhe, y], d, neige }
 * @param lage { t, tut, dauer, zeit, geht, ziel: [x, y, Höhe], halfter }
 */
export function gebaerde(m, art, kamera, { t, tut, dauer, zeit, geht, ziel, halfter }) {
  const { auge, d, neige } = kamera,
    n = max(-1.05, min(0, neige)) * 0.88,
    f = [sin(d) * cos(n), sin(n), cos(d) * cos(n)],
    r = [-cos(d), 0, sin(d)],
    o = [-sin(d) * sin(n), cos(n), -cos(d) * sin(n)],
    P = (rechts, oben, vorn) => auge.map((a, i) => a + r[i] * rechts + o[i] * oben + f[i] * vorn),
    schwank = geht ? 0.03 * sin(zeit * 6.2) : 0.008 * sin(zeit * 1.4),
    u = tut ? klemme(t / dauer) : 0,
    an = tut ? weich(t / 0.9) * weich((dauer - t) / 0.9) : 0; // so weit ist die Hand schon ausgestreckt
  /** Ein Punkt der Welt, so weit der Arm reicht */
  const hin = ([x, y, h], weit = 1.75) => {
    const ab = [x - auge[0], h - auge[1], y - auge[2]],
      l = hypot(...ab);
    return ab.map((v, i) => auge[i] + v * min(1, weit / l));
  };
  const zu = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  if (art === 'fackel') {
    const q = P(0.72, -0.62 + schwank, 1.3);
    m.beam([q[0], q[1] - 0.5, q[2]], [q[0], q[1] + 0.5, q[2]], 0.04, '#7d5a36', 12);
    m.cylinder(q[0], q[2], q[1] + 0.44, 0.045, 0.16, '#5a4028', 14, 0.07);
    m.fuege('flammen', { id: 'hand', x: q[0], y: q[2], z: q[1] + 0.58, breite: 0.17, hoehe: 0.34, licht: 0.3 });
    return arme(m, kamera, null, q, false, { griff: [true, true] });
  }
  if (art === 'strick') {
    const q = P(0.34, -0.72 + schwank, 1.02);
    if (halfter) {
      const l = 8,
        S = (i) => zu(q, halfter, i / l).map((v, k) => v - (k === 1 ? sin((i / l) * PI) * 0.5 : 0));
      for (let i = 0; i < l; i++) m.beam(S(i), S(i + 1), 0.03, '#b79a66', 6);
    }
    return arme(m, kamera, null, q, false, { griff: [true, true] });
  }
  if (art === 'schwingt') {
    // Hin und her, hinauf und hinab, zweimal, im Takt des Kohen gegenüber (Menachot 5:6)
    const s = tut ? t - (dauer - 16) : -1;
    if (s < 0 || s > 15.6) return s < 0 && s > -5 ? arme(m, kamera, P(-0.24, -0.6, 1.2), P(0.24, -0.6, 1.2), false) : undefined; // prettier-ignore
    const w = (s % 8) / 4,
      vor = w < 1 ? sin(w * 2 * PI) * 0.16 : 0,
      hoch = w >= 1 ? sin((w - 1) * 2 * PI) * 0.16 : 0,
      q = P(0, -0.58 + hoch, 1.24 + vor);
    glied(m, 'glied_brust', q[0], q[2], q[1] + 0.05, 1);
    return arme(m, kamera, ...[-0.24, 0.24].map((k) => q.map((v, i) => v + r[i] * k - (i === 1 ? 0.03 : 0))), false);
  }
  if (!an) return;
  if (art === 'weist') {
    const ruht = P(0.5, -1.15, 0.7);
    return arme(m, kamera, null, zu(ruht, P(0.5, -0.34 + schwank, 1.42), an), false, { zeigt: [false, true] });
  }
  if (art === 'reicht') return arme(m, kamera, null, zu(P(0.4, -1.1, 0.7), P(0.16, -0.4 + schwank, 1.36), an), false);
  if (art === 'kopf') {
    // Beide Hände auf den Kopf des Tieres; es steht so nah, dass sie hinreichen
    const q = hin(ziel),
      druck = -0.05 * sin(u * PI) - 0.01 * sin(zeit * 2);
    return arme(m, kamera, ...[-0.2, 0.2].map((k) => zu(P(k * 1.6, -1.1, 0.7), q.map((v, i) => v + r[i] * k + (i === 1 ? druck : 0)), an)), false); // prettier-ignore
  }
  if (art === 'drueckt' || art === 'zieht') {
    const v = art === 'zieht' ? 1.28 - 0.1 * sin(u * 9) : 1.3 + 0.08 * sin(u * 9);
    return arme(m, kamera, ...[-0.34, 0.34].map((k) => zu(P(k, -1.1, 0.7), P(k, -0.14, v), an)), false, { griff: art === 'zieht' ? [true, true] : [] }); // prettier-ignore
  }
  if (art === 'ruehrt') {
    const a = zeit * 2.2,
      unten = [ziel[0] + 0.3 * sin(a), ziel[2] + 0.1, ziel[1] + 0.3 * cos(a)],
      q = P(0.22 + 0.06 * sin(a), -0.6, 1.2 + 0.06 * cos(a)),
      ende = zu(unten, q, 1.25);
    m.beam(unten, ende, 0.045, '#8a6238', 8);
    m.ellipsoid(unten[0], unten[2], unten[1], 0.16, 0.16, 0.07, '#8a6238', 12, 6);
    return arme(m, kamera, zu(unten, q, 0.84), q, false, { griff: [true, true] });
  }
}
