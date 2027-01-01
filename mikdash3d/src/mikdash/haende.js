// Die eigenen Hände: Arme aus den eigenen Augen und was sie halten. Der Fahrplan des Pilgers nutzt nur die Arme; wer einen
// Dienst mittut (oberflaechen/erleben/tamid.js), sieht dazu Gerät und Handgriff jedes Schritts.
//
// Belegt ist, womit und wie gehandelt wird, soweit es in daten/tamid.js steht. ANNAHME sind Haltung und Tempo der Hände.
import { Mesh3D } from '../scene/mesh3d.js';
import { FRISCH, RESTMUND, RESTORT, WEINMUND, WEINROT, glied, laib } from './blutdienst.js';
import { garbe, kuppa } from './feld.js';
import { FORMEN } from './geraete.js';
import { GEWUERZE } from '../daten/ketoret.js';
import { JE_GEWUERZ, WERK } from './ketoretwerk.js';
import { ALTAR, HOEHE, LEITER, SCHALEN } from './masse.js';
import { fruchtkorb, haende as tenufaweg, stoss, zweibrot } from './schawuot.js';
import { deckelort } from './sukkot.js';
import { BRONZE, F, GOLDM, HOLZ, KALK, LEUCHT, SILBER, WASSER } from './stoffe.js';
import { FLUEGELZEIT, nikanorGriff } from './torzeiten.js';
import { VOGELWURF, VOGEL_UNTEN, spritzer, tropft, zeichneKopf, zeichneKropf, zeichneTaube } from './vogeldienst.js';

const { sin, cos, min, max, PI, hypot, floor } = Math,
  klemme = (v) => max(0, min(1, v)),
  weich = (u) => ((u = klemme(u)), u * u * (3 - 2 * u)),
  misch = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);

/** Ein rundes Glied von a nach b mit weichem Schatten; ra, rb = Halbmesser an den Enden */
function aermel(m, a, b, ra, rb, farbe, teile = 18) {
  const l = hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1,
    t = a.map((v, i) => (b[i] - v) / l),
    quer = Math.abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0],
    kreuz = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]],
    e1 = kreuz(t, quer),
    e1l = hypot(...e1),
    u = e1.map((v) => v / e1l),
    v = kreuz(t, u),
    ring = (p, r, i) => {
      const w = (i / teile) * 2 * PI;
      return p.map((q, k) => q + (u[k] * cos(w) + v[k] * sin(w)) * r);
    };
  for (let i = 0; i < teile; i++) {
    const ab = m.data.length;
    m.quad(ring(a, ra, i), ring(b, rb, i), ring(b, rb, i + 1), ring(a, ra, i + 1), farbe, 0);
    for (let k = ab; k < m.data.length; k += 10) {
      // die Richtung von der Mitte weg
      const p = [0, 1, 2].map((j) => m.data[k + j] - a[j]),
        s = p.reduce((q, w, j) => q + w * t[j], 0),
        n = p.map((w, j) => w - s * t[j]),
        nl = hypot(...n) || 1;
      for (let j = 0; j < 3; j++) m.data[k + 3 + j] = n[j] / nl;
    }
  }
}

/**
 * Beide Arme aus den eigenen Augen: von den Schultern bis zu den Händen bei links und rechts ([x, z, y]; null = keiner).
 * griff = die Finger sind geschlossen, zeigt = nur der Zeigefinger ist gestreckt; je [links, rechts]
 * senkt = so viel tiefer hängen die Ellbogen, wenn die Hand über den Augen ist; weitet = so weit stehen sie nach außen
 */
export function arme(
  m,
  { auge: [ax, az, ay], d },
  links,
  rechts,
  frau,
  { griff = [], zeigt = [], senkt = 0, weitet = 0 } = {},
) {
  const [sx, sy] = [sin(d), cos(d)],
    stoff = frau ? '#8b6f6a' : '#d8cbb0';
  [links, rechts].forEach((hand, i) => {
    if (!hand) return;
    const s = i ? -1 : 1, // rechts liegt bei −cos d
      schulter = [ax + sy * 0.46 * s - sx * 0.12, az - 0.62, ay - sx * 0.46 * s - sy * 0.12],
      ell = [0, 1, 2].map(
        (k) => schulter[k] + (hand[k] - schulter[k]) * 0.52 + (k === 1 ? -0.12 - senkt : (k ? -sx : sy) * s * weitet),
      ),
      // so weit vor der Hand, dass die Faust nicht im Ärmel steckt
      bis = max(0.4, 1 - 0.2 / (hypot(...hand.map((q, k) => q - ell[k])) || 1)),
      gelenk = [0, 1, 2].map((k) => ell[k] + (hand[k] - ell[k]) * bis);
    aermel(m, schulter, ell, 0.18, 0.155, stoff);
    m.ellipsoid(ell[0], ell[2], ell[1], 0.155, 0.155, 0.155, stoff, 16, 10);
    aermel(m, ell, gelenk, 0.155, 0.115, stoff);
    aermel(m, gelenk, hand, 0.072, 0.07, '#c08f6b', 12);
    m.ellipsoid(gelenk[0], gelenk[2], gelenk[1], 0.112, 0.112, 0.112, stoff, 16, 10); // der Ärmel endet geschlossen
    // Handrücken und Finger, nach vorn gespreizt
    m.ellipsoid(hand[0], hand[2], hand[1], 0.12, 0.12, griff[i] ? 0.09 : 0.055, '#c99a75', 14, 8);
    for (let f = -2; f <= 2; f++) {
      const daumen = f === -2 * s,
        streckt = zeigt[i] ? f === -s : !griff[i],
        w = d + f * (streckt && !zeigt[i] ? 0.2 : 0.3) * (zeigt[i] && streckt ? 0 : 1) + (daumen ? -0.7 * s : 0),
        l = (daumen ? 0.18 : 0.27 - Math.abs(f) * 0.02) * (streckt ? (zeigt[i] ? 1.25 : 1) : 0.52);
      m.beam([hand[0], hand[1] + 0.01, hand[2]], [hand[0] + sin(w) * l, hand[1] - (streckt ? 0.045 : 0.075), hand[2] + cos(w) * l], 0.03, '#c99a75', 6); // prettier-ignore
    }
  });
}

