// Räumlicher Klang für die Ansicht »Erleben«: Schritte bloßer Füße, Fackeln, Feuer, Tor, Stab, Nachtluft, im Dienst die Magrefa und die
// Trompeten.
// Alles wird berechnet (klaenge.js); es gibt keine Dateien, keine Musik und keine Stimmen.
import { erzeugeKlangwerk } from './klangwerk.js';
import { erzeugeRechner } from './rechner.js';

const TAKT = 80, // Millisekunden zwischen zwei Nachführungen
  MUSIK = 0.55; // so laut bleibt die Musik, solange Geräusche zu hören sind

/**
 * @param o.an Geräusche eingeschaltet
 * @param o.laut 0 … 1
 * @param o.musik (faktor) => void: macht die Musik leiser, etwa daempfe aus ui/musik.js; 1 = wieder wie eingestellt
 *
 * Vor starte() und ohne Web Audio merkt sich alles nur seinen Stand und bleibt still.
 * Orte in den Achsen des Projekts (x = Osten, y = Süden, z = Höhe in Ellen); hoerer: z ist die Höhe der Ohren.
 */
export function erzeugeTon({ an = true, laut = 0.8, musik = () => {} } = {}) {
  const Kontext = globalThis.AudioContext ?? globalThis.webkitAudioContext,
    quellen = new Map(),
    begrenzt = (w) => Math.max(0, Math.min(1, Number(w) || 0));
  let ctx = null,
    werk = null,
    rechner = null,
    uhr = 0, // Nachführung
    pause = 0, // Aussetzen, sobald es still ist
    vorbei = false,
    gedaempft = false,
    versucht = 0,
    ohr = [0, 0, 0, 0],
    umwelt = { nacht: 0, raum: 'berg' };
  laut = begrenzt(laut);

  /** Bringt Kontext, Uhr und Musik in den Zustand, der gelten soll. */
  function gleicheAb() {
    if (!werk) return;
    const soll = an && !vorbei && !document.hidden;
    clearTimeout(pause);
    if (soll) {
      wecke();
      uhr ||= setInterval(schlag, TAKT);
      werk.pegel(laut, 0.12);
    } else {
      clearInterval(uhr);
      uhr = 0;
      werk.pegel(0, 0.04);
      // Erst ausblenden, dann aussetzen: sonst knackt es. Ausgesetzt braucht der Ton keine Rechenzeit.
      pause = setTimeout(() => ctx?.[vorbei ? 'close' : 'suspend']().catch(() => {}), 350);
    }
    if (soll !== gedaempft) musik((gedaempft = soll) ? MUSIK : 1);
  }
  function wecke() {
    versucht = performance.now();
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
  }
  function schlag() {
    // Nach einem Anruf hält das iPhone den Ton an, ohne dass die Seite verborgen war.
    if (ctx.state !== 'running') return void (performance.now() - versucht > 2000 && wecke());
    werk.takt();
  }

  return {
    /** Beim ersten Tippen, Klicken oder Tastendruck aufrufen; weitere Aufrufe schaden nicht. */
    starte() {
      if (!Kontext || vorbei) return;
      if (!werk) {
        try {
          ctx = new Kontext({ latencyHint: 'interactive' });
          rechner = erzeugeRechner();
          werk = erzeugeKlangwerk(ctx, { rechne: rechner.rechne });
        } catch {
          return void (ctx = werk = null); // zu viele Kontexte oder kein Ausgabegerät: still weiter
        }
        werk.hoerer(...ohr);
        werk.umgebung(umwelt);
        for (const [id, q] of quellen) werk.quelle(id, q);
        document.addEventListener('visibilitychange', gleicheAb);
      }
      gleicheAb();
    },
    /** Jedes Bild; z = Höhe der Ohren, d = Blickrichtung */
    hoerer(x, y, z, d) {
      ohr = [x, y, z, d];
      werk?.hoerer(x, y, z, d);
    },
    /** Dauernde Quelle anlegen, versetzen oder mit null löschen: { art: 'fackel' | 'feuer', x, y, z, laut? } */
    quelle(id, was) {
      if (was) quellen.set(id, was);
      else quellen.delete(id);
      werk?.quelle(id, was);
    },
    /**
     * Ein Geräusch: 'schritt' | 'stab' | 'rad' | 'tor' | 'torauf' | 'hahn' | 'magrefa' | 'tekia' | 'tekiot' | 'schofar' mit { x, y, z, laut? }; Schritte kennen dazu tempo (Ellen je
     * Sekunde) und grund ('stein' | 'marmor' | 'erde'). Schritte kommen vom Boden, z ist also die Höhe der Füße.
     */
    einmal(art, wo) {
      if (an && !vorbei && ctx?.state === 'running' && !document.hidden) werk.einmal(art, wo);
    },
    /** Seltene Klänge vorab rechnen, damit sie im richtigen Augenblick da sind */
    halteBereit(art) {
      werk?.halteBereit(art);
    },
    /** Ist ein solcher Klang gerechnet, und darf er jetzt erklingen? */
    liegtBereit: (art) => ctx?.state === 'running' && !!werk?.liegtBereit(art),
    /** nacht 0 … 1: Wind und Grillen; raum: Name aus RAEUME (raum.js), bestimmt den Nachhall */
    umgebung(u) {
      umwelt = { ...umwelt, ...u };
      werk?.umgebung(umwelt);
    },
    an(ja) {
      an = !!ja;
      gleicheAb();
    },
    laut(wert) {
      laut = begrenzt(wert);
      gleicheAb();
    },
    ende() {
      if (vorbei) return;
      vorbei = true;
      if (werk) document.removeEventListener('visibilitychange', gleicheAb);
      rechner?.ende();
      gleicheAb();
      quellen.clear();
    },
    /** Für Prüfungen: Zustand des Kontexts, Zahl der Knoten und Stimmen */
    get stand() {
      return {
        zustand: ctx?.state ?? 'ohne',
        knoten: 0,
        dauernd: 0,
        einmalig: 0,
        quellen: quellen.size,
        ...werk?.stand,
      };
    },
  };
}
