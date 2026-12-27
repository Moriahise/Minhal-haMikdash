// Was man auf dem Fahrplan der Mincha und des Taubenpaars sieht. Aufgerufen von opfergang.js; Text und Quellen stehen in
// daten/fahrplan-gaben.js. Was vor der Kemiza geschieht, tut man mit eigenen Händen: Es darf jeder tun, auch wer kein Kohen
// ist (Rambam, Maasse HaKorbanot 12:23). Alles danach tun Kohanim.
//
// ANNAHME sind Tisch, Ofen und ihr Platz im Hof Jisraels, Form und Größe der Geräte und das Tempo der Hände.
import { HOF, imHof } from '../kern/unterkunft.js';
import { ECKEN, STAND, blickZu, glied, guss, rest, wurfspur } from './blutdienst.js';
import { VOGELORT, olaspur, taube, zeichneTaube } from './blutlehre.js';
import { arme } from './haende.js';
import { aufWeg, laenge } from './handlung.js';
import { ALTAR, HOEHE, SCHOFAROT, standhoehe } from './masse.js';
import { BRONZE, GOLDM, SILBER } from './stoffe.js';
import { krug, lewona, zeichneHof } from './unterkunft.js';

const { sin, cos, min, max, PI } = Math,
  OST = PI / 2,
  WEST = -PI / 2,
  ID = 6100,
  GOLD = '#e8b84a',
  MEHL = '#f3ead0',
  TEIG = '#e6d3a4',
  GEBACKEN = '#c89a56',
  FEUER = HOEHE.kohanim + ALTAR.maaracha + 3.1,
  TISCH = { x: 183.9, y: 106.6, h: 1.62 }, // im Hof Jisraels, vor der Ostmauer
  DIENSTTISCH = [131.4, 113.6]; // neben dem silbernen Tisch
const klemme = (v) => max(0, min(1, v)),
  weich = (u) => ((u = klemme(u)), u * u * (3 - 2 * u)),
  misch = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
/** Schritte eines Trägers auf einem Weg, l in Ellen; am Ende bleibt er stehen. */
const unterwegs = (weg, l) => {
  const ganz = laenge(weg),
    [x, y, d] = aufWeg(weg, min(ganz - 0.01, max(0, l)));
  return { x, y, d, geht: l > 0 && l < ganz };
};
/** Eine Schale mit Fuß; inhalt = Farbe dessen, was darin liegt, voll 0 … 1 */
function schale(m, x, y, z, { r = 0.36, farbe = GOLD, stoff = GOLDM, inhalt, voll = 0 } = {}) {
  m.cylinder(x, y, z, r * 0.62, 0.05, farbe, 18, r * 0.5, stoff);
  m.cylinder(x, y, z + 0.05, r * 0.6, 0.24, farbe, 24, r, stoff);
  if (inhalt && voll > 0)
    m.ellipsoid(x, y, z + 0.12 + 0.12 * voll, r * 0.86, r * 0.86, 0.07 + 0.06 * voll, inhalt, 18, 6);
}
/** Ein geflochtener Korb mit zwei Tauben */
function taubenkorb(m, x, y, z, art, n = 2) {
  m.cylinder(x, y, z, 0.3, 0.2, '#a67c45', 18, 0.42);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 2 * PI;
    m.beam(
      [x + cos(a) * 0.31, z, y + sin(a) * 0.31],
      [x + cos(a) * 0.43, z + 0.21, y + sin(a) * 0.43],
      0.016,
      '#7f5a2e',
      4,
    );
  }
  if (n > 0) zeichneTaube(m, x - 0.15, y + 0.02, z + 0.08, 0.5, art);
  if (n > 1) zeichneTaube(m, x + 0.16, y - 0.03, z + 0.08, -0.9, art);
}

