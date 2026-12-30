// Was man auf dem Fahrplan sieht: das eigene Tier am Strick, die Semicha mit beiden Händen, Schechita, Blutdienst,
// Enthäuten, Tenufa, Haktara, Begleitopfer und am Ende das Mahl. Jede Szene hängt nur davon ab, bei welchem Punkt man ist
// und wie viele Sekunden man dort schon steht; was frühere Punkte hinterlassen haben (Blut am Altar, das Tier am Haken),
// bleibt zu sehen. Text und Quellen: daten/fahrplan.js. Die Zeichnungen am Altar kommen aus blutdienst.js.
//
// ANNAHME sind Zahl und Haltung der Helfenden, die Plätze außer den belegten und alles im Hof in Jerusalem.
import { ICH, platzFuer } from '../kern/rollen/fahrplan.js';
import { dienstart } from '../daten/fahrplan-regel.js';
import { DINGE, HOF, imHof } from '../kern/unterkunft.js';
import { tier3 } from '../scene/agenten.js';
import { human3 } from '../scene/figuren3d.js';
import { animal3 } from '../scene/stadt3d.js';
import {
  ECKEN,
  GLIEDER,
  HAKEN,
  HOERNER,
  HORNFOLGE,
  RESTORT,
  restguss,
  STAND,
  WEINORT,
  amBoden,
  amHaken,
  amRing,
  aufDerRampe,
  blickZu,
  fell,
  glied,
  guss,
  hornspur,
  liegend,
  rampenglieder,
  rest,
  rumpf,
  schnittblut,
  wandspur,
  wurfspur,
  wurfstrahl,
} from './blutdienst.js';
import { weinguss } from './blutlehre.js';
import { arme } from './haende.js';
import { aufWeg, laenge } from './handlung.js';
import { schulchan } from './bau.js';
import { ALTAR, ASARA, HOEHE, standhoehe } from './masse.js';
import { WASSER } from './stoffe.js';
import { zeichneGabe } from './opfergang-gaben.js';
import { zeichneMeinSiegel } from './siegel.js';
import { brot, krug, zeichneHof } from './unterkunft.js';

const K = 1.13,
  VORBEI = 1e3, // Sekunden eines Punktes, der schon hinter einem liegt
  OST = Math.PI / 2,
  WEST = -Math.PI / 2,
  NORD = Math.PI,
  KLEIN = 0.62, // ein Kind
  TIER = {
    cattle: ['rind', '#9a7650'],
    goat: ['ziege', '#7d6a52'],
    ram: ['widder', '#e6dcc6'],
    sheep: ['schaf', '#efe6d2'],
  },
  FEUER = HOEHE.kohanim + ALTAR.maaracha + 3.1,
  ID = 6100,
  // Haken und Tisch, an denen das eigene Tier enthäutet und zerlegt wird
  HAK = HAKEN(5),
  TISCH = [HAK.tisch[0] + 1.5, HAK.tisch[1] + 0.8, HOEHE.kohanim + 1.8];
const klemme = (v) => Math.max(0, Math.min(1, v));

/** Mehr als »so weit«: Schritte eines Trägers auf einem Weg, s in Ellen; am Ende bleibt er stehen. */
const unterwegs = (weg, s) => {
  const l = laenge(weg),
    [x, y, d] = aufWeg(weg, Math.min(l - 0.01, Math.max(0, s)));
  return { x, y, d, geht: s > 0 && s < l };
};

