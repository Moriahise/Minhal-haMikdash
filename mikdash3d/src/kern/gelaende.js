// Wo ein Mensch im Mikdash gehen kann: Böden und Hindernisse als reine Rechnung, ohne Seite und Grafik.
// Achsen wie in masse.js: x = Osten, y = Süden, z = Höhe, alles in Ellen.
//
// Die Hindernisse folgen Bauteil für Bauteil src/mikdash/bau.js. Die Maße kommen aus masse.js; was nur in bau.js als Zahl
// steht (Kammern, Geräte, Säulen), ist hier wiederholt und mit »bau.js« bezeichnet. tests/gelaende.mjs vergleicht beide
// Seiten mit dem gezeichneten Netz und schlägt an, sobald sie auseinanderlaufen.
import {
  ALTAR,
  ASARA,
  BERG,
  HEICHAL,
  HOEHE,
  MOKED,
  NASHIM,
  SCHOFAROT,
  TOR,
  TORE_NORD,
  TORE_SUED,
  ULAMSTUFEN,
  WAND,
  bergboden,
  chuldahoehe,
  standhoehe,
  talboden,
  SCHALEN,
  CHULDATREPPE,
  SCHILOACH,
  STRASSE,
  TEKIAHAUS,
} from '../mikdash/masse.js';
import { baueKammern, kammeroeffnungen, schiroeffnungen } from '../mikdash/kammern.js';
import { PFORTE, istOffen } from '../mikdash/tore.js';

export const MENSCH = { r: 0.6, h: 3.5, stufe: 1 }; // Halbmesser, Größe, höchste Stufe (Middot 2:6)
/** So weit kann man um das Feld des Omer gehen; es liegt nach mikdash/feld.js auf x 560 … 622, y 146 … 274 */
const FELDRAND = { x0: 540, x1: 642, y0: 126, y1: 294 };
/** Ebenso um den Teich Schiloach (mikdash/schiloach.js); hinab führen die Treppe am östlichen Chulda-Tor und die Straße. */
const TEICHRAND = { x0: 40, x1: 240, y0: 1692, y1: 1830 };
const M = ASARA.mitte,
  FEIN = 1e-6, // Rechenspiel, damit Anliegen nicht als Anstoßen gilt
  ZELLE = 2, // Raster der Hindernisse
  VORRAT = 1, // so weit reicht jede Rasterzelle über sich hinaus: bis zu diesem Halbmesser genügt eine Zelle
  LANDUNG = BERG.y1 + 7; // oberste Stufe vor den Chulda-Toren; vor dem westlichen reicht das begehbare Modell nicht weiter
const HIMMEL = 200; // höher als alles Gebaute
/** Wer an einer Kante zurückgehalten wird, die höher ist als eine Stufe, berührt nichts Gebautes, sondern diese Kante. */
export const KANTE = Object.freeze({ art: 'kante', was: 'Absatz, höher als eine Stufe' });

