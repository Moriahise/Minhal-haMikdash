// Die Nachtwache im Rechenkern (Dienstblatt: src/dienste/nachtwache.js; Middot 1:1–2; Tamid 27a–28a). Zwei Rollen:
// · levi: Man steht an einem der 21 Posten. Man darf sich setzen, nur nicht schlafen; kommt der Isch Har HaBajit, steht
//   man auf und grüßt. Dreimal in der Nacht kommt er vorbei.
// · isch: Man geht die Runde selbst; zwei Fackelträger gehen voraus und zeigen den Weg.
// Reine Rechnung. Alles, was sich die Wache merkt, steht in k.zustand.wache; gleicher Startwert und gleiche Befehle ergeben
// dieselbe Nacht. Was geschieht, meldet sie als Ereignis:
//   sagt { wer, satz } (Schlüssel aus SAETZE) · schlaeft-ein · kommt · vor-dir · vorbei { wie } · erkannt · geweckt { wer }
//   · posten { nr } · gang { nr } · morgen · runde
import { GEHEN, SCHRITT } from '../kern.js';
import { GESELL, HOERT, POSTEN as PLAETZE, TRAEGER, ZWEITER, anlauf, erzeugeZug, frei, rund, weit, zeigt } from './zug.js'; // prettier-ignore

export { PLAETZE as POSTEN };
/** So oft kommt der Aufseher in einer Nacht vorbei (Annahme, siehe Dienstblatt, Schritt »weitergehen«) */
export const GAENGE = 3;
export const ICH = 'ich';
export const WARTET = 10, // Sekunden, die er auf Aufstehen und Gruß wartet …
  PRUEFT = 5; // … und in denen er näher hinsieht (Dienstblatt, Schritte »warten« und »pruefen«)

const SICHT = 60, // so weit sieht man in der Nacht den Schein der Fackeln
  GRUSSWEITE = 8,
  AM_POSTEN = 9, // so weit darf man umhergehen und steht noch auf seiner Wache
  ERSTER = 95, // beim ersten Gang kommt er bald
  ANMARSCH = 130, // so weit entfernt erscheint der Aufseher in der Rolle des Levi
  // Müdigkeit je Sekunde; Annahme, damit eine Wache Aufmerksamkeit verlangt und nicht ermüdet
  STEHT = 1 / 150,
  SITZT = 1 / 95,
  GEHT = -1 / 20,
  ANFANG = [0.1, 0.45, 0.86], // zu Beginn jedes Gangs
  SCHLAEFER = 0.2, // Anteil der Wächter, die eingeschlafen sind
  AUFSTEHEN = 1.6, // der Spieler, aus dem Sitzen
  ERWACHEN = 4.2, // wer geschlafen hat (Bewegung StandUp)
  GRUESSEN = 2.8;

const name = (nr) => 'w' + nr;

/**
 * @param o.rolle 'levi' oder 'isch'
 * @param o.posten Nummer des eigenen Postens (levi) oder der ersten Wache (isch)
 * @param o.fackeln am Schabbat trägt niemand eine Fackel; dann leuchten Lichter, die schon brennen
 * @param o.haus Plätze des Hauses, in dem gewacht wird (zug.js, ZWEITER)
 * @returns {{figuren: object[], regel: Function, befehle: object}} für erzeugeKern(); die eigene Figur heißt »ich«
 */
