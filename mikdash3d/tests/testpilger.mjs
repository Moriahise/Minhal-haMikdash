// Der Testpilger: läuft ohne Browser alle Böden des Mikdash ab und meldet, wo jemand durch eine Mauer kommt, irgendwo
// hineingerät, hängen bleibt oder einen Ort nicht erreicht.
//
// Er kennt vom Gelände nur die öffentliche Schnittstelle. Was gelten MUSS, steht hier selbst, aus Middot und masse.js:
// Mauern, Tore, Höfe, Höhen. Was ein Hindernis ist, rechnet er mit eigenen Formeln nach. Am Ende baut er Fehler ein
// (nur hier, nicht in src) und muss jeden davon finden; sonst wäre sein Schweigen nichts wert.
//
// Aufruf: node tests/testpilger.mjs
//   PILGER=5         fünfmal so viele Läufe und Stöße
//   STARTWERT=17     andere Zufallsreihe; jeder Fund nennt Ort, Startwert und Schritt
//   AUSFUEHRLICH=1   alle Beispiele statt der ersten sechs
import { ALTAR, ASARA, BERG, HEICHAL, HOEHE, TEKIAHAUS, TOR, TORE_NORD, TORE_SUED } from '../src/mikdash/masse.js';
import { PFORTE, TORSTAND } from '../src/mikdash/tore.js';
import { ORTE } from '../src/dienste/schema.js';
import { kammerliste } from '../src/mikdash/kammern.js';
import { erzeugeGelaende } from '../src/kern/gelaende.js';
import { GEHEN, LAUFEN, SCHRITT, erzeugeKern, voran } from '../src/kern/kern.js';
import { erzeugeWege } from '../src/kern/wege.js';
import { ORTE_ZU_FUSS } from '../src/oberflaechen/erleben/orte.js';

const MENGE = Number(process.env.PILGER) || 1,
  STARTWERT = Number(process.env.STARTWERT) || 1,
  R = 0.6,
  H = 3.5,
  STUFE = 1, // Middot 2:6: So hoch ist die Stufe zwischen Hof Jisraels und Hof der Kohanim
  EPS = 1e-3, // der Kern rundet auf 1/4096
  M = ASARA.mitte,
  t0 = performance.now();
const { floor, hypot, sqrt, max, min, abs, cos, sin, ceil, atan2, PI } = Math;
const n2 = (v) => Math.round(v * 100) / 100,
  ort = (x, y) => `(${n2(x)} | ${n2(y)})`;

/** Eigene Zufallsreihe, damit jeder Lauf wiederholbar ist */
function zufallAb(s) {
  s >>>= 0;
  return () => {
    s = (s + 0x9e3779b9) >>> 0;
    let t = s ^ (s >>> 16);
    t = Math.imul(t, 0x21f0aaad);
    t ^= t >>> 15;
    t = Math.imul(t, 0x735a2d97);
    return ((t ^ (t >>> 15)) >>> 0) / 4294967296;
  };
}

// ---------- Was gelten muss: Mauern ----------
const tor = (mitte, id, b = TOR.b) => [mitte - b / 2, mitte + b / 2, id]; // zehn Ellen breit, Middot 2:3
/** Mauern als Rechtecke [Name, x0, x1, y0, y1, Öffnungen]; Öffnung = [von, bis, id] entlang der langen Seite */
// Räume der Kammern reichen durch die Mauer der Asara bis an die Hofwand (Middot 5:3–4; Tamid 3:4) oder liegen unter dem
// Hof Jisraels (2:6). Ohne id: immer offen.
const REIHE = [135.9, 181.8],
  KELIM = [92.2, 107.8],
  SCHIR = [
    [43, 51],
    [84, 92],
  ];
const MAUERN = [
  // Tempelberg: zwei Tore im Süden, je eines im Westen, Norden und Osten (Middot 1:3)
  ['Umfassungsmauer Nord', -106, 406, -121, -115, [tor(150, 'tadi')]],
  ['Umfassungsmauer Süd', -106, 406, 385, 391, [tor(110, 'chulda-west'), tor(190, 'chulda-ost')]],
  ['Umfassungsmauer West', -106, -100, -121, 391, [tor(M, 'kiponos')]],
  ['Umfassungsmauer Ost', 400, 406, -121, 391, [tor(M, 'schuschan')]],
  // Asara (Middot 1:4–5)
  ['Nordmauer der Asara', -5, 192, -5, 0, [...TORE_NORD.map(([id, , x]) => tor(x, id)), REIHE]],
  ['Südmauer der Asara', -5, 192, 135, 140, [...TORE_SUED.map(([id, , x]) => tor(x, id)), REIHE, KELIM]],
  ['Westmauer der Asara', -5, 0, -5, 140, []], // »zwei im Westen, sie hatten keinen Namen« (Middot 2:6) fehlen im Modell
  // Zwei Pförtchen neben Nikanor (Middot 2:6)
  ['Ostmauer der Asara', 187, 192, -5, 140, [tor(M - 13, 'nikanor-nord', 3), tor(M, 'nikanor'), tor(M + 13, 'nikanor-sued', 3), ...SCHIR]], // prettier-ignore
  // Ezrat Naschim (Middot 2:5)
  ['Nordmauer der Ezrat Naschim', 192, 332, -5, 0, []],
  ['Südmauer der Ezrat Naschim', 192, 332, 135, 140, []],
  ['Ostmauer der Ezrat Naschim', 327, 332, -5, 140, [tor(M, 'nashim-ost')]],
  // Das Haus (Middot 4:7); die Öffnung des Ulam ist zwanzig Ellen breit (Middot 3:7)
  ['Haus westlich des Kodesch', HEICHAL.x0, HEICHAL.kodaschim[0], ...HEICHAL.hinten, []],
  ['Nordseite des Hauses', HEICHAL.x0, HEICHAL.torwand[1], HEICHAL.hinten[0], HEICHAL.innen[0], []],
  ['Südseite des Hauses', HEICHAL.x0, HEICHAL.torwand[1], HEICHAL.innen[1], HEICHAL.hinten[1], []],
  ['Kodesch HaKodaschim', HEICHAL.kodaschim[0], HEICHAL.traksin[1], ...HEICHAL.innen, []],
  ['Ostmauer des Heichal', ...HEICHAL.torwand, ...HEICHAL.innen, [tor(M, 'heichal')]],
  ['Ostmauer des Ulam', ...HEICHAL.ulamwand, ...HEICHAL.vorn, [tor(M, 'ulam', 20)]],
  ['Nordmauer des Ulam', ...HEICHAL.ulam, HEICHAL.vorn[0], HEICHAL.vorn[0] + 5, []],
  ['Südmauer des Ulam', ...HEICHAL.ulam, HEICHAL.vorn[1] - 5, HEICHAL.vorn[1], []],
  // Der Ulam steht nach Norden und Süden je fünfzehn Ellen über (Middot 4:7) und ist auch dort nach Westen zu.
  ['Westmauer des Ulam, Überstand Nord', 90, 95, HEICHAL.vorn[0], HEICHAL.hinten[0], []],
  ['Westmauer des Ulam, Überstand Süd', 90, 95, HEICHAL.hinten[1], HEICHAL.vorn[1], []],
].map(([name, x0, x1, y0, y1, durch]) => ({ name, x0, x1, y0, y1, durch, quer: x1 - x0 < y1 - y0 }));

/** In welcher Mauer steht die Mitte einer Figur? offen(id) sagt, ob ein Tor offen ist. Name oder null. */
function inMauer(x, y, offen) {
  // Oben auf der Mauer, am Haus der Tekia, steht man wirklich; hinauf führt noch kein Weg.
  if (x > BERG.x0 - 6 && x < BERG.x0 && y > TEKIAHAUS.turm && y < BERG.y1 + 6) return null;
  for (const w of MAUERN) {
    if (x <= w.x0 + 0.01 || x >= w.x1 - 0.01 || y <= w.y0 + 0.01 || y >= w.y1 - 0.01) continue;
    const s = w.quer ? y : x,
      t = w.durch.find(([a, b]) => s > a && s < b);
    if (!t) return w.name;
    if (!t[2]) return null;
    // Im geschlossenen Tor zum Beit HaMoked ist ein Pförtchen (Middot 1:7).
    if (t[2] === 'moked' && s > PFORTE.x0 && s < PFORTE.x1) return null;
    // Ist das Tor zu, darf man in der Laibung davor stehen, aber nicht in der Mitte der Mauer, wo die Flügel sind. Das
    // Tor des Heichal hat zwei Paar Flügel, innen und außen (Middot 4:1); dazwischen prüft pruefeTorschluss.
    if (!offen(t[2]) && t[2] !== 'heichal' && abs(w.quer ? x - (w.x0 + w.x1) / 2 : y - (w.y0 + w.y1) / 2) < 0.3)
      return `${w.name}, geschlossenes Tor ${t[2]}`;
  }
  return null;
}