// ---------- Bauteile ----------
/** Werkzeug, das Hindernisse, Böden und Tore sammelt; die Mikwen (kern/mikwen.js) benutzen es für ihre eigenen Orte. */
export function sammler(torOffen = true) {
  const hindernisse = [],
    platten = [], // Böden, die von standhoehe abweichen oder genauer sind; spätere gelten vor früheren
    tore = [];
  /**
   * Quader. merk.steig: Seine Oberseite ist ein Boden, über den es weiter hinaufgeht (Stufe, Rampe, Schwelle).
   * merk.niedrig: nicht höher als eine Stufe und trotzdem nichts, worauf man tritt.
   */
  const quader = (was, x0, x1, y0, y1, z0, z1, merk) =>
    hindernisse.push({ art: 'quader', x0, x1, y0, y1, z0, z1, was, ...merk });
  const rund = (was, x, y, r, z0, z1, merk) => hindernisse.push({ art: 'rund', x, y, r, z0, z1, was, ...merk });
  const platte = (x0, x1, y0, y1, z, zEnde = z) => platten.push({ x0, x1, y0, y1, z, zEnde }); // zEnde = Höhe bei y1

  /** Mauer wie mauer() in bau.js: entlang x oder, wenn quer, entlang y; Öffnungen [Mitte, Breite, unten, oben]. */
  const mauer = (was, quer, a, b, fest, dicke, z0, z1, oeffnungen = []) => {
    const stueck = (u0, u1, h0, h1) => {
      if (u1 - u0 < 0.01 || h1 - h0 < 0.01) return;
      if (quer) quader(was, fest, fest + dicke, u0, u1, h0, h1);
      else quader(was, u0, u1, fest, fest + dicke, h0, h1);
    };
    let u = a;
    for (const [mitte, breite, unten, oben] of [...oeffnungen].sort((p, q) => p[0] - q[0])) {
      stueck(u, mitte - breite / 2, z0, z1);
      stueck(mitte - breite / 2, mitte + breite / 2, z0, unten);
      stueck(mitte - breite / 2, mitte + breite / 2, oben, z1);
      u = mitte + breite / 2;
    }
    stueck(u, b, z0, z1);
  };
  /** Tor wie tor() in bau.js: Rahmen, Flügel an der Laibung oder geschlossen in der Mitte, Schwelle eine Elle vor. */
  const tor = (id, name, quer, mitte, fest, dicke, z, innen, { b = TOR.b, h = TOR.h, sonst = true, ...merk } = {}) => {
    const kasten = (was, u0, u1, v0, v1, z0, z1, m) =>
      quer ? quader(was, v0, v1, u0, u1, z0, z1, m) : quader(was, u0, u1, v0, v1, z0, z1, m);
    const offen = id ? istOffen(torOffen, id, sonst) : false;
    for (const s of [-1, 1]) {
      const a = innen > 0 ? fest : fest + dicke - b / 2,
        laibung = mitte + (s < 0 ? -b / 2 : b / 2 - 0.35);
      if (offen) kasten(name + ' · Flügel', laibung, laibung + 0.35, a, a + b / 2, z, z + h);
      const rahmen = mitte + (s < 0 ? -b / 2 - 1.2 : b / 2);
      for (const v of [fest - 0.35, fest + dicke])
        kasten(name + ' · Rahmen', rahmen, rahmen + 1.2, v, v + 0.35, z, z + h + 1.2);
    }
    if (!offen) {
      const v = fest + dicke / 2,
        // Neben dem Pförtchen im Tor zum Beit HaMoked bleibt der Flügel zu.
        teile = id === 'moked' ? [[mitte - b / 2, PFORTE.x0], [PFORTE.x1, mitte + b / 2]] : [[mitte - b / 2, mitte + b / 2]]; // prettier-ignore
      for (const [u0, u1] of teile) kasten(name + ' · geschlossen', u0, u1, v, v + 0.35, z, z + h);
    }
    kasten(name + ' · Schwelle', mitte - b / 2, mitte + b / 2, fest - 1, fest + dicke + 1, z - 1.5, z, { steig: true });
    if (quer) platte(fest - 1, fest + dicke + 1, mitte - b / 2, mitte + b / 2, z);
    else platte(mitte - b / 2, mitte + b / 2, fest - 1, fest + dicke + 1, z);
    const v = fest + dicke / 2;
    if (id)
      tore.push({ id, name, mitte: quer ? [v, mitte] : [mitte, v], breite: b, hoehe: h, z, quer, offen, ...merk });
  };
  /** Gerade Treppe wie treppe() in bau.js; richtung = Seite, nach der es hinaufgeht. */
  const treppe = (was, x0, x1, y0, y1, zu, zo, richtung, n = 12) => {
    for (let i = 0; i < n; i++) {
      const z = zu + ((zo - zu) * (i + 1)) / n,
        f = i / n;
      const [a, b, c, d] =
        richtung === 'w'
          ? [x0, x1 - (x1 - x0) * f, y0, y1]
          : richtung === 'n'
            ? [x0, x1, y0, y1 - (y1 - y0) * f]
            : [x0, x1, y0 + (y1 - y0) * f, y1];
      quader(was, a, b, c, d, zu, z, { steig: true });
      platte(a, b, c, d, z);
    }
  };
  /** Rampe, die nach Süden von zo auf zu fällt, in Scheiben von etwa einer Elle. */
  const rampe = (was, x0, x1, y0, y1, zu, zo) => {
    const n = Math.ceil(y1 - y0);
    for (let i = 0; i < n; i++)
      quader(
        was,
        x0,
        x1,
        y0 + ((y1 - y0) * i) / n,
        y0 + ((y1 - y0) * (i + 1)) / n,
        zu,
        zo - ((zo - zu) * (i + 1)) / n, // nie höher als der Boden darauf, sonst hinge der Aufstieg vom Schritt ab
        { steig: true },
      );
    platte(x0, x1, y0, y1, zo, zu);
  };
  /** Säule wie saeule() in bau.js; der Sockel ist 1,35-mal so breit wie der Schaft. */
  const saeule = (was, x, y, z, r, h) => rund(was, x, y, r * 1.35, z, z + h);
  const kiste = (was, x, y, z, w, d, h, merk) => quader(was, x, x + w, y, y + d, z, z + h, merk);

  /** Bauhelfer für mikdash/kammern.js: Was dort einen Namen trägt, wird ein Hindernis. */
  function helfer() {
    return {
      kasten: (x, y, z, w, d, h, farbe, stoff, was, merk) => was && kiste(was, x, y, z, w, d, h, merk),
      rund: (x, y, z, r, h, farbe, stoff, was, { n, oben, ...merk } = {}) => was && rund(was, x, y, r, z, z + h, merk),
      mauer: (was, quer, a, b, fest, dicke, z0, z1, oeffnungen) => mauer(was, quer, a, b, fest, dicke, z0, z1, oeffnungen), // prettier-ignore
      tor,
      treppe,
      platte,
      zeichne: () => {},
    };
  }
  return { hindernisse, platten, tore, quader, rund, platte, mauer, tor, treppe, rampe, saeule, kiste, helfer };
}
/** Hindernisse, Böden und Tore des Modells */
function baue({ torOffen, kammern, simcha }) {
  const { hindernisse, platten, tore, quader, rund, platte, mauer, tor, treppe, rampe, saeule, kiste, helfer } =
    sammler(torOffen);
  berg();
  hoefe();
  nashim();
  nordseite();
  altar();
  haus();
  baueKammern(helfer(), { kammern });
  if (simcha) leuchter();
  return { hindernisse, platten, tore };

  // ---------- Tempelberg ----------
  function berg() {
    const B = BERG,
      S = 20; // Tiefe der doppelten Halle, bau.js
    const w = 'Umfassungsmauer des Tempelbergs',
      hoch = 44,
      ost = 21.5; // Höhen aus bau.js; die Ostmauer ist niedriger (Middot 2:4)
    const CHULDA = [
      ['chulda-west', 'Westliches Chulda-Tor', 110],
      ['chulda-ost', 'Östliches Chulda-Tor', 190],
    ]; // Lage aus bau.js
    mauer(w, false, B.x0 - 6, B.x1 + 6, B.y1, 6, -60, hoch, CHULDA.map(([, , x]) => [x, TOR.b, 6, 26])); // prettier-ignore
    mauer(w, false, B.x0 - 6, B.x1 + 6, B.y0 - 6, 6, -60, hoch, [[150, TOR.b, 9, 29]]);
    mauer(w, true, B.y0, B.y1, B.x0 - 6, 6, -60, hoch, [[M, TOR.b, 10, 30]]);
    mauer(w, true, B.y0, B.y1, B.x1, 6, -70, ost, [[M, TOR.b, 0, 20]]);
    for (const [id, name, x] of CHULDA) {
      if (x < 150)
        platte(x - TOR.b / 2, x + TOR.b / 2, B.y1 + 6, LANDUNG + 1, bergboden(x)); // oberste Stufe der Treppe draußen
      else platte(x - CHULDATREPPE.halb, x + CHULDATREPPE.halb, B.y1 + 6, CHULDATREPPE.y0, bergboden(x));
      tor(id, name, false, x, B.y1, 6, bergboden(x), -1);
    }
    tor('kiponos', 'Tor Kiponos', true, M, B.x0 - 6, 6, 10, 1);
    tor('schuschan', 'Osttor · Schuschan', true, M, B.x1, 6, 0, -1);
    tor('tadi', 'Tor Tadi', false, 150, B.y0 - 6, 6, 9, 1, { sonst: false }); // »ohne gewöhnlichen Gebrauch«, Middot 1:3
    platte(145, 155, B.y0, B.y0 + 1, bergboden(150)); // die Schwelle liegt hier eine Elle tiefer unter dem Pflaster
    // Rand des Modells. Vor dem westlichen Chulda-Tor ist nur die oberste Stufe vor der Öffnung begehbar.
    const rand = (x0, x1, y0, y1) => quader('Rand des Modells', x0, x1, y0, y1, -2 * HIMMEL, HIMMEL), // der Teich liegt über zweihundert Ellen tiefer
      weit = 2000;
    rand(-weit, weit, -weit, B.y0 - 6);
    rand(-weit, B.x0 - 6, -weit, weit);
    // Jenseits der Ostmauer liegt nur das Feld des Omer offen; hin kommt man über das Menü, nicht zu Fuß.
    const F = FELDRAND;
    rand(B.x1 + 6, F.x0, -weit, weit);
    rand(F.x1, weit, -weit, weit);
    rand(F.x0, F.x1, -weit, F.y0);
    rand(F.x0, F.x1, F.y1, weit);
    // Im Süden führt vom östlichen Tor die Treppe hinab, dann die Straße bis zum Teich Schiloach.
    const S0 = LANDUNG + MENSCH.r + 0.01,
      Q = TEICHRAND,
      C = CHULDATREPPE;
    rand(-weit, 190 - C.halb, S0, C.y1);
    rand(190 + C.halb, weit, S0, C.y1);
    rand(-weit, STRASSE.x0, C.y1, Q.y0);
    rand(STRASSE.x1, weit, C.y1, Q.y0);
    rand(-weit, Q.x0, Q.y0, weit);
    rand(Q.x1, weit, Q.y0, weit);
    rand(Q.x0, Q.x1, Q.y1, weit);
    quader(
      'Mauer am Schiloach',
      SCHILOACH.x0 - 2,
      SCHILOACH.x0,
      SCHILOACH.y0,
      SCHILOACH.y1,
      SCHILOACH.z - 20,
      SCHILOACH.z + 5.8,
    );
    // Wangen der Treppe und Brüstungen der Straße, abgestuft wie gezeichnet (mikdash/schiloach.js)
    for (let y = B.y1 + 6; y < C.y1 - 0.1; y += 6) {
      const bis = Math.min(C.y1, y + 6);
      for (const [t, seite] of [
        [190, 0],
        [190, 1],
        [110, 1],
      ]) {
        // prettier-ignore
        const a = seite ? t + C.halb : t - C.halb - 1.6;
        quader('Wange der Treppe', a, a + 1.6, y, bis, STRASSE.oben - 8, chuldahoehe(t, y + 0.01) + 1.6);
      }
    }
    quader(
      'Vorplatz der Treppe',
      190 - C.halb - 1.6,
      STRASSE.x0,
      C.y1,
      C.y1 + 1.4,
      STRASSE.oben - 6,
      STRASSE.oben + 1.6,
    );
    quader(
      'Vorplatz der Treppe',
      STRASSE.x1,
      190 + C.halb + 1.6,
      C.y1,
      C.y1 + 1.4,
      STRASSE.oben - 6,
      STRASSE.oben + 1.6,
    );
    const paar = 1 / STRASSE.gefaelle;
    for (let n = 0; STRASSE.y1 - n * paar > STRASSE.y0 + 0.01; n++) {
      const unten = STRASSE.y1 - n * paar,
        z = SCHILOACH.z + n + 1;
      for (const a of [STRASSE.x0 - 1.4, STRASSE.x1])
        quader('Brüstung der Straße', a, a + 1.4, Math.max(STRASSE.y0, unten - paar), unten, z - 4, z + 2);
    }
    let x = -weit;
    for (const [, , t] of CHULDA) {
      const halb = t < 150 ? TOR.b / 2 : C.halb;
      rand(x, t - halb, B.y1 + 6, S0 + 1);
      x = t + halb;
    }
    rand(x, weit, B.y1 + 6, S0 + 1);
    rand(110 - TOR.b / 2, 110 + TOR.b / 2, S0, S0 + 1);
    // Oben auf der Mauer, wo man am Rüsttag des Schabbat bläst
    const H = TEKIAHAUS;
    platte(B.x0 - 6, B.x0, H.turm, B.y1 + 6, H.z);
    quader('Aufgang auf der Mauer', B.x0 - 6, B.x0, H.turm - 7, H.turm, H.z, H.z + 8);
    quader('Brüstung', B.x0 - 6, B.x0 - 5.3, H.turm, B.y1 + 6, H.z, H.z + 1.5);
    quader('Brüstung', B.x0 - 6, B.x0, B.y1 + 5.3, B.y1 + 6, H.z, H.z + 1.5);
    quader('Brüstung', B.x0 - 0.5, B.x0, H.turm, B.y1, H.z, H.z + 1.5);
    quader('Rand des Modells', B.x0 - 0.5, B.x0, B.y1, B.y1 + 6, H.z, H.z + 6); // die Südmauer weiter nach Osten
    // »Stoa innerhalb der Stoa« (Pessachim 13b): je zwei Säulenreihen, Abstand 12, bau.js
    const halle = (quer, a, b, fest, r) => {
      for (let u = a + 6; u <= b - 6; u += 12)
        for (const d of [S / 2, S]) {
          const px = quer ? fest + r * d : u,
            py = quer ? u : fest + r * d;
          saeule('Säule der Halle', px, py, bergboden(px), 1, 19);
        }
    };
    halle(false, B.x0, B.x1, B.y1, -1);
    halle(false, B.x0, B.x1, B.y0, 1);
    halle(true, B.y0 + S, B.y1 - S, B.x0, 1);
    halle(true, B.y0 + S, M - 12, B.x1, -1);
    halle(true, M + 12, B.y1 - S, B.x1, -1);
    // Soreg, zehn Tefachim hoch (Middot 2:3); einziger Durchlass im Osten, zwölf Ellen breit. Lage aus bau.js
    const [sx0, sy0, sx1, sy1] = [-16, -40, 352, 165],
      gitter = (x0, y0, x1, y1) => {
        const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 4),
          p = 0.13;
        for (let i = 0; i < n; i++) {
          const a = x0 + ((x1 - x0) * i) / n,
            b = x0 + ((x1 - x0) * (i + 1)) / n,
            c = y0 + ((y1 - y0) * i) / n,
            d = y0 + ((y1 - y0) * (i + 1)) / n;
          const [za, zb] = [bergboden(a), bergboden(b)];
          quader('Soreg', a - p, b + p, c - p, d + p, Math.min(za, zb), Math.max(za, zb) + 10 / 6 + 0.1);
        }
      };
    gitter(sx0, sy0, sx1, sy0);
    gitter(sx0, sy1, sx1, sy1);
    gitter(sx0, sy0, sx0, sy1);
    gitter(sx1, sy0, sx1, M - 6);
    gitter(sx1, M + 6, sx1, sy1);
  }

  // ---------- Höfe ----------
  function hoefe() {
    const W = WAND,
      zK = HOEHE.kohanim,
      zJ = HOEHE.jisrael,
      oben = zK + 25; // bau.js nach Josephus
    const w = 'Mauer der Asara',
      auf = (liste) => liste.map(([, , x]) => [x, TOR.b, zK, zK + TOR.h]);
    mauer(w, false, -W, ASARA.x1 + W, -W, W, 4, oben, [...auf(TORE_NORD), ...kammeroeffnungen(kammern, true)]);
    mauer(w, false, -W, ASARA.x1 + W, ASARA.y1, W, 4, oben, [...auf(TORE_SUED), ...kammeroeffnungen(kammern, false)]);
    mauer(w, true, 0, ASARA.y1, -W, W, 4, oben);
    mauer(w, true, 0, ASARA.y1, ASARA.x1, W, 4, oben, [
      [M, TOR.b, zJ, zJ + 20],
      [M - 13, 3, zJ, zJ + 7],
      [M + 13, 3, zJ, zJ + 7],
      ...schiroeffnungen(),
    ]);
    tor('nikanor', 'Schaar Nikanor', true, M, ASARA.x1, W, zJ, -1);
    // Die Schwellen der beiden Pförtchen (Middot 2:6) enden zwei bis drei Ellen über den halbrunden Stufen: blind = nur
    // von einer Seite zu betreten
    tor('nikanor-nord', 'Nördliches Pförtchen', true, M - 13, ASARA.x1, W, zJ, -1, { b: 3, h: 7, blind: true });
    tor('nikanor-sued', 'Südliches Pförtchen', true, M + 13, ASARA.x1, W, zJ, -1, { b: 3, h: 7, blind: true });
    for (const [liste, y, innen] of [
      [TORE_NORD, -W, 1],
      [TORE_SUED, ASARA.y1, -1],
    ])
      for (const [id, name, x] of liste) {
        const aus = innen > 0 ? y - 6 : y + W;
        if (id !== 'moked')
          treppe('Stufen · ' + name, x - 9, x + 9, aus, aus + 6, bergboden(x), zK, innen > 0 ? 's' : 'n');
        tor(id, name, false, x, y, W, zK, innen);
        if (id === 'majim' || id === 'nizoz')
          // Exedra: Pfeiler tragen das Obergemach (Middot 1:5), bau.js
          for (const px of [x - 11, x + 9.6])
            kiste('Pfeiler · ' + name, px, innen > 0 ? -W - 9 : ASARA.y1 + W + 7.4, 6, 1.6, 1.6, 38);
      }
    // Zwölf Stufen im Chel (Middot 2:3)
    treppe('Stufen im Chel', NASHIM.x1 + W, NASHIM.x1 + W + 6, 0, ASARA.y1, 0, HOEHE.nashim, 'w');
    moked();
  }
  function nashim() {
    const N = NASHIM,
      W = WAND,
      z = HOEHE.nashim,
      oben = z + 25,
      w = 'Mauer der Ezrat Naschim';
    mauer(w, false, N.x0, N.x1 + W, -W, W, 0, oben);
    mauer(w, false, N.x0, N.x1 + W, N.y1, W, 0, oben);
    mauer(w, true, 0, N.y1, N.x1, W, 0, oben, [[M, TOR.b, z, z + TOR.h]]);
    tor('nashim-ost', 'Osttor der Ezrat Naschim', true, M, N.x1, W, z, -1);
    // Vier ungedeckte Kammern 40 × 40 (Middot 2:5) mit offenen Durchgängen von vier Ellen; Wände und Türen aus bau.js
    for (const [name, x, y] of [
      ['Kammer der Mezoraim', N.x0, 0],
      ['Kammer des Holzes', N.x1 - 40, 0],
      ['Kammer Beit Schemanja', N.x0, N.y1 - 40],
      ['Kammer der Nesirim', N.x1 - 40, N.y1 - 40],
    ]) {
      const h = 11;
      kiste(name, x, y ? y : y + 38.6, z, 40, 1.4, h);
      mauer(name, true, y, y + 40, x === N.x0 ? x + 38.6 : x, 1.4, z, z + h, [[y ? 104 : 31, 4, z, z + 8]]);
    }
    // Stützen der Empore (Middot 2:5; Sukka 51b)
    for (const [x, y, w1, d] of [
      [232, 0, 55, 9],
      [232, 126, 55, 9],
      [318, 40, 9, 22],
      [318, 73, 9, 22],
    ]) {
      const lang = w1 > d,
        n = Math.round((lang ? w1 : d) / 7.8);
      for (let i = 0; i <= n; i++) {
        const px = lang ? x + 1 + ((w1 - 2) * i) / n : x + 0.6,
          py = lang ? (y ? y + 0.6 : y + d - 0.6) : y + 1 + ((d - 2) * i) / n;
        saeule('Stütze der Empore', px, py, z, 0.55, 12.5);
      }
    }
    // Dreizehn Schofarot (Schekalim 6:5)
    for (const [x, y] of SCHOFAROT) kiste('Schofar für Spenden', x - 0.6, y - 0.6, z, 1.2, 1.2, 2.3, { niedrig: true });
  }
  /** Beit HaMoked (Middot 1:6–9) wie moked() in bau.js */
  function moked() {
    const { x0, x1, y0, y1, wand: d, z, h, saal, grenze, tueren, tuer, tor: t, feuer, stufen, abstieg: a } = MOKED,
      w = 'Mauer des Beit HaMoked',
      tief = z - a.n * 0.5,
      nord = y0 + d;
    kiste('Unterbau des Beit HaMoked', x0, y0, 8, x1 - x0, y1 - y0, tief - 8);
    platte(x0, x1, y0, y1, z);
    treppe('Stufen · Beit HaMoked', t.x - 9, t.x + 9, y0 - 6, y0, bergboden(t.x), z, 's');
    mauer(w, false, x0, x1, y0, d, 8, z + h, [[t.x, t.b, z, z + t.h]]);
    for (const x of [x0, x1 - d]) mauer(w, true, nord, y1, x, d, 8, z + h);
    tor('moked-chel', 'Beit HaMoked, Tür zum Chel', false, t.x, y0, d, z, 1, { h: t.h, b: t.b });
    // Trennwände samt Türrahmen, der eine Zehntelelle vorsteht
    for (const x of [saal[0] - 1, saal[1]])
      mauer('Kammerwand im Beit HaMoked', true, nord, y1, x - 0.1, 1.2, z, z + h, tueren.map((y) => [y, tuer.b, z, z + tuer.h])); // prettier-ignore
    kiste('Kammerwand im Beit HaMoked', x0 + d, grenze - 0.5, z, saal[0] - 1 - x0 - d, 1, h);
    kiste('Kammerwand im Beit HaMoked', saal[1] + 1, grenze - 0.5, z, x1 - d - saal[1] - 1, 1, h);
    for (const [ax, bx, ay, by, hoch] of stufen) {
      quader('Steinstufe im Beit HaMoked', ax, bx, ay, by, z, z + hoch, { steig: true });
      platte(ax, bx, ay, by, z + hoch);
    }
    rund('Feuerstelle', feuer[0], feuer[1], 1.7, z, z + 1.2);
    rund('Feuerstelle', MOKED.waerme[0], MOKED.waerme[1], 1, z, z + 1.1);
    kiste('Futterkrippe', x0 + d, -6.2, z, 3, 1.1, 0.7, { niedrig: true });
    kiste('Tisch für das Lechem HaPanim', 47.2, -13.9, z, 3.6, 1.5, 1.85);
    rund('Backofen', 49.4, -6.7, 1.4, z, z + 1.9);
    kiste('Regal', 50.4, -11.4, z, 0.6, 3, 3.8);
    kiste('Steine des entweihten Altars', 47.2, -24.7, z, 3.7, 3.2, 2.2);
    // Abstieg nach Westen; unten endet das Modell vor dem dunklen Gang.
    const tritt = (a.x1 - a.x0 - 1.6) / a.n;
    for (let i = 1; i <= a.n; i++) {
      const west = i === a.n ? a.x0 : a.x1 - i * tritt,
        ost = a.x1 - (i - 1) * tritt;
      if (i < a.n) quader('Abstieg zum Tauchbad', west, ost, a.y0, a.y1, tief, z - i * 0.5, { steig: true });
      platte(west, ost, a.y0, a.y1, z - i * 0.5);
    }
    // Wände des Schachts bis zum Boden des Raums
    quader('Schacht des Abstiegs', a.x0, a.x1, a.y1, a.y1 + 0.3, tief, z);
    quader('Schacht des Abstiegs', x0 + d - 0.3, a.x0, a.y0, a.y1, tief, z);
    rund('Leuchter am Abstieg', a.x0 + 0.5, a.y1 + 0.35, 0.2, z, z + 2);
  }
  function holzstoss(was, x, y, z, l, b, lagen) {
    kiste(was, x, y, z, l, b, 0.78 + (lagen - 1) * 0.72);
  }
  function leuchter() {
    // Goldene Leuchter mit je vier Leitern (Sukka 5:2), nur im Bild der Simchat Beit HaScho’eva; bau.js
    const z = HOEHE.nashim;
    for (const y of [45, 90]) {
      rund('Goldener Leuchter', 250, y, 1.4, z, z + 50);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * 2 * Math.PI + Math.PI / 4;
        rund('Leiter am Leuchter', 250 + Math.cos(a) * 6.9, y + Math.sin(a) * 6.9, 0.6, z, z + 49);
      }
    }
  }

  // ---------- Hof der Kohanim ----------
  function nordseite() {
    const z = HOEHE.kohanim;
    // Die 24 Ringe (Middot 3:5) sind niedriger als eine Stufe: man steigt darüber.
    for (let i = 0; i < 8; i++) {
      const x = 129 + i * 5.2; // bau.js
      kiste('Marmortisch', x, 23, z, 3, 1.6, 1.8);
      quader('Zwergsäule mit Haken', x + 0.1, x + 2.9, 9, 11, z, z + 4.2);
    }
    rund('Kijor', 121, 104, 2.4, z, z + 3.75);
    quader('Schöpfwerk am Kijor', 119.95, 122.05, 107.35, 107.85, z, z + 4.75); // samt Seil zwischen den Pfosten
  }
  function altar() {
    const A = ALTAR,
      z = A.z,
      e = A.einzug,
      R = A.rampe,
      yo = A.y1 - 2 * e,
      top = z + A.maaracha;
    // Jesod: ganz im Norden und Westen, im Süden und Osten nur eine Elle (Middot 3:1); niedriger als eine Stufe
    platte(A.x0, A.x1, A.y0, R.y1, z);
    platte(A.x0, A.x1, A.y0, A.y0 + e, z + A.jesod);
    platte(A.x0, A.x0 + e, A.y0, A.y1, z + A.jesod);
    platte(A.x0, A.x0 + 1, A.y1 - e, A.y1, z + A.jesod);
    platte(A.x1 - e, A.x1, A.y0, A.y0 + 1, z + A.jesod);
    // kleine Rampen zum Jesod und zum Sowew (Middot 3:3; Rambam 2:13–14)
    platte(R.x0 - 3.1, R.x0 - 0.1, A.y1, A.y1 + 5, z + A.jesod, z);
    rampe('Kleine Rampe zum Sowew', R.x1 + 0.1, R.x1 + 3.1, A.y1 - e, A.y1 + 20, z, z + A.sowew);
    quader('Altar bis zum Sowew', A.x0 + e, A.x1 - e, A.y0 + e, A.y1 - e, z, z + A.sowew);
    platte(A.x0 + e, A.x1 - e, A.y0 + e, A.y1 - e, z + A.sowew);
    quader('Altar bis zur Maaracha', A.x0 + 2 * e, A.x1 - 2 * e, A.y0 + 2 * e, yo, z, top);
    platte(A.x0 + 2 * e, A.x1 - 2 * e, A.y0 + 2 * e, yo, top);
    rampe('Rampe', R.x0, R.x1, yo, R.y1, z, top);
    for (const x of [A.x0 + 2 * e, A.x1 - 2 * e - 1])
      for (const y of [A.y0 + 2 * e, yo - 1])
        kiste('Horn des Altars', x, y, top, 1, 1, A.hoerner - A.maaracha, { niedrig: true });
    for (const { x, y } of [SCHALEN.wasser, SCHALEN.wein])
      rund('Silberne Schale', x, y, 0.31, top, top + 0.36, { niedrig: true });
    rund('Tapuach', 147, 76.5, 4, top, top + 1.8); // bau.js, ebenso die folgenden
    holzstoss('Große Maaracha', 153, 70, top, 9, 9, 4);
    holzstoss('Zweite Maaracha', 139.5, 84, top, 4, 4, 3);
    holzstoss('Feuer, das nie verlischt', 141, 64.5, top, 3, 3, 2);
    kiste('Marmortisch für die Glieder', 135.5, 108, z, 4, 2, 2);
    kiste('Silbertisch für die Geräte', 135.5, 113, z, 4, 2, 2.4);
  }

  // ---------- Haus ----------
  function haus() {
    const H = HEICHAL,
      z = HOEHE.kohanim,
      b = H.boden,
      hoch = H.dach,
      [y0, y1] = H.innen,
      [h0, h1] = H.hinten,
      [v0, v1] = H.vorn,
      [ux, ux1] = H.ulam,
      [wx, wx1] = H.ulamwand,
      [tx, tx1] = H.torwand;
    // Unterbau von sechs Ellen (Middot 4:6): zugleich der Boden des Hauses
    quader('Unterbau des Heichal', H.x0, ux, h0, h1, z, b, { steig: true });
    quader('Unterbau des Ulam', ux, H.x1, v0, v1, z, b, { steig: true });
    platte(ux - 6, ux, v0, h0, z); // standhoehe rechnet hier schon Ulam; gezeichnet ist Hof unter der überstehenden Mauer
    platte(ux - 6, ux, h1, v1, z);
    platte(H.x0, ux, h0, h1, b);
    platte(ux, H.x1, v0, v1, b);
    // Mauern mit Ta’im, Mesiba und Wasserablauf (Middot 4:3–5): im Modell massiv
    const w = 'Mauern und Seitenkammern des Heichal';
    quader(w, H.x0, H.kodaschim[0], h0, h1, b, hoch);
    quader(w, H.x0, ux, h0, y0, b, hoch);
    quader(w, H.x0, ux, y1, h1, b, hoch);
    // Kodesch HaKodaschim: verschlossen, für jede Figur (Kelim 1:9)
    quader('Kodesch HaKodaschim', ...H.kodaschim, y0, y1, b, hoch);
    quader('Parochot', H.traksin[0], H.traksin[1] + 0.07, y0, y1, b, hoch); // Falten bis 0,07 vor der Linie, bau.js
    const gold = 'Goldene Wand des Heichal';
    quader(gold, ...H.kodesch, y0, y0 + 0.2, b, b + 40);
    quader(gold, ...H.kodesch, y1 - 0.2, y1, b, b + 40);
    mauer('Ostmauer des Heichal', true, y0, y1, tx, tx1 - tx, b, hoch, [[M, TOR.b, b, b + TOR.h]]);
    quader(gold, tx1, tx1 + 0.24, M - 16, M - 5, b, b + 40);
    quader(gold, tx1, tx1 + 0.24, M + 5, M + 16, b, b + 40);
    quader('Goldener Weinstock', tx1, tx1 + 1.2, M - 8, M - 5.1, b, b + 28); // Middot 3:8; Umriss der Reben, bau.js
    quader('Goldener Weinstock', tx1, tx1 + 1.2, M + 5.1, M + 8, b, b + 28);
    // Vier Türflügel (Middot 4:1), Maße aus bau.js: offen stehen zwei in der Laibung und zwei an der Wand im Heichal
    const offen = istOffen(torOffen, 'heichal'),
      tuer = 'Tor des Heichal';
    tore.push({
      id: 'heichal',
      name: tuer,
      mitte: [(tx + tx1) / 2, M],
      breite: TOR.b,
      hoehe: TOR.h,
      z: b,
      quer: true,
      offen,
      // Wer beim Schließen im Haus oder zwischen den Flügeln steht, geht vorher hinaus in den Ulam.
      innen: { x0: H.kodesch[0], x1: tx1 + 0.6, y0, y1 },
      hinaus: [tx1 + 3, M],
    });
    if (offen) {
      for (const y of [M - 5, M + 4.65]) kiste(tuer + ' · Flügel', tx1 - 5, y, b, 5, 0.35, TOR.h);
      for (const y of [y0, M + 5]) kiste(tuer + ' · Flügel', tx - 0.35, y, b, 0.35, 5, TOR.h);
    } else for (const x of [tx1 - 0.4, tx]) kiste(tuer + ' · geschlossen', x, M - 5, b, 0.35, 10, TOR.h);
    // Ulam, innen elf Ellen tief (Middot 4:7)
    const u = 'Mauern des Ulam';
    mauer(u, true, v0, v1, wx, wx1 - wx, b, hoch, [[M, 20, b, b + 40]]);
    quader(u, ux, ux1, v0, v0 + 5, b, hoch);
    quader(u, ux, ux1, v1 - 5, v1, b, hoch);
    quader(u, ux - 5, ux, v0, h0, z, hoch); // die überstehenden Teile stehen im Hof
    quader(u, ux - 5, ux, h1, v1, z, hoch);
    for (const y of [v0 - 0.5, M + 10]) quader('Sockel des Ulam', H.x1, H.x1 + 0.7, y, y + 40.5, b - 0.2, b + 1.2);
    for (const y of [M - 11, M + 10]) quader('Goldener Rahmen des Ulam', H.x1, H.x1 + 0.5, y, y + 1, b, b + 40);
    for (const y of [M - 10, M + 6]) quader('Vorhang des Ulam', wx + 0.78, wx + 1.22, y, y + 4, b, b + 38.6);
    kiste('Marmortisch im Ulam', 98, M - 9.5, b, 3, 1.6, 2); // Schekalim 6:4; Lage aus bau.js
    kiste('Goldtisch im Ulam', 98, M + 8, b, 3, 1.6, 2);
    // Zwölf Stufen des Ulam (Middot 3:6), 60 breit
    let p = H.x1 + ULAMSTUFEN.reduce((a, t) => a + t, 0);
    ULAMSTUFEN.forEach((t, i) => {
      quader('Stufen des Ulam', H.x1, p, M - 30, M + 30, z, z + (i + 1) * 0.5, { steig: true });
      p -= t;
    });
    // Geräte im Heichal, Lage aus bau.js
    const mx = 76,
      my = y1 - 2.5;
    quader('Menora', mx - 0.3, mx + 0.3, my - 1.45, my + 1.45, b, b + 3.4);
    for (let i = 0; i < 3; i++) platte(mx + 0.7, mx + 1.9 - i * 0.4, my - 0.6, my + 0.6, b + (i + 1) * 0.3); // Stein mit drei Stufen, Tamid 3:9
    quader('Schulchan', mx - 1, mx + 1, y0 + 1.9, y0 + 3.1, b, b + 4.3);
    quader('Goldener Altar', 77.4, 78.6, M - 0.6, M + 0.6, b, b + 2);
  }
}

