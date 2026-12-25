// Die Nachtwache im Rechenkern (Dienstblatt: src/dienste/nachtwache.js; Middot 1:1–2; Tamid 27a–28a). Zwei Rollen:
// · levi: Man steht an einem der 21 Posten. Man darf sich setzen, nur nicht schlafen; kommt der Isch Har HaBajit, steht
//   man auf und grüßt. Dreimal in der Nacht kommt er vorbei.
// · isch: Man geht die Runde selbst; zwei Fackelträger gehen voraus und zeigen den Weg.
// Reine Rechnung. Alles, was sich die Wache merkt, steht in k.zustand.wache; gleicher Startwert und gleiche Befehle ergeben
// dieselbe Nacht. Was geschieht, meldet sie als Ereignis:
//   sagt { wer, satz } (Schlüssel aus SAETZE) · schlaeft-ein · kommt · vor-dir · vorbei { wie } · erkannt · geweckt { wer }
//   · posten { nr } · gang { nr } · morgen · runde
import { POSTEN as ALLE } from '../../dienste/nachtwache.js';
import { ORTE } from '../../dienste/schema.js';
import { GEHEN, SCHRITT } from '../kern.js';

/** Die 21 Posten der Levi’im in der Reihenfolge der Runde */
export const POSTEN = ALLE.filter((p) => p.wer === 'levi').map((p) => ({ ...p, x: ORTE[p.ort].x, y: ORTE[p.ort].y }));
/** So oft kommt der Aufseher in einer Nacht vorbei (Annahme, siehe Dienstblatt, Schritt »weitergehen«) */
export const GAENGE = 3;
export const ICH = 'ich';
export const WARTET = 10, // Sekunden, die er auf Aufstehen und Gruß wartet …
  PRUEFT = 5; // … und in denen er näher hinsieht (Dienstblatt, Schritte »warten« und »pruefen«)

const HOERT = 24, // ab hier sieht ein Wächter die Fackeln kommen und steht auf
  GRUSSWEITE = 8,
  AM_POSTEN = 9, // so weit darf man umhergehen und steht noch auf seiner Wache
  ANMARSCH = 105, // so weit entfernt erscheint der Aufseher in der Rolle des Levi
  VORAUS = 8, // weiter als das laufen die Fackelträger dem Spieler nicht davon
  // Müdigkeit je Sekunde; Annahme, damit eine Wache Aufmerksamkeit verlangt und nicht ermüdet
  STEHT = 1 / 170,
  SITZT = 1 / 95,
  GEHT = -1 / 45,
  ANFANG = [0.1, 0.38, 0.58], // zu Beginn jedes Gangs
  SCHLAEFER = 0.2, // Anteil der Wächter, die eingeschlafen sind
  AUFSTEHEN = 1.6,
  GRUESSEN = 3.2;

const rund = (v) => Math.round(v * 4096) / 4096;
const weit = (a, b) => Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y));
const name = (nr) => 'w' + nr;
const TRAEGER = ['f1', 'f2'];

/** Stelle auf einem Weg, von der aus noch `rest` Ellen bis zum Ende fehlen; mit Blickrichtung */
function vorEnde(weg, rest) {
  for (let i = weg.length - 1; i > 0; i--) {
    const [ax, ay] = weg[i - 1],
      [bx, by] = weg[i],
      l = Math.sqrt((bx - ax) * (bx - ax) + (by - ay) * (by - ay));
    if (l >= rest && l > 0) {
      const u = 1 - rest / l;
      return { x: ax + (bx - ax) * u, y: ay + (by - ay) * u, d: Math.atan2(bx - ax, by - ay) };
    }
    rest -= l;
  }
  const [a, b] = [weg[0], weg[1] ?? weg[0]];
  return { x: a[0], y: a[1], d: Math.atan2(b[0] - a[0], b[1] - a[1]) };
}

/**
 * @param o.rolle 'levi' oder 'isch'
 * @param o.posten Nummer des eigenen Postens (levi) oder der ersten Wache (isch)
 * @returns {{figuren: object[], regel: Function, befehle: object}} für erzeugeKern(); die eigene Figur heißt »ich«
 */