// ---------- Was man in Händen hält ----------
// Gebaut wie in geraete.js: Höhe nach oben, vorn liegt bei −y, damit der Stiel zu einem her zeigt.
const kohlen = (m, x0, x1, y0, y1, z) => {
  for (let i = 0; i < 26; i++) {
    const u = (i * 0.7549 + 0.2) % 1,
      v = (i * 0.5698 + 0.13) % 1,
      heiss = i % 3;
    m.ellipsoid(x0 + (x1 - x0) * u, y0 + (y1 - y0) * v, z + 0.02 * (i % 4), 0.06, 0.055, 0.045, ['#4a3a34', '#d9501c', '#f08a2c'][heiss], 6, 4, heiss ? LEUCHT : 0); // prettier-ignore
  }
};
const pfanne = (farbe, stoff) => (m) => {
  m.box(-0.3, -0.62, 0.02, 0.6, 0.72, 0.03, farbe, stoff);
  for (const x of [-0.3, 0.27]) m.box(x, -0.62, 0.05, 0.03, 0.72, 0.13, farbe, stoff);
  m.box(-0.3, 0.07, 0.05, 0.6, 0.03, 0.13, farbe, stoff);
  m.beam([0, 0.1, 0.08], [0, 0.07, 0.95], 0.04, farbe, 8, stoff);
  m.ellipsoid(0, 0.95, 0.07, 0.05, 0.05, 0.05, farbe, 8, 6, stoff);
};
/** Ohne Fuß: unten spitz */
const basich = (m, farbe, stoff) => {
  m.cylinder(0, 0, -0.06, 0.012, 0.18, farbe, 22, 0.23, stoff);
  m.cylinder(0, 0, 0.12, 0.23, 0.045, farbe, 22, 0.265, stoff);
  m.cylinder(0, 0, 0.165, 0.235, 0.004, '#7a6a3a', 22, 0.235);
};
const EIGENE = {
  ...FORMEN,
  pfanne_silber: pfanne(F.silber, SILBER),
  pfanne_gold: pfanne(F.gold, GOLDM),
  glut: (m) => kohlen(m, -0.24, 0.24, -0.56, 0.03, 0.08),
  /** Über dem Spiegel des Misrak (geraete.js), sonst bliebe es darunter verborgen */
  blut: (m) => m.cylinder(0, 0, 0.226, 0.246, 0.008, FRISCH, 20, 0.248),
  wasserspiegel: (m) => m.cylinder(0, 0, 0.5, 0.1, 0.01, '#a9cfe0', 14, 0.1, WASSER),
  weinspiegel: (m) => m.cylinder(0, 0, 0.5, 0.1, 0.01, WEINROT, 14, 0.1),
  /** Schaufel des Altars: Blatt vorn, Stiel zu einem her */
  magrefa(m) {
    m.beam([0, 0, 0.55], [0, 0, -2], 0.045, F.bronze, 8, BRONZE);
    m.ellipsoid(0, 0.55, 0, 0.05, 0.05, 0.05, F.bronze, 8, 6, BRONZE);
    m.box(-0.27, -2.6, -0.03, 0.54, 0.64, 0.05, F.bronze, BRONZE);
    for (const x of [-0.27, 0.23]) m.box(x, -2.6, 0.02, 0.04, 0.64, 0.09, F.bronze, BRONZE);
  },
  /** Ein einzelnes Scheit: das zweite hat der andere Kohen (Joma 2:5) */
  gezir(m) {
    m.beam([0, 0, 0.8], [0, 0.02, -0.95], 0.15, '#9b7750', 8, HOLZ);
    m.ellipsoid(0, -0.95, 0.02, 0.14, 0.012, 0.14, '#caa77a', 8, 5);
  },
  scheit(m) {
    for (const [x, z, f] of [
      [-0.13, 0, '#8a6844'],
      [0.12, 0.01, '#9b7750'],
      [0, 0.17, '#7d5c3b'],
    ]) {
      m.beam([x, z, 0.75], [x * 0.9, z + 0.02, -0.85], 0.11, f, 8, HOLZ);
      m.ellipsoid(x * 0.9, -0.85, z + 0.02, 0.1, 0.012, 0.1, '#caa77a', 8, 5);
    }
  },
  messer(m) {
    m.beam([0, 0, 0.2], [0, 0, -0.06], 0.04, '#6b4a2f', 8);
    m.ellipsoid(0, 0.2, 0, 0.04, 0.02, 0.04, '#6b4a2f', 8, 5);
    m.box(-0.012, -0.66, -0.05, 0.024, 0.6, 0.11, F.silber, SILBER);
  },
  /** Eine silberne Trompete, das Mundstück am Ursprung (Bamidbar 10:2) */
  chazozra(m) {
    m.cylinder(0, 0, -0.025, 0.05, 0.05, F.silber, 12, 0.05, SILBER);
    m.beam([0, 0, 0], [0, 0, -1.55], 0.045, F.silber, 10, SILBER);
    // Der Trichter, geschlossen und nach vorn weit
    const ring = (i, k) => {
      const u = i / 7,
        r = 0.045 + 0.2 * u * u,
        w = (k / 20) * 2 * PI;
      return [r * cos(w), r * sin(w), -1.45 - 0.42 * u];
    };
    for (let i = 0; i < 7; i++)
      for (let k = 0; k < 20; k++) m.quad(ring(i, k), ring(i + 1, k), ring(i + 1, k + 1), ring(i, k + 1), F.silber, SILBER); // prettier-ignore
  },
  /** Das gebogene Horn des Widders, die schmale Öffnung am Ursprung; der goldene Ring sitzt hinter den Lippen (Rosch HaSchana 27a) */
  schofar(m) {
    const punkt = (u) => [
        0.03 * sin(u * 5),
        0.02 * u + 0.62 * max(0, u - 0.45) ** 1.6 * 1.7,
        -1.15 * u + 0.25 * u ** 4,
      ],
      ring = (i, k) => {
        const u = i / 14,
          [x, y, z] = punkt(u),
          r = 0.03 + 0.085 * u ** 1.4,
          w = (k / 14) * 2 * PI,
          neigt = max(0, u - 0.45) * 1.5;
        return [x + r * cos(w), y + r * sin(w) * cos(neigt), z + r * sin(w) * sin(neigt)];
      };
    for (let i = 0; i < 14; i++)
      for (let k = 0; k < 14; k++)
        m.quad(ring(i, k), ring(i + 1, k), ring(i + 1, k + 1), ring(i, k + 1), i < 2 ? '#8a6a41' : i % 5 === 3 ? '#a5854f' : '#b8996a'); // prettier-ignore
    m.beam([0.01, 0.002, -0.1], [0.02, 0.004, -0.2], 0.046, F.gold, 12, GOLDM);
  },
  /** Das Tuch des Segan, oben in der Hand gerafft und in Falten nach unten weit (Tamid 7:3) */
  sudar(m) {
    const punkt = (i, k) => {
      const u = k / 12 - 0.5,
        v = i / 12,
        weit = 0.14 + 0.86 * v ** 0.7;
      return [u * weit, 0.08 - 0.95 * v, (0.02 + 0.05 * v) * sin(u * 19 + v * 2)];
    };
    for (let i = 0; i < 12; i++)
      for (let k = 0; k < 12; k++) {
        const e = [punkt(i, k), punkt(i + 1, k), punkt(i + 1, k + 1), punkt(i, k + 1)];
        m.quad(...e, '#f4efe4');
        m.quad(...e.reverse(), '#ebe5d7');
      }
  },
  /** Der Löffel mit dem gehäuft vollen Basach darin (Tamid 5:4) */
  kaf_voll(m) {
    FORMEN.kaf(m);
    m.ellipsoid(0, 0, 0.19, 0.125, 0.125, 0.06, '#8a5a35', 12, 5);
  },
  ketoret(m) {
    m.ellipsoid(0, 0, 0, 0.2, 0.15, 0.085, '#8a5a35', 14, 7);
    for (let i = 0; i < 14; i++) m.ellipsoid(0.15 * cos(i * 2.4) * ((i % 5) / 5), 0.1 * sin(i * 2.4), 0.07, 0.03, 0.03, 0.02, i % 2 ? '#a06c40' : '#6f4527', 5, 3); // prettier-ignore
  },
  glied_kopf: (m) => glied(m, 'glied_kopf', 0, 0, 0, 1.05),
  /** Der Stößel, sein Ende am Ursprung */
  stoessel(m) {
    m.cylinder(0, 0, 0.3, 0.045, 1.9, '#8a6844', 12, 0.042, HOLZ);
    m.cylinder(0, 0, 0, 0.1, 0.34, F.bronze, 16, 0.06, BRONZE);
  },
  klaue(m) {
    m.ellipsoid(0, 0, 0, 0.12, 0.085, 0.03, '#d0a98c', 12, 5);
    m.ellipsoid(0.02, 0.01, 0.02, 0.07, 0.05, 0.015, '#ecd2bd', 10, 4);
  },
  gestossen: (m) => m.ellipsoid(0, 0, 0, 0.15, 0.12, 0.065, '#8a5a35', 14, 6, KALK),
  salz: (m) => m.ellipsoid(0, 0, 0, 0.09, 0.075, 0.05, '#fbf9f2', 12, 5),
  kraut: (m) => m.ellipsoid(0, 0, 0, 0.07, 0.06, 0.04, '#6d7c46', 10, 5),
  /** Zange für die Dochte */
  zange(m) {
    for (const s of [-1, 1]) m.beam([s * 0.05, 0, 0.12], [s * 0.012, 0.02, -0.42], 0.018, F.gold, 6, GOLDM);
    m.ellipsoid(0, -0.43, 0.02, 0.022, 0.04, 0.022, '#e9e2cf', 6, 4);
  },
  /** Der goldene Teni, ehe die Asche darin ist: innen dunkel */
  teni_leer(m) {
    m.cylinder(0, 0, 0, 0.26, 0.5, F.gold, 20, 0.36, GOLDM);
    m.cylinder(0, 0, 0.5, 0.36, 0.05, '#f3cc68', 20, 0.38, GOLDM);
    m.cylinder(0, 0, 0.545, 0.34, 0.01, '#6a4a16', 20, 0.34);
  },
  asche: (m) => m.ellipsoid(0, 0, 0, 0.19, 0.14, 0.07, '#8d867d', 12, 6),
  // Altardienst (daten/altardienst.js): Gefäß und Inhalt getrennt, weil nur der Inhalt ins Feuer fliegt
  glied_brust: (m) => glied(m, 'glied_brust', 0, 0, 0, 1.05),
  glied_beine: (m) => glied(m, 'glied_beine', 0, 0, 0, 1.05),
  glied_huefte: (m) => glied(m, 'glied_huefte', 0, 0, 0, 1.05),
  glied_seiten: (m) => glied(m, 'glied_seiten', 0, 0, 0, 1.05),
  fett: (m) => glied(m, 'basach', 0, 0, 0.06, 0.85, false),
  // Schabbat (daten/mussaf.js): sechs Brote mit hochgebogenen Enden (Menachot 11:4) und eine der beiden Schalen mit Lewona
  brot(m) {
    for (let i = 0; i < 6; i++) laib(m, 0, 0, i * 0.11, 0.8);
  },
  brotstueck: (m) => m.box(-0.17, -0.13, 0, 0.34, 0.26, 0.09, '#d9ad72', KALK),
  bezech: (m) => m.cylinder(0, 0, 0, 0.11, 0.15, F.gold, 20, 0.22, GOLDM),
  lewona: (m) => {
    for (let i = 0; i < 40; i++) {
      const r = 0.19 * Math.sqrt(i / 40);
      m.ellipsoid(r * cos(i * 2.4), r * sin(i * 2.4), 0.19 - 0.9 * r * r, 0.034, 0.03, 0.026, i % 3 ? '#f0dca4' : '#dcbf7a', 6, 4); // prettier-ignore
    }
  },
  schale: (m) => m.cylinder(0, 0, 0, 0.18, 0.17, F.gold, 20, 0.3, GOLDM),
  mehl: (m) => m.ellipsoid(0, 0, 0.15, 0.26, 0.26, 0.09, '#f2e6c4', 16, 6),
  komez: (m) => m.ellipsoid(0, 0, 0, 0.1, 0.09, 0.07, '#f2e6c4', 10, 6),
  komez_unten: (m) => m.ellipsoid(0, 0, 0.12, 0.13, 0.12, 0.07, '#f2e6c4', 10, 6),
  weihrauch: (m) => {
    for (let i = 0; i < 9; i++) m.ellipsoid(0.15 + 0.06 * Math.sqrt(i / 9) * cos(i * 2.4), 0.07 * Math.sqrt(i / 9) * sin(i * 2.4), 0.235, 0.022, 0.02, 0.018, i % 2 ? '#e8d9a8' : '#d8c284', 6, 4); // prettier-ignore
  },
  // Pessach (daten/pessach.js): die Schale ohne Fuß (Pessachim 5:5), Sichel, Rohr, Garbe und Korb
  basich_gold: (m) => basich(m, F.gold, GOLDM),
  basich_silber: (m) => basich(m, F.silber, SILBER),
  sichel(m) {
    m.beam([0, 0, 0.24], [0, 0, -0.1], 0.04, '#7a5230', 8, HOLZ);
    const P = (i, innen) => {
      const w = (i / 14) * 2.9,
        r = innen ? 0.27 : 0.27 + 0.075 * sin((i / 14) * PI) + 0.012;
      return [-0.27 + r * cos(w), 0, -0.1 - r * sin(w) * 1.25];
    };
    for (let i = 0; i < 14; i++) {
      m.quad(P(i, true), P(i + 1, true), P(i + 1, false), P(i, false), F.silber, SILBER);
      m.quad(P(i, false), P(i + 1, false), P(i + 1, true), P(i, true), F.silber, SILBER);
    }
  },
  rohr: (m) => m.beam([0, 0, 0.3], [0, 0, -2.1], 0.035, '#b99a55', 8),
  garbe: (m) => garbe(m, 0, 0, 0, PI, 0.8),
  kuppa: (m) => kuppa(m, 0, 0, 0, 0),
  /** Flacher Korb zum Worfeln */
  worfel(m) {
    m.cylinder(0, 0, 0, 0.3, 0.14, '#b08a52', 20, 0.44);
    m.cylinder(0, 0, 0.12, 0.44, 0.04, '#9a7541', 20, 0.45);
    m.cylinder(0, 0, 0.13, 0.4, 0.05, '#c79a4a', 20, 0.26, KALK);
  },
  // Schawuot (daten/schawuot.js): eines der zwei Brote, roh und gebacken, und der Korb mit den Erstlingen
  zweibrot: (m) => zweibrot(m, 0, 0, 0, 0),
  zweibrot_roh: (m) => zweibrot(m, 0, 0, 0, 0, { teig: 1 }),
  korb_frucht: (m) => fruchtkorb(0, 0, 0, true, m),
  // Sukkot (daten/sukkot.js): der lange Zweig für den Altar, Lulaw mit Hadassim und Arawot, Etrog
  weide(m) {
    m.beam([0, 0, 0], [0, 6.4, 0], 0.035, '#6d7a45', 6);
    for (let i = 0; i < 26; i++) {
      const h = 1.1 + i * 0.2,
        w = i * 2.4;
      m.beam([0, h, 0], [0.34 * cos(w), h + 0.42, 0.34 * sin(w)], 0.022, i % 3 ? '#7f9350' : '#93a566', 4);
    }
  },
  lulaw(m) {
    m.beam([0, -0.12, 0], [0, 1.5, 0], 0.03, '#8b9a4c', 8);
    for (let i = 0; i < 12; i++) {
      const w = i * 2.4;
      m.beam([0, 0.55 + i * 0.05, 0], [0.05 * cos(w), 1.45 + 0.02 * i, 0.05 * sin(w)], 0.013, i % 2 ? '#9cab58' : '#7d8d43', 4); // prettier-ignore
    }
    for (const [s, farbe, n] of [
      [1, '#4f6b35', 3],
      [-1, '#7f9350', 2],
    ])
      for (let k = 0; k < n; k++) {
        const x = s * (0.05 + k * 0.03);
        m.beam([x * 0.5, -0.06, k * 0.02], [x * 1.7, 0.72, k * 0.05], 0.014, farbe, 5);
        for (let i = 0; i < 8; i++)
          m.ellipsoid(x * (0.7 + i * 0.12) + 0.035 * cos(i * 2.4), k * 0.02 + 0.035 * sin(i * 2.4), 0.1 + i * 0.08, 0.02, 0.02, s > 0 ? 0.035 : 0.055, farbe, 5, 3); // prettier-ignore
      }
    for (const h of [0.02, 0.3, 0.55]) m.cylinder(0, 0, h, 0.055, 0.03, '#b9a45a', 10, 0.055);
  },
  etrog(m) {
    m.ellipsoid(0, 0, 0.02, 0.1, 0.1, 0.14, '#e3c93c', 16, 10);
    m.beam([0, 0.15, 0], [0, 0.2, 0], 0.018, '#8d7a35', 6);
  },
  taube: (m) => zeichneTaube(m, 0, 0, -0.13, PI, 'jona', 1.15),
  taube_haengt: (m) => zeichneTaube(m, 0, 0, -0.13, PI, 'jona', 1.15, { kopf: 'haengt' }),
  taubenkopf: (m) => zeichneKopf(m, 0, 0, 0, PI, 'jona', 1.25, true),
  taubenleib: (m) => zeichneTaube(m, 0, 0, -0.13, PI, 'jona', 1.15, { kopf: 'ab' }),
  kropf: (m) => zeichneKropf(m, 0, 0, 0, 1.15),
  // An den Flügeln gespalten, in sechs Stufen
  ...Object.fromEntries([1, 2, 3, 4, 5, 6].map((i) => ['gespalten_' + i, (m) => zeichneTaube(m, 0, 0, -0.13, PI, 'jona', 1.15, { kopf: 'ab', offen: i / 6 })])), // prettier-ignore
};
const gebaut = new Map();
function netz(form) {
  if (!gebaut.has(form)) {
    const n = new Mesh3D();
    EIGENE[form](n);
    gebaut.set(form, n.finish().vertices.slice());
  }
  return gebaut.get(form);
}
/** Setzt eine Form an p = [x, z, y]; d = wohin ihr vorderes Ende zeigt, kipp = so weit neigt es sich nach vorn unten */
function halte(m, form, p, d, { kipp = 0, roll = 0, k = 1 } = {}) {
  const f = [sin(d), 0, cos(d)],
    r = [-cos(d), 0, sin(d)],
    [ck, sk, cr, sr] = [cos(kipp), sin(kipp), cos(roll), sin(roll)],
    vorn = [f[0] * ck, -sk, f[2] * ck],
    auf = [f[0] * sk, ck, f[2] * sk],
    rechts = r.map((v, i) => v * cr - auf[i] * sr),
    oben = r.map((v, i) => v * sr + auf[i] * cr),
    ecken = netz(form).slice();
  for (let i = 0; i < ecken.length; i += 10) {
    const [x, z, y, nx, nz, ny] = ecken.subarray(i, i + 6);
    for (let a = 0; a < 3; a++) {
      ecken[i + a] = p[a] + (rechts[a] * x + oben[a] * z - vorn[a] * y) * k;
      ecken[i + 3 + a] = rechts[a] * nx + oben[a] * nz - vorn[a] * ny;
    }
  }
  m.haenge(ecken);
}

