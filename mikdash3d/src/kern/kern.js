// Der Kern: Zeit, Figuren, Befehle, Ereignisse. Reine Rechnung ohne Seite, ohne Grafik, ohne Uhr des Geräts.
// Er rechnet in festen Schritten. Gleicher Anfang und gleiche Befehle ergeben Schritt für Schritt denselben Zustand;
// deshalb kann er später unverändert auf einem Server laufen, und ein Fehler lässt sich genau wiederholen.
// Achsen wie in masse.js: x = Osten, y = Süden, z = Höhe, in Ellen. Blick d: 0 = Süden, π/2 = Osten.

import { TORSTAND } from '../mikdash/tore.js';

/** Länge eines Rechenschritts in Sekunden */
export const SCHRITT = 1 / 20;
/** Ellen je Sekunde (Annahme): ruhiges Gehen und das Schnellste, was der Kern zulässt */
export const GEHEN = 2.8;
export const LAUFEN = 5.8;
const ARMLAENGE = 1.4; // näher kommt man einander im Gehen nicht

const FASSUNG = 1,
  HALBMESSER = 0.6,
  TRAEGE = 0.35, // Anteil, um den sich das Tempo je Schritt dem gewünschten nähert
  WENDE = 0.45, // höchstens so viel Bogenmaß dreht sich eine Figur je Schritt
  NAH = 0.3, // so nah gilt ein Ziel als erreicht
  STOCKT = 40; // Schritte ohne Vorankommen, bis ein neuer Weg gesucht wird

/** Alle gespeicherten Zahlen liegen auf diesem Raster. Kleinste Rechenunterschiede zwischen Geräten verschwinden so. */
const rund = (v) => Math.round(v * 4096) / 4096 || 0; // || 0: keine negative Null
const zahl = (v) => typeof v === 'number' && Number.isFinite(v);
const punkt = (p) => Array.isArray(p) && p.length === 2 && p.every(zahl);
/** Winkel auf −π … π */
export function winkel(d) {
  const w = d - 2 * Math.PI * Math.round(d / (2 * Math.PI));
  return w;
}
/** Blickrichtung für eine Bewegung nach (vx, vy) */
export const richtung = (vx, vy) => Math.atan2(vx, vy);

/** Offenes, ebenes Feld: Ersatz, solange kein Gelände übergeben ist */
const FELD = {
  boden: () => 0,
  bewege: (p, dx, dy) => ({ x: p.x + dx, y: p.y + dy, z: p.z, an: null }),
};

/** Kürzt eine Geschwindigkeit auf höchstens `hoechstens` */
function gedeckelt(vx, vy, hoechstens) {
  const v = Math.sqrt(vx * vx + vy * vy);
  return v > hoechstens ? [(vx / v) * hoechstens, (vy / v) * hoechstens] : [vx, vy];
}

/**
 * Bewegt eine Figur um dt Sekunden auf das gewünschte Tempo zu. Verändert nichts, liefert die neuen Werte.
 * Die Darstellung benutzt dieselbe Rechnung, um die eigene Figur schon vor dem nächsten Schritt weiterzuführen.
 */
export function voran(gelaende, f, wunsch, dt) {
  const an = Math.min(1, (TRAEGE * dt) / SCHRITT);
  let vx = f.vx + (wunsch[0] - f.vx) * an,
    vy = f.vy + (wunsch[1] - f.vy) * an;
  if (!wunsch[0] && !wunsch[1] && vx * vx + vy * vy < 0.01) vx = vy = 0;
  if (!vx && !vy) return { x: f.x, y: f.y, z: f.z, vx: 0, vy: 0, an: null };
  const n = gelaende.bewege(f, vx * dt, vy * dt, { r: f.r ?? HALBMESSER });
  // An der Mauer zählt nur, was wirklich zurückgelegt wurde; sonst liefe die Figur dort auf der Stelle.
  return { ...n, vx: (n.x - f.x) / dt, vy: (n.y - f.y) / dt };
}

