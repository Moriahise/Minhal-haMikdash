// Zeichnet die Mikwen im künftigen Haus: den Raum, in dem man eben ist, wer dabei ist, das Leinentuch und die Gewänder. Plätze und
// Gelände: mikwen.js. Das Untertauchen selbst wird nie gezeigt; die Oberfläche macht so lange dunkel.
import * as THREE from 'three';
import { Mesh3D } from '../scene/mesh3d.js';
import { Feuer } from '../scene/three/feuer.js';
import { Figuren } from '../scene/three/figuren.js';
import { geladen, uhr } from '../scene/three/materialien.js';
import { Netz } from '../scene/three/umsetzung.js';
import { bauhelfer } from '../mikdash/bau.js';
import { BODEN, bank, baueMikwe, gewand, zeichneGewaender, zeichneTuch } from '../mikdash/mikwen.js';
import { tuchstange } from '../mikdash/kammern.js';
import { HOEHE } from '../mikdash/masse.js';
import { F, MARMOR, QUADER } from '../mikdash/stoffe.js';
import { erzeugeDienst } from './dienst.js';
import { schattenfleck, spiegel } from './dienstbau.js';
import { BAD, GIPFEL, STAETTE } from './hebe.js';
import { nachHaus } from './jecheskel.js';
import { DABEI, LAGEN, SCHRITTE, eckbad, plaetzeVon, raumVon } from './mikwen.js';

const { PI, hypot, max, min } = Math,
  LEINEN = '#f2ede1';

/** Was zum Raum des Zweiten Tempels an diesem Platz dazukommt */
const DAZU = {
  // Dort schloss die Mauer des Hofes den Raum im Norden, und der Torbau deckte ihn; hier braucht er eigene Wände und ein Dach
  majim(b) {
    const D = BODEN.majim,
      oben = HOEHE.kohanim + 28,
      unten = HOEHE.kohanim + 13;
    b.kasten(110, 140, unten, 24, 9, D - 1.2 - unten, F.stein, QUADER); // trägt den Raum über den Zellen des Tors
    for (const [x, w] of [[110, 7], [127, 7]]) b.kasten(x, 139, D - 1.2, w, 1, oben - D + 1.2, F.stein2, QUADER); // prettier-ignore
    for (const x of [116, 127]) b.kasten(x, 135, D - 1.2, 1, 5, oben - D + 1.2, F.stein2, QUADER);
    b.kasten(116, 135, oben - 1.2, 12, 1, 1.2, F.stein2, QUADER); // Sturz über der Öffnung
    b.kasten(109.6, 138.6, oben, 24.8, 10.8, 0.8, F.sims, MARMOR);
    b.kasten(115.6, 134.6, oben, 12.8, 4, 0.8, F.sims, MARMOR);
  },
  // Die Mauer, in der das Tuch hängt, und eine Brüstung ringsum
  parwa(b) {
    const D = BODEN.parwa;
    for (const [x, w] of [[140, 8.4], [163.6, 8.4]]) b.kasten(x, -5, D, w, 5, 5.4, F.stein, QUADER); // prettier-ignore
    for (const [x, w] of [[139.7, 8.7], [163.6, 8.7]]) b.kasten(x, -5.2, D + 5.4, w, 5.4, 0.3, F.sims, MARMOR); // prettier-ignore
    for (const x of [140, 171.2]) b.kasten(x, -19.5, D, 0.8, 14.5, 3.6, F.stein2, QUADER);
    b.kasten(140, -20.3, D, 32, 0.8, 3.6, F.stein2, QUADER);
  },
};
/** Ölberg: Das Bad steht schon (bauten.js); hier kommen Bank, Tücher und Gewänder dazu */
function oelberg(b) {
  const [x, y] = nachHaus(STAETTE.x0, STAETTE.y0),
    h = STAETTE.h - GIPFEL,
    [u] = nachHaus(BAD.x0, BAD.y0);
  bank(b, u - 5, y + 11, h, 4.4, 1.3);
  gewand(b, u - 4.6, y + 11.2, h + 0.93, [LEINEN, '#e9e2d2', LEINEN, '#f7f3ea'], 1.3, 0.85);
  tuchstange(b, x + 9, y + 36.6, h, 4, false, 3);
}

