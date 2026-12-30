// Das Gegenstück zum Raum auf dem Gerät. Für das Gehen und das Bild sieht der Spiegel aus wie ein Kern (kern/kern.js), rechnet
// aber nur die eigene Figur: Sie geht sofort los, ohne auf den Server zu warten. Kommt dessen Bescheid, wird verglichen, wo er sie
// nach ebenso vielen Schritten sah, und ein Unterschied unauffällig ausgeglichen. Alle anderen zeigt er einen Augenblick später,
// dafür ohne Rucken. Reine Rechnung; die Verbindung steht in leitung.js.
import { SCHRITT, erzeugeKern, winkel } from '../kern/kern.js';
import { BILDTAKT } from './protokoll.js';

export const ICH = 'ich'; // so heißt die eigene Figur auf dem Gerät, wie in jeder anderen Rolle
const VERZUG = 3, // so viele Schritte hinter dem Server stehen die anderen, wenn alles pünktlich ankommt
  HOECHSTENS = 14, // … und wenn das Netz stockt: Dann reicht der Vorrat über die Lücke
  NACHLASS = 0.005, // Schritte je Schritt, um die der Vorrat wieder schrumpft
  DREHTAKT = 4, // höchstens alle so viele Schritte geht eine neue Richtung hinaus
  WIEDERHOLE = 40, // wer immer weiter geht, sagt es alle zwei Sekunden noch einmal
  SPRUNG = 3, // Ellen; darüber hat der Server jemanden versetzt
  EGAL = { geht: 0.3, steht: 0.04 }, // kleinere Unterschiede bleiben
  RAST = 1000; // so lange (ms) zählt derselbe Knopf nur einmal

/**
 * @param sende (nachricht) => void: Liste nach protokoll.js
 * @param art Was für ein Raum es ist, aus SPIEGELART (spiegelarten.js):
 *   lage(stand, meins, nr, figuren, ich)  was jetzt gerade geht
 *   gefuehrt(ich, stand, meins)  ob gerade der Server die eigene Figur führt, etwa hinter den Fackeln her
 *   zielLoest  true: Auch wer den Boden antippt, geht von da an selbst
 */
