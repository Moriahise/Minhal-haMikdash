// Die gemeinsame Nacht im Beit HaMoked ohne Netz (npm run test:moked): schließen, schlafen, wachen, untertauchen, losen,
// den Hof prüfen; allein, zu dritt und mit vollem Haus. Die Zeit läuft hier so schnell, wie gerechnet wird.
import blatt from '../src/dienste/nacht-im-beit-hamoked.js';
import { nenntGottesnamen } from '../src/dienste/schema.js';
import {
  AELTESTE,
  ALLE,
  BETTEN,
  JUNGE,
  MEMUNE,
  PHASEN_DRAUSSEN,
  PLATTE,
  bereich,
} from '../src/kern/rollen/mokedraum.js';
import { NAMEN } from '../src/daten/kohanimnamen.js';
import { FASSUNG, artVon, neuerCode } from '../src/netz/protokoll.js';
import { erzeugeRaum } from '../src/netz/raum.js';
import { mokedzeiten } from '../src/netz/raumarten.js';
import { SPIEGELART } from '../src/netz/spiegelarten.js';
import { codeAus } from '../server/gemeinsam.mjs';

let zahl = 0,
  fehler = 0;
const pruefe = (name, ja, mehr = '') => {
  zahl++;
  if (ja) return;
  fehler++;
  console.log('FEHLT', name, typeof mehr === 'string' ? mehr : JSON.stringify(mehr)?.slice(0, 400));
};
const NUR = process.env.NUR?.split(',');
function abschnitt(name, tu) {
  if (NUR && !NUR.some((n) => name.startsWith(n))) return;
  const ab = performance.now();
  tu();
  if (process.env.ZEIT) console.log(name, Math.round(performance.now() - ab), 'ms');
}
const WERKTAG = '2026-06-10';
function probe(o = {}) {
  let jetzt = 0;
  const raum = erzeugeRaum({ code: neuerCode(), art: 'moked', iso: WERKTAG, jetzt, startwert: 5, nacht: 150, ...o }),
    leute = [],
    p = {
      raum,
      leute,
      phasen: [],
      ereignisse: [],
      get z() {
        return raum.kern.zustand;
      },
      dazu(platz = 'jung', schluessel = null) {
        const t = { post: [], zu: null };
        t.weg = raum.verbinde(
          {
            sende(x) {
              if (x === 'q') return;
              const b = JSON.parse(x);
              if (b[0] === 'will')
                Object.assign(t, { ich: b[1].ich, will: b[1], stand: b[1].wache, meins: b[1].meins });
              if (b[0] === 'n') t.stand = b[1];
              if (b[0] === 'm') t.meins = b[1];
              if (b[0] === 'e') t.post.push(...b[1]);
              if (b[0] === 'nein') t.nein = b;
              if (b[0] === 't') t.uhr = b;
            },
            schliesse: (code) => (t.zu = code),
          },
          jetzt,
        );
        t.sage = (...b) => t.weg?.nimm(JSON.stringify(b), jetzt);
        t.f = () => p.z.figuren[t.ich];
        t.e = () => p.z.moked.je[t.ich];
        // so, wie es auf dem Gerät ankommt
        t.lage = () => SPIEGELART.moked.lage(t.stand, t.meins, p.z.nr, p.z.figuren, t.ich);
        t.sage('da', FASSUNG, schluessel, platz, null);
        leute.push(t);
        return t;
      },
      laufe(sekunden, je = () => {}) {
        for (let i = 0; i < sekunden * 20; i++) {
          jetzt += 50;
          if (i % 200 === 0) for (const t of leute) if (!t.zu) t.weg?.nimm('p', jetzt);
          raum.takt(jetzt);
          const w = p.z.moked;
          if (w && p.phasen.at(-1) !== w.phase) p.phasen.push(w.phase);
          if (w && je(i) === true) return true;
        }
        return false;
      },
      bis: (phase, s = 400, je) => p.laufe(s, () => (je?.(), p.z.moked.phase === phase)),
    };
  return p;
}
/** Wer so spielt, drückt immer den ersten Knopf, der dasteht; nachts taucht er unter, sobald es geht, und wacht nicht. */
function spielt(t) {
  const l = t.lage();
  if (l.lage === 'steht' || l.lage === 'liegt' || l.lage === 'sitzt') {
    if (SPIEGELART.moked.moeglich(t.p.z.moked, t.e(), t.p.z.nr, t.p.z.figuren, t.ich).includes('tauchen'))
      t.sage('w', 'tauchen');
  } else if (l.knopf && !['wartet', 'sitzt-getaucht', 'dran'].includes(l.lage)) t.sage('w', l.knopf);
}
const mitspieler = (p, platz) => Object.assign(p.dazu(platz), { p });

