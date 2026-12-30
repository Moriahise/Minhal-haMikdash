// Eine Nacht im Beit HaMoked zu mehreren, vom Schließen der Tore bis zum ersten Los (Dienstblatt:
// src/dienste/nacht-im-beit-hamoked.js; Tamid 1:1–4; Middot 1:8–9; Tamid 26b). Die Ältesten des Beit Aw schlafen auf den
// Steinstufen, die jungen Kohanim auf dem Boden, einer auf der Platte über den Schlüsseln; einer wacht, und sie lösen
// einander ab. Dreizehn sind immer da und werden vom Programm geführt, solange sie kein Mensch übernimmt. Kommen mehr
// Menschen, sitzen sie als weitere junge Kohanim am Feuer, bis es zweiundzwanzig sind (Annahme wie in kohen.js).
// Reine Rechnung. Läuft auf dem Server (netz/raum.js); das Gerät liest mit lageImMoked() nur ab, was gerade geht.
import { SCHRITT } from '../kern.js';
import { MOKED } from '../../mikdash/masse.js';
import { ZAHLEN } from '../../dienste/vier-lose.js';
import { GANG, MEMUNE, RUNDEN, beiWem, trifft } from './kohen.js';
import { sprich, vomMenschen } from './wachraum.js';
import { frei, rund, weit } from './zug.js';

const NORD = Math.PI,
  SUED = 0,
  WEST = -Math.PI / 2,
  OST = Math.PI / 2,
  [TX, TY] = MOKED.tafel,
  [FX, FY] = MOKED.feuer;

// ---------- Plätze ----------
/**
 * Schlafplätze: x, y = Füße, hub = Höhe über dem Boden, kopf = 1 im Osten, −1 im Westen. Alle liegen in der nördlichen,
 * profanen Hälfte (Tosafot Jom Tow und Mefaresch zu Tamid 1:1). Auf dem Boden ist Platz für neun, die Tür zum Tauchbad
 * und der Weg zum Pförtchen bleiben frei.
 */
export const BETTEN = {
  a0: { x: 26.1, y: -24.35, hub: 1, kopf: 1 },
  a1: { x: 40.1, y: -23.05, hub: 0.5, kopf: 1 },
  a2: { x: 43.9, y: -24.35, hub: 1, kopf: -1 },
  a3: { x: 29.9, y: -23.05, hub: 0.5, kopf: -1 },
  platte: { x: TX - 1.6, y: TY, hub: 0.08, kopf: 1 },
  j00: { x: 42.9, y: -18.9, hub: 0, kopf: -1 },
  j01: { x: 26.6, y: -18.7, hub: 0, kopf: 1 },
  j02: { x: 42.9, y: -20.2, hub: 0, kopf: -1 },
  j03: { x: 33.4, y: -15.75, hub: 0, kopf: -1 },
  j04: { x: 27, y: -21.5, hub: 0, kopf: 1 },
  j05: { x: 40.9, y: -17.6, hub: 0, kopf: -1 },
  j06: { x: 42.9, y: -21.5, hub: 0, kopf: -1 },
  j07: { x: 40.9, y: -16.3, hub: 0, kopf: -1 },
};
export const AELTESTE = ['a0', 'a1', 'a2', 'a3'];
export const PLATTE = 'platte';
const jung = (n) => 'j' + String(n).padStart(2, '0');
/** Junge Kohanim; die ersten acht haben ein Lager und sind immer da, die übrigen kommen nur mit einem Menschen. */
export const JUNGE = Array.from({ length: 17 }, (_, i) => jung(i));
export const ALLE = [...AELTESTE, PLATTE, ...JUNGE];
export const istGast = (id) => !BETTEN[id];
/** Mitte des Liegenden: dort, wo Brust und Kopf sind */
const LIEGT = 2.4;
const lager = (id) => {
  const { x, y, kopf } = BETTEN[id];
  return [x + LIEGT * kopf, y, kopf > 0 ? WEST : OST];
};
/** Neben dem Lager, wo man steht, ehe man sich hinlegt */
const amLager = (id) => {
  const [x, y] = lager(id);
  return [x, y, BETTEN[id].hub > 0.4 ? SUED : zurMitte(x, y)];
};
const zurMitte = (x, y) => Math.atan2(FX - x, FY - y);
/** Sitze im Halbkreis um das Feuer; nach Süden bleibt der Blick auf das Pförtchen frei. */
const SITZE = [-15, 35, -65, 82, -115, 10, -40, 60, -90].map((g) => {
  const w = (g * Math.PI) / 180,
    [x, y] = [FX + 3.1 * Math.sin(w), FY - 3.1 * Math.cos(w)];
  return [x, y, zurMitte(x, y)];
});
/** Von hier sieht einer beide Tore: »er blickt hierhin und blickt dorthin« (Tamid 26b) */
export const WACHTPLATZ = [35.1, -16.8, NORD];
const POSTEN = [34.2, 36.2].map((x) => [x, -16.8, NORD]); // zwei, damit der Nächste neben den tritt, den er ablöst
/** Wo wartet, wer untergetaucht ist: in der geweihten Hälfte, hinten und außen zuerst, damit niemand im Weg steht */
const WARTEN = [-7.6, -9.8, -12].flatMap((y) => [27.5, 43, 29.7, 40.8, 31.9, 38.6].map((x) => [x, y]));
const TOR = { nord: [MOKED.tor.x, MOKED.y0], sued: [33.3, -2.5] };
const AM_TOR = { nord: [35.6, -24.6, NORD], sued: [33.3, -4.4, SUED] },
  AN_DER_PLATTE = [TX + 1.5, TY + 0.2, WEST],
  ABSTIEG = [24.6, -21.6],
  UNTEN = [20.6, -23.8, WEST];
/** Mitte des Kreises beim Losen: die südliche Hälfte, die geweiht ist (Middot 1:6; Joma 25a) */
export const MITTE = [35, -10];
const ACHSEN = [7.2, 3.5];
/** Platz i von n im Kreis, gleich weit auseinander, mit Blick zur Mitte; die Halle ist breiter als tief. */
export function imRund(i, n) {
  const TEILE = 240,
    punkt = (t) => {
      const w = (t / TEILE) * 2 * Math.PI;
      return [MITTE[0] + ACHSEN[0] * Math.cos(w), MITTE[1] + ACHSEN[1] * Math.sin(w)];
    },
    laenge = [0];
  for (let t = 1; t <= TEILE; t++) {
    const [a, b] = [punkt(t - 1), punkt(t)];
    laenge.push(laenge[t - 1] + Math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2));
  }
  const soll = (laenge[TEILE] * i) / n,
    [x, y] = punkt(laenge.findIndex((l) => l >= soll - 1e-9));
  return [x, y, Math.atan2(MITTE[0] - x, MITTE[1] - y)];
}
/** Den Schlüssel holen, beide Tore von innen schließen, den Schlüssel zurücklegen (Middot 1:9) */
const SCHLIESSEN = [
  { ort: AN_DER_PLATTE, was: 'platte' },
  { ort: AM_TOR.nord, was: 'riegel' },
  { ort: AM_TOR.sued, was: 'riegel' },
  { ort: AN_DER_PLATTE, was: 'platte' },
];