// ---------- Was gelten muss: Höhen ----------
const K = HOEHE.kohanim;
const HOEHEN = [
  [181, 100, HOEHE.jisrael, 'Hof Jisraels'],
  [169, M, K, 'Hof der Kohanim, zweieinhalb Ellen über Jisrael (Middot 2:6)'],
  [5, M, K, 'hinter dem Haus (Middot 5:1)'],
  [262, M, HOEHE.nashim, 'Ezrat Naschim'],
  [194, M, HOEHE.jisrael, 'oben auf den fünfzehn Stufen (Middot 2:5)'],
  [100.5, M, HOEHE.heichal, 'Ulam, zwölf Stufen zu einer halben Elle (Middot 3:6)'],
  [80, M, HOEHE.heichal, 'Heichal'],
  [149, 64.5, K + ALTAR.maaracha, 'Umgang der Kohanim auf dem Altar (Middot 3:1)'],
  [134, 80, K + ALTAR.sowew, 'Sowew (Middot 3:1)'],
  [360, M, HOEHE.osttor, 'vor dem Soreg, Osten'],
];

// ---------- Was gelten muss: Orte ----------
// Stellen, an denen ein Mensch stehen können muss: [Name, x, y, Quelle, 'haus' = nur bei offenem Heichal]
const MUSS = [
  ['Tempelberg, Norden', 150, -60, 'Middot 2:1'],
  ['Tempelberg, Westen', -60, 200, 'Middot 2:1'],
  ['Tempelberg, Süden', 150, 260, 'Middot 2:1'],
  ['Tempelberg, Osten', 385, 200, 'Middot 2:1'],
  ['Durchgang Chulda West', 110, 388, 'Middot 1:3'],
  ['Durchgang Chulda Ost', 190, 388, 'Middot 1:3'],
  ['Durchgang Kiponos', -103, M, 'Middot 1:3'],
  ['Durchgang Schuschan', 403, M, 'Middot 1:3'],
  ['Chel im Norden', 100, -12, 'Middot 2:3'],
  ['Chel im Süden', 185.5, 147, 'Middot 2:3'],
  ['Chel im Westen', -10, 30, 'Middot 2:3'],
  ['Chel im Osten, vor den Stufen', 341, 100, 'Middot 2:3'],
  ['Chel im Osten, auf den Stufen', 335, 100, 'Middot 2:3'],
  ['Ezrat Naschim', 262, 100, 'Middot 2:5'],
  ['Kammer der Nesirim, Südosten', 300, 105, 'Middot 2:5'],
  ['Kammer des Holzes, Nordosten', 300, 30, 'Middot 2:5'],
  ['Kammer der Mezoraim, Nordwesten', 222, 30, 'Middot 2:5'],
  ['Kammer Beit Schemanja, Südwesten', 222, 105, 'Middot 2:5'],
  ['auf den fünfzehn Stufen', 206.2, M, 'Middot 2:5'],
  ['Durchgang Nikanor', 189.5, M, 'Middot 1:4'],
  ['Pförtchen nördlich von Nikanor', 188.5, M - 13, 'Middot 2:6'],
  ['Pförtchen südlich von Nikanor', 188.5, M + 13, 'Middot 2:6'],
  ['Hof Jisraels, Nordende', 184, 2, 'Middot 2:6'],
  ['Hof Jisraels, Südende', 184, 133, 'Middot 2:6'],
  ['Duchan, Norden', 174, 30, 'Middot 2:6'],
  ['Duchan, Süden', 174, 105, 'Middot 2:6'],
  ['Hof der Kohanim, Nordosten des Altars', 168, 57, 'Middot 5:1'],
  ['Schlachthaus, zwischen Tischen und Zwergsäulen', 150, 22, 'Middot 3:5; 5:2'],
  ['zwischen Ringen und Altar', 149, 56.5, 'Middot 5:2'],
  ['zwischen Rampe und Südmauer', 149, 130, 'Middot 5:2'],
  ['zwischen Ulam und Altar', 131.5, 92, 'Middot 3:6'],
  ['nördlich des Hauses', 50, 15, 'Middot 4:7'],
  ['südlich des Hauses', 50, 120, 'Middot 4:7'],
  ['elf Ellen hinter dem Kapporet, Norden', 5.5, 10, 'Middot 5:1'],
  ['elf Ellen hinter dem Kapporet, Süden', 5.5, 125, 'Middot 5:1'],
  ...TORE_NORD.map(([, name, x]) => ['Durchgang ' + name, x, -2, 'Middot 1:5']),
  ...TORE_SUED.map(([, name, x]) => ['Durchgang ' + name, x, 137, 'Middot 1:4']),
  ['Rampe des Altars, halbe Höhe', 149, 107, 'Middot 3:3'],
  ['Altar, Umgang Nordosten', 162.4, 64.5, 'Middot 3:1; Sewachim 5:3'],
  ['Altar, Umgang Nordwesten', 137, 63.1, 'Middot 3:1; Sewachim 5:3'],
  ['Altar, Umgang Südwesten', 137, 89.9, 'Middot 3:1; Sewachim 5:3'],
  ['Altar, Umgang Südosten', 161, 89.9, 'Middot 3:1; Sewachim 5:3'],
  ['Sowew im Osten', 164, 76, 'Middot 3:1; Sewachim 5:3'],
  ['Sowew im Norden', 149, 61.5, 'Middot 3:1; Sewachim 5:3'],
  ['Sowew im Westen', 134, 76, 'Middot 3:1; Sewachim 5:3'],
  ['Ulam, Nordende (Beit HaChalifot)', 100, 26, 'Middot 4:7'],
  ['Ulam, Südende (Beit HaChalifot)', 100, 109, 'Middot 4:7'],
  ['Stufen des Ulam, Nordende', 124, 42, 'Middot 3:6'],
  ['Stufen des Ulam, Südende', 124, 93, 'Middot 3:6'],
  ['Durchgang des Heichal', 92, M, 'Middot 4:1', 'haus'],
  ['im Heichal vor den Parochot', 51, M, 'Joma 5:1', 'haus'],
  ['im Heichal, Nordwesten', 51, 60, 'Middot 4:7', 'haus'],
  ['im Heichal, Südwesten', 51, 75, 'Middot 4:7', 'haus'],
  ['Beit HaMoked, Saal', 32, -12, 'Middot 1:6'],
  ['Beit HaMoked, Kammer der Lämmer', 22, -10, 'Middot 1:6'],
  ['Beit HaMoked, Kammer des Lechem HaPanim', 47.5, -10, 'Middot 1:6'],
  ['Beit HaMoked, Kammer der Altarsteine', 48, -19, 'Middot 1:6'],
  ['Beit HaMoked, Abstieg zum Tauchbad', 20, -23.8, 'Middot 1:6'],
];
// Orte aus dem Verzeichnis der Dienstblätter, an die es mit Absicht keinen Weg gibt. Wird einer geöffnet, schlägt die Prüfung an; dann gehört er hier heraus und nach MUSS.
const GESCHLOSSEN = {
  kodaschim: 'Kodesch HaKodaschim bleibt verschlossen',
};
// Diese beiden Kammern bleiben zu: Überliefert ist nur die Wache an ihnen (Middot 1:1).
const MASSIV = ['Kammer des Korban', 'Kammer der Parochet'];
const imHaus = (x, y) => x > HEICHAL.kodesch[0] && x < HEICHAL.torwand[1] && abs(y - M) < 10;
/** Alles, was erreichbar sein muss: [Name, x, y, nur bei offenem Heichal] */
const ZIELE = (kammern) => [
  ...kammerliste(kammern)
    .filter((k) => k.ort)
    .map((k) => [k.name, k.ort[0], k.ort[1], false]),
  ...MUSS.map(([name, x, y, , wo]) => [name, x, y, wo === 'haus']),
  ...ORTE_ZU_FUSS.map((o) => ['Erleben: ' + o.name, o.ort[0], o.ort[1], imHaus(...o.ort)]),
  ...Object.entries(ORTE)
    // das Tauchbad liegt unter dem Beit HaMoked, das Feld des Omer im Tal, das Haus der Tekia oben
    // auf der Mauer; dorthin führt kein Weg. Den Weg zum Schiloach, südlich dieser Karte, geht tests/wege.mjs.
    .filter(([id]) => !GESCHLOSSEN[id] && !['tewila', 'omerfeld', 'schiloach', 'tekiahaus'].includes(id))
    .map(([id, o]) => ['Dienstblatt: ' + id, o.x, o.y, imHaus(o.x, o.y)]),
];

