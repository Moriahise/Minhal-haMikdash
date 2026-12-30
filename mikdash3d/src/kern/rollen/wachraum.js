// Die Nachtwache zu mehreren (Middot 1:1–2; Tamid 27a–28a). Alle einundzwanzig Posten der Levi’im, der Isch Har HaBajit und
// seine zwei Fackelträger sind immer da, dazu der eine, der am Parbar beim Wächter sitzt (Tamid 27a: »er geht und setzt sich
// zu ihm«). Mehr Plätze gibt es nicht: An allen anderen Posten wacht einer allein (Rosch zu Tamid 27a). Führt niemand eine
// Figur, führt sie das Programm. Ein Mensch übernimmt sie und gibt sie wieder ab, ohne dass die Nacht stockt.
// Reine Rechnung wie wache.js. Läuft auf dem Server (netz/raum.js); das Gerät liest aus dem Zustand nur noch die Lage ab.
// Kein Spieler straft einen anderen: Ist der Isch Har HaBajit ein Mensch und der Eingeschlafene auch, weckt er ihn bloß.
import { SAETZE } from '../../dienste/nachtwache.js';
import { SCHRITT } from '../kern.js';
import { DABEI, GESELL, HOERT, PARBAR, POSTEN, TRAEGER, anlauf, erzeugeZug, frei, rund, weit, zeigt } from './zug.js';

export { DABEI, GESELL, PARBAR, POSTEN, TRAEGER };
export const AUFSEHER = 'isch';
export const PROGRAMM = 'programm';
export const waechterId = (nr) => 'w' + nr;
/** Nummer des Postens einer Figur, sonst −1 */
export const postenVon = (id) => (/^w\d+$/.test(id) ? +id.slice(1) : -1);

/** Was man einander sagen kann: feste Sätze statt freier Worte. »gruss« gilt nur dem Isch Har HaBajit und gehört zum Aufstehen. */
export const WORTE = {
  schalom: { he: 'שָׁלוֹם עֲלֵיכֶם', de: 'Schalom alejchem!' },
  alejchem: { he: 'עֲלֵיכֶם שָׁלוֹם', de: 'Alejchem schalom!' },
  wach: { he: 'אֲנִי עֵר', de: 'Ich bin wach.' },
  kommt: { he: 'הִנֵּה הוּא בָּא', de: 'Er kommt!' },
  danke: { he: 'תּוֹדָה', de: 'Danke.' },
  komm: { he: 'בּוֹא עִמִּי', de: 'Komm mit mir.' },
  warte: { he: 'הַמְתֵּן', de: 'Warte!' },
  nacht: { he: 'לַיְלָה טוֹב', de: 'Gute Nacht.' },
};

export const WARTET = 10, // Sekunden, die er auf Aufstehen und Gruß wartet …
  PRUEFT = 5; // … und in denen er näher hinsieht (Dienstblatt, Schritte »warten« und »pruefen«)
const SICHT = 60, // so weit sieht man in der Nacht den Schein der Fackeln
  GRUSSWEITE = 8,
  AM_POSTEN = 9, // so weit darf man umhergehen und steht noch auf seiner Wache
  ANMARSCH = 130, // so weit entfernt erscheint der Zug, wenn die Nacht zwischen zwei Besuchen verkürzt wird
  PAUSE = 40, // Sekunden Stille dazwischen
  MITZUG = 30, // so nah beim Isch Har HaBajit rückt ein Fackelträger mit, auch wenn er selbst geht
  GEDULD = 45, // so lange wartet die Nacht auf einen Menschen als Isch Har HaBajit, der vor einem Schlafenden zögert
  // Müdigkeit je Sekunde: langsamer als allein, denn hier vergeht die Zeit für alle gleich (Annahme)
  STEHT = 1 / 260,
  SITZT = 1 / 150,
  GEHT = -1 / 20,
  ANFANG = 0.1,
  SCHLAEFER = 0.2, // Anteil der Wächter des Programms, die eingeschlafen sind
  SCHLAF = 6, // so lange schläft man mindestens, ehe man von selbst auffährt
  AUFSTEHEN = 1.6,
  ERWACHEN = 4.2,
  GRUESSEN = 2.8,
  REDEPAUSE = 1.5;

