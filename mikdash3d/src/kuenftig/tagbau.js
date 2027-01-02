// Der Dienst, der von selbst läuft: Zeichnet zu jeder Sekunde, was nach der Ordnung des Tages im Haus nach Jecheskel geschieht, mit
// allen, die dienen, den Tieren, dem Gerät, dem Blut und dem Feuer. Jedes Bild rechnet der Tageslauf des Zweiten Tempels aus
// Datum und Uhrzeit; tagkarte.js rückt es an seinen Ort. Wer selbst eine Rolle übernimmt, sieht sie in opferbau.js und kernbau.js,
// dann ruht dieses Bild.
import * as THREE from 'three';
import { zeigeGeraete } from '../mikdash/geraete.js';
import { standhoehe } from '../mikdash/masse.js';
import { F as FARBE, MARMOR } from '../mikdash/stoffe.js';
import { AUGE as PLATZ, KLAENGE } from '../mikdash/szene.js';
import { baueTageslauf } from '../mikdash/tageslauf.js';
import { tier3 } from '../scene/agenten.js';
import { fackelflamme, folgeTraegern } from '../scene/fackel.js';
import { human3 } from '../scene/figuren3d.js';
import { DREI, Mesh3D } from '../scene/mesh3d.js';
import { standlampe } from '../scene/nachtdinge.js';
import { schemel } from '../scene/schemel.js';
import { Feuer } from '../scene/three/feuer.js';
import { Figuren } from '../scene/three/figuren.js';
import { floetentag } from '../simulation/kalender.js';
import { geladen, uhr } from '../scene/three/materialien.js';
import { Netz } from '../scene/three/umsetzung.js';
import { schattenfleck, spiegel } from './dienstbau.js';
import { hofvolk } from './hofvolk.js';
import { ALTAR, HOCH, INNEN, torZu } from './jecheskel.js';
import { INSTRUMENTE, NUR_AUFTRAG, TIERE, altardinge, tisch } from './opferbau.js';
import { aufJesod } from './opfer.js';
import {
  MARMORTISCHE,
  boden,
  erzeugeFolger,
  hoehe as standVon,
  istVolk,
  karte,
  ortVon,
  ordnungUm,
  richtung,
  setzeOrdnung,
} from './tagkarte.js';
import { wachen } from './tagwache.js';

const { PI, min, max, abs, hypot, atan2, sin, cos } = Math,
  { innen: hi, ulam: hu } = HOCH,
  TAG = 86400,
  VIELE = 440,
  /** Dort ist der Kodesch HaKodaschim: Was hinter dem Vorhang geschieht, wird nicht gezeigt */
  verhuellt = (x, y) => x < 49 && y > 50 && y < 85,
  /** Das Bad über der Lischkat HaParwa mit seinem Tuch gibt es nur im Zweiten Tempel */
  aufDemDach = (y, h) => y < 9 && h > 22,
  ALLE_LAMPEN = [-3, -2, -1, 0, 1, 2, 3];
/** Die Wachen der Nacht stehen hier an den Posten dieses Hauses (tagwache.js) */
/** Wann der Hof voller Volk ist */
const festlich = ({ fest }) => !!(fest.shabbat || fest.yomTov || /sukkot|pesach|yk|rh/.test(String(fest.code)));
const WACHE = (id) => id >= 3300 && id < 3340;