// ---------- Zeiten in Sekunden; die Quellen nennen keine (Dienstblatt, dauerAnnahme) ----------
export const NACHT = 360, // vom Schließen der Tore, bis der Memune klopft …
  WACHE = 60; // … und so lange wacht einer, ehe er den Nächsten wecken darf
const UNGEWISS = 30, // niemand weiß genau, wann er kommt (Tamid 1:2)
  BALD = 20, // sind alle Menschen untergetaucht, kommt er so bald
  WACHE_LAENGSTENS = 130,
  RUFT = 20, // so lange wartet man, ob ein Mensch die Wache übernimmt
  GEDULD = 20, // so lange, bis ein Mensch mit den Schlüsseln den nächsten Schritt tut
  OEFFNET = 9, // dann öffnet, wer gerade wacht
  RUF = 5,
  SAMMELN = 16,
  STIMMEN = 12, // für die Zahl und für die Finger
  GEWONNEN = 7,
  WARTET = 4, // vor dem Pförtchen
  RUNDE = 150,
  FRIEDE = 6,
  GEWARNT = 7,
  SCHLUSS = 14,
  TAUCHT = 6,
  WAERMT = 9,
  DA = 1.1;
export const PHASEN_DRAUSSEN = new Set(['runde', 'friede', 'gewarnt', 'schluss']);

const tut = (f, was) => f.tut?.was === was;
const ruht = (f) => tut(f, 'liegen') || tut(f, 'sitzen');
const eigenesGewand = (id) => (AELTESTE.includes(id) ? 'scholar' : 'visitor');

/**
 * @param o.fackeln am Schabbat und an Jom Kippur trägt niemand eine (Rambam, Beit HaBechira 8:12)
 * @param o.beginn Uhrzeit, zu der man die Tore schließt; vor Mitternacht negativ
 * @param o.memune Uhrzeit, zu der der Memune ungefähr kommt
 * @param o.nacht Sekunden, die die Nacht hier dauert; nur für Prüfungen
 */