// ---------- Raster ----------
/** Verteilt Rechtecke auf ein Raster; zu jeder Zelle die Nummern in fester Reihenfolge. */
function raster(rechtecke, rand) {
  const x0 = BERG.x0 - 12,
    y0 = BERG.y0 - 12,
    nx = Math.ceil((BERG.x1 + 12 - x0) / ZELLE),
    ny = Math.ceil((BERG.y1 + 14 - y0) / ZELLE);
  const ix = (x) => (x <= x0 ? 0 : Math.min(nx - 1, Math.floor((x - x0) / ZELLE))),
    iy = (y) => (y <= y0 ? 0 : Math.min(ny - 1, Math.floor((y - y0) / ZELLE)));
  const anfang = new Uint32Array(nx * ny + 1);
  let liste;
  for (const zaehlen of [true, false]) {
    if (!zaehlen) {
      for (let i = 0; i < nx * ny; i++) anfang[i + 1] += anfang[i];
      liste = new Uint16Array(anfang[nx * ny]);
    }
    const naechste = zaehlen ? null : anfang.slice();
    rechtecke.forEach(([a, b, c, d], nr) => {
      for (let j = iy(c - rand); j <= iy(d + rand); j++)
        for (let i = ix(a - rand); i <= ix(b + rand); i++)
          if (zaehlen) anfang[j * nx + i + 1]++;
          else liste[naechste[j * nx + i]++] = nr;
    });
  }
  return { nx, ix, iy, anfang, liste };
}