// ---------- Eigene Rechnung: Wo passt ein Mensch hin? ----------
/**
 * Ein Mensch ist eine Säule von 0,6 Ellen Halbmesser. Bis zu einer Elle über dem Boden steigt er hinauf; darüber bis zu
 * seiner Größe darf nichts sein. An Stufen und Rampen (steig) zählt die Höhe dort, wo der Fuß hinkommt.
 */
function mass(G) {
  const Z = 2,
    X0 = -116,
    Y0 = -132,
    NX = 268,
    NY = 270,
    zellen = Array.from({ length: NX * NY }, () => []),
    ix = (x) => max(0, min(NX - 1, floor((x - X0) / Z))),
    iy = (y) => max(0, min(NY - 1, floor((y - Y0) / Z)));
  for (const q of G.hindernisse) {
    const [a, b, c, d] = q.art === 'rund' ? [q.x - q.r, q.x + q.r, q.y - q.r, q.y + q.r] : [q.x0, q.x1, q.y0, q.y1];
    for (let j = iy(c - 1); j <= iy(d + 1); j++)
      for (let i = ix(a - 1); i <= ix(b + 1); i++) zellen[j * NX + i].push(q);
  }
  /** Abstand der Mitte vom Rand eines Hindernisses, innen negativ */
  function abstand(q, x, y) {
    if (q.art === 'rund') return sqrt((x - q.x) ** 2 + (y - q.y) ** 2) - q.r;
    const dx = max(q.x0 - x, 0, x - q.x1),
      dy = max(q.y0 - y, 0, y - q.y1);
    return dx || dy ? sqrt(dx * dx + dy * dy) : -min(x - q.x0, q.x1 - x, y - q.y0, q.y1 - y);
  }
  /** Was einem Menschen mit den Füßen auf z an dieser Stelle im Weg ist, oder null */
  function steckt(x, y, z, r = R) {
    for (const q of zellen[iy(y) * NX + ix(x)]) {
      if (q.z0 >= z + H - EPS || q.z1 <= z + (q.niedrig ? 0 : STUFE) + EPS) continue;
      const d = abstand(q, x, y);
      if (d >= r || (q.steig && q.z1 <= z + STUFE + max(0, d) + EPS)) continue;
      return q;
    }
    return null;
  }
  const frei = (x, y, r = R) => !steckt(x, y, G.boden(x, y), r);
  /**
   * Ist die gerade Strecke frei: überall Platz, nirgends mehr als eine Elle auf einmal?
   * spiel: um so viel darf eine Stufe höher sein; mit schmalem r für »nicht nur eine Ecke gestreift«
   */
  function gerade(x, y, zx, zy, r = R, spiel = 0) {
    const n = ceil(hypot(zx - x, zy - y) / 0.05) || 1;
    let z = G.boden(x, y);
    for (let i = 0; i <= n; i++) {
      const px = x + ((zx - x) * i) / n,
        py = y + ((zy - y) * i) / n,
        b = G.boden(px, py);
      if (abs(b - z) > STUFE + spiel + EPS || steckt(px, py, b + spiel, r)) return false;
      z = b;
    }
    return true;
  }
  /**
   * Schneidet die gerade Strecke ein Hindernis, das höher ist als eine Stufe? Um eine Ecke geht ein Schritt in Wahrheit
   * im Winkel, die Strecke kürzt ihn ab; deshalb mit schmalerem Leib und einer Zehntelelle Spiel in der Höhe.
   */
  function schneidet(p, n) {
    const m = ceil(hypot(n.x - p.x, n.y - p.y) / 0.05) || 1,
      z = max(p.z, n.z) + 0.1;
    for (let i = 0; i <= m; i++) {
      const q = steckt(p.x + ((n.x - p.x) * i) / m, p.y + ((n.y - p.y) * i) / m, z, 0.35);
      if (q && q.z0 < min(p.z, n.z) + H) return q; // was nur über dem Kopf des Tieferen hängt, liegt nicht dazwischen
    }
    return null;
  }
  return { steckt, frei, gerade, schneidet };
}

/** Karte aller Stellen, an denen ein Mensch stehen kann, mit Nummern der zusammenhängenden Gebiete */
function karte(G, E, F) {
  const X0 = -112 + 0.007, // nicht genau auf den Kanten, die alle auf glatten Zahlen liegen
    Y0 = -127 + 0.007,
    NX = 524 / F + 1,
    NY = 526 / F + 1,
    hoch = new Float32Array(NX * NY).fill(NaN),
    gebiet = new Uint32Array(NX * NY),
    folge = new Int32Array(NX * NY),
    groesse = [0],
    probe = [null];
  for (let j = 0; j < NY; j++)
    for (let i = 0; i < NX; i++) {
      const x = X0 + i * F,
        y = Y0 + j * F,
        z = G.boden(x, y);
      if (!E.steckt(x, y, z)) hoch[j * NX + i] = z;
    }
  const neben = (p) => [p % NX ? p - 1 : -1, p % NX < NX - 1 ? p + 1 : -1, p - NX, p + NX],
    passt = (p, q) => q >= 0 && q < NX * NY && abs(hoch[p] - hoch[q]) <= STUFE + EPS;
  /** Läuft von einer Stelle aus alles ab; besuche(neu, von) sagt, ob die Stelle noch neu ist. */
  function flute(start, besuche) {
    let a = 0,
      e = 0;
    folge[e++] = start;
    while (a < e) {
      const p = folge[a++];
      for (const q of neben(p)) if (passt(p, q) && besuche(q, p)) folge[e++] = q;
    }
    return e;
  }
  const xy = (p) => [X0 + (p % NX) * F, Y0 + floor(p / NX) * F];
  for (let p = 0; p < NX * NY; p++) {
    if (gebiet[p] || hoch[p] !== hoch[p]) continue;
    const nr = groesse.length;
    gebiet[p] = nr;
    groesse.push(flute(p, (q) => !gebiet[q] && (gebiet[q] = nr)));
    probe.push(xy(p));
  }
  /** Der nächste freie Kartenpunkt, den man von einer Stelle aus geradeaus erreicht, höchstens weit daneben; sonst −1 */
  function naechste(x, y, weit = 1.1) {
    const i = Math.round((x - X0) / F),
      j = Math.round((y - Y0) / F),
      r = ceil(weit / F),
      frei = E.frei(x, y, R - EPS),
      reihe = [];
    for (let b = max(0, j - r); b <= min(NY - 1, j + r); b++)
      for (let a = max(0, i - r); a <= min(NX - 1, i + r); a++) {
        const p = b * NX + a,
          d = hypot(X0 + a * F - x, Y0 + b * F - y);
        if (gebiet[p] && d <= weit) reihe.push([d, p]);
      }
    reihe.sort((a, b) => a[0] - b[0]);
    return (reihe.find(([, p]) => !frei || E.gerade(x, y, ...xy(p), R - EPS)) ?? [0, -1])[1];
  }
  const wo = (x, y) => gebiet[naechste(x, y)] ?? 0;
  return { F, NX, NY, hoch, gebiet, groesse, probe, xy, naechste, neben, passt, flute, wo };
}

/**
 * Eigene Wegsuche auf der Karte, damit das Gelände auch ohne wege.js zu Fuß geprüft wird. Dieselbe Schnittstelle.
 */
function eigeneWege(E, L) {
  const herkunft = new Int32Array(L.NX * L.NY),
    kosten = new Float32Array(L.NX * L.NY),
    NEUN = [-L.NX - 1, -L.NX, -L.NX + 1, -1, 1, L.NX - 1, L.NX, L.NX + 1];
  herkunft.fill(-1);
  /** Kürzeste Wege von einer Stelle zu allen; dicht an Mauern und Kanten zählt jeder Schritt achtfach */
  function wachse(von) {
    herkunft.fill(-1);
    kosten.fill(Infinity);
    herkunft[von] = von;
    kosten[von] = 0;
    const faecher = Array.from({ length: 9 }, () => []);
    faecher[0].push(von);
    for (let k = 0, leer = 0; leer < 9; k++) {
      const jetzt = faecher[k % 9];
      leer = jetzt.length ? 0 : leer + 1;
      for (const p of jetzt)
        if (kosten[p] === k)
          for (const q of L.neben(p)) {
            if (!L.passt(p, q)) continue;
            const neu = k + (NEUN.every((d) => L.passt(q, q + d)) ? 1 : 8);
            if (neu >= kosten[q]) continue;
            kosten[q] = neu;
            herkunft[q] = p;
            faecher[neu % 9].push(q);
          }
      faecher[k % 9] = [];
    }
  }
  function weg([ax, ay], [bx, by]) {
    const a = L.naechste(ax, ay),
      b = L.naechste(bx, by);
    if (a < 0 || b < 0 || L.gebiet[a] !== L.gebiet[b]) return null;
    if (herkunft[a] < 0) wachse(a);
    // Beide Äste bis zur Wurzel, ohne das gemeinsame Ende: Das ist nicht immer der kürzeste Weg, aber immer einer.
    const [hin, her] = [a, b].map((p) => {
      const ast = [p];
      while (herkunft[p] !== p) ast.push((p = herkunft[p]));
      return ast;
    });
    while (hin.length > 1 && her.length > 1 && hin.at(-2) === her.at(-2)) [hin, her].forEach((ast) => ast.pop());
    const roh = [[ax, ay], ...[...hin, ...her.reverse()].map(L.xy), [bx, by]];
    // Glätten: so weit voraus, wie man geradeaus gehen kann, auch eine halbe Elle links und rechts davon
    const breit = ([x, y], [zx, zy]) => {
      const l = hypot(zx - x, zy - y) || 1,
        [qx, qy] = [(-(zy - y) / l) * 0.5, ((zx - x) / l) * 0.5];
      return [0, 1, -1].every((s) => E.gerade(x + s * qx, y + s * qy, zx + s * qx, zy + s * qy, s ? 0.1 : R));
    };
    const glatt = [roh[0]];
    for (let i = 0; i < roh.length - 1;) {
      const weit = [64, 32, 16, 8, 4, 2].find((n) => i + n < roh.length && breit(roh[i], roh[i + n])) ?? 1;
      glatt.push(roh[(i += weit)]);
    }
    return glatt;
  }
  return { weg, erreichbar: (a, b) => !!weg(a, b) };
}