abschnitt('Angaben', () => {
  pruefe(
    'jedes Lager gehört jemandem',
    Object.keys(BETTEN).every((id) => ALLE.includes(id)),
  );
  pruefe('so viele wie im Dienstblatt', AELTESTE.length === blatt.rollen.aeltester.anzahl.zahl && JUNGE.length === blatt.rollen.junger.anzahl.zahl); // prettier-ignore
  pruefe('genug Namen für alle', new Set(NAMEN).size >= ALLE.length, NAMEN.length);
  pruefe('kein Gottesname', !NAMEN.some(nenntGottesnamen));
  const code = neuerCode();
  pruefe('die Adresse nennt die Art', codeAus(`/moked/${code}`) === `moked:${code}` && codeAus(`/raum/${code}`) === code && !codeAus(`/keller/${code}`) && !codeAus('/moked/abc')); // prettier-ignore
  pruefe('und der Weg ebenso', artVon('moked') === 'moked' && artVon('raum') === 'wache' && !artVon('toString'));
  const w = mokedzeiten(WERKTAG),
    f = mokedzeiten('2026-04-02'),
    k = mokedzeiten('2026-09-21');
  pruefe('werktags mit Fackeln, um den Hahnenschrei', w.fackeln && w.memune > 2 && w.memune < 5 && w.beginn < 0, w);
  pruefe('am Fest früher, an Jom Kippur ab Mitternacht (Joma 1:8)', f.memune < w.memune && k.memune < w.memune, [f, k]);
  pruefe('an Jom Kippur und Schabbat ohne Fackeln (Rambam 8:12)', !k.fackeln && !mokedzeiten('2026-06-13').fackeln);
});

abschnitt('Allein durch die Nacht', () => {
  const p = probe(),
    a = mitspieler(p),
    nass = new Set();
  p.laufe(1);
  pruefe('willkommen als junger Kohen', JUNGE.includes(a.ich) && !a.nein, a.nein);
  pruefe(
    'alle Lager haben jemanden',
    Object.keys(BETTEN).every((id) => p.z.figuren[id]),
  );
  pruefe('mit Namen eines Hauptes', NAMEN.includes(p.raum.stand?.leute?.[0]?.name ?? a.will.leute[0][1]), a.will.leute);
  let lagen = 0,
    ungetaucht = 0,
    heilig = 0,
    allein = 0,
    einsam = 0;
  p.bis('schluss', 700, () => {
    const { figuren, moked: w } = p.z;
    if (p.z.nr % 6 === 0) spielt(a);
    if (p.z.nr % 20) return;
    for (const f of Object.values(figuren)) {
      if (f.verborgen) nass.add(f.id);
      if (f.id === MEMUNE) continue;
      const g = w.je[f.id]?.getaucht;
      // Nur wer untergetaucht ist, betritt den geweihten Teil; der mit den Schlüsseln, solange er schließt (Joma 3:3).
      const s = bereich(w, g, f.id);
      if (s && f.y > s.y1 + 0.6) ungetaucht++;
      if (f.tut?.was === 'liegen' && (lagen++, f.rolle === 'priest')) heilig++;
    }
    if (w.phase === 'nacht' && p.z.nr > 400) (allein++, figuren[w.wacht] || einsam++);
  });
  const w = p.z.moked;
  pruefe('die Nacht geht bis zu ihrem Ende', w.phase === 'schluss', [w.phase, p.phasen]);
  pruefe('in der Reihenfolge der Mischna', p.phasen.join() === 'nacht,klopft,ruf,kreis,mizneffet,zahl,finger,zeigen,zaehlen,gewonnen,schluessel,runde,friede,gewarnt,schluss', p.phasen); // prettier-ignore
  pruefe('viele haben gelegen, keiner in den heiligen Kleidern', lagen > 50 && heilig === 0, [lagen, heilig]);
  pruefe('niemand geht vor dem Tauchbad in den geweihten Teil', ungetaucht === 0, ungetaucht);
  pruefe('immer wacht einer', allein > 20 && einsam === 0, [allein, einsam]);
  pruefe('ich bin untergetaucht und lose mit', nass.has(a.ich) && w.ring.includes(a.ich), w.ring);
  pruefe('es losen genau die Untergetauchten', w.ring.every((id) => nass.has(id)) && w.ring.length === w.getaucht.length, [w.ring, w.getaucht]); // prettier-ignore
  // Nachzählen: die Finger reihum ab dem Ersten
  const reihe = w.ring.flatMap((_, i) => {
    const id = w.ring[(w.beginn + i) % w.ring.length];
    return Array(w.finger[id]).fill(id);
  });
  pruefe('das Los trifft den Gezählten', reihe[(w.zahl - 1) % reihe.length] === w.gewinner, [w.zahl, w.gewinner]);
  pruefe(
    'die Tore sind zuvor geschlossen worden',
    a.post.some((e) => e.art === 'geschlossen'),
  );
  pruefe('gerufen wird, was die Mischna sagt', ['aufruf', 'finger', 'friede', 'warnen'].every((s) => a.post.some((e) => e.satz === s))); // prettier-ignore
  const nr = p.z.moked.getaucht;
  pruefe(
    'danach kommt die nächste Nacht',
    p.bis('nacht', 60) && p.z.moked.getaucht !== nr && !p.z.figuren[MEMUNE] && a.f(),
  );
  p.laufe(5);
  pruefe('am nächsten Tag', a.uhr?.[3] === '2026-06-10' || a.uhr?.[3] === '2026-06-11', a.uhr);
});

