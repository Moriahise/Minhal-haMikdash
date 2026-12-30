// Ein Raum: eine Nacht, in der mehrere Menschen gemeinsam wachen. Er führt den Kern, prüft, was hereinkommt, und verteilt,
// was geschieht. Er weiß nichts von Netz und Uhr: Der Anschluss (server/…) reicht ihm Nachrichten und die Zeit.
// Gespeichert wird nichts, auch keine Namen und keine Adressen; ist der letzte fort, ist die Nacht vorbei.
import { name } from '../daten/wachnamen.js';
import { SCHRITT, erzeugeKern } from '../kern/kern.js';
import { erzeugeGelaende } from '../kern/gelaende.js';
import { ausweichen, baueWege } from '../kern/wege.js';
import {
  AUFSEHER,
  GESELL,
  PARBAR,
  POSTEN,
  PROGRAMM,
  TRAEGER,
  erzeugeWachraum,
  postenVon,
  vomMenschen,
  waechterId,
} from '../kern/rollen/wachraum.js';
import { TORSTAND } from '../mikdash/tore.js';
import { torstand } from '../mikdash/torzeiten.js';
import { addDays, tagesplan } from '../simulation/kalender.js';
import { sunlight } from '../simulation/tagesablauf.js';
import { BILDTAKT, FASSUNG, LAENGE, PLAETZE } from './protokoll.js';

export const GRENZEN = {
  leute: 25, // so viele Plätze nennen die Quellen: 21 Posten, der zweite am Parbar, der Isch Har HaBajit und seine zwei
  jeSekunde: 24, // Nachrichten eines Geräts, im Mittel …
  vorrat: 60, // … und auf einmal
  wege: 3, // gesuchte Wege je Sekunde: Das Suchen ist das Teuerste, was man auslösen kann
  eintritt: 10, // Sekunden, in denen eine neue Verbindung sagen muss, was sie will
  ruht: 1800, // tut so lange niemand etwas, schließt der Raum: Er läuft auf begrenzter kostenloser Zeit
  stille: 75, // Sekunden ohne Lebenszeichen, dann gilt die Verbindung als tot
  wiederkehr: 120, // so lange bleibt ein Platz für den frei, dessen Verbindung abriss
  aufseherRuht: 150, // tut der Isch Har HaBajit so lange nichts, führt ihn wieder das Programm
  gehtWeiter: 6, // ohne neuen Befehl bleibt stehen, wer geht: Vielleicht ist die Verbindung weg
};
const BEGINN = 0.5; // Uhr: eine halbe Stunde nach Mitternacht
const morgenrot = (iso) => sunlight(iso).rise - 1.2; // Amud HaSchachar
const feuerverbot = (iso) => {
  const { fest } = tagesplan(iso);
  return !!fest.shabbat || fest.code.includes('yk');
};

const welten = new Map();
/** Gelände und Wege je nach Toren; alle Räume eines Servers teilen sie sich */
function welt(tore, simcha) {
  const k = `${tore}|${simcha}`;
  if (!welten.has(k)) {
    const gelaende = erzeugeGelaende({ kammern: 'mischna', simcha, torOffen: TORSTAND[tore] });
    let wege;
    for (const bau = baueWege(gelaende); !wege;) wege = bau.next().value;
    welten.set(k, { gelaende, wege: { weg: (von, nach) => wege.weg(von, nach), ausweichen } });
  }
  return welten.get(k);
}
const platzVon = (id) =>
  id === AUFSEHER ? 'aufseher' : id === GESELL ? 'begleiter' : TRAEGER.includes(id) ? 'fackel' : 'waechter';
/** Welcher von mehreren gleichen Plätzen: Posten oder Fackelträger, sonst null */
const nummerVon = (id) => (TRAEGER.includes(id) ? TRAEGER.indexOf(id) : postenVon(id) < 0 ? null : postenVon(id));
const BESETZT = {
  waechter: 'Hier wacht schon jemand',
  aufseher: 'Isch Har HaBajit ist schon jemand',
  begleiter: 'Beim Wächter am Parbar sitzt schon jemand',
  fackel: 'Die Fackeln tragen schon zwei',
};
const c = (v) => Math.round(v * 100);
const zahl = (v) => typeof v === 'number' && Number.isFinite(v);

/**
 * @param o.code Einladung
 * @param o.iso Tag, dessen Nacht es ist
 * @param o.jetzt Millisekunden, von denen an die Zeit läuft
 * @param o.startwert Anfang der Zufallsreihe
 * @param o.stunde Uhrzeit, mit der die erste Nacht beginnt
 * @param o.grenzen siehe GRENZEN
 */
