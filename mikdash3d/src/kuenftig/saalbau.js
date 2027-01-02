// Der Saal der Synagoge als Szene. Maße, Plätze und der Gang der Lesung stehen in saal.js; hier wird daraus Form und Farbe.
// Einrichtung nach dem Projekt Azara (moriahise.github.io/azara), neu gebaut. Die 71 Bilder von dort hängen nur in
// der Synagoge am Berg (ratbau.js). Achsen wie überall: x rechts, y zur Rückwand, h hoch; die Himmelsrichtung steckt nur im Stand der Sonne.
import * as THREE from 'three';
import { Form, farbe } from './formen.js';
import { hebestoff } from './hebestoff.js';
import { baueRat } from './ratbau.js';
import { AELTESTE, ARON, BIMA, DAUER, EMPORE, FENSTER, SAAL, SAEULEN, SITZE, TISCH, TREPPE, erzeugeLesung, frei, gezeigt, lageVon, leute, sonneIm, stand } from './saal.js'; // prettier-ignore
import { ABSATZ, TERUMA } from './teruma.js';

const { PI, abs, cos, floor, max, min, sin } = Math;
const weich = (u) => ((u = max(0, min(1, u))), u * u * (3 - 2 * u));
const wuerfel = (saat) => () => ((saat = (saat * 16807) % 2147483647) - 1) / 2147483646;
const SCHRIFT = '"Noto Serif Hebrew", "Frank Ruhl Libre", "Times New Roman", serif';
// prettier-ignore
const [HOLZ, DUNKEL, GOLD, STEIN, HELL, BLAU, SAMT, CREME, HAUT, TUCH, SILBER, PERGAMENT] =
  ['#8a5f3b', '#4a3222', '#c9a24a', '#e3d6b8', '#f1e8d2', '#1f4a5c', '#163a47', '#f4eedd', '#c99a74', '#f2ecdc', '#cfd3d6', '#eadcb4'].map(farbe);
const KLEIDER = ['#e9e2cf', '#8b6f4e', '#3f5a7d', '#f3efe4', '#6d7f5b', '#7d4b42', '#cbb58a', '#54627a', '#4b4a48'].map((c) => new THREE.Color(c)); // prettier-ignore