// ---------- Die Prüfung ----------
/** Sammelt Funde nach Art; von jeder Art und Stelle nur das erste Beispiel */
function sammler() {
  const arten = new Map();
  return {
    arten,
    melde(art, text, stelle = '') {
      if (!arten.has(art)) arten.set(art, { zahl: 0, beispiele: new Map() });
      const a = arten.get(art);
      a.zahl++;
      if (!a.beispiele.has(stelle)) a.beispiele.set(stelle, text);
    },
  };
}
const gegend = (x, y) => `${floor(x / 6)},${floor(y / 6)}`;
const gezaehlt = { stellen: 0, schritte: 0, stoesse: 0, laeufe: 0, wege: 0 };

/**
 * Läuft ein Gelände ganz ab.
 * @param G Gelände
 * @param o.torOffen womit es gebaut ist
 * @param o.F Kantenlänge der Karte
 * @param o.menge Anteil der Läufe und Stöße
 * @param o.ganz auch jeden Stufenrand der Karte
 * @param o.zuFuss auch die Zielläufe durch den Kern
 */
function erkunde(
  G,
  { torOffen = true, kammern = 'mischna', F = 0.5, menge = 1, zuFuss = true, ganz = false, startwert = STARTWERT },
) {
  const S = sammler(),
    E = mass(G),
    L = karte(G, E, F),
    offen = (id) =>
      id === 'ulam' || (typeof torOffen === 'object' ? (torOffen[id] ?? id !== 'tadi') : torOffen && id !== 'tadi'),
    hausOffen = offen('heichal'),
    nacht = torOffen === TORSTAND.zu,
    alleZu = torOffen === false || nacht,
    haupt = L.wo(262, 100),
    zufall = zufallAb(startwert * 7919),
    winzig = (g) => L.groesse[g] * F * F < 2, // Winkel, die nur in Berührung mit dem Nachbargebiet stehen; siehe 7.
    aus = (reihe) => reihe[floor(zufall() * reihe.length)];
  gezaehlt.stellen += L.NX * L.NY;

  // 1. Jede Stelle der Karte: keine Mauer betretbar, nichts außerhalb des Modells
  for (let p = 0; p < L.gebiet.length; p++) {
    if (!L.gebiet[p]) continue;
    const [x, y] = L.xy(p),
      w = inMauer(x, y, offen);
    if (w) S.melde('Mauer', `${ort(x, y)}: Ein Mensch kann in »${w}« stehen, Boden ${n2(L.hoch[p])}`, w);
    const treppe = y > BERG.y1 && x > 160 && x < 220; // am östlichen Chulda-Tor geht es hinab in die Stadt
    if (x < BERG.x0 - 8 || x > BERG.x1 + 8 || y < BERG.y0 - 8 || (y > BERG.y1 + 8 && !treppe))
      S.melde('Hinaus', `${ort(x, y)} liegt außerhalb des Modells und ist begehbar`, gegend(x, y));
  }

  // 2. Höhen
  for (const [x, y, soll, was] of HOEHEN)
    if (abs(G.boden(x, y) - soll) > 0.02)
      S.melde('Höhe', `${ort(x, y)} ${was}: Boden ${n2(G.boden(x, y))} statt ${n2(soll)}`, was);

  // 3. Erreichbarkeit
  if (alleZu) {
    // Jeder Hof ist für sich, von keinem führt etwas in den nächsten; nur das Pförtchen verbindet Beit HaMoked und Asara,
    // und in der Nacht steht das Osttor der Ezrat Naschim offen.
    const verbunden = ['Asara, Beit HaMoked', nacht && 'Tempelberg, Ezrat Naschim'];
    const hoefe = [['Tempelberg', 150, -60], ['Ezrat Naschim', 262, 100], ['Asara', 168, 57], ['Beit HaMoked', 35, -9], ['Heichal', 80, M], ['Chulda-Tor außen', 190, 390]]; // prettier-ignore
    for (const [i, [a, ax, ay]] of hoefe.entries()) {
      if (!L.wo(ax, ay)) S.melde('Unerreichbar', `${a} ${ort(ax, ay)}: kein Platz`, a);
      for (const [b, bx, by] of hoefe.slice(i + 1))
        if (verbunden.includes(`${a}, ${b}`)) {
          if (L.wo(ax, ay) !== L.wo(bx, by)) S.melde('Unerreichbar', `Nachts kein Weg von »${a}« nach »${b}«`, a + b);
        } else if (L.wo(ax, ay) === L.wo(bx, by))
          S.melde('Loch', `Bei geschlossenen Toren führt ein Weg von »${a}« nach »${b}«`, a + b);
    }
  } else {
    for (const [name, x, y, haus] of ZIELE(kammern)) {
      if (haus && !hausOffen) continue;
      const g = L.wo(x, y);
      if (g !== haupt) S.melde('Unerreichbar', `${name} ${ort(x, y)}: ${g ? 'abgeschnitten' : `kein Platz, »${E.steckt(x, y, G.boden(x, y))?.was}«`}`, name); // prettier-ignore
    }
    if (!hausOffen && L.wo(80, M) === haupt) S.melde('Loch', 'Der Heichal ist trotz geschlossenem Tor offen', 'haus');
  }
  for (const [id, grund] of Object.entries(GESCHLOSSEN))
    for (let a = -3; a <= 3; a++)
      for (let b = -3; b <= 3; b++)
        if (E.frei(ORTE[id].x + a, ORTE[id].y + b))
          S.melde('Loch', `${ort(ORTE[id].x + a, ORTE[id].y + b)}: Platz für einen Menschen, aber: ${grund}`, id);

  // 4. Stöße von Stellen an Mauern und Stufen in acht Richtungen: Was frei ist, muss gelingen, hin und zurück; was
  // versperrt ist, muss aufhalten.
  const rand = [],
    freie = [];
  for (let p = L.NX; p < L.gebiet.length - L.NX; p++)
    if (L.gebiet[p] && L.neben(p).some((q) => !L.passt(p, q) || abs(L.hoch[q] - L.hoch[p]) > 0.3)) rand.push(p);
  while (freie.length < 500) {
    const p = floor(zufall() * L.gebiet.length);
    if (L.gebiet[p]) freie.push(p);
  }
  /** Was nach jedem Schritt gilt; (zx, zy) = wohin er geradeaus geführt hätte. Falsch, wenn der Lauf hier endet. */
  function pruefeSchritt(p, n, zx, zy, woher, hoechstens = hypot(zx - p.x, zy - p.y)) {
    gezaehlt.schritte++;
    const wo = `${ort(p.x, p.y)} → ${ort(zx, zy)}, angekommen ${ort(n.x, n.y)}, ${woher}`,
      stelle = gegend(p.x, p.y);
    if (!(Number.isFinite(n.x) && Number.isFinite(n.y) && Number.isFinite(n.z))) {
      S.melde('Rechenfehler', wo, stelle);
      return false;
    }
    const b = G.boden(n.x, n.y),
      q = E.steckt(n.x, n.y, b, R - EPS),
      w = inMauer(n.x, n.y, offen);
    if (q) S.melde('Steckt', `${wo}: in »${q.was}«`, stelle);
    if (w) S.melde('Mauer', `${wo}: in »${w}«`, w);
    if (abs(n.z - b) > EPS) S.melde('Höhe', `${wo}: Füße auf ${n2(n.z)}, Boden ${n2(b)}`, stelle);
    // Wer um eine Ecke oder von einer Stufe tritt, wird zur Seite geschoben, aber höchstens um den halben Leib.
    if (hypot(n.x - p.x, n.y - p.y) > hoechstens + R / 2) S.melde('Sprung', `${wo}: weiter als möglich`, stelle);
    return !q;
  }
  /**
   * Wer steht, obwohl er gehen will: Gerade vor einer Wand darf er das. Er hängt aber, wenn er auch bei zwanzig Grad
   * weiter links und rechts steht, obwohl bis sechzig Grad daneben eine ganze Elle frei ist.
   */
  function pruefeStillstand(p, w, an, woher) {
    const steht = (a) => {
      const n = G.bewege(p, cos(w + a) * 0.3, sin(w + a) * 0.3);
      return hypot(n.x - p.x, n.y - p.y) < 0.03;
    };
    if (!steht(0) || !steht(0.35) || !steht(-0.35)) return;
    const a = [0, 0.25, -0.25, 0.5, -0.5, 0.75, -0.75, 1, -1].find((a) => E.gerade(p.x, p.y, p.x + cos(w + a), p.y + sin(w + a), R - EPS)); // prettier-ignore
    if (a !== undefined)
      S.melde('Hänger', `${ort(p.x, p.y)}, Richtung ${n2((w * 180) / PI)}°: steht${an ? ` an »${an.was}«` : ''}, obwohl es ${n2((a * 180) / PI)}° daneben weitergeht, ${woher}`, gegend(p.x, p.y)); // prettier-ignore
  }
  for (let i = floor(9000 * menge); i > 0; i--) {
    const [x, y] = L.xy(aus(rand)),
      w = (floor(zufall() * 8) * PI) / 4,
      weit = aus([0.05, 0.14, 0.29, 0.58, 1.3]),
      p = { x, y, z: G.boden(x, y) },
      [zx, zy] = [x + cos(w) * weit, y + sin(w) * weit],
      n = G.bewege(p, zx - x, zy - y),
      woher = `Stoß ${i}, Startwert ${startwert}`;
    gezaehlt.stoesse++;
    if (!pruefeSchritt(p, n, zx, zy, woher)) continue;
    const quer = weit < 0.6 && E.schneidet(p, n);
    if (quer) S.melde('Quer durch', `${ort(x, y)} → ${ort(n.x, n.y)}: durch »${quer.was}«, ${woher}`, quer.was);
    if (hypot(n.x - x, n.y - y) < 0.1 * weit) pruefeStillstand(p, w, n.an, woher);
    if (!E.gerade(x, y, zx, zy)) continue;
    // An einer schrägen Kante darf ein Teilschritt verloren gehen, der nächste gelingt.
    if (hypot(n.x - zx, n.y - zy) > R / 2)
      S.melde('Hänger', `${ort(x, y)} → ${ort(zx, zy)} ist frei, kommt aber nur bis ${ort(n.x, n.y)} an »${n.an?.was}«, ${woher}`, gegend(x, y)); // prettier-ignore
    const r = G.bewege(n, x - n.x, y - n.y);
    if (hypot(r.x - x, r.y - y) > R / 2)
      S.melde('Einbahn', `${ort(zx, zy)} → ${ort(x, y)} geht nicht zurück, nur bis ${ort(r.x, r.y)}, ${woher}`, gegend(x, y)); // prettier-ignore
  }

  // Alle Stufenränder mit kleinen Schritten, wie sie das Bild macht: Niemand wird mit einem Ruck versetzt.
  if (ganz)
    for (const p of rand) {
      if (!L.neben(p).some((q) => L.passt(p, q) && abs(L.hoch[q] - L.hoch[p]) > 0.3)) continue;
      const [x, y] = L.xy(p);
      for (let i = 0; i < 8; i++) {
        const [dx, dy] = [cos((i * PI) / 4) * 0.05, sin((i * PI) / 4) * 0.05];
        pruefeSchritt({ x, y }, G.bewege({ x, y, z: L.hoch[p] }, dx, dy), x + dx, y + dy, 'Stufenrand');
      }
    }

  // Wo ein Lauf schon einmal hängen blieb: zwischen Schofar und den halbrunden Stufen der Ezrat Naschim
  for (const seite of [1, -1]) {
    const [x, y] = [194.27, M + seite * 14.82];
    if (E.frei(x, y, R - EPS)) pruefeStillstand({ x, y, z: G.boden(x, y) }, (seite * PI) / 4, null, 'Nachstellung');
  }

  // 5. Sehr große Schritte: Man bleibt in dem Gebiet, in dem man ist.
  for (let i = floor(1200 * menge); i > 0; i--) {
    const q = aus(i % 2 ? rand : freie),
      [x, y] = L.xy(q),
      w = zufall() * 2 * PI,
      weit = 2 + zufall() ** 3 * 300,
      n = G.bewege({ x, y, z: L.hoch[q] }, cos(w) * weit, sin(w) * weit),
      woher = `großer Schritt ${i}, Startwert ${startwert}`;
    const [zx, zy] = [x + cos(w) * weit, y + sin(w) * weit];
    if (!pruefeSchritt({ x, y }, n, zx, zy, woher)) continue;
    // Das Spiel hebt auch den Kopf: Was nur dadurch gestreift wird (Schwelle über den Stufen), zählt nicht.
    if (hypot(n.x - zx, n.y - zy) < 1e-6 && ![0.1, 0].some((spiel) => E.gerade(x, y, zx, zy, 0.35, spiel)))
      S.melde('Quer durch', `${ort(x, y)} → ${ort(zx, zy)} geradewegs, obwohl etwas dazwischen ist, ${woher}`, gegend(zx, zy)); // prettier-ignore
    const g = L.wo(n.x, n.y);
    if (g && g !== L.gebiet[q] && !winzig(g) && !winzig(L.gebiet[q]))
      S.melde('Loch', `${ort(x, y)} um ${n2(weit)} Ellen nach ${ort(n.x, n.y)}: in ein getrenntes Gebiet, ${woher}`, gegend(n.x, n.y)); // prettier-ignore
  }

  // 6. Zufallsläufe über voran, wie Kern und Bild sie rechnen: gehend und laufend, mit 1/60 bis 1/10 Sekunde. Die
  // Hälfte beginnt an Engstellen, und dorthin zieht es die Figur zurück.
  const ENG = [[50, M], [50, 59.5], [50, 75.5], [87, M], [97, M], [112, M], [189, M], [189, 54.5], [193, 41], [193, 94], [121, 109], [149, 121], [149, 91], [134.8, 89], [335, M], [343, M], [110, 384], [-99, M], [122, 134], [35, 1], [173, 45], [150, 22], [88, 25], [88, 110]].filter(([x, y]) => L.wo(x, y)); // prettier-ignore
  const spielraum = (p, weit) => {
    let best = 0;
    for (let a = 0; a < 32; a++) {
      const n = G.bewege(p, cos((a * PI) / 16) * weit, sin((a * PI) / 16) * weit);
      best = max(best, hypot(n.x - p.x, n.y - p.y));
    }
    return best;
  };
  for (let l = 0; l < max(1, Math.round(72 * menge)); l++) {
    const reihe = startwert * 1000 + l,
      z = zufallAb(reihe),
      anker = l % 2 ? ENG[(l >> 1) % ENG.length] : L.xy(freie[floor(z() * freie.length)]),
      p0 = L.xy(L.naechste(...anker)),
      dt = [1 / 60, SCHRITT, 0.1][l % 3],
      tempo = l % 4 ? LAUFEN : GEHEN;
    let f = { x: p0[0], y: p0[1], z: G.boden(...p0), vx: 0, vy: 0 },
      wunsch = [0, 0],
      bis = 0,
      g = L.wo(f.x, f.y);
    gezaehlt.laeufe++;
    for (let s = 0; s < 700; s++) {
      const woher = `Lauf ab ${ort(...p0)}, Startwert ${reihe}, Schritt ${s}, dt ${n2(dt)}`;
      if (s >= bis) {
        const zurueck = l % 2 && hypot(f.x - anker[0], f.y - anker[1]) > 6 && z() < 0.6,
          w = zurueck ? atan2(anker[1] - f.y, anker[0] - f.x) + z() - 0.5 : z() * 2 * PI;
        wunsch = [cos(w) * tempo, sin(w) * tempo];
        bis = s + ceil((0.4 + z() * 2.5) / dt);
      }
      const n = voran(G, f, wunsch, dt),
        an = min(1, 0.35 * (dt / SCHRITT)), // so nähert sich voran dem Wunsch; hier nur für die Meldung nachgerechnet
        [vx, vy] = [f.vx + (wunsch[0] - f.vx) * an, f.vy + (wunsch[1] - f.vy) * an];
      if (!pruefeSchritt(f, n, f.x + vx * dt, f.y + vy * dt, woher, tempo * dt)) break;
      const quer = E.schneidet(f, n);
      if (quer) S.melde('Quer durch', `${ort(f.x, f.y)} → ${ort(n.x, n.y)}: durch »${quer.was}«, ${woher}`, quer.was);
      if (hypot(n.x - f.x, n.y - f.y) < 0.1 * hypot(vx, vy) * dt && hypot(vx, vy) > 1) {
        pruefeStillstand(f, atan2(vy, vx), n.an, woher);
        if (spielraum(n, 0.6) < 0.1) {
          S.melde('Falle', `${ort(n.x, n.y)}: kein Schritt mehr möglich, ${woher}`, gegend(n.x, n.y));
          break;
        }
      }
      if (s % 20 === 19) {
        const jetzt = L.wo(n.x, n.y);
        if (jetzt && g && jetzt !== g && !winzig(jetzt) && !winzig(g))
          S.melde('Loch', `${ort(n.x, n.y)}: in ein getrenntes Gebiet geraten, ${woher}`, gegend(n.x, n.y));
        g ||= jetzt;
      }
      f = n;
    }
  }

  // 7. Hingestellt: Wer irgendwohin gesetzt wird, auch in eine Mauer, steht danach frei und kommt fort.
  function hingestellt(x, y, woher) {
    const n = G.bewege({ x, y, z: G.boden(x, y) }, 0, 0),
      q = E.steckt(n.x, n.y, G.boden(n.x, n.y), R - EPS);
    if (q) S.melde('Steckt', `an ${ort(x, y)} gesetzt, steht bei ${ort(n.x, n.y)} in »${q.was}«, ${woher}`, gegend(x, y)); // prettier-ignore
    else if (spielraum(n, 1.5) < 0.5)
      S.melde('Falle', `an ${ort(x, y)} gesetzt, steht bei ${ort(n.x, n.y)} und kommt nicht mehr fort, ${woher}`, gegend(x, y)); // prettier-ignore
  }
  for (let i = floor(2500 * menge); i > 0; i--) {
    const [a, b] = i % 2 ? L.xy(aus(rand)) : [BERG.x0 + zufall() * 500, BERG.y0 + zufall() * 500],
      um = i % 2 ? 3 : 0;
    hingestellt(a + (zufall() - 0.5) * um, b + (zufall() - 0.5) * um, `Setzen ${i}, Startwert ${startwert}`);
  }
  for (let g = 1; g < L.groesse.length; g++) if (winzig(g)) hingestellt(...L.probe[g], 'Insel der Karte'); // prettier-ignore

  // 8. Jedes offene Tor gerade hindurch, in beiden Richtungen, mittig und an beiden Seiten
  for (const t of G.tore) {
    // blind: Die Pförtchen neben Nikanor enden über den Stufen.
    if (t.blind || !t.offen || !offen(t.id)) continue;
    const [vx, vy] = t.quer ? [1, 0] : [0, 1];
    for (const r of [1, -1])
      for (const s of [-1, 0, 1]) {
        const seite = s * (t.breite / 2 - R - 1),
          x = t.mitte[0] - r * vx * 4.5 + vy * seite,
          y = t.mitte[1] - r * vy * 4.5 + vx * seite;
        if (!E.frei(x, y)) continue; // hinter den äußeren Toren endet das Modell
        let f = { x, y, z: G.boden(x, y), vx: 0, vy: 0 };
        for (let i = 0; i < 40; i++) f = voran(G, f, [r * vx * LAUFEN, r * vy * LAUFEN], 0.1);
        const hinter = (t.quer ? f.x - t.mitte[0] : f.y - t.mitte[1]) * r;
        if (hinter < 2)
          S.melde('Tor', `${t.name}: von ${ort(x, y)} geradeaus nur bis ${ort(f.x, f.y)}, an »${f.an?.was}«`, t.id);
      }
  }

  // 9. Zielläufe durch den ganzen Kern: laufend zu jedem Ort und zurück
  function laufeZiele(wege, wessen) {
    const von = [262, 100],
      k = erzeugeKern({ gelaende: G, wege, startwert, figuren: [{ id: 'pilger', x: von[0], y: von[1] }] }),
      f = () => k.zustand.figuren.pilger;
    const ziele = ZIELE(kammern)
      .filter(([, x, y, haus]) => (hausOffen || !haus) && L.wo(x, y) === haupt)
      .filter((_, i) => menge >= 1 || (i + startwert) % ceil(1 / menge) === 0)
      .map(([name, x, y]) => [name, ...(E.frei(x, y) ? [x, y] : L.xy(L.naechste(x, y)))])
      .flatMap((q) => (menge >= 1 ? [q, ['zurück von ' + q[0], ...von]] : [q]));
    for (const [name, x, y] of ziele) {
      gezaehlt.wege++;
      const ab = ort(f().x, f().y);
      k.befehl({ wer: 'pilger', art: 'geheZu', ziel: [x, y], tempo: LAUFEN });
      let ende;
      for (let s = 0; !ende && s < 6000; s++) {
        const p = { x: f().x, y: f().y, z: f().z };
        ende = k.schritt().find((e) => ['angekommen', 'haengt', 'keinWeg', 'abgelehnt'].includes(e.art))?.art;
        const n = f(),
          q = E.steckt(n.x, n.y, G.boden(n.x, n.y), R - EPS) ?? E.schneidet(p, n);
        gezaehlt.schritte++;
        if (q) S.melde('Steckt', `${ort(n.x, n.y)} in »${q.was}«, von ${ab} nach ${name}, ${wessen}`, gegend(n.x, n.y)); // prettier-ignore
      }
      const da = hypot(f().x - x, f().y - y);
      if (ende !== 'angekommen' || da > 0.5)
        S.melde('Ziel verfehlt', `${name} ${ort(x, y)} von ${ab}: ${ende ?? 'nach fünf Minuten nicht da'} bei ${ort(f().x, f().y)}, ${wessen}`, name); // prettier-ignore
    }
  }
  if (zuFuss && !alleZu) laufeZiele(eigeneWege(E, L), 'eigene Wegsuche');
  return { kammern, G, S, E, L, haupt, laufeZiele, menge, aus, freie, rand };
}