export async function baueMikwen({ maler, welt, ursprung, ruhig = false }) {
  const gruppe = new THREE.Group(),
    raum = new THREE.Group(), // im Maß des Raums
    d = erzeugeDienst(SCHRITTE),
    steht = new Netz(raum),
    regt = new Netz(raum),
    figuren = new Figuren(raum),
    feuer = new Feuer(gruppe),
    umwelt = spiegel(maler),
    fleck = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2).rotateX(-PI / 2),
      new THREE.MeshBasicMaterial({ map: schattenfleck(), transparent: true, depthWrite: false }),
    ),
    flecke = Array.from({ length: 5 }, () => raum.add(fleck.clone()) && raum.children.at(-1));
  gruppe.add(raum);
  for (const l of feuer.lichter) gruppe.remove(l);
  let gebaut = null, // welcher Raum gerade steht
    lichter = [],
    leute = [],
    zu = 0, // wie weit das Tuch zugezogen ist
    alt = null,
    marke = '',
    gezeigt = 0;
  const netz = (male) => {
    const m = new Mesh3D();
    male(m);
    return [m.finish().vertices.slice(0, m.count * 10), m];
  };
  function baue(id) {
    if (gebaut === id) return;
    gebaut = id;
    const L = LAGEN[id] ?? { d: [0, 0, 0] };
    raum.position.set(ursprung[0] + L.d[0], ursprung[1] + L.d[2], ursprung[2] + L.d[1]);
    raum.rotation.y = L.dreht ? PI / 2 : 0;
    const [v, m] = netz((n) => {
      const b = bauhelfer(n, () => true);
      if (id === 'mezoraim') eckbad(b);
      else if (id === 'oelberg') oelberg(b);
      else baueMikwe(b, id);
      DAZU[id]?.(b);
    });
    steht.setze(v);
    lichter = (m.flammen ?? []).map((f) => ({ ...f, ...welter(L, f.x, f.y, f.z), raum: undefined }));
    zu = d.schritt.bild.tuch ? 1 : 0;
    marke = '';
  }
  /** Vom Maß des Raums in die Welt, für Feuer und Töne */
  function welter(L, x, y, z) {
    const [a, b] = L.dreht ? [y, -x] : [x, y];
    return { x: ursprung[0] + a + L.d[0], y: ursprung[2] + b + L.d[1], z: ursprung[1] + z + L.d[2] };
  }
  const figur = (id, s, ort, modell, clip) => {
    const [x, y, dreh, , draussen] = plaetzeVon(s.mikwe)[ort];
    return draussen ? null : { modell, id, x, y, z: hoehe(s.mikwe, x, y), k: 1.13, clip, dreh, props: [], weich: 0.35 };
  };
  const hoehe = (id, x, y) => {
    const r = raumVon(id);
    if (!r) return STAETTE.h - GIPFEL;
    const w = welter(LAGEN[id], x, y, 0);
    return r.stand(w.x, w.y) - ursprung[1] - LAGEN[id].d[2];
  };
  const bau = {
    art: 'mikwen',
    gruppe,
    dienst: d,
    get an() {
      return gruppe.visible;
    },
    set an(ja) {
      gruppe.visible = !!ja;
      welt.environment = ja ? umwelt.texture : null;
      welt.environmentIntensity = 0.55;
    },
    /** Der Boden, auf dem man hier geht; null = der gewöhnliche. Der letzte Schritt des Mezora ist draußen im Hof. */
    get raum() {
      const s = d.schritt;
      return plaetzeVon(s.mikwe)[s.ort][4] ? null : raumVon(s.mikwe);
    },
    gezaehlt: () => ({ figuren: leute.length, raum: gebaut, tuch: zu, ecken: steht.ecken }),
    nachgeladen: () => gezeigt !== Object.keys(figuren.modelle).length,
    gezeigt: () => gezeigt,
    tu: () => d.tu(),
    zeichne({ zeit, kamera, hoehe: bildhoch, nacht }) {
      uhr.value = zeit;
      const s = d.schritt,
        { bild } = s;
      baue(s.mikwe);
      const dt = alt === null ? 0 : max(0, min(0.1, zeit - alt));
      alt = zeit;
      zu = ruhig ? +bild.tuch : max(0, min(1, zu + (bild.tuch ? dt : -dt) * 0.6));
      const neu = [s.mikwe, zu.toFixed(3), bild.gewand].join();
      if (neu !== marke) {
        marke = neu;
        regt.setze(netz((m) => {
          if (!/parwa|majim/.test(s.mikwe)) return;
          zeichneTuch(m, s.mikwe, 'mischna', zu);
          if (bild.gewand) zeichneGewaender(m, s.mikwe, 'mischna', bild.gewand);
        })[0]); // prettier-ignore
      }
      const auge = kamera.position,
        pixel = (kamera.projectionMatrix.elements[5] * bildhoch) / 2;
      leute = (DABEI[s.mikwe] ?? []).map(([ort, modell], i) => figur(8700 + i, s, ort, modell, 'Idle'));
      for (const [i, wer] of ['gadol', 'priester'].entries())
        if (bild[wer]) leute.push(figur(8710 + i, s, bild[wer][0], bild[wer][1] ? 'kohen_gadol_weiss' : 'kohen_gadol', 'Idle')); // prettier-ignore
      leute = leute.filter(Boolean);
      gezeigt = Object.keys(figuren.modelle).length;
      const L = LAGEN[s.mikwe] ?? { d: [0, 0, 0] };
      figuren.setze(leute, zeit, {
        sichtbar: () => true,
        groesse: (x, h, y, hoch) => {
          const w = welter(L, x, y, h);
          return (hoch * pixel) / max(0.1, hypot(w.x - auge.x, w.z - auge.y, w.y - auge.z));
        },
        wirft: () => false,
      }, { nah: 190, ab: 60, genau: 5 }); // prettier-ignore
      flecke.forEach((f, i) => {
        f.visible = !!leute[i];
        if (leute[i]) (f.position.set(leute[i].x, leute[i].z + 0.05, leute[i].y), f.scale.setScalar(0.8));
      });
      raum.traverse((o) => o.isMesh && (o.castShadow = false));
      feuer.setze(lichter, [], nacht || LAGEN[s.mikwe]?.dach ? 1 : 0, [auge.x, auge.z, auge.y], zeit);
    },
    entferne() {
      bau.an = false;
      welt.remove(gruppe);
      gruppe.traverse((o) => o.isMesh && o.geometry.dispose());
      fleck.material.map.dispose();
      fleck.material.dispose();
      umwelt.dispose();
    },
  };
  figuren.sofort = ruhig;
  await Promise.all([figuren.lade(), geladen()]);
  welt.add(gruppe);
  return bau;
}