// ---------- Haltungen ----------
/** Wie das, was im Tagesablauf getragen wird, aus der Nähe aussieht */
const FORM = {
  machta: ['pfanne_silber', 'glut'],
  machta_gold: ['pfanne_gold', 'glut'],
  misrak: ['misrak'],
  gefaess: ['becher'],
  oelkrug: ['krug_gold'],
  korb: ['teni'],
  kaf: ['kaf_voll'],
  kaf_leer: ['kaf'],
  wein: ['krug_gold', 'weinspiegel'],
  krug_wasser: ['krug_gold', 'wasserspiegel'],
  arawa: ['weide'],
  holz: ['scheit'],
  misrak_links: ['misrak', 'blut'],
  basach: ['schale', 'fett'],
  solet: ['schale', 'mehl', 'weihrauch'],
  bezech: ['bezech', 'lewona'],
  korb_gold: ['korb_frucht'],
  korb_schulter_gold: ['korb_frucht'],
};
/** Womit gehandelt wird, wenn im Tagesablauf nichts mehr in der Hand liegt; dazu die Art des Handgriffs */
const HANDGRIFF = {
  kijor: ['waschen'],
  tapuach: ['harken'],
  holz: ['ablegen', 'holz'],
  'zweite-maaracha': ['ablegen', 'holz'],
  gezirim: ['ablegen', 'gezir'],
  basach: ['reichen', 'kaf'],
  'lampen-abend': ['richten', 'oelkrug'],
  geraete: ['ablegen', 'krug_silber'],
  lamm: ['fuehren'],
  traenken: ['reichen'],
  teni: ['schoepfen'],
  'fuenf-lampen': ['richten', 'kus'],
  hafschata: ['schneiden', 'messer'],
  nituach: ['schneiden', 'messer'],
  'zwei-lampen': ['richten', 'oelkrug'],
  rampe: ['ablegen', 'glied_kopf'],
  oben: ['ablegen', 'glied_kopf'],
  // Lechem HaPanim (daten/mussaf.js)
  brote: ['nehmen', 'brot'],
  auflegen: ['ablegen', 'brot'],
  goldtisch: ['ablegen', 'brot'],
  chilluk: ['nehmen', 'brotstueck'],
  kohlen: ['harken'],
  umfuellen: ['umfuellen'],
  magrefa: ['werfen', 'magrefa'],
  glut: ['ausbreiten'],
  ketoret: ['streuen', 'ketoret'],
  // Altardienst (daten/altardienst.js)
  becken: ['nehmen', 'misrak'],
  annehmen: ['nehmen', 'solet'],
  hagascha: ['beruehren'],
  // Ist der Inhalt im Feuer, bleibt die leere Schale in den Händen.
  ...Object.fromEntries(
    ['komez-feuer', 'mehl', 'emurim', 'emurim-laemmer', 'fett-feuer'].map((id) => [id, [undefined, 'schale']]),
  ),
  kemiza: ['kemiza'],
  'kidusch-komez': ['kidusch'],
  melika: ['melika'],
  hasaa: ['wandsprengen'],
  mizui: ['druecken'],
  'ola-melika': ['melika'],
  'ola-blut': ['druecken'],
  'ola-kopf': ['kopfwerfen'],
  'ola-kropf': ['ausnehmen'],
  'ola-leib': ['spalten'],
  // Das Ketoret herstellen (daten/ketoret.js); »stossen« und »feinst« erkennt man an der Haltung
  wiegen: ['wiegen'],
  abreiben: ['reiben'],
  mischen: ['mischen'],
  zusaetze: ['zugeben'],
  teilen: ['umlegen'],
  ausbreiten: ['verteilen'],
  // Pessach und Omer (daten/pessach.js)
  'schale-nehmen': ['nehmen', 'basich_gold'],
  'schale-fuellen': ['empfangen', 'basich_gold'],
  weitergeben: ['weitergeben'],
  'nehmen-geben': ['weitergeben'],
  jesod: ['giessen', 'basich_gold'],
  fettteile: ['nehmen', 'basach'],
  spuelen: ['harken', 'magrefa'],
  haken: ['halten'],
  haeuten: ['schneiden', 'messer'],
  'emurim-heraus': ['nehmen', 'basach'],
  heim: ['schultern'],
  'korb-stellen': ['abstellen', 'kuppa'],
  'korb-nehmen': ['aufnehmen', 'kuppa'],
  fragen: ['vorzeigen', 'sichel'],
  schneiden: ['ernten', 'sichel'],
  warum: ['ernten', 'sichel'],
  'garbe-heben': ['nehmen', 'garbe'],
  dreschen: ['schlagen', 'rohr'],
  worfeln: ['worfeln', 'worfel'],
  abuw: ['drehen'],
  'korn-ausbreiten': ['verteilen'],
  mahlen: ['mahlen'],
  sieben: ['sieben'],
  pruefen: ['pruefen'],
  oel: ['giessen', 'krug_gold'],
  ruehren: ['ruehren'],
  'omer-tenufa': ['allein-schwingen', 'solet'],
  // Schawuot (daten/schawuot.js)
  'weizen-reiben': ['weizen'],
  'weizen-worfeln': ['worfeln', 'worfel'],
  'zwoelf-siebe': ['sieben'],
  sauerteig: ['sauerteig'],
  'brot-kneten': ['kneten'],
  'brot-formen': ['formen'],
  'brot-schieben': ['ablegen', 'zweibrot_roh'],
  'brot-regal': ['ablegen', 'zweibrot'],
  'brot-auflegen': ['ablegen', 'zweibrot'],
  'laemmer-schwingen': ['laemmer'],
  'alles-heben': ['anheben'],
  'zusammen-schwingen': ['lade'],
  'brot-teilen': ['austeilen'],
  'korb-schwingen': ['allein-schwingen'],
  'korb-hinstellen': ['ablegen', 'korb_frucht'],
  // Sukkot (daten/sukkot.js)
  'wasser-schoepfen': ['tauchen', 'krug_wasser'],
  'wasser-fass': ['tauchen', 'krug_wasser'],
  'arawa-stellen': ['hinstellen', 'weide'],
  'leuchter-oel': ['klettern', 'krug_gold'],
  'leuchter-schale': ['giessen', 'krug_gold'],
  'leuchter-licht': ['docht'],
  'fass-fuellen': ['giessen', 'krug_wasser'],
  'fass-deckel': ['deckel'],
  // Dienst am Tor (daten/leviim.js)
  oeffnen: ['tor'],
  schliessen: ['tor'],
};
const IM_GEHEN = new Set(['lamm', 'oeffnen', 'schliessen']);
const NACH_HALTUNG = {
  Point: 'zeigen',
  Hold: 'halten',
  Slaughter: 'schneiden',
  Receive: 'empfangen',
  Throw: 'sprengen',
  Pour: 'giessen',
  Wave: 'schwenken',
  Prostrate: 'niederwerfen',
  Bless: 'segnen',
  Trumpet: 'blasen',
  Tenufa: 'schwingen',
  Smear: 'streichen',
  Stossen: 'stossen',
};
/** Erst mit dem Handgriff in der Hand; davor steht es noch da oder ein anderer hält es. */
const ERST_NEHMEN = new Set([
  ...['becken', 'annehmen', 'brote', 'chilluk'],
  ...['schale-nehmen', 'fettteile', 'emurim-heraus', 'garbe-heben', 'korb-nehmen'],
]);
/** Hier zählt der eigene Handgriff, nicht die Haltung der Figur. */
const EIGENER = new Set(['fragen', 'worfeln', 'omer-tenufa', 'weizen-worfeln', 'laemmer-schwingen', 'zusammen-schwingen', 'korb-schwingen']); // prettier-ignore
/** Gesalzen, sobald es liegt (Wajikra 2:13) */
const SALZT = new Set(['rampe', 'oben']);
/** Nach der Melika der Ola sind Kopf und Leib getrennt. */
const GETEILT = new Set(['ola-blut', 'ola-kopf', 'ola-kropf', 'ola-leib']);
/** Mit einer Hand am Stiel oder Henkel, sonst mit beiden Händen */
const EINHAENDIG = new Set(['kaf', 'messer', 'becher', 'kus', 'krug_gold', 'krug_silber']);

/**
 * @param m bewegte Schicht
 * @param o.kamera { auge: [x, z, y], d, neige }
 * @param o.schritt aus daten/tamid.js
 * @param o.stand Stelle des Dienenden (mikdash/szene.js, AUGE.stand)
 * @param o.tut die Handlung läuft; o.s Sekunden seit ihrem Beginn (−1 davor); o.zeit Sekunden des Bildes
 */