// ---------- Tore, die zugehen ----------
/** Am Abend geht das Tor des Heichal zu. Wer gerade darin steht, darf nicht zwischen den Flügeln eingesperrt bleiben. */
function pruefeTorschluss(S, art) {
  const bei = (stand) => erzeugeGelaende({ ...art, torOffen: { heichal: stand === 'offen' } }),
    offen = bei('offen'),
    zu = bei('zu'),
    [w0, w1] = HEICHAL.torwand;
  for (let x = w0 - 1.5; x <= w1 + 1.5; x += 0.25)
    for (const y of [M - 3.5, M, M + 3.5]) {
      const k = erzeugeKern({ gelaende: (t) => (t === 'offen' ? offen : zu), figuren: [{ id: 'pilger', x, y }] });
      k.befehl({ art: 'tore', stand: 'zu' });
      k.schritt();
      const f = k.zustand.figuren.pilger,
        west = zu.bewege(f, -12, 0).x,
        ost = zu.bewege(f, 12, 0).x;
      if (west > w0 && ost < w1)
        S.melde('Falle', `Das Tor des Heichal schließt, während jemand bei ${ort(x, y)} darin steht: Er ist zwischen den Flügeln eingesperrt, x ${n2(west)} bis ${n2(ost)}`, 'Torschluss'); // prettier-ignore
    }
}

