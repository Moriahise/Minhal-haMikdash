// Der Hof in Jerusalem, wie er zu sehen ist: Vorbereitung am Tag, Mahl und Nachtlager am Abend. Lage und Maße:
// kern/unterkunft.js; alles daran ist ANNAHME.
import { DINGE, HOF } from '../kern/unterkunft.js';
import { PFLASTER as BELAG, QUADER as STEIN, SILBER, WASSER } from './stoffe.js';

const Z = HOF.z,
  WAND = '#cdbb95',
  KANTE = '#d9cba9',
  PFLASTER = '#c3b18c',
  HOLZ = '#7b5836',
  DUNKEL = '#5a3f27',
  TON = '#b06a43',
  BROT = '#c08a49';

function mauern(m) {
  const { x0, x1, y0, y1, mauer: h } = HOF,
    d = 1.2,
    tief = 16;
  m.box(x0 - d, y0 - d, Z - tief, x1 - x0 + 2 * d, y1 - y0 + 2 * d, tief, PFLASTER, BELAG);
  const wand = (x, y, b, t, hoch = h) => {
    m.box(x, y, Z, b, t, hoch, WAND, STEIN);
    m.box(x - 0.12, y - 0.12, Z + hoch, b + 0.24, t + 0.24, 0.3, KANTE, STEIN);
  };
  const mx = (x0 + x1) / 2;
  // Im Norden ist die Mauer niedrig: Von hier sieht man hinauf zum Haus.
  wand(x0 - d, y0 - d, mx - 2.4 - x0 + d, d, 3.4);
  wand(mx + 2.4, y0 - d, x1 + d - mx - 2.4, d, 3.4);
  wand(x0 - d, y1, x1 - x0 + 2 * d, d);
  wand(x0 - d, y0, d, y1 - y0);
  wand(x1, y0, d, y1 - y0);
  for (const x of [mx - 3, mx + 2.4]) m.box(x, y0 - d - 0.1, Z, 0.6, d + 0.2, 5.2, KANTE, STEIN); // Torpfosten
  m.box(mx - 3.4, y0 - d - 0.1, Z + 5.2, 6.8, d + 0.2, 0.8, KANTE, STEIN);
}
function mikwe(m) {
  const { x, y, b, t } = DINGE.mikwe,
    rand = 0.5;
  // Der Rand steht über dem Hof, das Wasser liegt darunter; Stufen führen hinein.
  for (const [u, v, w, l] of [
    [x - b, y - t, 2 * b, rand],
    [x - b, y + t - rand, 2 * b, rand],
    [x - b, y - t, rand, 2 * t - 2.2],
    [x + b - rand, y - t, rand, 2 * t],
  ])
    m.box(u, v, Z, w, l, 0.7, KANTE, STEIN);
  m.quad([x - b, Z + 0.32, y - t], [x - b, Z + 0.32, y + t], [x + b, Z + 0.32, y + t], [x + b, Z + 0.32, y - t], '#3f7f8c', WASSER, [0, 1, 0]); // prettier-ignore
  for (let i = 0; i < 3; i++) m.box(x - b + i * 0.55, y + t - 2.6, Z, 0.55, 2.1, 0.6 - i * 0.12, WAND, STEIN);
}
function gehege(m) {
  const { x, y, b, t } = DINGE.gehege,
    pfosten = [];
  for (let i = 0; i <= 4; i++) pfosten.push([x + b, y - t + (i * 2 * t) / 4], [x - b + (i * 2 * b) / 4, y + t]);
  for (const [u, v] of pfosten) m.box(u - 0.12, v - 0.12, Z, 0.24, 0.24, 1.9, HOLZ, 0);
  for (const h of [0.75, 1.5]) {
    m.box(x + b - 0.06, y - t, Z + h, 0.12, 2 * t, 0.16, HOLZ, 0);
    m.box(x - b, y + t - 0.06, Z + h, 2 * b, 0.12, 0.16, HOLZ, 0);
  }
  m.box(x - b + 0.2, y - 1.6, Z, 0.9, 3.2, 0.7, WAND, STEIN); // Tränke
  m.quad([x - b + 0.3, Z + 0.71, y - 1.5], [x - b + 0.3, Z + 0.71, y + 1.5], [x - b + 1, Z + 0.71, y + 1.5], [x - b + 1, Z + 0.71, y - 1.5], '#5b93a0', WASSER, [0, 1, 0]); // prettier-ignore
  for (let i = 0; i < 7; i++)
    m.ellipsoid(x - 2 + ((i * 1.7) % 5), y - 3 + ((i * 2.3) % 6), Z + 0.03, 0.8, 0.6, 0.06, '#c9ac62', 8, 3); // Stroh
}
export function krug(m, x, y, z, k = 1, farbe = TON) {
  m.cylinder(x, y, z, 0.18 * k, 0.12 * k, farbe, 12, 0.3 * k);
  m.ellipsoid(x, y, z + 0.42 * k, 0.36 * k, 0.36 * k, 0.36 * k, farbe, 14, 8);
  m.cylinder(x, y, z + 0.7 * k, 0.15 * k, 0.26 * k, farbe, 12, 0.19 * k);
}
export function brot(m, x, y, z, flach = false) {
  if (flach) m.ellipsoid(x, y, z + 0.03, 0.3, 0.3, 0.03, '#d6b47c', 12, 4);
  else m.ellipsoid(x, y, z + 0.08, 0.27, 0.22, 0.12, BROT, 11, 6);
}
/** Ein Häufchen Weihrauch: helle Körner aus Harz */
export function lewona(m, x, y, z, k = 1) {
  for (let i = 0; i < 16; i++) {
    const a = i * 2.4,
      r = 0.05 * Math.sqrt(i) * k;
    m.ellipsoid(x + Math.cos(a) * r, y + Math.sin(a) * r, z + (0.07 - 0.012 * Math.sqrt(i)) * k, 0.045 * k, 0.04 * k, 0.035 * k, i % 3 ? '#f0dca4' : '#dcbf7a', 6, 4); // prettier-ignore
  }
}
/** Mehl, Öl und Wein und bei der Toda die vierzig Brote (Menachot 7:1) */
function vorrat(m, { nesachim, brote, gross, gabe }) {
  const { x, y, b, t } = DINGE.vorrat,
    h = 1.75;
  m.box(x - b, y - t, Z + h - 0.16, 2 * b, 2 * t, 0.16, HOLZ, 0);
  for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) m.box(x + u * (b - 0.2) - 0.1, y + v * (t - 0.2) - 0.1, Z, 0.2, 0.2, h - 0.16, DUNKEL, 0); // prettier-ignore
  if (nesachim) {
    const k = gross ? 1.3 : 1;
    m.cylinder(x + 1.1, y - 2.1, Z + h, 0.34 * k, 0.28 * k, '#a98555', 16, 0.5 * k);
    m.ellipsoid(x + 1.1, y - 2.1, Z + h + 0.27 * k, 0.45 * k, 0.45 * k, 0.16 * k, '#f3ead0', 14, 6);
    krug(m, x + 1.1, y - 0.9, Z + h, 0.8 * k, '#8d8f58');
    krug(m, x + 1.1, y + 0.1, Z + h, 0.95 * k, '#7a3040');
  }
  if (gabe === 'mincha') {
    // Mehl, ein Log Öl und eine Handvoll Weihrauch; daneben der silberne Korb (Rambam, Maasse HaKorbanot 13:12)
    m.cylinder(x + 1.1, y - 1.6, Z + h, 0.34, 0.28, '#a98555', 16, 0.5);
    m.ellipsoid(x + 1.1, y - 1.6, Z + h + 0.27, 0.45, 0.45, 0.16, '#f3ead0', 14, 6);
    krug(m, x + 1.1, y - 0.5, Z + h, 0.7, '#8d8f58');
    lewona(m, x + 1.15, y + 0.4, Z + h);
    m.cylinder(x + 1, y + 1.6, Z + h, 0.36, 0.3, '#cfd4d8', 20, 0.52, SILBER);
  } else if (gabe === 'ken') {
    m.ellipsoid(x + 1, y - 0.3, Z + h + 0.12, 0.3, 0.24, 0.14, '#7a5a3a', 12, 6); // Beutel
    for (let i = 0; i < 7; i++) m.cylinder(x + 1.15 + (i % 3) * 0.17, y + 0.2 + Math.floor(i / 3) * 0.2, Z + h, 0.085, 0.022, '#cfd4d8', 12, 0.085, SILBER); // prettier-ignore
  }
  if (brote)
    for (let i = 0; i < 40; i++) {
      const art = Math.floor(i / 10), // eine gesäuerte und drei ungesäuerte Arten zu je zehn
        r = i % 10,
        stapel = r % 5;
      brot(m, x + 1.55 - art * 0.72, y + 0.95 + (r < 5 ? 0 : 0.85), Z + h + stapel * (art ? 0.065 : 0.2), art > 0);
    }
}
function feuer(m, { was, zeit }) {
  const { x, y } = DINGE.feuer;
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * 2 * Math.PI;
    m.ellipsoid(x + Math.cos(a) * 1.25, y + Math.sin(a) * 1.25, Z + 0.14, 0.34, 0.3, 0.24, '#8f8470', 8, 5);
  }
  for (let i = 0; i < 5; i++) {
    const a = i * 1.26;
    m.beam([x + Math.cos(a) * 0.95, Z + 0.1, y + Math.sin(a) * 0.95], [x - Math.cos(a) * 0.3, Z + 0.5, y - Math.sin(a) * 0.3], 0.12, DUNKEL, 6); // prettier-ignore
  }
  if (!was) return;
  m.fuege('flammen', { id: 9200, x, y, z: Z + 0.3, breite: 1.5, hoehe: was === 'spiess' ? 1.5 : 1.8, licht: 1.4 });
  if (was === 'topf') {
    for (const s of [-1, 1]) m.box(x + s * 1.2 - 0.1, y - 0.1, Z, 0.2, 0.2, 2.6, DUNKEL, 0);
    m.beam([x - 1.35, Z + 2.55, y], [x + 1.35, Z + 2.55, y], 0.07, DUNKEL, 6);
    m.beam([x, Z + 2.5, y], [x, Z + 2, y], 0.03, '#4a4a4a', 5);
    m.ellipsoid(x, y, Z + 1.65, 0.62, 0.62, 0.45, '#4d4038', 16, 8);
    m.cylinder(x, y, Z + 1.85, 0.6, 0.12, '#5a4a40', 16, 0.66);
  } else if (was === 'spiess') {
    // Ganz, an einem Spieß aus Granatapfelholz, vom Maul an hindurch (Pessachim 7:1)
    for (const s of [-1, 1]) m.box(x + s * 1.9 - 0.12, y - 0.12, Z, 0.24, 0.24, 2.1, DUNKEL, 0);
    m.beam([x - 2.2, Z + 2.1, y], [x + 2.2, Z + 2.1, y], 0.055, '#8a5a3c', 7);
    const dreh = zeit * 0.5,
      um = (r, a, dx) => [x + dx, Z + 2.1 + Math.cos(dreh + a) * r, y + Math.sin(dreh + a) * r];
    m.ellipsoid(x + 0.05, y, Z + 2.1, 0.95, 0.38, 0.38, '#a4603a', 16, 10);
    m.ellipsoid(x - 1.12, y, Z + 2.1, 0.3, 0.2, 0.2, '#955434', 10, 7);
    for (const dx of [-0.55, 0.7]) for (const a of [0.45, -0.45]) m.beam(um(0.3, a, dx), um(0.95, a * 0.8, dx + 0.1), 0.085, '#955434', 7); // prettier-ignore
  } else if (was === 'rest') {
    m.ellipsoid(x + 0.1, y, Z + 0.62, 0.4, 0.3, 0.14, '#5c3a28', 9, 5);
    m.beam([x - 0.4, Z + 0.62, y + 0.1], [x + 0.3, Z + 0.78, y - 0.1], 0.05, '#cbb893', 6);
  }
}
/** Das Mahl: Man sitzt um einen niedrigen Tisch. mazza = an Pessach nur Mazzot; seder = dazu Bitterkraut */
function mahl(m, { steh, gedeckt, seder, mazza, nacht, gaeste, kinder }) {
  const { x, y, b, t } = DINGE.mahl,
    h = 0.95;
  m.box(x - b, y - t, Z, 2 * b, 2 * t, 0.05, '#8d4b3c', 0); // Teppich
  m.box(x - 2.4, y - 0.9, Z + h - 0.12, 4.8, 1.8, 0.12, HOLZ, 0);
  for (const s of [-1, 1]) m.box(x + s * 2 - 0.15, y - 0.6, Z, 0.3, 1.2, h - 0.12, DUNKEL, 0);
  if (nacht)
    for (const dx of [-1.7, 1.7]) {
      m.ellipsoid(x + dx, y + 0.3, Z + h + 0.09, 0.2, 0.14, 0.09, TON, 10, 5);
      m.fuege('flammen', { id: 9210 + dx, x: x + dx, y: y + 0.3, z: Z + h + 0.14, breite: 0.22, hoehe: 0.36, licht: 0.9 }); // prettier-ignore
    }
  if (gedeckt) {
    m.cylinder(x, y, Z + h, 0.5, 0.1, TON, 18, 0.72);
    for (const [dx, dy, k] of [[-0.2, 0, 1], [0.24, 0.1, 0.8], [0.02, -0.22, 0.7]]) m.ellipsoid(x + dx, y + dy, Z + h + 0.17, 0.27 * k, 0.19 * k, 0.12 * k, '#95573a', 10, 6); // prettier-ignore
    for (const dx of [-1.2, -0.95, 1.05]) brot(m, x + dx, y - 0.25, Z + h, seder || mazza);
    if (seder) for (let i = 0; i < 6; i++) m.ellipsoid(x + 1 + (i % 3) * 0.16, y + 0.35 + (i % 2) * 0.12, Z + h + 0.08, 0.13, 0.07, 0.07, i % 2 ? '#5f8a3d' : '#7ba04e', 7, 4); // prettier-ignore
    krug(m, x - 0.95, y + 0.45, Z + h, 0.62, '#7a3040');
  }
  if (gaeste)
    [
      [-1.9, 1.55, Math.PI, 'visitor', false],
      [0, 1.75, Math.PI, 'levi', false],
      [1.9, 1.55, Math.PI, 'visitor', true],
      [-3.2, 0, Math.PI / 2, 'visitor', true],
      [3.2, 0, -Math.PI / 2, 'scholar', false],
    ].forEach(([dx, dy, dreh, role, frau], i) =>
      steh(6200 + i, x + dx, y + dy, { role, frau, dreh, z: Z + 0.05, clip: 'Sit' }),
    );
  if (gaeste && kinder)
    for (const [i, dx] of [-0.95, 0.95].entries())
      steh(6210 + i, x + dx, y + 1.65, {
        role: 'visitor',
        frau: !!i,
        k: 0.62,
        jung: true,
        dreh: Math.PI,
        z: Z + 0.05,
        clip: 'Sit',
      });
}
/** Eine Sukka: drei Wände, vorn offen, darüber Laub, durch das man den Himmel sieht (Sukka 1:1; 2:9) */
function sukka(m, { x, y, b, t }) {
  const h = 5.2;
  for (const u of [-1, 1]) for (const v of [-1, 1]) m.box(x + u * b - 0.1, y + v * t - 0.1, Z, 0.2, 0.2, h, HOLZ, 0);
  for (const u of [-1, 1]) m.box(x + u * b - 0.05, y - t, Z, 0.1, 2 * t, h - 0.9, '#d8ccb2', 0);
  m.box(x - b, y + t - 0.05, Z, 2 * b, 0.1, h - 0.9, '#d8ccb2', 0);
  for (const v of [-1, 1]) m.box(x - b, y + v * t - 0.08, Z + h - 0.16, 2 * b, 0.16, 0.16, DUNKEL, 0);
  const n = Math.round(b * 3.4);
  for (let i = 0; i < n; i++) {
    const u = x - b + ((i + 0.5) * 2 * b) / n,
      s = ((i * 7) % 5) * 0.05;
    m.box(u - 0.17, y - t - 0.4 - s, Z + h + (i % 2) * 0.05, 0.34, 2 * t + 0.7 + s, 0.07, ['#5f7d3a', '#74904a', '#4f6d33'][i % 3], 0); // prettier-ignore
  }
}
function lager(m, laub) {
  const { x, y, b, t } = DINGE.lager;
  // ein Zelt aus Wolle, vorn offen, mit einer Matte; an Sukkot eine Sukka
  const h = 4.4,
    p = (dx, dz, dy) => [x + dx, Z + dz, y + dy];
  if (laub) sukka(m, DINGE.lager);
  else {
    m.quad(p(-b, 0.6, -t), p(-b, 0.6, t), p(0, h, t), p(0, h, -t), '#6e5a45', 0);
    m.quad(p(0, h, -t), p(0, h, t), p(b, 0.6, t), p(b, 0.6, -t), '#7b664f', 0);
    m.quad(p(0, h, -t), p(0, h, t), p(-b, 0.6, t), p(-b, 0.6, -t), '#5d4b39', 0);
    m.quad(p(b, 0.6, -t), p(b, 0.6, t), p(0, h, t), p(0, h, -t), '#665340', 0);
    m.tri(p(-b, 0.6, t), p(b, 0.6, t), p(0, h, t), '#5a4836', 0);
    for (const dy of [-t, t]) m.box(x - 0.1, y + dy - 0.1, Z, 0.2, 0.2, h, HOLZ, 0);
  }
  m.box(x - 1.1, y - 1.6, Z, 2.2, 4, 0.22, '#a98b62', 0);
  m.box(x - 1, y + 0.4, Z + 0.22, 2, 1.9, 0.12, '#8a4f3f', 0);
  m.ellipsoid(x, y - 1.1, Z + 0.34, 0.8, 0.38, 0.16, '#d8ccb2', 12, 6);
}