export const vomMenschen = (f) => !!f && f.steuert !== PROGRAMM;
const tut = (f, was) => f.tut?.was === was;
const auf = (f) => !['sitzen', 'schlafen', 'hinsetzen', 'aufstehen'].includes(f.tut?.was);

/** Befehl: ein fester Satz, den alle in der Nähe hören */
export function sprich(f, { satz }, k) {
  if (!Object.hasOwn(WORTE, satz)) return 'Diesen Satz gibt es nicht';
  if (tut(f, 'schlafen') || f.verborgen) return 'Er schläft';
  if (f.sprach !== undefined && (k.zustand.nr - f.sprach) * SCHRITT < REDEPAUSE) return 'Nicht so schnell';
  f.sprach = k.zustand.nr;
  k.melde('sagt', f.id, { satz });
}

/** @param o.fackeln am Schabbat und an Jom Kippur trägt niemand eine Fackel; dann leuchten Lichter, die schon brennen */
export function erzeugeWachraum({ fackeln = true } = {}) {
  const p0 = POSTEN[0];
  const figuren = [
    ...POSTEN.map((p, i) => ({ id: waechterId(i), rolle: 'leviguard', x: p.x, y: p.y, d: p.d })),
    ...TRAEGER.map((id, i) => ({
      id,
      rolle: 'leviguard',
      ...(fackeln && { prop: 'fackel' }),
      x: p0.x + i * 2 - 1,
      y: p0.y - 8,
    })),
    { id: AUFSEHER, rolle: 'levi', prop: 'stab', x: p0.x, y: p0.y - 12 },
    { id: GESELL, rolle: 'leviguard', ...DABEI },
  ];
  /** Geht dieser Fackelträger von selbst mit? Ein Mensch, bis er selbst losgeht */
  const geht = (k, id) => !vomMenschen(k.zustand.figuren[id]) || !!k.zustand.wache.je[id]?.folgt;
  const figur = (k, nr) => k.zustand.figuren[waechterId(nr)];
  const amPosten = (k, nr) => weit(figur(k, nr), POSTEN[nr]) < AM_POSTEN;
  const zug = erzeugeZug({
    aufseher: AUFSEHER,
    // Ist der Wächter fortgegangen, führt der Weg trotzdem zu seinem Posten.
    waechter: (k, nr) => (amPosten(k, nr) ? figur(k, nr) : POSTEN[nr]),
    vonSelbst: (k) => !vomMenschen(k.zustand.figuren[AUFSEHER]),
    gefuehrt: geht,
    dabei: (k, id) => geht(k, id) || weit(k.zustand.figuren[id], k.zustand.figuren[AUFSEHER]) < MITZUG,
  });
  const sekunden = (k) => (k.zustand.nr - k.zustand.wache.ab) * SCHRITT;
  const phase = (k, was) => Object.assign(k.zustand.wache, { phase: was, ab: k.zustand.nr });
  const menschen = (k) => Object.values(k.zustand.figuren).filter(vomMenschen);

  function lege(k, z) {
    z.wache = {
      gemeinsam: true,
      naechster: 0,
      phase: 'geht',
      ab: z.nr,
      runde: 1,
      gruesste: false,
      folgt: false,
      los: 0,
      erkannt: null,
      steht: null, // Kennung dessen, der gerade aufsteht, um zu grüßen
      sanft: false,
      je: {}, // Kennung → { muede, pendelt, gemeldet } auf Wache, { folgt } mit der Fackel; nur für Menschen
    };
    for (let i = 0; i < POSTEN.length; i++) richteEin(k, i);
    zug.ruecke(k, 14);
  }
  /** Wie ein Wächter des Programms vor dem nächsten Besuch dasteht: wach, müde oder eingeschlafen */
  function richteEin(k, nr) {
    const f = figur(k, nr);
    if (vomMenschen(f)) return;
    const zufall = k.zufall(),
      schlaeft = zufall < SCHLAEFER;
    if (f.tut) k.jetzt({ art: 'lass', wer: f.id });
    if (schlaeft && amPosten(k, nr)) k.jetzt({ art: 'tue', wer: f.id, was: 'schlafen', clip: 'Sleep' });
    if (!schlaeft && zufall < SCHLAEFER + 0.2) f.haltung = { steht: 'Doze' };
    else delete f.haltung;
  }

  // ---------- Wächter ----------
  function fuehreWaechter(k, nr, isch) {
    const f = figur(k, nr),
      p = POSTEN[nr];
    if (vomMenschen(f)) return;
    if (!f.tut && !f.auftrag && weit(f, p) > 0.8) return k.jetzt({ art: 'geheZu', wer: f.id, ziel: [p.x, p.y] });
    if (!auf(f) || f.auftrag) return;
    if (weit(f, isch) < HOERT) {
      delete f.haltung;
      zeigt(k, f, isch);
    } else if (f.blick === undefined && Math.abs(f.d - p.d) > 0.05) k.jetzt({ art: 'schau', wer: f.id, d: p.d });
  }
  /** Der am Parbar dabeisitzt; er wacht nicht, er leistet nur Gesellschaft. */
  function fuehreGesell(k) {
    const f = k.zustand.figuren[GESELL];
    if (vomMenschen(f) || f.auftrag) return;
    if (f.tut) return weit(f, DABEI) > 0.8 ? k.jetzt({ art: 'lass', wer: GESELL }) : undefined;
    if (weit(f, DABEI) > 0.8) k.jetzt({ art: 'geheZu', wer: GESELL, ziel: [DABEI.x, DABEI.y] });
    else if (Math.abs(f.d - DABEI.d) > 0.05) k.jetzt({ art: 'schau', wer: GESELL, d: DABEI.d });
    else k.jetzt({ art: 'tue', wer: GESELL, was: 'sitzen', clip: 'Sit' });
  }
  /** Müdigkeit, Auf- und Abgehen, Einschlafen eines Menschen auf seinem Posten */
  function wache(k, f, nr) {
    const w = k.zustand.wache,
      e = (w.je[f.id] ??= { muede: ANFANG, pendelt: 0, gemeldet: false });
    const isch = k.zustand.figuren[AUFSEHER];
    if (w.naechster === nr && w.phase === 'geht' && !e.gemeldet && !w.ueber.length && weit(f, isch) < SICHT) {
      e.gemeldet = true;
      k.melde('kommt', f.id);
    }
    if (tut(f, 'schlafen')) return;
    let je = tut(f, 'sitzen') ? SITZT : f.vx * f.vx + f.vy * f.vy > 0.3 ? GEHT : STEHT;
    if (e.gemeldet && je > 0) je = 0; // die Fackeln halten wach
    e.muede = rund(Math.max(0, Math.min(1, e.muede + je * SCHRITT)));
    if (e.muede >= 1) {
      e.pendelt = 0;
      k.jetzt({ art: 'tue', wer: f.id, was: 'schlafen', clip: 'Sleep' });
      return k.melde('schlaeft-ein', f.id);
    }
    if (e.pendelt) pendle(k, f, POSTEN[nr], e);
  }
  function pendle(k, f, p, e) {
    if (f.auftrag?.art === 'gehe' || f.tut) return void (e.pendelt = 0);
    if (f.auftrag) return;
    const fertig = e.muede < 0.25 || e.gemeldet;
    e.pendelt = fertig ? 0 : -e.pendelt;
    const s = 4 * e.pendelt,
      ziel = fertig ? [p.x, p.y] : frei(k, p.x + Math.cos(p.d) * s, p.y - Math.sin(p.d) * s);
    if (weit(f, { x: ziel[0], y: ziel[1] }) > 0.6) k.jetzt({ art: 'geheZu', wer: f.id, ziel });
  }

  // ---------- Die Runde ----------
  /** Der nächste Posten ab nr, auf dem ein Mensch wacht, oder −1 */
  function besetzt(k, nr) {
    for (let i = 0; i < POSTEN.length; i++) {
      const n = (nr + i) % POSTEN.length;
      if (vomMenschen(figur(k, n))) return n;
    }
    return -1;
  }
  /** Sieht niemand zu, vergeht die Nacht schneller: Der Zug erscheint bald vor dem nächsten Menschen auf Wache. */
  function kuerze(k, isch) {
    const w = k.zustand.wache;
    if (vomMenschen(isch) || menschen(k).some((f) => weit(f, isch) < SICHT)) return;
    const ziel = besetzt(k, w.naechster);
    if (ziel < 0) return;
    if (w.phase === 'pause') {
      if (sekunden(k) < PAUSE) return;
      const { nr, dazu } = anlauf(k, ziel);
      // Kommt er an sichtbaren Nachbarn vorbei, beginnt er bei ihnen, aber nicht bei einer Wache, die er eben verlassen hat.
      w.naechster = nr;
      zug.ruecke(k, ANMARSCH - dazu);
    } else if (ziel !== w.naechster) phase(k, 'pause');
    else if (weit(isch, POSTEN[ziel]) > ANMARSCH + 40) zug.ruecke(k, ANMARSCH);
  }

  function regel(k) {
    const z = k.zustand;
    if (!z.wache) lege(k, z);
    const w = z.wache,
      isch = z.figuren[AUFSEHER],
      mensch = vomMenschen(isch);
    for (let i = 0; i < POSTEN.length; i++) {
      const f = figur(k, i);
      if (vomMenschen(f)) wache(k, f, i);
      else fuehreWaechter(k, i, isch);
    }
    fuehreGesell(k);
    for (const id of TRAEGER) {
      if (!vomMenschen(z.figuren[id])) continue;
      const e = (w.je[id] ??= { folgt: true });
      if (z.figuren[id].auftrag?.art === 'gehe') e.folgt = false; // wer selbst geht, geht selbst
    }
    for (const id of Object.keys(w.je)) if (!vomMenschen(z.figuren[id])) delete w.je[id];
    if ((w.phase === 'geht' || w.phase === 'pause') && z.nr % 20 === 0) kuerze(k, isch);
    if (w.phase === 'pause') {
      // Will ihn inzwischen jemand sehen oder führen, geht es ohne Sprung weiter.
      if (mensch || besetzt(k, 0) < 0 || menschen(k).some((f) => weit(f, isch) < HOERT)) zug.brichAuf(k);
      return;
    }
    zug.fuehre(k);
    const nr = w.naechster,
      v = figur(k, nr);
    if (w.phase === 'geht') {
      if (w.ueber.length) return;
      const da = mensch
        ? weit(isch, amPosten(k, nr) ? v : POSTEN[nr]) < 6
        : !isch.auftrag && weit(isch, { x: w.ziele[2][0], y: w.ziele[2][1] }) < 1;
      if (da) {
        phase(k, 'wartet');
        if (vomMenschen(v)) k.melde('vor-dir', v.id);
      }
      return;
    }
    if (!mensch) zeigt(k, isch, v);
    const t = sekunden(k);
    if (w.phase === 'wartet' || w.phase === 'prueft') return warte(k, v, nr, t, mensch);
    if (w.phase === 'weckt' && t > 1.2) {
      k.melde('geweckt', v.id, { sanft: w.sanft });
      if (w.je[v.id]) w.je[v.id].muede = 0.15;
      k.jetzt({ art: 'tue', wer: v.id, was: 'aufstehen', dauer: ERWACHEN, clip: 'StandUp' });
      if (w.sanft) return vorbei(k, 'geweckt');
      phase(k, 'stimmen');
    } else if (w.phase === 'stimmen') {
      if (!w.stimme && t > 5) {
        w.stimme = 1;
        k.melde('sagt', null, { satz: 'frage' });
      } else if (w.stimme === 1 && t > 10) {
        w.stimme = 2;
        k.melde('sagt', null, { satz: 'auskunft' });
      } else if (t > 16) vorbei(k, 'geweckt');
    }
  }
  function warte(k, v, nr, t, mensch) {
    const w = k.zustand.wache;
    if (w.steht === v.id && auf(v)) gruesse(k, v);
    if (w.gruesste) return tut(v, 'gruessen') ? undefined : vorbei(k, 'gegruesst');
    if (!amPosten(k, nr)) return t > WARTET ? vorbei(k, 'leer') : undefined;
    if (!vomMenschen(v)) {
      if (auf(v)) return gruesse(k, v);
      if (!tut(v, 'schlafen')) return;
      if (w.phase === 'wartet') return t > 2.5 ? phase(k, 'prueft') : undefined;
      if (mensch ? t > GEDULD : t > 3) schlag(k, v);
      return;
    }
    if (w.phase === 'wartet') return t > (tut(v, 'schlafen') ? 4 : WARTET) ? phase(k, 'prueft') : undefined;
    if (mensch && !auf(v) && t < GEDULD) return; // er sieht nach und weckt
    if (t <= PRUEFT) return;
    if (auf(v)) vorbei(k, 'gestanden');
    else if (tut(v, 'aufstehen')) return;
    else schlag(k, v);
  }
  function gruesse(k, f) {
    const w = k.zustand.wache;
    w.gruesste = true;
    w.steht = null;
    if (w.je[f.id]) w.je[f.id].pendelt = 0;
    zeigt(k, f, k.zustand.figuren[AUFSEHER]);
    k.jetzt({ art: 'tue', wer: f.id, was: 'gruessen', dauer: GRUESSEN, clip: 'Greet' });
    k.melde('sagt', f.id, { satz: 'gruss' });
  }
  function schlag(k, v) {
    const w = k.zustand.wache;
    w.sanft = vomMenschen(k.zustand.figuren[AUFSEHER]) && vomMenschen(v);
    phase(k, 'weckt');
    if (!w.sanft) k.jetzt({ art: 'tue', wer: AUFSEHER, was: 'stab', dauer: 1.2, clip: 'StaffTap' });
  }
  function vorbei(k, wie) {
    const w = k.zustand.wache,
      nr = w.naechster;
    k.melde('vorbei', waechterId(nr), { wie, nr });
    Object.assign(w, { steht: null, erkannt: null, folgt: false, sanft: false, naechster: (nr + 1) % POSTEN.length });
    delete w.stimme;
    if (w.je[waechterId(nr)]) w.je[waechterId(nr)].gemeldet = false;
    if (!w.naechster) {
      w.runde++;
      k.melde('runde', AUFSEHER, { nr: w.runde });
    }
    // Weit hinter ihm wird mancher wieder müde.
    const fern = (nr + 10) % POSTEN.length;
    if (!menschen(k).some((f) => weit(f, POSTEN[fern]) < SICHT)) richteEin(k, fern);
    zug.brichAuf(k);
  }

  const befehle = {
    /** Die Knöpfe der Wache; was gerade geht, sagt lageImRaum() */
    wache(f, { was }, k) {
      const w = k.zustand.wache,
        nr = postenVon(f?.id ?? ''),
        isch = k.zustand.figuren[AUFSEHER],
        v = w && figur(k, w.naechster);
      if (!w || !vomMenschen(f)) return 'Keine Wache';
      const e = w.je[f.id];
      switch (was) {
        case 'setzen':
          if (f.tut || !(nr >= 0 ? amPosten(k, nr) : f.id === GESELL && weit(f, DABEI) < AM_POSTEN))
            return 'Hier nicht';
          k.jetzt({ art: 'tue', wer: f.id, was: 'sitzen', clip: 'Sit' });
          return;
        case 'aufstehen':
          if (!tut(f, 'sitzen')) return 'Du sitzt nicht';
          k.jetzt({ art: 'tue', wer: f.id, was: 'aufstehen', dauer: AUFSTEHEN });
          return;
        case 'pendeln':
          if (nr < 0 || f.tut || !e) return 'Jetzt nicht';
          e.pendelt = 1;
          return;
        case 'aufwachen': // vom Schlaf auffahren, ehe der Zug kommt
          if (!tut(f, 'schlafen') || !e || (k.zustand.nr - f.tut.ab) * SCHRITT < SCHLAF) return 'Noch nicht';
          if (w.naechster === nr && w.phase !== 'geht' && w.phase !== 'pause') return 'Er steht schon vor dir';
          e.muede = 0.55;
          k.jetzt({ art: 'tue', wer: f.id, was: 'aufstehen', dauer: ERWACHEN, clip: 'StandUp' });
          return;
        case 'gruessen':
          if (nr < 0 || w.naechster !== nr || w.gruesste || !amPosten(k, nr)) return 'Niemand da';
          if (tut(f, 'schlafen')) return 'Er schläft';
          if (weit(f, isch) > GRUSSWEITE || !['geht', 'wartet', 'prueft'].includes(w.phase)) return 'Noch zu weit';
          if (tut(f, 'sitzen')) k.jetzt({ art: 'tue', wer: f.id, was: 'aufstehen', dauer: AUFSTEHEN });
          if (auf(f)) gruesse(k, f);
          else w.steht = f.id;
          if (w.phase === 'geht') phase(k, 'wartet');
          return;
        case 'antreten': // als Isch Har HaBajit: Der Zug steht bereit
          if (f.id !== AUFSEHER || (w.phase !== 'geht' && w.phase !== 'pause')) return 'Jetzt nicht';
          zug.ruecke(k, 14);
          return;
        case 'mitgehen': // mit der Fackel: von nun an von selbst; wer weit zurückblieb, schließt gleich auf
          if (!TRAEGER.includes(f.id) || !e) return 'Jetzt nicht';
          e.folgt = true;
          if (weit(f, isch) > MITZUG) {
            const [x, y] = frei(k, isch.x + 1, isch.y + 1);
            Object.assign(f, { x: rund(x), y: rund(y), z: rund(k.gelaende.boden(x, y)), vx: 0, vy: 0, auftrag: null });
          }
          return;
        case 'folgen':
          if (f.id !== AUFSEHER || w.phase !== 'geht') return 'Hier wartet noch jemand';
          w.folgt = true;
          return;
        case 'nachsehen':
          if (f.id !== AUFSEHER || w.phase !== 'prueft' || w.erkannt === v.id) return 'Nichts zu sehen';
          w.erkannt = v.id;
          k.melde('erkannt', v.id);
          return;
        case 'wecken':
          if (f.id !== AUFSEHER || w.phase !== 'prueft' || w.erkannt !== v.id) return 'Erst nachsehen';
          if (!tut(v, 'schlafen') && !tut(v, 'sitzen')) return 'Er ist wach';
          zeigt(k, f, v);
          schlag(k, v);
          return;
        case 'zur-naechsten':
          // Führt den Isch Har HaBajit das Programm, kürzt auch ab, wer ihm die Fackel trägt.
          if (f.id !== AUFSEHER && (!TRAEGER.includes(f.id) || vomMenschen(isch))) return 'Nicht deine Sache';
          if (w.phase !== 'geht') return 'Hier wartet noch jemand';
          w.folgt = f.id === AUFSEHER;
          if (e?.folgt === false) e.folgt = true;
          zug.ruecke(k, 24);
          return;
        default:
          return 'Unbekannt';
      }
    },
    sprich,
  };
  return { figuren, regel, befehle };
}

