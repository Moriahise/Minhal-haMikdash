// Einen Dienst mittun: das Tamid am Morgen (daten/tamid.js), die Dienste der Levi’im (daten/leviim.js) und zwei weitere
// der Kohanim (daten/kohanim.js). Bei jedem Schritt nimmt man den Platz des Kohen ein, der ihn an diesem Tag wirklich
// tut. Sein Plan kommt aus dem Tagesablauf (mikdash/begleiten.js); hier steht, wann man dazukommt, wo die Uhr auf einen
// wartet und wann es weitergeht. Was die Schritte sagen, steht bei den Daten.
// Reine Rechnung ohne Uhr: takt(t) bekommt die Sekunde des Tages und sagt, welche gelten soll.
import { schritteFuer } from '../../daten/tamid.js';
import { mitZugang } from '../zugang.js';

export const ICH = 'ich';
/** Woran man einen getanen Schritt erkennt: An einem ganzen Tag kommt dieselbe Handlung am Morgen und am Nachmittag vor. */
export const kennung = (s) => s.kennung ?? s.id;
/** Beginnt der nächste Schritt desselben Kohen so bald, geht man mit ihm weiter, ohne dass das Bild dunkel wird. */
const GLEICH = 2.5;
const SUCHE = 1800, // so lange nach dem Beginn eines Dienstes wird sein Plan gesucht; »suche« am Schritt sagt es anders
  WEITE = 20,
  GROB = 5; // erst jede fünfte Stelle, denn wer dient, bleibt länger als hundert Sekunden

/** Zu welcher Sekunde des Tages ein Plan (handlung.js) an der Stelle »bei« ist, oder null */
export function stelleIm(plan, { n, clip, nachClip, k = 0, i, zeit, posten, spaeter, halt = 0 }, ab = -Infinity) {
  const vorbei = nachClip && plan.teile.find((g) => g.s.clip === nachClip);
  const t = vorbei
    ? vorbei.t0 + vorbei.dauer
    : i !== undefined
      ? plan.teile.at(i)?.t0
      : posten !== undefined // wo der Isch Har HaBajit auf seiner Runde stehen bleibt
        ? plan.teile.find((g) => g.s.posten === posten && g.t0 >= ab)?.t0
        : clip
          ? plan.teile.filter((g) => g.s.clip === clip && !(spaeter && g.t0 < ab))[k]?.t0 // spaeter: erst ab der Zeit »um«
          : plan.zeit[n ?? zeit];
  return t === undefined ? null : t + halt;
}

/**
 * @param o.dienste Tagesordnung: [{ title, h }]
 * @param o.standVon (wer, t) => Stelle der Figur mit ihrem Plan, oder null
 * @param o.schabbat heute ist Schabbat
 * @param o.schritte die Schritte des Dienstes; ohne Angabe die des Tamid am Morgen
 * @param o.getan Kennungen schon getaner Schritte; o.nr Schritt, bei dem man beginnt (ab 0)
 * @param o.melde (art, { nr }) => void: »da« (die Uhr wartet), »tut«, »getan«, »sprung« (zu nr geht es im Dunkeln), »ende«
 */