export function erzeugeRaum({ code, iso, jetzt, startwert = 1, stunde = BEGINN, grenzen = {} }) {
  const G = { ...GRENZEN, ...grenzen },
    regeln = erzeugeWachraum({ fackeln: !feuerverbot(iso) });
  let beginn = jetzt, // Zeit des Schritts 0
    nachtAb = 0; // Schritt, mit dem diese Nacht begann
  const simcha = () => tagesplan(iso).fest.code.includes('sukkot'),
    uhr = () => stunde + ((kern.zustand.nr - nachtAb) * SCHRITT) / 3600;
  const kern = erzeugeKern({
    gelaende: (tore) => welt(tore, simcha()).gelaende,
    wege: (tore) => welt(tore, simcha()).wege,
    tore: torstand(iso, stunde),
    startwert,
    figuren: regeln.figuren,
    regeln: [regeln.regel],
    befehle: regeln.befehle,
  });
  const leute = new Map(), // Kennung → Teilnehmer
    frei = new Map(), // Schlüssel → { name, figur, bis }: wessen Verbindung abriss
    nummern = new Map(), // Figur → kleine Zahl für die Bilder
    zuletzt = new Map(); // Figur → { x, y, z, d, fest } wie zuletzt gesendet
  let naechste = 0,
    wacheText = '',
    ereignisse = [],
    gesendet = 0, // Zeichen, für die Messung
    empfangen = 0; // Nachrichten

  // ---------- Senden ----------
  const an = (t, was) => {
    const text = typeof was === 'string' ? was : JSON.stringify(was);
    gesendet += text.length;
    t.sende(text);
  };
  function alle(was) {
    const text = JSON.stringify(was);
    for (const t of leute.values())
      if (t.figur && !t.neu) {
        gesendet += text.length;
        t.sende(text);
      }
  }
  const nummer = (id) => {
    if (!nummern.has(id)) nummern.set(id, naechste++);
    return nummern.get(id);
  };
  /** Was sich an einer Figur selten ändert */
  const festes = (f) => ({
    rolle: f.rolle,
    ...(f.prop && { prop: f.prop }),
    ...(f.tut && { tut: f.tut }),
    ...(f.haltung && { haltung: f.haltung }),
    ...(vomMenschen(f) && { mensch: 1 }),
  });
  const stelle = (f) => [c(f.x), c(f.y), c(f.z), c(f.d)];
  const oeffentlich = ({ je, ...w }) => w;
  const liste = () => [...leute.values()].filter((t) => t.figur).map((t) => [t.figur, t.name, t.platz]);
  const meins = (t) => {
    const e = kern.zustand.wache?.je[t.figur];
    if (!e) return null;
    if (e.muede === undefined) return { folgt: e.folgt ? 1 : 0 };
    return { muede: Math.round(e.muede * 20) / 20, pendelt: e.pendelt ? 1 : 0, gemeldet: e.gemeldet ? 1 : 0 };
  };
  function willkommen(t) {
    const z = kern.zustand;
    an(t, [
      'will',
      {
        fassung: FASSUNG,
        ich: t.figur,
        schluessel: t.schluessel,
        code,
        iso,
        h: uhr(),
        nr: z.nr,
        tore: z.tore,
        wache: z.wache ? oeffentlich(z.wache) : null,
        figuren: Object.values(z.figuren).map((f) => [nummer(f.id), f.id, festes(f), ...stelle(f)]),
        leute: liste(),
        meins: meins(t),
      },
    ]);
  }

  // ---------- Plätze ----------
  const vergeben = (id) => [...leute.values(), ...frei.values()].some((e) => e.figur === id);
  const erster = (ids) => ids.find((id) => !vergeben(id)) ?? null;
  const istMensch = (id) => [...leute.values()].some((e) => e.figur === id);
  /**
   * Der Platz für jemanden ohne Wunsch: wo er die anderen gleich trifft, soweit die Quellen es hergeben. Beim Wächter am
   * Parbar saß einer zur Gesellschaft (Tamid 27a), mit dem Isch Har HaBajit gehen die Fackeln (Middot 1:2); sonst wacht
   * jeder allein auf seinem Posten (Rosch zu Tamid 27a).
   */
  function vorschlag() {
    if (istMensch(waechterId(PARBAR)) && !vergeben(GESELL)) return GESELL;
    if (istMensch(GESELL) && !vergeben(waechterId(PARBAR))) return waechterId(PARBAR);
    const mitgehen = [AUFSEHER, ...TRAEGER].some(istMensch) ? erster(TRAEGER) : null;
    return mitgehen ?? freierPosten() ?? erster([GESELL, ...TRAEGER, AUFSEHER]);
  }
  /** Der nächste freie Posten, vom Parbar aus in der Reihenfolge der Runde */
  const freierPosten = () => erster(POSTEN.map((_, i) => waechterId((PARBAR + i) % POSTEN.length)));
  /** Setzt jemanden an einen Platz. @returns Grund, wenn es nicht geht */
  function setze(t, platz, posten) {
    if (!PLAETZE.includes(platz)) return 'Diesen Platz gibt es nicht';
    const nr = Number.isInteger(posten) && posten >= 0 ? posten : null;
    let id;
    if (platz === 'aufseher') id = AUFSEHER;
    else if (platz === 'begleiter') id = GESELL;
    else if (platz === 'fackel') id = (nr === null ? erster(TRAEGER) : TRAEGER[nr]) ?? TRAEGER[0];
    else id = nr !== null && nr < POSTEN.length ? waechterId(nr) : freierPosten();
    if (!id) return 'Alle einundzwanzig Posten sind besetzt';
    if (id !== t.figur && vergeben(id)) return BESETZT[platz];
    raeume(t);
    kern.befehl({ art: 'uebernimm', wer: id, durch: t.id });
    kern.befehl({ art: 'lass', wer: id });
    if (id === AUFSEHER) kern.befehl({ art: 'wache', wer: id, was: 'antreten' });
    Object.assign(t, { figur: id, platz: platzVon(id) });
  }
  /** Setzt ihn dorthin, wo Platz ist. @returns ob es ging */
  function setzeIrgendwo(t) {
    const id = vorschlag();
    if (id) setze(t, platzVon(id), nummerVon(id));
    return !!id;
  }
  /** Gibt die Figur dem Programm zurück */
  function raeume(t) {
    if (!t.figur) return;
    kern.befehl({ art: 'halt', wer: t.figur });
    kern.befehl({ art: 'uebernimm', wer: t.figur, durch: PROGRAMM });
    t.figur = null;
  }
  function freierName() {
    const belegt = new Set([...leute.values(), ...frei.values()].map((t) => t.name));
    let n = 0;
    while (belegt.has(name(n))) n++;
    return name(n);
  }

  // ---------- Empfangen ----------
  function tritt(t, [, fassung, schluessel, platz, posten]) {
    if (fassung !== FASSUNG) return t.schliesse(4000);
    const wieder = typeof schluessel === 'string' ? frei.get(schluessel) : null;
    if (wieder) {
      frei.delete(schluessel);
      Object.assign(t, { schluessel, name: wieder.name });
      setze(t, platzVon(wieder.figur), nummerVon(wieder.figur));
    } else {
      // Derselbe Schlüssel in einem zweiten Fenster: Das neue übernimmt.
      const alt = [...leute.values()].find((a) => a !== t && a.schluessel && a.schluessel === schluessel);
      if (alt) {
        const { figur } = alt;
        alt.schliesse(4004);
        trenne(alt, false);
        Object.assign(t, { schluessel, name: alt.name });
        setze(t, platzVon(figur), nummerVon(figur));
      } else {
        Object.assign(t, { schluessel: crypto.randomUUID(), name: freierName() });
        const wunsch = platz !== 'waechter' || Number.isInteger(posten),
          grund = wunsch && setze(t, platz, posten);
        if (grund) an(t, ['nein', grund]);
        // Voll ist der Raum auch, wenn die letzten Plätze auf jemanden warten, dessen Verbindung abriss.
        if (!t.figur && !setzeIrgendwo(t)) return void (t.schliesse(4001), trenne(t, false));
      }
    }
    t.neu = true; // willkommen geheißen wird nach dem nächsten Schritt, wenn die Figur wirklich da ist
  }
  /** Merkt sich, welcher Befehl mit welchem Schritt ausgeführt wird: Danach gleicht das Gerät seine eigene Rechnung ab. */
  function zaehle(t, nr) {
    t.befehl = nr | 0;
    t.befehlAb = kern.zustand.nr + 1;
  }
  /** Darf jetzt noch eine Nachricht kommen? Ein Eimer, der sich mit der Zeit wieder füllt */
  function schoepfe(t, jetzt, was = 'eimer', je = G.jeSekunde, voll = G.vorrat) {
    const e = (t[was] ??= { rest: voll, ab: jetzt });
    e.rest = Math.min(voll, e.rest + ((jetzt - e.ab) / 1000) * je);
    e.ab = jetzt;
    if (e.rest < 1) return false;
    e.rest--;
    return true;
  }
  function nimm(t, text, jetzt) {
    empfangen++;
    t.gehoert = jetzt;
    if (text === 'p') return an(t, 'q');
    if (text === 'x') return void (t.schliesse(1000), trenne(t, false));
    if (!schoepfe(t, jetzt)) return ++t.zuviel > 200 ? t.schliesse(4002) : undefined;
    let b;
    try {
      b = typeof text === 'string' && text.length <= LAENGE ? JSON.parse(text) : null;
    } catch {
      b = null;
    }
    if (!Array.isArray(b)) return ++t.unsinn > 20 ? t.schliesse(4005) : undefined;
    if (!t.schluessel) return b[0] === 'da' ? tritt(t, b) : t.schliesse(4005);
    if (!t.figur) return;
    const wer = t.figur,
      [art, nr] = b;
    if (art !== 'g' || b[2] || b[3]) t.tat = jetzt;
    switch (art) {
      case 'g':
        if (!zahl(b[2]) || !zahl(b[3]) || !zahl(b[4])) break;
        t.geht = jetzt;
        zaehle(t, nr);
        return kern.befehl({ art: 'gehe', wer, vx: b[2], vy: b[3], d: b[4] });
      case 'z':
        if (!zahl(b[2]) || !zahl(b[3])) break;
        zaehle(t, nr);
        t.geht = 0;
        if (schoepfe(t, jetzt, 'wegeimer', G.wege, G.wege)) kern.befehl({ art: 'geheZu', wer, ziel: [b[2], b[3]] });
        return;
      case 'h':
        zaehle(t, nr);
        t.geht = 0;
        kern.befehl({ art: 'halt', wer });
        if (zahl(b[2])) kern.befehl({ art: 'schau', wer, d: b[2] });
        return;
      case 'w':
        return kern.befehl({ art: 'wache', wer, was: String(b[1]) });
      case 's':
        return kern.befehl({ art: 'sprich', wer, satz: String(b[1]) });
      case 'r': {
        const grund = setze(t, b[1], b[2]);
        if (grund) return an(t, ['nein', grund]);
        t.neu = true;
        return;
      }
    }
    if (++t.unsinn > 20) t.schliesse(4005);
  }
  function trenne(t, merken = true) {
    if (!leute.delete(t.id)) return;
    if (merken && t.figur)
      frei.set(t.schluessel, {
        name: t.name,
        figur: t.figur,
        bis: t.gehoert + G.wiederkehr * 1000,
      });
    raeume(t);
    leuteNeu = true;
  }
  let leuteNeu = false;
  /** Alle hinaus */
  function schliesse(grund) {
    for (const t of [...leute.values()]) {
      t.schliesse(grund);
      trenne(t, false);
    }
    frei.clear();
  }

  // ---------- Zeit ----------
  function neueNacht() {
    iso = addDays(iso, 1);
    stunde = BEGINN;
    nachtAb = kern.zustand.nr;
    const fackeln = !feuerverbot(iso);
    for (const id of ['f1', 'f2']) {
      const f = kern.zustand.figuren[id];
      if (fackeln) f.prop = 'fackel';
      else delete f.prop;
    }
    alle(['e', [{ art: 'morgen' }]]);
  }
  function rechne(jetzt) {
    const z = kern.zustand;
    if (z.nr % 20 === 0) {
      if (uhr() >= morgenrot(iso)) {
        neueNacht();
        kern.befehl({ art: 'tore', stand: torstand(iso, BEGINN) });
        toreNeu = true;
      } else if (torstand(iso, uhr()) !== z.tore) {
        kern.befehl({ art: 'tore', stand: torstand(iso, uhr()) });
        toreNeu = true;
      }
      for (const [s, e] of frei) if (jetzt > e.bis) frei.delete(s);
      if (leute.size && [...leute.values()].every((t) => jetzt - t.tat > G.ruht * 1000)) schliesse(4008);
      for (const t of leute.values()) {
        if (jetzt - t.gehoert > G.stille * 1000 || (!t.schluessel && jetzt - t.seit > G.eintritt * 1000)) {
          t.schliesse(4003);
          trenne(t);
        } else if (t.platz === 'aufseher' && jetzt - t.tat > G.aufseherRuht * 1000 && leute.size > 1) {
          if (setze(t, 'waechter', null)) continue;
          an(t, ['nein', 'Du warst lange still. Den Isch Har HaBajit führt wieder das Programm.']);
          t.neu = true;
        } else if (t.geht && jetzt - t.geht > G.gehtWeiter * 1000) {
          t.geht = 0;
          if (t.figur) kern.befehl({ art: 'halt', wer: t.figur });
        }
      }
    }
    for (const e of kern.schritt()) if (MELDENSWERT.has(e.art)) ereignisse.push(e);
  }
  let toreNeu = false;
  function bild() {
    const z = kern.zustand,
      bewegt = [],
      quittungen = [];
    if ([...leute.values()].some((t) => t.neu)) leuteNeu = true;
    if (toreNeu) alle(['t', z.tore, uhr(), iso]);
    toreNeu = false;
    for (const id of zuletzt.keys())
      if (!z.figuren[id]) {
        alle(['f', nummer(id), id, null]);
        zuletzt.delete(id);
      }
    for (const f of Object.values(z.figuren)) {
      const fest = JSON.stringify(festes(f)),
        s = stelle(f),
        alt = zuletzt.get(f.id);
      if (alt?.fest !== fest) alle(['f', nummer(f.id), f.id, festes(f)]);
      if (!alt || s.some((v, i) => v !== alt.s[i])) bewegt.push(nummer(f.id), ...s);
      if (alt) Object.assign(alt, { fest, s });
      else zuletzt.set(f.id, { fest, s });
    }
    for (const t of leute.values())
      if (t.figur && !t.neu && t.befehl !== t.quittiert)
        quittungen.push(nummer(t.figur), (t.quittiert = t.befehl), z.nr - t.befehlAb);
    // Einmal in der Sekunde auch, wenn alle stehen, damit die Uhr des Geräts mitläuft
    if (bewegt.length || quittungen.length || z.nr % 20 === 0) alle(['b', z.nr, bewegt, quittungen]);
    const w = z.wache && JSON.stringify(oeffentlich(z.wache));
    if (w && w !== wacheText) alle(['n', oeffentlich(z.wache)]);
    wacheText = w;
    if (ereignisse.length) alle(['e', ereignisse]);
    ereignisse = [];
    for (const t of leute.values()) {
      if (t.neu && z.figuren[t.figur]) {
        t.neu = false;
        willkommen(t);
      }
      const m = JSON.stringify(meins(t));
      if (m !== t.meins && t.figur) an(t, ['m', meins(t)]);
      t.meins = m;
    }
    if (leuteNeu) alle(['l', liste()]);
    leuteNeu = false;
  }

  let nummerDerLeute = 0;
  return {
    code,
    kern,
    get zahl() {
      return leute.size;
    },
    get iso() {
      return iso;
    },
    get uhr() {
      return uhr();
    },
    get gesendet() {
      return gesendet;
    },
    get empfangen() {
      return empfangen;
    },
    /** Wird noch jemand erwartet, dessen Verbindung abriss? */
    get kehrtWer() {
      return frei.size > 0;
    },
    schliesse,
    /** Eine neue Verbindung. @param weg { sende(text), schliesse(code) } @returns { nimm(text, jetzt), lebt(jetzt), fort() } oder null */
    verbinde({ sende, schliesse }, jetzt) {
      if (leute.size >= G.leute) return (schliesse(4001), null);
      const t = { id: 's' + ++nummerDerLeute, sende, figur: null, platz: null, schluessel: null, name: null, gehoert: jetzt, tat: jetzt, seit: jetzt, geht: 0, befehl: 0, quittiert: 0, zuviel: 0, unsinn: 0, neu: false, zu: false }; // prettier-ignore
      t.schliesse = (code) => {
        if (t.zu) return;
        t.zu = true;
        schliesse(code);
      };
      leute.set(t.id, t);
      return {
        nimm: (text, um) => void (t.zu || !leute.has(t.id) || nimm(t, text, um)),
        lebt: (um) => void (t.gehoert = Math.max(t.gehoert, um)),
        fort: () => trenne(t),
      };
    },
    /** Rechnet bis zur Zeit `jetzt`; nach einer langen Pause wird nicht alles nachgeholt. @returns Schritte */
    takt(jetzt) {
      let n = Math.floor((jetzt - beginn) / (SCHRITT * 1000)) - kern.zustand.nr;
      if (n > 20) {
        beginn += (n - 1) * SCHRITT * 1000;
        n = 1;
      }
      for (let i = 0; i < n; i++) {
        rechne(jetzt);
        if (kern.zustand.nr % BILDTAKT === 0) bild();
      }
      return Math.max(0, n);
    },
  };
}
/** Diese Ereignisse gehen an die Geräte */
const MELDENSWERT = new Set(['sagt', 'kommt', 'vor-dir', 'vorbei', 'erkannt', 'geweckt', 'schlaeft-ein', 'runde', 'hinaus', 'keinWeg', 'beginnt', 'klang']); // prettier-ignore