/** Prüfsumme eines Zustands; unabhängig davon, in welcher Reihenfolge Felder entstanden sind. */
export function pruefsumme(zustand) {
  let h = 0x811c9dc5;
  const lies = (t) => {
    for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 0x01000193);
  };
  const geh = (w) => {
    if (w === null || typeof w !== 'object') return lies(JSON.stringify(w) ?? 'null');
    if (Array.isArray(w)) {
      lies('[');
      for (const e of w) {
        geh(e);
        lies(',');
      }
      return lies(']');
    }
    lies('{');
    for (const k of Object.keys(w).sort())
      if (w[k] !== undefined) {
        lies(k + ':');
        geh(w[k]);
        lies(',');
      }
    lies('}');
  };
  geh(zustand);
  return (h >>> 0).toString(16).padStart(8, '0');
}

/**
 * @param {object} o
 * @param o.gelaende aus gelaende.js: boden(x, y), bewege(…); oder (tore) => Gelände, wenn Tore auf- und zugehen
 * @param o.wege aus wege.js: weg(von, nach), wahlweise ausweichen(figur, nachbarn); oder (tore) => Wege
 * @param o.tore Zustand der Tore zu Beginn, ein Name aus TORSTAND (mikdash/tore.js); der Befehl { art: 'tore', stand } ändert es
 * @param o.startwert Anfang der Zufallsreihe
 * @param o.zeit Sekunden, von denen an gezählt wird
 * @param o.figuren Figuren zu Beginn: { id, x, y, art?, d?, steuert?, … }
 * @param o.regeln Rollen und Dienste: Funktionen (k) => void, die in jedem Schritt vor der Bewegung laufen. Was sie sich
 *   merken wollen, gehört in k.zustand; sonst ist der Verlauf nicht wiederholbar.
 * @param o.befehle weitere Befehle der Rollen: { name: (figur, befehl, k) => Grund oder nichts }
 */