// ---------- Gemalte Stoffe ----------
function blatt(b, h, male) {
  const c = Object.assign(document.createElement('canvas'), { width: b, height: h });
  male(c.getContext('2d'), b, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
const wiederholt = (t, a, b = a) => ((t.wrapS = t.wrapT = THREE.RepeatWrapping), t.repeat.set(a, b), t);
/** Vier Platten, hell und dunkel im Wechsel */
const bodenbild = () =>
  blatt(512, 512, (g, n) => {
    const z = wuerfel(5);
    for (let i = 0; i < 4; i++) {
      const [x, y] = [(i % 2) * 256, floor(i / 2) * 256];
      g.fillStyle = (i % 2) ^ floor(i / 2) ? '#c6b593' : '#e9dec4';
      g.fillRect(x, y, 256, 256);
      for (let k = 0; k < 26; k++) {
        g.strokeStyle = `rgba(${z() < 0.5 ? '120,95,60' : '255,252,240'},${0.05 + z() * 0.12})`;
        g.lineWidth = 1 + z() * 5;
        g.beginPath();
        let [a, b] = [x + z() * 256, y + z() * 256];
        g.moveTo(a, b);
        for (let s = 0; s < 4; s++) g.lineTo((a = max(x, min(x + 256, a + (z() - 0.3) * 90))), (b = max(y, min(y + 256, b + (z() - 0.5) * 60)))); // prettier-ignore
        g.stroke();
      }
      g.strokeStyle = 'rgba(96,78,50,.55)';
      g.lineWidth = 3;
      g.strokeRect(x, y, n / 2, n / 2);
    }
  });
/** Behauener Stein in Lagen, hell verfugt */
const steinbild = () =>
  blatt(512, 512, (g, n) => {
    const z = wuerfel(29);
    g.fillStyle = '#efe5cd';
    g.fillRect(0, 0, n, n);
    for (let r = 0; r < 8; r++)
      for (let i = -1; i < 4; i++) {
        g.fillStyle = `rgba(${z() < 0.5 ? '190,162,116' : '255,252,242'},${0.05 + z() * 0.13})`;
        g.fillRect(i * 128 + (r % 2 ? 64 : 0) + 2, r * 64 + 2, 124, 60);
      }
    for (let i = 0; i < 5000; i++) {
      g.fillStyle = `rgba(110,85,50,${z() * 0.09})`;
      g.fillRect(z() * n, z() * n, 2, 2);
    }
  });
/** Die Parochet, eine Hälfte: seite −1 = links */
const vorhangbild = (seite) =>
  blatt(512, 1280, (g, b, h) => {
    g.translate(seite < 0 ? 0 : -b, 0); // gemalt wird das ganze Tuch, 1024 breit
    g.fillStyle = '#1b4354';
    g.fillRect(0, 0, 1024, h);
    for (let x = 0; x < 1024; x += 4) {
      g.fillStyle = x % 8 ? 'rgba(70,120,140,.16)' : 'rgba(4,20,28,.2)';
      g.fillRect(x, 0, 2, h);
    }
    g.strokeStyle = g.fillStyle = '#d9bb78';
    g.lineWidth = 10;
    g.strokeRect(34, 30, 956, h - 60);
    g.lineWidth = 3;
    g.strokeRect(58, 54, 908, h - 108);
    // Die Krone der Tora
    g.beginPath();
    for (const [i, p] of [[352, 470], [326, 300], [418, 372], [462, 262], [512, 350], [562, 262], [606, 372], [698, 300], [672, 470]].entries()) g[i ? 'lineTo' : 'moveTo'](...p); // prettier-ignore
    g.closePath();
    g.fill();
    for (const [x, y] of [[326, 288], [462, 250], [562, 250], [698, 288], [512, 338]]) (g.beginPath(), g.arc(x, y, 15, 0, 7), g.fill()); // prettier-ignore
    g.fillRect(346, 486, 332, 22);
    g.font = `700 118px ${SCHRIFT}`;
    g.textAlign = 'center';
    g.fillText('כתר תורה', 512, 660);
    // Granatäpfel und Ranken an den Rändern
    for (const x of [112, 912])
      for (let y = 150; y < h - 120; y += 120) {
        g.beginPath();
        g.arc(x, y, 20, 0, 7);
        g.fill();
        g.fillRect(x - 8, y - 34, 16, 14);
        g.beginPath();
        g.moveTo(x, y + 22);
        g.quadraticCurveTo(x + 26, y + 56, x, y + 86);
        g.stroke();
      }
    for (let x = 180; x < 860; x += 84) {
      g.beginPath();
      g.arc(x, h - 190, 24, Math.PI, 0);
      g.stroke();
    }
  });
const tafel = (text, px, b, h, ton, grund) =>
  blatt(b, h, (g) => {
    g.fillStyle = grund;
    g.fillRect(0, 0, b, h);
    g.fillStyle = ton;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.direction = 'rtl';
    text.forEach((t, i) => {
      g.font = `700 ${px[i]}px ${SCHRIFT}`;
      g.fillText(t, b / 2, (h * (i + 0.5)) / text.length + 4);
    });
  });
const sternbild = () =>
  blatt(512, 512, (g, n) => {
    const z = wuerfel(77);
    g.fillStyle = '#2f6181';
    g.fillRect(0, 0, n, n);
    g.fillStyle = '#e8cf8d';
    for (let i = 0; i < 60; i++) (g.beginPath(), g.arc(z() * n, z() * n, 1.5 + z() * 3, 0, 7), g.fill());
  });
const buecherbild = () =>
  blatt(1024, 512, (g, b, h) => {
    const z = wuerfel(41);
    g.fillStyle = '#2c1d13';
    g.fillRect(0, 0, b, h);
    for (let r = 0; r < 4; r++) {
      const unten = (r + 1) * 128 - 8;
      for (let x = 4; x < b - 8;) {
        const w = 12 + z() * 16,
          k = 78 + z() * 32;
        g.fillStyle = ['#5b2f26', '#26433f', '#2b3a5a', '#6b4b22', '#3d2a3e', '#7a6a45'][floor(z() * 6)];
        g.fillRect(x, unten - k, w - 1, k);
        g.fillStyle = '#cfae66';
        for (const q of [0.16, 0.24, 0.78]) g.fillRect(x + 1, unten - k * (1 - q), w - 3, 2);
        x += w;
      }
      g.fillStyle = '#8a5f3b';
      g.fillRect(0, unten, b, 8);
    }
  });
/** Drei Spalten der Rolle (Soferim 14:14). → { bild, ort(vers) → [Spalte, Zeile] }; Zeilen laufen von rechts nach links */
function rollenbild() {
  const [B, H, ZEILEN, RAND, LUECKE] = [2048, 1024, 26, 70, 90],
    breit = (B - 2 * RAND - 2 * LUECKE) / 3,
    hoch = (H - 120) / ZEILEN,
    anfang = {};
  let ende;
  const bild = blatt(B, H, (g) => {
    g.fillStyle = '#eee2bf';
    g.fillRect(0, 0, B, H);
    const z = wuerfel(13);
    for (let i = 0; i < 9000; i++) {
      g.fillStyle = `rgba(140,105,50,${z() * 0.08})`;
      g.fillRect(z() * B, z() * H, 3, 2);
    }
    g.strokeStyle = 'rgba(120,90,45,.22)';
    for (let s = 0; s < 3; s++)
      for (let i = 1; i <= ZEILEN; i++) {
        const x = B - RAND - s * (breit + LUECKE);
        (g.beginPath(), g.moveTo(x - breit, 44 + i * hoch), g.lineTo(x, 44 + i * hoch), g.stroke());
      }
    g.fillStyle = '#1b1510';
    g.textAlign = 'right';
    g.direction = 'rtl';
    // So groß, dass der Abschnitt die drei Spalten füllt
    const setze = (px, male) => {
      g.font = `600 ${px}px ${SCHRIFT}`;
      const leer = g.measureText(' ').width;
      let [zeile, x] = [0, 0];
      const rechts = () => B - RAND - floor(zeile / ZEILEN) * (breit + LUECKE);
      TERUMA.forEach((vers, i) => {
        if (male) anfang[i + 2] = [zeile, x / breit];
        for (const wort of vers.split(' ')) {
          const w = g.measureText(wort).width;
          if (x + w > breit) ((x = 0), zeile++);
          if (male) g.fillText(wort, rechts() - x, 38 + ((zeile % ZEILEN) + 1) * hoch);
          x += w + leer;
        }
        const a = ABSATZ[i + 2];
        if (a === 's') x += leer * 9;
        if (a === 'p') ((x = 0), zeile++);
        if (x > breit) ((x = 0), zeile++);
      });
      return [zeile, x / breit];
    };
    let px = 44;
    while (setze(px)[0] >= ZEILEN * 3) px -= 0.5;
    ende = setze(px, true);
  });
  /** Stelle im Bild (0 bis 1, von links und von oben), u = wie weit vom Vers a bis zum Ende des Verses b */
  const stelle = (a, b, u) => {
    const [p, q] = [anfang[a], anfang[b + 1] ?? ende].map(([z, x]) => z + min(0.999, x)),
      s = p + (q - p) * u,
      zeile = floor(s);
    return [(B - RAND - floor(zeile / ZEILEN) * (breit + LUECKE) - (s - zeile) * breit) / B, (38 + ((zeile % ZEILEN) + 0.8) * hoch) / H]; // prettier-ignore
  };
  return { bild, stelle };
}

// ---------- Formen ----------
/** Wand mit Öffnungen: u längs, h hoch. Öffnung { u, halb, h0, h1 } mit Bogen; h0 ≤ unten heißt: bis zum Boden offen */
function bogenwand(u0, u1, unten, oben, dick, oeffnungen) {
  const bogen = (s, { u, halb, h0, h1 }) => {
    const k = h1 - halb;
    s.lineTo(u - halb, h0);
    s.lineTo(u - halb, k);
    s.absarc(u, k, halb, PI, 0, true);
    s.lineTo(u + halb, h0);
  };
  const form = new THREE.Shape();
  form.moveTo(u0, unten);
  for (const o of oeffnungen.filter((q) => q.h0 <= unten).sort((a, b) => a.u - b.u)) bogen(form, { ...o, h0: unten });
  form.lineTo(u1, unten);
  form.lineTo(u1, oben);
  form.lineTo(u0, oben);
  form.closePath();
  for (const o of oeffnungen.filter((q) => q.h0 > unten)) {
    const loch = new THREE.Path();
    loch.moveTo(o.u + o.halb, o.h0);
    bogen(loch, o);
    loch.closePath();
    form.holes.push(loch);
  }
  return new THREE.ExtrudeGeometry(form, { depth: dick, bevelEnabled: false, curveSegments: 10 });
}
/** quer: Die Wand läuft nach hinten statt nach rechts; ab = ihre vordere Kante */
const setze = (g, quer, ab, dick) => (quer ? g.rotateY(-PI / 2).translate(ab + dick, 0, 0) : g.translate(0, 0, ab));
/** Quader mit Unterseite */
function kiste(f, x0, x1, y0, y1, h0, h1, c, dach = c) {
  f.quader({ x: (x0 + x1) / 2, y: (y0 + y1) / 2, l: x1 - x0, t: y1 - y0 }, h0, h1, c, { dach });
  f.viereck([x0, y0, h0], [x1, y0, h0], [x1, y1, h0], [x0, y1, h0], c);
}
function stuhlform() {
  const [holz, samt] = [new Form(), new Form()];
  for (const x of [-0.82, 0.82]) {
    for (const y of [-0.72, 0.8]) kiste(holz, x - 0.07, x + 0.07, y - 0.07, y + 0.07, 0, y > 0 ? 2.25 : 1.45, HOLZ);
    kiste(holz, x - 0.1, x + 0.1, -0.8, 0.85, 1.45, 1.57, HOLZ);
  }
  kiste(holz, -0.82, 0.82, -0.75, 0.8, 0.68, 0.84, HOLZ);
  kiste(holz, -0.82, 0.82, 0.74, 0.88, 0.84, 2.4, HOLZ);
  kiste(holz, -0.9, 0.9, 0.7, 0.92, 2.4, 2.52, GOLD);
  kiste(samt, -0.72, 0.72, -0.7, 0.72, 0.84, 0.98, BLAU);
  kiste(samt, -0.62, 0.62, 0.66, 0.74, 1.1, 2.26, BLAU);
  return [holz.fertig(), samt.fertig()];
}
/** Ein Mensch, Blick nach +x, in drei Teilen: Kleid (wird gefärbt), Haut und Kopftuch, Tallit */
function figur(sitzt, oben) {
  const [kleid, kopf, tallit] = [new Form(), new Form(), new Form()],
    w = [1, 1, 1],
    H = sitzt ? 0.95 : 1.7, // Hüfte
    s = H + 1.25;
  if (sitzt) {
    kleid.walze([0.72, 0, 0.06], [0.68, 0, 1], 0.46, 0.4, w, 10);
    for (const q of [-1, 1]) kleid.walze([0, q * 0.2, 1.05], [0.78, q * 0.2, 1.05], 0.26, 0.24, w, 8);
  } else {
    kleid.walze([0, 0, 0.06], [0, 0, H], 0.6, 0.45, w, 12);
    for (const q of [-1, 1]) kopf.kugel([0.3, q * 0.2, 0.08], 0.2, DUNKEL, 6);
  }
  kleid.walze([0, 0, H - 0.1], [0, 0, s - 0.2], 0.45, 0.5, w, 12);
  kleid.walze([0, 0, s - 0.2], [0, 0, s + 0.05], 0.5, 0.17, w, 12);
  for (const q of [-1, 1]) {
    const [ell, hand] = [[0.22, q * 0.56, s - 0.85], [0.68, q * 0.2, s - 0.72]]; // prettier-ignore
    kleid.walze([0, q * 0.48, s - 0.2], ell, 0.18, 0.15, w, 8);
    kleid.walze(ell, hand, 0.15, 0.12, w, 8);
    kopf.kugel([0.74, q * 0.17, s - 0.7], 0.11, HAUT, 6);
  }
  // Ein offenes Buch in den Händen
  kopf.viereck([0.72, 0, s - 0.68], [0.66, -0.36, s - 0.6], [1, -0.36, s - 0.5], [1.06, 0, s - 0.58], CREME);
  kopf.viereck([0.66, 0.36, s - 0.6], [0.72, 0, s - 0.68], [1.06, 0, s - 0.58], [1, 0.36, s - 0.5], CREME);
  kopf.walze([0, 0, s], [0, 0, s + 0.2], 0.14, 0.14, HAUT, 8);
  kopf.kugel([0.04, 0, s + 0.38], 0.29, HAUT, 10);
  if (oben) {
    kopf.kugel([-0.05, 0, s + 0.43], 0.34, farbe('#b9c4cf'), 10);
    kopf.walze([-0.06, 0, s - 0.05], [-0.06, 0, s + 0.4], 0.38, 0.3, farbe('#b9c4cf'), 10, false);
  } else {
    kopf.kugel([-0.02, 0, s + 0.48], 0.3, TUCH, 10);
    // Der Tallit liegt um Schultern und Rücken, vorn offen; Streifen in Blau
    const band = (h0, h1, r0, r1, c) => {
      for (let i = 0; i < 14; i++) {
        const [a, b] = [i, i + 1].map((k) => 0.5 + (k / 14) * (2 * PI - 1)),
          p = (v, r, h) => [cos(v) * r * 0.95, sin(v) * r * 1.16, h];
        tallit.viereck(p(a, r0, h0), p(b, r0, h0), p(b, r1, h1), p(a, r1, h1), c);
      }
    };
    band(s - 1.05, s - 0.2, 0.57, 0.55, CREME);
    band(s - 0.2, s + 0.1, 0.55, 0.26, CREME);
    for (const h of [0.95, 0.87, 0.76]) band(s - h, s - h + 0.045, 0.575, 0.575, BLAU);
  }
  return [kleid, kopf, tallit].map((f) => f.fertig());
}
/** Die Rolle im Mantel, aufrecht, Mitte unten im Nullpunkt. → [Samt und Stickerei, Stäbe und Schmuck] */
function mantelform() {
  const [samt, schmuck] = [new Form(), new Form()],
    N = 28,
    p = (i, h, d = 0) => [(0.5 + d) * cos((i / N) * 2 * PI), (0.31 + d) * sin((i / N) * 2 * PI), h],
    n = (i) => new THREE.Vector3(0.31 * cos((i / N) * 2 * PI), 0, 0.5 * sin((i / N) * 2 * PI)).normalize().toArray(),
    reif = (h0, h1, c, d = 0) => {
      for (let i = 0; i < N; i++) samt.viereck(p(i + 1, h0, d), p(i, h0, d), p(i, h1, d), p(i + 1, h1, d), c, undefined, [n(i + 1), n(i), n(i), n(i + 1)]); // prettier-ignore
    };
  reif(0.3, 1.75, SAMT);
  for (const h of [0.34, 0.44, 1.64]) reif(h, h + 0.045, GOLD, 0.008);
  for (let i = 0; i < N; i++) samt.dreieck([0, 0, 1.78], p(i, 1.75), p(i + 1, 1.75), SAMT, [0, 1, 0]);
  // Die Krone der Tora, gestickt: ein Band mit fünf Zacken
  const auf = (x, h) => [x, 0.318 * Math.sqrt(1 - (x / 0.508) ** 2), h];
  for (let i = 0; i < 5; i++) {
    const [a, b] = [-0.2 + i * 0.08, -0.12 + i * 0.08];
    for (const [h0, h1] of [[0.9, 0.95], [0.97, 1.08]]) samt.viereck(auf(a, h0), auf(b, h0), auf(b, h1), auf(a, h1), GOLD); // prettier-ignore
    samt.dreieck(auf(a, 1.08), auf(b, 1.08), auf((a + b) / 2, i % 2 ? 1.2 : 1.28), GOLD, [0, 0, 1]);
  }
  for (const x of [-0.2, 0.2]) {
    schmuck.walze([x, 0, 0], [x, 0, 0.3], 0.05, 0.05, HOLZ, 10);
    schmuck.walze([x, 0, 1.75], [x, 0, 2.02], 0.05, 0.05, HOLZ, 10);
    schmuck.walze([x, 0, 2.02], [x, 0, 2.14], 0.07, 0.13, SILBER, 16);
    schmuck.kugel([x, 0, 2.25], 0.12, SILBER, 16);
    schmuck.walze([x, 0, 2.36], [x, 0, 2.46], 0.03, 0.01, GOLD, 8);
  }
  return [samt.fertig(), schmuck.fertig()];
}
/** Die offene Rolle: drei Spalten zwischen den zwei Stäben, aufrecht, Blick nach +y; Mitte im Nullpunkt */
const OFFEN = { b: 3, h: 1.5 };
function stabform() {
  const f = new Form();
  for (const s of [-1, 1]) {
    const x = s * (OFFEN.b / 2 + 0.16);
    f.walze([x, -0.06, -OFFEN.h / 2], [x, -0.06, OFFEN.h / 2], 0.2, 0.2, PERGAMENT, 14);
    for (const q of [-1, 1]) {
      f.walze([x, -0.06, (q * OFFEN.h) / 2], [x, -0.06, q * (OFFEN.h / 2 + 0.07)], 0.27, 0.27, HOLZ, 14);
      f.walze([x, -0.06, (q * OFFEN.h) / 2], [x, -0.06, q * (OFFEN.h / 2 + 0.42)], 0.06, 0.06, HOLZ, 8);
    }
  }
  return f.fertig();
}

/**
 * Baut den Saal für einen Ort. ort = { id, lage }; aus der Szene kommen Stoffe, Wände der Häuser und die Kamera.
 * Gibt dieselbe Schnittstelle zurück wie baueOrt, dazu lesung.
 */
export function baueSaal(lage, { bezug, stoff, waende, holztextur, kamera, geher, klein, ruhig }) {
  const gruppe = new THREE.Group(),
    weg = [],
    merke = (x) => (weg.push(x), x),
    belag = (art, o) => merke(hebestoff(bezug, art, o)),
    lambert = (o) => merke(new THREE.MeshLambertMaterial(o)),
    netz = (form, st, { wirft = true, in: wo = gruppe } = {}) => {
      const n = new THREE.Mesh(merke(form), st);
      n.castShadow = wirft;
      n.receiveShadow = true;
      wo.add(n);
      return n;
    },
    bild = (t) => merke(t),
    glatt = merke(stoff()),
    beid = merke(stoff({ side: THREE.DoubleSide }));
  // Holz mit Maserung: Die Textur folgt dem Ort im Raum, keine Form braucht eigene Bildpunkte
  const maserung = (m) => {
    m.onBeforeCompile = (p) => {
      p.uniforms.holz = { value: holztextur };
      p.vertexShader = p.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO; varying vec3 vN;').replace('#include <begin_vertex>', `#include <begin_vertex>
        vO = position; vN = normal;
        #ifdef USE_INSTANCING
          vO += instanceMatrix[3].xyz * 1.37;
        #endif`); // prettier-ignore
      p.fragmentShader = p.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D holz; varying vec3 vO; varying vec3 vN;').replace('#include <color_fragment>', `#include <color_fragment>
        vec3 b = abs(vN);
        vec2 w = b.y > max(b.x, b.z) ? vO.xz : b.x > b.z ? vO.yz : vO.yx;
        diffuseColor.rgb *= texture2D(holz, w * 0.16).rgb * 1.25;`); // prettier-ignore
    };
    m.customProgramCacheKey = () => 'saalholz';
    return m;
  };
  const holz = bezug ? belag('werk') : maserung(merke(stoff())),
    gold = bezug ? belag('beschlag') : merke(new THREE.MeshPhongMaterial({ vertexColors: true, specular: '#ffe9ad', shininess: 50 })),
    wand = bezug ? belag('wand', { color: '#efe5cd' }) : lambert({ map: bild(wiederholt(steinbild(), 1 / 13)) }),
    { x: X, y: Y, wand: W, decke: D, laterne: LA, tor } = SAAL;

  // ---------- Hülle ----------
  const torseite = lage.tor === 'seite' ? 'ost' : 'sued',
    oeffnung = { u: 0, halb: tor.halb, h0: 0, h1: tor.h },
    fenster = (w) => FENSTER.filter((f) => f.wand === w).map((f) => (f.h0 > 20 && torseite !== 'ost' ? { ...f, h0: 14.5 } : f)); // prettier-ignore
  for (const [art, quer, ab] of [
    ['west', true, -X - W],
    ['ost', true, X],
    ['sued', false, Y],
  ]) {
    const l = quer ? Y + W : X;
    netz(setze(bogenwand(-l, l, 0, D + 1, W, [...fenster(art), ...(art === torseite ? [oeffnung] : [])]), quer, ab, W), wand); // prettier-ignore
  }
  // Die Wand des Aron: dahinter der Schrein
  netz(setze(bogenwand(-X, X, 0, D + 1, W, [{ u: 0, halb: ARON.halb, h0: ARON.h, h1: ARON.h + ARON.hoch + 2.2 }]), false, -Y - W, W), wand); // prettier-ignore
  const boden = new THREE.PlaneGeometry(2 * (X + W), 2 * (Y + W)).rotateX(-PI / 2),
    uv = boden.attributes.uv,
    po = boden.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, po.getX(i) / 5.5, po.getZ(i) / 5.5);
  const bodenkarte = bild(wiederholt(bodenbild(), 1));
  netz(boden, bezug ? belag('saal', { map: bodenkarte }) : merke(new THREE.MeshPhongMaterial({ map: bodenkarte, specular: '#3a3327', shininess: 22 })), { wirft: false }); // prettier-ignore

  // Empore, Pfeiler und Bögen
  const E = EMPORE,
    steinern = new Form(),
    T = TREPPE;
  const platte = (x0, x1, y0, y1) => kiste(steinern, x0, x1, y0, y1, E.h - 0.9, E.h, HELL, STEIN);
  platte(-X, -E.x, E.vorn, Y);
  platte(-E.x, E.x, E.y, Y);
  platte(E.x, T.x0, E.vorn, Y);
  platte(T.x0, X, E.vorn, T.loch);
  platte(T.x0, X, T.y1, Y);
  for (const s of [-1, 1]) {
    const ab = s < 0 ? -E.x - 0.5 : E.x - 0.5;
    const joche = [-12, 0, 12];
    netz(setze(bogenwand(-19, E.y + 0.5, 0, E.h - 0.9, 1, [...joche, 20.6].map((u) => ({ u, halb: u > 20 ? 1.3 : 5.2, h0: 0, h1: 11.4 }))), true, ab, 1), wand); // prettier-ignore
    netz(setze(bogenwand(E.vorn, Y, E.h, D, 0.8, [...joche, 23].map((u) => ({ u, halb: u > 20 ? 4.2 : 5.3, h0: E.h, h1: 32 }))), true, ab + 0.1, 0.8), wand); // prettier-ignore
  }
  netz(setze(bogenwand(-E.x, E.x, 0, E.h - 0.9, 1, [-10.4, 0, 10.4].map((u) => ({ u, halb: u ? 4.2 : 4.8, h0: 0, h1: 11.4 }))), false, E.y - 0.5, 1), wand); // prettier-ignore
  for (const [x, y] of SAEULEN) {
    steinern.walze([x, y, 0], [x, y, 0.5], 1.05, 1, STEIN, 16);
    steinern.walze([x, y, 0.5], [x, y, 6.2], 0.72, 0.64, HELL, 18);
    steinern.walze([x, y, 6.2], [x, y, 7.1], 0.68, 1.02, STEIN, 16);
  }
  // Decke mit Kassetten, darüber die Laterne mit eigenen Fenstern
  for (const q of [[-X - W, X + W, -Y - W, -LA.y], [-X - W, X + W, LA.y, Y + W], [-X - W, -LA.x, -LA.y, LA.y], [LA.x, X + W, -LA.y, LA.y]]) kiste(steinern, ...q, D, D + 1, HELL); // prettier-ignore
  const offen = (l, n) => Array.from({ length: n }, (_, i) => ({ u: -l + ((i + 0.5) * 2 * l) / n, halb: 1.25, h0: D + 2.2, h1: LA.h - 2 })); // prettier-ignore
  for (const s of [-1, 1]) {
    netz(setze(bogenwand(-LA.y, LA.y, D, LA.h, 0.6, offen(LA.y, 9)), true, s < 0 ? -LA.x - 0.6 : LA.x, 0.6), wand);
    netz(setze(bogenwand(-LA.x, LA.x, D, LA.h, 0.6, offen(LA.x, 6)), false, s < 0 ? -LA.y - 0.6 : LA.y, 0.6), wand);
  }
  const himmeldecke = netz(new THREE.PlaneGeometry(2 * LA.x + 1.2, 2 * LA.y + 1.2).rotateX(PI / 2).translate(0, LA.h, 0), lambert({ map: bild(wiederholt(sternbild(), 3, 4)), side: THREE.DoubleSide, emissive: '#16303f' })); // prettier-ignore
  himmeldecke.material.shadowSide = THREE.DoubleSide;
  const balken = new Form();
  for (let y = -LA.y + 4.3; y < LA.y; y += 8.6)
    kiste(balken, -LA.x, LA.x, y - 0.5, y + 0.5, LA.h - 1.3, LA.h - 0.1, HOLZ);
  for (const s of [-1, 1]) {
    for (let y = -Y; y <= Y; y += 5.6) kiste(balken, s < 0 ? -X : LA.x + 0.1, s < 0 ? -LA.x - 0.1 : X, y - 0.3, y + 0.3, D - 0.7, D, HOLZ); // prettier-ignore
    kiste(balken, -LA.x - 0.4, LA.x + 0.4, s * LA.y - 0.4, s * LA.y + 0.4, D - 1, D + 0.2, HOLZ);
    kiste(balken, s * LA.x - 0.4, s * LA.x + 0.4, -LA.y, LA.y, D - 1, D + 0.2, HOLZ);
  }
  // Treppe zur Empore
  for (let i = 0; i < 24; i++) {
    const y = T.y0 + ((T.y1 - T.y0) * i) / 24;
    kiste(steinern, T.x0 + 0.3, X, y, y + (T.y1 - T.y0) / 24 + 0.02, 0, (E.h * (i + 1)) / 24, STEIN, HELL);
  }

  // ---------- Holz: Bima, Gitter, Bänke, Tisch, Türen, Bücher ----------
  const werk = new Form(),
    metall = new Form(),
    teppich = new Form();
  const gitter = (x0, y0, x1, y1, h, hoch = 2.1, dicht = 0.55) => {
    const l = Math.hypot(x1 - x0, y1 - y0),
      n = max(1, Math.round(l / dicht)),
      w = Math.atan2(y1 - y0, x1 - x0),
      m = { x: (x0 + x1) / 2, y: (y0 + y1) / 2, w };
    for (let i = 0; i <= n; i++) {
      const [x, y] = [x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n],
        pfosten = i % 8 === 0 || i === n;
      if (pfosten) werk.quader({ x, y, l: 0.26, t: 0.26, w }, h, h + hoch + 0.1, HOLZ);
      else metall.walze([x, y, h + 0.15], [x, y, h + hoch - 0.1], 0.045, 0.045, GOLD, 5, false);
    }
    werk.quader({ ...m, l, t: 0.22 }, h, h + 0.15, HOLZ);
    werk.quader({ ...m, l, t: 0.32 }, h + hoch - 0.1, h + hoch + 0.08, HOLZ);
  };
  for (const s of [-1, 1]) gitter(s * E.x, E.vorn, s * E.x, E.y, E.h);
  gitter(-E.x, E.y, E.x, E.y, E.h);
  for (const s of [-1, 1]) gitter(s * E.x, E.vorn, s * X, E.vorn, E.h);
  gitter(T.x0, T.loch, T.x0, T.y1, E.h);
  gitter(T.x0, T.loch, X, T.loch, E.h);
  for (let i = 0; i < 24; i += 2) {
    const y = T.y0 + ((T.y1 - T.y0) * (i + 0.5)) / 24,
      h = (E.h * (i + 1)) / 24;
    if (y < T.loch + 4) metall.walze([T.x0 + 0.15, y, 0], [T.x0 + 0.15, y, h + 2], 0.06, 0.06, GOLD, 5, false);
  }
  const [bl, bt] = [BIMA.l / 2, BIMA.t / 2],
    st = BIMA.stufen;
  kiste(werk, -bl, bl, -bt, bt, 0, BIMA.h, HOLZ);
  kiste(metall, -bl - 0.05, bl + 0.05, -bt - 0.05, bt + 0.05, BIMA.h - 0.3, BIMA.h - 0.2, GOLD);
  kiste(werk, -st.halb, st.halb, bt, 5.3, 0, 0.75, HOLZ);
  kiste(werk, -st.halb, st.halb, 5.3, st.y, 0, 0.4, HOLZ);
  gitter(-bl + 0.2, -bt + 0.2, bl - 0.2, -bt + 0.2, BIMA.h);
  for (const s of [-1, 1]) {
    gitter(s * (bl - 0.2), -bt + 0.2, s * (bl - 0.2), bt - 0.2, BIMA.h);
    gitter(s * (st.halb + 0.15), bt - 0.2, s * (bl - 0.2), bt - 0.2, BIMA.h);
    // Leuchter an den Ecken
    for (const y of [-bt + 0.2, bt - 0.2]) {
      metall.walze([s * (bl - 0.2), y, BIMA.h + 2.1], [s * (bl - 0.2), y, BIMA.h + 4.4], 0.07, 0.05, GOLD, 8);
      metall.walze([s * (bl - 0.2), y, BIMA.h + 4.4], [s * (bl - 0.2), y, BIMA.h + 4.5], 0.24, 0.24, GOLD, 10);
    }
  }
  // Das Pult, schräg zum Vorleser
  const P = BIMA.pult,
    SCHRAEG = 0.5;
  kiste(werk, -1.3, 1.3, P.y - 0.55, P.y + 0.35, BIMA.h, P.h - 0.55, HOLZ);
  {
    const [tief, l] = [0.98, 2.15],
      kante = (q) => [P.y + q * tief * cos(SCHRAEG), P.h - 0.12 - q * tief * sin(SCHRAEG)],
      [[y0, h0], [y1, h1]] = [kante(-1), kante(1)];
    werk.viereck([-l, y1, h1], [l, y1, h1], [l, y0, h0], [-l, y0, h0], HOLZ);
    werk.viereck([-l, y1, h1 - 0.2], [l, y1, h1 - 0.2], [l, y1, h1], [-l, y1, h1], HOLZ);
    werk.viereck([l, y0, h0 - 0.2], [-l, y0, h0 - 0.2], [-l, y0, h0], [l, y0, h0], HOLZ);
    werk.viereck([l, y1, h1 - 0.2], [l, y0, h0 - 0.2], [l, y0, h0], [l, y1, h1], HOLZ);
    werk.viereck([-l, y0, h0 - 0.2], [-l, y1, h1 - 0.2], [-l, y1, h1], [-l, y0, h0], HOLZ);
    werk.viereck([-l, y0, h0 - 0.2], [l, y0, h0 - 0.2], [l, y1, h1 - 0.2], [-l, y1, h1 - 0.2], HOLZ);
  }
  // Bänke der Ältesten, der Rücken zum Aron
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-15.1, -6.9] : [6.9, 15.1];
    kiste(werk, a, b, -23.3, -21.9, 0.7, 0.95, HOLZ);
    kiste(werk, a, b, -23.6, -23.35, 0, 2.7, HOLZ);
    kiste(metall, a, b, -23.65, -23.3, 2.7, 2.82, GOLD);
    for (const x of [a + 0.15, b - 0.15]) kiste(werk, x - 0.15, x + 0.15, -23.3, -21.8, 0, 1.55, HOLZ);
  }
  // Der Tisch zum Lernen mit zwei Bänken
  const t = TISCH;
  kiste(werk, t.x - t.l / 2, t.x + t.l / 2, t.y - t.t / 2, t.y + t.t / 2, t.h - 0.15, t.h, HOLZ);
  for (const a of [-1, 1]) {
    for (const b of [-1, 1]) kiste(werk, t.x + a - 0.1, t.x + a + 0.1, t.y + b * 2.4 - 0.1, t.y + b * 2.4 + 0.1, 0, t.h - 0.15, HOLZ); // prettier-ignore
    kiste(werk, t.x + a * 1.85 - 0.4, t.x + a * 1.85 + 0.4, t.y - 2.5, t.y + 2.5, 0.78, 0.93, HOLZ);
    for (const b of [-1, 1]) kiste(werk, t.x + a * 1.85 - 0.3, t.x + a * 1.85 + 0.3, t.y + b * 2.2 - 0.08, t.y + b * 2.2 + 0.08, 0, 0.78, HOLZ); // prettier-ignore
    for (const q of [0, 1]) {
      const y = t.y + a * 0.9 + q * 0.42 - 0.42;
      teppich.viereck([t.x + a * 0.6 - 0.35, y + 0.42, t.h + 0.03], [t.x + a * 0.6 + 0.35, y + 0.42, t.h + 0.03], [t.x + a * 0.6 + 0.35, y, t.h + 0.03], [t.x + a * 0.6 - 0.35, y, t.h + 0.03], CREME); // prettier-ignore
    }
  }
  // Türflügel, nach innen offen
  for (const s of [-1, 1])
    if (torseite === 'ost')
      kiste(werk, X - 3, X - 0.1, s * (tor.halb + 0.15) - 0.12, s * (tor.halb + 0.15) + 0.12, 0, 7.8, HOLZ); // prettier-ignore
    else kiste(werk, s * (tor.halb + 0.15) - 0.12, s * (tor.halb + 0.15) + 0.12, Y - 1.3, Y - 0.1, 0, 7.8, HOLZ);
  // Bücherwände
  const buchbild = bild(buecherbild());
  for (const [x0, x1] of [
    [-X, -6],
    [6, 15],
  ]) {
    kiste(werk, x0, x1, Y - 1.1, Y, 0, 8.6, DUNKEL);
    kiste(werk, x0 - 0.1, x1 + 0.1, Y - 1.3, Y, 8.6, 8.9, HOLZ);
    const g = new THREE.PlaneGeometry(x1 - x0 - 0.4, 8).rotateY(PI).translate((x0 + x1) / 2, 4.4, Y - 1.13),
      q = g.attributes.uv;
    for (let i = 0; i < 4; i++) q.setX(i, (q.getX(i) * (x1 - x0)) / 15);
    buchbild.wrapS = THREE.RepeatWrapping;
    netz(g, lambert({ map: buchbild }), { wirft: false });
  }

  // ---------- Der Aron ----------
  for (const [i, [x, y]] of ARON.stufen.entries()) kiste(steinern, -x, x, -Y, y, 0, 0.4 * (i + 1), HELL);
  {
    const [a, u, o] = [ARON.halb, ARON.h, ARON.h + ARON.hoch];
    // Innen: Holz, mit Platz für die Rollen
    kiste(werk, -a, a, -Y - W, -Y - W + 0.2, u, o + 2, HOLZ);
    for (const s of [-1, 1]) {
      kiste(werk, s * a - 0.25, s * a + 0.25, -Y - W + 0.2, -Y + 0.3, u, o + 0.2, HOLZ);
      // Säulen und Gebälk davor
      const x = s * (a + 0.9);
      kiste(steinern, x - 0.7, x + 0.7, -Y, -Y + 1.4, u, u + 0.9, HELL);
      metall.walze([x, -Y + 0.7, u + 0.9], [x, -Y + 0.7, o - 0.4], 0.42, 0.38, GOLD, 18);
      metall.walze([x, -Y + 0.7, o - 0.4], [x, -Y + 0.7, o + 0.4], 0.42, 0.7, GOLD, 16);
    }
    kiste(steinern, -a - 1.9, a + 1.9, -Y, -Y + 1.5, o + 0.4, o + 2.4, HELL);
    kiste(metall, -a - 2, a + 2, -Y, -Y + 1.6, o + 2.4, o + 2.65, GOLD);
    kiste(metall, -a - 2, a + 2, -Y, -Y + 1.56, o + 0.3, o + 0.42, GOLD);
    // Giebelbogen mit den zwei Tafeln; darauf stehen nur die Zahlen der Gebote
    const giebel = new THREE.Shape();
    giebel.moveTo(-a - 1.4, 0);
    giebel.lineTo(a + 1.4, 0);
    giebel.absellipse(0, 0, a + 1.4, 4.6, 0, PI, false);
    netz(new THREE.ExtrudeGeometry(giebel, { depth: 0.9, bevelEnabled: false, curveSegments: 24 }).translate(0, o + 2.65, -Y), wand); // prettier-ignore
    kiste(metall, -a + 0.1, a - 0.1, ARON.vorhang - 0.12, ARON.vorhang + 0.12, o - 0.05, o + 0.1, GOLD);
    kiste(teppich, -a, a, ARON.vorhang + 0.2, ARON.vorhang + 0.34, o - 0.9, o + 0.3, SAMT);
    kiste(metall, -a, a, ARON.vorhang + 0.18, ARON.vorhang + 0.36, o - 1, o - 0.88, GOLD);
  }
  const zier = (t, b, h, x, hoch, y, o = {}) => netz(new THREE.PlaneGeometry(b, h).translate(x, hoch, y), lambert({ map: bild(t), transparent: true, ...o }), { wirft: false }); // prettier-ignore
  const oben = ARON.h + ARON.hoch;
  zier(tafel(['דע לפני מי אתה עומד'], [116], 1024, 160, '#e6c983', '#1b4354'), 10.4, 1.62, 0, oben + 1.42, -Y + 1.53);
  zier(
    blatt(512, 512, (g) => {
      // Zwei Tafeln; statt der Worte nur die Zahlen der Gebote
      for (const [x, zahlen] of [
        [266, 'אבגדה'],
        [26, 'וזחטי'],
      ]) {
        // prettier-ignore
        g.fillStyle = '#1b4354';
        g.strokeStyle = '#d9bb78';
        g.lineWidth = 8;
        g.beginPath();
        g.moveTo(x, 490);
        g.lineTo(x, 130);
        g.arc(x + 110, 130, 110, PI, 0);
        g.lineTo(x + 220, 490);
        g.closePath();
        g.fill();
        g.stroke();
        g.fillStyle = '#e6c983';
        g.font = `700 64px ${SCHRIFT}`;
        g.textAlign = 'center';
        [...zahlen].forEach((t, i) => g.fillText(t, x + 110, 140 + i * 76));
      }
    }),
    3.6,
    3.6,
    0,
    oben + 4.7,
    -Y + 0.95,
  );
  // Wohin dieser Saal blickt
  zier(
    blatt(768, 384, (g, b, h) => {
      g.fillStyle = '#1b4354';
      g.fillRect(0, 0, b, h);
      g.strokeStyle = g.fillStyle = '#d9bb78';
      g.lineWidth = 8;
      g.strokeRect(16, 16, b - 32, h - 32);
      g.textAlign = 'center';
      g.font = `700 92px ${SCHRIFT}`;
      g.fillText(lage.zum === 'zum Haus' ? 'בית המקדש' : 'ירושלים', b / 2, 140);
      g.font = `500 52px ${SCHRIFT}`;
      g.fillStyle = '#f1e6c8';
      g.fillText(`${lage.zum} · ${lage.km < 1 ? Math.round(lage.km * 100) * 10 + ' m' : Math.round(lage.km) + ' km'}`, b / 2, 228); // prettier-ignore
      g.fillText(`Blick nach ${lage.seite}`, b / 2, 306);
    }),
    6, 3, -11, 7.6, -Y + 0.06,
  ); // prettier-ignore
  // Parochet: zwei Hälften, die sich zur Seite raffen
  const haelften = [-1, 1].map((s) => {
    const n = klein ? 36 : 56,
      b = ARON.halb,
      form = new THREE.PlaneGeometry(b, ARON.hoch, n, 1),
      m = netz(form, lambert({ map: bild(vorhangbild(s)), side: THREE.DoubleSide }));
    m.position.set(0, ARON.h + ARON.hoch / 2, ARON.vorhang);
    let letzte = -1;
    return (auf) => {
      if (auf === letzte) return false;
      letzte = auf;
      const p = form.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const u = (i % (n + 1)) / n, // 0 außen … 1 in der Mitte
          q = s < 0 ? u : 1 - u,
          breit = b * (1 - 0.74 * auf),
          x = s * (b - q * breit);
        p.setX(i, x);
        p.setZ(i, (0.07 + 0.2 * auf) * sin(q * b * 7.2));
      }
      p.needsUpdate = true;
      form.computeVertexNormals();
      return true;
    };
  });
  // Ner Tamid
  metall.walze([0, -23.2, 11.3], [0, -23.2, D], 0.03, 0.03, GOLD, 5, false);
  metall.walze([0, -23.2, 10], [0, -23.2, 10.6], 0.1, 0.5, GOLD, 14, false);
  metall.walze([0, -23.2, 11.2], [0, -23.2, 11.4], 0.4, 0.1, GOLD, 14);
  for (let i = 0; i < 3; i++) metall.walze([0.45 * cos(i * 2.09), -23.2 + 0.45 * sin(i * 2.09), 10.6], [0.35 * cos(i * 2.09), -23.2 + 0.35 * sin(i * 2.09), 11.2], 0.03, 0.03, GOLD, 5, false); // prettier-ignore

  // Zwei Kronleuchter
  const birnen = new Form();
  for (const y of [-12.5, 13]) {
    for (const [r, h, n] of [
      [3.4, 17.6, 18],
      [2, 19.4, 10],
    ]) {
      for (let i = 0; i < 36; i++) {
        const [a, b] = [i, i + 1].map((k) => (k / 36) * 2 * PI);
        metall.walze([r * cos(a), y + r * sin(a), h], [r * cos(b), y + r * sin(b), h], 0.1, 0.1, GOLD, 5, false);
      }
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 2 * PI,
          [u, v] = [r * cos(a), y + r * sin(a)];
        metall.walze([u, v, h], [u, v, h + 0.45], 0.05, 0.12, GOLD, 6);
        birnen.kugel([u, v, h + 0.68], 0.24, [1, 1, 1], 8);
      }
      for (let i = 0; i < 6; i++) metall.walze([r * cos(i * 1.047), y + r * sin(i * 1.047), h], [0, y, 22], 0.03, 0.03, GOLD, 4, false); // prettier-ignore
    }
    metall.walze([0, y, 22], [0, y, LA.h - 0.2], 0.05, 0.05, GOLD, 6, false);
  }
  for (const s of [-1, 1]) for (const y of [-bt + 0.2, bt - 0.2]) birnen.kugel([s * (bl - 0.2), y, BIMA.h + 4.72], 0.22, [1, 1, 1], 16); // prettier-ignore
  for (const s of [-1, 1]) for (const y of [-12, 0, 12]) (birnen.kugel([s * 18.8, y, 11.5], 0.34, [1, 1, 1], 8), metall.walze([s * 18.8, y, 11.75], [s * 18.8, y, 12.1], 0.12, 0.3, GOLD, 10)); // prettier-ignore
  const lampen = merke(new THREE.MeshBasicMaterial({ color: '#ffe6b0', toneMapped: false })),
    flamme = netz(new THREE.SphereGeometry(0.2, 10, 8).scale(1, 1.6, 1).translate(0, 0, 0), merke(new THREE.MeshBasicMaterial({ color: '#ffb347', toneMapped: false })), { wirft: false }); // prettier-ignore
  flamme.position.set(0, 10.65, -23.2);
  netz(birnen.fertig(), lampen, { wirft: false });

  // Teppiche
  for (const [x0, x1, y0, y1] of [
    [-2.6, 2.6, -21.6, -4.9],
    [-2.6, 2.6, 6.7, Y - 1.2],
    [-4, 4, -3.9, 4.1],
  ]) {
    // prettier-ignore
    const h = y0 === -3.9 ? BIMA.h + 0.02 : 0.03;
    for (const [e, c, d] of [[0, GOLD, 0], [0.14, BLAU, 0.01], [0.5, GOLD, 0.02], [0.58, SAMT, 0.03]]) teppich.viereck([x0 + e, y1 - e, h + d], [x1 - e, y1 - e, h + d], [x1 - e, y0 + e, h + d], [x0 + e, y0 + e, h + d], c); // prettier-ignore
  }

  // ---------- Fenster ----------
  const glas = new Form(),
    strahl = new Form(),
    [sx, sh, sy] = sonneIm(lage.w);
  const GLAS = ['#bcd3dc', '#d9c38c', '#9fc0cf'].map(farbe);
  for (const f of ['west', 'ost', 'sued'].flatMap(fenster)) {
    const quer = f.wand !== 'sued',
      s = f.wand === 'west' ? -1 : 1,
      tief = s * ((quer ? X : Y) + 1),
      p = (u, h) => (quer ? [tief, u, h] : [u, tief, h]),
      [a, b, k] = [f.u - f.halb, f.u + f.halb, f.h1 - f.halb];
    for (let h = f.h0, i = 0; h < k - 0.01; h += (k - f.h0) / 6, i++)
      for (let j = 0; j < 3; j++) {
        const [u0, u1, h1] = [a + ((b - a) * j) / 3, a + ((b - a) * (j + 1)) / 3, h + (k - f.h0) / 6];
        glas.viereck(p(u0, h), p(u1, h), p(u1, h1), p(u0, h1), j === 1 ? GLAS[0] : GLAS[(i % 2) + 1]);
      }
    for (let i = 0; i < 10; i++) {
      const q = (w) => p(f.u + f.halb * cos(w), k + f.halb * sin(w));
      glas.dreieck(p(f.u, k), q((i * PI) / 10), q(((i + 1) * PI) / 10), GLAS[i % 3], quer ? [-s, 0, 0] : [0, 0, -s]);
    }
    for (const u of [a + (b - a) / 3, a + ((b - a) * 2) / 3]) {
      const [q, r] = [p(u, f.h0), p(u, k)];
      metall.walze(q, r, 0.07, 0.07, DUNKEL, 5, false);
    }
    for (let h = f.h0; h < k + 0.1; h += (k - f.h0) / 6) metall.walze(p(a, h), p(b, h), 0.06, 0.06, DUNKEL, 5, false);
    // Das Licht im Raum: vom Fenster die Sonnenrichtung hinab, nach unten verblassend
    const ein = quer ? s * sx : sy;
    if (ein > 500) {
      const lang = 22 / sh,
        ziel = ([x, y, h]) => [x - sx * lang, y - sy * lang, h - 22],
        e = [p(a, f.h0), p(b, f.h0), p(b, k + 1), p(a, k + 1)],
        licht = [0.5, 0.46, 0.36],
        aus = [0, 0, 0];
      for (let i = 0; i < 4; i++) {
        const [q, r] = [e[i], e[(i + 1) % 4]],
          vor = strahl.c.length;
        strahl.viereck(q, r, ziel(r), ziel(q), licht);
        for (const j of [2, 4, 5]) strahl.c.splice(vor + j * 3, 3, ...aus);
      }
    }
  }
  netz(glas.fertig(), merke(stoff({ side: THREE.DoubleSide, transparent: true, opacity: 0.42, depthWrite: false })), { wirft: false }); // prettier-ignore
  const strahlen = netz(strahl.fertig(), merke(new THREE.MeshBasicMaterial({ vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false, fog: false })), { wirft: false }); // prettier-ignore
  strahlen.receiveShadow = false;

  // ---------- Draußen: Pflaster und die Häuser der Nachbarn, alle niedriger ----------
  {
    const [erd, hauswand, rest] = [new Form(), new Form(), new Form()],
      pflaster = farbe('#d8caa8'),
      z = wuerfel(3);
    rest.viereck([-900, 900, -0.5], [900, 900, -0.5], [900, -900, -0.5], [-900, -900, -0.5], pflaster);
    if (torseite === 'ost') kiste(rest, X + W, X + W + 4, -6, 6, -0.5, -0.02, HELL);
    else kiste(rest, -6, 6, Y + W, Y + W + 4, -0.5, -0.02, HELL);
    const TON = ['#eadfc4', '#e2d3b0', '#f0e7d0'].map(farbe);
    for (let a = -4; a <= 4; a++)
      for (let b = -4; b <= 4; b++) {
        if (abs(a) < 2 && abs(b) < 2) continue;
        if (torseite === 'ost' ? b === 0 && a > 0 : a === 0 && b > 0) continue; // die Straße vor dem Tor
        const h = { x: a * 58 + (z() - 0.5) * 8, y: b * 64 + (z() - 0.5) * 8, l: 40, t: 34, w: 0 },
          hoch = 6.875 * (2 + floor(z() * 2.9)),
          c = TON[floor(z() * 3)];
        erd.quader(h, -0.5, 6.4, c, { dach: null, wand: (l) => [0, 0, Math.round(l / 8) / 4, 1] });
        hauswand.quader(h, 6.4, hoch, c, { dach: null, wand: (l, k) => [0, 0, Math.round(l / 8) / 4, Math.round(k / 6.875) / 4] }); // prettier-ignore
        rest.quader({ ...h, l: 40.8, t: 34.8 }, hoch, hoch + 0.9, pflaster);
      }
    for (const [f, s] of [[erd, waende[1]], [hauswand, waende[0]], [rest, glatt]]) netz(f.fertig(), s, { wirft: false }); // prettier-ignore
  }

  netz(steinern.fertig(), bezug ? belag('saeule') : glatt);
  netz(werk.fertig(), holz);
  netz(metall.fertig(), gold, { wirft: false });
  const samt = bezug ? belag('samt') : glatt;
  netz(teppich.fertig(), samt, { wirft: false });

  // ---------- Stühle und Menschen ----------
  const M = new THREE.Matrix4(),
    Q = new THREE.Quaternion(),
    OBEN = new THREE.Vector3(0, 1, 0),
    [PV, G] = [new THREE.Vector3(), new THREE.Vector3(1, 1, 1)],
    viele = (form, st, n) => {
      const q = new THREE.InstancedMesh(merke(form), st, n);
      q.castShadow = q.receiveShadow = true;
      q.frustumCulled = false;
      gruppe.add(q);
      weg.push(q);
      return q;
    };
  for (const [i, f] of stuhlform().entries()) {
    const q = viele(f, i ? samt : holz, SITZE.length);
    SITZE.forEach((p, k) => q.setMatrixAt(k, M.makeTranslation(p.x, 0, p.y)));
  }
  // Vorn nebeneinander: unten sitzend und stehend, oben auf der Empore ebenso
  const gewand = bezug ? belag('gewand') : glatt;
  const gestalten = [0, 1].flatMap((ob) => [0, 1].map((steht) => figur(!steht, ob).map((f, i) => viele(f, i ? beid : gewand, ob ? 24 : SITZE.length + AELTESTE.length + 8)))); // prettier-ignore
  function setzeLeute(L, zeit, nacht, schabbat) {
    const n = [0, 0, 0, 0];
    for (const p of leute(L, zeit, nacht)) {
      const k = (p.oben ? 2 : 0) + (p.auf >= 0.5 ? 1 : 0),
        i = n[k]++,
        hub = k % 2 ? (p.auf - 1) * 0.8 : p.auf * 0.8;
      M.compose(PV.set(p.x, p.h + hub + (p.geht ? abs(sin(zeit * 6)) * 0.07 : 0), p.y), Q.setFromAxisAngle(OBEN, -p.w), G); // prettier-ignore
      for (const q of gestalten[k]) q.setMatrixAt(i, M);
      gestalten[k][0].setColorAt(i, schabbat && p.farbe < 0.6 ? KLEIDER[3] : KLEIDER[floor(p.farbe * KLEIDER.length)]);
    }
    for (const [k, g] of gestalten.entries())
      for (const [i, q] of g.entries()) {
        q.count = n[k];
        q.visible = n[k] > 0 && !(i === 2 && (nacht || k > 1)); // den Tallit legt man am Morgen um
        q.instanceMatrix.needsUpdate = true;
        if (q.instanceColor) q.instanceColor.needsUpdate = true;
      }
    return n.reduce((a, b) => a + b, 0);
  }

  // ---------- Die Rolle ----------
  const mantel = mantelform().map(merke),
    rolleNeu = (wirft) => {
      const g = new THREE.Group();
      for (const [i, f] of mantel.entries()) {
        const m = new THREE.Mesh(f, i ? gold : beid);
        [m.castShadow, m.receiveShadow] = [wirft, true];
        g.add(m);
      }
      gruppe.add(g);
      return g;
    },
    imAron = [-2, 0, 2].map((x) => {
      const r = rolleNeu(true);
      r.scale.setScalar(1.5);
      r.position.set(x, ARON.h + 1.5, -Y - 0.9);
      return r;
    }),
    bord = new Form();
  kiste(bord, -ARON.halb, ARON.halb, -Y - 1.8, -Y - 0.1, ARON.h + 1.2, ARON.h + 1.5, HOLZ);
  netz(bord.fertig(), holz);
  const getragen = rolleNeu(false),
    rolle = new THREE.Group(),
    text = rollenbild();
  gruppe.add(rolle);
  netz(new THREE.PlaneGeometry(OFFEN.b, OFFEN.h), lambert({ map: bild(text.bild), side: THREE.FrontSide }), {
    in: rolle,
  });
  const rueck = netz(new THREE.PlaneGeometry(OFFEN.b, OFFEN.h).rotateY(PI).translate(0, 0, -0.01), lambert({ color: '#e0d1a6' }), { in: rolle }); // prettier-ignore
  rueck.receiveShadow = false;
  netz(stabform(), glatt, { in: rolle });
  // Der Zeiger: Man berührt die Schrift nicht mit der Hand
  const zeigerform = new Form();
  zeigerform.walze([0, 0, 0.16], [0, 0, 1.15], 0.022, 0.04, SILBER, 8);
  zeigerform.kugel([0, 0, 1.18], 0.07, SILBER, 8);
  zeigerform.kugel([0, 0, 0.14], 0.05, SILBER, 8);
  zeigerform.walze([0, 0, 0], [0, 0, 0.14], 0.008, 0.02, SILBER, 6);
  const zeiger = netz(zeigerform.fertig(), gold, { in: rolle, wirft: false });
  const tuchform = new THREE.PlaneGeometry(1.5, 1.1, 14, 10),
    tuchruhe = tuchform.attributes.position.clone(),
    tuch = netz(tuchform, lambert({ color: '#fbf6e8', side: THREE.DoubleSide }), { wirft: false });
  tuch.frustumCulled = false;

  const LAGE = { imAron: new THREE.Vector3(0, ARON.h + 1.5, -Y - 0.9), pult: new THREE.Vector3(0, P.h, P.y) },
    [imArm, ziel] = [new THREE.Vector3(), new THREE.Vector3()];
  function setzeRolle(L) {
    const s = L.stufe,
      raus = L.imArm || ['liegt', 'gezeigt', 'liest', 'gelesen'].includes(s);
    imAron[1].visible = !raus && !(s === 'drin' && L.seit < 1.4);
    // Im Arm: rechts unten im Bild
    const [vx, vy] = [sin(geher.w), -cos(geher.w)],
      hochkant = kamera.aspect < 1;
    imArm.copy(kamera.position).add(ziel.set(vx * 3 - vy * (hochkant ? 0.5 : 1.25), -2.75, vy * 3 + vx * (hochkant ? 0.5 : 1.25))); // prettier-ignore
    const u = weich(L.seit / 1.4);
    getragen.visible = (raus && (L.imArm || (s === 'liegt' && u < 1))) || (s === 'drin' && u < 1);
    getragen.position.copy(imArm);
    if (s === 'arm') getragen.position.lerpVectors(LAGE.imAron, imArm, u);
    if (s === 'drin') getragen.position.lerpVectors(imArm, LAGE.imAron, u);
    if (s === 'liegt') getragen.position.lerpVectors(imArm, LAGE.pult, u);
    getragen.scale.setScalar(s === 'arm' ? 1.5 - 0.35 * u : s === 'drin' ? 1.15 + 0.35 * u : 1.15);
    getragen.rotation.set(0, -geher.w, 0);
    rolle.visible = ['gezeigt', 'liest', 'gelesen'].includes(s) || (s === 'liegt' && u >= 1);
    if (rolle.visible) {
      const { hoch, dreh } = gezeigt(L);
      rolle.position.set(0, P.h + 0.1 + hoch * 1.5, P.y - hoch * 0.5);
      rolle.rotation.set(0, 0, 0);
      rolle.rotateY(dreh);
      rolle.rotateX(-(PI / 2 - SCHRAEG) * (1 - hoch));
    }
    zeiger.visible = s === 'liest' && L.seit > DAUER.kommen * 0.9;
    if (zeiger.visible) {
      const [a, b] = L.teil,
        [x, y] = text.stelle(a, b, L.gelesen);
      zeiger.position.set((x - 0.5) * OFFEN.b, (0.5 - y) * OFFEN.h, 0.03);
      zeiger.rotation.set(0.75, 0, -0.5);
      zeiger.scale.setScalar(0.65);
    }
    tuch.visible = L.tuch < DAUER.tuch;
    if (tuch.visible) {
      const k = sin((L.tuch / DAUER.tuch) * PI),
        w = sin(L.tuch * 7) * 0.5,
        p = tuchform.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const q = (tuchruhe.getX(i) + 0.75) / 1.5;
        p.setXYZ(i, tuchruhe.getX(i), tuchruhe.getY(i) - q * q * 0.25, sin(q * 5 - L.tuch * 11) * 0.22 * q);
      }
      p.needsUpdate = true;
      tuchform.computeVertexNormals();
      tuch.position.copy(kamera.position).add(ziel.set(vx * 3.2 - vy * w, -1.9 + k * 2.1, vy * 3.2 + vx * w));
      tuch.rotation.set(0, -geher.w, w * 0.7);
    }
  }

  // ---------- Licht ----------
  const leuchter = [-12.5, 13].map((y) => new THREE.PointLight('#ffdca6', 0, 60, 1.4)),
    ner = new THREE.PointLight('#ffb765', 0, 26, 1.5);
  leuchter.forEach((l, i) => l.position.set(0, 16.4, [-12.5, 13][i]));
  ner.position.set(0, 9.6, -22);
  gruppe.add(...leuchter, ner);

  // Am Berg: die 71 Bilder an der Brüstung der Empore
  const rat = lage.von === 'azara' ? baueRat({ gruppe, merke, netz, stoff: bezug ? () => hebestoff(bezug, 'rahmen') : stoff, kamera }) : null;
  const lesung = erzeugeLesung({ ruhig });
  let [uhr, zahl, stehen, nachts] = [null, 0, -1, null];
  const aus = {
    ort: {
      id: 'saal:' + lage.von,
      art: 'saal',
      lage,
      boden: () => 0,
      stand,
      frei,
      leute: () => [],
      weit: 52, // so weit reicht der Schatten
      sonne: [sx, sh, sy],
    },
    gruppe,
    lesung,
    rat,
    beschilder() {},
    /** zeit in Sekunden; true, wenn sich die Schatten ändern */
    bewege(zeit, x, y, { schabbat, nacht }) {
      const dt = uhr == null ? 0 : max(0, min(0.5, zeit - uhr)),
        neu = nachts !== nacht;
      uhr = zeit;
      if (lesung.schabbat !== schabbat) lesung.neu(schabbat);
      if (neu && nacht && lesung.stufe !== 'zu') lesung.neu();
      if (lesung.geh(dt)) aus.neues?.();
      const raffen = haelften.map((h) => h(Math.round(weich(lesung.vorhang) * 400) / 400)).some(Boolean);
      zahl = setzeLeute(lesung, ruhig ? 40 : zeit, nacht, schabbat);
      setzeRolle(lesung);
      flamme.scale.set(1, 1 + (ruhig ? 0 : sin(zeit * 9) * 0.06 + sin(zeit * 23) * 0.04), 1);
      if (neu) {
        nachts = nacht;
        strahlen.visible = !nacht;
        for (const l of leuchter) l.intensity = nacht ? 62 : 45;
        ner.intensity = nacht ? 30 : 16;
        lampen.color.set(nacht ? '#ffe2a8' : '#fff0cf');
      }
      const bewegt = stehen !== lesung.stehen;
      stehen = lesung.stehen;
      return raffen || bewegt || neu;
    },
    /** Für die Prüfung */
    gezaehlt: () => zahl,
    entferne() {
      for (const w of weg) w.dispose();
      for (const l of [...leuchter, ner]) l.dispose();
      gruppe.removeFromParent();
    },
  };
  return aus;
}
export { lageVon };
