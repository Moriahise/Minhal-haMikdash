// Die Nachtwache im Rechenkern: beide Rollen, alle Verläufe (npm run test:wache). Reines Node, kein Server.
// Kleine Spieler aus dem Programm stellen sich an jeden Posten und verhalten sich richtig, säumig oder schlafen ein.
import { erzeugeGelaende } from '../src/kern/gelaende.js';
import { SCHRITT, erzeugeKern, pruefsumme } from '../src/kern/kern.js';
import { erzeugeWege } from '../src/kern/wege.js';
import { GAENGE, ICH, POSTEN, PRUEFT, WARTET, erzeugeWache, lageDerWache } from '../src/kern/rollen/wache.js';
import { SAETZE } from '../src/dienste/nachtwache.js';

const NAECHTE = +(process.env.NAECHTE ?? 100);
let zahl = 0,
  fehler = 0;
const pruefe = (name, ja, mehr = '') => {
  zahl++;
  if (ja) return;
  fehler++;
  if (fehler < 40) console.log('FEHLT', name, typeof mehr === 'string' ? mehr : JSON.stringify(mehr));
};
const G = erzeugeGelaende({ torOffen: { heichal: false } }),
  W = erzeugeWege(G);
const abstand = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export function nacht(rolle, posten, startwert) {
  const { figuren, regel, befehle } = erzeugeWache({ rolle, posten });
  const kern = erzeugeKern({ gelaende: G, wege: W, tore: 'zu', startwert, figuren, regeln: [regel], befehle });
  const alle = [];
  return {
    kern,
    alle,
    tu: (was) => kern.befehl({ art: 'wache', wer: ICH, was }),
    schritt() {
      const e = kern.schritt();
      alle.push(...e.map((x) => ({ ...x, zeit: kern.zustand.nr * SCHRITT })));
      return e;
    },
    get lage() {
      return lageDerWache(kern.zustand);
    },
  };
}
const HAENGT = new Set(['haengt', 'keinWeg', 'abgelehnt']);
/** Lässt eine Nacht laufen; spieler(n) entscheidet in jedem Schritt. Endet bei »morgen«/»runde« oder nach `laenge` s. */
function spiele(n, spieler, ende, laenge = 1500) {
  for (let i = 0; i < laenge / SCHRITT; i++) {
    spieler(n, i);
    for (const e of n.schritt()) {
      if (HAENGT.has(e.art)) (n.haenger ??= []).push(e);
      if (e.art === ende) return true;
    }
    const f = n.kern.zustand.figuren[ICH];
    if (i % 20 === 0 && G.stoesst(f.x, f.y, f.z)) (n.wand ??= []).push([f.x, f.y]);
  }
  return false;
}
/** Folgt den Fackeln, grüßt zurück mit einem Blick, sieht nach, weckt. springt = kürzt lange Wege ab */
const runde = (springt) => (n, i) => {
  if (i % 7) return;
  const { lage, knopf } = n.lage,
    z = n.kern.zustand,
    f = z.figuren[ICH];
  if (!z.wache) return;
  if (knopf && (knopf !== 'zur-naechsten' || springt)) return n.tu(knopf);
  if (lage === 'gehen' && !f.auftrag) {
    const p = POSTEN[z.wache.naechster];
    n.kern.befehl({ art: 'geheZu', wer: ICH, ziel: [p.x, p.y], tempo: springt ? 5.8 : 2.8 });
  } else if (lage !== 'gehen' && f.auftrag) n.kern.befehl({ art: 'halt', wer: ICH });
};
/** folgt den Trägern wie jemand, der hinter dem Licht hergeht */
const runde2 = (drin) => (n, i) => {
  const z = n.kern.zustand,
    f = z.figuren[ICH],
    t = z.figuren.f1;
  if (t.x > 0 && t.x < 186 && t.y > 1 && t.y < 134) drin();
  if (i % 7) return;
  if (n.lage.knopf && n.lage.knopf !== 'zur-naechsten') return n.tu(n.lage.knopf);
  if (n.lage.lage === 'gehen' && abstand(f, t) > 4)
    n.kern.befehl({ art: 'geheZu', wer: ICH, ziel: [t.x, t.y], tempo: 2.8 });
};
const nenne = (n) => `${n.lage.lage}, Phase ${n.kern.zustand.wache?.phase}, Ziel ${n.kern.zustand.wache?.naechster}`;
const arten = (n, art) => n.alle.filter((e) => e.art === art);

pruefe('21 Posten', POSTEN.length === 21 && POSTEN.every((p) => Number.isFinite(p.x)));
for (const p of POSTEN) pruefe(`${p.name}: dort kann man stehen`, !G.stoesst(p.x, p.y, G.boden(p.x, p.y)), [p.x, p.y]);

