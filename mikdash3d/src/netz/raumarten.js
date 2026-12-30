// Die zwei Arten von Räumen: die Nachtwache der Levi’im rund um das Haus und die Nacht der Kohanim im Beit HaMoked. Hier
// steht, was der Raum (raum.js) von ihnen wissen muss; die Regeln selbst stehen in kern/rollen/wachraum.js und mokedraum.js.
import { name } from '../daten/wachnamen.js';
import { name as kohenname } from '../daten/kohanimnamen.js';
import { SCHRITT } from '../kern/kern.js';
import {
  AUFSEHER,
  GESELL,
  PARBAR,
  POSTEN,
  TRAEGER,
  erzeugeWachraum,
  postenVon,
  waechterId,
} from '../kern/rollen/wachraum.js';
import { AELTESTE, JUNGE, PLATTE, bereich, bleibt, erzeugeMokedraum, mitGrenzen } from '../kern/rollen/mokedraum.js';
import { vomMenschen } from '../kern/rollen/wachraum.js';
import { torzeiten } from '../mikdash/torzeiten.js';
import { addDays, tagesplan } from '../simulation/kalender.js';
import { schedule, sunlight } from '../simulation/tagesablauf.js';
import { PLAETZE } from './protokoll.js';

const BEGINN = 0.5; // Uhr: eine halbe Stunde nach Mitternacht
const morgenrot = (iso) => sunlight(iso).rise - 1.2; // Amud HaSchachar
const feuerverbot = (iso) => {
  const { fest } = tagesplan(iso);
  return !!fest.shabbat || fest.code.includes('yk');
};
const erster = (ids, vergeben) => ids.find((id) => !vergeben(id)) ?? null;

/**
 * Was eine Art liefert, je Raum einmal erzeugt:
 *   figuren, regel, befehle  für den Kern · stand  Name ihres Teils im Zustand und ihres Befehls
 *   oeffentlich(w), meins(e)  was alle und was nur einer erfährt · name(n)  Namen der Mitspieler
 *   plaetze, besetzt, finde(platz, nr, vergeben) → { id } oder { grund }, platzVon(id), nummerVon(id)
 *   vorschlag(vergeben, istMensch)  Platz für jemanden ohne Wunsch · figur(id)  wie eine neue Figur dasteht
 *   uebernommen(kern, id), sperrt(z) → Grund, warum man den Platz gerade nicht wechselt
 *   beginn, uhr(z), gang(z)  Uhrzeit (vor Mitternacht negativ) und wie viel schneller sie läuft
 *   vorbei(z, iso), neueNacht(kern, iso) · gelaende(g, zustand)
 */
export const RAUMARTEN = {
  wache: { erzeuge: wachraum },
  moked: { erzeuge: mokedraum },
};

function wachraum(iso, { stunde = BEGINN } = {}) {
  const regeln = erzeugeWachraum({ fackeln: !feuerverbot(iso) });
  let nachtAb = 0, // Schritt, mit dem diese Nacht begann
    ab = stunde;
  const uhr = (z) => ab + ((z.nr - nachtAb) * SCHRITT) / 3600;
  /** Der nächste freie Posten, vom Parbar aus in der Reihenfolge der Runde */
  const freierPosten = (vergeben) =>
    erster(
      POSTEN.map((_, i) => waechterId((PARBAR + i) % POSTEN.length)),
      vergeben,
    );
  return {
    ...regeln,
    stand: 'wache',
    beginn: stunde,
    name,
    plaetze: PLAETZE.wache,
    besetzt: {
      waechter: 'Hier wacht schon jemand',
      aufseher: 'Isch Har HaBajit ist schon jemand',
      begleiter: 'Beim Wächter am Parbar sitzt schon jemand',
      fackel: 'Die Fackeln tragen schon zwei',
    },
    oeffentlich: ({ je, ...w }) => w,
    meins: (e) =>
      e.muede === undefined
        ? { folgt: e.folgt ? 1 : 0 }
        : { muede: Math.round(e.muede * 20) / 20, pendelt: e.pendelt ? 1 : 0, gemeldet: e.gemeldet ? 1 : 0 },
    platzVon: (id) =>
      id === AUFSEHER ? 'aufseher' : id === GESELL ? 'begleiter' : TRAEGER.includes(id) ? 'fackel' : 'waechter',
    /** Welcher von mehreren gleichen Plätzen: Posten oder Fackelträger, sonst null */
    nummerVon: (id) => (TRAEGER.includes(id) ? TRAEGER.indexOf(id) : postenVon(id) < 0 ? null : postenVon(id)),
    finde(platz, nr, vergeben) {
      if (platz === 'aufseher') return { id: AUFSEHER };
      if (platz === 'begleiter') return { id: GESELL };
      if (platz === 'fackel') return { id: (nr === null ? erster(TRAEGER, vergeben) : TRAEGER[nr]) ?? TRAEGER[0] };
      const id = nr !== null && nr < POSTEN.length ? waechterId(nr) : freierPosten(vergeben);
      return id ? { id } : { grund: 'Alle einundzwanzig Posten sind besetzt' };
    },
    /**
     * Wo er die anderen gleich trifft, soweit die Quellen es hergeben. Beim Wächter am Parbar saß einer zur Gesellschaft
     * (Tamid 27a), mit dem Isch Har HaBajit gehen die Fackeln (Middot 1:2); sonst wacht jeder allein auf seinem Posten
     * (Rosch zu Tamid 27a).
     */
    vorschlag(vergeben, istMensch) {
      if (istMensch(waechterId(PARBAR)) && !vergeben(GESELL)) return GESELL;
      if (istMensch(GESELL) && !vergeben(waechterId(PARBAR))) return waechterId(PARBAR);
      const mitgehen = [AUFSEHER, ...TRAEGER].some(istMensch) ? erster(TRAEGER, vergeben) : null;
      return mitgehen ?? freierPosten(vergeben) ?? erster([GESELL, ...TRAEGER, AUFSEHER], vergeben);
    },
    figur: (id) => regeln.figuren.find((f) => f.id === id),
    uebernommen(kern, id) {
      kern.befehl({ art: 'lass', wer: id });
      if (id === AUFSEHER) kern.befehl({ art: 'wache', wer: id, was: 'antreten' });
    },
    sperrt: () => null,
    uhr,
    gang: () => 1,
    vorbei: (z, tag) => uhr(z) >= morgenrot(tag),
    neueNacht(kern, tag) {
      ab = BEGINN;
      nachtAb = kern.zustand.nr;
      const fackeln = !feuerverbot(tag);
      for (const id of TRAEGER) {
        const f = kern.zustand.figuren[id];
        if (fackeln) f.prop = 'fackel';
        else delete f.prop;
      }
    },
    gelaende: (g) => g,
  };
}