export function erzeugeKern({
  gelaende = FELD,
  wege = null,
  tore = 'offen',
  startwert = 1,
  zeit = 0,
  figuren = [],
  regeln = [],
  befehle = {},
} = {}) {
  const gelaendeBei = typeof gelaende === 'function' ? gelaende : () => gelaende,
    wegeBei = typeof wege === 'function' ? wege : () => wege;
  let z = { fassung: FASSUNG, nr: 0, anfang: zeit, zeit, zufall: startwert >>> 0, tore, figuren: {} },
    wartend = [], // Befehle bis zum nächsten Schritt
    ereignisse = [],
    folge = null; // Kennungen in fester Reihenfolge

  const richteEin = () => {
    gelaende = gelaendeBei(z.tore);
    wege = wegeBei(z.tore);
  };
  richteEin();
  const reihenfolge = () => (folge ??= Object.keys(z.figuren).sort());
  const melde = (art, wer, mehr) => ereignisse.push({ nr: z.nr, art, wer, ...mehr });

  function setzeEin(b) {
    const { id, x, y } = b;
    if (typeof id !== 'string' || !id || id in Object.prototype || z.figuren[id] || !zahl(x) || !zahl(y)) return false;
    const fest = {
      art: 'mensch',
      steuert: 'programm',
      ...structuredClone(b),
      // Wer in eine Mauer gesetzt wird, steht gleich daneben.
      ...gelaende.bewege({ x, y, z: zahl(b.z) ? b.z : gelaende.boden(x, y) }, 0, 0, { r: b.r ?? HALBMESSER }),
      d: rund(winkel(b.d ?? 0)),
      vx: 0,
      vy: 0,
      auftrag: null,
      tut: null,
    };
    delete fest.an;
    for (const k of ['x', 'y', 'z']) fest[k] = rund(fest[k]);
    z.figuren[id] = fest;
    folge = null;
    return true;
  }

  /** Was ein Befehl bewirkt; liefert den Grund, wenn er nicht geht. */
  const BEFEHLE = {
    /** Alle Tore des Hauses, morgens und abends */
    tore(_, { stand }) {
      if (!Object.hasOwn(TORSTAND, stand)) return 'Diesen Zustand der Tore gibt es nicht';
      if (stand === z.tore) return;
      z.tore = stand;
      richteEin();
      // Wer gerade im Tor steht, wird sanft hinausgeschoben.
      let draussen = 0;
      const zu = (gelaende.tore ?? []).filter((t) => t.innen && !t.offen);
      for (const id of reihenfolge()) {
        const f = z.figuren[id],
          tor = zu.find(({ innen: i }) => f.x > i.x0 && f.x < i.x1 && f.y > i.y0 && f.y < i.y1);
        if (tor) {
          // Mehrere stehen nebeneinander, nicht ineinander.
          f.x = tor.hinaus[0] + 1.5 * Math.floor(draussen / 5);
          f.y = tor.hinaus[1] + 1.5 * ((draussen++ % 5) - 2);
          delete f.auftrag;
          melde('hinaus', id, { tor: tor.id });
        }
        const n = gelaende.bewege(f, 0, 0, { r: f.r ?? HALBMESSER });
        for (const k of ['x', 'y', 'z']) f[k] = rund(n[k]);
      }
      melde('tore', null, { stand });
    },
    dazu: (_, b) => (setzeEin(b.figur ?? {}) ? null : 'Figur ungültig oder schon da'),
    fort(f) {
      delete z.figuren[f.id];
      folge = null;
    },
    /** Tempo in Ellen je Sekunde, gilt bis zum nächsten Befehl; d = Blick, sonst schaut die Figur, wohin sie geht */
    gehe(f, { vx, vy, d }) {
      if (!zahl(vx) || !zahl(vy) || (d !== undefined && !zahl(d))) return 'Tempo fehlt';
      const v = gedeckelt(vx, vy, LAUFEN);
      f.auftrag = { art: 'gehe', vx: rund(v[0]), vy: rund(v[1]), ...(d !== undefined && { d: rund(winkel(d)) }) };
    },
    /**
     * d = Blick unterwegs, etwa wenn jemand rückwärts geht; sonst schaut die Figur, wohin sie geht.
     * draengt: Kommt sie nicht voran, zwängt sie sich zwischen den anderen durch, statt weiter auszuweichen.
     */
    geheZu(f, { ziel, tempo = GEHEN, d, draengt }) {
      if (!punkt(ziel) || !zahl(tempo) || tempo <= 0 || (d !== undefined && !zahl(d))) return 'Ziel fehlt';
      const weg = wege ? wege.weg([f.x, f.y], ziel) : [[f.x, f.y], ziel];
      if (!weg) {
        f.auftrag = null;
        melde('keinWeg', f.id, { ziel });
        return null;
      }
      f.auftrag = {
        art: 'geheZu',
        ziel: ziel.map(rund),
        tempo: rund(Math.min(tempo, LAUFEN)),
        weg: weg.slice(1).map((p) => p.map(rund)),
        rest: null, // kürzeste Entfernung zum nächsten Wegpunkt bisher
        stockt: 0,
        neu: 0,
        ...(draengt && { draengt: 1 }),
        ...(d !== undefined && { d: rund(winkel(d)) }),
      };
    },
    halt(f) {
      f.auftrag = null;
    },
    schau(f, { d }) {
      if (!zahl(d)) return 'Richtung fehlt';
      f.blick = rund(winkel(d));
    },
    /** Eine Handlung an Ort und Stelle; meldet »beginnt« und nach ihrer Dauer »fertig« */
    tue(f, { was, dauer = null, prop, clip }) {
      if (typeof was !== 'string' || !was || (dauer !== null && (!zahl(dauer) || dauer < 0))) return 'Handlung fehlt';
      if (f.tut) melde('abgebrochen', f.id, { was: f.tut.was });
      f.tut = { was, ab: z.nr, bis: dauer === null ? null : z.nr + Math.max(1, Math.round(dauer / SCHRITT)) };
      if (typeof clip === 'string') f.tut.clip = clip; // Bewegung im Bild, siehe scene/kernfiguren.js
      if (prop !== undefined) f.prop = prop;
      f.auftrag = null;
      melde('beginnt', f.id, { was });
    },
    lass(f) {
      if (f.tut) melde('abgebrochen', f.id, { was: f.tut.was });
      f.tut = null;
    },
    /** Wer die Figur führt: 'programm', 'spieler' oder später eine Kennung aus dem Netz */
    uebernimm(f, { durch }) {
      if (typeof durch !== 'string' || !durch) return 'Wer übernimmt?';
      f.steuert = durch;
      f.auftrag = null;
      melde('uebernommen', f.id, { durch });
    },
  };
  for (const [name, tu] of Object.entries(befehle)) BEFEHLE[name] = (f, b) => tu(f, b, k);
  const OHNE_FIGUR = new Set(['dazu', 'tore']);
  function fuehreAus(b) {
    const tu = Object.hasOwn(BEFEHLE, b?.art) && BEFEHLE[b.art],
      f = b && Object.hasOwn(z.figuren, b.wer ?? '') ? z.figuren[b.wer] : null;
    const grund = !tu ? 'unbekannter Befehl' : !f && !OHNE_FIGUR.has(b.art) ? 'keine solche Figur' : tu(f, b);
    if (grund) melde('abgelehnt', b?.wer ?? null, { befehl: b?.art ?? null, grund });
  }

  /** Gewünschtes Tempo aus dem Auftrag */
  function wunsch(f) {
    const a = f.auftrag;
    if (!a) return [0, 0];
    if (a.art === 'gehe') return [a.vx, a.vy];
    let dx, dy, weit;
    for (;;) {
      if (!a.weg.length) {
        f.auftrag = null;
        melde('angekommen', f.id, { ziel: a.ziel });
        return [0, 0];
      }
      [dx, dy] = [a.weg[0][0] - f.x, a.weg[0][1] - f.y];
      weit = Math.sqrt(dx * dx + dy * dy);
      if (weit > NAH) break;
      a.weg.shift();
      a.rest = null;
    }
    // Kommt die Figur dem nächsten Punkt nicht mehr näher, sucht sie neu, und gibt nach dem dritten Mal auf.
    if (a.rest === null || weit < a.rest - 0.02) {
      a.rest = rund(weit);
      a.stockt = 0;
    } else if (++a.stockt > STOCKT) {
      const weg = a.neu < 3 && (wege ? wege.weg([f.x, f.y], a.ziel) : [[f.x, f.y], a.ziel]);
      if (!weg) {
        f.auftrag = null;
        melde('haengt', f.id, { ziel: a.ziel, x: f.x, y: f.y });
        return [0, 0];
      }
      Object.assign(a, { weg: weg.slice(1).map((p) => p.map(rund)), rest: null, stockt: 0, neu: a.neu + 1 });
      return [0, 0];
    }
    // Vor dem Ziel langsamer, damit die Figur nicht darüber hinausläuft
    const v = a.weg.length > 1 ? a.tempo : Math.min(a.tempo, 0.6 + weit * 2.2);
    return [(dx / weit) * v, (dy / weit) * v];
  }

  /** Figuren in der Nähe, über ein Raster gefunden; die Reihenfolge ist fest. */
  function nachbarschaft() {
    const RASTER = 4,
      zellen = new Map(),
      zelle = (x, y) => Math.floor(x / RASTER) * 65536 + Math.floor(y / RASTER);
    for (const id of reihenfolge()) {
      const f = z.figuren[id],
        s = zelle(f.x, f.y);
      if (f.tut?.was === 'liegen' || f.verborgen) continue; // über Liegende steigt man hinweg
      if (!zellen.has(s)) zellen.set(s, []);
      zellen.get(s).push(f);
    }
    return (f) => {
      const nah = [];
      for (let i = -1; i <= 1; i++)
        for (let j = -1; j <= 1; j++)
          for (const n of zellen.get(zelle(f.x + i * RASTER, f.y + j * RASTER)) ?? []) if (n !== f) nah.push(n);
      return nah;
    };
  }

  function bewege() {
    const nah = nachbarschaft();
    // Erst alle Wünsche, dann alle Schritte: Niemand ist bevorzugt, weil er früher in der Liste steht.
    const wuensche = reihenfolge().map((id) => {
      const f = z.figuren[id];
      let w = f.tut ? [0, 0] : wunsch(f);
      const draengt = f.auftrag?.draengt && f.auftrag.neu;
      if (f.steuert === 'programm' && (w[0] || w[1]) && wege?.ausweichen && !draengt) {
        const nachbarn = nah(f);
        if (nachbarn.length) {
          const n = wege.ausweichen({ ...f, vx: w[0], vy: w[1] }, nachbarn);
          // Wird es trotzdem eng, weicht jeder ein wenig vom anderen zurück.
          for (const m of nachbarn) {
            const dx = f.x - m.x,
              dy = f.y - m.y,
              weit = Math.sqrt(dx * dx + dy * dy);
            if (weit >= ARMLAENGE || weit < 1e-3) continue;
            const kraft = ((ARMLAENGE - weit) * GEHEN) / weit;
            n.vx += dx * kraft;
            n.vy += dy * kraft;
          }
          w = gedeckelt(n.vx, n.vy, LAUFEN);
        }
      }
      return [f, w];
    });
    for (const [f, w] of wuensche) {
      const n = voran(gelaende, f, w, SCHRITT);
      for (const k of ['x', 'y', 'z', 'vx', 'vy']) f[k] = rund(n[k]);
      const will = w[0] || w[1],
        ziel = f.auftrag?.d ?? (will && f.vx * f.vx + f.vy * f.vy > 0.04 ? richtung(f.vx, f.vy) : f.blick);
      if (will) delete f.blick;
      if (ziel === undefined) continue;
      const rest = winkel(ziel - f.d);
      // Wer sich selbst steuert, schaut sofort, wohin er will; Figuren des Programms drehen sich.
      f.d = rund(winkel(f.auftrag?.d !== undefined ? ziel : f.d + Math.max(-WENDE, Math.min(WENDE, rest))));
    }
  }

  const k = {
    get zustand() {
      return z;
    },
    /** Das Gelände, das gerade gilt */
    get gelaende() {
      return gelaende;
    },
    get wege() {
      return wege;
    },
    /** Gilt ab dem nächsten Schritt. Ungültiges wird nicht ausgeführt und als »abgelehnt« gemeldet. */
    befehl(b) {
      wartend.push(structuredClone(b));
    },
    /** Zufallszahl von 0 bis unter 1 aus der Reihe dieses Kerns; ihr Stand gehört zum Zustand. */
    zufall() {
      z.zufall = (z.zufall + 0x6d2b79f5) >>> 0;
      let t = z.zufall;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    /** Für Regeln: ein eigenes Ereignis melden */
    melde,
    /** Für Regeln: sofort ausführen statt im nächsten Schritt */
    jetzt: fuehreAus,
    schritt() {
      z.nr++;
      z.zeit = z.anfang + z.nr * SCHRITT;
      const jetzt = wartend;
      wartend = [];
      for (const b of jetzt) fuehreAus(b);
      for (const r of regeln) r(k);
      for (const id of reihenfolge()) {
        const f = z.figuren[id];
        if (f.tut && f.tut.bis !== null && z.nr >= f.tut.bis) {
          const { was } = f.tut;
          f.tut = null;
          melde('fertig', id, { was });
        }
      }
      bewege();
      const geschehen = ereignisse;
      ereignisse = [];
      return geschehen;
    },
    laufe(sekunden) {
      const alle = [];
      for (let n = Math.round(sekunden / SCHRITT); n > 0; n--) alle.push(...k.schritt());
      return alle;
    },
    /** Der Bau hat sich geändert: Gelände und Wege neu holen. Zustand, wartende Befehle und Ereignisse bleiben. */
    baueUm: richteEin,
    /** Setzt den Kern auf einen gespeicherten Zustand; noch nicht ausgeführte Befehle verfallen. */
    lade(zustand) {
      if (zustand?.fassung !== FASSUNG) throw Error(`Zustand mit Fassung ${zustand?.fassung} statt ${FASSUNG}`);
      z = structuredClone(zustand);
      richteEin();
      wartend = [];
      ereignisse = [];
      folge = null;
    },
  };
  for (const f of figuren) if (!setzeEin(f)) throw Error(`Figur »${f?.id}« ist ungültig oder doppelt`);
  return k;
}
