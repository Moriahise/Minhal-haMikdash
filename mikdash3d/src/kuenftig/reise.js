// Unterwegs in Jerusalem, der Hebe und im ganzen Land: führt den Reisenden Etappe für Etappe ans Ziel oder lässt ihn selbst
// fahren. Wege und Ziele rechnen hebewege.js und landwege.js; hier stehen Zeit, Tempo, Neigung und das eigene Gefährt im Bild.
import * as THREE from 'three';
import { ELLE, HALB } from './masse.js';
import { stand } from './hebe.js';
import { GEFAEHRT } from './fahrzeugform.js';
import { MITTEL, dauer, fahrbar, kilometer, raffung, raffungen } from './hebewege.js';

const { sin, cos, min, max, abs, PI, atan, hypot } = Math;
const dreh = (a, b) => ((((b - a + PI) % (2 * PI)) + 2 * PI) % (2 * PI)) - PI;
/** Was die Reise von ihrer Welt wissen muss; die Welt des Landes gibt dasselbe aus landwege.js (szene.js) */
/** Augenhöhe zu Fuß, in Ellen */
export const AUGE = 3.5;
const IN_DER_HEBE = {
  belag: (x, y) => stand(x, y) + (max(abs(x), abs(y)) < HALB ? 0.12 : 0.3),
  fahrbar,
  raffungen,
  raffung,
  dauer: (e) => dauer(e.bahn.l, e.mittel),
  /** So schnell fährt man hier selbst */
  tempo: (mittel, x, y) => (mittel === 'auto' && max(abs(x), abs(y)) < HALB ? 28 : MITTEL[mittel].v),
  /** Nullpunkt der Szene; Wege und Ziele zählen immer vom selben Ort aus */
  ursprung: [0, 0],
};