export function erzeugeTamid({
  dienste,
  standVon: frage,
  schabbat = false,
  schritte = schritteFuer({ schabbat }),
  getan = [],
  nr = 0,
  melde = () => {},
}) {
  const zeiten = [],
    gesehen = new Map();
  /** Mehrere Schritte desselben Dienstes suchen denselben Menschen zu denselben Sekunden: Gerechnet wird das einmal. */
  function standVon(wer, t) {
    const k = `${wer} ${t}`;
    if (!gesehen.has(k)) gesehen.set(k, frage(wer, t));
    return gesehen.get(k);
  }
  const z = {
    nr: Math.max(0, Math.min(schritte.length - 1, nr)),
    phase: 'kommt', // kommt · wartet · tut · danach (die Handlung ist getan, man liest noch) · sprung · ende
    ab: 0, // Sekunde, zu der die Phase begann
    falsch: false, // die Frage wurde falsch beantwortet
    frei: false, // man ist von seinem Platz weggegangen, während die Uhr wartet
    getan: Object.fromEntries(getan.map((id) => [id, true])),
  };

  /** { start, halt, ende } eines Schritts in Sekunden des Tages */
  function zeit(n) {
    if (zeiten[n] !== undefined) return zeiten[n];
    const { wer, um, bei, vor, dauer, nach = wer, suche = SUCHE } = schritte[n],
      e = typeof um === 'number' ? { h: um } : dienste.find((d) => new RegExp(um[0]).test(d.title)),
      ab = e && (e.anfang ?? e.h) * 3600 + (um[1] ?? 0);
    zeiten[n] = null;
    // »jetzt«: zu dieser Zeit, wo immer er gerade steht (geht er, sobald er steht); sonst an einer Stelle seines Plans oder dessen, nach dem er sich richtet
    const haltBei = (s) => {
      const stand = standVon(nach, ab + s);
      if (!stand?.plan) return null;
      if (!bei.jetzt) return stelleIm(stand.plan, bei, ab);
      return stand.geht || standVon(nach, ab + s + 1)?.geht ? null : ab + s;
    };
    const weite = bei.jetzt ? 1 : WEITE;
    /** Die erste Stelle auf dem Raster, an der er zu finden ist */
    const suchen = (grob) => {
      for (let s = 0; s < suche; s += weite * grob) {
        if (haltBei(s) === null) continue;
        let erste = s;
        for (let q = s - weite; q > s - weite * grob && q >= 0; q -= weite) if (haltBei(q) !== null) erste = q;
        return haltBei(erste);
      }
      return null;
    };
    const halt = e ? ((bei.jetzt ? null : suchen(GROB)) ?? suchen(1)) : null;
    if (halt !== null) zeiten[n] = { start: halt - vor, halt, ende: halt + dauer };
    return zeiten[n];
  }
  const gibt = (n) => n >= 0 && n < schritte.length && !!zeit(n);
  /** Der nächste offene Schritt; danach der erste, der noch fehlt; −1, wenn alles getan ist */
  function naechster() {
    const offen = (n) => !z.getan[kennung(schritte[n])] && gibt(n);
    for (let n = z.nr + 1; n < schritte.length; n++) if (offen(n)) return n;
    return schritte.findIndex((_, n) => offen(n));
  }
  /** Geht es mit demselben Kohen gleich weiter? */
  const schliesstAn = (n, t) =>
    schritte[n]?.wer === schritte[z.nr].wer && gibt(n) && Math.abs(zeit(n).start - t) < GLEICH;

  function phase(name, t) {
    Object.assign(z, { phase: name, ab: t });
  }
  function betrete(n, t = zeit(n).start) {
    Object.assign(z, { nr: n, falsch: false, frei: false });
    phase('kommt', t);
    return t;
  }
  function fertig(t) {
    const n = naechster();
    if (n < 0) {
      phase('ende', t);
      return melde('ende', { nr: z.nr });
    }
    if (schliesstAn(n, t)) return void betrete(n, t);
    phase('sprung', t);
    z.ziel = n;
    melde('sprung', { nr: n });
  }
  /** Zeit, um den Satz zu lesen, der während der Handlung dasteht */
  const lesen = (text) => 2 + text.length * 0.055;

  return {
    schritte,
    z,
    zeit,
    gibt,
    betrete,
    /** Die Uhr steht auf t. Gibt zurück, auf welcher Sekunde sie stehen soll; wartet sie, bleibt sie stehen. */
    takt(t) {
      const { start, halt, ende } = zeit(z.nr);
      if (z.phase === 'kommt') {
        if (t < start - 1) return start;
        if (t < halt) return t;
        phase('wartet', halt);
        melde('da', { nr: z.nr });
      }
      if (z.phase === 'wartet') return halt;
      if (z.phase === 'tut' && t >= ende) {
        z.getan[kennung(schritte[z.nr])] = true;
        melde('getan', { nr: z.nr });
        const n = naechster();
        if (n >= 0 && schliesstAn(n, t)) betrete(n, t);
        else phase('danach', z.ab);
      }
      if (z.phase === 'danach' && t >= z.ab + lesen(schritte[z.nr].dabei)) fertig(t);
      return t;
    },
    /** Der Knopf: handeln, antworten (wert = 0 | 1), weitergehen, zu einem Schritt, Haken setzen. Gibt true, wenn es geschah. */
    tue(was, wert, t = 0) {
      const s = schritte[z.nr];
      switch (was) {
        case 'tat':
          if (z.phase !== 'wartet' || (s.frage && wert === undefined)) return false;
          if (s.frage && wert !== s.frage.richtig) return ((z.falsch = true), true);
          Object.assign(z, { falsch: false, frei: false });
          phase('tut', zeit(z.nr).halt);
          melde('tut', { nr: z.nr });
          return true;
        case 'nochmal': // noch einmal über die Frage nachdenken
          z.falsch = false;
          return true;
        case 'los': // während die Uhr wartet, weggehen und sich umsehen
        case 'zurueck':
          if (z.phase !== 'wartet') return false;
          z.frei = was === 'los';
          return true;
        case 'weiter': // den Rest der Handlung nicht abwarten
          if (z.phase !== 'tut' && z.phase !== 'danach') return false;
          if (z.phase === 'tut') {
            z.getan[kennung(s)] = true;
            melde('getan', { nr: z.nr });
          }
          fertig(t);
          return true;
        case 'zu':
          if (!gibt(wert)) return false;
          phase('sprung', t);
          z.ziel = wert;
          melde('sprung', { nr: wert });
          return true;
        case 'haken':
          if (!schritte[wert]) return false;
          if (z.getan[kennung(schritte[wert])]) delete z.getan[kennung(schritte[wert])];
          else z.getan[kennung(schritte[wert])] = true;
          return true;
      }
      return false;
    },
  };
}

const rund = (v) => Math.round(v * 4096) / 4096;
/** Für den Rechenkern: die eigene Figur. Sie wird an den Platz des Dienenden gestellt; wartet die Uhr, darf man umhergehen. */
export function koerper([x, y, , d], herkunft = 'kohen') {
  const jisrael = herkunft === 'jisrael',
    mensch = { [ICH]: { herkunft, anlass: jisrael ? 'korban' : 'dienst', geheiligt: !jisrael } };
  return {
    figuren: [
      {
        id: ICH,
        art: 'spieler',
        steuert: 'spieler',
        rolle: { kohen: 'priest', jisrael: 'visitor' }[herkunft] ?? 'levi',
        x: rund(x),
        y: rund(y),
        d: rund(d),
      },
    ],
    regel() {},
    befehle: {
      /** wert = { x, y, z, d, vx, vy, prop } */
      tamid(f, { wert }) {
        if (!f || f.id !== ICH) return 'Hier dient niemand';
        for (const k of ['x', 'y', 'z', 'd', 'vx', 'vy']) f[k] = rund(wert[k]);
        f.prop = wert.prop ?? null;
        f.auftrag = null;
      },
    },
    gelaende: (g) => mitZugang(g, mensch),
  };
}