// ---------- Wegsuche aus src ----------
/** Vergleicht wege.js mit der Karte und lässt den Kern damit laufen. */
function pruefeWege(W, { kammern, G, S, E, L, haupt, laufeZiele, menge, aus, freie, rand }) {
  const benannt = ZIELE(kammern).filter(([, x, y]) => L.wo(x, y)),
    stelle = (reihe) => ['', ...L.xy(aus(reihe))];
  for (let i = floor(400 * menge); i > 0; i--) {
    const [an, ax, ay] = i % 4 ? aus(benannt) : stelle(i % 8 ? rand : freie),
      [bn, bx, by] = i % 3 ? aus(benannt) : stelle(i % 6 ? rand : freie),
      soll = L.wo(ax, ay) === L.wo(bx, by),
      weg = W.weg([ax, ay], [bx, by]),
      name = `${an} ${ort(ax, ay)} → ${bn} ${ort(bx, by)}`;
    gezaehlt.wege++;
    if (!!weg !== soll || W.erreichbar([ax, ay], [bx, by]) !== soll)
      S.melde('Wegsuche', `${name}: ${soll ? 'findet keinen Weg' : 'nennt einen Weg, wo keiner ist'}`, name);
    if (!weg || !soll) continue;
    for (const [[x, y], [wx, wy], was] of [
      [[ax, ay], weg[0], 'beginnt'],
      [[bx, by], weg.at(-1), 'endet'],
    ])
      // prettier-ignore
      if (hypot(wx - x, wy - y) > (E.frei(x, y) ? 0.01 : 3.5))
        S.melde('Wegsuche', `${name}: ${was} bei ${ort(wx, wy)}`, was);
    for (let j = 1; j < weg.length; j++) {
      const [[x, y], [zx, zy]] = [weg[j - 1], weg[j]];
      if (E.gerade(x, y, zx, zy, R - EPS)) continue;
      // Eine Ecke zu streifen schadet nicht, solange man trotzdem ankommt; dem Kern gilt ein Punkt mit 0,3 als erreicht.
      const n = G.bewege({ x, y, z: G.boden(x, y) }, zx - x, zy - y),
        daneben = hypot(n.x - zx, n.y - zy);
      if (daneben > 0.3)
        S.melde('Wegsuche', `${name}: Stück ${j}, ${ort(x, y)} → ${ort(zx, zy)}, ist nicht frei; an »${n.an?.was}« kommt man ${n2(daneben)} Ellen daneben an`, gegend(zx, zy)); // prettier-ignore
    }
  }
  // Ins Verschlossene führt kein Weg, von keiner Seite. In massive Kammern auch nicht; liegt ein Ziel nur bis dreieinhalb
  // Ellen tief darin, endet der Weg davor.
  const zu = Object.entries(GESCHLOSSEN).map(([id, grund]) => [grund, ORTE[id].x, ORTE[id].y]);
  for (const was of MASSIV) {
    const q = G.hindernisse.find((h) => h.was === was);
    if (!q) S.melde('Loch', `»${was}« ist kein massiver Bau mehr; dann gehört die Kammer nach MUSS`, was);
    else zu.push([`»${was}« ist im Modell massiv`, (q.x0 + q.x1) / 2, (q.y0 + q.y1) / 2]);
  }
  for (const [grund, x, y] of zu)
    for (const von of [
      [262, 100],
      [131.5, M],
      [100.5, M],
      [55, M],
      [100, -12],
    ]) {
      // prettier-ignore
      if (L.wo(...von) !== haupt) continue;
      const ende = W.weg(von, [x, y])?.at(-1);
      if (
        ende &&
        (x > HEICHAL.kodaschim[0] && x < HEICHAL.traksin[1] && abs(y - M) < 10 ? true : !E.frei(...ende, R - EPS))
      )
        S.melde('Wegsuche', `von ${ort(...von)} nach ${ort(x, y)}: Weg bis ${ort(...ende)}, aber: ${grund}`, grund);
    }
  laufeZiele(W, 'wege.js');
}