export async function baueTag({ maler, welt, ursprung, ruhig = false }) {
  const gruppe = new THREE.Group(),
    drinnen = new THREE.Group(),
    [ox, oh, oy] = ursprung;
  drinnen.position.set(...ursprung);
  gruppe.add(drinnen);
  const figuren = new Figuren(drinnen),
    netz = new Netz(drinnen),
    nachts = new Netz(drinnen), // Lampen und Schemel der Wachen
    fest = new Netz(drinnen),
    gedeckt = new Netz(drinnen), // Tische und Töpfe im äußeren Hof
    feuer = new Feuer(gruppe),
    umwelt = spiegel(maler),
    folger = erzeugeFolger({ ostOffen: () => !torZu('innen-ost') });
  for (const l of feuer.lichter) gruppe.remove(l);
  const fleck = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(2, 2).rotateX(-PI / 2),
    new THREE.MeshBasicMaterial({ map: schattenfleck(), transparent: true, depthWrite: false }),
    VIELE,
  );
  fleck.frustumCulled = false;
  fleck.count = 0;
  drinnen.add(fleck);
  {
    const m = new Mesh3D();
    altardinge(m);
    for (const [x, y] of MARMORTISCHE) tisch(m, x - 0.85, y - 0.8, hi, 1.7, 1.6, 1.8, FARBE.marmor, MARMOR);
    fest.setze(m.finish().vertices.slice(0, m.count * 10));
  }

  let alt = null, // { iso, t, zeit } des letzten Bildes
    gezaehlt = { figuren: 0 },
    gezeigt = 0,
    aufgelegt = '',
    klaenge = [],
    puffer = new Float32Array(30000);

  /** Der Augenblick in den Maßen der Mischna */
  function rechne({ iso, h, speed, liste, plan }, zeit) {
    setzeOrdnung(ordnungUm(liste, h));
    const m = new Mesh3D(),
      leute = [],
      steh = (id, x, y, { role = 'priest', z = standhoehe(x, y), k = 1.13, bewegt = false, ...rest } = {}) => {
        const von = m.agenten?.length ?? 0;
        human3(m, { id, role, barfuss: true, ...rest }, x, y, z, { moving: bewegt, working: !!rest.clip && rest.clip !== 'Idle' }, k, zeit, rest.clip === 'Sit'); // prettier-ignore
        leute.push({ id, role, bewegt, von, bis: m.agenten?.length ?? 0 });
      },
      tier = (was, id, x, y, dreh, geht = false, z = standhoehe(x, y), { k = 1, ...lage } = {}) => {
        const [modell, gewand] = TIERE[was],
          von = m.agenten?.length ?? 0;
        tier3(m, modell, x, y, z, k, { gewand, id: 200 + id, dreh, clip: geht ? 'Walk' : 'Idle', ...lage });
        leute.push({ id: 200 + id, tier: true, bewegt: geht, von, bis: m.agenten?.length ?? 0 });
      },
      vorher = DREI.renderer;
    Object.assign(PLATZ, { id: null, stand: null, steht: false, versatz: 0 });
    DREI.renderer = NUR_AUFTRAG;
    try {
      baueTageslauf({ m, steh, tier, instrumente: INSTRUMENTE, chalil: floetentag(plan), kammern: 'mischna', feier: festlich(plan) }, { iso, h, speed }, liste); // prettier-ignore
      zeigeGeraete(m, { zeit });
    } finally {
      DREI.renderer = vorher;
    }
    klaenge = [...KLAENGE];
    return { m, leute };
  }

  /** Figuren und Tiere an ihrem Ort; versetzt = wer noch auf dem Weg dorthin ist, mit dem, was er trägt */
  function rueckeFiguren({ m, leute }, dt) {
    const auftraege = [];
    for (const { id, role, tier, bewegt, von, bis } of leute) {
      const a = m.agenten?.[von];
      if (!a || verhuellt(a.x, a.y) || aufDemDach(a.y, a.z) || (!tier && WACHE(id))) continue;
      const wer = { x: a.x, y: a.y, tier: !!tier, volk: !tier && istVolk(role), steht: !bewegt, id };
      // Wer ein Tier führt, geht mit ihm
      if (!tier && a.x < 126 && a.y < 24) wer.tier = leute.some((l) => l.tier && m.agenten[l.von] && hypot(m.agenten[l.von].x - a.x, m.agenten[l.von].y - a.y) < 4); // prettier-ignore
      const ort = ortVon(wer);
      if (!ort) continue;
      auftraege.push({ nr: `${tier ? 't' : ''}${id}`, ort, volk: wer.volk || wer.tier, wer, von, bis, bleibt: !!tier && !bewegt, agenten: m.agenten }); // prettier-ignore
    }
    const aus = [],
      versetzt = [];
    for (const q of folger.folge(auftraege, dt)) {
      const [x, y] = q.ort;
      for (let i = q.von; i < q.bis; i++) {
        const a = q.agenten[i],
          [dx, dy] = [a.x - q.wer.x, a.y - q.wer.y],
          z = standVon(a.x, a.y, a.z, x + dx, y + dy);
        aus.push({
          ...a,
          x: x + dx,
          y: y + dy,
          z,
          ...(q.geht
            ? { dreh: q.d, clip: a.props?.length ? 'Carry' : 'Walk', seit: undefined, roll: 0, neige: 0 }
            : { dreh: richtung(q.wer, a.dreh ?? 0) }),
        });
      }
      if (q.geht && !q.heim) {
        const ziel = ortVon(q.wer);
        if (ziel && hypot(ziel[0] - x, ziel[1] - y) > 0.05) versetzt.push([q.wer.x, q.wer.y, x - ziel[0], y - ziel[1]]);
      }
    }
    return { aus, versetzt };
  }

  /** Dreiecke an ihrem Ort: das Fleisch an den Haken, das Blut, die Glieder auf der Rampe, das Gerät */
  function rueckeDinge(m, versetzt) {
    const v = m.finish().vertices,
      n = m.count * 10,
      p = [0, 0];
    if (puffer.length < n) puffer = new Float32Array(n * 1.3);
    const aus = puffer;
    let k = 0;
    for (let i = 0; i + 29 < n; i += 30) {
      const x = (v[i] + v[i + 10] + v[i + 20]) / 3,
        h = (v[i + 1] + v[i + 11] + v[i + 21]) / 3,
        y = (v[i + 2] + v[i + 12] + v[i + 22]) / 3;
      if (verhuellt(x, y) || aufDemDach(y, h) || x < 10 || x > 327 || y < -24 || y > 150) continue;
      const wer = { x, y, tier: x < 122 && y < 17, steht: true };
      if (!ortVon(wer, p)) continue;
      let [dx, dy] = [p[0] - x, p[1] - y];
      for (const [a, b, u, w] of versetzt) if (hypot(a - x, b - y) < 1.5) ((dx += u), (dy += w));
      // Auf Altar, Rampe und im Hof liegt alles um dasselbe Maß tiefer; auf dem Jesod, hier höher, liegt es darauf
      const liegt = aufJesod(x, y, h),
        dh = liegt !== null ? liegt - h : x > 171 ? boden(p[0], p[1]) - standhoehe(x, y) : h > 21 && x > 128 && x < 166 ? hi + ALTAR.hoch - 16 - 53 / 6 : hi - 16; // prettier-ignore
      for (let j = i; j < i + 30; j += 10) {
        aus[k] = v[j] + dx;
        aus[k + 1] = v[j + 1] + dh;
        aus[k + 2] = v[j + 2] + dy;
        for (let q = 3; q < 10; q++) aus[k + q] = v[j + q];
        k += 10;
      }
    }
    return aus.slice(0, k);
  }

  const kegel = new THREE.Frustum(),
    produkt = new THREE.Matrix4(),
    kugel = new THREE.Sphere(),
    lage = new THREE.Matrix4();
  const bau = {
    gruppe,
    get an() {
      return gruppe.visible;
    },
    set an(ja) {
      if (gruppe.visible === !!ja) return;
      gruppe.visible = !!ja;
      if (!ja) alt = null;
      welt.environment = ja ? umwelt.texture : null;
      welt.environmentIntensity = 0.55;
    },
    gezaehlt: () => gezaehlt,
    nachgeladen: () => gezeigt !== Object.keys(figuren.modelle).length,
    /** Was eben erklingt, auf dem Blatt des Hauses: [{ art, seit, x, y, h, … }] */
    klaenge: () =>
      klaenge.map((k) => {
        if (k.x == null) return k;
        const [x, y] = ortVon({ x: k.x, y: k.y, steht: true }) ?? karte(k.x, k.y);
        return { ...k, x, y, h: boden(x, y) + 3 };
      }),
    /** tag = { iso, h, speed, liste, plan, ruhe }: Datum, Stunde und Ordnung des Tages */
    zeichne({ zeit, tag, kamera, hoehe, nacht }) {
      uhr.value = zeit;
      const t = tag.h * 3600,
        wirklich = tag.speed === TAG,
        vergangen = alt ? t - alt.t : -1,
        dt = alt ? zeit - alt.zeit : 0;
      // Die Uhr sprang, oder die Zeit wird gerafft: Alle stehen gleich dort, wo sie hingehören
      if (!alt || alt.iso !== tag.iso || !wirklich || vergangen < -0.5 || vergangen > dt + 3 || ruhig) folger.vergiss();
      alt = { iso: tag.iso, t, zeit };
      const L = rechne(tag, zeit),
        { aus, versetzt } = rueckeFiguren(L, max(0, min(0.5, dt))),
        W = nacht ? wachen(tag, t) : null,
        N = new Mesh3D();
      if (W) {
        W.lampen.forEach((p, i) => standlampe(N, i, ...p));
        for (const p of W.schemel) schemel(N, ...p);
        for (const p of W.fackeln) fackelflamme(N, ...p);
      }
      nachts.setze(N.finish().vertices.slice(0, N.count * 10));
      netz.setze(rueckeDinge(L.m, versetzt));
      const { x: kx, y: kh, z: ky } = kamera.position,
        H = hofvolk(tag, t, [kx - ox, ky - oy, kh - oh]);
      if (H.dinge !== aufgelegt) {
        const m = new Mesh3D();
        H.lege(m);
        aufgelegt = H.dinge;
        gedeckt.setze(m.finish().vertices.slice(0, m.count * 10));
      }
      const liste = [...aus, ...(W?.leute ?? []), ...H.leute].slice(0, VIELE);

      kamera.updateMatrixWorld();
      kegel.setFromProjectionMatrix(produkt.multiplyMatrices(kamera.projectionMatrix, kamera.matrixWorldInverse));
      const auge = kamera.position,
        pixel = (kamera.projectionMatrix.elements[5] * hoehe) / 2;
      gezeigt = Object.keys(figuren.modelle).length;
      figuren.setze(liste, zeit, {
        sichtbar: (x, h, y, r) => (kugel.center.set(x + ox, h + oh, y + oy), (kugel.radius = r), kegel.intersectsSphere(kugel)), // prettier-ignore
        groesse: (x, h, y, hoch) => (hoch * pixel) / max(0.1, hypot(x + ox - auge.x, h + oh - auge.y, y + oy - auge.z)),
        wirft: () => false,
      }, { nah: 190, ab: 60, genau: 8 }); // prettier-ignore
      let n = 0;
      for (const a of liste) {
        if (a.clip === 'Hang' || a.roll || !figuren.modelle[a.modell]) continue;
        const r = (a.gleich ? 1 : 0.72) * a.k;
        fleck.setMatrixAt(n++, lage.makeScale(r, 1, r).setPosition(a.x, a.z + 0.04, a.y));
      }
      fleck.count = n;
      fleck.instanceMatrix.needsUpdate = true;
      drinnen.traverse((o) => o.isMesh && (o.castShadow = false));
      gezaehlt = { figuren: liste.length, unterwegs: versetzt.length, ecken: L.m.count };

      // ---------- Feuer, Lampen, Rauch ----------
      const oben = oh + hi + ALTAR.hoch,
        F = (x, y, h, breite, hoch) => ({ x: ox + x, y: oy + y, z: oben + h, breite, hoehe: hoch }),
        flammen = [F(7.5, -2, 2.4, 6.4, 6.4), F(5.2, -3.9, 2.2, 3.8, 4.6), F(10, 0.5, 2.1, 3.8, 4), F(-7.7, 9.7, 1.2, 2.3, 2.5)], // prettier-ignore
        rauch = [F(7.5, -2, 5.4, 16, 90)],
        dazu = (von, nach) => {
          for (const f of von ?? []) {
            if (verhuellt(f.x, f.y)) continue;
            const p = ortVon({ x: f.x, y: f.y, steht: true });
            if (!p) continue;
            const altar = f.z > 21 && f.x > 128 && f.x < 166;
            nach.push({
              ...f,
              x: p[0],
              y: p[1],
              z: f.z + (altar ? hi + ALTAR.hoch - 16 - 53 / 6 : boden(...p) - standhoehe(f.x, f.y)),
            });
          }
        };
      const inHaus = [...(N.flammen ?? [])],
        dort = [];
      dazu(L.m.flammen, inHaus);
      dazu(L.m.rauch, dort);
      folgeTraegern(inHaus, inHaus.some((f) => f.getragen) ? liste : []);
      const hinaus = (f) => ({ ...f, x: ox + f.x, y: oy + f.y, z: oh + f.z });
      flammen.push(...inHaus.map(hinaus), ...H.flammen.map(hinaus));
      rauch.push(...dort.map(hinaus), ...H.rauch.map(hinaus));
      const M = INNEN.menora;
      for (const l of lampen(tag, t)) flammen.push({ x: ox + M.x, y: oy + M.y + l * 0.42, z: oh + hu + M.hoch - 0.02, breite: 0.16, hoehe: 0.4 }); // prettier-ignore
      feuer.setze(flammen, rauch, nacht ? 1 : 0, [auge.x, auge.z, auge.y], zeit);
    },
    entferne() {
      bau.an = false;
      welt.remove(gruppe);
      gruppe.traverse((o) => o.isMesh && o.geometry.dispose());
      fleck.dispose();
      fleck.material.map.dispose();
      fleck.material.dispose();
      umwelt.dispose();
    },
  };
  gruppe.visible = false;
  figuren.sofort = ruhig;
  await Promise.all([figuren.lade(), geladen()]);
  welt.add(gruppe);
  return bau;
}
/** Welche Lampen der Menora brennen: in der Nacht alle sieben, nach dem Morgendienst die westliche (Tamid 3:9; 6:1) */
export function lampen({ liste }, t) {
  const von = (muster, ersatz) => (liste.find((e) => muster.test(e.title))?.h ?? ersatz) * 3600,
    morgen = von(/Hatavat 5/, 7),
    abend = von(/Ketoret & Menora|^Tevila 5/, 16) + 420;
  return t < morgen + 120 || t > abend ? ALLE_LAMPEN : [0];
}