// ---------- Levi ----------
/** Steht auf, grüßt, lässt die Nacht weitergehen; setzt sich zwischendurch und geht auf und ab, wenn er müde wird. */
const wach = (n, i) => {
  if (i % 7) return;
  const { lage, knopf } = n.lage,
    z = n.kern.zustand,
    f = z.figuren[ICH];
  if (!z.wache) return;
  const p = POSTEN[z.wache.posten];
  if (lage === 'muede' || (lage === 'wacht' && z.wache.muede > 0.6)) {
    if (knopf === 'aufstehen') return n.tu('aufstehen');
    if (lage === 'muede' && !f.auftrag) {
      // vier Ellen neben den Posten und zurück
      const s = abstand(f, p) > 2 ? 0 : i % 2 ? 4 : -4;
      n.kern.befehl({ art: 'geheZu', wer: ICH, ziel: [p.x + Math.cos(p.d) * s, p.y - Math.sin(p.d) * s] });
    }
    return;
  }
  if (knopf === 'setzen' && (i % 700 || f.auftrag)) return;
  if (knopf) n.tu(knopf);
};
const naechte = Math.ceil(NAECHTE / 2);
for (let i = 0; i < naechte; i++) {
  const posten = i % 21,
    n = nacht('levi', posten, i + 1),
    fertig = spiele(n, wach, 'morgen'),
    wo = `Levi, ${POSTEN[posten].name}, Nacht ${i + 1}`;
  pruefe(`${wo}: bis zum Morgen`, fertig, nenne(n));
  pruefe(`${wo}: dreimal gegrüßt`, arten(n, 'vorbei').filter((e) => e.wer === ICH && e.wie === 'gegruesst').length === GAENGE, arten(n, 'vorbei').filter((e) => e.wer === ICH)); // prettier-ignore
  pruefe(`${wo}: nie geweckt`, !arten(n, 'geweckt').some((e) => e.wer === ICH));
  pruefe(`${wo}: niemand hängt`, !n.haenger, n.haenger?.slice(0, 3));
  pruefe(`${wo}: in keiner Wand`, !n.wand, n.wand?.[0]);
}
// Wer nichts tut, schläft ein, wird geweckt und hört die anderen; auch danach geht die Nacht weiter.
for (const posten of NAECHTE < 20 ? [3] : [0, 3, 8, 14, 20]) {
  const n = nacht('levi', posten, 7 + posten),
    wo = `Levi, ${POSTEN[posten].name}, schläft`;
  const fertig = spiele(n, (m, i) => void (i % 20 || (m.lage.knopf === 'weiter' && m.tu('weiter'))), 'morgen', 2400);
  pruefe(`${wo}: bis zum Morgen`, fertig, nenne(n));
  const geweckt = arten(n, 'geweckt').filter((e) => e.wer === ICH);
  pruefe(`${wo}: eingeschlafen und geweckt`, geweckt.length > 0 && arten(n, 'schlaeft-ein').length > 0);
  const e = n.alle.findIndex((x) => x.art === 'geweckt' && x.wer === ICH),
    saetze = n.alle.slice(e).filter((x) => x.art === 'sagt').slice(0, 2).map((x) => x.satz); // prettier-ignore
  pruefe(`${wo}: Frage und Auskunft`, saetze.join() === 'frage,auskunft', saetze);
  pruefe(`${wo}: niemand hängt`, !n.haenger, n.haenger?.slice(0, 3));
}
// Die Folge lässt sich in jedem Augenblick überspringen.
for (const wann of ['schlaeft-ein', 'beginnt', 'geweckt', 'sagt']) {
  const n = nacht('levi', 8, 3);
  let bereit = false;
  const fertig = spiele(
    n,
    (m, i) => {
      if (i % 20 === 0 && m.lage.knopf === 'weiter') m.tu('weiter');
      const e = m.alle.at(-1);
      bereit ||= arten(m, 'schlaeft-ein').length > 0 && e.art === wann && (wann !== 'beginnt' || e.was === 'stab');
      if (bereit && !m.gesprungen) m.gesprungen = m.tu('ueberspringen') ?? true;
    },
    'vorbei',
    2000,
  );
  for (let i = 0; i < 10 && !arten(n, 'vorbei').some((e) => e.wer === ICH && e.wie === 'geweckt'); i++)
    spiele(n, (m, j) => void (j % 20 || (m.lage.knopf === 'weiter' && m.tu('weiter')) || (arten(m, 'schlaeft-ein').length && m.tu('ueberspringen'))), 'vorbei', 600); // prettier-ignore
  pruefe(`Überspringen bei ${wann}`, fertig && arten(n, 'vorbei').some((e) => e.wer === ICH && e.wie === 'geweckt'), nenne(n)); // prettier-ignore
  pruefe(
    `Überspringen bei ${wann}: er steht wieder`,
    !n.kern.zustand.figuren[ICH].tut,
    n.kern.zustand.figuren[ICH].tut,
  );
}
// Vom Tor Nikanor aus geht der Zug außen herum: Nachts sind die Tore der Asara zu.
{
  const n = nacht('isch', 3, 9);
  let innen = 0;
  spiele(
    n,
    (m, i) => {
      runde(false)(m, i);
      const f = m.kern.zustand.figuren.f1;
      if (m.kern.zustand.wache && f.x > 0 && f.x < 186 && f.y > 1 && f.y < 134) innen++;
    },
    'vorbei',
    100,
  );
  spiele(
    n,
    runde2(() => innen++),
    'vorbei',
    400,
  );
  pruefe('niemand geht durch die Asara', innen === 0, innen);
}
// Wach, aber sitzen geblieben; aufgestanden, aber stumm; fort vom Posten
for (const [was, wie] of [
  ['sitzt', 'geweckt'],
  ['steht', 'gestanden'],
  ['fort', 'leer'],
]) {
  const n = nacht('levi', 3, 5);
  spiele(n, () => {}, 'kommt', 200);
  if (was === 'sitzt') n.tu('setzen');
  if (was === 'fort') n.kern.befehl({ art: 'geheZu', wer: ICH, ziel: [POSTEN[3].x + 14, POSTEN[3].y + 12] });
  spiele(n, () => {}, 'vorbei', 200);
  const da = arten(n, 'vor-dir')[0]?.zeit,
    v = arten(n, 'vorbei').at(-1);
  pruefe(`${was}: ${wie}`, v?.wie === wie && v.wer === ICH, v);
  const schlag = arten(n, 'beginnt').find((e) => e.was === 'stab')?.zeit;
  if (was === 'sitzt') pruefe('Frist von 15 Sekunden', Math.abs(schlag - da - WARTET - PRUEFT) < 0.3, [da, schlag]);
  else pruefe(`${was}: kein Schlag`, schlag === undefined);
}
// Verbotenes wird abgelehnt
{
  const n = nacht('levi', 3, 1);
  n.schritt();
  for (const was of ['aufstehen', 'gruessen', 'weiter', 'nachsehen', 'wecken', 'zur-naechsten', 'unsinn', undefined]) {
    n.tu(was);
    pruefe(`Levi darf jetzt nicht »${was}«`, n.schritt().some((e) => e.art === 'abgelehnt')); // prettier-ignore
  }
}