abschnitt('Jeder Platz', () => {
  const p = probe({ nacht: 240 }),
    s = mitspieler(p, 'platte'),
    e = mitspieler(p, 'aeltester'),
    j = mitspieler(p, 'jung');
  p.laufe(0.5);
  pruefe('jeder, wo er wollte', s.ich === PLATTE && AELTESTE.includes(e.ich) && JUNGE.includes(j.ich), [s.ich, e.ich]);
  const lagen = new Set();
  p.laufe(100, () => {
    lagen.add(s.lage().lage);
    if (p.z.nr % 8 === 0) {
      const { knopf } = s.lage();
      if (['platte', 'riegel', 'folgen'].includes(knopf)) s.sage('w', knopf);
    }
    return !p.z.moked.schliesst;
  });
  pruefe('er schließt beide Tore und legt die Schlüssel zurück', !p.z.moked.schliesst && ['tut-platte', 'vor-riegel-1', 'vor-riegel-2', 'vor-platte-3'].every((l) => lagen.has(l)), [...lagen]); // prettier-ignore
  s.sage('w', 'hinlegen');
  e.sage('w', 'hinlegen');
  p.laufe(25, () => s.lage().lage === 'liegt' && e.lage().lage === 'liegt');
  pruefe('und schläft auf der Platte, der Älteste auf der Stufe', s.lage().lage === 'liegt' && e.lage().lage === 'liegt', [s.lage(), e.lage()]); // prettier-ignore
  pruefe('im eigenen Gewand', s.f().rolle !== 'priest' && e.f().rolle !== 'priest', [s.f().rolle, e.f().rolle]);
  s.sage('w', 'aufstehen');
  p.laufe(4);
  pruefe('aufstehen geht', !s.f().tut, s.f().tut);
});

abschnitt('Die Wache', () => {
  const p = probe({ nacht: 400 }),
    a = mitspieler(p);
  p.laufe(20);
  a.sage('w', 'abloesen');
  p.laufe(25, () => p.z.moked.wacht === a.ich);
  pruefe('ich löse den Wächter ab', p.z.moked.wacht === a.ich, [p.z.moked.wacht, a.lage()]);
  const erste = a.lage().lage,
    f = a.f(),
    blick = (x, y) => a.sage('h', 1, Math.round(Math.atan2(x - f.x, y - f.y) * 1000) / 1000);
  pruefe('ich sehe erst nach dem einen Tor', erste === 'wacht-nord', erste);
  p.laufe(8, () => (p.z.nr % 5 === 0 && a.e().sieh === 'nord' && blick(35, -25), a.lage().lage === 'wacht-sued'));
  pruefe('dann nach dem anderen (Tamid 26b)', a.lage().lage === 'wacht-sued' || a.e().sah > 0, [a.lage(), a.e(), f.d]);
  pruefe('vor der Zeit weckt man niemanden', a.lage().knopf === null, a.lage());
  p.laufe(62, () => a.lage().knopf === 'wechseln');
  pruefe('nach einer Weile darf man', a.lage().knopf === 'wechseln', a.lage());
  a.sage('w', 'wechseln');
  p.laufe(30, () => p.z.moked.wacht !== a.ich);
  pruefe('dann wacht ein anderer', p.z.moked.wacht && p.z.moked.wacht !== a.ich, p.z.moked.wacht);
});