export function erzeugeWache({ rolle = 'levi', posten = 0, fackeln = true, haus = ZWEITER } = {}) {
  const levi = rolle === 'levi',
    POSTEN = haus.posten,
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
    ...TRAEGER.map((id, i) => ({
      id,
      rolle: 'leviguard',
      ...(fackeln && { prop: 'fackel' }),
      x: p0.x + i * 2 - 1,
      y: p0.y - 8,
    })),
    ...(levi ? [{ id: 'isch', rolle: 'levi', prop: 'stab', x: p0.x, y: p0.y - 12 }] : []),
    { id: GESELL, rolle: 'leviguard', ...haus.dabei }, // sitzt am Parbar beim Wächter (Tamid 27a)
  ];
  const aufseher = levi ? 'isch' : ICH;
  const waechter = (k, nr) => k.zustand.figuren[levi && nr === posten ? ICH : name(nr)];
  const sekunden = (k) => (k.zustand.nr - k.zustand.wache.ab) * SCHRITT;
  const phase = (k, was) => Object.assign(k.zustand.wache, { phase: was, ab: k.zustand.nr });
  const tut = (f, was) => f.tut?.was === was;
  const auf = (f) => !tut(f, 'sitzen') && !tut(f, 'schlafen') && !tut(f, 'hinsetzen') && !tut(f, 'aufstehen');
  const { brichAuf, ruecke, fuehre } = erzeugeZug({ aufseher, waechter, vonSelbst: () => levi, haus });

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
      kommt: levi, // der Aufseher war in diesem Gang noch nicht da
      gemeldet: false,
      gruesste: false,
      pendelt: 0, // geht auf und ab, um wach zu bleiben: 1 oder −1 = Seite
      folgt: false, // geht von selbst hinter den Fackeln her
      steht: false, // steht auf, um zu grüßen
      los: 0, // so viele Schritte nach den Fackelträgern bricht der Aufseher auf
    };
    for (let i = 0; i < POSTEN.length; i++) if (!levi || i !== posten) richteEin(k, i);
    k.jetzt({ art: 'tue', wer: GESELL, was: 'sitzen', clip: 'Sit' });
    if (levi) naht(k);
    else ruecke(k, 14);
  }
  /** Wie der Wächter vor dem nächsten Besuch dasteht: wach, müde oder eingeschlafen */
  function richteEin(k, nr) {
    const f = waechter(k, nr),
      zufall = k.zufall(),
      schlaeft = zufall < SCHLAEFER;
    if (f.tut) k.jetzt({ art: 'lass', wer: f.id });
    if (schlaeft) k.jetzt({ art: 'tue', wer: f.id, was: 'schlafen', clip: 'Sleep' });
    // Mancher Wachende nickt im Stehen, fährt aber auf, sobald er Licht sieht.
    if (!schlaeft && zufall < SCHLAEFER + 0.2) f.haltung = { steht: 'Doze' };
    else delete f.haltung;
  }

  /**
   * Ein neuer Gang: Der Aufseher kommt von weitem. Liegen die Posten dicht beieinander, besucht er vorher sichtbar die
   * Nachbarn. @returns Ellen bis zum Spieler
   */
  function naht(k) {
    const w = k.zustand.wache,
      { nr, dazu } = anlauf(k, posten, haus);
    w.kommt = true;
    w.gemeldet = false;
    w.naechster = nr;
    return dazu + ruecke(k, (w.gang > 1 ? ANMARSCH : ERSTER) - dazu);
  }
  // ---------- Wächter, die das Programm führt ----------
  function fuehreWaechter(k, f, ich) {
    if (!auf(f) || weit(f, ich) >= HOERT) return;
    delete f.haltung;
    zeigt(k, f, ich);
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
    if (levi && w.pendelt) pendle(k);
    if (w.phase === 'morgen' || w.phase === 'ende') return;
    fuehre(k);
    const v = waechter(k, w.naechster),
      ist = levi && w.naechster === posten;
    if (w.phase === 'geht') {
      if (w.ueber.length) return;
      if (levi && w.kommt && !w.gemeldet && weit(f[ICH], ich) < SICHT) {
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
      if (v.id === ICH && w.steht && auf(v)) gruesse(k, v);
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
    if (w.phase === 'weckt' && t > 1.2) {
      w.geweckt++;
      w.schliefen++;
      k.melde('geweckt', v.id);
      if (v.id === ICH) w.muede = 0.15;
      k.jetzt({ art: 'tue', wer: v.id, was: 'aufstehen', dauer: ERWACHEN, clip: 'StandUp' });
      phase(k, 'stimmen');
    }
    // »Und sie sagen: Was ist das für eine Stimme in der Asara?« (Middot 1:2)
    else if (w.phase === 'stimmen') {
      if (!w.stimme && t > 5) {
        w.stimme = 1;
        k.melde('sagt', null, { satz: 'frage' });
      } else if (w.stimme === 1 && t > 10) {
        w.stimme = 2;
        k.melde('sagt', null, { satz: 'auskunft' });
      } else if (t > 16) {
        delete w.stimme;
        vorbei(k, 'geweckt');
      }
    }
  }
  function gruesse(k, f) {
    const w = k.zustand.wache;
    w.gruesste = true;
    w.steht = false;
    w.pendelt = 0;
    zeigt(k, f, k.zustand.figuren[aufseher]);
    k.jetzt({ art: 'tue', wer: f.id, was: 'gruessen', dauer: GRUESSEN, clip: 'Greet' });
    k.melde('sagt', f.id, { satz: 'gruss' });
  }
  function schlag(k) {
    phase(k, 'weckt');
    k.jetzt({ art: 'tue', wer: aufseher, was: 'stab', dauer: 1.2, clip: 'StaffTap' });
  }
  function vorbei(k, wie) {
    const w = k.zustand.wache,
      nr = w.naechster;
    w.besucht++;
    if (levi && nr === posten) w.kommt = false;
    w.folgt = false; // weiter geht es, wenn der Spieler will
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
  /** Auf und ab, vier Ellen nach jeder Seite, bis er wieder munter ist */
  function pendle(k) {
    const w = k.zustand.wache,
      f = k.zustand.figuren[ICH],
      p = POSTEN[posten];
    if (f.auftrag?.art === 'gehe' || f.tut || w.phase === 'morgen') return void (w.pendelt = 0);
    if (f.auftrag) return;
    const fertig = w.muede < 0.3 || (w.kommt && w.gemeldet);
    w.pendelt = fertig ? 0 : -w.pendelt;
    const s = 4 * w.pendelt,
      ziel = fertig ? [p.x, p.y] : frei(k, p.x + Math.cos(p.d) * s, p.y - Math.sin(p.d) * s);
    if (weit(f, { x: ziel[0], y: ziel[1] }) > 0.6) k.jetzt({ art: 'geheZu', wer: ICH, ziel });
  }
  function ermuede(k) {
    const w = k.zustand.wache,
      f = k.zustand.figuren[ICH];
    if (w.phase === 'morgen' || tut(f, 'schlafen')) return;
    const kommt = w.kommt && w.gemeldet;
    let je = tut(f, 'sitzen') ? SITZT : f.vx * f.vx + f.vy * f.vy > 0.3 ? GEHT : STEHT;
    if (kommt && je > 0) je = 0; // die Fackeln halten wach
    w.muede = rund(Math.max(0, Math.min(1, w.muede + je * SCHRITT)));
    if (w.muede < 1) return;
    k.jetzt({ art: 'tue', wer: ICH, was: 'schlafen' });
    k.melde('schlaeft-ein', ICH);
    // Niemand wartet lange im Dunkeln.
    if (w.naechster === posten && weit(f, k.zustand.figuren.isch) > 45) ruecke(k, 45);
    else if (!w.kommt) {
      w.gang = Math.min(GAENGE, w.gang + 1);
      w.naechster = posten;
      w.kommt = true;
      w.gemeldet = false;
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
        case 'pendeln':
          if (!levi || f.tut || w.phase === 'morgen') return 'Jetzt nicht';
          w.pendelt = 1;
          return;
        case 'folgen':
          if (levi || w.phase !== 'geht') return 'Hier wartet noch jemand';
          w.folgt = true;
          return;
        case 'gruessen':
          if (!levi || w.naechster !== posten || w.gruesste) return 'Niemand da';
          if (tut(f, 'schlafen')) return 'Er schläft';
          if (weit(f, isch) > GRUSSWEITE || !['geht', 'wartet', 'prueft'].includes(w.phase)) return 'Noch zu weit';
          if (tut(f, 'sitzen')) k.jetzt({ art: 'tue', wer: ICH, was: 'aufstehen', dauer: AUFSTEHEN });
          if (auf(f)) gruesse(k, f);
          else w.steht = true;
          // Wer schon beim Herankommen grüßt, hält ihn nicht auf.
          if (w.phase === 'geht') phase(k, 'wartet');
          return;
        case 'weiter': {
          // die Nacht vergeht bis zum nächsten Gang
          if (!levi || w.kommt || tut(f, 'schlafen')) return 'Er ist noch hier';
          if (w.gang >= GAENGE) {
            phase(k, 'morgen');
            k.melde('morgen', ICH);
            return;
          }
          w.gang++;
          w.muede = ANFANG[w.gang - 1];
          for (let i = 0; i < POSTEN.length; i++) if (i !== posten) richteEin(k, i);
          // Beim letzten Gang fallen dem Müden die Augen zu, ehe das Licht zu sehen ist, wenn er nichts dagegen tut.
          const fern = (Math.max(0, naht(k) - SICHT) / GEHEN) * STEHT;
          if (w.gang === GAENGE) w.muede = rund(Math.max(0.5, Math.min(0.96, 1 - 0.3 * fern)));
          k.melde('gang', ICH, { nr: w.gang });
          return;
        }
        case 'ueberspringen': // die Folge des Einschlafens
          if (!levi || w.naechster !== posten || (w.phase !== 'stimmen' && !tut(f, 'schlafen')))
            return 'Nichts zu überspringen';
          if (w.phase !== 'stimmen') {
            w.geweckt++;
            w.schliefen++;
            w.muede = 0.15;
            k.melde('geweckt', ICH);
          }
          k.jetzt({ art: 'lass', wer: ICH });
          delete w.stimme;
          vorbei(k, 'geweckt');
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
          w.folgt = true;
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
 * @returns {{lage: string, knopf: string|null, nah: number, frist: number|null}} knopf = Wort für den Befehl »wache«;
 *   frist = Anteil der Zeit, die zum Aufstehen und Grüßen noch bleibt
 */
export function lageDerWache(z, { posten: POSTEN } = ZWEITER) {
  const w = z.wache,
    f = z.figuren[ICH];
  if (!w) return { lage: 'antreten', knopf: null, nah: Infinity, frist: null };
  const levi = w.rolle === 'levi',
    nah = weit(f, levi ? z.figuren.isch : POSTEN[w.naechster]),
    ist = (lage, knopf = null, frist = null) => ({ lage, knopf, nah, frist });
  if (w.phase === 'morgen') return ist('morgen');
  if (w.phase === 'ende') return ist('runde');
  if (!levi) {
    if (w.phase === 'geht') return ist('gehen', nah > 45 ? 'zur-naechsten' : w.folgt ? null : 'folgen');
    if (w.phase === 'wartet') return ist(w.gruesste ? 'gruesst' : 'vor-ihm');
    if (w.phase === 'prueft') return w.erkannt === w.naechster ? ist('schlaeft', 'wecken') : ist('still', 'nachsehen');
    return ist('geweckt');
  }
  const sitzt = f.tut?.was === 'sitzen',
    meine = w.naechster === w.posten,
    fort = weit(f, POSTEN[w.posten]) >= AM_POSTEN;
  if (f.tut?.was === 'schlafen') return ist('schlaeft', 'ueberspringen');
  if (w.phase === 'weckt' || w.phase === 'stimmen')
    return meine ? ist('geweckt', w.phase === 'stimmen' ? 'ueberspringen' : null) : ist('andere');
  if (w.kommt) {
    if (meine && w.gruesste) return ist('gegruesst');
    if (meine && w.steht) return ist('steht-auf');
    if (meine && nah <= GRUSSWEITE) {
      const t = (z.nr - w.ab) * SCHRITT,
        rest = w.phase === 'geht' ? 1 : 1 - (t + (w.phase === 'prueft' ? WARTET : 0)) / (WARTET + PRUEFT);
      return ist(sitzt ? 'vor-dir-sitzend' : 'vor-dir', 'gruessen', Math.max(0, rest));
    }
    if (fort) return ist('fort');
    if (w.gemeldet) return ist('kommt', sitzt ? 'aufstehen' : null);
  } else if (nah > 12) return ist('vorbei', 'weiter');
  else return ist('geht-weiter');
  if (fort) return ist('fort');
  if (w.pendelt) return ist('pendelt');
  if (w.muede > 0.7) return ist('muede', sitzt ? 'aufstehen' : 'pendeln');
  return ist(sitzt ? 'sitzt' : 'wacht', sitzt ? 'aufstehen' : f.tut ? null : 'setzen');
}