export function erzeugeMokedraum(o = {}) {
  let { fackeln = true, beginn = -4, memune = 4.5 } = o;
  const nacht = o.nacht ?? NACHT;
  const figur = (id) => {
    const i = JUNGE.indexOf(id) - 8,
      [x, y, d] = BETTEN[id] ? amLager(id) : SITZE[i % SITZE.length];
    return { id, rolle: 'priest', x, y, d };
  };
  const figuren = ALLE.filter((id) => !istGast(id)).map(figur);

  const seit = (k) => (k.zustand.nr - k.zustand.moked.ab) * SCHRITT;
  const phase = (k, was) => Object.assign(k.zustand.moked, { phase: was, ab: k.zustand.nr });
  const nach = (k, s) => k.zustand.nr + Math.round(s / SCHRITT);
  const sagt = (k, wer, satz) => k.melde('sagt', wer, { satz });
  const klang = (k, art, [x, y]) => k.melde('klang', null, { klang: art, x, y, z: MOKED.z + 2 });
  const schau = (k, id, [x, y]) => {
    const f = k.zustand.figuren[id];
    if (f) k.jetzt({ art: 'schau', wer: id, d: Math.atan2(x - f.x, y - f.y) });
  };
  const menschen = (k) => ALLE.map((id) => k.zustand.figuren[id]).filter(vomMenschen);
  const da = (k) => ALLE.filter((id) => k.zustand.figuren[id]);

  function setze(k, id, [px, py, d]) {
    const f = k.zustand.figuren[id];
    if (!f) return;
    const [x, y] = frei(k, px, py);
    Object.assign(f, { x: rund(x), y: rund(y), z: rund(k.gelaende.boden(x, y)), vx: 0, vy: 0, auftrag: null });
    if (d !== undefined) f.d = rund(d);
    delete f.blick;
  }

  // ---------- Anfang ----------
  function lege(k) {
    const z = k.zustand,
      nr = z.nr,
      bis = nach(k, nacht + (k.zufall() * 2 - 1) * Math.min(UNGEWISS, nacht / 6));
    z.moked = {
      gemeinsam: true,
      phase: 'nacht',
      ab: nr,
      klopftAb: bis, // Schritt, in dem der Memune klopft; bleibt auf dem Server
      hahnAb: bis + Math.round(((k.zufall() * 2 - 1) * 14) / SCHRITT), // »bald davor, bald danach«
      uhr: { h: beginn, ab: nr, gang: ((memune - beginn) * 3600) / ((bis - nr) * SCHRITT) },
      wacht: null, // wer gerade wacht
      wachtAb: nr,
      ruft: null, // { id, ab }: wer ihn ablösen soll
      gewacht: {}, // wie oft jeder schon
      schliesst: { nr: 0, ab: nr }, // welcher Schritt beim Schließen der Tore; null = getan
      oeffnet: null, // wer dem Memune aufmacht
      getaucht: [],
      ring: [],
      beginnt: 0,
      beginn: 0,
      zahl: 0,
      finger: {}, // erst zu sehen, wenn alle zugleich ausstrecken
      gezaehlt: 0,
      naechster: 0,
      gewinner: null,
      tat: 0, // Schritt des Memune innerhalb einer Phase
      vorbei: false,
      je: {}, // Kennung → was nur diesen angeht; auch für die vom Programm geführten
    };
    for (const id of da(k)) richteEin(k, id);
    // Die erste Wache übernimmt einer vom Programm, damit gleich jemand wacht; dann sind die Menschen an der Reihe.
    const erster = [...JUNGE].reverse().find((id) => z.figuren[id] && !vomMenschen(z.figuren[id]));
    uebergib(k, erster ?? waehle(k));
  }
  function richteEin(k, id) {
    const w = k.zustand.moked;
    w.je[id] = {
      folgt: true, // geht von selbst, wohin weg führt
      weg: null, // { id, punkte: [[x, y, tempo]…], d, dann, pflicht, ab, los, mal }
      getaucht: false,
      warm: null, // bis zu diesem Schritt wärmt er sich
      legt: nach(k, 3 + k.zufall() * 34), // nur für das Programm: wann er sich hinlegt …
      taucht: id !== PLATTE && k.zufall() < 0.85 ? nach(k, nacht * (0.42 + k.zufall() * 0.46)) : null, // … und ob und wann er aufsteht
      stimme: 0,
      finger: 0,
      gruppe: null,
      sieh: 'nord', // Wache: zu welchem Tor er als Nächstes blicken soll
      sah: 0,
    };
  }
  /** Eine neue Nacht; wer ein Mensch ist, behält seinen Platz. */
  function neueNacht(k, zeiten) {
    ({ fackeln, beginn, memune } = zeiten);
    const z = k.zustand;
    if (z.figuren[MEMUNE]) k.jetzt({ art: 'fort', wer: MEMUNE });
    for (const id of da(k)) {
      const f = z.figuren[id];
      Object.assign(f, { tut: null, auftrag: null, rolle: 'priest' });
      for (const w of ['prop', 'haltung', 'verborgen']) delete f[w];
      const { x, y, d } = figur(id);
      setze(k, id, [x, y, d]);
    }
    lege(k);
  }

  // ---------- Wege ----------
  /**
   * Schickt jemanden los. dann = was er am Ziel tut (ANKUNFT); pflicht = gehört zum Ablauf: Ein Mensch, der selbst
   * losgeht, kann mit »folgen« wieder mitgehen; sonst vergisst er das Ziel.
   */
  function geh(k, id, name, ziel, { ueber = [], dann = null, pflicht = false, tempo = 2.6, wartet = 0 } = {}) {
    const e = k.zustand.moked.je[id];
    if (!e) return;
    const [x, y, d] = ziel;
    e.weg = { id: name, punkte: [...ueber, [x, y]].map(([a, b, v = tempo]) => [a, b, v]), d, dann, pflicht, ab: nach(k, wartet), los: false, mal: 0 }; // prettier-ignore
    e.folgt = true;
    if (k.zustand.figuren[id]?.auftrag) k.jetzt({ art: 'halt', wer: id });
  }
  function steheAuf(k, f) {
    const liegt = tut(f, 'liegen'),
      { id } = f;
    if (liegt && BETTEN[id]) setze(k, id, amLager(id));
    k.jetzt({ art: 'tue', wer: id, was: 'aufstehen', dauer: liegt ? 2.6 : 1.4, ...(liegt && { clip: 'StandUp' }) });
  }
  function fuehre(k, f, e) {
    const w = e.weg,
      mensch = vomMenschen(f),
      { nr } = k.zustand;
    if (!w) return;
    const [x, y, tempo] = w.punkte[0] ?? [f.x, f.y, 1],
      ort = { x, y };
    if (mensch && e.folgt) {
      // Wer selbst losgeht, geht selbst.
      const a = f.auftrag,
        selbst = a?.art === 'gehe' || (a?.art === 'geheZu' && (a.ziel[0] !== w.hin?.[0] || a.ziel[1] !== w.hin?.[1]));
      if (selbst) {
        e.folgt = false;
        if (!w.pflicht) e.weg = null;
        return;
      }
    }
    if (mensch && !e.folgt) {
      const letzter = w.punkte.at(-1);
      if (weit(f, { x: letzter[0], y: letzter[1] }) < DA && !f.auftrag) komme(k, f, e);
      return;
    }
    if (nr < w.ab) return;
    if (f.tut) return ruht(f) ? steheAuf(k, f) : undefined;
    const nah = weit(f, ort),
      zwischen = w.punkte.length > 1;
    if (nah < (zwischen ? 2.4 : 0.35) || (w.los && nah < (f.auftrag?.neu ? 2 : f.auftrag ? 0 : DA))) {
      w.punkte.shift();
      Object.assign(w, { los: false, mal: 0 });
      if (!w.punkte.length) komme(k, f, e);
      return;
    }
    if (w.los && f.auftrag) return;
    // Kommt er nicht hin, steht er schließlich einfach da.
    if (++w.mal > 2) return void (setze(k, f.id, [x, y]), (w.los = true));
    w.hin = [rund(x), rund(y)]; // daran erkennt man, ob ein Mensch inzwischen anderswohin will
    k.jetzt({ art: 'geheZu', wer: f.id, ziel: w.hin, tempo, draengt: 1 });
    w.los = true;
  }
  function komme(k, f, e) {
    const { d, dann } = e.weg;
    if (f.auftrag) k.jetzt({ art: 'halt', wer: f.id });
    if (d !== undefined) k.jetzt({ art: 'schau', wer: f.id, d });
    e.weg = null;
    e.folgt = true;
    if (dann) ANKUNFT[dann](k, f, e);
  }
  const ANKUNFT = {
    legen(k, f) {
      const [x, y, d] = lager(f.id);
      f.rolle = eigenesGewand(f.id); // »Sie schliefen nicht in den heiligen Kleidern« (Tamid 1:1)
      Object.assign(f, { x: rund(x), y: rund(y), d: rund(d), vx: 0, vy: 0 });
      k.jetzt({ art: 'tue', wer: f.id, was: 'liegen', clip: 'Lie' });
    },
    sitzen: (k, f) => k.jetzt({ art: 'tue', wer: f.id, was: 'sitzen', clip: 'Sit' }),
    tauchen(k, f) {
      f.verborgen = 1; // Das Tauchbad selbst wird nicht gezeigt.
      k.jetzt({ art: 'tue', wer: f.id, was: 'tauchen', dauer: TAUCHT });
    },
    wachen(k, f, e) {
      const w = k.zustand.moked,
        alt = w.wacht;
      Object.assign(w, { wacht: f.id, wachtAb: k.zustand.nr, ruft: null });
      w.gewacht[f.id] = (w.gewacht[f.id] ?? 0) + 1;
      Object.assign(e, { sieh: 'nord', sah: 0 });
      if (alt && alt !== f.id) entlasse(k, alt);
      k.melde('wacht', f.id, { statt: alt });
    },
    oeffnen: (k, f) => k.jetzt({ art: 'tue', wer: f.id, was: 'oeffnen', dauer: 1.6, clip: 'Work' }),
    waermen(k, f, e) {
      e.warm = nach(k, WAERMT);
    },
  };

  // ---------- Was jeder für sich tut ----------
  const zumLager = (k, id) =>
    BETTEN[id]
      ? geh(k, id, 'lager', amLager(id), { dann: 'legen' })
      : geh(k, id, 'feuer', SITZE[(JUNGE.indexOf(id) - 8) % SITZE.length], { dann: 'sitzen' });
  const zumTauchbad = (k, id) => geh(k, id, 'tauchbad', UNTEN, { ueber: [ABSTIEG], dann: 'tauchen' });
  const wartet = (k, id) => {
    const [x, y] = leer(k, id, WARTEN) ?? [35, -13];
    geh(k, id, 'warten', [x, y, Math.atan2(MITTE[0] - x, MITTE[1] - y)]);
  };
  /** Der erste Platz, an dem niemand ist und zu dem niemand unterwegs ist */
  const leer = (k, id, plaetze) =>
    plaetze.find(([x, y]) =>
      da(k).every((n) => {
        const [zx, zy] = k.zustand.moked.je[n]?.weg?.punkte.at(-1) ?? [];
        return n === id || (weit(k.zustand.figuren[n], { x, y }) > 1.1 && (zx !== x || zy !== y));
      }),
    );
  function amFeuer(k, id) {
    return leer(k, id, SITZE) ?? [FX - 4, FY - 1, zurMitte(FX - 4, FY - 1)];
  }
  /** Heraus aus dem Tauchbad: in den Priesterkleidern, erst ans Feuer */
  function kommtHerauf(k, f, e) {
    const w = k.zustand.moked;
    delete f.verborgen;
    f.rolle = 'priest';
    e.getaucht = true;
    w.getaucht.push(f.id);
    k.melde('getaucht', f.id);
    geh(k, f.id, 'waermen', amFeuer(k, f.id), { ueber: [ABSTIEG], dann: 'waermen' });
  }
  function lebe(k, f, e) {
    const w = k.zustand.moked,
      { nr } = k.zustand;
    if (f.verborgen) return f.tut ? undefined : kommtHerauf(k, f, e);
    if (e.weg || (f.tut && !ruht(f)) || vomMenschen(f)) return;
    if (w.phase !== 'nacht' || w.wacht === f.id || (f.id === PLATTE && w.schliesst)) return;
    if (e.getaucht) {
      if (e.warm !== null && nr > e.warm) {
        e.warm = null;
        wartet(k, f.id);
      }
    } else if (e.taucht !== null && nr >= e.taucht) zumTauchbad(k, f.id);
    else if (!ruht(f) && nr >= e.legt) zumLager(k, f.id);
  }

  // ---------- Die Tore schließen (Middot 1:9) ----------
  function schliesse(k) {
    const w = k.zustand.moked,
      s = w.schliesst;
    if (!s) return;
    const f = k.zustand.figuren[PLATTE],
      e = w.je[PLATTE],
      schritt = SCHLIESSEN[s.nr];
    if (s.tut) {
      if (f.tut) return;
      delete s.tut;
      if (schritt.was === 'riegel') klang(k, 'tor', s.nr === 1 ? TOR.nord : TOR.sued);
      s.ab = k.zustand.nr;
      if (++s.nr >= SCHLIESSEN.length) {
        w.schliesst = null;
        k.melde('geschlossen', PLATTE);
        if (!vomMenschen(f)) zumLager(k, PLATTE);
      }
      return;
    }
    if (e.weg || (f.tut && !ruht(f))) {
      if (vomMenschen(f) && (k.zustand.nr - s.ab) * SCHRITT > GEDULD * 2) e.folgt = true;
      return;
    }
    const [x, y] = schritt.ort;
    if (weit(f, { x, y }) > DA) return geh(k, PLATTE, 'schliessen', schritt.ort, { pflicht: true });
    if (!vomMenschen(f) || (k.zustand.nr - s.ab) * SCHRITT > GEDULD) tueSchliessen(k, f);
  }
  function tueSchliessen(k, f) {
    const s = k.zustand.moked.schliesst,
      { ort, was } = SCHLIESSEN[s.nr];
    s.tut = 1;
    k.jetzt({ art: 'schau', wer: f.id, d: ort[2] });
    k.jetzt({ art: 'tue', wer: f.id, was, dauer: was === 'platte' ? 4 : 3, clip: 'Work' });
  }

  // ---------- Die Wache ----------
  /** Wer als Nächster wacht: erst die Menschen, die noch nicht dran waren, sonst einer der jungen Kohanim des Programms */
  function waehle(k, ohne = []) {
    const w = k.zustand.moked,
      kann = JUNGE.filter((id) => {
        const f = k.zustand.figuren[id],
          e = w.je[id];
        return (
          f && e && id !== w.wacht && !ohne.includes(id) && !e.getaucht && !f.verborgen && e.weg?.id !== 'tauchbad'
        );
      }),
      mal = (id) => w.gewacht[id] ?? 0,
      mensch = (id) => (vomMenschen(k.zustand.figuren[id]) ? 0 : 1);
    kann.sort((a, b) => mal(a) - mal(b) || mensch(a) - mensch(b) || (a < b ? -1 : 1));
    const erster = kann[0];
    if (!erster) return null;
    // Ein Mensch wird nicht zweimal gerufen, ehe er selbst will.
    return mensch(erster) || !mal(erster) ? erster : (kann.find(mensch) ?? null);
  }
  function uebergib(k, id) {
    if (!id) return;
    const w = k.zustand.moked,
      f = k.zustand.figuren[id];
    w.ruft = { id, ab: k.zustand.nr };
    if (vomMenschen(f)) k.melde('dran', id);
    else nimmAn(k, id);
  }
  const posten = (k, id) => leer(k, id, POSTEN) ?? POSTEN[0];
  function nimmAn(k, id) {
    k.zustand.moked.ruft.ja = 1;
    geh(k, id, 'wache', posten(k, id), { dann: 'wachen', pflicht: true });
  }
  function entlasse(k, id) {
    const f = k.zustand.figuren[id],
      e = k.zustand.moked.je[id];
    if (!f || !e || vomMenschen(f)) return;
    e.legt = nach(k, 0);
  }
  function wacht(k) {
    const w = k.zustand.moked,
      { nr } = k.zustand,
      f = k.zustand.figuren[w.wacht];
    if (w.ruft) {
      const { id, ab, ja } = w.ruft,
        weg = w.je[id]?.weg?.id === 'wache';
      if (!k.zustand.figuren[id] || (nr - ab) * SCHRITT > (ja ? RUFT * 2 : RUFT) || (ja && !weg)) {
        w.gewacht[id] = (w.gewacht[id] ?? 0) + 1; // er hatte Gelegenheit
        if (weg) w.je[id].weg = null;
        w.ruft = null;
        uebergib(k, waehle(k, [id, ...menschen(k).map((g) => g.id)]) ?? waehle(k, [id]));
      }
    } else if (!f || w.je[w.wacht].getaucht || f.verborgen) uebergib(k, waehle(k));
    else if ((nr - w.wachtAb) * SCHRITT > (vomMenschen(f) ? WACHE_LAENGSTENS : WACHE)) uebergib(k, waehle(k));
    if (!f || nr % 10) return;
    const e = w.je[w.wacht];
    if (!vomMenschen(f)) {
      if (!e.weg && !f.tut) schau(k, f.id, TOR[Math.floor(nr / 90) % 2 ? 'sued' : 'nord']);
      return;
    }
    const [x, y] = TOR[e.sieh],
      ab = Math.atan2(x - f.x, y - f.y) - f.d;
    e.sah = Math.cos(ab) > 0.8 ? e.sah + 1 : 0;
    if (e.sah > 5) Object.assign(e, { sieh: e.sieh === 'nord' ? 'sued' : 'nord', sah: 0 });
  }

  // ---------- Der Memune ----------
  const schicke = (k, ziel, mehr = {}) => geh(k, MEMUNE, 'memune', ziel, mehr);
  const unterwegs = (k, id = MEMUNE) => !!k.zustand.moked.je[id]?.weg || !!k.zustand.figuren[id]?.tut;
  const dabei = (k) => k.zustand.moked.ring.map((id) => k.zustand.figuren[id]).filter(vomMenschen);
  function sammle(k) {
    const w = k.zustand.moked;
    // Wer untergetaucht ist, komme und lose. Wer noch auf dem Weg hinab war, kommt zu spät.
    const mit = da(k).filter((id) => w.je[id].getaucht);
    for (const id of da(k)) if (!mit.includes(id) && w.je[id].weg?.id === 'tauchbad') w.je[id].weg = null;
    // Jeder nimmt den Platz, dem er am nächsten steht, der Reihe nach um die Mitte herum.
    const winkel = (id) => {
      const f = k.zustand.figuren[id];
      return (Math.atan2((f.y - MITTE[1]) / ACHSEN[1], (f.x - MITTE[0]) / ACHSEN[0]) + 2 * Math.PI) % (2 * Math.PI);
    };
    w.ring = mit.sort((a, b) => winkel(a) - winkel(b) || (a < b ? -1 : 1));
    w.ring.forEach((id, i) => {
      const [x, y, d] = imRund(i, w.ring.length);
      geh(k, id, 'kreis', [x, y, d], { pflicht: true });
    });
    schicke(k, [...MITTE, OST], { ueber: [[36.6, -15]] });
    phase(k, 'kreis');
  }
  function strecke(k) {
    const w = k.zustand.moked;
    for (const id of w.ring) {
      w.finger[id] = w.je[id].finger || (k.zufall() < 0.5 ? 1 : 2);
      if (k.zustand.figuren[id]) k.jetzt({ art: 'tue', wer: id, was: 'finger', clip: 'Point' });
    }
    w.gezaehlt = 0;
    phase(k, 'zeigen');
  }
  function teile(k) {
    const w = k.zustand.moked,
      gruppen = { ost: [], west: [] };
    for (const id of w.ring) if (w.je[id].gruppe) gruppen[w.je[id].gruppe].push(id);
    // Die übrigen gleichen aus.
    for (const id of w.ring) {
      if (w.je[id].gruppe) continue;
      const g = (w.je[id].gruppe = gruppen.ost.length <= gruppen.west.length ? 'ost' : 'west');
      gruppen[g].push(id);
    }
    for (const g of ['ost', 'west']) {
      const { weg, tempo, d } = RUNDEN[g];
      // Vorn geht, wer dem Pförtchen am nächsten steht; er trägt die Fackel.
      gruppen[g].sort((a, b) => abstand(k, a) - abstand(k, b) || (a < b ? -1 : 1));
      const mit = g === 'ost' ? [MEMUNE, ...gruppen[g]] : gruppen[g];
      mit.forEach((id, i) => {
        const [x, y] = trifft(g, i),
          ueber = [
            AM_TOR.sued.slice(0, 2),
            ...weg.map(([a, b], j) => [a + (i % 2 && j ? 1.2 : 0), b, j ? tempo : 2.6]),
          ];
        geh(k, id, 'runde', [x, y, d], { ueber, tempo, pflicht: true, wartet: 0.3 + i * 0.9 + (g === 'west' ? 0.45 : 0) }); // prettier-ignore
        if (fackeln && gruppen[g][0] === id) k.zustand.figuren[id].prop = 'fackel';
      });
    }
  }
  const abstand = (k, id) => weit(k.zustand.figuren[id], { x: AM_TOR.sued[0], y: AM_TOR.sued[1] });

  /** Was in jeder Phase von selbst geschieht */
  const PHASEN = {
    nacht(k, w) {
      const { nr } = k.zustand;
      // Sind alle Menschen untergetaucht, muss niemand länger warten: Wann er kommt, ist ohnehin nicht festgelegt.
      const alle = menschen(k);
      if (
        alle.length &&
        !w.schliesst &&
        nr % 20 === 0 &&
        alle.every((f) => w.je[f.id].getaucht) &&
        w.klopftAb > nach(k, BALD)
      ) {
        const h = uhrIn(k.zustand);
        w.klopftAb = nach(k, BALD);
        w.hahnAb = Math.min(w.hahnAb, nach(k, BALD * 0.6));
        w.uhr = { h, ab: nr, gang: ((memune - h) * 3600) / BALD };
      }
      if (nr === w.hahnAb) klang(k, 'hahn', [120, -200]);
      wacht(k);
      schliesse(k);
      if (nr < w.klopftAb || w.schliesst) return;
      Object.assign(w, { uhr: { h: memune, ab: nr, gang: 1 }, ruft: null, oeffnet: null, tat: 0 });
      for (const id of da(k)) if (w.je[id].weg?.id === 'wache') w.je[id].weg = null; // es wird nicht mehr abgelöst
      phase(k, 'klopft');
    },
    klopft(k, w) {
      const n = k.zustand.nr - w.ab;
      if (k.zustand.nr === w.hahnAb) klang(k, 'hahn', [120, -200]);
      if (n % 14 === 1 && n % 120 < 40) klang(k, 'stab', [MOKED.tor.x, MOKED.y0 - 0.5]);
      const f = k.zustand.figuren[w.oeffnet];
      if (!w.oeffnet || !f) {
        if (n * SCHRITT < OEFFNET && !(w.oeffnet && !f)) return;
        const wer = da(k).find((id) => id === w.wacht && !vomMenschen(k.zustand.figuren[id])) ?? da(k).find((id) => !vomMenschen(k.zustand.figuren[id]) && !k.zustand.figuren[id].verborgen); // prettier-ignore
        return void lass(k, wer ?? da(k).find((id) => !k.zustand.figuren[id].verborgen));
      }
      if (w.tat && !tut(f, 'oeffnen')) {
        w.tat = 0;
        klang(k, 'torauf', TOR.nord);
        k.jetzt({
          art: 'dazu',
          figur: { id: MEMUNE, rolle: 'priest', x: MOKED.tor.x - 0.8, y: MOKED.y0 + 3, d: SUED },
        });
        richteEin(k, MEMUNE);
        schicke(k, [34, -22.9, SUED]);
        sagt(k, MEMUNE, 'aufruf');
        // Wer noch liegt und nicht untergetaucht ist, steht auf und sieht zu.
        for (const id of da(k)) {
          const g = k.zustand.figuren[id];
          if (!vomMenschen(g) && tut(g, 'liegen') && !AELTESTE.includes(id)) steheAuf(k, g);
          schau(k, id, [MOKED.tor.x, MOKED.y0 + 3]);
        }
        return phase(k, 'ruf');
      }
      if (tut(f, 'oeffnen')) w.tat = 1;
      else if (!w.je[w.oeffnet].weg || n * SCHRITT > OEFFNET + 14) ANKUNFT.oeffnen(k, f);
    },
    ruf(k, w) {
      if (seit(k) < RUF) return;
      // Ist niemand untergetaucht, kann niemand losen.
      if (da(k).some((id) => w.je[id].getaucht)) sammle(k);
      else phase(k, 'niemand');
    },
    niemand(k, w) {
      if (seit(k) > SCHLUSS) w.vorbei = true;
    },
    kreis(k, w) {
      if (seit(k) < 1.5) return;
      const fehlt = [...w.ring, MEMUNE].filter((id) => unterwegs(k, id));
      if (fehlt.length && seit(k) < SAMMELN) return;
      w.ring = w.ring.filter((id) => k.zustand.figuren[id]);
      w.ring.forEach((id, i) => {
        const f = k.zustand.figuren[id];
        f.tut = null;
        w.je[id].weg = null;
        const p = imRund(i, w.ring.length);
        if (weit(f, { x: p[0], y: p[1] }) > DA) setze(k, id, p);
        else k.jetzt({ art: 'schau', wer: id, d: p[2] });
      });
      w.beginn = Math.floor(k.zufall() * w.ring.length);
      const f = k.zustand.figuren[w.ring[w.beginn]],
        l = weit(f, { x: MITTE[0], y: MITTE[1] });
      w.je[MEMUNE].weg = null;
      schicke(k, [f.x - ((f.x - MITTE[0]) / l) * 1.4, f.y - ((f.y - MITTE[1]) / l) * 1.4, Math.atan2(f.x - MITTE[0], f.y - MITTE[1])]); // prettier-ignore
      w.tat = 0;
      phase(k, 'mizneffet');
    },
    mizneffet(k, w) {
      if (unterwegs(k)) return;
      if (!w.tat++) return k.jetzt({ art: 'tue', wer: MEMUNE, was: 'mizneffet', dauer: 3, clip: 'Work' });
      w.tat = 0;
      schicke(k, [...MITTE, OST]);
      phase(k, 'zahl');
    },
    zahl(k, w) {
      const stimmen = dabei(k).map((f) => w.je[f.id].stimme),
        offen = stimmen.some((s) => !s);
      if (seit(k) < 2.5 || (offen && seit(k) < STIMMEN)) return;
      const [a, b] = ZAHLEN.map((n) => stimmen.filter((s) => s === n).length);
      w.zahl = a === b ? ZAHLEN[Math.floor(k.zufall() * 2)] : ZAHLEN[a > b ? 0 : 1];
      sagt(k, MEMUNE, 'finger');
      phase(k, 'finger');
    },
    finger(k, w) {
      const offen = dabei(k).some((f) => !w.je[f.id].finger);
      if (seit(k) > 2.5 && (!offen || seit(k) > STIMMEN)) strecke(k);
    },
    zeigen(k, w) {
      if (seit(k) < 2) return;
      w.naechster = k.zustand.nr;
      phase(k, 'zaehlen');
    },
    zaehlen(k, w) {
      if (k.zustand.nr < w.naechster) return;
      if (w.gezaehlt < w.zahl) {
        w.gezaehlt++;
        const rest = w.zahl - w.gezaehlt;
        w.naechster = k.zustand.nr + (rest > 12 ? 3 : rest > 4 ? 8 : 14);
        return schau(k, MEMUNE, stelle(k, beiWem(w, w.gezaehlt)));
      }
      w.gewinner = beiWem(w, w.zahl);
      for (const id of w.ring) if (k.zustand.figuren[id]?.tut) k.jetzt({ art: 'lass', wer: id });
      for (const id of w.ring) if (id !== w.gewinner) schau(k, id, stelle(k, w.gewinner));
      schau(k, MEMUNE, stelle(k, w.gewinner));
      phase(k, 'gewonnen');
      k.melde('gewonnen', w.gewinner);
    },
    gewonnen(k, w) {
      if (seit(k) < GEWONNEN) return;
      const p = k.zustand.figuren[PLATTE];
      if (tut(p, 'liegen')) steheAuf(k, p);
      if (!w.je[PLATTE].getaucht) geh(k, PLATTE, 'platz', [TX - 2.4, TY - 1.6, OST], { wartet: 1 });
      schicke(k, AN_DER_PLATTE, { ueber: [[36.6, -15]] });
      w.tat = 0;
      phase(k, 'schluessel');
    },
    schluessel(k, w) {
      if (unterwegs(k)) return;
      const m = [
        () => k.jetzt({ art: 'tue', wer: MEMUNE, was: 'schluessel', dauer: 5, clip: 'Work' }),
        () => schicke(k, AM_TOR.sued, { ueber: [[36.6, -15]] }),
        () => k.jetzt({ art: 'tue', wer: MEMUNE, was: 'pforte', dauer: WARTET, clip: 'Work' }),
      ][w.tat++];
      if (m) return m();
      w.tat = 0;
      phase(k, 'runde');
      teile(k);
    },
    runde(k, w) {
      if (seit(k) < 3) return;
      const fehlt = [MEMUNE, ...w.ring].some((id) => w.je[id].weg && w.je[id].folgt && k.zustand.figuren[id]);
      if (fehlt && seit(k) < RUNDE) return;
      for (const id of w.ring) if (w.je[id].weg && (w.je[id].folgt || !vomMenschen(k.zustand.figuren[id]))) angekommen(k, id); // prettier-ignore
      sagt(k, MEMUNE, 'friede');
      for (const id of [MEMUNE, ...w.ring.filter((id) => !w.je[id].weg)])
        if (k.zustand.figuren[id]) k.jetzt({ art: 'tue', wer: id, was: 'gruessen', dauer: 2.8, clip: 'Greet' });
      phase(k, 'friede');
    },
    friede(k, w) {
      if (seit(k) < FRIEDE) return;
      for (const id of [MEMUNE, ...w.ring]) if (id !== w.gewinner) schau(k, id, stelle(k, w.gewinner));
      sagt(k, MEMUNE, 'warnen');
      phase(k, 'gewarnt');
    },
    gewarnt(k, w) {
      if (seit(k) < GEWARNT) return;
      const g = k.zustand.figuren[w.gewinner];
      // Er geht allein, und niemand nimmt ihm ein Licht mit (Tamid 1:4).
      if (g) {
        delete g.prop;
        w.je[w.gewinner].weg = null;
        geh(k, w.gewinner, 'kijor', GANG[0].ort, { pflicht: true });
      }
      phase(k, 'schluss');
    },
    schluss(k, w) {
      if (seit(k) > SCHLUSS) w.vorbei = true;
    },
  };
  const stelle = (k, id) => {
    const f = k.zustand.figuren[id];
    return f ? [f.x, f.y] : MITTE;
  };
  function angekommen(k, id) {
    const w = k.zustand.moked,
      { punkte, d } = w.je[id].weg,
      [x, y] = punkte.at(-1);
    setze(k, id, [x, y, d]);
    w.je[id].weg = null;
  }
  /** Lässt jemanden dem Memune öffnen */
  function lass(k, id) {
    const w = k.zustand.moked;
    w.oeffnet = id;
    w.tat = 0;
    geh(k, id, 'tor', AM_TOR.nord, { dann: 'oeffnen', pflicht: true, tempo: 3.4 });
  }

  const uhrIn = (z) => {
    const { h, ab, gang } = z.moked.uhr;
    return h + ((z.nr - ab) * SCHRITT * gang) / 3600;
  };

  function regel(k) {
    const z = k.zustand;
    if (!z.moked) lege(k);
    const w = z.moked;
    for (const id of ALLE) {
      const f = z.figuren[id];
      if (!f) {
        delete w.je[id];
        continue;
      }
      // Ein Gast ohne Lager bleibt nur, solange ihn ein Mensch führt; mitten im Los geht niemand fort.
      if (istGast(id) && !vomMenschen(f) && w.phase === 'nacht') {
        w.getaucht = w.getaucht.filter((n) => n !== id);
        if (w.wacht === id) w.wacht = null;
        delete w.je[id];
        k.jetzt({ art: 'fort', wer: id });
        continue;
      }
      if (!w.je[id]) {
        richteEin(k, id);
        if (istGast(id)) setze(k, id, amFeuer(k, id));
      }
      const e = w.je[id];
      fuehre(k, f, e);
      if (z.figuren[id]) lebe(k, f, e);
    }
    if (z.figuren[MEMUNE]) fuehre(k, z.figuren[MEMUNE], w.je[MEMUNE]);
    PHASEN[w.phase](k, w);
  }

  // ---------- Was ein Mensch tut ----------
  const NICHT = 'Jetzt nicht';
  const befehle = {
    /** Die Knöpfe; was gerade geht, sagt lageImMoked() */
    moked(f, { was }, k) {
      const w = k.zustand.moked,
        e = f && w?.je[f.id];
      if (!e || !vomMenschen(f) || f.verborgen) return NICHT;
      const nachts = w.phase === 'nacht',
        schliesst = f.id === PLATTE && !!w.schliesst,
        ruhig = !f.tut || ruht(f);
      switch (was) {
        case 'aufstehen':
          return ruht(f) ? void steheAuf(k, f) : 'Du stehst schon';
        case 'folgen':
          if (!e.weg?.pflicht) return NICHT;
          Object.assign(e.weg, { los: false, mal: 0, ab: 0 });
          e.folgt = true;
          return;
        case 'platte':
        case 'riegel':
          if (!schliesst || w.schliesst.tut || SCHLIESSEN[w.schliesst.nr].was !== was || f.tut || e.weg) return NICHT;
          return void tueSchliessen(k, f);
        case 'hinlegen':
          return moeglich(k.zustand, f.id).includes(was) ? void zumLager(k, f.id) : NICHT;
        case 'feuer':
          if (!moeglich(k.zustand, f.id).includes(was)) return NICHT;
          return void geh(k, f.id, 'feuer', amFeuer(k, f.id), { dann: 'sitzen' });
        case 'tauchen':
          return moeglich(k.zustand, f.id).includes(was) ? void zumTauchbad(k, f.id) : NICHT;
        case 'annehmen':
          if (w.ruft?.id !== f.id || w.ruft.ja || !ruhig) return NICHT;
          return void nimmAn(k, f.id);
        case 'abloesen':
          if (!moeglich(k.zustand, f.id).includes(was)) return 'Er wacht noch';
          w.ruft = { id: f.id, ab: k.zustand.nr };
          return void nimmAn(k, f.id);
        case 'wechseln':
          if (w.wacht !== f.id || w.ruft || (k.zustand.nr - w.wachtAb) * SCHRITT < WACHE) return NICHT;
          return void uebergib(k, waehle(k));
        case 'zurueck':
          if (w.wacht !== f.id || !nachts) return NICHT;
          return void geh(k, f.id, 'posten', posten(k, f.id));
        case 'oeffnen':
          if (w.phase !== 'klopft' || w.oeffnet || !ruhig) return 'Es öffnet schon jemand';
          return void lass(k, f.id);
        case 'achtzig':
        case 'hundert':
          if (w.phase !== 'zahl' || !w.ring.includes(f.id)) return NICHT;
          e.stimme = was === 'achtzig' ? ZAHLEN[0] : ZAHLEN[1];
          return;
        case 'eins':
        case 'zwei':
          if (w.phase !== 'finger' || !w.ring.includes(f.id)) return NICHT;
          e.finger = was === 'eins' ? 1 : 2;
          return;
        case 'ost':
        case 'west':
          if (!['gewonnen', 'schluessel'].includes(w.phase) || !w.ring.includes(f.id)) return NICHT;
          e.gruppe = was;
          return;
        default:
          return 'Unbekannt';
      }
    },
    sprich,
  };
  return { figuren, figur, regel, befehle, neueNacht, uhr: uhrIn };
}
/** Was einer in der Nacht von sich aus tun kann; für den Server und für das Menü */
export function moeglich(z, id) {
  const w = z.moked,
    f = z.figuren[id],
    e = w?.je[id];
  if (!f || !e || w.phase !== 'nacht' || f.verborgen || w.wacht === id || (id === PLATTE && w.schliesst)) return [];
  if (f.tut && !ruht(f)) return [];
  return [
    ...(tut(f, 'liegen') || !BETTEN[id] ? [] : ['hinlegen']),
    ...(tut(f, 'sitzen') ? [] : ['feuer']),
    ...(e.getaucht ? [] : ['tauchen']),
    ...(darfAbloesen(z, id) ? ['abloesen'] : []),
  ];
}
/** Darf er von sich aus die Wache übernehmen? Vom Programm immer, von einem Menschen, wenn dessen Zeit um ist */
function darfAbloesen(z, id) {
  const w = z.moked,
    f = z.figuren[w.wacht];
  return (
    w.phase === 'nacht' &&
    !w.ruft?.ja &&
    w.wacht !== id &&
    !w.getaucht.includes(id) &&
    JUNGE.includes(id) &&
    (!f || !(f.mensch || (f.steuert && vomMenschen(f))) || (z.nr - w.wachtAb) * SCHRITT >= WACHE)
  );
}