export function erzeugeSpiegel({ sende, art, jetzt = () => performance.now() }) {
  let lokal = null, // Kern der eigenen Figur
    ich = null, // wie sie beim Server heißt
    will = null,
    meins = null,
    wache = null,
    leute = [],
    schritte = 0, // eigene Rechenschritte seit dem Beginn
    versatz = [], // Schritt des Servers minus eigener, die letzten Male
    verzug = VERZUG, // im Augenblick, siehe VERZUG und HOECHSTENS
    anzeige = 0, // Schritt des Servers, der gerade zu sehen ist
    ereignisse = [],
    // Vorhersage
    zaehler = 0, // eigene Bewegungsbefehle
    quittiert = 0,
    ausgefuehrt = null, // Schritt des Servers, in dem er den letzten ausführte
    marken = new Map(), // Befehl → eigener Schritt
    verlauf = [], // eigene Orte: { nr, x, y }
    rest = [0, 0], // was noch auszugleichen ist
    klemmt = 0,
    aus = [], // Nachrichten, die mit dem nächsten Schritt hinausgehen
    gehe = null, // gewünschtes Gehen, noch nicht gesendet
    gesandt = null, // { text, nr } letztes gesendetes Gehen
    gehtNr = 0, // Nummer des letzten »gehe«
    gefuehrtSeit = 0,
    warGefuehrt = false;
  const namen = new Map(), // Zahl → Kennung
    andere = new Map(), // Kennung → { f, spur: [{ nr, x, y, z, d }] }; auch die eigene, wie der Server sie sieht
    knoepfe = new Map(),
    zustand = { nr: 0, tore: 'zu', figuren: {}, wache: null };
  /** Wie weit der Server jetzt ist, soweit man es hier weiß */
  const nrDort = () => schritte + Math.max(...versatz);
  const ist = () => lokal.zustand.figuren[ICH];
  const wer = (id) => (id === ich ? ICH : id);

  // ---------- Empfangen ----------
  function setze(id, fest) {
    const e = andere.get(id) ?? { f: { id, x: 0, y: 0, z: 0, d: 0, vx: 0, vy: 0 }, spur: [] };
    for (const k of ['rolle', 'prop', 'tut', 'haltung', 'verborgen', 'mensch']) delete e.f[k];
    Object.assign(e.f, fest);
    andere.set(id, e);
    if (id === ich) uebertrage();
    else if (e.spur.length) zustand.figuren[id] = e.f;
    return e;
  }
  /** Was der Server über die eigene Figur sagt; den Ort rechnet das Gerät selbst. */
  function uebertrage() {
    if (!lokal) return;
    const { f } = andere.get(ich),
      m = ist();
    for (const k of ['rolle', 'prop', 'haltung', 'verborgen']) f[k] === undefined ? delete m[k] : (m[k] = f[k]);
    m.tut = f.tut ?? null;
  }
  function merke(e, nr, [x, y, z, d]) {
    const alt = e.spur.at(-1);
    // Dazwischen stand sie still.
    if (alt && alt.nr < nr - BILDTAKT) e.spur.push({ ...alt, nr: nr - BILDTAKT });
    e.spur.push({ nr, x: x / 100, y: y / 100, z: z / 100, d: d / 100 });
    // Wer neu kommt, wird erst angekündigt und bekommt mit dem nächsten Bild seinen Ort; vorher ist er nicht zu sehen.
    if (alt || e.f.id === ich) return;
    Object.assign(e.f, { x: x / 100, y: y / 100, z: z / 100, d: d / 100 });
    zustand.figuren[e.f.id] = e.f;
  }
  function willkommen(w) {
    will = w;
    ich = w.ich;
    wache = w.wache;
    meins = w.meins;
    leute = w.leute;
    namen.clear();
    andere.clear();
    zustand.figuren = lokal ? { [ICH]: ist() } : {};
    zustand.tore = w.tore;
    for (const [i, id, fest, ...ort] of w.figuren) {
      namen.set(i, id);
      merke(setze(id, fest), w.nr, ort);
    }
    versatz = [w.nr - schritte];
    anzeige = zustand.nr = w.nr - Math.round(verzug);
    vergiss();
    if (lokal) {
      if (lokal.zustand.tore !== w.tore) lokal.befehl({ art: 'tore', stand: w.tore });
      versetze(andere.get(ich).spur.at(-1));
      uebertrage();
    }
  }
  function vergiss() {
    quittiert = zaehler;
    ausgefuehrt = null;
    marken.clear();
    verlauf = [];
    rest = [0, 0];
    klemmt = 0;
    aus = [];
    gehe = gesandt = null;
  }
  function versetze({ x, y, z, d }) {
    Object.assign(ist(), { x, y, z, d, vx: 0, vy: 0, auftrag: null });
    verlauf = [];
    rest = [0, 0];
  }
  function bild([, nr, bewegt, quittungen]) {
    // Kam dieses Bild später als sonst, bleiben die anderen von nun an etwas weiter zurück und dafür in Bewegung.
    const spaet = Math.max(...versatz) - (nr - schritte);
    if (spaet < 40) verzug = Math.min(HOECHSTENS, Math.max(verzug, spaet + 2));
    versatz.push(nr - schritte);
    if (versatz.length > 40) versatz.shift();
    for (let i = 0; i < bewegt.length; i += 5) {
      const e = andere.get(namen.get(bewegt[i]));
      if (e) merke(e, nr, bewegt.slice(i + 1, i + 5));
    }
    for (let i = 0; i < quittungen.length; i += 3)
      if (namen.get(quittungen[i]) === ich) {
        quittiert = quittungen[i + 1];
        ausgefuehrt = nr - quittungen[i + 2];
        for (const n of marken.keys()) if (n < quittiert) marken.delete(n);
      }
    vergleiche(nr);
  }
  /** Wo stand ich ebenso viele Schritte nach demselben Befehl? */
  function vergleiche(nr) {
    if (!lokal || gefuehrt()) return;
    const s = andere.get(ich).spur.at(-1),
      m = ist();
    let l = null;
    const ab = marken.get(quittiert);
    if (ausgefuehrt !== null && ab !== undefined) {
      const dann = ab + nr - ausgefuehrt,
        naechster = marken.get(quittiert + 1);
      if (naechster !== undefined && dann >= naechster) return;
      l = verlauf.find((v) => v.nr === dann) ?? null;
      if (!l && verlauf.length && dann > verlauf.at(-1).nr && !m.vx && !m.vy) l = m;
    } else if (quittiert === zaehler && !m.vx && !m.vy) l = m;
    if (!l) return;
    rest = [s.x - l.x, s.y - l.y];
    if (Math.hypot(...rest) > SPRUNG) versetze(s);
  }
  /** Führt gerade der Server meine Figur, etwa hinter den Fackeln her oder beim Auf- und Abgehen? */
  const vomServer = () => art.gefuehrt(ich, wache, meins) && gehtNr <= quittiert;
  const gefuehrt = () => gefuehrtSeit >= 4;

  function nimm(b) {
    switch (b[0]) {
      case 'will':
        return willkommen(b[1]);
      case 'b':
        return will && bild(b);
      case 'f': {
        const [, i, id, fest] = b;
        namen.set(i, id);
        if (fest) return void setze(id, fest);
        andere.delete(id);
        delete zustand.figuren[id];
        return;
      }
      case 'n':
        return void (wache = b[1]);
      case 'm':
        return void (meins = b[1]);
      case 'l':
        return void (leute = b[1]);
      case 'e':
        for (const e of b[1]) if (!(e.art === 'keinWeg' && e.wer === ich)) ereignisse.push({ ...e, wer: wer(e.wer) });
        return;
      case 't':
        zustand.tore = b[1];
        lokal?.befehl({ art: 'tore', stand: b[1] });
        Object.assign(will, { tore: b[1], h: b[2], iso: b[3], gang: b[4] ?? 1, nr: nrDort() });
    }
  }

  // ---------- Senden ----------
  function befehl(b) {
    switch (b.art) {
      case 'gehe':
        lokal.befehl(b);
        gehe = b;
        return;
      case 'halt':
      case 'geheZu':
        lokal.befehl(b);
        // Wer schon steht und es gesagt hat, sagt es nicht noch einmal.
        if (b.art === 'halt' && !gehe && gesandt?.text === 'h' && !vomServer()) return;
        gehe = null;
        aus = b.art === 'halt' ? [['h', b.d]] : [['z', ...b.ziel]];
        return;
      case 'wache': {
        const t = jetzt();
        if (t - (knoepfe.get(b.was) ?? -RAST) < RAST) return;
        knoepfe.set(b.was, t);
        return sende(['w', b.was]);
      }
    }
  }
  function schicke([was, ...werte], text) {
    marken.set(++zaehler, lokal.zustand.nr + 1);
    gesandt = { text, nr: schritte };
    if (was === 'g' || (was === 'z' && art.zielLoest)) gehtNr = zaehler;
    sende([was, zaehler, ...werte.filter((v) => v !== undefined).map((v) => +v.toFixed(2))]);
  }
  function spuele() {
    for (const n of aus.splice(0)) schicke(n, n[0]);
    if (!gehe) return;
    const text = [gehe.vx, gehe.vy, gehe.d].map((v) => v.toFixed(1)).join(),
      seit = gesandt ? schritte - gesandt.nr : Infinity,
      ging = gesandt && !/^[hz]$/.test(gesandt.text);
    if (ging && (text === gesandt.text ? seit < WIEDERHOLE : seit < DREHTAKT)) return;
    schicke(['g', gehe.vx, gehe.vy, gehe.d], text);
  }

  // ---------- Zeit ----------
  function zeige(e) {
    const { f, spur } = e;
    while (spur.length > 1 && spur[1].nr <= anzeige) spur.shift();
    const [a, b] = spur;
    let n = a;
    if (b && b.nr > a.nr && anzeige > a.nr && Math.abs(b.x - a.x) + Math.abs(b.y - a.y) < SPRUNG) {
      const u = (anzeige - a.nr) / (b.nr - a.nr);
      n = {
        x: a.x + (b.x - a.x) * u,
        y: a.y + (b.y - a.y) * u,
        z: a.z + (b.z - a.z) * u,
        d: winkel(a.d + winkel(b.d - a.d) * u),
      };
    }
    const [dx, dy] = [n.x - f.x, n.y - f.y],
      sprang = Math.abs(dx) + Math.abs(dy) > SPRUNG;
    Object.assign(f, { x: n.x, y: n.y, z: n.z, d: n.d, vx: sprang ? 0 : dx / SCHRITT, vy: sprang ? 0 : dy / SCHRITT });
  }
  function gleicheAus() {
    const m = ist(),
      weit = Math.hypot(...rest),
      geht = m.vx || m.vy;
    if (weit < (geht ? EGAL.geht : EGAL.steht)) return void (klemmt = 0);
    const s = Math.min(1, Math.max(0.02, weit * 0.12) / weit),
      n = lokal.gelaende.bewege(m, rest[0] * s, rest[1] * s, { r: 0.6 }),
      [dx, dy] = [n.x - m.x, n.y - m.y];
    // Steht etwas dazwischen, gilt nach einer Weile einfach der Server.
    if (Math.hypot(dx, dy) < 0.005 && ++klemmt > 40) return versetze(andere.get(ich).spur.at(-1));
    Object.assign(m, { x: n.x, y: n.y, z: n.z });
    for (const v of verlauf) [v.x, v.y] = [v.x + dx, v.y + dy];
    rest = [rest[0] - dx, rest[1] - dy];
  }
  function schritt() {
    schritte++;
    verzug = Math.max(VERZUG, verzug - NACHLASS);
    // Der am wenigsten verspätete Bescheid der letzten Zeit sagt, wie weit der Server ist.
    const ziel = schritte + Math.max(...versatz) - Math.round(verzug),
      fehlt = ziel - anzeige;
    anzeige += Math.abs(fehlt) > 40 ? fehlt : fehlt > 1 ? 2 : fehlt < 0 ? 0 : 1;
    zustand.nr = anzeige;
    for (const [id, e] of andere) if (id !== ich && e.spur.length) zeige(e);

    const m = ist(),
      { tut } = m;
    gefuehrtSeit = vomServer() ? gefuehrtSeit + 1 : 0;
    if (gefuehrt()) {
      warGefuehrt = true;
      if (gehe || aus.length) spuele(); // wer selbst losgeht, dem folgt der Server
      m.auftrag = null;
      lokal.schritt();
      const e = andere.get(ich);
      Object.assign(e.f, { x: m.x, y: m.y });
      zeige(e);
      for (const k of ['x', 'y', 'z', 'd', 'vx', 'vy']) m[k] = e.f[k];
      if (m.vx || m.vy) m.auftrag = { art: 'geheZu', d: undefined }; // der Blick geht mit
      verlauf = [];
      rest = [0, 0];
    } else {
      if (warGefuehrt) m.auftrag = null;
      warGefuehrt = false;
      spuele();
      m.tut = tut && { was: tut.was, ab: 0, bis: null }; // wann er fertig ist, weiß der Server
      for (const e of lokal.schritt()) if (e.art === 'keinWeg' || e.art === 'hinaus') ereignisse.push(e);
      verlauf.push({ nr: lokal.zustand.nr, x: m.x, y: m.y });
      if (verlauf.length > 200) verlauf.shift();
      gleicheAus();
      for (const v of verlauf.slice(-1)) [v.x, v.y] = [m.x, m.y];
    }
    m.tut = tut;
    return ereignisse.splice(0);
  }

  return {
    nimm,
    /** Gleiche Angaben wie erzeugeKern(); liefert, was gehen.js von einem Kern braucht */
    kern(o) {
      const { x, y, d } = andere.get(ich).spur.at(-1);
      lokal = erzeugeKern({ ...o, tore: will.tore, regeln: [], befehle: {}, figuren: [{ id: ICH, art: 'spieler', steuert: 'spieler', x, y, d }] }); // prettier-ignore
      zustand.figuren[ICH] = ist();
      vergiss();
      uebertrage();
      return {
        zustand,
        befehl,
        schritt,
        baueUm: () => lokal.baueUm(),
        get gelaende() {
          return lokal.gelaende;
        },
        get wege() {
          return lokal.wege;
        },
      };
    },
    /** Wohin man im Stehen schaut, sehen auch die anderen. */
    schaue(d) {
      const m = ist();
      if (m.tut || m.auftrag || m.vx || m.vy || gehe || aus.length || gefuehrt()) return;
      if (Math.abs(winkel(d - m.d)) < 0.5) return;
      m.d = winkel(d);
      aus = [['h', m.d]];
    },
    sage: (satz) => sende(['s', satz]),
    wechsle: (platz, posten = null) => sende(['r', platz, posten]),
    /** Was jetzt gerade geht */
    get lage() {
      return art.lage(...this.stand);
    },
    get stand() {
      return [wache, meins, anzeige, { ...zustand.figuren, [ich]: ist() }, ich];
    },
    get meins() {
      return meins;
    },
    /** { ich, code, schluessel, iso, … } aus dem Willkommen */
    get will() {
      return will;
    },
    get wache() {
      return wache;
    },
    /** [{ id, name, platz, ich }] */
    get leute() {
      return leute.map(([id, name, platz]) => ({ id: wer(id), figur: id, name, platz, ich: id === ich }));
    },
    /** Uhrzeit im Raum in Stunden */
    get uhr() {
      return will.h + ((nrDort() - will.nr) * SCHRITT * (will.gang ?? 1)) / 3600;
    },
    /** Für Prüfungen: so viele Schritte zurück werden die anderen gerade gezeigt */
    get verzug() {
      return verzug;
    },
    /** Für Prüfungen: wie weit die eigene Rechnung vom Server abweicht */
    get rest() {
      return Math.hypot(...rest);
    },
  };
}