/** @param o Größen aus opfergang.js: t(id) Sekunden seit Beginn eines Punktes (−1 davor), bei(id), s, steh, tier … */
export function zeichneGabe(m, o) {
  const { opfer, art, t, bei, s, zeit, kamera, frau, nacht, ich, steh, tier } = o,
    { auge, d } = kamera;
  /** Punkt aus Sicht der Augen: rechts, hoch, vorn in Ellen, als [x, z, y] */
  const P = (rechts, hoch, vorn) => [
    auge[0] - cos(d) * rechts + sin(d) * vorn,
    auge[1] + hoch,
    auge[2] + sin(d) * rechts + cos(d) * vorn,
  ];
  const haende = (l, r, griff) => arme(m, kamera, l, r, frau, { griff: [griff, griff] });

  if (imHof(ich.y)) {
    const da = t('berg') < 0;
    zeichneHof(m, { steh, zeit, nacht, pessach: false, gabe: da ? opfer : null, lehrer: da, herd: null, mahl: false });
    if (da) for (const i of [0, 1]) tier(10 + i, 176.6 - i, 445 + i * 2.8, HOF.z, { dreh: i ? OST : 0.9, clip: i ? 'Graze' : 'Idle' }, 'sheep'); // prettier-ignore
    if (bei('aufstieg')) getragen();
    return;
  }
  opfer === 'mincha' ? mincha() : ken();

  /** Was man vor sich her trägt, mit beiden Händen */
  function getragen(was = opfer) {
    if (was === 'ken' && t('k-petachja') < 1.5) return;
    const [x, z, y] = P(0, -0.86 + 0.02 * sin(zeit * 1.4), 1.25);
    if (was === 'ken') taubenkorb(m, x, y, z, art);
    else if (was === 'gefaess') {
      schale(m, x, y, z, { inhalt: speise(), voll: 1 });
      lewona(m, x + 0.08, y + 0.05, z + 0.32, 0.8);
    } else {
      m.cylinder(x, y, z, 0.32, 0.3, '#cfd4d8', 22, 0.46, SILBER);
      m.ellipsoid(x, y, z + 0.27, 0.4, 0.4, 0.1, MEHL, 16, 6);
      lewona(m, x + 0.2, y + 0.1, z + 0.34, 0.7);
    }
    haende(P(-0.44, -0.72, 1.2), P(0.44, -0.72, 1.2), true);
  }
  function speise() {
    return art === 'solet' ? '#ead79c' : GEBACKEN;
  }

  // ---------- Mincha ----------
  function mincha() {
    if (t('m-mass') < 0 && !bei('tevila')) getragen();
    if (t('m-mass') >= 0 && t('hischtachawaja') < 0) werkbank();
    if (t('m-matan-lewona') >= 5 && t('m-hawaa') < 2.5 && !bei('m-matan-lewona')) getragen('gefaess');
    if (bei('m-hawaa')) {
      steh(ID, 166.6, 97, { dreh: OST, prop: s > 2.5 ? 'solet' : undefined });
      if (s > 2.5) lewona(m, 168, 97, HOEHE.kohanim + 2.35, 0.7);
      steh(ID + 1, 165, 99.6, { dreh: OST - 0.3 });
    }
    if (bei('m-hagascha')) hagascha();
    if (['m-kemiza', 'm-kli', 'm-schirajim'].some(bei)) kemiza();
    if (bei('m-haktara') && s >= 0) {
      const w = unterwegs([[149, 116], [150.6, 100], [152.2, 82]], (s - 0.6) * 2.4), // prettier-ignore
        u = s - 15.6;
      steh(ID, w.x, w.y, u > 0 ? { dreh: OST, clip: 'Throw', seit: min(2.6, u), prop: u < 1.2 ? 'solet' : undefined } : { dreh: w.d, geht: w.geht, prop: 'solet' }); // prettier-ignore
      if (u > 1.4) {
        glied(m, 'solet', 155.4, 80, FEUER, max(0.25, 1 - u / 40), false);
      }
    }
  }
  /** Tisch, Ofen und alles, was darauf entsteht; dazu die eigenen Hände */
  function werkbank() {
    const { x, y, h } = TISCH,
      z = HOEHE.jisrael,
      top = z + h,
      fern = 1e3,
      seit = (id) => (o.punkte.find((p) => p.id === id).gilt ? t(id) : -1),
      gebacken = art !== 'solet',
      [mass, misch_, knetet, backt, bricht, giesst, legt] = ['m-mass', 'm-belila', 'm-lischa', 'm-afija', 'm-petita', 'm-jezika', 'm-matan-lewona'].map(seit), // prettier-ignore
      fort = t('m-hawaa') >= 0 || t('m-matan-lewona') >= fern;
    m.box(x - 0.75, y - 1.9, top - 0.13, 1.5, 3.8, 0.13, '#e9e4d8', 0);
    for (const [a, b] of [[-0.6, -1.7], [0.42, -1.7], [-0.6, 1.5], [0.42, 1.5]]) m.box(x + a, y + b, z, 0.18, 0.18, h - 0.13, '#d9d2c2', 0); // prettier-ignore
    const S = [x - 0.38, y]; // die Schale vor einem
    // Ofen aus Metall, Platte oder Pfanne über der Glut (Rambam, Maasse HaKorbanot 12:23; 13:7)
    if (gebacken) {
      const ox = x + 0.1,
        oy = y + 3.1;
      m.fuege('flammen', { id: 9230, x: ox, y: oy, z: z + 0.25, breite: 0.8, hoehe: 0.8, licht: 1.1 });
      if (art === 'machawat' || art === 'marcheschet') {
        for (const a of [0.8, 2.9, 5]) m.beam([ox + cos(a) * 0.62, z, oy + sin(a) * 0.62], [ox + cos(a) * 0.5, z + 1.15, oy + sin(a) * 0.5], 0.05, '#5d5347', 6); // prettier-ignore
        m.cylinder(ox, oy, z + 1.15, 0.66, 0.05, '#8f6a3c', 26, 0.68, BRONZE);
        if (art === 'marcheschet')
          for (let i = 0; i < 26; i++) {
            const [a, b] = [(i / 26) * 2 * PI, ((i + 1) / 26) * 2 * PI];
            m.beam([ox + cos(a) * 0.68, z + 1.32, oy + sin(a) * 0.68], [ox + cos(b) * 0.68, z + 1.32, oy + sin(b) * 0.68], 0.06, '#a07a48', 6, BRONZE); // prettier-ignore
          }
      } else {
        m.cylinder(ox, oy, z, 0.82, 1.3, '#8f6a3c', 26, 0.6, BRONZE);
        m.cylinder(ox, oy, z + 1.3, 0.6, 0.02, '#2a1c14', 22, 0.56);
        m.box(ox - 0.9, oy - 0.28, z + 0.18, 0.2, 0.56, 0.5, '#2a1c14', 0);
      }
      if (backt >= 1 && backt < fern) {
        // Zehn aus jedem Issaron; sie bräunen
        const gar = klemme(backt / 10),
          oben = art === 'challot' || art === 'rekikin' ? z + 1.36 : z + 1.24;
        kuchen(
          ox,
          oy,
          oben,
          gar < 0.35 ? TEIG : gar < 0.7 ? '#d9ba7c' : GEBACKEN,
          art === 'rekikin' || art === 'machawat',
        );
      }
    }
    if (fort && t('m-hawaa') >= 0) return;
    // Geräte: Maß, Öl, Weihrauch
    m.cylinder(x + 0.35, y - 1.45, top, 0.2, 0.3, '#cfd4d8', 18, 0.22, SILBER);
    krug(m, x + 0.35, y + 0.75, top, 0.5, '#e8b84a');
    if (legt < 1.5) lewona(m, x + 0.35, y - 0.75, top);

    // Was in der Schale liegt
    const fertig = bricht >= 6 || (!gebacken && misch_ >= 4);
    if (mass >= 0 && !(knetet >= 1 && bricht < 0)) {
      const farbe = fertig && gebacken ? GEBACKEN : misch_ >= 4 || giesst > 2 ? '#ead79c' : MEHL;
      schale(m, S[0], S[1], top, { inhalt: gebacken && bricht >= 0 ? null : farbe, voll: klemme((mass - 2.5) / 3) });
      if (mass > 0.6 && mass < 3) m.ellipsoid(S[0], S[1], top + 0.12, 0.27, 0.27, 0.03, '#c3b04a', 14, 4);
      if (gebacken && bricht >= 0) stuecke(S[0], S[1], top + 0.27, klemme(bricht / 9), giesst > 2.5);
    }
    if (knetet >= 1 && backt < 1) {
      const u = knetet < fern ? knetet : 0;
      m.ellipsoid(
        S[0],
        S[1],
        top + 0.1,
        0.36 + 0.03 * sin(u * 4),
        0.36 - 0.03 * sin(u * 4),
        0.13 + 0.02 * sin(u * 4),
        TEIG,
        18,
        8,
      );
    }
    if (bricht >= 0 && bricht < 9 && gebacken) kuchen(x - 0.2, y + 1.35, top + 0.04, GEBACKEN, art === 'rekikin', 10 - Math.floor(klemme(bricht / 9) * 10)); // prettier-ignore
    if (legt >= 1.5) lewona(m, S[0] + 0.14, S[1] + 0.1, top + 0.32, 0.85);

    // ---- Die eigenen Hände ----
    if (s < 0) return;
    const ueber = [S[0], top + 0.42, S[1]],
      kreis = (r, tempo, versatz = 0) => [ueber[0] + cos(s * tempo + versatz) * r, ueber[1], ueber[2] + sin(s * tempo + versatz) * r], // prettier-ignore
      ruhe = (k) => P(0.4 * k, -1, 0.8);
    if (bei('m-mass') && s < 8) {
      const w = s < 2.4 ? 0 : weich((s - 2.4) / 1) * (1 - weich((s - 6.4) / 1.2)),
        halt = [S[0] - 0.05, top + 0.75, S[1] + 0.42];
      if (s < 2.6 && art !== 'challot' && art !== 'rekikin') oel(s);
      else {
        const p = misch(P(0.35, -0.8, 1.1), halt, w);
        m.cylinder(p[0], p[2], p[1] - 0.12, 0.17, 0.26, '#cfd4d8', 16, 0.2, SILBER);
        if (w > 0.7 && s < 5.6) guss(m, [p[0], p[2] - 0.12, p[1]], [S[0], S[1], top + 0.25], MEHL, 0.07);
        haende(null, [p[0], p[1] + 0.04, p[2]], true);
      }
    } else if (bei('m-belila') && s < 8) {
      if (s < 2.6) oel(s);
      else haende(null, kreis(0.16, 3.4), false);
    } else if (bei('m-lischa') && s < 9) {
      if (s < 2) {
        // lauwarmes Wasser (Menachot 5:2)
        guss(m, [S[0], S[1] + 0.34, top + 0.98], [S[0], S[1], top + 0.2], '#a9cdd6', 0.045);
        krug(m, S[0], S[1] + 0.5, top + 0.62, 0.42, '#c9ced2');
        haende(null, [S[0], top + 0.78, S[1] + 0.64], true);
      } else {
        const druck = 0.09 * sin(s * 4);
        haende([S[0] - 0.05, top + 0.3 + druck, S[1] + 0.17], [S[0] - 0.05, top + 0.3 - druck, S[1] - 0.17], false);
      }
    } else if (bei('m-petita') && s < 9.4) {
      // Zwei, vier, und auseinander (Menachot 6:4)
      const w = (s % 1.8) / 1.8,
        weit = 0.06 + 0.13 * weich(w * 1.6),
        p = [ueber[0], ueber[1] + 0.2, ueber[2]];
      for (const k of [-1, 1]) m.ellipsoid(p[0], p[2] + weit * k * 0.8, p[1] - 0.02, 0.1, 0.09, 0.025, GEBACKEN, 9, 4);
      haende([p[0], p[1], p[2] + weit + 0.06], [p[0], p[1], p[2] - weit - 0.06], true);
    } else if (bei('m-jezika') && s < 7) {
      if (art === 'rekikin') haende(null, kreis(0.14, 5), false);
      else oel(s, 5.5);
    } else if (bei('m-matan-lewona') && s < 4) {
      const p = misch([x + 0.35, top + 0.2, y - 0.75], [S[0] + 0.14, top + 0.5, S[1] + 0.1], weich((s - 0.4) / 1.4));
      if (s < 1.5) lewona(m, p[0], p[2], p[1] - 0.05, 0.7);
      haende(null, s < 2.4 ? p : misch(p, ruhe(1), weich((s - 2.4) / 1.4)), s < 1.6);
    }
    /** Öl aus dem kleinen Krug über die Schale */
    function oel(u, lang = 2.4) {
      const kipp = weich(u / 0.6) * (1 - weich((u - lang) / 0.4)),
        p = [S[0] - 0.05, top + 0.72, S[1] + 0.46];
      krug(m, p[0], p[2], p[1] - 0.2, 0.42, '#e8b84a');
      if (kipp > 0.8) guss(m, [p[0], p[2] - 0.14, p[1] + 0.12], [S[0], S[1], top + 0.22], '#b7a53c', 0.03);
      haende(null, [p[0], p[1] + 0.02, p[2] + 0.12], true);
    }
  }
  function kuchen(x, y, z, farbe, flach, n = 10) {
    for (let i = 0; i < n; i++) {
      const a = i < 3 ? i * 2.09 : ((i - 3) / 7) * 2 * PI,
        r = i < 3 ? 0.17 : 0.44;
      m.ellipsoid(
        x + cos(a) * r,
        y + sin(a) * r,
        z + (flach ? 0.02 : 0.05),
        0.145,
        0.145,
        flach ? 0.02 : 0.055,
        farbe,
        12,
        5,
      );
    }
  }
  function stuecke(x, y, z, voll, glanz) {
    for (let i = 0; i < Math.round(38 * voll); i++) {
      const a = i * 2.4,
        r = 0.045 * Math.sqrt(i);
      m.ellipsoid(x + cos(a) * r, y + sin(a) * r, z + 0.06 + 0.03 * (i % 3), 0.05, 0.042, 0.028, glanz ? '#d6a950' : i % 2 ? GEBACKEN : '#b98a48', 6, 4); // prettier-ignore
    }
  }
  /** Mit dem Gefäß an die Kante der Ecke im Südwesten (Rambam, Maasse HaKorbanot 13:12) */
  function hagascha() {
    const ecke = [ALTAR.x0, ALTAR.y1],
      nah = [ecke[0] - 0.98, ecke[1] + 0.98],
      w = unterwegs([[138, 108], [131.5, 100], [129.2, 97], [nah[0] - 0.9, nah[1] + 0.9], nah], (s - 0.4) * 2.2); // prettier-ignore
    if (s < 0) return;
    steh(ID, w.x, w.y, { dreh: w.geht ? w.d : 0.75 * PI, geht: w.geht, prop: 'solet' });
    if (!w.geht && s > 2) m.label('hagascha', 'Hagascha: die Kante der Ecke', ecke[0], ecke[1], ALTAR.z + 3.4, 'mikdash', 'altar'); // prettier-ignore
  }
  /** Weihrauch zur Seite, die Handvoll ins zweite Gefäß, dann aller Weihrauch dazu */
  function kemiza() {
    const [x, y] = DIENSTTISCH,
      z = HOEHE.kohanim,
      top = z + 1.7,
      tk = t('m-kemiza'),
      tg = t('m-kli'),
      A = [x + 0.5, y + 0.1],
      B = [x - 0.55, y + 0.1];
    m.box(x - 1.3, y - 0.8, top - 0.14, 2.6, 1.6, 0.14, '#e9e4d8', 0);
    for (const a of [-1.1, 0.9]) m.box(x + a, y - 0.6, z, 0.2, 1.2, 1.56, '#d9d2c2', 0);
    const fort = t('m-haktara') >= 0;
    schale(m, A[0], A[1], top, { inhalt: speise(), voll: tk > 6 ? 0.8 : 1 });
    const seite = weich((tk - 0.8) / 1.6);
    if (tg < 6) lewona(m, A[0] + 0.02 + 0.2 * seite, A[1] + 0.05, top + 0.31, 0.8 * (1 - 0.8 * klemme((tg - 3) / 3)));
    if (!fort) {
      schale(m, B[0], B[1], top, { r: 0.24, inhalt: tg >= 1.4 ? speise() : null, voll: 0.7 });
      if (tg >= 4) lewona(m, B[0], B[1], top + 0.28, 0.8 * klemme((tg - 3) / 3));
      steh(ID, x, y - 1.75, { dreh: 0, clip: 'Work' });
      // Die Handvoll: Sie steigt aus der ersten Schale und kommt in die zweite.
      const hoch = weich((tk - 5) / 1.6),
        hin = weich(tg / 1.4),
        p = misch([A[0], top + 0.22 + 0.55 * hoch, A[1] - 0.1], [B[0], top + 0.62 - 0.3 * hin, B[1]], hin);
      if (tk > 3 && tg < 1.5) {
        m.ellipsoid(p[0], p[2], p[1], 0.11, 0.085, 0.06, speise(), 12, 6);
        for (let i = -1; i <= 1; i++) m.ellipsoid(p[0] + i * 0.05, p[2] + 0.05, p[1] - 0.02, 0.026, 0.085, 0.05, '#c99a75', 8, 5); // drei Finger
        m.ellipsoid(p[0], p[2] - 0.07, p[1] + 0.02, 0.1, 0.07, 0.05, '#c99a75', 10, 6);
      }
      if (tk > 5 && tg < 1) m.label('komez', 'Komez: die Handvoll', p[0], p[2], p[1] + 0.55, 'mikdash', 'altar');
    } else
      for (const i of [0, 1, 2]) steh(ID + i, x - 1.5 + i * 1.5, y - 1.9, { dreh: 0.15 * (1 - i), clip: i === 1 ? 'Work' : 'Idle' }); // prettier-ignore
  }

  // ---------- Zwei Tauben ----------
  function ken() {
    const [sx, sy] = SCHOFAROT[2],
      z = standhoehe(sx, sy + 2.4);
    if (['k-schofar', 'k-petachja', 'k-mum'].some(bei)) {
      if (bei('k-schofar') && s >= 0 && s < 4.6) {
        // Das Geld fällt oben in die enge Öffnung.
        const p = misch(P(0.3, -0.7, 1), P(0.05, -0.35, 1.7), weich(s / 1.4) * (1 - weich((s - 3.4) / 1.2)));
        for (let i = 0; i < 4; i++) {
          const w = klemme((s - 1.6 - i * 0.18) / 0.5);
          if (w < 1) m.cylinder(p[0] + (sx - p[0]) * w, p[2] + (sy - p[2]) * w, p[1] + (z + 1.9 - p[1]) * w, 0.07, 0.02, '#d5dade', 10, 0.07, SILBER); // prettier-ignore
        }
        haende(null, p, s < 1.7);
      }
      const px = sx + 4.4,
        py = sy + 2.6;
      steh(ID + 7, px, py, { role: 'levi', dreh: -0.9, z: standhoehe(px, py), clip: bei('k-petachja') && s < 3 ? 'Point' : 'Idle' }); // prettier-ignore
      // Ein Verschlag mit Tauben
      const kx = px + 2,
        kz = standhoehe(kx, sy + 1.6);
      m.box(kx - 0.9, sy + 0.9, kz, 1.8, 1.3, 0.9, '#7b5836', 0);
      for (let i = 0; i < 5; i++)
        zeichneTaube(m, kx - 0.65 + i * 0.32, sy + 1.55 + (i % 2) * 0.3, kz + 0.9, i * 1.4, art);
      for (let i = 0; i <= 6; i++) for (const w of [0.9, 2.2]) m.beam([kx - 0.9 + i * 0.3, kz + 0.9, sy + w], [kx - 0.9 + i * 0.3, kz + 1.7, sy + w], 0.02, '#8a6a42', 4); // prettier-ignore
      for (const w of [0.9, 2.2])
        m.beam([kx - 0.9, kz + 1.7, sy + w], [kx + 0.9, kz + 1.7, sy + w], 0.03, '#8a6a42', 5);
    }
    if (t('k-petachja') >= 1.5 && t('k-uebergabe') < 2 && !bei('tevila')) getragen();
    if (bei('k-uebergabe')) {
      steh(ID, 166.6, 97, { dreh: OST, clip: s > 2 ? 'CarryIdle' : 'Idle' });
      if (s > 2) taubenkorb(m, 167.85, 97, HOEHE.kohanim + 1.95, art);
      steh(ID + 1, 165, 99.6, { dreh: OST - 0.3 });
    }
    unten();
    oben();
  }
  /** Chatat: im Südwesten, der Vogel bleibt in seiner Hand (Sewachim 6:4; 64b) */
  function unten() {
    const th = t('k-hasaa'),
      tm = t('k-mizui'),
      ort = [STAND.suedwest[0] + 0.6, STAND.suedwest[1] - 0.7],
      dreh = blickZu(STAND.suedwest, ECKEN.suedwest),
      hier = ['k-chatat', 'k-hasaa', 'k-mizui'].some(bei);
    if (th > 1.6) wurfspur(m, 'suedwest', (th - 1.6) / 2.5, th > 60 ? 0.4 : 0.15, 8, 0.34);
    if (tm > 1.5) rest(m, 0.45 * klemme((tm - 1.5) / 4), 0.3);
    if (!hier) return;
    // Er sprengt mit dem Vogel selbst, ohne Gefäß.
    const schwung = bei('k-hasaa') ? sin(klemme((th - 0.8) / 1.1) * PI) * 0.35 : 0;
    taube({ m, steh, id: ID, art }, ort[0] + sin(dreh) * schwung, ort[1] + cos(dreh) * schwung, HOEHE.kohanim, dreh, bei('k-chatat') && s > 2 && s < 7 ? { clip: 'Work' } : undefined); // prettier-ignore
    if (bei('k-mizui') && tm > 0.8 && tm < 6)
      for (let i = 0; i < 4; i++) {
        const w = (zeit * 0.9 + i / 4) % 1;
        m.ellipsoid(ECKEN.suedwest.x - 0.35, ECKEN.suedwest.y + 0.35, ALTAR.z + 2.6 - (2.6 - ALTAR.jesod) * w * w, 0.025, 0.025, 0.05, '#8c1216', 6, 4); // prettier-ignore
      }
    if (bei('k-hasaa') && th > 2) m.label('vogelblut', 'unter dem roten Faden', ECKEN.suedwest.x - 0.6, ECKEN.suedwest.y + 0.6, ALTAR.z + ALTAR.faden + 1.2, 'mikdash', 'altar'); // prettier-ignore
  }
  /** Ola: oben auf dem Umgang, im Südosten (Sewachim 6:5) */
  function oben() {
    const tw = t('k-sowew'),
      td = t('k-dam'),
      tr = t('k-rosch'),
      tk = t('k-mura'),
      ts = t('k-schissua'),
      zs = ALTAR.z + ALTAR.sowew,
      { x, y, d: dreh } = VOGELORT;
    olaspur(m, (td - 1.4) / 3);
    if (!['k-sowew', 'k-ola', 'k-dam', 'k-rosch', 'k-mura', 'k-schissua'].some(bei)) return;
    if (bei('k-sowew')) {
      const w = unterwegs([[157.6, ALTAR.y1 - 1.45], [x + 0.2, ALTAR.y1 - 1.45], [x, y]], (tw - 0.5) * 1.5); // prettier-ignore
      return taube(
        { m, steh, id: ID },
        w.x,
        w.y,
        zs,
        w.geht ? w.d : dreh,
        w.geht ? { clip: 'Carry', geht: true } : undefined,
      );
    }
    /** Etwas fliegt von seiner Hand nach z; u 0 … 1 */
    const flug = (u, ziel, r, farbe) => {
      if (u <= 0 || u >= 1) return;
      const p = misch([x + sin(dreh) * 0.8, zs + 2.3, y + cos(dreh) * 0.8], [ziel[0], ziel[2], ziel[1]], u);
      m.ellipsoid(p[0], p[2], p[1] + 1.4 * sin(PI * u), r, r, r * 0.8, farbe, 8, 5);
    };
    const feuer = [155.4, 81, FEUER],
      asche = [160.2, 113.4, HOEHE.kohanim + 0.03],
      hat = !(bei('k-schissua') && ts > 6);
    const o2 = { clip: ['k-ola', 'k-schissua'].some(bei) && s > 1.5 && s < 6 ? 'Work' : undefined };
    if (hat) taube({ m, steh, id: ID, art }, x, y, zs, dreh, o2.clip ? o2 : undefined);
    else steh(ID, x, y, { z: zs, dreh });
    if (bei('k-rosch')) flug((tr - 4.5) / 1.1, feuer, 0.08, '#b9b8b8');
    if (bei('k-mura')) flug((tk - 3) / 1.3, asche, 0.1, '#b9a58c');
    if (tk > 4.3) for (let i = 0; i < 13; i++) m.ellipsoid(asche[0] + sin(i * 2.3) * 0.4, asche[1] + cos(i * 1.9) * 0.36, asche[2], i % 2 ? 0.17 : 0.06, i % 2 ? 0.06 : 0.17, 0.02, i % 2 ? '#cfd0d2' : '#a7a9ad', 6, 3); // prettier-ignore
    if (bei('k-schissua')) flug((ts - 6) / 1.1, feuer, 0.18, '#d9d6d0');
    if (bei('k-dam') && td > 2) m.label('vogelblut', 'über dem roten Faden', ECKEN.suedost.x + 0.8, ECKEN.suedost.y - 2.5, ALTAR.z + ALTAR.hoerner + 1.2, 'mikdash', 'altar'); // prettier-ignore
  }
}