// ---------- Ausweichen ----------
/** Zwei Gruppen kommen sich entgegen, unmittelbar über ausweichen und voran, noch ohne den Kern */
function pruefeAusweichen(S, G, ausweichen) {
  const E = mass(G),
    vEcht = (f) => ({ ...f, vx: f.wx, vy: f.wy });
  // [Name, x, y, Richtung des Durchgangs, Breite]; je Seite so viele nebeneinander, wie dort zwei Reihen Platz haben
  const stellen = [
    ['Tor Nikanor', 189.5, M, [1, 0], 7],
    ['Korbantor', 80, -2.5, [0, 1], 7],
    ['Osttor der Ezrat Naschim', 329.5, M, [1, 0], 7],
    ['offener Hof', 262, 104, [1, 0], 12],
    ['Tor des Heichal', 92, M, [1, 0], 7],
  ];
  for (const [name, x, y, [vx, vy], breit] of stellen)
    for (const [gruppe, reihen] of [
      ['zwei Einzelne', [0]],
      ['Paare', [-0.25, 0.25]],
      ['zwei Paare hintereinander', [-0.25, 0.25, -0.25, 0.25]],
    ]) {
      // prettier-ignore
      for (const dt of [SCHRITT, 0.1]) {
        const leute = [];
        for (const r of [1, -1])
          for (const [i, q] of reihen.entries()) {
            const weit = 9 + 3 * floor(i / 2),
              px = x - r * vx * weit + vy * q * breit,
              py = y - r * vy * weit + vx * q * breit;
            if (!E.frei(px, py)) continue;
            leute.push({ x: px, y: py, z: G.boden(px, py), vx: 0, vy: 0, seite: r, zx: x + r * vx * weit + vy * q * breit, zy: y + r * vy * weit + vx * q * breit }); // prettier-ignore
          }
        let nah = Infinity,
          wo = null,
          s = 0;
        const woher = `${name}, ${gruppe}, dt ${n2(dt)}`;
        for (; s * dt < 30 && leute.some((f) => !f.da); s++) {
          for (const f of leute) {
            const [dx, dy] = [f.zx - f.x, f.zy - f.y],
              l = hypot(dx, dy);
            f.da ||= ((f.x - x) * vx + (f.y - y) * vy) * f.seite > 6;
            [f.wx, f.wy] = f.da ? [0, 0] : [(dx / l) * GEHEN, (dy / l) * GEHEN];
          }
          const w = leute.map((f) => ausweichen(vEcht(f), leute.filter((n) => n !== f)));
          leute.forEach((f, i) => {
            const v = w[i];
            if (!Number.isFinite(v?.vx + v?.vy) || hypot(v.vx, v.vy) > hypot(f.wx, f.wy) + 1e-9)
              S.melde('Ausweichen', `${woher}, Schritt ${s}: Tempo ${JSON.stringify(v)} statt höchstens ${GEHEN}`, 'Tempo'); // prettier-ignore
            const n = voran(G, f, [v?.vx || 0, v?.vy || 0], dt),
              q = E.steckt(n.x, n.y, G.boden(n.x, n.y), R - EPS);
            if (q) S.melde('Ausweichen', `${woher}, Schritt ${s}: ${ort(n.x, n.y)} in »${q.was}« gedrängt`, 'Mauer');
            Object.assign(f, n);
          });
          leute.forEach((a, i) =>
            leute.slice(i + 1).forEach((b) => {
              const d = hypot(a.x - b.x, a.y - b.y);
              if (d < nah && !a.da && !b.da) [nah, wo] = [d, `${ort(a.x, a.y)}, Schritt ${s}`];
            }),
          );
        }
        if (nah < 2 * R - 0.1) S.melde('Ausweichen', `${woher}: Zwei stoßen zusammen, Abstand ${n2(nah)} bei ${wo}`, name + gruppe); // prettier-ignore
        const steht = leute.filter((f) => !f.da);
        if (steht.length) S.melde('Ausweichen', `${woher}: ${steht.length} kommen nicht vorbei, stehen bei ${steht.map((f) => ort(f.x, f.y)).join(', ')}`, name + gruppe); // prettier-ignore
      }
    }
}

// ---------- Eingebaute Fehler ----------
/**
 * Dasselbe Gelände mit geänderten Hindernissen oder Böden in einem Rechteck. Darin geht ein eigener, einfacher Schritt,
 * überall sonst der wirkliche. So trifft ein Fehler die Prüfung genau so, wie er im Gelände stünde.
 */
function geflickt(G, [x0, x1, y0, y1], { hindernisse = (h) => h, boden = (x, y, z) => z }) {
  const N = { ...G, hindernisse: hindernisse(G.hindernisse), boden: (x, y) => boden(x, y, G.boden(x, y)) },
    E = mass(N),
    drin = (x, y) => x > x0 && x < x1 && y > y0 && y < y1;
  N.stoesst = (x, y, z, { r = R } = {}) => E.steckt(x, y, z, r);
  N.bewege = (p, dx, dy, o) => {
    const lang = hypot(dx, dy),
      ganz = ceil(lang / 0.1);
    let { x, y } = p,
      an = null;
    if (lang > 3 || !(drin(x, y) || drin(x + dx, y + dy)) || !E.frei(x, y, R - EPS)) return G.bewege(p, dx, dy, o);
    schritte: for (let i = 0; i < ganz; i++) {
      // geradeaus, sonst immer schräger an der Mauer entlang
      for (const a of [0, 0.2, -0.2, 0.4, -0.4, 0.6, -0.6, 0.8, -0.8, 1, -1, 1.2, -1.2, 1.4, -1.4]) {
        const c = (cos(a) * cos(a)) / ganz,
          s = (cos(a) * sin(a)) / ganz,
          nx = x + dx * c - dy * s,
          ny = y + dy * c + dx * s;
        if (!E.gerade(x, y, nx, ny)) continue;
        [x, y] = [nx, ny];
        continue schritte;
      }
      an = { was: 'eingebauter Fehler' };
      break;
    }
    return { x, y, z: N.boden(x, y), an };
  };
  return N;
}
const quader = (x0, x1, y0, y1, z0, z1, was) => ({ art: 'quader', x0, x1, y0, y1, z0, z1, was });
/** Schneidet ein Rechteck aus allen Quadern heraus */
const ohne = (liste, X0, X1, Y0, Y1) =>
  liste.flatMap((q) => {
    if (q.art !== 'quader' || q.x1 <= X0 || q.x0 >= X1 || q.y1 <= Y0 || q.y0 >= Y1) return [q];
    const mitte = { ...q, x0: max(q.x0, X0), x1: min(q.x1, X1) };
    return [
      { ...q, x1: X0 },
      { ...q, x0: X1 },
      { ...mitte, y1: Y0 },
      { ...mitte, y0: Y1 },
    ].filter((t) => t.x1 - t.x0 > 1e-6 && t.y1 - t.y0 > 1e-6);
  });