// ---------- Wie weit man gehen darf ----------
const HAUS = { x0: 19, x1: 51, y0: -25.6, y1: -3.2 },
  PROFAN = { ...HAUS, y1: -15.1 }; // »Köpfe von Mosaiksteinen trennen zwischen heilig und profan« (Middot 1:6)
/**
 * @param w Stand der Nacht, @param getaucht ob er untergetaucht ist, @param id wie der Server ihn nennt
 * @returns Rechteck oder null: Ehe er untergetaucht ist, betritt niemand den geweihten Teil (Joma 3:3), außer dem, der
 *   abends die Tore schließt; hinaus in den Hof geht es erst, wenn das Pförtchen offen ist.
 */
export function bereich(w, getaucht, id) {
  if (!w) return HAUS;
  if (getaucht) return PHASEN_DRAUSSEN.has(w.phase) ? null : HAUS;
  return id === PLATTE && w.schliesst ? HAUS : PROFAN;
}
const drin = (s, { x, y }) => x >= s.x0 && x <= s.x1 && y >= s.y0 && y <= s.y1;
/** Gelände mit diesen Grenzen; darf(id) = Rechteck oder null. Kern und Gerät rechnen damit gleich. */
export const mitGrenzen = (g, darf) => ({
  ...g,
  bewege(p, dx, dy, o) {
    const n = g.bewege(p, dx, dy, o),
      s = p.id ? darf(p.id) : null;
    if (!s || drin(s, n) || !drin(s, p)) return n;
    for (const [x, y] of [
      [dx, 0],
      [0, dy],
    ]) {
      const m = g.bewege(p, x, y, o);
      if ((x || y) && drin(s, m)) return { ...m, an: { art: 'grenze', was: 'Grenze' } };
    }
    return { x: p.x, y: p.y, z: p.z, an: { art: 'grenze', was: 'Grenze' } };
  },
});