export function erzeugeWache({ rolle = 'levi', posten = 0 } = {}) {
  const levi = rolle === 'levi',
    p0 = POSTEN[posten];
  const figuren = [
    {
      id: ICH,
      art: 'spieler',
      steuert: 'spieler',
      rolle: levi ? 'leviguard' : 'levi',
      ...(levi ? {} : { prop: 'stab' }),
      x: p0.x,
      y: p0.y,
      d: p0.d,
    },
    ...POSTEN.flatMap((p, i) =>
      levi && i === posten ? [] : [{ id: name(i), rolle: 'leviguard', x: p.x, y: p.y, d: p.d }],
    ),
    ...TRAEGER.map((id, i) => ({ id, rolle: 'leviguard', prop: 'fackel', x: p0.x + i * 2 - 1, y: p0.y - 8 })),
    ...(levi ? [{ id: 'isch', rolle: 'levi', prop: 'stab', x: p0.x, y: p0.y - 12 }] : []),
  ];
  const aufseher = levi ? 'isch' : ICH;
  const waechter = (k, nr) => k.zustand.figuren[levi && nr === posten ? ICH : name(nr)];
  const sekunden = (k) => (k.zustand.nr - k.zustand.wache.ab) * SCHRITT;
  const phase = (k, was) => Object.assign(k.zustand.wache, { phase: was, ab: k.zustand.nr });
  const tut = (f, was) => f.tut?.was === was;
  const auf = (f) => !tut(f, 'sitzen') && !tut(f, 'schlafen') && !tut(f, 'hinsetzen') && !tut(f, 'aufstehen');
  const zeigt = (k, f, ziel) => k.jetzt({ art: 'schau', wer: f.id, d: Math.atan2(ziel.x - f.x, ziel.y - f.y) });
  const wegZu = (k, von, nach) => k.wege?.weg([von.x, von.y], [nach.x, nach.y]) ?? [[von.x, von.y], [nach.x, nach.y]]; // prettier-ignore

  function lege(k, z) {
    z.wache = {
      rolle,
      posten,
      naechster: posten,
      phase: 'geht',
      ab: z.nr,
      gang: 1,
      muede: ANFANG[0],
      besucht: 0,
      schliefen: 0,
      geweckt: 0,
      gemeldet: false,
      gruesste: false,
      los: 0, // so viele Schritte nach den Fackelträgern bricht der Aufseher auf
    };
    for (let i = 0; i < POSTEN.length; i++) if (!levi || i !== posten) richteEin(k, i);
    if (levi) ruecke(k, ANMARSCH);
    else brichAuf(k);
  }
  /** Wie der Wächter vor dem nächsten Besuch dasteht: wach, sitzend oder eingeschlafen */
  function richteEin(k, nr) {
    const f = waechter(k, nr),
      zufall = k.zufall(),
      was = zufall < SCHLAEFER ? 'schlafen' : zufall < 0.55 ? 'sitzen' : null;
    if (f.tut) k.jetzt({ art: 'lass', wer: f.id });
    if (was) k.jetzt({ art: 'tue', wer: f.id, was });
  }

  // ---------- Der Zug: zwei Fackelträger, dahinter der Aufseher ----------
  /** Wo die drei vor einem Wächter stehen; sie kommen auf dem Weg `weg` */
  function plaetze(k, ziel, weg) {
    const vorn = vorEnde(weg, 3),
      hinten = vorEnde(weg, 4),
      [qx, qy] = [Math.cos(vorn.d), -Math.sin(vorn.d)];
    return [...[1.9, -1.9].map((s) => k.gelaende.frei?.(vorn.x + qx * s, vorn.y + qy * s) ?? vorn), hinten].map((p) => [
      p.x ?? p[0],
      p.y ?? p[1],
    ]);
  }
  /** Der Zug macht sich zur nächsten Wache auf. */
  function brichAuf(k) {
    const w = k.zustand.wache,
      f = k.zustand.figuren,
      ziel = waechter(k, w.naechster),
      orte = plaetze(k, ziel, wegZu(k, f[aufseher], ziel));
    phase(k, 'geht');
    w.gemeldet = w.gruesste = false;
    TRAEGER.forEach((id, i) => k.jetzt({ art: 'geheZu', wer: id, ziel: orte[i], tempo: GEHEN }));
    w.ziele = orte.map((o) => o.map(rund));
    if (levi) w.los = 24;
  }
  /** Setzt den Zug auf den Weg zur nächsten Wache, `rest` Ellen davor. */
  function ruecke(k, rest) {
    const w = k.zustand.wache,
      f = k.zustand.figuren,
      ziel = waechter(k, w.naechster),
      von = POSTEN[(w.naechster + POSTEN.length - 1) % POSTEN.length],
      weg = wegZu(k, von, ziel);
    [
      [TRAEGER[0], rest - 4, 0.9],
      [TRAEGER[1], rest - 4, -0.9],
      [aufseher, rest, 0],
    ].forEach(([id, r, s]) => {
      const p = vorEnde(weg, Math.max(5, r)),
        ort = k.gelaende.frei?.(p.x + Math.cos(p.d) * s, p.y - Math.sin(p.d) * s) ?? p;
      Object.assign(f[id], { x: rund(ort.x), y: rund(ort.y), z: rund(k.gelaende.boden(ort.x, ort.y)), vx: 0, vy: 0 });
      Object.assign(f[id], { d: rund(p.d), auftrag: null });
    });
    brichAuf(k);
  }
  /** Die Träger gehen voran, aber nicht davon; bleibt einer hängen, sucht er neu. */
  function fuehreZug(k) {
    const w = k.zustand.wache,
      f = k.zustand.figuren,
      ich = f[aufseher];
    TRAEGER.forEach((id, i) => {
      const t = f[id],
        ziel = { x: w.ziele[i][0], y: w.ziele[i][1] };
      if (weit(t, ziel) < 0.8) return void (t.auftrag || zeigt(k, t, waechter(k, w.naechster)));
      const davon = !levi && weit(t, ich) > VORAUS && weit(t, ziel) < weit(ich, ziel);
      if (davon) {
        if (t.auftrag) k.jetzt({ art: 'halt', wer: id });
        zeigt(k, t, ich);
      } else if (!t.auftrag && (!davon || weit(t, ich) < VORAUS - 2))
        // Der Spieler geht vielleicht zügig; dann eilen sie mit.
        k.jetzt({ art: 'geheZu', wer: id, ziel: w.ziele[i], tempo: levi ? GEHEN : 4.4 });
    });
    if (levi && !ich.auftrag && sekunden(k) * 20 > w.los) {
      const ziel = { x: w.ziele[2][0], y: w.ziele[2][1] };
      if (weit(ich, ziel) > 0.8) k.jetzt({ art: 'geheZu', wer: aufseher, ziel: w.ziele[2], tempo: GEHEN });
    }
  }

  // ---------- Wächter, die das Programm führt ----------
  function fuehreWaechter(k, f, ich) {
    if (tut(f, 'schlafen') || !auf(f)) {
      if (tut(f, 'sitzen') && weit(f, ich) < HOERT)
        k.jetzt({ art: 'tue', wer: f.id, was: 'aufstehen', dauer: AUFSTEHEN });
      return;
    }
    if (weit(f, ich) < HOERT) zeigt(k, f, ich);
  }

  function regel(k) {
    const z = k.zustand;
    if (!z.wache) lege(k, z);
    const w = z.wache,
      f = z.figuren,
      ich = f[aufseher];
    for (let i = 0; i < POSTEN.length; i++) {
      const p = f[name(i)];
      if (p && weit(p, ich) < HOERT + 4) fuehreWaechter(k, p, ich);
    }
    if (levi) ermuede(k);
    if (w.phase === 'morgen' || w.phase === 'ende') return;
    fuehreZug(k);
    const v = waechter(k, w.naechster),
      ist = levi && w.naechster === posten;
    if (w.phase === 'geht') {
      if (ist && !w.gemeldet && weit(v, ich) < 60) {
        w.gemeldet = true;
        k.melde('kommt', ICH);
      }
      const da = levi ? !ich.auftrag && weit(ich, { x: w.ziele[2][0], y: w.ziele[2][1] }) < 1 : weit(ich, v) < 6;
      // Der Spieler ist nicht auf seinem Platz: Der Aufseher bleibt am Posten stehen, nicht bei ihm.
      if (da) {
        phase(k, 'wartet');
        if (ist) k.melde('vor-dir', ICH);
      }
      return;
    }
    if (levi) zeigt(k, ich, v);
    const t = sekunden(k);
    if (w.phase === 'wartet' || w.phase === 'prueft') {
      if (w.gruesste) {
        if (!tut(v, 'gruessen')) vorbei(k, 'gegruesst');
        return;
      }
      if (v.id !== ICH) {
        if (auf(v)) return gruesse(k, v);
        if (!tut(v, 'schlafen')) return;
        if (!levi) {
          if (w.phase === 'wartet' && t > 2.5) phase(k, 'prueft');
          return; // der Spieler sieht nach und weckt
        }
        if (w.phase === 'wartet' && t > 4) phase(k, 'prueft');
        else if (w.phase === 'prueft' && t > 3) schlag(k);
        return;
      }
      const steht = auf(v) && weit(v, POSTEN[posten]) < AM_POSTEN;
      if (w.phase === 'wartet' && t > WARTET) phase(k, 'prueft');
      else if (w.phase === 'prueft' && t > PRUEFT) {
        if (weit(v, POSTEN[posten]) >= AM_POSTEN) vorbei(k, 'leer');
        else if (steht) vorbei(k, 'gestanden');
        else schlag(k);
      }
      return;
    }
    if (w.phase === 'weckt' && t > 1.4) {
      w.geweckt++;
      w.schliefen++;
      k.melde('geweckt', v.id);
      if (v.id === ICH) w.muede = 0.15;
      k.jetzt({ art: 'tue', wer: v.id, was: 'aufstehen', dauer: AUFSTEHEN + 0.8 });
      phase(k, 'stimmen');
    }
    // »Und sie sagen: Was ist das für eine Stimme in der Asara?« (Middot 1:2)
    else if (w.phase === 'stimmen') {
      if (!w.stimme && t > 3) {
        w.stimme = 1;
        k.melde('sagt', null, { satz: 'frage' });
      } else if (w.stimme === 1 && t > 7) {
        w.stimme = 2;
        k.melde('sagt', null, { satz: 'auskunft' });
      } else if (t > 13) {
        delete w.stimme;
        vorbei(k, 'geweckt');
      }
    }
  }
  function gruesse(k, f) {
    const w = k.zustand.wache;
    w.gruesste = true;
    zeigt(k, f, k.zustand.figuren[aufseher]);
    k.jetzt({ art: 'tue', wer: f.id, was: 'gruessen', dauer: GRUESSEN });
    k.melde('sagt', f.id, { satz: 'gruss' });
  }
  function schlag(k) {
    phase(k, 'weckt');
    k.jetzt({ art: 'tue', wer: aufseher, was: 'stab', dauer: 1.4 });
  }
  function vorbei(k, wie) {
    const w = k.zustand.wache,
      nr = w.naechster;
    w.besucht++;
    k.melde('vorbei', waechter(k, nr).id, { wie, nr });
    w.naechster = (nr + 1) % POSTEN.length;
    if (!levi && w.besucht >= POSTEN.length) {
      phase(k, 'ende');
      k.melde('runde', ICH);
      return;
    }
    brichAuf(k);
  }

  // ---------- Der Spieler als Levi ----------
  function ermuede(k) {
    const w = k.zustand.wache,
      f = k.zustand.figuren[ICH];
    if (w.phase === 'morgen' || tut(f, 'schlafen')) return;
    const kommt = w.naechster === posten && weit(f, k.zustand.figuren.isch) < HOERT;
    let je = tut(f, 'sitzen') ? SITZT : f.vx * f.vx + f.vy * f.vy > 0.3 ? GEHT : STEHT;
    if (kommt && je > 0) je = 0; // die Fackeln halten wach
    w.muede = rund(Math.max(0, Math.min(1, w.muede + je * SCHRITT)));
    if (w.muede < 1) return;
    k.jetzt({ art: 'tue', wer: ICH, was: 'schlafen' });
    k.melde('schlaeft-ein', ICH);
    // Niemand wartet lange im Dunkeln.
    if (w.naechster === posten && weit(f, k.zustand.figuren.isch) > 45) ruecke(k, 45);
    else if (w.naechster !== posten) {
      w.gang = Math.min(GAENGE, w.gang + 1);
      w.naechster = posten;
      ruecke(k, 45);
      k.melde('gang', ICH, { nr: w.gang });
    }
  }

  const befehle = {
    wache(f, { was }, k) {
      const w = k.zustand.wache;
      if (!f || f.id !== ICH || !w) return 'Keine Wache';
      const isch = k.zustand.figuren[aufseher],
        v = waechter(k, w.naechster);
      switch (was) {
        case 'setzen':
          if (!levi || f.tut || weit(f, POSTEN[posten]) >= AM_POSTEN) return 'Hier nicht';
          k.jetzt({ art: 'tue', wer: ICH, was: 'sitzen' });
          return;
        case 'aufstehen':
          if (!tut(f, 'sitzen')) return 'Du sitzt nicht';
          k.jetzt({ art: 'tue', wer: ICH, was: 'aufstehen', dauer: AUFSTEHEN });
          return;
        case 'gruessen':
          if (!levi || w.naechster !== posten || w.gruesste) return 'Niemand da';
          if (!auf(f)) return 'Erst aufstehen';
          if (weit(f, isch) > GRUSSWEITE || !['geht', 'wartet', 'prueft'].includes(w.phase)) return 'Noch zu weit';
          gruesse(k, f);
          // Wer schon beim Herankommen grüßt, hält ihn nicht auf.
          if (w.phase === 'geht') phase(k, 'wartet');
          return;
        case 'weiter': // die Nacht vergeht bis zum nächsten Gang
          if (!levi || w.naechster === posten || tut(f, 'schlafen')) return 'Er ist noch hier';
          if (w.gang >= GAENGE) {
            phase(k, 'morgen');
            k.melde('morgen', ICH);
            return;
          }
          w.gang++;
          w.muede = ANFANG[w.gang - 1];
          w.naechster = posten;
          for (let i = 0; i < POSTEN.length; i++) if (i !== posten) richteEin(k, i);
          ruecke(k, ANMARSCH);
          k.melde('gang', ICH, { nr: w.gang });
          return;
        case 'nachsehen':
          if (levi || w.phase !== 'prueft' || w.erkannt === w.naechster) return 'Nichts zu sehen';
          w.erkannt = w.naechster;
          k.melde('erkannt', v.id);
          return;
        case 'wecken':
          if (levi || w.phase !== 'prueft' || w.erkannt !== w.naechster) return 'Erst nachsehen';
          zeigt(k, f, v);
          schlag(k);
          return;
        case 'zur-naechsten':
          if (levi || w.phase !== 'geht') return 'Hier wartet noch jemand';
          ruecke(k, 24);
          k.melde('posten', ICH, { nr: w.naechster });
          return;
        default:
          return 'Unbekannt';
      }
    },
  };
  return { figuren, regel, befehle };
}