/** Merkt sich, wo das Tier am Strick gerade läuft; gehört nur zum Bild, nicht zum Kern. */
export function erzeugeOpfergang() {
  let leine = null,
    kind = null;

  /**
   * @param m Netz der bewegten Schicht
   * @param o.zustand Zustand des Kerns; o.punkte aus erzeugeFahrplan(); o.s Sekunden seit der Ankunft, −1 unterwegs
   * @param o.zeit Sekunden der Darstellung; o.kamera { auge, d, neige }; o.boden (x, y) => Höhe; o.nacht
   * @param o.mazza in den Tagen von Pessach; o.sukka in den sieben Tagen Sukkot
   */
  return function zeichne(m, { zustand, punkte, s, zeit, kamera, boden, nacht, mazza = false, sukka = false }) {
    const { opfer: name, art: gewaehlteArt, frau, nr, phase } = zustand.fahrplan,
      opfer = dienstart(name), // die Opfer der Pilger sind am Altar eine Ola oder Schelamim
      art = opfer === 'ascham' ? 'ram' : gewaehlteArt, // ein Widder (Wajikra 5:15)
      ich = zustand.figuren[ICH],
      gross = art === 'cattle',
      pessach = opfer === 'pessach',
      ganz = opfer === 'ola',
      schelamim = opfer === 'schelamim' || opfer === 'toda',
      vor = pessach ? 'p-' : '';
    const nummer = new Map(punkte.map((p, i) => [p.id, i]));
    /** Sekunden seit Beginn eines Punktes: −1 davor, VORBEI danach */
    const t = (id) => {
      const i = nummer.get(vor + id) ?? nummer.get(id);
      if (i === undefined) throw Error(`Punkt »${id}« fehlt im Fahrplan`);
      return phase === 'ende' || nr > i ? VORBEI : nr === i ? s : -1;
    };
    const bei = (id) => phase !== 'ende' && punkte[nr].id === (nummer.has(vor + id) ? vor + id : id);

    const steh = (id, x, y, { role = 'priest', z = standhoehe(x, y), geht = false, clip, k = 1, ...rest } = {}) =>
      human3(
        m,
        { id, role, barfuss: true, weich: 0.35, clip: clip ?? (geht ? (rest.prop ? 'Carry' : 'Walk') : rest.prop ? 'CarryIdle' : 'Idle'), frau: false, ...rest }, // prettier-ignore
        x,
        y,
        z,
        { moving: geht, working: !!clip && clip !== 'Idle' },
        K * k,
        zeit,
        clip === 'Sit',
      );
    const tier = (id, x, y, z, o = {}, was = art) => {
      const [modell, gewand] = TIER[was];
      if (!tier3(m, modell, x, y, z, o.k ?? 1, { gewand, id: 700 + id, clip: 'Idle', ...o }))
        animal3(m, was, x, y, z, zeit, 1.05);
    };

    if (opfer === 'mincha' || opfer === 'ken')
      return void zeichneGabe(m, { opfer, art, punkte, nr, t, bei, s, zeit, kamera, frau, nacht, ich, steh, tier });
    if (imHof(ich.y)) return void hof();
    const mitTier = pessach ? 'ohne-semicha' : 'positionieren';
    if (t(mitTier) < 0) amStrick();
    if (name === 'reija') mitKind();
    if (bei('r-tisch')) brotezeigen();
    if (pessach) pessachdienst();
    else dienst();

    // ---------- Der Hof in Jerusalem ----------
    function hof() {
      const abends = t(pessach ? 'transport' : 'berg-verlassen') >= 0;
      zeichneHof(m, {
        steh,
        zeit,
        nacht,
        seder: pessach || name === 'chagiga14',
        mazza,
        sukka,
        kinder: name === 'chagiga' || name === 'simcha',
        gross,
        nesachim: !abends && ['ola', 'schelamim', 'toda'].includes(opfer),
        brote: !abends && opfer === 'toda',
        lehrer: !abends,
        herd: !abends
          ? bei('p-chametz')
            ? 'chametz'
            : null
          : bei('notar')
            ? 'rest'
            : pessach
              ? t('zusammen') < 0
                ? 'spiess'
                : null
              : schelamim && t('lina') < 0
                ? 'topf'
                : null,
        mahl: abends && (schelamim || pessach) && t(pessach ? 'zusammen' : 'achila') >= 0 && t(pessach ? 'notar' : 'lina') < 0, // prettier-ignore
      });
      if (name === 'reija' && t('aufstieg') >= 0) mitKind();
      if (bei('r-gaeste')) gaeste();
      if (abends) return;
      // Bis man es an den Strick nimmt, steht das Tier im Gehege; nach der Wahl das gewählte ganz vorn.
      const { x, y } = DINGE.gehege,
        gewaehlt = t('tier') >= 0,
        geholt = pessach ? t('mumim') >= VORBEI : t(name === opfer ? 'beschaffen' : 'aufstieg') >= 0;
      (pessach
        ? ['sheep', 'goat', 'sheep']
        : opfer === 'ascham'
          ? ['ram', 'sheep', 'ram']
          : opfer === 'chatat'
            ? ['goat', 'sheep', 'goat']
            : ['sheep', 'cattle', 'goat']
      ).forEach(
        (was, i) => // prettier-ignore
        tier(10 + i, x + 0.4 - i * 1.1, y - 2.7 + i * 2.6, HOF.z, { dreh: i % 2 ? OST : 0.9, clip: i % 2 ? 'Graze' : 'Idle' }, was), // prettier-ignore
      );
      if (geholt) amStrick();
      else if (gewaehlt) tier(1, x + 2.7, y + 1.2, HOF.z, { dreh: OST });
    }
    /** Vor dem Hoftor stehen, die man einlädt: ein Levi, ein Fremder, eine Witwe und eine Waise (Devarim 16:14) */
    function gaeste() {
      [
        [187.2, 440.6, 'levi', false, 1],
        [189.2, 440.1, 'visitor', false, 1],
        [190.9, 440.7, 'visitor', true, 1],
        [190.2, 441.5, 'visitor', false, KLEIN],
      ].forEach(([x, y, role, w, k], i) => steh(ID + 40 + i, x, y, { role, frau: w, k, jung: k === KLEIN, z: HOF.z, dreh: Math.atan2(ich.x - x, ich.y - y) })); // prettier-ignore
    }
    /** Das Kind an der Hand: Bis zum Schlachtort geht es mit, dann wartet es im Hof Jisraels (Chagiga 1:1) */
    function mitKind() {
      if (t('schlachtort') >= 0 && t('hischtachawaja') < 0) {
        kind = null;
        return steh(ID + 45, 181.6, 72.6, { role: 'visitor', k: KLEIN, jung: true, dreh: WEST });
      }
      // links und einen Schritt voraus, damit man es sieht
      const [quer, voraus] = bei('aufstieg') ? [1.9, 3.7] : [1.7, 2.9],
        zx = ich.x + Math.cos(ich.d) * quer + Math.sin(ich.d) * voraus,
        zy = ich.y - Math.sin(ich.d) * quer + Math.cos(ich.d) * voraus;
      if (!kind || Math.hypot(kind.x - ich.x, kind.y - ich.y) > 9) kind = { x: zx, y: zy, d: ich.d, geht: 0 };
      const dx = zx - kind.x,
        dy = zy - kind.y,
        weit = Math.hypot(dx, dy);
      if (weit > 0.7) {
        kind.x += (dx * (weit - 0.7)) / weit;
        kind.y += (dy * (weit - 0.7)) / weit;
        kind.d = Math.atan2(dx, dy);
        kind.geht = zeit;
      }
      const laeuft = zeit - kind.geht < 0.25;
      steh(ID + 45, kind.x, kind.y, { role: 'visitor', k: KLEIN, jung: true, z: boden(kind.x, kind.y), dreh: laeuft ? kind.d : ich.d, geht: laeuft }); // prettier-ignore
    }
    /** Vier Kohanim tragen den goldenen Tisch aus dem Ulam und heben ihn hoch (Chagiga 26b) */
    function brotezeigen() {
      const u = Math.max(0, s),
        x = 102 + Math.min(1, u / 8) * 12,
        y = ASARA.mitte,
        hoch = 0.55 + klemme((u - 8.5) / 1.8) * 1.1,
        z = standhoehe(x, y);
      schulchan(m, x, y, z + hoch);
      for (const [i, [dx, dy]] of [
        [-1.15, -1.15],
        [1.15, -1.15],
        [-1.15, 1.15],
        [1.15, 1.15],
      ].entries())
        steh(ID + 30 + i, x + dx, y + dy, { dreh: OST, geht: u < 8, clip: u < 8 ? 'Carry' : 'CarryIdle' });
      steh(ID + 35, 116.2, y + 4.2, { dreh: OST + 0.5, clip: u > 9 ? 'Point' : 'Idle' });
    }
    /** Das Tier folgt am Strick: Es geht nach, sobald der Strick sich spannt. */
    function amStrick() {
      const lang = gross ? 2.9 : 2.1;
      if (!leine || Math.hypot(leine.x - ich.x, leine.y - ich.y) > 9)
        leine = { x: ich.x - Math.cos(ich.d) * lang * 0.8 + Math.sin(ich.d) * 1.1, y: ich.y + Math.sin(ich.d) * lang * 0.8 + Math.cos(ich.d) * 1.1, d: ich.d, geht: 0 }; // prettier-ignore
      const dx = ich.x - leine.x,
        dy = ich.y - leine.y,
        weit = Math.hypot(dx, dy);
      if (weit > lang) {
        const zug = (weit - lang) / weit;
        leine.x += dx * zug;
        leine.y += dy * zug;
        leine.d = Math.atan2(dx, dy);
        leine.geht = zeit;
      }
      const z = boden(leine.x, leine.y),
        h = z + (gross ? 1.9 : 1.15),
        kopf = [leine.x + Math.sin(leine.d) * (gross ? 1.35 : 0.8), leine.y + Math.cos(leine.d) * (gross ? 1.35 : 0.8)],
        hand = [ich.x - Math.cos(ich.d) * 0.35 + Math.sin(ich.d) * 0.3, ich.y + Math.sin(ich.d) * 0.35 + Math.cos(ich.d) * 0.3]; // prettier-ignore
      tier(1, leine.x, leine.y, z, { dreh: leine.d, clip: zeit - leine.geht < 0.25 ? 'Walk' : 'Idle' });
      let a = [kopf[0], h, kopf[1]];
      for (let i = 1; i <= 6; i++) {
        const u = i / 6,
          b = [kopf[0] + (hand[0] - kopf[0]) * u, h + (ich.z + 1.55 - h) * u - Math.sin(u * Math.PI) * 0.3, kopf[1] + (hand[1] - kopf[1]) * u]; // prettier-ignore
        m.beam(a, b, 0.025, '#a58a5c', 5);
        a = b;
      }
    }

    // ---------- Am Platz des Opfers ----------
    /** Vom Aufstellen bis zum Empfangen; auf = Punkt, an dem es aufgestellt wird, legt = an dem man es niederlegt */
    function amPlatz(auf, legt) {
      const [rx, ry] = platzFuer(opfer),
        lager = amRing([rx, ry]),
        tl = t(legt),
        ts = t('schechita'),
        tk = t('kabala'),
        kk = gross ? 1.2 : 0.95,
        z = HOEHE.kohanim,
        im = bei(legt) || bei('schechita') || bei('kabala');
      if (t(auf) < 0) return;
      const seitSchnitt = legt === 'schechita' ? ts - 5.5 : ts - 3; // erst liegt es, dann wird geschlachtet
      if (tl < 0) {
        // Es steht und schaut nach Westen; bei der Semicha drückt der, der sich aufstützt, den Kopf ein wenig nieder.
        tier(1, rx + (gross ? 0.55 : 0), ry, z, { dreh: WEST, k: gross ? 1.05 : 1 });
        for (const [i, q] of [
          [rx - 2.1, ry - 1.7, 0.7],
          [rx + 2.4, ry - 2.2, -0.8],
        ].entries())
          steh(ID + 1 + i, q[0], q[1], { dreh: q[2], prop: i ? undefined : 'misrak', clip: i ? 'Idle' : undefined });
        return;
      }
      if (t('hafschat') < (gross ? 6 : 0)) {
        const l = liegend(lager.lamm, tl / 2.2, seitSchnitt > 6);
        tier(1, l.x, l.y, l.z, { dreh: l.dreh, k: l.k * kk * 1.05, clip: l.clip, roll: l.roll });
      }
      if (seitSchnitt > 0) schnittblut(m, lager.hals, seitSchnitt / 6, seitSchnitt < 7 || (bei('kabala') && tk < 7));
      if (!im) return;
      steh(ID + 1, lager.schochet[0], lager.schochet[1], {
        dreh: lager.schochet[2],
        prop: 'messer',
        ...(bei('schechita') && seitSchnitt < 2.5 && seitSchnitt > -2.6 && { clip: 'Slaughter', seit: Math.max(0, seitSchnitt + 2.5) }), // prettier-ignore
      });
      lager.haelt.forEach(([x, y, d], i) => tl > 1.4 && steh(ID + 2 + i, x, y, { dreh: d, clip: 'Hold' }));
      const [ex, ey, ed] = lager.empfaengt;
      steh(ID, ex, ey, {
        dreh: ed,
        prop: seitSchnitt > 2 ? ['misrak', 'blut'] : 'misrak',
        ...((bei('schechita') || bei('kabala')) && { clip: 'Receive' }),
      });
    }
    /** Zwei Würfe an zwei Ecken, »zwei, die vier sind«, dann der Rest (Sewachim 5:4) */
    function wuerfe(tz) {
      ['nordost', 'suedwest'].forEach((e, i) => {
        const u = tz - i * 7,
          [x, y] = STAND[e],
          d = blickZu([x, y], ECKEN[e]);
        if (u >= 0 && u < 7) {
          steh(ID, x, y, { dreh: d, clip: 'Throw', seit: Math.min(2.6, Math.max(0, u - 1)), prop: ['misrak', 'blut'] });
          wurfstrahl(m, e, [x + Math.sin(d) * 1.15, y + Math.cos(d) * 1.15, HOEHE.kohanim + 2.45], (u - 1.88) / 0.42);
        }
        if (u > 2.2) wurfspur(m, e, (u - 2.2) / 1.6, tz > 60 ? 0.35 : u / 90, 5 + i);
      });
      ausguss(tz - 14);
    }
    /** Vier Hörner mit dem Finger, vom Umgang aus (Sewachim 5:3) */
    function hoerner(tz) {
      HORNFOLGE.forEach((e, i) => {
        const u = tz - i * 7,
          h = HOERNER[e],
          x = ECKEN[e].x - h.sx * 0.45,
          y = ECKEN[e].y - h.sy * 0.45;
        if (u >= 0 && u < 7) steh(ID, x, y, { z: ALTAR.z + ALTAR.sowew, clip: 'Smear', seit: u, prop: 'misrak_links', dreh: blickZu([x, y], h) }); // prettier-ignore
        if (u > 2.8) hornspur(m, e, (u - 2.8) / 1.8, 0.2);
      });
      ausguss(tz - 28);
    }
    function ausguss(u) {
      if (u < 0) return;
      const p = RESTORT.stand;
      if (u < 14) steh(ID, ...p, { clip: 'Pour', seit: Math.min(5, u), prop: u < 2.4 ? ['misrak', 'blut'] : 'misrak', dreh: blickZu(p, RESTORT) }); // prettier-ignore
      if (u > 1.8 && u < 3.6) restguss(m);
      if (u > 2) rest(m, (u - 2) / 2, 0.3);
    }
    function traegtBlut(th) {
      if (!bei('holacha') || th < 0) return;
      const chatat = opfer === 'chatat',
        weg = chatat
          ? [[169.4, 62], [169.4, 119], [161, 126.4], [153, 125.6], [153, 100]]
          : [schelamim ? [168.4, 92] : [166.4, 47], schelamim ? [168.4, 62] : [167, 52], STAND.nordost]; // prettier-ignore
      const w = unterwegs(weg, (th - 0.6) * (chatat ? 3 : 2));
      steh(ID, w.x, w.y, { dreh: w.d, geht: w.geht, prop: ['misrak', 'blut'] });
    }

    // ---------- Enthäuten und Zerlegen ----------
    /** Am Haken (Schaf, Ziege) oder am Boden (Rind); bis = bis zu diesem Punkt hängt das Fleisch */
    function zerlegen(bis) {
      const th = t('hafschat'),
        tn = pessach ? -1 : t('nituach'),
        weg = t(bis) >= 0;
      if (th < 0 || weg) return;
      const arbeitet = pessach ? ['haengen', 'hafschat', 'oeffnen', 'emurim'].some(bei) : ['hafschat', 'nituach', 'oeffnen', 'emurim', 'rechiza', 'anteile'].some(bei); // prettier-ignore
      if (gross) {
        const { x, y } = amRing(platzFuer(opfer)).lamm;
        if (th > 6) amBoden(m, x, y);
        if (arbeitet) [[x - 1.9, y + 0.2, OST], [x + 0.6, y - 2.9, 0.1]].forEach(([a, b, d], i) => steh(ID + 1 + i, a, b, { dreh: d, clip: 'Work' })); // prettier-ignore
        if (t('emurim') >= 0) glied(m, 'basach', x + 1.7, y + 1.5, HOEHE.kohanim, 1.3);
        if (bei('rechiza')) waschen(x + 2.6, y + 0.4, HOEHE.kohanim);
        return;
      }
      if (th > 7) fell(m, HAK);
      if (th > 7) rumpf(m, HAK, ganz && tn > 4);
      if (arbeitet) {
        steh(ID + 1, HAK.x - 1.9, 11, { dreh: OST + 0.4, clip: 'Work' });
        steh(ID + 2, HAK.x + 1.9, 11.3, { dreh: WEST - 0.4, clip: 'Work' });
      }
      const [x, y, z] = TISCH;
      if (t('emurim') >= 0) glied(m, 'basach', x + 0.9, y, z);
      if (pessach) return;
      if (ganz && tn > 4) ['glied_kopf', 'glied_huefte'].forEach((g, i) => glied(m, g, x - 1 + i * 0.95, y, z, 0.95));
      else if (schelamim && tn > 4) ['glied_brust', 'glied_beine'].forEach((g, i) => glied(m, g, x - 1 + i * 0.85, y, z)); // prettier-ignore
      if (opfer === 'toda' && t('anteile') >= 0) for (let i = 0; i < 4; i++) brot(m, x - 1.1 + i * 0.36, y - 0.55, z, i > 0); // prettier-ignore
      if (bei('rechiza')) {
        steh(ID + 3, x + 0.2, y - 2, { dreh: 0, clip: 'Work' });
        waschen(x + 0.2, y - 0.1, z);
      }
    }
    function waschen(x, y, z) {
      m.cylinder(x, y, z, 0.42, 0.22, '#c9ced2', 18, 0.6);
      m.ellipsoid(x, y, z + 0.19, 0.55, 0.55, 0.02, '#8fb9c4', 16, 3, WASSER);
      if (s % 5 < 3) guss(m, [x + 0.7, y + 0.2, z + 1.15], [x + 0.1, y, z + 0.2], '#a9cdd6', 0.045);
    }
    /** Salzen auf der Rampe, hinauftragen, ins Feuer werfen (Rambam, Maasse HaKorbanot 6:4) */
    function aufDenAltar(salzt, traegt, wirft, teile) {
      const ts = t(salzt),
        th = traegt ? t(traegt) : VORBEI,
        tw = t(wirft);
      if (ts < 0) return;
      const liegt = teile.filter((_, i) => (traegt ? th < i * 2.4 + 1 : tw < 1));
      rampenglieder(m, liegt, standhoehe, ts > 3);
      if (bei(salzt))
        teile.slice(0, 4).forEach((g, i) => {
          const [x, y] = aufDerRampe(g);
          steh(ID + 1 + i, x + (g % 2 ? 1.5 : -1.1), y + 0.3, { dreh: g % 2 ? WEST : OST, clip: 'Work' });
        });
      const aufstieg = [[146, 119], [148.6, 104], [151, 92], [151.9, 78]]; // prettier-ignore
      if (traegt && bei(traegt) && th >= 0)
        teile.forEach((g, i) => {
          const w = unterwegs(aufstieg, (th - i * 2.4 - 1) * 2.4);
          if (th > i * 2.4 + 1) steh(ID + 1 + i, w.x + (i % 2), w.y - (w.geht ? 0 : i * 1.1), { dreh: w.geht ? w.d : OST, geht: w.geht, prop: GLIEDER[g] }); // prettier-ignore
        });
      if (bei(wirft) && tw >= 0) {
        const lang = 3.6,
          i = Math.min(teile.length - 1, Math.floor(tw / lang)),
          u = tw - i * lang;
        if (tw < teile.length * lang + 2) steh(ID + 1 + i, 151.9, 78 - (i % 3) * 1.6, { dreh: OST, clip: 'Throw', seit: Math.min(2.6, u), prop: u < 1.2 ? GLIEDER[teile[i]] : undefined }); // prettier-ignore
      }
      teile.forEach((g, i) => {
        const u = tw - i * 3.6 - 1.4;
        if (u > 0 && u < 400) glied(m, GLIEDER[g], 155.4, 78 - (i % 3) * 1.6, FEUER, Math.max(0.3, 1 - u / 60), false);
      });
    }

    // ---------- Die fünf gewöhnlichen Opfer ----------
    function dienst() {
      if (bei('aussen') && ['ola', 'schelamim', 'toda'].includes(name)) siegel(); // am Fest hat man alles schon
      if (bei('pruefung') || bei('hekdesch')) {
        steh(ID + 5, 178.4, 53.6, { role: 'scholar', dreh: 0.7, clip: bei('pruefung') ? 'Work' : 'Idle' });
        steh(ID + 6, 180.6, 52.6, { role: 'scholar', dreh: 0.3 });
      }
      amPlatz('positionieren', 'techef');
      traegtBlut(t('holacha'));
      const tz = t('zerika');
      if (tz >= 0) opfer === 'chatat' ? hoerner(tz) : wuerfe(tz);
      zerlegen(ganz ? 'melicha' : 'priester');
      if (bei('aufstuetzen') || bei('widui') || (bei('schewach') && !frau)) semicha();
      if (bei('tenufa')) tenufa();
      aufDenAltar('melicha', 'holaa', 'haktara', ganz ? [0, 1, 2, 3, 4, 5] : [5]);
      if (['mincha', 'solet', 'schemen', 'mincha-salz'].some(bei)) mincha();
      if (bei('mincha-haktara') && s >= 0) {
        const w = unterwegs([[149, 116], [150.6, 100], [151.9, 77]], (s - 0.8) * 2.4), // prettier-ignore
          u = s - 15.6;
        steh(ID + 1, w.x, w.y, u > 0 ? { dreh: OST, clip: 'Throw', seit: Math.min(2.6, u), prop: u < 1.2 ? 'solet' : undefined } : { dreh: w.d, geht: w.geht, prop: 'solet' }); // prettier-ignore
        if (u > 1.4) glied(m, 'solet', 155.4, 77, FEUER, Math.max(0.25, 1 - u / 40), false);
      }
      if (bei('nisuch') && s >= 0) {
        const [px, py] = WEINORT.stand,
          u = Math.max(0, s - 2);
        steh(ID, px, py, { clip: 'Pour', seit: Math.min(5, u), prop: 'wein', dreh: blickZu([px, py], WEINORT) });
        if (u > 1.8 && u < 3.9) weinguss(m);
      }
      if (bei('priester') || bei('eigentuemer')) uebergabe();
    }
    /** Jochanan verkauft die Siegel, Achija gibt dafür Mehl, Öl und Wein (Schekalim 5:3–4): Deines liegt vorn. */
    function siegel() {
      if (s > 2) zeichneMeinSiegel(m, gross ? 0 : 2);
    }
    /** Beide Hände auf dem Kopf, mit ganzer Kraft (Rambam, Maasse HaKorbanot 3:13–14) */
    function semicha() {
      if (frau || s < 0) return;
      const [rx, ry] = platzFuer(opfer),
        kopf = gross ? [rx - 1.05, HOEHE.kohanim + 2.42, ry] : [rx - 0.82, HOEHE.kohanim + 1.66, ry + 0.12],
        u = bei('aufstuetzen') ? klemme((s - 0.8) / 1.6) : 1,
        w = u * u * (3 - 2 * u),
        druck = Math.sin(zeit * 1.3) * 0.02 * w;
      const hand = (seite) => [kopf[0] + (1 - w) * 0.9, kopf[1] + (1 - w) * 0.7 - druck, kopf[2] + seite * 0.13 + (1 - w) * (0.35 + seite * 0.2)]; // prettier-ignore
      arme(m, kamera, hand(1), hand(-1), frau);
    }
    /** Auf den Händen des Eigentümers, die des Kohen darunter: hin und her, auf und ab (Menachot 5:6; Rambam 9:7) */
    function tenufa() {
      const [x, y] = [173.4, 72],
        z = standhoehe(x, y);
      if (frau) {
        steh(ID, 170, 72, { clip: 'Tenufa', seit: Math.max(0, s) % 8, prop: 'glied_brust', dreh: OST });
        return;
      }
      if (s < 0) return;
      const u = Math.max(0, s - 1) % 8,
        hin = u < 4 ? Math.sin((u / 4) * 2 * Math.PI) * 0.42 : 0,
        auf = u >= 4 ? Math.sin(((u - 4) / 4) * 2 * Math.PI) * 0.42 : 0,
        px = x - 1.55 - Math.max(-0.3, hin),
        pz = z + 2.05 + auf;
      glied(m, 'basach', px, y, pz, 0.62);
      glied(m, 'glied_brust', px + 0.05, y + 0.52, pz + 0.02, 0.8);
      glied(m, 'glied_beine', px + 0.05, y - 0.55, pz + 0.02, 0.8);
      if (opfer === 'toda') for (let i = 0; i < 4; i++) brot(m, px - 0.36, y - 0.55 + i * 0.36, pz + 0.05, i > 0);
      m.box(px - 0.5, y - 0.95, pz - 0.06, 1, 1.9, 0.06, '#caa24c', 5);
      arme(m, kamera, [px + 0.25, pz - 0.09, y + 0.5], [px + 0.25, pz - 0.09, y - 0.5], frau);
      steh(ID, x - 2.95 - hin * 0.5, y, { dreh: OST, clip: 'Tenufa', seit: u });
    }
    /** Mehl, Öl, Salz; daneben steht der Wein bereit */
    function mincha() {
      const [x, y] = [131.4, 113.6],
        z = HOEHE.kohanim,
        h = z + 1.7,
        dran = (id) => t(id);
      m.box(x - 1.3, y - 0.8, h - 0.14, 2.6, 1.6, 0.14, '#e9e4d8', 0);
      for (const a of [-1.1, 0.9]) m.box(x + a, y - 0.6, z, 0.2, 1.2, 1.56, '#d9d2c2', 0);
      m.cylinder(x, y, h, 0.32, 0.22, '#e8b84a', 20, 0.5, 5);
      if (dran('solet') >= 0) m.ellipsoid(x, y, h + 0.2, 0.44, 0.44, 0.1 * klemme(dran('solet') / 4), dran('schemen') > 5 ? '#e8d49a' : '#f3ead0', 16, 6); // prettier-ignore
      krug(m, x - 0.85, y - 0.2, h, 0.62, '#e8b84a');
      krug(m, x + 0.9, y - 0.2, h, 0.72, '#e8b84a');
      m.cylinder(x + 0.55, y + 0.45, h, 0.12, 0.12, '#cfd4d8', 12, 0.18);
      m.ellipsoid(x + 0.55, y + 0.45, h + 0.12, 0.15, 0.15, 0.05, '#ffffff', 10, 4);
      steh(ID, x - 0.2, y - 2, { dreh: 0, clip: 'Work' });
      if (bei('solet') && s > 0.5 && s < 5) guss(m, [x - 0.1, y - 0.7, h + 1.1], [x, y, h + 0.2], '#f3ead0', 0.06);
      if (bei('schemen') && s > 1 && s < 5) guss(m, [x - 0.1, y - 0.7, h + 1.1], [x, y, h + 0.25], '#b7a53c', 0.045);
      if (dran('mincha-salz') > 1)
        for (let i = 0; i < 16; i++) m.ellipsoid(x - 0.3 + ((i * 0.37) % 0.6), y - 0.3 + ((i * 0.23) % 0.6), h + 0.31, 0.02, 0.02, 0.013, '#ffffff', 5, 3); // prettier-ignore
    }
    function uebergabe() {
      const gibt = bei('priester'),
        kohen = [166.6, 97],
        z = HOEHE.kohanim;
      const ware = ganz ? null : schelamim && gibt ? 'glied_brust' : 'glied_beine';
      // Erst liegt der Anteil zwischen beiden, dann hält ihn der Kohen; den Teil des Eigentümers bekommt man in einem Korb.
      steh(ID, ...kohen, { dreh: OST, prop: gibt && s > 2.5 ? (ware ?? undefined) : undefined, clip: gibt && s > 2.5 ? 'CarryIdle' : 'Idle' }); // prettier-ignore
      steh(ID + 1, 165, 99.6, { dreh: OST - 0.3 });
      if (ganz) fell(m, { x: kohen[0] + 0.2, y: kohen[1] - 0.6 });
      else if (gibt && s <= 2.5) glied(m, ware, kohen[0] + 1.6, kohen[1], z + 1.95);
      if (!gibt) {
        const [x, y] = [kohen[0] + 1.9, kohen[1] + 0.3];
        m.cylinder(x, y, z, 0.6, 0.75, '#a67c45', 18, 0.85);
        glied(m, 'glied_seiten', x, y, z + 0.66, 1.2);
        glied(m, 'glied_huefte', x, y + 0.25, z + 0.78, 1.1);
        if (opfer === 'toda') for (let i = 0; i < 12; i++) brot(m, x + 1.2 + (i % 3) * 0.55, y - 0.9 + Math.floor(i / 3) * 0.5, z + 0.02 + (i % 2) * 0.1, i > 2); // prettier-ignore
      }
    }

    // ---------- Korban Pessach: das eigene Lamm; Gruppen, Reihen und Hallel zeigt der Tageslauf (festlauf.js) ----------
    function pessachdienst() {
      amPlatz('ohne-semicha', 'schechita');
      const tj = t('schefichat');
      if (tj >= 0) {
        const [x, y] = [160.6, 57.3];
        if (bei('schefichat')) steh(ID, x, y, { dreh: 0, clip: 'Pour', seit: Math.min(5, tj), prop: tj < 2.4 ? ['misrak', 'blut'] : 'misrak' }); // prettier-ignore
        if (tj > 1.8 && tj < 3.6) guss(m, [x, y + 1.1, HOEHE.kohanim + 1.8], [x, ALTAR.y0 + 0.3, ALTAR.z + ALTAR.jesod + 0.4]); // prettier-ignore
        if (tj > 2.2) wandspur(m, x, (tj - 2.2) / 1.8);
      }
      const th = t('haengen');
      if (th >= 0 && t('hafschat') < 7) {
        const h = amHaken(HAK);
        tier(1, h.x, h.y, h.z, { dreh: h.dreh, k: h.k, clip: h.clip, neige: h.neige });
        if (t('hafschat') < 0) for (const [i, dx] of [-1.9, 1.9].entries()) steh(ID + 1 + i, HAK.x + dx, 11.1, { dreh: dx < 0 ? OST + 0.4 : WEST - 0.4, clip: 'Work' }); // prettier-ignore
      }
      zerlegen('auszug');
      aufDenAltar('salzen', null, 'haktara', [5]);
      if (bei('spuelen') && s >= 0) {
        // Das Wasser steigt über den Marmor und läuft wieder ab (Tosefta Pessachim 4:10).
        const h = HOEHE.kohanim + 0.02 + 0.2 * Math.sin(Math.min(1, s / 16) * Math.PI);
        if (s < 15.9) m.quad([130, h, 1], [130, h, 134], [173, h, 134], [173, h, 1], '#7fa9b4', WASSER, [0, 1, 0]);
        for (let i = 0; i < 5; i++) steh(ID + 1 + i, 142 + i * 6.4, 34 + (i % 2) * 9, { dreh: i, clip: 'Work' });
      }
    }
    if (!gross && !pessach && t('hafschat') >= 0 && t('hafschat') < 7) {
      const h = amHaken(HAK);
      tier(1, h.x, h.y, h.z, { dreh: h.dreh, k: h.k, clip: h.clip, neige: h.neige });
    }
  };
}