const mauerstueck = (G) =>
  geflickt(G, [243, 257, 131, 144], { hindernisse: (h) => ohne(h, 248, 252, 134, 141), boden: (x, y, z) => (x > 247 && x < 253 && y > 134 && y < 141 ? 6 : z) }); // prettier-ignore
const FEHLER = [
  {
    name: 'Mauerstück entfernt: vier Ellen der Südmauer der Ezrat Naschim',
    findet: ['Mauer'],
    baue: mauerstueck,
  },
  { name: 'dasselbe bei geschlossenen Toren', torOffen: false, findet: ['Mauer', 'Loch'], baue: mauerstueck },
  {
    name: 'Parochot entfernt: Kodesch HaKodaschim offen',
    findet: ['Mauer', 'Loch'],
    baue: (G) => geflickt(G, [24, 53, 55, 80], { hindernisse: (h) => ohne(h, 29, 49.3, 57.7, 77.3) }),
  },
  {
    name: 'Stufe zu hoch: die siebte Stufe des Ulam um eine Dreiviertelelle',
    findet: ['Unerreichbar'],
    baue: (G) =>
      geflickt(G, [110, 132, 30, 105], { boden: (x, y, z) => (x > 111 && x < 130 && z >= 19.5 && z < 22 ? z + 0.75 : z) }), // prettier-ignore
  },
  {
    name: 'Durchgang zugestellt: Tor Nikanor',
    findet: ['Unerreichbar', 'Tor'],
    baue: (G) =>
      geflickt(G, [183, 197, 60, 75], { hindernisse: (h) => [...h, quader(189, 190, 62, 73, 13, 20, 'Fehler: Nikanor')] }), // prettier-ignore
  },
  {
    name: 'übersprungen: bei großen Schritten nur das Ende geprüft',
    findet: ['Quer durch'],
    baue: (G) => ({
      ...G,
      bewege(p, dx, dy, o) {
        const [x, y] = [p.x + dx, p.y + dy],
          z = G.boden(x, y);
        return hypot(dx, dy) > 2 && !G.stoesst(x, y, z) ? { x, y, z, an: null } : G.bewege(p, dx, dy, o);
      },
    }),
  },
  {
    name: 'klebt: an den Mauern der Asara gleitet niemand mehr entlang',
    findet: ['Hänger'],
    baue: (G) => ({
      ...G,
      bewege(p, dx, dy, o) {
        const n = G.bewege(p, dx, dy, o),
          klebt = n.an?.was === 'Mauer der Asara' && hypot(dx, dy) < 1;
        return klebt ? { x: p.x, y: p.y, z: G.boden(p.x, p.y), an: n.an } : n;
      },
    }),
  },
  {
    name: 'zu schmal: die Schultern reichen in Mauern und Säulen',
    findet: ['Steckt'],
    baue: (G) => ({ ...G, bewege: (p, dx, dy) => G.bewege(p, dx, dy, { r: 0.5 }) }),
  },
];

// ---------- Lauf ----------
let fehler = 0;
function berichte(name, S) {
  if (!S.arten.size) return console.log(`ok     ${name}`);
  fehler++;
  console.log(`FUND   ${name}`);
  for (const [art, a] of S.arten) {
    console.log(`       ${art}: ${a.zahl}`);
    const texte = [...a.beispiele.values()];
    for (const text of process.env.AUSFUEHRLICH ? texte : texte.slice(0, 6)) console.log(`         ${text}`);
  }
}
const dauer = (t) => `${((performance.now() - t) / 1000).toFixed(1)} s`;

const HEICHAL_ZU = { heichal: false }; // so schließt das Bild am Abend
const WELTEN = [
  { name: 'Kammern nach der Mischna', kammern: 'mischna', torOffen: true, simcha: false, F: 0.25, menge: 1 },
  { name: 'Kammern nach Rambam', kammern: 'rambam', torOffen: true, simcha: false, F: 0.5, menge: 0.5 },
  { name: 'Mischna, Heichal zu', kammern: 'mischna', torOffen: HEICHAL_ZU, simcha: false, F: 0.5, menge: 0.5 },
  { name: 'Rambam, Heichal zu', kammern: 'rambam', torOffen: HEICHAL_ZU, simcha: false, F: 0.5, menge: 0.25 },
  { name: 'Mischna, Simcha', kammern: 'mischna', torOffen: true, simcha: true, F: 0.5, menge: 0.5 },
  { name: 'Rambam, Simcha', kammern: 'rambam', torOffen: true, simcha: true, F: 0.5, menge: 0.25 },
  { name: 'Mischna, Simcha, Heichal zu', kammern: 'mischna', torOffen: HEICHAL_ZU, simcha: true, F: 0.5, menge: 0.25 },
  { name: 'Rambam, Simcha, Heichal zu', kammern: 'rambam', torOffen: HEICHAL_ZU, simcha: true, F: 0.5, menge: 0.25 },
  { name: 'alle Tore zu', kammern: 'mischna', torOffen: false, simcha: false, F: 0.5, menge: 0.5 },
  { name: 'Nacht', kammern: 'mischna', torOffen: TORSTAND.zu, simcha: false, F: 0.5, menge: 0.5 },
  { name: 'auch Tadi offen', kammern: 'mischna', torOffen: { tadi: true }, simcha: false, F: 0.5, menge: 0.25 },
];
for (const { name, F, menge, ...art } of WELTEN) {
  const t = performance.now(),
    G = erzeugeGelaende(art),
    e = erkunde(G, { torOffen: art.torOffen, kammern: art.kammern, F, menge: menge * MENGE, ganz: F < 0.5 });
  if (art.torOffen !== false) pruefeWege(erzeugeWege(G), e);
  if (F < 0.5) {
    pruefeTorschluss(e.S, art);
    pruefeAusweichen(e.S, G, erzeugeWege(G).ausweichen);
  }
  berichte(`${name} (${dauer(t)})`, e.S);
}

// Was das unveränderte Gelände schon meldet, zählt nicht als gefundener eingebauter Fehler.
const vorher = new Map();
function beweise(name, findet, alt, neu) {
  const funde = findet.map((art) => {
    const bekannt = alt.arten.get(art)?.beispiele;
    return [art, [...(neu.arten.get(art)?.beispiele ?? [])].find(([stelle]) => !bekannt?.has(stelle))?.[1]];
  });
  const gut = funde.every(([, text]) => text);
  if (!gut) fehler++;
  console.log(gut ? 'ok    ' : 'FALSCH', `eingebaut: ${name}`);
  for (const [art, text] of funde) console.log(`         ${art}: ${text ?? 'NICHT GEFUNDEN'}`);
}
for (const { name, torOffen = true, findet, baue } of FEHLER) {
  const G = erzeugeGelaende({ torOffen }),
    lauf = (g) => erkunde(g, { torOffen, menge: 0.25, zuFuss: false }).S;
  if (!vorher.has(torOffen)) vorher.set(torOffen, lauf(G));
  beweise(name, findet, vorher.get(torOffen), lauf(baue(G)));
}
{
  const G = erzeugeGelaende(),
    [ohneFehler, blind] = [sammler(), sammler()];
  pruefeAusweichen(ohneFehler, G, erzeugeWege(G).ausweichen);
  pruefeAusweichen(blind, G, ({ vx, vy }) => ({ vx, vy }));
  beweise('niemand weicht aus', ['Ausweichen'], ohneFehler, blind);
}

const zahl = (v) => v.toLocaleString('de-DE');
console.log(
  `${zahl(gezaehlt.stellen)} Stellen, ${zahl(gezaehlt.stoesse)} Stöße, ${zahl(gezaehlt.laeufe)} Zufallsläufe, ${zahl(gezaehlt.wege)} Wege, ${zahl(gezaehlt.schritte)} Schritte in ${dauer(t0)}`,
);
console.log(fehler ? `${fehler} Prüfungen mit Funden` : 'Der Testpilger ist überall durchgekommen');
process.exit(fehler ? 1 : 0);