/** gruppe = Szene; geher und blick werden geführt */
export function erzeugeReise({ gruppe, stoff, merke, radform, geher, blick, umwelt = IN_DER_HEBE }) {
  const { belag, ursprung: U } = umwelt,
    blech = merke(stoff({ side: THREE.DoubleSide })),
    gebaut = {};
  // Der Schatten unter dem Gefährt: Die Sonne rechnet ihren nur ab und zu neu, das wäre bei der Fahrt zu spät
  const schatten = new THREE.Mesh(
    merke(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2)),
    merke(new THREE.MeshBasicMaterial({ color: '#0e1410', transparent: true, opacity: 0.34, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })), // prettier-ignore
  );
  schatten.visible = schatten.frustumCulled = false;
  schatten.renderOrder = 1;
  gruppe.add(schatten);
  let R = null; // die laufende Reise
  function gefaehrt(mittel) {
    if (gebaut[mittel]) return gebaut[mittel];
    const g = GEFAEHRT[mittel](radform),
      netz = (form) => {
        const n = new THREE.Mesh(merke(form), blech);
        n.receiveShadow = true;
        n.frustumCulled = n.visible = false;
        gruppe.add(n);
        return n;
      };
    return (gebaut[mittel] = { ...g, teile: g.teile.map((t) => ({ ...t, netz: netz(t.form) })), selbst: g.selbst && netz(g.selbst) }); // prettier-ignore
  }
  const etappe = () => R?.etappen?.[R.n];
  const verstecke = () => {
    schatten.visible = false;
    for (const g of Object.values(gebaut)) for (const n of [...g.teile.map((t) => t.netz), g.selbst]) if (n) n.visible = false; // prettier-ignore
  };
  /** Wo ein Teil des Gefährts steht, dessen Mitte hinten Ellen hinter der des ersten liegt */
  function lage(hinten = 0) {
    const g = gebaut[R.mittel],
      a = g.lang / 2,
      E = etappe(),
      [v, h] = E
        ? [E.bahn.ort(min(E.bahn.l, R.s - hinten + a)), E.bahn.ort(max(0, R.s - hinten - a))]
        : [a, -a].map((q) => ({ x: R.x + sin(R.w) * q, y: R.y - cos(R.w) * q }));
    if (hypot(v.x - h.x, v.y - h.y) < 0.5) {
      // Am Anfang steht der letzte Wagen noch nicht auf der Linie
      const o = E.bahn.ort(max(a, R.s));
      Object.assign(h, { x: v.x - sin(o.w) * 2 * a, y: v.y + cos(o.w) * 2 * a, h: v.h });
    }
    const [hv, hh] = [v, h].map((q) => q.h ?? belag(q.x, q.y));
    return { x: (v.x + h.x) / 2, y: (v.y + h.y) / 2, h: (hv + hh) / 2, w: Math.atan2(v.x - h.x, -(v.y - h.y)), steil: atan((hv - hh) / max(0.5, hypot(v.x - h.x, v.y - h.y))) }; // prettier-ignore
  }
  const Q = new THREE.Quaternion(),
    OBEN = new THREE.Vector3(0, 1, 0),
    QUER = new THREE.Vector3(0, 0, 1);
  function stelle(netz, p, verkehrt) {
    netz.position.set(p.x - U[0], p.h, p.y - U[1]);
    netz.quaternion.setFromAxisAngle(OBEN, PI / 2 - p.w + (verkehrt ? PI : 0)).multiply(Q.setFromAxisAngle(QUER, verkehrt ? -p.steil : p.steil)); // prettier-ignore
  }
  /** Kamera und Bild nachführen; hart = Blick neu ausrichten */
  function zeige(hart) {
    verstecke();
    if (R.mittel === 'fuss') {
      const o = etappe().bahn.ort(R.s);
      Object.assign(geher, { x: o.x - U[0], y: o.y - U[1], sitz: o.h == null ? null : { h: o.h + AUGE } });
      if (hart) Object.assign(geher, { w: o.w, neigung: 0.02 });
      else geher.w += dreh(R.w, o.w);
      R.w = o.w;
      return;
    }
    const g = gefaehrt(R.mittel),
      p = lage(),
      [sx, sy, sh] = g.sitz,
      [vx, vy] = [sin(p.w), -cos(p.w)], // nach vorn; rechts davon (−vy, vx)
      dw = hart ? 0 : dreh(R.blickw, p.w);
    for (const t of g.teile) {
      t.netz.visible = !(t.innen && R.aussen);
      stelle(t.netz, t.von ? lage(t.von) : p, t.verkehrt);
    }
    if (g.selbst) {
      g.selbst.visible = R.aussen;
      stelle(g.selbst, p);
    }
    if (R.aussen && R.mittel !== 'bahn') {
      const [l, b] = g.umriss;
      stelle(schatten, { ...p, h: p.h + 0.03, x: p.x - 0.5, y: p.y - 0.4 });
      schatten.scale.set(l, 1, b);
      schatten.visible = true;
    }
    const [c, s] = [cos(p.steil), sin(p.steil)],
      l = sx * c - sh * s;
    Object.assign(geher, {
      x: p.x + vx * l - vy * sy - U[0],
      y: p.y + vy * l + vx * sy - U[1],
      sitz: { h: p.h + sx * s + sh * c },
    });
    if (hart) Object.assign(geher, { w: p.w, neigung: p.steil - 0.03 });
    else {
      geher.w += dw;
      geher.neigung = max(-1.2, min(1.2, geher.neigung + (p.steil - R.steil) * cos(dreh(p.w, geher.w))));
    }
    if (R.aussen) {
      Object.assign(blick, { x: p.x - U[0], y: p.y - U[1], h: p.h + 3 });
      if (hart) Object.assign(blick, { d: g.weit, az: p.w + 0.5, el: 0.3 });
      else blick.az += dw;
    }
    Object.assign(R, { blickw: p.w, steil: p.steil });
  }
  function neueEtappe() {
    const E = etappe();
    Object.assign(R, { mittel: E.mittel, s: 0, v: 0, halte: [...(E.halte ?? [])], pause: 0, halt: null });
    if (E.mittel === 'fuss') R.aussen = false;
    R.raff = R.fest ?? umwelt.raffung(R.gesamt, E.mittel);
    if (!umwelt.raffungen(E.mittel).includes(R.raff)) R.raff = umwelt.raffungen(E.mittel).at(-1);
    zeige(true);
  }
  /** true, wenn man am Ende ist */
  function fahre(dt) {
    const E = etappe();
    if (R.pause > 0) {
      R.pause -= dt;
      if (R.pause > 0) return false;
      if (R.raus) return true;
      R.halt = null;
    }
    let zeit = dt * R.raff;
    while (zeit > 0) {
      const d = min(0.5, zeit),
        naechst = R.halte[0],
        bis = naechst ? naechst.s : E.bahn.l;
      zeit -= d;
      R.v = max(1, min(R.v + (R.mittel === 'fuss' ? 9 : 4) * d, E.bahn.tempo(R.s, bis)));
      R.s = min(bis, R.s + R.v * d);
      if (bis - R.s > 0.4) continue;
      R.v = 0;
      if (naechst) {
        R.halte.shift();
        Object.assign(R, { halt: naechst.name, pause: 2.2 });
        break;
      }
      if (R.n === R.etappen.length - 1) return true;
      R.n++;
      neueEtappe();
      return false;
    }
    zeige(false);
    return false;
  }
  function lenke(dt) {
    const ziel = geher.vor > 0 ? umwelt.tempo(R.mittel, R.x, R.y) : geher.vor < 0 ? -7 : 0,
      kraft = geher.vor ? (R.mittel === 'rad' ? 5 : 9) : R.mittel === 'rad' ? 4 : 12;
    R.v += max(-kraft * dt * (ziel < R.v && R.v > 0 ? 1.8 : 1), min(kraft * dt, ziel - R.v));
    if (!geher.vor && abs(R.v) < 0.3) R.v = 0;
    const rate = (R.mittel === 'rad' ? 1.5 : 1.3) / (1 + abs(R.v) / (R.mittel === 'rad' ? 18 : 22));
    R.w += geher.seit * rate * dt * Math.sign(R.v) * min(1, abs(R.v) / 4);
    let weit = R.v * dt * R.raff;
    const vor = Math.sign(weit) || 1,
      nase = gefaehrt(R.mittel).lang / 2 + 1;
    R.gehemmt = max(0, R.gehemmt - dt);
    while (abs(weit) > 1e-4) {
      const l = min(1, abs(weit)) * vor;
      weit -= l;
      // Am Rand lenkt es von selbst zurück; geht es gar nicht weiter, bleibt es stehen
      let gut = null;
      for (const a of [0, 0.06, -0.06, 0.15, -0.15, 0.35, -0.35, 0.7, -0.7]) {
        const w = R.w + a * vor,
          [x, y] = [R.x + sin(w) * l, R.y - cos(w) * l];
        if (
          umwelt.fahrbar(x, y, R.x, R.y, R.mittel) &&
          umwelt.fahrbar(x + sin(w) * nase * vor, y - cos(w) * nase * vor, x, y, R.mittel)
        ) {
          gut = [x, y, w];
          if (a) R.v *= 1 - 0.02 * abs(l);
          break;
        }
      }
      if (!gut) {
        Object.assign(R, { v: 0, gehemmt: 2.5 });
        break;
      }
      [R.x, R.y, R.w] = gut;
    }
    // Beim Fahren kehrt der Blick langsam nach vorn zurück
    const k = min(1, dt * 1.2 * min(1, abs(R.v) / 6));
    geher.w -= dreh(R.blickw ?? R.w, geher.w) * k;
    zeige(false);
    return false;
  }
  return {
    get laeuft() {
      return !!R;
    },
    /** So schnell zieht das Land vorüber, in Ellen je Sekunde */
    get eile() {
      return R ? abs(R.v) * R.raff : 0;
    },
    get aussen() {
      return !!R?.aussen;
    },
    get frei() {
      return !!R && !R.etappen;
    },
    raffungen: umwelt.raffungen,
    /** etappen = aus hebewege.plane() oder landwege.plane(); fest = gewünschte Raffung oder null */
    beginne(etappen, { name, fest = null }) {
      R = {
        etappen,
        n: 0,
        name,
        fest,
        aussen: false,
        gesamt: etappen.reduce((a, e) => a + umwelt.dauer(e), 0),
      };
      neueEtappe();
    },
    /** Selbst fahren, ab x, y mit Blick nach w */
    lenke(mittel, { x, y, w }) {
      R = { mittel, x, y, w, v: 0, raff: 1, aussen: false, gehemmt: 0 };
      gefaehrt(mittel);
      zeige(true);
    },
    fahre: (dt) => (R.etappen ? fahre(dt) : lenke(dt)),
    /** Ansicht wechseln; gibt den neuen Zustand zurück */
    schau(aussen) {
      if (!R || R.mittel === 'fuss') return false;
      R.aussen = aussen;
      zeige(true);
      return aussen;
    },
    raffe(r) {
      if (R) R.raff = R.fest = r;
    },
    /** Aussteigen: Bus und Bahn halten erst am nächsten Halt, alles andere hier. true = gleich */
    raus() {
      if (!R?.etappen || !['bus', 'bahn'].includes(R.mittel) || R.pause > 0) return true;
      R.raus = true;
      if (!R.halte.length) R.etappen.length = R.n + 1; // dann ist die Endhaltestelle das Ende
      return false;
    },
    /** Sofort ans Ziel */
    vor() {
      if (R?.etappen) Object.assign(R, { n: R.etappen.length - 1 }, { s: R.etappen.at(-1).bahn.l });
    },
    /** Beendet die Reise; gibt den Platz zurück, an dem man nun steht */
    ende() {
      if (!R) return null;
      const E = etappe(),
        o = E ? E.bahn.ort(R.s) : { x: R.x, y: R.y, w: R.w };
      verstecke();
      geher.sitz = null;
      R = null;
      return o;
    },
    lage() {
      if (!R) return null;
      const E = etappe(),
        rest = E ? R.etappen.slice(R.n).reduce((a, e) => a + e.bahn.l, 0) - R.s : 0;
      return {
        mittel: R.mittel,
        frei: !E,
        name: R.name,
        rest: kilometer(rest),
        restHier: E ? kilometer(E.bahn.l - R.s) : 0,
        letzte: !E || R.n === R.etappen.length - 1,
        naechster: R.halte?.[0]?.name ?? null,
        dann: R.etappen?.[R.n + 1]?.mittel ?? null,
        bis: E?.bis ?? null,
        kmh: abs(R.v) * ELLE * 3.6,
        raff: R.raff,
        halt: R.halt ?? null,
        raus: !!R.raus,
        aussen: R.aussen,
        gehemmt: R.gehemmt > 0,
        steil: R.steil ?? 0,
      };
    },
    /** Andere fahren nicht durch das eigene Gefährt hindurch */
    platz(x, y, art) {
      if (!R || R.mittel === 'fuss') return true;
      const [a, b] = [etappe() ? etappe().bahn.ort(R.s) : R].map((o) => [o.x - U[0], o.y - U[1]])[0];
      // Auf dem eigenen Gleis kommt lange kein anderer Zug
      if (R.mittel === 'bahn' && art === 'bahn' && min(abs(x - a), abs(y - b)) < 6) return hypot(x - a, y - b) > 1400;
      return hypot(x - a, y - b) > (R.mittel === 'bahn' ? 130 : 42);
    },
  };
}