/**
 * Das Gelände des Mikdash.
 * @param torOffen true: Tore wie gezeichnet, Tadi geschlossen; false: alle geschlossen; { id: wahr/falsch } für einzelne.
 *   Die Zustände des Tages und der Nacht stehen in mikdash/tore.js.
 * @param kammern 'mischna' oder 'rambam': Lage der Kammern der Asara
 * @param simcha goldene Leuchter in der Ezrat Naschim
 */
export function erzeugeGelaende({ torOffen = true, kammern = 'mischna', simcha = false } = {}) {
  const gelaende = gelaendeAus(baue({ torOffen, kammern, simcha }), (x, y) =>
    // Außerhalb der Höfe bleibt nur der Hang, jenseits der Ostmauer das Tal; die Treppen vor den Toren sind schon als Platten erfasst.
    x > BERG.x1 + 10
      ? talboden(x, y)
      : y > BERG.y1 + 8
        ? standhoehe(x, y)
        : y < 0 || y > ASARA.y1 || x < 0 || x > NASHIM.x1 + WAND + 6
          ? bergboden(x)
          : standhoehe(x, y),
  );
  return { ...gelaende, kammern };
}
/** Gelände aus gesammelten Hindernissen, Böden und Toren; sonst(x, y) = Boden, wo keine Platte liegt */
export function gelaendeAus({ hindernisse, platten, tore }, sonst) {
  const R = raster(
      hindernisse.map((q) =>
        q.art === 'rund' ? [q.x - q.r, q.x + q.r, q.y - q.r, q.y + q.r] : [q.x0, q.x1, q.y0, q.y1],
      ),
      VORRAT,
    ),
    P = raster(
      platten.map((p) => [p.x0, p.x1, p.y0, p.y1]),
      0,
    );
  // Kenngrößen dicht gepackt: a–d = x0, x1, y0, y1 oder x, y, r; dazu unten, oben und Merkmale
  const zahl = new Float64Array(hindernisse.length * 6),
    merkmal = new Uint8Array(hindernisse.length); // 1 rund, 2 niedrig, 4 steig
  hindernisse.forEach((q, i) => {
    zahl.set(q.art === 'rund' ? [q.x, q.y, q.r, 0, q.z0, q.z1] : [q.x0, q.x1, q.y0, q.y1, q.z0, q.z1], i * 6);
    merkmal[i] = (q.art === 'rund' ? 1 : 0) | (q.niedrig ? 2 : 0) | (q.steig ? 4 : 0);
  });

  function boden(x, y) {
    const k = P.iy(y) * P.nx + P.ix(x);
    for (let i = P.anfang[k + 1] - 1; i >= P.anfang[k]; i--) {
      const p = platten[P.liste[i]];
      if (x >= p.x0 && x <= p.x1 && y >= p.y0 && y <= p.y1)
        return p.z === p.zEnde ? p.z : p.z + ((p.zEnde - p.z) * (y - p.y0)) / (p.y1 - p.y0);
    }
    return sonst(x, y);
  }

  // Ergebnis von tiefster(): Richtung und Weg, um das Hindernis zu verlassen
  let wegX = 0,
    wegY = 0;
  /**
   * Nummer des Hindernisses, in dem ein Mensch an dieser Stelle am tiefsten steckt, oder −1.
   * messen: Es geht nicht ums Hinausschieben, sondern um den Abstand (platz).
   */
  function tiefster(x, y, z, r, h, stufe, messen = false) {
    let nr = -1,
      tiefe = FEIN;
    const weit = Math.max(0, r - VORRAT),
      i1 = R.ix(x + weit),
      j1 = R.iy(y + weit);
    for (let j = R.iy(y - weit); j <= j1; j++)
      for (let i = R.ix(x - weit); i <= i1; i++) {
        const k = j * R.nx + i;
        for (let l = R.anfang[k], ende = R.anfang[k + 1]; l < ende; l++) {
          const n = R.liste[l],
            o = n * 6,
            art = merkmal[n],
            oben = zahl[o + 5];
          if (zahl[o + 4] >= z + h - FEIN || oben <= z + (art & 2 ? 0 : stufe) + FEIN) continue;
          let d, // Abstand der Mitte vom Rand, innen negativ
            nx,
            ny;
          if (art & 1) {
            const dx = x - zahl[o],
              dy = y - zahl[o + 1],
              l2 = Math.sqrt(dx * dx + dy * dy);
            d = l2 - zahl[o + 2];
            if (r - d <= tiefe) continue;
            if (l2 > 1e-9) {
              nx = dx / l2;
              ny = dy / l2;
            } else {
              nx = 1;
              ny = 0;
            }
          } else {
            const x0 = zahl[o],
              x1 = zahl[o + 1],
              y0 = zahl[o + 2],
              y1 = zahl[o + 3],
              dx = x < x0 ? x - x0 : x > x1 ? x - x1 : 0,
              dy = y < y0 ? y - y0 : y > y1 ? y - y1 : 0;
            if (dx || dy) {
              d = Math.sqrt(dx * dx + dy * dy);
              if (r - d <= tiefe) continue;
              nx = dx / d;
              ny = dy / d;
            } else {
              const w = x - x0,
                e = x1 - x,
                s = y - y0,
                t = y1 - y,
                m = Math.min(w, e, s, t);
              d = -m;
              if (r - d <= tiefe) continue;
              nx = m === w ? -1 : m === e ? 1 : 0;
              ny = nx ? 0 : m === s ? -1 : 1;
            }
          }
          // Über Stufen und Rampen ragt der Umriss des Körpers: Je weiter weg, desto höher darf die nächste sein.
          let halb = r;
          if (art & 4) {
            const noetig = oben - z - stufe; // so weit muss die Mitte von dieser Stufe weg sein, höchstens r
            if (noetig <= Math.max(0, d) + FEIN) continue;
            if (!messen && noetig < r) halb = noetig;
            if (halb - d <= tiefe) continue;
          }
          nr = n;
          tiefe = halb - d;
          wegX = nx * tiefe;
          wegY = ny * tiefe;
        }
      }
    return nr;
  }
  function stoesst(x, y, z, { r = MENSCH.r, h = MENSCH.h, stufe = MENSCH.stufe } = {}) {
    const n = tiefster(x, y, z, r, h, stufe);
    return n < 0 ? null : hindernisse[n];
  }

  /** Abstand der Mitte eines Menschen vom nächsten Hindernis, höchstens weit; negativ mitten in einem. */
  function platz(x, y, z, weit = 2) {
    return tiefster(x, y, z, weit, MENSCH.h, MENSCH.stufe, true) < 0
      ? weit
      : weit - Math.sqrt(wegX * wegX + wegY * wegY);
  }

  // Ergebnis von setze()
  let ortX = 0,
    ortY = 0,
    ortZ = 0,
    beruehrt = null;
  /** Versucht, von (x, y, z) nach (zx, zy) zu treten; drückt aus Hindernissen heraus. Wahr, wenn der Ort frei ist. */
  function setze(x, y, z, zx, zy, r, h, stufe) {
    const grenze = 0.9 * r,
      vx = zx,
      vy = zy,
      ruck = 0.02 + 1.5 * Math.sqrt((zx - x) * (zx - x) + (zy - y) * (zy - y));
    for (let i = 0; i < 8; i++) {
      // Nie weiter als bis kurz vor den eigenen Halbmesser: So kann die Mitte kein Hindernis überspringen.
      if ((zx - x) * (zx - x) + (zy - y) * (zy - y) > grenze * grenze) return false;
      const b = boden(zx, zy);
      if (Math.abs(b - z) > stufe + FEIN) {
        beruehrt = KANTE;
        return false;
      }
      const n = tiefster(zx, zy, b, r, h, stufe);
      if (n < 0) {
        // Seitlich von einer Treppe hinab würde der Leib von den höheren Stufen weggestoßen: Dort geht es nicht hinunter.
        if ((zx - vx) * (zx - vx) + (zy - vy) * (zy - vy) > ruck * ruck) {
          beruehrt = KANTE;
          return false;
        }
        ortX = zx;
        ortY = zy;
        ortZ = b;
        return true;
      }
      beruehrt = hindernisse[n];
      zx += wegX;
      zy += wegY;
    }
    return false;
  }

  const istFrei = (x, y, r, h, stufe) => tiefster(x, y, boden(x, y), r, h, stufe) < 0;
  /** Der nächste Ort, an dem ein Mensch stehen kann, auf eine Viertelelle genau. */
  function frei(x, y, { r = MENSCH.r, h = MENSCH.h, stufe = MENSCH.stufe } = {}) {
    if (istFrei(x, y, r, h, stufe)) return [x, y];
    // Der gerade Weg hinaus genügt meistens; nur wenn ein kürzerer möglich ist, wird ringsum gesucht.
    let ax = x,
      ay = y,
      best = Infinity;
    for (let i = 0; i < 12; i++) {
      if (tiefster(ax, ay, boden(ax, ay), r, h, stufe) < 0) {
        best = Math.hypot(ax - x, ay - y);
        break;
      }
      ax += wegX;
      ay += wegY;
    }
    for (let ring = 0.25; ring < Math.min(best, 700); ring += 0.25) {
      const n = Math.max(16, Math.ceil(ring * 25));
      for (let i = 0; i < n; i++) {
        const w = (i / n) * 2 * Math.PI,
          rx = x + Math.cos(w) * ring,
          ry = y + Math.sin(w) * ring;
        if (istFrei(rx, ry, r, h, stufe)) return [rx, ry];
      }
    }
    return [ax, ay];
  }

  /**
   * Ein Schritt um (dx, dy). Die Höhe folgt immer dem Boden; z im Ort wird nicht gebraucht.
   * Große Schritte werden in Teile zerlegt, die kleiner sind als der halbe Halbmesser: So wird nichts übersprungen.
   */
  function bewege(ort, dx, dy, { r = MENSCH.r, h = MENSCH.h, stufe = MENSCH.stufe } = {}) {
    let { x, y } = ort,
      z = boden(x, y),
      an = null;
    const n0 = tiefster(x, y, z, r, h, stufe);
    if (n0 >= 0) {
      an = hindernisse[n0];
      [x, y] = frei(x, y, { r, h, stufe });
      z = boden(x, y);
    }
    const lang = Math.sqrt(dx * dx + dy * dy);
    if (!(lang > 0) || lang === Infinity) return { x, y, z, an };
    const n = Math.ceil(lang / (r / 2)),
      sx = dx / n,
      sy = dy / n,
      zuerstX = Math.abs(sx) >= Math.abs(sy);
    for (let i = 0; i < n; i++) {
      beruehrt = null;
      let geht = setze(x, y, z, x + sx, y + sy, r, h, stufe);
      const grund = beruehrt;
      if (!geht && sx && sy)
        // An einer Kante oder in einer Ecke: nur nach Osten/Westen oder nur nach Süden/Norden weiter
        geht = zuerstX
          ? setze(x, y, z, x + sx, y, r, h, stufe) || setze(x, y, z, x, y + sy, r, h, stufe)
          : setze(x, y, z, x, y + sy, r, h, stufe) || setze(x, y, z, x + sx, y, r, h, stufe);
      if (grund) an = grund;
      if (!geht || (ortX === x && ortY === y)) break; // jeder weitere Teilschritt ergäbe dasselbe
      x = ortX;
      y = ortY;
      z = ortZ;
    }
    return { x, y, z, an };
  }

  return { hindernisse, tore, boden, stoesst, platz, frei, bewege };
}