export function zeichneHaende(m, { kamera, schritt, stand, tut, s, zeit }) {
  const { auge, d, neige } = kamera,
    { clip } = stand.s,
    griffe = HANDGRIFF[schritt.id],
    art =
      tut && !(stand.geht && !IM_GEHEN.has(schritt.id))
        ? EIGENER.has(schritt.id)
          ? griffe[0]
          : (NACH_HALTUNG[clip] ?? griffe?.[0])
        : null,
    traegt = [stand.prop ?? []].flat(),
    ding = (traegt.length && schritt.geraet) || traegt[0] || griffe?.[1],
    formen = ding ? (FORM[ding] ?? [ding]).filter((f) => EIGENE[f]) : [];
  if (traegt.includes('blut')) formen.push('blut');
  if (schritt.id === 'kohlen' && !(tut && s > 4)) formen.splice(1);
  if (schritt.id === 'teni') formen.splice(0, 9, 'teni_leer');
  if (ERST_NEHMEN.has(schritt.id) && !tut) formen.splice(0);
  if (schritt.id === 'mehl') formen.splice(2); // zu Mehl der Nesachim gehört keine Lewona (Rambam, Maasse HaKorbanot 2:1)
  if (schritt.id === 'komez-feuer' && formen.length > 1) formen.splice(1, 2, 'komez_unten');
  if (GETEILT.has(schritt.id) && formen[0] === 'taube') formen[0] = 'taubenleib';
  if (['hasaa', 'mizui'].includes(schritt.id) && formen[0] === 'taube') formen[0] = 'taube_haengt';
  // Teni und Kus stehen noch da, bis man sie nimmt (Tamid 6:1).
  if (schritt.id.endsWith('-holen') && !tut && !stand.geht) {
    const [x, y] = schritt.schau;
    return halte(m, schritt.geraet, [x, stand.z + 0.08 + (schritt.id === 'kus-holen' ? 0.6 : 0), y], d);
  }

  // Vorn, rechts und oben aus Sicht der Augen; nach oben gehen die Hände nicht mit.
  const n = max(-1.05, min(0, neige)) * 0.88,
    f = [sin(d) * cos(n), sin(n), cos(d) * cos(n)],
    r = [-cos(d), 0, sin(d)],
    o = [-sin(d) * sin(n), cos(n), -cos(d) * sin(n)],
    P = (rechts, oben, vorn) => auge.map((a, i) => a + r[i] * rechts + o[i] * oben + f[i] * vorn),
    schwank = stand.geht ? 0.03 * sin(zeit * 6.2) : 0.008 * sin(zeit * 1.4),
    u = clip && !stand.geht && stand.dauer ? klemme(stand.vor / stand.dauer) : klemme(s / schritt.dauer), // Stand der Bewegung
    v = klemme(s / schritt.dauer);
  /** Ein Punkt der Welt, so weit der Arm reicht */
  const hin = (ziel, weit = 1.75) => {
    const p = [ziel[0], ziel[2], ziel[1]],
      ab = p.map((q, i) => q - auge[i]),
      l = hypot(...ab);
    return l <= weit ? p : ab.map((q, i) => auge[i] + (q / l) * weit);
  };
  const zeige = (p, opt = {}, blick = d) => formen.forEach((form) => halte(m, form, p, blick, opt));
  const beide = (p, breit, griff = true) => {
    const seite = (k) => p.map((q, i) => q + r[i] * breit * k);
    arme(m, kamera, seite(-1), seite(1), false, { griff: [griff, griff] });
  };
  /** Getragen: vor der Brust, mit beiden Händen oder am Griff */
  const trage = (p = P(0.02, -0.62 + schwank, 1.3)) => {
    if (!formen.length) return;
    const form = formen[0];
    if (form === 'magrefa') {
      const q = P(0.32, -0.62 + schwank, 0.95);
      zeige(q, { kipp: -0.32 });
      arme(m, kamera, P(0.14, -0.42 + schwank, 1.45), q, false, { griff: [true, true] });
    } else if (form.startsWith('pfanne')) {
      zeige(P(0.12, -0.62 + schwank, 1.55));
      arme(m, kamera, P(0, -0.66 + schwank, 0.95), P(0.13, -0.6 + schwank, 0.72), false, { griff: [true, true] });
    } else if (form === 'chazozra' || form === 'schofar') {
      zeige(P(0.3, -0.5 + schwank, 0.9), { kipp: -0.5 });
      arme(m, kamera, null, P(0.3, -0.52 + schwank, 1), false, { griff: [true, true] });
    } else if (form === 'sudar') {
      zeige(P(0.34, -0.36 + schwank, 1.2));
      arme(m, kamera, null, P(0.34, -0.36 + schwank, 1.2), false, { griff: [true, true] });
    } else if (EINHAENDIG.has(form)) {
      const q = P(0.34, -0.62 + schwank, 1.25);
      zeige(q);
      arme(m, kamera, null, P(0.38, form === 'messer' ? -0.62 + schwank : -0.5 + schwank, 1.1), false, { griff: [true, true] }); // prettier-ignore
    } else if (form === 'ketoret') {
      glutschicht(m, schritt.schau, 1, 0); // so hat sie der andere eben ausgebreitet
      zeige(P(0, -0.42, 1));
      schale(P(0, -0.42, 1));
    } else if (form === 'korb_frucht') {
      if (String(traegt[0]).startsWith('korb_schulter')) {
        // auf der rechten Schulter, eine Hand am Rand
        zeige(P(0.62, -0.42 + schwank, 0.42));
        arme(m, kamera, null, P(0.4, 0.02 + schwank, 0.72), false, { griff: [true, true] });
      } else fruechte(P(0, -0.98 + schwank, 1.12));
    } else if (form.startsWith('zweibrot')) {
      const q = P(0, -0.72 + schwank, 1.12);
      zeige(q);
      beide([q[0], q[1] + 0.02, q[2]], 0.56, false);
    } else if (form === 'weide') {
      zeige(P(0.26, -0.72 + schwank, 0.9), { kipp: -0.35 });
      arme(m, kamera, P(0.1, -0.56 + schwank, 1.25), P(0.3, -0.72 + schwank, 0.95), false, { griff: [true, true] });
    } else if (form === 'lulaw') {
      // Rechts der Lulaw, links der Etrog (Sukka 37b)
      const q = P(0.27, -0.72 + schwank, 1.0),
        e = P(-0.26, -0.6 + schwank, 1.05);
      zeige(q);
      halte(m, 'etrog', e, d);
      arme(m, kamera, [e[0], e[1] - 0.05, e[2]], [q[0], q[1] + 0.05, q[2]], false, { griff: [true, true] });
    } else if (form === 'kuppa') {
      korb(P(0, -1.32 + schwank, 1.3));
    } else if (form === 'glied_kopf') {
      zeige(p);
      beide(P(0, -0.66 + schwank, 1.22), 0.3);
    } else {
      zeige(p);
      beide(P(0, -0.52 + schwank, 1.28), form === 'scheit' ? 0.24 : form === 'teni' ? 0.4 : 0.3);
    }
  };
  /** In die silberne Schale: Der Strahl kommt aus dem Tagesablauf (sukkot.js, schalenguss) */
  const inDieSchale = () => {
    const { mund, seite } =
        stand.x < (SCHALEN.wasser.stand[0] + SCHALEN.wein.stand[0]) / 2 ? SCHALEN.wasser : SCHALEN.wein,
      dorthin = 1.25 * seite,
      p = [mund[0] - sin(dorthin) * 0.42, SCHALEN.z + SCHALEN.hoch - 0.12, mund[1] - cos(dorthin) * 0.42];
    zeige(p, { kipp: 1.25 * weich((u - 0.24) / 0.12) * (1 - weich((u - 0.78) / 0.12)) }, dorthin);
    const am = (seite, hoch) => p.map((w, i) => w + r[i] * seite + (i === 1 ? hoch : 0));
    arme(m, kamera, am(-0.2, 0.05), am(0.24, 0.22), false, { griff: [true, true] });
  };
  /** Unter dem Brett mit Broten, Brust und Schenkel, wie es schawuot.js zeichnet */
  const brett = (k, vor, hoch) => {
    const weit = 0.72 + vor;
    return [stand.x + sin(d) * weit + r[0] * k * 0.62, stand.z + 2 + hoch, stand.y + cos(d) * weit + r[2] * k * 0.62];
  };
  /** Beide Hände zu einer Schale gelegt */
  const schale = (p, breit = 0.13) => {
    const q = p.slice();
    q[1] -= 0.07;
    beide(q, breit, false);
  };

  /** Der große Korb: man fasst ihn am Rand und sieht hinein */
  const korb = (p) => {
    halte(m, 'kuppa', p, d, { k: 0.85 });
    beide([p[0], p[1] + 0.6, p[2]], 0.56);
  };

  /** Der Korb der Erstlinge, am Rand gefasst (Bikkurim 3:6) */
  const fruechte = (p) => {
    zeige(p);
    beide([p[0], p[1] + 0.44, p[2]], 0.46);
  };

  const TAT = {
    /** Rechte Hand auf den rechten Fuß, linke auf den linken, und reiben (Rambam, Biat HaMikdasch 5:16) */
    waschen() {
      const reibt = 0.09 * sin(zeit * 5),
        boden = stand.z + 0.02,
        fuss = (k) => [auge[0] + r[0] * 0.24 * k + sin(d) * 0.5, boden, auge[2] + r[2] * 0.24 * k + cos(d) * 0.5];
      for (const k of [-1, 1]) {
        const [x, z, y] = fuss(k),
          vorn = [sin(d + 0.12 * k), cos(d + 0.12 * k)];
        aermel(m, [x - vorn[0] * 0.3, z + 0.5, y - vorn[1] * 0.3], [x - vorn[0] * 0.2, z + 0.12, y - vorn[1] * 0.2], 0.12, 0.085, '#c08f6b', 14); // prettier-ignore
        aermel(m, [x - vorn[0] * 0.22, z + 0.09, y - vorn[1] * 0.22], [x + vorn[0] * 0.2, z + 0.06, y + vorn[1] * 0.2], 0.09, 0.1, '#c99a75', 14); // prettier-ignore
        for (let i = -2; i <= 2; i++) {
          const zx = x + vorn[0] * (0.27 - Math.abs(i) * 0.015) + r[0] * i * 0.042,
            zy = y + vorn[1] * (0.27 - Math.abs(i) * 0.015) + r[2] * i * 0.042;
          m.ellipsoid(zx, zy, z + 0.05, 0.032, 0.032, 0.03, '#c99a75', 9, 6);
        }
      }
      const hand = (k) => fuss(k).map((w, i) => w + (i === 1 ? 0.24 : (i ? cos(d) : sin(d)) * reibt * k - (i ? cos(d) : sin(d)) * 0.02)); // prettier-ignore
      arme(m, kamera, hand(-1), hand(1), false);
    },
    /** Am Griff des Flügels, solange er sich dreht; danach lässt man los */
    tor() {
      const auf = klemme(s / FLUEGELZEIT),
        [x, y, z] = nikanorGriff(schritt.id === 'oeffnen' ? auf : 1 - auf),
        los = weich((s - FLUEGELZEIT) / 0.8),
        q = misch(hin([x, y, z]), P(0, -1.2, 0.6), los);
      if (los < 1) arme(m, kamera, [q[0] + r[0] * -0.08, q[1] + 0.16, q[2] + r[2] * -0.08], [q[0], q[1] - 0.22, q[2]], false, { griff: [true, true] }); // prettier-ignore
    },
    harken() {
      const zug = 0.32 * sin(zeit * 1.9);
      if (formen[0]?.startsWith('pfanne')) {
        zeige(P(0.1, -0.52, 1.75 + zug), { kipp: 0.25 });
        arme(m, kamera, P(0, -0.42, 1.1 + zug), P(0.12, -0.36, 0.82 + zug), false, { griff: [true, true] });
        return;
      }
      const q = P(0.26, -0.44, 0.85 + zug);
      zeige(q, { kipp: 0.36 }, d + 0.1 * sin(zeit * 0.95));
      arme(m, kamera, P(0.12, -0.6, 1.45 + zug), q, false, { griff: [true, true] });
    },
    ablegen() {
      const w = weich(s / 1.7),
        zurueck = weich((s - 2) / 1.2),
        ziel = hin(schritt.schau),
        p = misch(P(0.02, -0.62, 1.3), ziel, w);
      if (s < 2.1) zeige(p);
      if (zurueck >= 1) {
        // Salz auf das Glied (Wajikra 2:13)
        if (SALZT.has(schritt.id)) salze();
        return;
      }
      beide(misch(p, P(0, -1.1, 0.6), zurueck), 0.28);
    },
    fuehren() {
      const q = P(0.34, -0.46 + schwank, 1.2);
      m.beam(q, P(0.7, -1.7, 1.9), 0.022, '#8a6a42', 6);
      arme(m, kamera, null, q, false, { griff: [true, true] });
    },
    reichen() {
      const w = weich(s / 1.6) * (1 - weich((s - 7) / 1.6)),
        p = misch(P(0.3, -0.6, 1.25), hin(schritt.schau, 2.1), w);
      zeige(p, { kipp: 0.5 * weich((s - 1.6) / 1.5) * w });
      arme(m, kamera, null, misch(P(0.34, -0.5, 1.1), p, w), false, { griff: [true, true] });
    },
    /** Mit beiden Händen in den goldenen Teni, der vor einem steht (Tamid 3:9) */
    schoepfen() {
      const takt = (s % 4.2) / 4.2,
        oben = hin(schritt.schau, 1.9),
        unten = [auge[0] + sin(d) * 1.05, stand.z + 1.35, auge[2] + cos(d) * 1.05],
        w = takt < 0.5 ? weich(takt * 2) : 1 - weich(takt * 2 - 1),
        p = misch(oben, unten, w),
        [tx, , ty] = unten;
      halte(m, 'teni_leer', [tx, stand.z + 0.05, ty], d);
      halte(m, 'asche', [tx, stand.z + 0.52 + 0.12 * v, ty], d, { k: 0.9 + 0.7 * v });
      if (takt > 0.06 && takt < 0.52) halte(m, 'asche', p, d);
      schale(p);
    },
    /** Mit der Zange an die Lampen, eine nach der anderen; in der Linken der Krug */
    richten() {
      // Von Süden gezählt; die mittlere und ihre Nachbarin bleiben für das zweite Mal.
      const lampen = schritt.id === 'fuenf-lampen' ? [-3, -2, -1, 2, 3] : [1, 0],
        nr = min(lampen.length - 1, Math.floor(v * lampen.length)),
        in_ = v * lampen.length - nr,
        nah = weich(min(in_ * 4, (1 - in_) * 4)),
        [x, y, z] = schritt.schau,
        lampe = [x, z + 0.1, y + lampen[nr] * 0.42],
        hinzu = Math.atan2(lampe[0] - auge[0], lampe[2] - auge[2]),
        spitze = [lampe[0] - sin(hinzu) * 0.42, lampe[1] + 0.12, lampe[2] - cos(hinzu) * 0.42],
        p = misch(P(0.3, -0.4, 1.05), spitze, nah),
        krug = P(-0.36, -0.66, 1.2);
      zeige(krug);
      halte(m, 'zange', p, hinzu, { kipp: 0.28 });
      arme(m, kamera, P(-0.4, -0.52, 1.05), p, false, { griff: [true, true] });
    },
    halten() {
      const p = hin(schritt.schau, 1.7),
        druck = 0.015 * sin(zeit * 2.1);
      beide([p[0], p[1] + druck, p[2]], 0.26, false);
    },
    schneiden() {
      const zug = (schritt.id === 'schechita' ? 0.24 * sin(PI * 3 * u) : 0.2 * sin(zeit * 2.2)) * min(1, s * 2),
        p = hin(schritt.schau, 1.6),
        q = p.map((w, i) => w + r[i] * 0.16 - f[i] * (0.34 - zug) + (i === 1 ? 0.1 : 0));
      if (formen.length) zeige(q, { kipp: 0.35 }, d + 0.25);
      arme(m, kamera, p.map((w, i) => w - r[i] * 0.3 + (i === 1 ? 0.06 : 0)), q, false, { griff: [false, true] }); // prettier-ignore
    },
    empfangen() {
      const p = hin(schritt.schau, 1.55);
      zeige([p[0], p[1] - 0.1, p[2]]);
      arme(m, kamera, null, p.map((w, i) => w + r[i] * 0.3 + (i === 1 ? 0.06 : 0)), false, { griff: [true, true] }); // prettier-ignore
    },
    /** Ein Wurf aus dem Gefäß: ausholen, schwingen, zurück; beim Feuer fliegt das Glied selbst. */
    sprengen() {
      const aus = weich(u / 0.24),
        los = weich((u - 0.24) / 0.14),
        ruhe = weich((u - 0.55) / 0.35),
        p = misch(misch(P(0.05, -0.6, 1.25), P(0.3, -0.72, 0.85), aus), P(0, -0.3, 1.75), los),
        q = misch(p, P(0.05, -0.6, 1.25), ruhe);
      if (/^(glied_|schale|bezech)/.test(formen[0])) {
        // Aus dem Gefäß fliegt nur, was darin ist; das Gefäß bleibt in der Hand.
        const schale_ = !formen[0].startsWith('glied_');
        const flug = klemme((u - 0.34) / 0.3);
        if (flug < 1) {
          const [x, z, y] = misch(q, [schritt.schau[0], schritt.schau[2], schritt.schau[1]], flug);
          for (const form of formen.slice(schale_ ? 1 : 0)) halte(m, form, [x, z + 1.1 * sin(PI * flug), y], d, { kipp: flug * 2 }); // prettier-ignore
        }
        if (schale_) halte(m, formen[0], q, d, { kipp: 1 * los * (1 - ruhe) });
        return beide(q, 0.3, schale_ || u < 0.3);
      }
      if (los > 0) formen.splice(formen.indexOf('blut'), formen.includes('blut') ? 1 : 0);
      zeige(q, { kipp: 1.1 * los * (1 - ruhe) - 0.25 * aus * (1 - los) });
      beide(q.map((w, i) => (i === 1 ? w + 0.1 : w)), 0.3); // prettier-ignore
    },
    giessen() {
      if (schritt.guss) return inDieSchale();
      const wein = schritt.id === 'wein',
        kipp =
          1.25 *
          (wein
            ? weich((u - 0.24) / 0.12) * (1 - weich((u - 0.78) / 0.12))
            : weich(s / 1.6) * (1 - weich((v - 0.86) / 0.14))),
        // Der Strahl kommt aus dem Tagesablauf (blutlehre.js, weinguss); dort, bei WEINMUND, ist die Öffnung des Krugs. Er
        // neigt sich zur Seite, nach Westen, damit man das Loch sieht, in das der Wein fällt.
        rest = Math.hypot(stand.x - RESTORT.stand[0], stand.y - RESTORT.stand[1]) < 1.3, // ebenso der Rest des Blutes
        dorthin = wein ? -1.25 : rest ? -1.9 : d,
        mund = wein ? WEINMUND : RESTMUND,
        weit = wein ? 0.42 : 0.34,
        p =
          wein || rest
            ? [mund[0] - sin(dorthin) * weit, mund[2] - 0.12, mund[1] - cos(dorthin) * weit]
            : schritt.id === 'leuchter-schale'
              ? P(0.08, -0.26, 0.98) // darunter ist gleich die Schale
              : P(0.08, -0.38, 1.35);
      zeige(p, { kipp }, dorthin);
      if (/^(misrak|basich)/.test(formen[0])) beide([p[0], p[1] + 0.1, p[2]], 0.3);
      else {
        const am = (seite, hoch) => p.map((w, i) => w + r[i] * seite + (i === 1 ? hoch : 0));
        arme(m, kamera, am(-0.2, 0.05), am(0.24, 0.22), false, { griff: [true, true] });
      }
    },
    /** Den Krug ins Wasser senken, warten, bis er voll ist, und heben (Sukka 4:9) */
    tauchen() {
      const ab = weich((v - 0.04) / 0.22),
        auf_ = weich((v - 0.68) / 0.24),
        teich = schritt.id === 'wasser-schoepfen', // sonst aus dem goldenen Fass
        unten = hin(schritt.schau, teich ? 2.35 : 2.3),
        p = misch(misch(P(0.08, -0.6, 1.1), unten, ab), P(0.02, -0.62, 1.2), auf_),
        schraeg = 0.9 * ab * (1 - auf_);
      if (v < 0.4) formen.splice(1);
      if (teich && v > 0.2 && v < 0.95) {
        // Ringe auf dem Wasser, wo der Krug eintaucht
        const [x, wz, y] = [unten[0], schritt.schau[2] + 0.012, unten[2]];
        for (let i = 0; i < 3; i++) {
          const w = ((s * 0.45 + i / 3) % 1) * 1.1 + 0.2;
          m.cylinder(x, y, wz + 0.004 * (3 - i), w + 0.035, 0.002, '#a9cbd1', 26, w + 0.035, WASSER);
          m.cylinder(x, y, wz + 0.004 * (3 - i) + 0.002, w, 0.002, '#6fa3ad', 26, w, WASSER);
        }
      }
      zeige(p, { kipp: schraeg });
      const am = (seite, hoch) => p.map((w, i) => w + r[i] * seite + (i === 1 ? hoch : 0));
      arme(m, kamera, am(-0.2, 0.05), am(0.24, 0.22), false, { griff: [true, true] });
    },
    /** Den langen Zweig aufrichten und an den Altar lehnen (Sukka 4:5) */
    hinstellen() {
      const auf_ = weich(v / 0.7),
        fuss = misch(P(0.2, -1.5, 1.5), [schritt.schau[0], stand.z + ALTAR.jesod, schritt.schau[1]], auf_);
      if (v < 0.8) halte(m, 'weide', fuss, d, { kipp: -1.45 + 1.4 * auf_ });
      arme(m, kamera, P(-0.02, -0.52 + 0.22 * auf_, 1.25), P(0.16, -0.42 + 0.42 * auf_, 1.3), false, {
        griff: [true, true],
      });
    },
    /** Über die Seite, damit nichts zu einem her fällt */
    umfuellen() {
      const neigt = weich((s - 0.6) / 1.4) * (1 - weich((s - 4.4) / 1.2)),
        gold = P(-0.32, -0.66, 1.7),
        silber = misch(P(0.18, -0.5, 1.5), P(0.12, -0.24, 1.42), neigt);
      halte(m, 'pfanne_gold', gold, d);
      if (s > 2.2) halte(m, 'glut', gold, d);
      halte(m, 'pfanne_silber', silber, d, { roll: -1.15 * neigt });
      if (s < 3.2) halte(m, 'glut', silber, d, { roll: -1.15 * neigt });
      if (neigt > 0.65)
        for (let i = 0; i < 16; i++) {
          const w = (zeit * 1.7 + i / 16) % 1,
            tief_ = 0.25 * sin(i * 2.7),
            von = silber.map((q, k) => q - r[k] * 0.26 + (k === 1 ? -0.2 : (k ? cos(d) : sin(d)) * (0.27 + tief_))),
            [x, z, y] = misch(von, [gold[0] + sin(d) * (0.27 + tief_), gold[1] + 0.08, gold[2] + cos(d) * (0.27 + tief_)], w * w); // prettier-ignore
          m.ellipsoid(x, y, z, 0.05, 0.045, 0.04, i % 3 ? '#f08a2c' : '#d9501c', 6, 4, LEUCHT);
        }
      // Am Stiel; die goldene steht auf dem Boden bereit
      const stiel = (weg) => silber.map((q, k) => q - (k === 1 ? -0.07 : (k ? cos(d) : sin(d)) * weg));
      arme(m, kamera, stiel(0.5), stiel(0.78), false, { griff: [true, true] });
    },
    /** Häufen und mit dem Rand der Pfanne zu einer ebenen Schicht breiten (Tamid 6:2) */
    ausbreiten() {
      const ziel = hin(schritt.schau, 1.75),
        neigt = weich((s - 0.8) / 1.4) * (1 - weich((s - 4.2) / 1.2)),
        streicht = s > 5 ? 0.22 * sin((s - 5) * 1.6) : 0,
        vor = [sin(d), 0, cos(d)],
        p = ziel.map(
          (w, i) => w - vor[i] * 0.12 + r[i] * (streicht + 0.34 * neigt) + (i === 1 ? 0.24 + 0.3 * neigt : 0),
        );
      if (s > 3) formen.pop();
      zeige(p, { roll: -1.1 * neigt });
      const am = (weg) => p.map((w, i) => w - vor[i] * weg + (i === 1 ? 0.07 : 0));
      arme(m, kamera, am(0.5), am(0.8), false, { griff: [true, true] });
      if (s > 2) glutschicht(m, schritt.schau, weich((s - 3) / 9), 0);
    },
    werfen() {
      const w = weich(s / 0.55),
        flug = klemme((s - 0.55) / 0.5),
        halt = misch(P(0.32, -0.62, 0.95), P(0.3, -0.1, 1.1), w),
        boden = [auge[0] + sin(d) * 3.4, auge[1] - 3.17, auge[2] + cos(d) * 3.4];
      zeige(flug ? misch(halt, boden, flug * flug) : halt, { kipp: flug ? -0.7 + 0.7 * flug : -0.32 - 0.4 * w }, d + 1.1 * flug); // prettier-ignore
      const ab = weich((s - 0.9) / 0.9);
      if (ab < 1) arme(m, kamera, misch(P(0.1, -0.3, 1.4), P(-0.3, -1.1, 0.7), ab), misch(halt, P(0.3, -1.1, 0.7), ab), false, { griff: [!flug, !flug] }); // prettier-ignore
    },
    /** Sanft, »wie einer, der feines Mehl siebt« (Rambam, Temidin 3:8), hinten beginnend, zu sich her */
    streuen() {
      const g = weich(v),
        [x, y, z] = schritt.schau,
        // vom fernen Rand des Altars zum nahen
        weit = 0.38 - 0.76 * g,
        ziel = [x + sin(d) * weit, y + cos(d) * weit, z + 0.62],
        p = hin(ziel, 1.9),
        ruettelt = 0.018 * sin(zeit * 17);
      glutschicht(m, schritt.schau, 1, g);
      halte(m, 'ketoret', [p[0] + r[0] * ruettelt, p[1], p[2] + r[2] * ruettelt], d, { k: 1 - 0.75 * g });
      schale([p[0] + r[0] * ruettelt, p[1], p[2] + r[2] * ruettelt]);
      if (g < 0.99)
        for (let i = 0; i < 26; i++) {
          const w = (zeit * 1.3 + i * 0.137) % 1,
            a = i * 2.4;
          m.ellipsoid(p[0] + 0.13 * cos(a), p[2] + 0.13 * sin(a), p[1] - 0.1 - (p[1] - 0.1 - z) * w * w, 0.011, 0.011, 0.014, '#8a5a35', 4, 3); // prettier-ignore
        }
    },
    // ---------- Altardienst ----------
    /** Vom Tisch oder aus den Händen des Eigentümers */
    nehmen() {
      const w = weich(s / 1.1),
        her = weich((s - 1.2) / 1.3),
        p = misch(misch(P(0.02, -0.75, 1), hin(schritt.schau, 1.9), w), P(0.02, -0.62, 1.3), her);
      if (s > 1) zeige(p);
      beide([p[0], p[1] + 0.1, p[2]], 0.3);
    },
    // Schawuot: Orte und Takt wie in schawuot.js
    /** Mit der Handfläche reiben, mit der Faust stoßen (Menachot 6:5; 76a) */
    weizen() {
      const [x, y, z] = schritt.schau,
        { faust, u: w } = stoss(s),
        am = (k) => {
          const hoch = faust ? 0.34 * Math.abs(sin((w * 2 + (k > 0 ? 0.5 : 0)) * PI)) : 0.05,
            kreis = faust ? 0 : w * 2 * PI * 2;
          return hin([x - k * r[0] * -0.34 + 0.13 * cos(kreis) * (faust ? 0 : 1), y - 0.35 + 0.13 * sin(kreis), z + hoch], 1.95); // prettier-ignore
        };
      arme(m, kamera, am(-1), am(1), false, { griff: [faust, faust] });
    },
    /** Erst der Sauerteig in das Maß, dann Mehl darüber */
    sauerteig() {
      const [x, y, z] = schritt.schau,
        von = hin([x + 0.92, y + 0.3, z + 0.12]),
        nach = hin([x + 0.1, y, z + 0.3]),
        p = misch(misch(P(0.3, -0.6, 1), von, weich(s / 0.9)), nach, weich((s - 1.2) / 1.2));
      if (s > 0.8 && s < 3) m.ellipsoid(p[0], p[2], p[1] - 0.02, 0.1, 0.09, 0.07, '#d9c594', 10, 5, KALK);
      if (s > 2.8)
        for (let i = 0; i < 22; i++) {
          const w = (zeit * 1.7 + i / 22) % 1;
          m.ellipsoid(p[0] + 0.09 * sin(i * 4), p[2] + 0.09 * cos(i * 3), p[1] - 0.05 - 0.3 * w * w, 0.016, 0.016, 0.014, '#f3e8c8', 4, 3); // prettier-ignore
        }
      arme(m, kamera, hin([x - 0.45, y - 0.1, z + 0.3]), p, false, { griff: [true, s < 2.8] });
    },
    kneten() {
      const [x, y, z] = schritt.schau,
        am = (k) => {
          const w = sin(zeit * 5 + (k > 0 ? 0 : 0.5));
          return hin([x - k * r[0] * -0.17 + 0.05 * w, y - 0.12 + 0.12 * w, z + 0.2 - 0.05 * w], 1.95);
        };
      arme(m, kamera, am(-1), am(1), false);
    },
    /** Beide Hände an zwei Ecken zugleich: erst vorn, dann hinten ein kleines Horn */
    formen() {
      const [x, y, z] = schritt.schau,
        hinten = weich((s - schritt.dauer / 2) / 0.8),
        zieht = 0.07 * Math.abs(sin(zeit * 2.6)),
        am = (k) => hin([x - k * r[0] * -0.5, y - 0.24 + 0.5 * hinten, z + 0.16 + zieht], 2);
      arme(m, kamera, am(-1), am(1), false, { griff: [true, true] });
    },
    /** Unter den Bäuchen der beiden Lämmer; die Brote liegen auf ihren Rücken (Menachot 5:6) */
    laemmer() {
      const [vor, hoch] = tenufaweg((u * 2) % 1),
        [x, y] = schritt.schau,
        w = weich(min(s / 0.8, (schritt.dauer - s) / 0.8)),
        am = (k) => misch(P(k * 0.4, -0.95, 0.95), [x + 0.62 - vor, stand.z + 1.5 + hoch * w, y - k * r[2] * -0.5], w);
      arme(m, kamera, am(-1), am(1), false);
    },
    /** Alles auf dem Brett: von unten gefasst */
    anheben() {
      const [x, y, z] = schritt.schau,
        w = weich(s / 1.2),
        am = (k) => (s < 1.2 ? misch(P(k * 0.5, -0.8, 1), hin([x + 0.5, y - k * r[2] * -0.6, z], 1.9), w) : brett(k, 0, 0)); // prettier-ignore
      arme(m, kamera, am(-1), am(1), false);
    },
    lade() {
      const [vor, hoch] = tenufaweg((u * 2) % 1);
      arme(m, kamera, brett(-1, vor, hoch), brett(1, vor, hoch), false);
    },
    /** Jedem ein Stück (Rambam, Temidin 8:11); alle 3,6 Sekunden tritt der Nächste heran */
    austeilen() {
      const [x, y, z] = schritt.schau,
        w = ((((s - 2) / 3.6) % 1) + 1) % 1,
        von = hin([x + 0.2, y - 0.3, z + 0.1], 1.9),
        nach = hin([x + 0.2, y + 0.95, z + 0.55], 2.1),
        p = misch(nach, von, weich((w - 0.12) * 4) - weich((w - 0.6) * 3));
      if (s > 0.6 && (w > 0.45 || w < 0.12)) halte(m, 'brotstueck', [p[0], p[1] + 0.03, p[2]], d, { k: 0.6 });
      arme(m, kamera, hin([x + 0.2, y - 0.5, z + 0.12], 1.9), p, false, { griff: [false, true] });
    },
    /** Beide Hände unter denen des Eigentümers, im selben Takt (Rambam, Maasse HaKorbanot 9:6–7); Takt wie in Tenufa */
    schwingen() {
      const takt = (u * 2) % 1,
        marken = [[0, 0.36, 1.1], [0.1, 0.36, 1.12], [0.23, 0.62, 1.14], [0.36, 0.32, 1.12], [0.48, 0.36, 1.12], [0.63, 0.4, 1.5], [0.8, 0.4, 0.96], [1, 0.36, 1.1]], // prettier-ignore
        i = max(1, marken.findIndex(([t]) => t >= takt)),
        [a, b] = [marken[i - 1], marken[i]],
        [, vor, hoch] = misch(a, b, weich((takt - a[0]) / (b[0] - a[0]))),
        nah = weich(min(s / 0.8, (schritt.dauer - s) / 0.8)),
        // Er steht 2,1 Ellen gegenüber; was er vorstreckt, kommt auf einen zu.
        weit = 2.1 - vor * 1.94,
        p = misch(P(0, -0.8, 0.9), [auge[0] + sin(d) * weit, stand.z + hoch * 1.94 - 0.12, auge[2] + cos(d) * weit], nah); // prettier-ignore
      beide(p, 0.17, false);
    },
    /** Eintauchen, am Horn hinab, den Finger am Rand abwischen; Takt wie in Smear und blutAnHoernern */
    streichen() {
      const [x, y, z] = schritt.schau,
        becken = P(-0.24, -0.62, 1.02),
        rand = [becken[0] + r[0] * 0.05, becken[1] + 0.34, becken[2] + r[2] * 0.05],
        // Die Fingerspitze liegt an der Kante; die Hand bleibt darunter und etwas rechts, dass man sieht, was man tut.
        am = (hoch) => [x, hoch, y],
        ruhe = P(0.22, -0.4, 0.95);
      let p = misch(ruhe, rand, weich(u / 0.15));
      if (u > 0.22) p = misch(rand, am(z + 0.31), weich((u - 0.22) / 0.17));
      if (u > 0.4) p = am(z + 0.31 - 0.5 * weich((u - 0.4) / 0.26));
      if (u > 0.68) p = misch(am(z - 0.19), rand, weich((u - 0.68) / 0.14));
      if (u > 0.86) p = misch(rand, ruhe, weich((u - 0.86) / 0.14));
      const hebt = weich((u - 0.24) / 0.12) * (1 - weich((u - 0.7) / 0.12)), // am Horn zeigt der Finger hinauf, im Becken hinab
        hand = p.map((w, i) => w - f[i] * (0.16 + 0.04 * hebt) + r[i] * 0.1 + (i === 1 ? 0.2 - 0.42 * hebt : 0));
      zeige(becken);
      arme(m, kamera, becken.map((w, i) => w - r[i] * 0.3 + (i === 1 ? 0.08 : 0)), hand, false, { griff: [true, true], senkt: 0.45 * hebt }); // prettier-ignore
      m.beam(hand, p, 0.03, '#c99a75', 8);
      if (u > 0.2 && u < 0.7) m.ellipsoid(p[0], p[2], p[1], 0.036, 0.036, 0.04, FRISCH, 8, 6);
    },
    /** Das Gefäß an die Kante der Ecke (Menachot 5:5; Rambam, Maasse HaKorbanot 13:12) */
    beruehren() {
      const w = weich(s / 1.6) * (1 - weich((s - 4.2) / 1.4)),
        p = misch(P(0.02, -0.62, 1.3), hin(schritt.schau, 1.75), w);
      p[1] -= 0.1 * w;
      zeige(p);
      beide([p[0], p[1] + 0.1, p[2]], 0.3);
    },
    /** Drei Finger in das Mehl, heraus mit der Handvoll; das Mehl selbst zeichnet jachid.js. */
    kemiza() {
      const [zx, zy, zz] = [136.4, 108.5, stand.z + 2.3],
        hinab = weich(s / 1.3),
        auf = weich((s - 4) / 2),
        wuehlt = s > 1.3 && s < 4 ? 0.05 * sin(s * 3.4) : 0,
        p = misch(P(0.25, -0.5, 1), [zx + wuehlt, zz + 0.08 + 0.3 * auf, zy - 0.06], hinab);
      arme(m, kamera, [zx - 0.02 - 0.34, zz + 0.02, zy - 0.12], p, false, { griff: [true, s > 1.6] });
    },
    kidusch() {
      const z0 = stand.z + 2.3,
        von = [136.4, z0 + 0.38, 108.44],
        nach = [138, z0 + 0.18, 108.44],
        // dann zweimal hinüber und zurück, den Weihrauch aufzulesen
        w = s < 1.6 ? weich(s / 1.1) : 0.5 + 0.5 * cos(((s - 1.6) / 2) * PI),
        p = misch(s < 1.6 ? von : [136.4, z0 + 0.12, 108.44], nach, w);
      p[1] += s < 1.6 ? 0 : 0.35 * sin(PI * w);
      arme(m, kamera, P(-0.34, -0.72, 1.1), p, false, { griff: [true, true] });
    },
    // Das Taubenpaar: Tempo und Würfe wie in vogeldienst.js; was die Hand verlässt, fliegt dort weiter.
    /** In der Linken der Vogel, der Nagel der Rechten am Nacken (Sewachim 64b) */
    melika() {
      const ola = schritt.id === 'ola-melika',
        p = P(-0.06, -0.42, 1.05),
        weg = weich((s - 5) / 1.2),
        nacken = p.map((w, i) => w + f[i] * 0.17 + o[i] * (0.3 + (s < 5 ? 0.05 * sin(zeit * 3) : 0)) + r[i] * 0.06),
        // Bei der Chatat hängt der Kopf noch daran; bei der Ola bleibt er in der Rechten.
        hand = misch(
          misch(P(0.3, -0.6, 0.9), nacken, weich(s / 1)),
          ola ? P(0.34, -0.26, 1.15) : P(0.34, -0.5, 1),
          weg,
        );
      halte(m, s < 5 ? 'taube' : ola ? 'taubenleib' : 'taube_haengt', p, d);
      if (ola && s >= 5) halte(m, 'taubenkopf', hand.map((w, i) => w + o[i] * 0.13), d); // prettier-ignore
      arme(
        m,
        kamera,
        p.map((w, i) => w - r[i] * 0.17 - (i === 1 ? 0.12 : 0)),
        hand,
        false,
        { griff: [true, true] },
      );
    },
    /** Mit dem Vogel selbst gegen die Wand */
    wandsprengen() {
      const aus = weich(s / 0.8),
        los = weich((s - 0.9) / 0.4),
        zurueck = weich((s - 1.8) / 0.9),
        p = misch(misch(misch(P(0, -0.5, 1.1), P(0.24, -0.34, 0.8), aus), P(-0.05, -0.3, 1.5), los), P(0, -0.72, 1.05), zurueck); // prettier-ignore
      zeige(p);
      beide(p.map((w, i) => (i === 1 ? w - 0.08 : w)), 0.17); // prettier-ignore
      const flug = (s - 1.15) / 0.35;
      if (flug > 0 && flug < 1) spritzer(m, [p[0], p[2], p[1]], VOGEL_UNTEN.fleck, flug);
    },
    /** An die Wand gedrückt; bei der Ola auch der Kopf, in der Rechten. Danach nimmt man die Hände weg und sieht die Spur. */
    druecken() {
      const ola = schritt.id === 'ola-blut',
        w = weich((s - 0.3) / 0.9) * (1 - weich((s - 4.6) / 0.9)),
        [x, y, z] = schritt.schau,
        ziel = hin([x + (ola ? 0.24 : -0.16), y + (ola ? 0 : 0.16), z + 0.14], 1.75),
        p = misch(P(ola ? -0.1 : 0, -0.6, 1.05), ziel, w);
      p[1] += 0.025 * w * sin(zeit * 2.6);
      zeige(p);
      if (!ola)
        beide(p.map((q, i) => (i === 1 ? q - 0.06 : q)), 0.17); // prettier-ignore
      else {
        const k = misch(
          P(0.34, -0.5, 1.1),
          ziel.map((q, i) => q + r[i] * 0.3 - f[i] * 0.05),
          w,
        );
        halte(m, 'taubenkopf', k, d);
        arme(m, kamera, p.map((q, i) => q - r[i] * 0.17 - (i === 1 ? 0.06 : 0)), k.map((q, i) => q - f[i] * 0.12 + r[i] * 0.05), false, { griff: [true, true] }); // prettier-ignore
      }
      if (s > 1.4 && s < 6.4) tropft(m, [x + (ola ? 0.08 : -0.06), y + (ola ? 0 : 0.06), z - 0.1], stand.z + (ola ? 0.1 : 1), zeit); // prettier-ignore
    },
    /** Der Kopf in der Rechten: die Schnittstelle an den Altar, mit Salz, dann ins Feuer (Sewachim 6:5) */
    kopfwerfen() {
      const { wendet, los } = VOGELWURF.rosch,
        leib = P(-0.32, -0.66, 1),
        wand = weich(s / 0.5) * (1 - weich((s - 1.4) / 0.5)),
        an = [schritt.schau[0] + 0.26, schritt.schau[1] - 0.05, schritt.schau[2] - 0.05],
        halt = misch(P(0.08, -0.36, 1.15), hin(an, 1.7), wand),
        p = wurfarm(halt, wendet, los);
      zeige(leib);
      if (s < los) halte(m, 'taubenkopf', p.map((w, i) => w + o[i] * 0.09), d); // prettier-ignore
      if (s > 1.9 && s < 3.4) salzt(p, 0.12);
      arme(
        m,
        kamera,
        leib.map((w, i) => w - (i === 1 ? 0.1 : 0)),
        p,
        false,
        { griff: [true, s < los] },
      );
    },
    /** Kropf, Federn und Gedärm heraus und hinab (Sewachim 6:5) */
    ausnehmen() {
      const { wendet, los } = VOGELWURF.mura,
        leib = P(-0.16, -0.5 - 0.2 * weich((s - wendet) / 0.6), 1.05),
        am = leib.map((w, i) => w + f[i] * 0.16 + o[i] * 0.12),
        halt = misch(misch(P(0.3, -0.6, 1), am, weich(s / 0.8)), P(0.2, -0.3, 1.1), weich((s - 1.3) / 0.9)),
        p = wurfarm(halt, wendet, los);
      zeige(leib);
      if (s > 1.3 && s < los) halte(m, 'kropf', p.map((w, i) => w + o[i] * 0.08), d); // prettier-ignore
      arme(m, kamera, leib.map((w, i) => w - r[i] * 0.14 - (i === 1 ? 0.1 : 0)), p, false, { griff: [true, s < los] }); // prettier-ignore
    },
    /** Mit bloßen Händen an den Flügeln, in einem Stück; dann mit Salz ins Feuer (Sewachim 6:5) */
    spalten() {
      const { wendet, los } = VOGELWURF.schissua,
        offen = weich((s - 0.6) / 2.4),
        stufe = Math.round(offen * 6),
        p = wurfarm(P(0, -0.42, 1.1), wendet, los, 0.1);
      if (s < los) halte(m, stufe ? 'gespalten_' + stufe : 'taubenleib', p, d);
      if (s > 3.3 && s < 4.8) salzt(p, 0.2);
      beide(p.map((w, i) => (i === 1 ? w - 0.05 : w)), 0.19 + 0.2 * offen, s < los); // prettier-ignore
    },
    // Pessach und Omer: Orte und Takt wie in pessach.js und omer.js
    /** »Er nimmt die volle und gibt die leere zurück«: Beide Schalen zeichnet pessach.js zwischen den beiden Kohanim. */
    weitergeben() {
      const nimmt = cos(d) < 0,
        w = klemme((s % 1.3) / 1.3),
        v = 0.3 + 0.4 * weich(w),
        ort = (seite, weit) => hin([stand.x + seite, stand.y + (nimmt ? -1 : 1) * 3.2 * weit, stand.z + 1.98], 1.7),
        voll = ort(-0.34, nimmt ? 1 - v : v),
        leer = ort(0.34, nimmt ? v : 1 - v);
      arme(m, kamera, nimmt ? voll : leer, nimmt ? leer : voll, false, { griff: [true, true] });
    },
    abstellen() {
      const p = misch(P(0, -1.32, 1.3), hin(schritt.schau, 3.2), weich(s / 1.7));
      if (s < 2) korb(p);
      else beide(misch([p[0], p[1] + 0.6, p[2]], P(0, -1.2, 0.7), weich((s - 2) / 1)), 0.56);
    },
    aufnehmen() {
      const p = misch(hin(schritt.schau, 3.2), P(0, -1.32, 1.3), weich((s - 1) / 1.6));
      if (s > 0.9) korb(p);
      else beide(misch(P(0, -1.1, 0.8), [p[0], p[1] + 0.6, p[2]], weich(s / 0.9)), 0.56);
    },
    /** Das Bündel hängt über der rechten Schulter; beide Hände halten die Enden der Haut vor der Brust. */
    schultern() {
      const w = weich(s / 1.4),
        p = misch(P(0.3, -0.95, 0.8), P(0.3, -0.36 + schwank, 0.72), w);
      if (w > 0.3) m.beam(p, P(0.62, 0.05, -0.1), 0.085, '#ddd0b8', 9);
      arme(m, kamera, misch(P(-0.3, -1, 0.8), P(0.14, -0.5 + schwank, 0.8), w), p, false, { griff: [true, true] });
    },
    /** Die Sichel hoch, damit alle sie sehen; dann auf den Korb und auf das Feld */
    vorzeigen() {
      const teil = min(3, floor((s / schritt.dauer) * 4)),
        ziel = [P(-0.2, -0.1, 1.45), P(0.12, -0.2, 1.3), P(0.55, -0.62, 1.35), P(0.2, -0.3, 1.4)][teil],
        u4 = klemme(((s / schritt.dauer) * 4 - teil) * 5),
        vor = [P(0.3, -0.7, 1), P(-0.2, -0.1, 1.45), P(0.12, -0.2, 1.3), P(0.55, -0.62, 1.35)][teil],
        p = misch(vor, ziel, weich(u4));
      zeige(p, { kipp: -0.7 });
      arme(m, kamera, null, p, false, { griff: [true, true] });
    },
    /** Die Linke fasst das Büschel, die Sichel fährt dahinter und zieht her; danach hält die Linke die Halme. */
    ernten() {
      const zug = weich((u - 0.3) / 0.35),
        heim = weich((u - 0.72) / 0.28),
        halm = hin([schritt.schau[0], schritt.schau[1], schritt.schau[2] - 0.35], 1.75),
        links = misch(misch(P(-0.3, -0.8, 0.9), halm, weich(u / 0.2)), P(-0.34, -0.62, 1.15), heim),
        aus = halm.map((w, i) => w + r[i] * 0.46 + f[i] * 0.22 - (i === 1 ? 0.24 : 0)),
        her = halm.map((w, i) => w + r[i] * 0.2 - f[i] * 0.34 - (i === 1 ? 0.2 : 0)),
        p = misch(misch(misch(P(0.34, -0.62, 1.1), aus, weich(u / 0.28)), her, zug), P(0.34, -0.62, 1.1), heim);
      zeige(p, { kipp: 0.2 + 0.25 * (1 - heim) }, d + 0.5 * (1 - zug) * (1 - heim));
      if (u > 0.55) halte(m, 'garbe', [links[0], links[1] - 0.12, links[2]], d + PI / 2, { k: 0.62, kipp: 0 });
      arme(m, kamera, links, p, false, { griff: [true, true] });
    },
    /** Auf und nieder wie in der Bewegung »Schlagen« */
    schlagen() {
      const w = (((zeit / 1.1) % 1) + 1) % 1,
        hoch = w < 0.55 ? weich(w / 0.55) : 1 - weich((w - 0.55) / 0.2),
        p = P(0.12, -0.62 + 0.34 * hoch, 1.05);
      zeige(p, { kipp: 0.38 - 1 * hoch });
      arme(m, kamera, P(0, -0.66 + 0.4 * hoch, 1.24), p, false, { griff: [true, true] });
    },
    worfeln() {
      const w = (((zeit * 0.6) % 1.3) / 1.3 + 1) % 1,
        wurf = w < 0.25 ? weich(w / 0.25) : 1 - weich((w - 0.25) / 0.35),
        p = P(0, -0.6 + 0.26 * wurf, 1.18);
      zeige(p, { kipp: -0.2 * wurf });
      beide([p[0], p[1] + 0.1, p[2]], 0.42);
    },
    /** An der Stange des Abuw, die auf einen zu ragt */
    drehen() {
      const [x, y, z] = schritt.schau,
        w = s * 1.7,
        am = (k) => hin([x + 0.42 + 0.16 * k, y + 0.07 * cos(w + k * PI), z + 0.05 * sin(w + k * PI)], 1.7);
      arme(m, kamera, am(0), am(1), false, { griff: [true, true] });
    },
    /** Der Griff steht auf dem Läufer; omer.js dreht ihn im selben Takt. */
    mahlen() {
      const [x, y] = schritt.schau,
        w = s * 2.4;
      arme(m, kamera, P(-0.36, -0.86, 0.95), hin([x + 0.5 * cos(w), y + 0.5 * sin(w), stand.z + 1.18], 1.9), false, { griff: [false, true] }); // prettier-ignore
    },
    sieben() {
      const [x, y] = schritt.schau,
        am = (k) => hin([x + 0.13 * sin(zeit * 9) - k * r[0] * -0.42, y, stand.z + 2.1], 1.9);
      arme(m, kamera, am(-1), am(1), false, { griff: [true, true] });
    },
    /** Tief ins Mehl und langsam wieder herauf */
    pruefen() {
      const [x, y, z] = schritt.schau,
        ab_ = weich(s / 1.4),
        auf = weich((s - 2.8) / 1.6),
        p = misch(misch(P(0.3, -0.5, 1), hin([x, y, z - 0.02], 1.9), ab_), P(0.12, -0.24, 1.15), auf);
      arme(m, kamera, null, p, false);
    },
    ruehren() {
      const [x, y, z] = schritt.schau,
        w = zeit * 3.2;
      arme(m, kamera, hin([x, y - 0.34, z + 0.04], 1.8), hin([x + 0.15 * cos(w), y + 0.15 * sin(w), z + 0.1], 1.9), false, { griff: [true, false] }); // prettier-ignore
    },
    /** Hin und zurück, hinauf und hinab (Menachot 5:6); Takt wie in der Bewegung »Tenufa« */
    'allein-schwingen'() {
      const takt = (u * 2) % 1,
        marken = [[0, 0, 0], [0.12, 0, 0], [0.26, 0.5, 0.03], [0.4, -0.06, 0], [0.5, 0, 0], [0.65, 0.06, 0.42], [0.82, 0.06, -0.2], [1, 0, 0]], // prettier-ignore
        i = max(
          1,
          marken.findIndex(([t]) => t >= takt),
        ),
        [a, b] = [marken[i - 1], marken[i]],
        [, vor, hoch] = misch(a, b, weich((takt - a[0]) / (b[0] - a[0]))),
        p = P(0.02, -0.56, 1.2 + vor * 0.9);
      p[1] += hoch;
      zeige(p);
      beide([p[0], p[1] + 0.1, p[2]], 0.3);
    },
    // Das Ketoret herstellen: Orte und Takt wie in ketoretwerk.js
    /** Eins nach dem anderen aus seiner Schale auf die Waage */
    wiegen() {
      const i = min(GEWUERZE.length - 1, floor(s / JE_GEWUERZ)),
        w = (s / JE_GEWUERZ) % 1,
        [x, y] = WERK.tisch,
        z = WERK.tafel,
        von = hin([x - 1.35 - 0.12 * (i % 3), y - 0.3, z + 0.32]),
        nach = hin([x - 1.05, y + 0.12, z + 0.95]),
        p = misch(von, nach, weich(w * 2.6) - weich((w - 0.62) * 2.6));
      if (w > 0.1 && w < 0.5) {
        const n = [p[0], p[2], p[1] + 0.02];
        for (let k = 0; k < 7; k++) m.ellipsoid(n[0] + 0.07 * cos(k * 2.4), n[1] + 0.07 * sin(k * 2.4), n[2] + 0.05 * (k % 2), 0.045, 0.04, 0.035, k % 2 ? GEWUERZE[i].farbe : GEWUERZE[i].pulver, 6, 4, KALK); // prettier-ignore
      }
      arme(m, kamera, p, hin([x + 0.55, y + 0.35, z + 0.18]), false, { griff: [true, false] });
    },
    /** Beide Hände in der Lauge, eine Klaue zwischen den Handflächen */
    reiben() {
      const [x, y, z] = schritt.schau,
        weg = 0.13 * sin(zeit * 7),
        c = hin([x, y + 0.42, z + 0.28 + 0.03 * sin(zeit * 1.3)]);
      halte(m, 'klaue', [c[0], c[1] + 0.03, c[2]], d + weg);
      arme(m, kamera, c.map((q, i) => q - r[i] * 0.1 + f[i] * weg), c.map((q, i) => q + r[i] * 0.1 - f[i] * weg), false, { griff: [true, true] }); // prettier-ignore
    },
    /** Der Stößel folgt demselben Takt wie die Bewegung »Stossen« (figuren.mjs) */
    stossen() {
      const [x, y] = WERK.moerser,
        w = (((zeit / 1.6) % 1) + 1) % 1,
        hub = w < 0.62 ? weich((w - 0.12) / 0.48) : 1 - weich((w - 0.68) / 0.17),
        unten = WERK.rand - 0.12 + 0.62 * hub,
        an = weich(s / 0.8),
        c = [x + 0.05 * sin(zeit * 1.1), unten, y + 0.08];
      halte(m, 'stoessel', c, d);
      arme(m, kamera, misch(P(-0.34, -0.75, 1), [c[0] - r[0] * 0.03, c[1] + 1.02, c[2] + 0.07], an), misch(P(0.34, -0.75, 1), [c[0] + r[0] * 0.03, c[1] + 0.8, c[2] + 0.07], an), false, { griff: [true, true], senkt: 0.1, weitet: 0.42 }); // prettier-ignore
    },
    /** Mit beiden Händen von außen nach innen */
    mischen() {
      const [x, y, z] = schritt.schau,
        kreis = (k) => hin([x - k * r[0] * -1 * (0.34 + 0.22 * cos(zeit * 2.2)), y + 0.3 + 0.2 * sin(zeit * 2.2 + (k > 0 ? 0 : 0.6)), z + 0.24], 1.95); // prettier-ignore
      arme(m, kamera, kreis(-1), kreis(1), false);
    },
    /** Erst das Salz, dann zwei Kräuter, jedes eine Handvoll */
    zugeben() {
      const n = min(2, floor((s / 9) * 3)),
        w = (s / 3) % 1,
        [x, y, z] = schritt.schau,
        von = hin([x + 1.35, y + 0.15, z + 0.35], 1.9),
        ueber = hin([x + 0.15 * sin(zeit * 4), y + 0.25, z + 0.72], 1.8),
        p = s > 9 ? P(0.34, -0.75, 1) : misch(von, ueber, weich((w - 0.1) * 3.2) - weich((w - 0.85) * 6)),
        farbe = ['#fbf9f2', '#6d7c46', '#b8a68a'][n];
      if (s < 9 && w > 0.08 && w < 0.72) halte(m, n ? 'kraut' : 'salz', [p[0], p[1] + 0.05, p[2]], d);
      if (s < 9 && w > 0.42 && w < 0.85)
        for (let i = 0; i < 16; i++) {
          const q = (zeit * 1.7 + i / 16) % 1;
          m.ellipsoid(p[0] + 0.08 * sin(i * 4), p[2] + 0.08 * cos(i * 3), p[1] - 0.05 - 0.4 * q * q, 0.013, 0.013, 0.011, farbe, 4, 3); // prettier-ignore
        }
      arme(m, kamera, null, p, false, { griff: [true, true] });
    },
    /** Beide Hände voll, vom Trog ins Gefäß */
    umlegen() {
      const w = (s / 2.4) % 1,
        klein = s > 7.4,
        [x, y, z] = schritt.schau,
        von = hin([x + 1.35, y + 0.3, z + 0.12], 1.9),
        nach = hin([x + (klein ? 0.72 : -0.32), y + 0.05, z + (klein ? 0.35 : 0.72)], 1.8),
        p = misch(von, nach, weich((w - 0.12) * 2.4) - weich((w - 0.8) * 5));
      if (w > 0.1 && w < 0.66) halte(m, 'gestossen', [p[0], p[1] + 0.05, p[2]], d);
      beide(p, 0.1, w > 0.1 && w < 0.6);
    },
    /** Erst flach auseinander, dann zum Haufen zusammen */
    verteilen() {
      const [x, y, z] = schritt.schau,
        haeuft = s > 8.2,
        w = 0.5 + 0.5 * sin(zeit * 2.4),
        breit = haeuft ? 0.95 - 0.5 * w : 0.3 + 0.65 * w,
        hand = (k) => hin([x + k * breit, y + 0.35 + 0.12 * cos(zeit * 2.4), z + (haeuft ? 0.22 : 0.1)], 2.05);
      arme(m, kamera, hand(-1), hand(1), false);
    },
    /** Die Linke greift von Sprosse zu Sprosse, die Rechte trägt den Krug (Sukka 52b) */
    klettern() {
      const paar = (2 * LEITER.hoch) / LEITER.sprossen,
        n = (stand.z - HOEHE.nashim) / paar,
        weiter = weich((n - Math.floor(n) - 0.7) / 0.3),
        [f, y] = [0.62, HOEHE.nashim + (Math.floor(n) + weiter) * paar + paar * 1.75],
        am = [stand.x + sin(d) * f - r[0] * 0.3, y, stand.y + cos(d) * f - r[2] * 0.3],
        krug = P(0.36, -0.7 + schwank, 0.85);
      zeige(krug);
      arme(m, kamera, am, [krug[0], krug[1] + 0.1, krug[2]], false, { griff: [true, true] });
    },
    /** Den Docht aus abgetragenen Gürteln der Kohanim in das Öl legen (Sukka 5:3) */
    docht() {
      const w = weich(s / 2.2),
        fort = weich((s - 4) / 1.4),
        p = misch(
          P(0.18, -0.6, 1),
          hin(
            schritt.schau.map((v, i) => v + (i === 2 ? 0.5 : 0)),
            3.4,
          ),
          w,
        );
      if (s < 4) m.beam([p[0], p[1] - 0.34, p[2]], [p[0], p[1] + 0.05, p[2]], 0.035, '#e9e2cf', 6);
      arme(m, kamera, null, misch(p, P(0.4, -1, 0.7), fort), false, { griff: [true, true] });
    },
    /** Den Deckel vom Boden nehmen und auf das goldene Fass legen; ihn selbst zeichnet sukkot.js */
    deckel() {
      const [x, y, z] = deckelort(s),
        w = weich(s / 0.7),
        weg = weich((s - 3.3) / 1.2),
        am = (k) => misch(misch(P(k * 0.3, -1, 0.8), [x + r[0] * k * 0.44, z + 0.08, y + r[2] * k * 0.44], w), P(k * 0.4, -1.1, 0.6), weg); // prettier-ignore
      arme(m, kamera, am(-1), am(1), false);
    },
    zeigen() {
      const w = weich(s / 0.8);
      arme(m, kamera, null, misch(P(0.3, -1, 0.8), P(0.2, -0.24, 1.35), w), false, { zeigt: [false, true] });
    },
    niederwerfen() {
      const w = weich(min(s / 1.6, (schritt.dauer - s) / 2)),
        vorn = (k) => P(k * 0.42, -0.42 - 0.5 * (1 - w), 1.1);
      if (w > 0.05) arme(m, kamera, vorn(-1), vorn(1), false);
    },
    /** Im Mikdasch über dem Kopf (Tamid 7:2) */
    segnen() {
      const w = weich(s / 1.5),
        hand = (k) => misch(P(k * 0.35, -0.9, 0.8), [auge[0] + r[0] * k * 0.2 + sin(d) * 1.15, auge[1] + 0.42, auge[2] + r[2] * k * 0.2 + cos(d) * 1.15], w); // prettier-ignore
      arme(m, kamera, hand(-1), hand(1), false);
    },
    /** Das Tuch hoch und hin und her (Tamid 7:3) */
    schwenken() {
      if (formen[0] !== 'sudar') return trage();
      const hoch = weich(s / 0.8) * (1 - weich((v - 0.85) / 0.15)),
        w = hoch * sin(s * 5.2),
        q = P(0.3 + 0.3 * w, -0.36 + 0.34 * hoch - 0.06 * w * w, 1.2);
      zeige(q, { roll: 0.75 * hoch * sin(s * 5.2 - 0.7), kipp: 0.15 * hoch * sin(s * 5.2 - 1.2) });
      arme(m, kamera, null, q, false, { griff: [true, true] });
    },
    blasen() {
      const w = weich(min(s / 0.7, (schritt.dauer - s) / 0.7)),
        p = misch(P(0.3, -0.5, 0.9), P(0.02, -0.24, 0.35), w);
      zeige(p, { kipp: -0.5 + 0.56 * w });
      arme(m, kamera, misch(P(-0.3, -1, 0.8), P(-0.03, -0.32, 0.72), w), misch(P(0.3, -0.52, 1), P(0.06, -0.36, 1), w), false, { griff: [true, true] }); // prettier-ignore
    },
  };
  /** Ausholen über die Schulter und werfen: Bei »los« verlässt es die Hand, danach sinkt sie wieder. */
  function wurfarm(halt, wendet, los, seite = 0.3) {
    const auf = misch(halt, P(seite + 0.05, 0.02, 0.75), weich((s - wendet - 0.2) / (los - wendet - 0.35)));
    return misch(misch(auf, P(seite, 0.16, 1.5), weich((s - los + 0.12) / 0.24)), P(0.34, -0.75, 1), weich((s - los - 0.5) / 0.8)); // prettier-ignore
  }
  /** Salzkörner auf das, was man in der Hand hält (Wajikra 2:13) */
  function salzt(p, breit) {
    for (let i = 0; i < 12; i++) {
      const w = (zeit * 1.5 + i / 12) % 1;
      m.ellipsoid(p[0] + breit * sin(i * 4), p[2] + breit * cos(i * 3), p[1] + 0.42 - 0.3 * w * w, 0.012, 0.012, 0.012, '#ffffff', 4, 3); // prettier-ignore
    }
  }
  function salze() {
    const [x, y, z] = schritt.schau,
      p = P(0.2 + 0.08 * sin(zeit * 6), -0.25, 1.4);
    arme(m, kamera, null, p, false, { griff: [true, true] });
    for (let i = 0; i < 16; i++) {
      const w = (zeit * 1.6 + i / 16) % 1,
        [a, h, b] = misch([p[0], p[1] - 0.1, p[2]], [x + 0.25 * sin(i * 4), z, y + 0.25 * cos(i * 3)], w);
      m.ellipsoid(a, b, h, 0.014, 0.014, 0.014, '#ffffff', 4, 3);
    }
  }
  (TAT[art] ?? trage)();
}
/** Die Glut auf dem goldenen Altar: erst ein Haufen, dann eine ebene Schicht; darauf das Ketoret, von hinten nach vorn */
export function glutschicht(m, [x, y, z], eben, belegt) {
  const breit = 0.18 + 0.2 * eben;
  for (let i = 0; i < 46; i++) {
    const a = i * 2.4,
      w = Math.sqrt((i + 0.5) / 46),
      px = cos(a) * w * breit,
      py = sin(a) * w * breit,
      hoch = 0.2 * (1 - eben) * (1 - w),
      // man steht im Osten: hinten ist Westen (−x)
      bedeckt = belegt > 0 && (px + breit) / (2 * breit) < belegt;
    m.ellipsoid(x + px, y + py, z + 0.1 + hoch, 0.05, 0.05, 0.035, bedeckt ? (i % 2 ? '#7a4a2a' : '#94613a') : ['#4a3a34', '#d9501c', '#f08a2c'][i % 3], 5, 4, bedeckt || !(i % 3) ? 0 : LEUCHT); // prettier-ignore
  }
}