// ---------- Isch Har HaBajit ----------
for (let i = 0; i < NAECHTE - naechte; i++) {
  const n = nacht('isch', i % 21, 1000 + i),
    fertig = spiele(n, runde(i % 5 > 0), 'runde', 2400),
    wo = `Isch Har HaBajit ab ${POSTEN[i % 21].name}, Nacht ${i + 1}`;
  pruefe(`${wo}: ganze Runde`, fertig, nenne(n));
  const besucht = new Set(arten(n, 'vorbei').map((e) => e.nr));
  pruefe(`${wo}: jede Wache einmal`, besucht.size === 21 && arten(n, 'vorbei').length === 21, besucht.size);
  pruefe(`${wo}: geweckt nur Schlafende`, arten(n, 'geweckt').length === arten(n, 'erkannt').length);
  pruefe(`${wo}: niemand hängt`, !n.haenger, n.haenger?.slice(0, 3));
  pruefe(`${wo}: in keiner Wand`, !n.wand, n.wand?.[0]);
}

// ---------- Wiederholbar, auch nach Speichern und Laden ----------
{
  const [a, b] = [nacht('levi', 5, 42), nacht('levi', 5, 42)];
  for (let i = 0; i < 2000; i++) {
    wach(a, i);
    a.schritt();
    wach(b, i);
    b.schritt();
    if (i === 900) b.kern.lade(JSON.parse(JSON.stringify(b.kern.zustand)));
  }
  pruefe('gleicher Verlauf', pruefsumme(a.kern.zustand) === pruefsumme(b.kern.zustand));
}
pruefe(
  'jeder Satz bekannt',
  ['gruss', 'frage', 'auskunft'].every((s) => SAETZE[s]?.he && SAETZE[s].de),
);
console.log(`Nachtwache: ${zahl} Prüfungen, ${fehler} Fehler, ${NAECHTE} Nächte`);
process.exit(fehler ? 1 : 0);
