// »Dienst folgen«: Der Tag läuft nach der Uhr, und man steht immer dort, wo eben gedient wird. Der Kasten unten sagt, was geschieht, wer
// Dienst hat und was als Nächstes kommt; ein Knopf führt in die Rolle. Plätze und Worte kommen aus tagesfolge.js.
import { neu, schreibe } from '../betrachten/hilfen.js';
import { dienstname } from '../betrachten/szene.js';
import { erzeugeAufgabe } from '../erleben/aufgabe.js';
import { NACH_UHR, events, hh, modal, plan, sim } from '../../simulation/engine.js';
import { hebDateDe } from '../../simulation/kalender.js';
import { mitlaufend } from '../../simulation/zeit.js';
import { nachHaus, nachWelt } from '../../kuenftig/jecheskel.js';
import { folgeVon, phaseVon } from './tagesfolge.js';

const WARTEN = 5000, // so lange bleibt das Bild stehen, ehe eine Pause übersprungen wird
  RUNDE = 6; // so viele Wachen besucht man mit dem Isch, ehe der nächste Dienst beginnt
/** Am Schabbat tut die scheidende Wache noch das Tamid des Morgens und den Mussaf, die kommende legt das Brot auf (Sukka 56b) */
const wechsel = () => events.find((e) => /^Lechem HaPanim/.test(e.title))?.h ?? 13;
/** Wer heute dient: die Wache, ihr Vaterhaus, am Schabbat auch der Wechsel */
export function wache() {
  const m = plan.mishmar;
  if (m.regel) return 'Alle vierundzwanzig Wachen dienen gemeinsam (Fest)';
  if (m.shabbatWechsel)
    return sim.h < wechsel()
      ? `Wache ${m.prevTr}; heute löst ${m.tr} sie ab`
      : `Wache ${m.tr}; sie hat heute ${m.prevTr} abgelöst`;
  return `Wache ${m.tr}${m.beitAv ? ` · Vaterhaus ${m.beitAv}` : ''}`;
}
const sicher = (s) => String(s ?? '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
/** Die ganze Ordnung des Tages in einem Fenster */
export function tagesordnung(jetzt) {
  const { fest, shir, items } = plan;
  modal(
    `Ordnung des Tages · ${hebDateDe(sim.iso)}`,
    `<p><b>${sicher(wache())}</b>${fest.labels?.length ? ` · ${sicher(fest.labels.join(', '))}` : ''}</p>
    <ol>${events.map((e, i) => `<li${i === jetzt ? ' aria-current="time"' : ''}><b>${hh(e.h)}</b> ${sicher(dienstname(e))} <small>${sicher(folgeVon(e)?.phasen[0].quelle ?? e.source)}</small></li>`).join('')}</ol>
    <h3>Was heute dargebracht wird</h3>
    <ul>${items.map((q) => `<li>${sicher(q.titel)} <small>${sicher(q.mekor)}</small></li>`).join('')}</ul>
    ${shir ? `<p>Das Lied des Tages: Psalm ${sicher(shir.psalm)} (Tamid 7:4)</p>` : ''}
    <p>Die Uhrzeiten folgen dem Sonnenstand in Jerusalem; die Mischna nennt die Reihenfolge, nicht die Minute.</p>`, // prettier-ignore
  );
}

/**
 * @param o.woIsch () => { x, y, d } | null: wo der Isch Har HaBajit eben geht
 * @param o.springe (i) => void: stellt die Uhr auf den Dienst i der Tagesliste; i = events.length ist der nächste Morgen
 * @param o.vor (sek) => void: stellt die Uhr um sek Sekunden vor
 * @param o.ruhe () => boolean: Ruht heute das Feuer (Schabbat, Jom Kippur)?
 * @param o.rolle (e) => Name der Rolle, in der man bei diesem Dienst mittut, oder null; mittun(i) => void beginnt sie
 * @param o.ueberspringt () => boolean: Werden Pausen zwischen den Diensten übersprungen?
 * @param o.beende () => void
 */
export function erzeugeBegleiter({
  eltern,
  szene,
  ruhig,
  woIsch,
  springe,
  vor,
  ruhe,
  rolle,
  mittun,
  ueberspringt,
  beende,
}) {
  const titel = neu('b', 'er-fp-titel'),
    zahl = neu('span', 'er-fp-zahl'),
    zeile = neu('small', 'e3-wache'),
    balken = neu('i', 'er-fp-balken'),
    kopf = neu('button', 'er-fp-kopf', neu('span', 'e3-kopf', titel, zeile), zahl, balken);
  kopf.setAttribute('aria-haspopup', 'dialog');
  kopf.onclick = () => tagesordnung(nummer);
  const aufgabe = erzeugeAufgabe({ eltern, kopf, tue: (was) => befehle[was]() });
  let nummer = -1,
    steht = '', // Kennung des Platzes, auf den man zuletzt gestellt wurde
    ort = null, // dieser Platz in der Landschaft
    frei = false, // man ist selbst losgegangen
    mit = false, // man geht mit dem Isch
    fertigSeit = null,
    besucht = new Set(), // Wachen, bei denen man mit dem Isch war
    weg = false;
  const befehle = {
    weiter,
    hin: () => ((frei = false), (steht = ''), zeige()),
    mittun: () => mittun(nummer),
    ende: () => beende(),
  };
  function weiter() {
    frei = false;
    fertigSeit = null;
    besucht.clear();
    springe(nummer + 1);
  }
  /** Was der Isch eben tut (Middot 1:2); am Schabbat trägt niemand Feuer */
  function nachts(p) {
    const q = woIsch();
    if (!q) return p;
    if (!q.geht) {
      besucht.add(q.bei);
      return { ...p, text: '»Friede mit dir, Isch Har HaBajit!« Jede Wache steht auf, wenn er kommt. Wer nicht grüßt, der schläft.', quelle: 'Middot 1:2' }; // prettier-ignore
    }
    const text = ruhe()
      ? 'Heute trägt niemand eine Fackel; die Lampen brennen seit dem Vorabend. Der Isch geht zur nächsten Wache.'
      : 'Mit brennenden Fackeln vor sich geht der Isch Har HaBajit zur nächsten Wache.';
    return { ...p, text, quelle: ruhe() ? 'Middot 1:2; Rambam, Beit HaBechira 8:12' : 'Middot 1:2', weg: q.noch };
  }
  function stelle({ x, y, w, neigung, oben }) {
    const [wx, wy] = nachWelt(x, y);
    ort = { x: wx, y: wy };
    szene.zeige({ fuss: { x: wx, y: wy, w, neigung, oben } }, true);
  }
  /** Mit dem Isch: drei Schritte hinter den beiden Fackeln; umsehen darf man sich */
  let blick = null;
  function begleite() {
    const p = mit && !frei && woIsch();
    if (!p) return;
    // Drei Schritte zurück; steht dort eine Mauer, rückt man näher
    const hinter = (weit) => nachWelt(p.x - Math.sin(p.d) * weit + Math.cos(p.d) * 2, p.y - Math.cos(p.d) * weit - Math.sin(p.d) * 2), // prettier-ignore
      [x, y] = [9, 6, 4].map(hinter).find((o) => szene.frei(...o)) ?? hinter(4),
      g = szene.geher,
      w = Math.PI - p.d,
      fern = Math.hypot(g.x - x, g.y - y) > 30;
    if (fern || !szene.stand.zuFuss) szene.zeige({ fuss: { x, y, w, neigung: -0.06 } }, true);
    else {
      // Ecken nimmt er scharf, der Blick folgt ihm sanft
      const k = ruhig ? 1 : 0.06;
      g.x += (x - g.x) * k;
      g.y += (y - g.y) * k;
      const dreh = Math.atan2(Math.sin(w - blick), Math.cos(w - blick));
      g.w += dreh * k;
      blick += dreh * k;
      return;
    }
    blick = w;
  }
  function zeige() {
    if (weg) return;
    nummer = Math.max(
      0,
      events.findLastIndex((e) => e.h <= sim.h + 1e-6),
    );
    const e = events[nummer],
      danach = events[nummer + 1],
      sek = (sim.h - e.h) * 3600,
      phase = phaseVon(e, sek),
      p = phase?.platz.mit ? nachts(phase) : phase,
      kennung = `${sim.iso}|${nummer}|${p?.nr}`,
      name = rolle(e);
    if (p && kennung !== steht && !frei) {
      const erster = !steht;
      steht = kennung;
      mit = !!p.platz.mit;
      if (!mit) {
        const [x, y] = nachHaus(szene.geher.x, szene.geher.y);
        if (erster || ruhig || Math.hypot(x - p.platz.x, y - p.platz.y) < 0.5) stelle(p.platz);
        else {
          ort = null;
          aufgabe.blende(() => !weg && stelle(p.platz), 0.3);
        }
      } else ort = null;
    }
    // Wer losgeht, sieht sich selbst um, bis er zurückkehrt oder der nächste Dienst beginnt
    if (ort && !frei && Math.hypot(szene.geher.x - ort.x, szene.geher.y - ort.y) > 1.5) frei = true;
    const eben = sim.speed >= NACH_UHR && sim.running,
      genug = besucht.size >= RUNDE,
      pause = p?.vorbei && danach,
      lang = p?.weg > 16; // ein langer Weg des Isch am Rand des Berges
    if ((pause || genug || lang) && !frei && eben && ueberspringt() && !mitlaufend()) {
      fertigSeit ??= performance.now();
      if (performance.now() - fertigSeit > WARTEN) {
        fertigSeit = null;
        if (pause || genug) weiter();
        else vor(p.weg - 10);
      }
    } else fertigSeit = null;
    schreibe(titel, dienstname(e));
    schreibe(zeile, wache());
    schreibe(zahl, hh(sim.h));
    balken.style.transform = `scaleX(${Math.min(1, sek / 3600 / ((danach?.h ?? 24) - e.h)).toFixed(3)})`;
    aufgabe.zeige({
      lage: frei ? 'frei' : pause ? 'pause' : 'dienst',
      text: pause ? `Dieser Dienst ist getan; im Hof geht die Arbeit weiter. Um ${hh(danach.h)}: ${dienstname(danach)}.` : (p?.text ?? dienstname(e)), // prettier-ignore
      quelle: pause ? '' : (p?.quelle ?? e.source),
      knopf: frei ? 'hin' : 'weiter',
      aufschrift: frei ? 'Zurück zum Dienst' : 'Zum nächsten Dienst',
      zweiter: name ? 'mittun' : 'ende',
      zweiteAufschrift: name ? 'Selbst mittun' : 'Beenden',
      zweiterLeise: true,
      leise: !pause && !frei,
      frist: fertigSeit ? Math.max(0, 1 - (performance.now() - fertigSeit) / WARTEN) : null,
    });
  }
  return {
    zeige,
    bild: begleite,
    /** Er will selbst gehen: Dann bleibt der Isch nicht an ihm hängen */
    geht() {
      if (mit) frei = true;
    },
    get lage() {
      return { nummer, steht, frei, mit };
    },
    entferne() {
      weg = true;
      aufgabe.entferne();
    },
  };
}