/**
 * Was der Spieler gerade tun kann: die Lage in einem Wort und der eine Knopf dazu.
 * @returns {{lage: string, knopf: string|null, nah: number}} knopf = Wort für den Befehl »wache«
 */
export function lageDerWache(z) {
  const w = z.wache,
    f = z.figuren[ICH];
  if (!w) return { lage: 'antreten', knopf: null, nah: Infinity };
  const levi = w.rolle === 'levi',
    isch = z.figuren[levi ? 'isch' : ICH],
    was = f.tut?.was;
  if (w.phase === 'morgen') return { lage: 'morgen', knopf: null, nah: Infinity };
  if (w.phase === 'ende') return { lage: 'runde', knopf: null, nah: Infinity };
  if (!levi) {
    const nah = weit(f, POSTEN[w.naechster]);
    if (w.phase === 'geht') return { lage: 'gehen', knopf: nah > 45 ? 'zur-naechsten' : null, nah };
    if (w.phase === 'wartet') return { lage: w.gruesste ? 'gruesst' : 'vor-ihm', knopf: null, nah };
    if (w.phase === 'prueft') return w.erkannt === w.naechster ? { lage: 'schlaeft', knopf: 'wecken', nah } : { lage: 'still', knopf: 'nachsehen', nah }; // prettier-ignore
    return { lage: 'geweckt', knopf: null, nah };
  }
  const nah = weit(f, isch);
  if (was === 'schlafen') return { lage: 'schlaeft', knopf: null, nah };
  if (w.phase === 'weckt' || w.phase === 'stimmen') return w.naechster === w.posten ? { lage: 'geweckt', knopf: null, nah } : { lage: 'andere', knopf: null, nah }; // prettier-ignore
  if (w.naechster === w.posten) {
    if (w.gruesste) return { lage: 'gegruesst', knopf: null, nah };
    if (nah < 60) {
      if (was === 'sitzen') return { lage: 'kommt', knopf: 'aufstehen', nah };
      return { lage: nah > GRUSSWEITE ? 'kommt' : 'vor-dir', knopf: nah > GRUSSWEITE ? null : 'gruessen', nah };
    }
  } else if (w.besucht && nah > 12) return { lage: 'vorbei', knopf: 'weiter', nah };
  if (weit(f, POSTEN[w.posten]) >= AM_POSTEN) return { lage: 'fort', knopf: null, nah };
  return {
    lage: w.muede > 0.7 ? 'muede' : 'wacht',
    knopf: was === 'sitzen' ? 'aufstehen' : was ? null : 'setzen',
    nah,
  };
}