/**
 * Zeichnet den Hof. o: { zeit, nacht, nesachim, brote, gross, gabe: 'mincha' | 'ken', herd: null | 'topf' | 'spiess' | 'rest' | 'chametz', mahl,
 * seder, mazza, sukka, kinder, lehrer, steh }
 */
export function zeichneHof(m, o) {
  mauern(m);
  mikwe(m);
  gehege(m);
  vorrat(m, o);
  feuer(m, { was: o.herd, zeit: o.zeit });
  mahl(m, { ...o, gedeckt: o.mahl, gaeste: o.mahl });
  if (o.sukka) sukka(m, { ...DINGE.mahl, b: 4.4, t: 2.9 });
  lager(m, o.sukka);
  // Eine Bank für den Gelehrten
  const l = DINGE.lehrer;
  m.box(l.x - 0.3, l.y - 1.4, Z, 1.2, 2.8, 1.05, WAND, STEIN);
  if (o.lehrer) o.steh(6190, l.x - 0.1, l.y, { role: 'scholar', dreh: -Math.PI / 2, z: Z + 0.35, clip: 'Sit' });
  if (o.nacht)
    for (const [i, x] of [HOF.x0 + 0.3, HOF.x1 - 0.3].entries())
      m.fuege('flammen', { id: 9220 + i, x, y: 452, z: Z + 3.4, breite: 0.4, hoehe: 0.7, licht: 1.2 });
}