/** Wann die Nacht beginnt und wann der Memune kommt, aus der Tagesordnung; an Festen kommt er viel früher (Joma 1:8) */
export function mokedzeiten(iso) {
  return {
    fackeln: !feuerverbot(iso),
    beginn: torzeiten(addDays(iso, -1)).hofZu + 0.1 - 24,
    memune: schedule(tagesplan(iso)).find((e) => /Payis 1/.test(e.title)).h,
  };
}
function mokedraum(iso, { nacht } = {}) {
  const zeiten = mokedzeiten(iso),
    regeln = erzeugeMokedraum({ ...zeiten, nacht }),
    plaetze = { jung: JUNGE, aeltester: AELTESTE, platte: [PLATTE] };
  return {
    ...regeln,
    stand: 'moked',
    beginn: zeiten.beginn,
    name: kohenname,
    plaetze: PLAETZE.moked,
    besetzt: {
      jung: 'Diesen Platz hat schon jemand',
      aeltester: 'Auf den Steinstufen liegen schon vier Älteste',
      platte: 'Auf der Platte über den Schlüsseln schläft schon jemand',
    },
    // Wann der Memune kommt, wer was gewählt hat: Das weiß niemand vorher.
    oeffentlich: ({ je, klopftAb, hahnAb, uhr, gewacht, naechster, tat, vorbei, ...w }) => w,
    meins: (e) => ({
      folgt: e.weg && e.folgt ? 1 : 0,
      ...(e.weg && { ziel: e.weg.id }),
      getaucht: e.getaucht ? 1 : 0,
      ...(e.stimme && { stimme: e.stimme }),
      ...(e.finger && { finger: e.finger }),
      ...(e.gruppe && { gruppe: e.gruppe }),
      sieh: e.sieh,
    }),
    platzVon: (id) => (id === PLATTE ? 'platte' : AELTESTE.includes(id) ? 'aeltester' : 'jung'),
    nummerVon: (id) => Math.max(AELTESTE.indexOf(id), JUNGE.indexOf(id), 0),
    finde: (platz, nr, vergeben) => ({
      id: (nr === null ? erster(plaetze[platz], vergeben) : plaetze[platz][nr]) ?? plaetze[platz][0],
    }),
    vorschlag: (vergeben) => erster([...JUNGE, ...AELTESTE, PLATTE], vergeben),
    uebernommen() {},
    sperrt: (z) => (bleibt(z) ? 'Jetzt nicht: Der Memune ist da, und es wird gelost.' : null),
    gang: (z) => z.moked?.uhr.gang ?? 1,
    uhr: (z) => (z.moked ? regeln.uhr(z) : zeiten.beginn),
    vorbei: (z) => !!z.moked?.vorbei,
    neueNacht: (kern, tag) => regeln.neueNacht(kern, mokedzeiten(tag)),
    gelaende: (g, zustand) =>
      mitGrenzen(g, (id) => {
        const z = zustand(),
          f = z.figuren[id];
        return f && vomMenschen(f) && z.moked ? bereich(z.moked, z.moked.je[id]?.getaucht, id) : null;
      }),
  };
}