/**
 * Was der Mensch hinter der Figur id gerade tun kann.
 * @param z { nr, figuren, moked } vom Server; moked.je[id] nur für die eigene Figur
 * @returns {{lage: string, knopf: string|null, zweiter: string|null, frist: number|null, ziel: string|null}}
 */
export function lageImMoked(z, id) {
  const w = z.moked,
    f = z.figuren[id],
    e = w?.je[id],
    ist = (lage, knopf = null, zweiter = null, frist = null) => ({
      lage,
      knopf,
      zweiter,
      frist,
      ziel: e?.ziel ?? null,
    });
  if (!w || !f || !e) return ist('antreten');
  const seit = (z.nr - w.ab) * SCHRITT,
    rest = (ab, s) => Math.max(0, 1 - ((z.nr - ab) * SCHRITT) / s),
    imRing = w.ring.includes(id),
    liegt = tut(f, 'liegen'),
    sitzt = tut(f, 'sitzen'),
    auf = liegt || sitzt ? 'aufstehen' : null;
  if (f.verborgen) return ist('taucht');
  if (w.phase === 'nacht') {
    if (w.ruft?.id === id && !w.ruft.ja) return ist('dran', 'annehmen', null, rest(w.ruft.ab, RUFT));
    if (id === PLATTE && w.schliesst) {
      const s = w.schliesst,
        { was, ort } = SCHLIESSEN[s.nr];
      if (s.tut) return ist(`tut-${was}`);
      if (e.ziel || weit(f, { x: ort[0], y: ort[1] }) > DA) return ist(`geht-schliessen-${s.nr}`, e.folgt ? null : 'folgen'); // prettier-ignore
      return ist(`vor-${was}-${s.nr}`, was);
    }
    if (e.ziel) return ist('unterwegs', e.folgt ? null : 'folgen');
    if (w.wacht === id) {
      if (weit(f, { x: WACHTPLATZ[0], y: WACHTPLATZ[1] }) > 5) return ist('fort-von-wache', 'zurueck');
      const kann = (z.nr - w.wachtAb) * SCHRITT >= WACHE && !w.ruft;
      return ist(e.sieh === 'nord' ? 'wacht-nord' : 'wacht-sued', kann ? 'wechseln' : null);
    }
    if (e.getaucht) return ist(sitzt ? 'sitzt-getaucht' : 'wartet', auf ?? 'feuer');
    if (liegt) return ist('liegt', 'aufstehen', 'tauchen');
    const loest = darfAbloesen(z, id);
    if (sitzt) return ist('sitzt', loest ? 'abloesen' : 'aufstehen', 'tauchen');
    if (f.tut) return ist('steht');
    const frueh = seit < NACHT * 0.4;
    if (!BETTEN[id]) return ist('steht', 'tauchen', loest ? 'abloesen' : 'feuer');
    return frueh ? ist('steht', 'hinlegen', loest ? 'abloesen' : 'tauchen') : ist('steht', 'tauchen', loest ? 'abloesen' : 'hinlegen'); // prettier-ignore
  }
  if (w.phase === 'klopft') return ist(w.oeffnet === id ? 'oeffnet' : 'klopft', w.oeffnet ? auf : 'oeffnen');
  if (w.phase === 'ruf' || w.phase === 'niemand') return ist(w.phase, auf);
  if (!imRing) return ist(PHASEN_DRAUSSEN.has(w.phase) || w.phase === 'schluessel' ? 'bleibt' : 'zusehen', auf);
  const mit = e.ziel && !e.folgt ? 'folgen' : null;
  switch (w.phase) {
    case 'zahl':
      return e.stimme ? ist('gestimmt') : ist('zahl', 'achtzig', 'hundert', rest(w.ab, STIMMEN));
    case 'finger':
      return e.finger ? ist('gewaehlt') : ist('finger', 'eins', 'zwei', rest(w.ab, STIMMEN));
    case 'zaehlen':
      return ist('zaehlen', null, null, w.gezaehlt / w.zahl);
    case 'gewonnen':
      return ist(w.gewinner === id ? 'gewonnen' : 'verloren');
    case 'schluessel':
      return e.gruppe ? ist('schluessel') : ist('gruppen', 'ost', 'west');
    case 'schluss':
      return ist(w.gewinner === id ? 'geht-allein' : 'schluss', w.gewinner === id ? mit : null);
    default:
      return ist(w.phase === 'gewarnt' && w.gewinner !== id ? 'warnt' : w.phase, mit);
  }
}
/** In dieser Zeit wechselt man den Platz nicht mehr. */
export const bleibt = (z) => !!z.moked && z.moked.phase !== 'nacht';
export { MEMUNE };
