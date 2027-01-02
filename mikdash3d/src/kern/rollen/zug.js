// Der Zug des Isch Har HaBajit: zwei Fackelträger gehen voraus, dahinter er selbst, von Wache zu Wache (Middot 1:2; Tamid
// 27b–28a). Dieselbe Rechnung für die Wache allein (wache.js) und für die gemeinsame im Netz (wachraum.js). Was sich der
// Zug merkt, steht in k.zustand.wache: naechster, phase, ab, ueber, ziele, gruesste, folgt, los.
import { POSTEN as ALLE } from '../../dienste/nachtwache.js';
import { ORTE } from '../../dienste/schema.js';
import { GEHEN, SCHRITT } from '../kern.js';

/** Die 21 Posten der Levi’im in der Reihenfolge der Runde */
export const POSTEN = ALLE.filter((p) => p.wer === 'levi').map((p) => ({ ...p, x: ORTE[p.ort].x, y: ORTE[p.ort].y }));
export const TRAEGER = ['f1', 'f2'];
/**
 * Der Parbar: Nur dort saß ein zweiter Levi beim Wächter, denn der Ort lag draußen und abseits (Tamid 27a). Raschi zu
 * Sewachim 55b: Die zwei standen an der kleinen Öffnung hinter dem Haus des Kapporet. Andere Meinungen im Dienstblatt.
 */
export const PARBAR = POSTEN.findIndex((p) => p.id === 'hinter-kapporet');
export const GESELL = 'gesell'; // der zur Gesellschaft dabeisitzt
const p0 = POSTEN[PARBAR];
/** Sein Platz, südlich neben dem Wächter und ihm zugewandt; Seite und Abstand sind Annahme */
export const DABEI = { x: p0.x, y: p0.y + 3.4, d: Math.PI };
export const HOERT = 24; // ab hier sieht ein Wächter die Fackeln kommen und steht auf
const VORAUS = 8; // weiter als das laufen die Fackelträger dem Aufseher nicht davon

/**
 * Das Haus, in dem gewacht wird. Ohne Angabe der Zweite Tempel; der dritte bringt seine eigenen Plätze mit
 * (kuenftig/wachorte.js).
 *   posten die 21 Posten der Runde · dabei Platz des zweiten Levi am Parbar
 *   ueber  Posten → Zwischenpunkte. Nachts sind die Tore der Asara verschlossen: Vom Tor Nikanor führt der Weg außen herum.
 */
export const ZWEITER = {
  posten: POSTEN,
  dabei: DABEI,
  ueber: new Map([[POSTEN.findIndex((p) => p.ort === 'asara-nordost'), [[348, 67.5], [347, -15]]]]), // prettier-ignore
};

export const rund = (v) => Math.round(v * 4096) / 4096;
export const weit = (a, b) => Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y));
export const zeigt = (k, f, ziel) => k.jetzt({ art: 'schau', wer: f.id, d: Math.atan2(ziel.x - f.x, ziel.y - f.y) });
export const frei = (k, x, y) => k.gelaende.frei?.(x, y) ?? [x, y];
const laenge = (weg) => weg.reduce((l, p, i) => l + (i ? weit({ x: p[0], y: p[1] }, { x: weg[i - 1][0], y: weg[i - 1][1] }) : 0), 0); // prettier-ignore
const wegZu = (k, von, nach) => k.wege?.weg([von.x, von.y], [nach.x, nach.y]) ?? [[von.x, von.y], [nach.x, nach.y]]; // prettier-ignore
/** Ellen von der Wache davor bis zu dieser */
export const strecke = (k, nr, { posten: P } = ZWEITER) => laenge(wegZu(k, P[(nr + P.length - 1) % P.length], P[nr]));

const NACHBARN = 60; // kürzere Zuwege beginnen eine Wache früher
/** Liegen die Posten dicht beieinander, besucht der Zug vorher sichtbar die Nachbarn: { nr, dazu } = erste Wache, Ellen von dort */
export function anlauf(k, posten, haus = ZWEITER) {
  let nr = posten,
    dazu = 0;
  for (let l = strecke(k, nr, haus); l + dazu < NACHBARN; l = strecke(k, nr, haus)) {
    dazu += l;
    nr = (nr + haus.posten.length - 1) % haus.posten.length;
  }
  return { nr, dazu };
}