abschnitt('Wer nicht untertaucht', () => {
  const p = probe({ nacht: 40 }),
    a = mitspieler(p);
  p.bis('kreis', 200, () => p.z.nr % 30 === 0 && a.lage().knopf === 'annehmen' && a.sage('w', 'annehmen'));
  pruefe('sieht zu und lost nicht', p.z.moked.phase !== 'kreis' || !p.z.moked.ring.includes(a.ich), p.z.moked.ring);
  // Er versucht trotzdem, in den geweihten Teil zu gehen.
  const { figuren } = p.z;
  p.laufe(10, () => (p.z.nr % 20 === 0 && a.sage('g', 1, 0, 3, 0), false));
  pruefe(
    'und kommt nicht über die Mosaiksteine (Middot 1:6)',
    figuren[a.ich].y <= -15 && figuren[a.ich].y > -17,
    figuren[a.ich],
  );
});

abschnitt('Volles Haus', () => {
  const p = probe({ nacht: 90 }),
    alle = Array.from({ length: 22 }, (_, i) => mitspieler(p, i < 17 ? 'jung' : i < 21 ? 'aeltester' : 'platte'));
  p.laufe(1);
  pruefe('zweiundzwanzig kommen hinein', alle.every((t) => t.ich && !t.zu) && new Set(alle.map((t) => t.ich)).size === 22, alle.map((t) => t.zu)); // prettier-ignore
  const zuviel = p.dazu();
  p.laufe(0.5);
  pruefe('mehr nicht', !!zuviel.zu && !zuviel.ich, zuviel.zu);
  let laengste = 0;
  p.bis('schluss', 700, () => {
    for (const [i, t] of alle.entries()) if ((p.z.nr + i * 3) % 24 === 0) spielt(t);
    const ab = performance.now();
    laengste = Math.max(laengste, performance.now() - ab);
  });
  pruefe('die Nacht geht mit allen zu Ende', p.z.moked.phase === 'schluss', p.phasen);
  pruefe('fast alle losen mit', p.z.moked.ring.length >= 18, p.z.moked.ring.length);
  pruefe('am Ende sind alle im Hof an der Stelle der Chawitin', p.z.moked.ring.filter((id) => id !== p.z.moked.gewinner && !p.z.moked.je[id].weg).length >= p.z.moked.ring.length - 2); // prettier-ignore
});

abschnitt('Kommen und Gehen', () => {
  const p = probe({ nacht: 60 }),
    a = mitspieler(p),
    b = mitspieler(p);
  p.laufe(5);
  const wer = b.ich;
  b.weg.fort?.(p.raum.jetzt);
  b.zu = 1;
  p.laufe(3);
  pruefe(
    'ein Abbruch hält die Nacht nicht auf',
    p.bis('zahl', 300, () => p.z.nr % 10 === 0 && spielt(a)),
    p.phasen,
  );
  const c = mitspieler(p);
  p.laufe(1);
  pruefe('mitten im Los kommt man als einer aus dem Haus', c.ich && !!p.z.figuren[c.ich] && p.z.moked.phase !== 'nacht', [c.ich, wer]); // prettier-ignore
  a.sage('r', 'aeltester', null);
  p.laufe(1);
  pruefe('und wechselt den Platz nicht', !AELTESTE.includes(a.ich) && a.nein, [a.ich, a.nein]);
  pruefe(
    'trotzdem geht es weiter',
    p.bis('schluss', 400, () => p.z.nr % 10 === 0 && spielt(a)),
    p.phasen,
  );
});

abschnitt('Besondere Nächte', () => {
  for (const [iso, name] of [
    ['2026-06-13', 'Schabbat'],
    ['2026-09-21', 'Jom Kippur'],
    ['2026-04-02', 'Pessach'],
  ]) {
    // prettier-ignore
    const p = probe({ iso, nacht: 60 }),
      a = mitspieler(p);
    let fackeln = 0;
    p.bis('schluss', 500, () => {
      if (p.z.nr % 10 === 0) spielt(a);
      if (Object.values(p.z.figuren).some((f) => f.prop === 'fackel')) fackeln++;
    });
    pruefe(`${name}: die Nacht geht zu Ende`, p.z.moked.phase === 'schluss', p.phasen);
    pruefe(`${name}: Fackeln nur, wo es erlaubt ist`, name === 'Pessach' ? fackeln > 0 : fackeln === 0, fackeln);
  }
});
console.log(`Moked: ${zahl} Prüfungen, ${fehler} Fehler`);
process.exit(fehler ? 1 : 0);
