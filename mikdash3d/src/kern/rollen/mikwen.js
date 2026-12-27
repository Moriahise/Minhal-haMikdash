// Eine Mikwe besuchen, Schritt für Schritt: Der Mensch geht von Platz zu Platz, das Tuch wird zugezogen, der Kohen Gadol
// kommt und geht. Was die Schritte sagen, steht in daten/mikwen.js.
// Reine Rechnung. Alles, was sich die Rolle merkt, steht in k.zustand.mikwe. Ereignisse:
//   schritt { nr } (macht sich auf) · da { nr, d, neige } · ende
// Das Untertauchen selbst wird nie gerechnet und nie gezeigt: Die Oberfläche macht dunkel und schickt danach »weiter«.
import { MIKWE } from '../../daten/mikwen.js';
import { plaetzeDerMikwe } from '../../mikdash/mikwen.js';
import { GEHEN } from '../kern.js';
import { EIGEN, gelaendeDerMikwe, wegeInDerMikwe } from '../mikwen.js';

export const ICH = 'ich';
const GENAU = 0.25,
  DA = 1.1; // so nah gilt ein Platz als erreicht, wenn man selbst geht
const rund = (v) => Math.round(v * 4096) / 4096;
const weit = (a, [x, y]) => Math.sqrt((a.x - x) * (a.x - x) + (a.y - y) * (a.y - y));
/** Wer sonst noch da ist und stehen bleibt */
const DABEI = {
  parwa: [['eins', 'priest'], ['zwei', 'priest']],
  majim: [['eins', 'priest'], ['zwei', 'priest']],
  oelberg: [['zaken1', 'scholar'], ['zaken2', 'scholar'], ['zaken3', 'scholar']],
  stadt: [['eins', 'visitor'], ['zwei', 'visitor']],
}; // prettier-ignore

export function erzeugeMikwe({ id, kammern = 'mischna' }) {
  const { schritte } = MIKWE.get(id),
    eigen = EIGEN.includes(id),
    P = plaetzeDerMikwe(id, kammern),
    ort = (n) => P[schritte[n].ort],
    wege = eigen ? wegeInDerMikwe(id, kammern) : null;
  /** Was beim Schritt n zu sehen ist: alles, was bis dahin gesagt wurde */
  const szenen = schritte.map((_, n) =>
    Object.assign({ tuch: false, gewand: null }, ...schritte.slice(0, n + 1).map((s) => s.szene ?? {})),
  );
  function stelleSzene(k, n) {
    const F = k.zustand.figuren;
    k.zustand.mikwe.szene = { ...szenen[n] };
    for (const wer of ['gadol', 'priester']) {
      const s = szenen[n][wer];
      if (F[wer]) k.jetzt({ art: 'fort', wer });
      if (!s) continue;
      const [x, y, d] = P[s[0]];
      k.jetzt({ art: 'dazu', figur: { id: wer, rolle: 'gadol', x, y, d, aussehen: { weiss: s[1] } } });
    }
  }
  function kommtAn(k, f) {
    const z = k.zustand.mikwe,
      [, , d, neige = 0] = ort(z.nr);
    Object.assign(z, { phase: 'da', ab: k.zustand.nr, folgt: true });
    if (f.auftrag) k.jetzt({ art: 'halt', wer: ICH });
    k.jetzt({ art: 'schau', wer: ICH, d });
    k.melde('da', ICH, { nr: z.nr, d, neige });
  }
  const setze = (k, f, [x, y, d]) => {
    [x, y] = k.gelaende.frei(x, y);
    Object.assign(f, { x: rund(x), y: rund(y), z: rund(k.gelaende.boden(x, y)), d: rund(d), vx: 0, vy: 0, auftrag: null }); // prettier-ignore
  };

  function regel(k) {
    const zustand = k.zustand;
    if (!zustand.mikwe) {
      zustand.mikwe = { id, nr: 0, phase: 'geht', ab: zustand.nr, folgt: true, unterwegs: false, szene: null };
      stelleSzene(k, 0);
    }
    const z = zustand.mikwe,
      f = zustand.figuren[ICH];
    if (!f || z.phase !== 'geht') return;
    const l = weit(f, ort(z.nr));
    if (l < GENAU || (l < DA && (f.auftrag ? f.auftrag.art === 'gehe' : z.unterwegs))) return kommtAn(k, f);
    if (f.auftrag?.art === 'gehe') return void (z.folgt = false); // wer selbst geht, führt wieder selbst
    if (!z.folgt || f.auftrag) return;
    k.jetzt({ art: 'geheZu', wer: ICH, ziel: ort(z.nr).slice(0, 2), tempo: GEHEN });
    z.unterwegs = !!f.auftrag;
    if (!f.auftrag) z.folgt = false;
  }
  const befehle = {
    mikwe(f, { was, wert }, k) {
      const z = k.zustand.mikwe;
      if (!f || f.id !== ICH || !z) return 'Keine Mikwe';
      switch (was) {
        case 'weiter': // zum nächsten Schritt; wert = versetzt, weil das Bild gerade dunkel ist
          if (z.phase !== 'da') return 'Du bist noch nicht da';
          if (z.nr === schritte.length - 1) {
            z.phase = 'ende';
            return void k.melde('ende', ICH);
          }
          Object.assign(z, { nr: z.nr + 1, phase: 'geht', ab: k.zustand.nr, folgt: true, unterwegs: false });
          stelleSzene(k, z.nr);
          k.melde('schritt', ICH, { nr: z.nr });
          if (wert) {
            setze(k, f, ort(z.nr));
            kommtAn(k, f);
          }
          return;
        case 'folgen':
          if (z.phase !== 'geht') return 'Du bist schon da';
          z.folgt = true;
          return;
        case 'voraus':
          if (z.phase !== 'geht') return 'Du bist schon da';
          setze(k, f, ort(z.nr));
          return void kommtAn(k, f);
        default:
          return 'Unbekannt';
      }
    },
  };
  const [x0, y0, d0] = ort(0);
  return {
    schritte,
    plaetze: ort,
    figuren: [
      { id: ICH, art: 'spieler', steuert: 'spieler', rolle: 'visitor', x: x0, y: y0, d: d0 },
      ...(DABEI[id] ?? []).map(([wo, rolle]) => ({ id: wo, rolle, x: P[wo][0], y: P[wo][1], d: P[wo][2] })),
    ],
    regel,
    befehle,
    gelaende: eigen ? () => gelaendeDerMikwe(id, kammern) : (g) => g,
    wege: eigen ? () => wege : (w) => w,
  };
}