/** Stelle auf einem Weg, von der aus noch `rest` Ellen bis zum Ende fehlen; mit Blickrichtung */
export function vorEnde(weg, rest) {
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
 * @param o.aufseher Kennung der Figur des Isch Har HaBajit
 * @param o.waechter (k, nr) => Figur, die auf dem Posten nr wacht
 * @param o.vonSelbst (k) => führt ihn das Programm? Sonst geht ihn ein Mensch, und die Träger warten auf ihn.
 * @param o.gefuehrt (k, id) => geht dieser Träger von selbst mit? Ein Mensch kann auch selbst gehen.
 * @param o.dabei (k, id) => rückt dieser Träger mit, wenn der Zug ein Stück überspringt?
 * @param o.haus Plätze des Hauses, siehe ZWEITER
 */
export function erzeugeZug({
  aufseher,
  waechter,
  vonSelbst,
  gefuehrt = () => true,
  dabei = () => true,
  haus: { posten: P, ueber: UEBER } = ZWEITER,
}) {
  const sekunden = (k) => (k.zustand.nr - k.zustand.wache.ab) * SCHRITT;
  /** Wo die drei vor einem Wächter stehen; sie kommen auf dem Weg `weg` */
  function plaetze(k, ziel, weg) {
    const vorn = vorEnde(weg, 4.4),
      hinten = vorEnde(weg, 4.2),
      [qx, qy] = [Math.cos(vorn.d), -Math.sin(vorn.d)];
    return [...[2.4, -2.4].map((s) => frei(k, vorn.x + qx * s, vorn.y + qy * s)), [hinten.x, hinten.y]];
  }
  /** Der Zug macht sich zur nächsten Wache auf. */
  function brichAuf(k, ueber = UEBER.get(k.zustand.wache.naechster) ?? []) {
    const w = k.zustand.wache;
    Object.assign(w, { phase: 'geht', ab: k.zustand.nr });
    w.gruesste = false;
    w.ueber = ueber.map((p) => [...p]);
    stecke(k);
    if (vonSelbst(k)) w.los = 24;
  }
  /** Das nächste Ziel des Zuges: ein Zwischenpunkt oder die Plätze vor dem Wächter */
  function stecke(k) {
    const w = k.zustand.wache,
      f = k.zustand.figuren,
      ziel = waechter(k, w.naechster),
      orte = w.ueber.length
        ? [-1, 1, 0].map((s) => frei(k, w.ueber[0][0] + s, w.ueber[0][1] + s))
        : plaetze(k, ziel, wegZu(k, f[aufseher], ziel));
    w.ziele = orte.map((o) => o.map(rund));
    TRAEGER.forEach((id, i) => {
      if (gefuehrt(k, id)) k.jetzt({ art: 'geheZu', wer: id, ziel: w.ziele[i], tempo: GEHEN });
    });
    if ((vonSelbst(k) && f[aufseher].auftrag) || w.folgt)
      k.jetzt({ art: 'geheZu', wer: aufseher, ziel: w.ziele[2], tempo: GEHEN });
  }
  /** Setzt den Zug auf den Weg zur nächsten Wache, `rest` Ellen davor. @returns wie weit es wirklich ist */
  function ruecke(k, rest) {
    const w = k.zustand.wache,
      f = k.zustand.figuren,
      ziel = waechter(k, w.naechster),
      ueber = UEBER.get(w.naechster) ?? [];
    let weg = [],
      von = P[(w.naechster + P.length - 1) % P.length];
    for (const p of [...ueber.map(([x, y]) => ({ x, y })), ziel]) {
      weg.push(...wegZu(k, von, p));
      von = p;
    }
    // Zwischenpunkte, die schon hinter ihm liegen, entfallen.
    const offen = ueber.filter(([x, y]) => laenge(weg.slice(weg.findIndex((p) => p[0] === x && p[1] === y))) < rest);
    [
      [TRAEGER[0], rest - 4, 0.9],
      [TRAEGER[1], rest - 4, -0.9],
      [aufseher, rest, 0],
    ].forEach(([id, r, s]) => {
      if (id !== aufseher && !dabei(k, id)) return;
      const p = vorEnde(weg, Math.max(5, r)),
        [x, y] = frei(k, p.x + Math.cos(p.d) * s, p.y - Math.sin(p.d) * s);
      Object.assign(f[id], { x: rund(x), y: rund(y), z: rund(k.gelaende.boden(x, y)), vx: 0, vy: 0 });
      Object.assign(f[id], { d: rund(p.d), auftrag: null });
    });
    brichAuf(k, offen);
    return Math.min(rest, laenge(weg));
  }
  /** Die Träger gehen voran, aber nicht davon; bleibt einer hängen, sucht er neu. */
  function fuehreZug(k) {
    const w = k.zustand.wache,
      f = k.zustand.figuren,
      ich = f[aufseher],
      selbst = vonSelbst(k),
      blicke = (t, ziel) => t.steuert === 'programm' && zeigt(k, t, ziel); // ein Mensch schaut, wohin er will
    // Am Zwischenpunkt, oder wer den Weg abgekürzt hat und schon beim Wächter steht
    const dort = w.ueber.length && weit(ich, waechter(k, w.naechster)) < HOERT;
    if (dort || (w.ueber.length && weit(ich, { x: w.ueber[0][0], y: w.ueber[0][1] }) < VORAUS)) {
      w.ueber = dort ? [] : w.ueber.slice(1);
      stecke(k);
    }
    TRAEGER.forEach((id, i) => {
      if (!gefuehrt(k, id)) return;
      const t = f[id],
        ziel = { x: w.ziele[i][0], y: w.ziele[i][1] };
      const fehlt = weit(t, ziel);
      // Steht jemand auf seinem Platz, bleibt er daneben stehen.
      if (fehlt < 3 && t.auftrag?.stockt > 8) k.jetzt({ art: 'halt', wer: id });
      if (fehlt < 3 && !t.auftrag) return void blicke(t, w.ueber.length ? ich : waechter(k, w.naechster));
      if (fehlt < 0.8) return;
      const davon = !selbst && weit(t, ich) > VORAUS && weit(t, ziel) < weit(ich, ziel);
      if (davon) {
        if (t.auftrag) k.jetzt({ art: 'halt', wer: id });
        blicke(t, ich);
      } else if (!t.auftrag && (!davon || weit(t, ich) < VORAUS - 2))
        // Der Spieler geht vielleicht zügig; dann eilen sie mit.
        k.jetzt({ art: 'geheZu', wer: id, ziel: w.ziele[i], tempo: selbst ? GEHEN : 4.4 });
    });
    if (ich.auftrag?.art === 'gehe') w.folgt = false; // wer selbst geht, führt wieder selbst
    if ((selbst || w.folgt) && !ich.auftrag && sekunden(k) * 20 > w.los) {
      const ziel = { x: w.ziele[2][0], y: w.ziele[2][1] };
      if (weit(ich, ziel) > 0.8) k.jetzt({ art: 'geheZu', wer: aufseher, ziel: w.ziele[2], tempo: GEHEN });
    }
  }
  return { brichAuf, ruecke, fuehre: fuehreZug };
}