export const satz = (id) => WORTE[id] ?? SAETZE[id] ?? null;

/**
 * Was der Mensch hinter der Figur id gerade tun kann; dieselben Namen wie bei lageDerWache() (wache.js).
 * @param z { nr, figuren, wache } vom Server (figuren[…].mensch = von einem Menschen geführt), wache.je[id] nur für die eigene Figur
 * @returns {{lage: string, knopf: string|null, nah: number, frist: number|null}}
 */
export function lageImRaum(z, id) {
  const w = z.wache,
    f = z.figuren[id],
    nr = postenVon(id);
  if (!w || !f) return { lage: 'antreten', knopf: null, nah: Infinity, frist: null };
  const isch = z.figuren[AUFSEHER],
    sitzt = tut(f, 'sitzen'),
    nah = weit(f, id === AUFSEHER || TRAEGER.includes(id) ? POSTEN[w.naechster] : isch),
    ist = (lage, knopf = null, frist = null) => ({ lage, knopf, nah, frist });
  if (id === AUFSEHER) {
    if (w.phase === 'geht') return ist('gehen', nah > 45 ? 'zur-naechsten' : w.folgt ? null : 'folgen');
    const v = z.figuren[waechterId(w.naechster)];
    if (w.phase === 'prueft' && !auf(v)) return w.erkannt === v.id ? ist('schlaeft', 'wecken') : ist('still', 'nachsehen'); // prettier-ignore
    if (w.phase === 'wartet' || w.phase === 'prueft') return ist(w.gruesste ? 'gruesst' : 'vor-ihm');
    return ist('geweckt');
  }
  if (TRAEGER.includes(id)) {
    if (!w.je[id]?.folgt) return ist('geht-selbst', 'mitgehen');
    if (w.phase === 'geht' || w.phase === 'pause')
      return ist('traegt', nah > 45 && !isch.mensch ? 'zur-naechsten' : null);
    const v = z.figuren[waechterId(w.naechster)];
    if (w.phase === 'wartet' || w.phase === 'prueft') return ist(w.phase === 'prueft' && !auf(v) ? 'sieht-nach' : 'leuchtet'); // prettier-ignore
    return ist('faehrt-auf');
  }
  if (nr < 0) {
    if (weit(f, DABEI) >= AM_POSTEN) return ist('fort-vom-parbar');
    return ist(sitzt ? 'sitzt-dabei' : 'begleitet', sitzt ? 'aufstehen' : f.tut ? null : 'setzen');
  }
  const meine = w.naechster === nr && w.phase !== 'pause',
    fort = weit(f, POSTEN[nr]) >= AM_POSTEN,
    e = w.je[id] ?? { muede: 0, pendelt: 0 };
  if (tut(f, 'schlafen')) {
    const kann = (z.nr - f.tut.ab) * SCHRITT >= SCHLAF && !(meine && w.phase !== 'geht');
    return ist('schlaeft', kann ? 'aufwachen' : null);
  }
  if (w.phase === 'weckt' || w.phase === 'stimmen') return ist(meine ? 'geweckt' : 'andere');
  if (meine && w.gruesste) return ist('gegruesst');
  if (meine && w.steht === id) return ist('steht-auf');
  if (meine && !fort && nah <= GRUSSWEITE) {
    const t = (z.nr - w.ab) * SCHRITT,
      rest = w.phase === 'geht' ? 1 : 1 - (t + (w.phase === 'prueft' ? WARTET : 0)) / (WARTET + PRUEFT);
    return ist(sitzt ? 'vor-dir-sitzend' : 'vor-dir', 'gruessen', Math.max(0, rest));
  }
  if (fort) return ist('fort');
  if (e.gemeldet) return ist('kommt', sitzt ? 'aufstehen' : null);
  if (e.pendelt) return ist('pendelt');
  if (e.muede > 0.7) return ist('muede', sitzt ? 'aufstehen' : 'pendeln');
  return ist(sitzt ? 'sitzt' : 'wacht', sitzt ? 'aufstehen' : f.tut ? null : 'setzen');
}
