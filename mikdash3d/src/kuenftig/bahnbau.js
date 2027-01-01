// Das Land zwischen den Städten: baut Boden, Bahn, Straßen, Wanderwege, Bahnhöfe, Städte in der Ferne und Pflanzen dort, wo
// man gerade ist, und führt den Zug. Benutzt von szene.js wie eine Stadt (ort, gruppe, bewege, beschilder, entferne), dazu fahre(dt).
// Nullpunkt der Welt ist die basis; sie wandert mit, damit die Zahlen klein bleiben.
import * as THREE from 'three';
import { ELLE, HALB } from './masse.js';
import { HEBE, entpackeLand, karte } from './land.js';
import { GESCHOSS, zufall } from './ort.js';
import { VIERTEL, ZONEN, ausViertel, bauart } from './plan.js';
import * as BAHN from './bahn.js';
import * as FORM from './bahnform.js';
import { entpackeWege, erzeugeWege } from './landwege.js';
import { Form, schild } from './formen.js';

const { min, max, abs, floor, round, hypot, atan2, PI, sin, cos, sign } = Math;
const { KM, GLEIS, UNTERBAU, ZUG, STEIG, HOF } = BAHN;
const LAND = '../blaupause/data/land/';
let geladen = null;
export function ladeBahn() {
  const hole = async (datei, art) => {
    const a = await fetch(new URL(datei, document.baseURI));
    if (!a.ok) throw new Error(`${datei}: ${a.status}`);
    return a[art]();
  };
  geladen ??= Promise.all([
    hole(LAND + 'bahn.hoehe', 'arrayBuffer').then(BAHN.entpackeBahn),
    hole(LAND + 'land.hoehe', 'arrayBuffer').then(entpackeLand),
    hole(LAND + 'wege.hoehe', 'arrayBuffer').then(entpackeWege),
  ]) // prettier-ignore
    .then(([d, l, w]) => {
      const B = BAHN.erzeugeBahn(d, l.hoehe, w.platten),
        wege = erzeugeWege(w, B);
      return Object.assign(B, { land: l.hoehe, wege, boden: wege.boden });
    })
    .catch((e) => {
      geladen = null;
      throw e;
    });
  return geladen;
}
const WAGEN = ZUG.l + ZUG.luecke;

export function baueBahn(B, { stoff, krume, pflanzen, klein, ruhig }) {
  const gruppe = new THREE.Group(),
    welt = new THREE.Group(), // alles mit Lagen vom Haus aus
    basis = [0, 0],
    weg = [],
    merke = (x) => (weg.push(x), x);
  gruppe.add(welt);
  const erde = merke(stoff({ side: THREE.FrontSide })),
    fern = merke(stoff({ polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2 })),
    weit = merke(stoff({ polygonOffset: true, polygonOffsetFactor: 3, polygonOffsetUnits: 8 })),
    fest = merke(stoff({ side: THREE.DoubleSide })),
    lampe = merke(new THREE.MeshBasicMaterial({ color: '#ffe2ac', side: THREE.DoubleSide, toneMapped: false })),
    drahtstoff = merke(new THREE.LineBasicMaterial({ color: '#4d5254' })),
    bild = merke(FORM.gleisbild()),
    gleisstoff = merke(new THREE.MeshLambertMaterial({ map: bild })),
    decke = Object.fromEntries(
      [
        ['strasse', FORM.strassenbild()],
        ['pfad', FORM.pfadbild()],
      ].map(([art, map]) => [art, merke(new THREE.MeshLambertMaterial({ map: merke(map), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }))]), // prettier-ignore
    ),
    N = B.wege;
  for (const s of [erde, fern, weit]) s.onBeforeCompile = FORM.flurstoff(krume);
  const setzeOrt = (n, [x, y], h = 0) => (n.position.set(x, h, y), n);
  /** Dinge, die kommen und gehen: ein Fach je Art mit Schlüssel → Gruppe */
  const fach = () => {
    const da = new Map();
    return {
      da,
      raeume(soll) {
        let weniger = false;
        for (const [k, g] of da)
          if (!soll.has(k)) {
            g.traverse((n) => (n.isInstancedMesh ? n.dispose() : n.geometry?.dispose())); // Formen der Vielfachen gehören allen
            g.userData.ende?.();
            g.removeFromParent();
            da.delete(k);
            weniger = true;
          }
        return weniger;
      },
    };
  };
  const [strecke, kacheln, bahnhoefe, staedte, sonnen, hoefe, plaetze] = Array.from({ length: 7 }, fach),
    netz = (g, form, st, { wirft = false, nimmt = true } = {}) => {
      const n = new THREE.Mesh(form, st);
      n.castShadow = wirft;
      n.receiveShadow = nimmt;
      g.add(n);
      return n;
    };
  const LANG = 10 * B.S,
    WEIT = klein ? 5.2 * KM : 8.4 * KM, // so weit liegen Bahn und Wege voraus
    TEIL = 5 * B.S,
    /** Jede Linie in Stücken von etwa dieser Länge, mit ihrer Mitte */
    stuecke = (lang) =>
      [B, ...N.linien].flatMap((L) => {
        const n = max(1, round(L.LAENGE / lang)),
          d = L.LAENGE / n;
        return Array.from({ length: n }, (_, k) => {
          const o = L.ort((k + 0.5) * d);
          return { L, k, id: (L === B ? 'bahn' : L.nr) + '|' + k, s0: k * d, s1: (k + 1) * d, x: o.x, y: o.y };
        });
      }),
    ABSCHNITTE = stuecke(LANG),
    TEILE = stuecke(TEIL),
    abschnittVon = new Map(ABSCHNITTE.map((q) => [q.id, q])),
    KACHEL = B.kopf.block * B.G,
    KACHELWEIT = klein ? 7 * KM : 10 * KM,
    { vorhanden } = B;

  /** Schlüssel des Stücks, das hier den genauen Boden zeichnet */
  const zeichnet = (x, y) => {
      const q = N.zeichner(x, y);
      if (!q) return '';
      if (q.k) return 'platz|' + q.k.id;
      const { L, s } = q,
        n = max(1, round(L.LAENGE / LANG));
      return (L === B ? 'bahn' : L.nr) + '|' + max(0, min(n - 1, floor((s / L.LAENGE) * n)));
    },
    liegtDa = (k) => (k.startsWith('platz|') ? plaetze.da.has(k.slice(6)) : strecke.da.has(k));

  // ---------- Bauen, wo man ist ----------
  function baueAbschnitt(k) {
    const { L, s0, s1 } = abschnittVon.get(k),
      a = FORM.abschnitt(B, N, L, s0, s1, klein),
      g = setzeOrt(new THREE.Group(), a.ort);
    netz(g, a.boden, erde);
    if (a.stein) netz(g, a.stein, fest, { wirft: true });
    if (a.belag) netz(g, a.belag, decke[L.art] ?? gleisstoff);
    if (a.licht) netz(g, a.licht, lampe, { nimmt: false });
    if (a.draht) g.add(new THREE.LineSegments(a.draht, drahtstoff));
    return g;
  }
  /** Platz an einem Knoten mit Wartedach und Wegweiser */
  function bauePlatz(id) {
    const k = N.knoten.get(id),
      a = FORM.platzform(B, N, k, klein),
      g = setzeOrt(new THREE.Group(), a.ort);
    if (a.boden) netz(g, a.boden, erde);
    if (a.stein) netz(g, a.stein, fest, { wirft: true });
    if (!a.mast) return g;
    const [mx, my] = a.mast,
      h = N.knotenhoehe(k, k.x + mx, k.y + my),
      tafeln = N.wegweiser(k),
      pfosten = new Form(),
      weg = [];
    pfosten.walze([mx, my, h], [mx, my, h + 6.6 + tafeln.length * 1.5], 0.24, 0.18, FORM.TON.holz, 8);
    netz(g, pfosten.fertig(), fest, { wirft: true });
    tafeln.forEach((t, i) => {
      for (const rechts of [true, false]) {
        const { bild: map, breit } = FORM.wegbild(t.name, t.km < 1 ? `${round(t.km * 10) * 100} m` : `${round(t.km)} km`, rechts, t.pfad), // prettier-ignore
          hoch = 1.25,
          st = new THREE.MeshLambertMaterial({ map, alphaTest: 0.5, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.25 }), // prettier-ignore
          n = new THREE.Mesh(new THREE.PlaneGeometry(hoch * breit, hoch), st),
          // Die Breite der Tafel läuft in die Richtung des Weges; die Rückseite hat ihr eigenes Bild
          [ux, uy] = rechts ? [t.tx, t.ty] : [-t.tx, -t.ty],
          l = (hoch * breit) / 2 - 0.9;
        n.position.set(mx + t.tx * l - uy * 0.3, h + 6 + (tafeln.length - i) * 1.5, my + t.ty * l + ux * 0.3);
        n.rotation.y = atan2(-uy, ux);
        g.add(n);
        weg.push(map, st);
      }
    });
    g.userData.ende = () => weg.forEach((w) => w.dispose());
    return g;
  }
  function baueKachel(k) {
    const { form, ort, zeige } = FORM.kachelform(B, N, zeichnet, ...k.split('|').map(Number)),
      g = setzeOrt(new THREE.Group(), ort);
    g.userData.zeige = zeige;
    netz(g, form, fern, { nimmt: false });
    return g;
  }
  const wandton = ['#e9dcbd', '#dfcda6', '#efe6cf', '#d8c39a'].map((c) => new THREE.Color(c)),
    kasten = [false, true].map((schlicht) => merke(new FORM.Haus(schlicht).fertig()));
  function haeuser(liste, ort, schlicht = klein) {
    const n = new THREE.InstancedMesh(kasten[+schlicht], fest, max(1, liste.length)),
      M = new THREE.Matrix4(),
      P = new THREE.Vector3(),
      Q = new THREE.Quaternion(),
      S = new THREE.Vector3(),
      O = new THREE.Vector3(0, 1, 0);
    liste.forEach((q, i) => {
      n.setMatrixAt(i, M.compose(P.set(q.x - ort[0], q.boden, q.y - ort[1]), Q.setFromAxisAngle(O, -q.w), S.set(q.l, q.h, q.t))); // prettier-ignore
      n.setColorAt(i, wandton[floor(zufall(i) * 4)]);
    });
    n.computeBoundingSphere();
    const g = setzeOrt(new THREE.Group(), ort);
    g.add(n);
    return g;
  }
  /** Die Stadt neben dem Bahnhof, Haus für Haus nach ihrem Entwurf, aber nur als Kästen */
  function baueStadt(h) {
    if (h.id === 'stadt') {
      // Jerusalem: die Mauer und die Viertel im Westen, dem Bahnhof zugewandt
      const mitte = [0, HEBE.mitte * KM],
        liste = [];
      for (const v of VIERTEL) {
        if (v.x > -HALB * (klein ? 0.7 : 0.45)) continue;
        for (const q of bauart(v.art).haeuser) {
          const [a, b] = ausViertel(v, q.x, q.y),
            [x, y] = [mitte[0] + a, mitte[1] + b];
          liste.push({ x, y, w: q.w + (v.dreh * PI) / 2, l: q.l, t: q.t, h: ZONEN[q.zone].geschosse * GESCHOSS + 2, boden: B.natur(x, y) - 2 }); // prettier-ignore
        }
      }
      const n = 40;
      for (const seite of [0, 1, 2, 3])
        for (let i = 0; i < n; i++) {
          const a = ((i + 0.5) / n - 0.5) * 2 * HALB,
            [x, y] = [[-HALB, a], [HALB, a], [a, -HALB], [a, HALB]][seite], // prettier-ignore
            X = mitte[0] + x,
            Y = mitte[1] + y;
          // Drei Tore auf jeder Seite (Jecheskel 48:30–34)
          const tor = i === 6 || i === 20 || i === 33;
          liste.push({ x: X, y: Y, w: seite < 2 ? PI / 2 : 0, l: (2 * HALB) / n + 1, t: tor ? 40 : 14, h: tor ? 95 : 44, boden: B.natur(X, Y) - 6 }); // prettier-ignore
        }
      // Nur die nächsten Häuser mit Fenstern
      const g = new THREE.Group(),
        nah = (q) => q.x < -HALB * 0.8 && abs(q.y - mitte[1]) < HALB * 0.3;
      g.add(
        haeuser(liste.filter(nah), mitte),
        haeuser(
          liste.filter((q) => !nah(q)),
          mitte,
          true,
        ),
      );
      return g;
    }
    const g = new THREE.Group();
    fetch(new URL(`../blaupause/data/staedte/${h.id}.json`, document.baseURI))
      .then((a) => (a.ok ? a.json() : Promise.reject(new Error(h.id + ': ' + a.status))))
      .then((plan) => {
        if (staedte.da.get(h.id) !== g) return;
        const { zentrum, zentrum_lonlat: ll } = plan.georef,
          // Das Gitter der Blaupause ist gegen Norden ein wenig gedreht
          dreh = ((ll[0] - 33) * PI) / 180 * sin((ll[1] * PI) / 180), // prettier-ignore
          mitte = karte(ll).map((v) => v * KM),
          liste = plan.gebaeude.map(([gx, gy, l, t, grad, stock]) => {
            const [e, n] = [(gx - zentrum[0]) / ELLE, (gy - zentrum[1]) / ELLE],
              [x, y] = [mitte[0] + e * cos(dreh) + n * sin(dreh), mitte[1] - (n * cos(dreh) - e * sin(dreh))];
            return { x, y, l: l / ELLE, t: t / ELLE, w: (-grad * PI) / 180 + dreh, h: stock * GESCHOSS + 3, boden: B.natur(x, y) - 2 }; // prettier-ignore
          }),
          q = haeuser(liste, mitte);
        g.add(q);
        neu = true;
      })
      .catch((e) => console.warn('Stadt neben der Bahn', e));
    return g;
  }
  function baueBahnhof(h) {
    const { form, ort } = FORM.bahnhof(B, h),
      g = setzeOrt(new THREE.Group(), ort);
    netz(g, form, fest, { wirft: true });
    return g;
  }

  // ---------- Der Halt auf dem Feld ----------
  const M4 = new THREE.Matrix4(),
    P3 = new THREE.Vector3(),
    Q4 = new THREE.Quaternion(),
    G3 = new THREE.Vector3(),
    OBEN = new THREE.Vector3(0, 1, 0),
    setze = (m, i, x, h, y, w, g = 1) => m.setMatrixAt(i, M4.compose(P3.set(x, h, y), Q4.setFromAxisAngle(OBEN, -w), G3.set(g, g, g))); // prettier-ignore
  const tiernetze = new Map(),
    tier = (art, frisst) => {
      const k = art + frisst;
      if (!tiernetze.has(k)) tiernetze.set(k, merke(FORM.tierform(art, frisst)));
      return tiernetze.get(k);
    },
    farbklecks = merke(FORM.punktform(0.42));
  function baueHof(h) {
    const H = BAHN.erzeugeHof(B, h.stamm),
      { boden, steine, ort } = FORM.hofform(B, H),
      g = setzeOrt(new THREE.Group(), ort);
    netz(g, boden, merke(stoff({ side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }))); // prettier-ignore
    netz(g, steine, fest, { wirft: true });
    const saat = (liste, stufe) => {
      if (!liste.length) return [];
      return pflanzen(liste[0].art, stufe).map(([form, st]) => {
        const m = new THREE.InstancedMesh(form, st, liste.length);
        liste.forEach((q, i) => {
          const [x, y] = H.aus(q.a, q.b);
          setze(m, i, x - ort[0], B.boden(x, y) + 0.2, y - ort[1], q.dreh, q.g);
        });
        m.castShadow = stufe > 0 && liste[0].art > 2;
        m.receiveShadow = true;
        m.frustumCulled = false;
        g.add(m);
        return m;
      });
    };
    const duenn = (l) => (klein ? l.filter((_, i) => i % 2 === 0) : l);
    H.korn = saat(duenn(H.pflanzen.korn), 1);
    saat(H.pflanzen.ecke, 1);
    saat(H.pflanzen.frucht, klein ? 1 : 2);
    H.netze = {};
    const arten = H.flur.herde === 'rind' ? ['rind'] : ['schaf', 'ziege'];
    for (const a of arten)
      for (const f of [false, true]) {
        const m = (H.netze[a + f] = new THREE.InstancedMesh(tier(a, f), fest, H.tiere.length));
        m.castShadow = true;
        m.frustumCulled = false;
        g.add(m);
      }
    H.rot = new THREE.InstancedMesh(farbklecks, fest, 8);
    H.rot.frustumCulled = false;
    H.rot.count = 0;
    g.add(H.rot);
    H.ort = ort;
    g.userData.hof = H;
    return g;
  }

  // ---------- Bäume und Büsche an der Strecke ----------
  const wuchs = new Map();
  /** Zeichen der Landschaft: im Bergland Steineichen, in den Tälern Palmen, in der Niederung Sykomoren (Pesachim 53a) */
  function pflanzeTeil({ L, k, id, s0, s1 }) {
    if (wuchs.has(id)) return wuchs.get(id);
    const l = [],
      saat = L === B ? k : k + 1000 * L.nr + 500,
      art = (meter, a, b, baum) => (!baum ? (a < 0.62 ? 10 : 9) : meter < -60 ? 7 : meter < 180 ? (a < 0.5 ? 5 : 4) : b < 0.7 ? 8 : 4); // prettier-ignore
    for (let i = 0; i < 150; i++) {
      const z = (j) => zufall(saat * 151 + i + j * 0.137),
        s = s0 + z(0) * (s1 - s0),
        b = sign(z(1) - 0.5) * (L.PLANUM * (L.art === 'pfad' ? 1.6 : 1.5) + 14 + z(2) ** 1.7 * 820),
        o = L.ort(s),
        [x, y] = [o.x - o.ty * b, o.y + o.tx * b],
        kl = B.klasse(x, y),
        wie = z(3);
      if (!kl || wie > [0, 1, 0.5, 0.2, 0.16, 0.2][kl]) continue;
      if (L === B && B.halte.some((h) => abs(h.s - s) < (h.art === 'feld' ? 420 : 260) && abs(b) < 560)) continue;
      // Jeder Fleck gehört dem nächsten Weg, sonst stünden zwischen zweien doppelt so viele
      if (N.umgebung(x, y).some((q) => q.d < abs(b) - 1 || q.d < q.L.PLANUM * 1.5 + 9)) continue;
      if (N.knotenBei(x, y, 70).length || N.staedte.some((q) => hypot(q.x - x, q.y - y) < q.r + 20)) continue;
      const g = B.natur(x, y);
      if (B.sonne.some((q) => abs(q.x - x) < B.G + 20 && abs(q.y - y) < B.G + 20)) continue;
      const a = art(g * ELLE, z(5), z(5), kl === 1 || (kl < 5 && z(4) < 0.6));
      l.push({ x, y, h: N.boden(x, y), art: a, g: (a === 9 ? 0.35 : 0.75) + z(6) * 0.5, dreh: z(7) * 6.3 });
    }
    // An den Straßen Schattenbäume, wo der Boden etwas trägt
    if (L.art === 'strasse')
      for (let s = s0 + 40; s < s1; s += 130)
        for (const r of [-1, 1]) {
          const o = L.ort(s),
            b = r * 21.5,
            [x, y] = [o.x - o.ty * b, o.y + o.tx * b],
            g = B.natur(x, y);
          if (L.bauart(s) || [0, 5].includes(B.klasse(x, y)) || abs(g - o.h) > 5) continue;
          if (N.knotenBei(x, y, 60).length || N.umgebung(x, y).some((q) => q.L !== L && q.d < 30)) continue;
          l.push({ x, y, h: N.boden(x, y), art: g * ELLE < -60 ? 7 : g * ELLE < 180 ? 5 : 4, g: 0.8 + zufall(s + r) * 0.2, dreh: s }); // prettier-ignore
        }
    if (wuchs.size > 400) wuchs.clear();
    wuchs.set(id, l);
    return l;
  }
  const baumgruppe = new THREE.Group(),
    baumnetze = new Map();
  welt.add(baumgruppe);
  let gesetzt = '',
    baumzahl = 0;
  function setzeBaeume(x, y, nahDran) {
    const RAUM = klein ? 1500 : 2600,
      k = nahDran ? `${round(x / 40)}|${round(y / 40)}` : `${round(x / 200)}|${round(y / 200)}`;
    if (k === gesetzt) return false;
    gesetzt = k;
    baumgruppe.position.set(x, 0, y);
    const eimer = new Map();
    baumzahl = 0;
    for (const teil of TEILE) {
      if (hypot(teil.x - x, teil.y - y) > RAUM + TEIL) continue;
      for (const q of pflanzeTeil(teil)) {
        const d = hypot(q.x - x, q.y - y),
          stufe = nahDran && d < 90 ? 2 : d < (klein ? 200 : 380) ? 1 : 0,
          key = q.art * 3 + stufe;
        if (d > RAUM) continue;
        if (!eimer.has(key)) eimer.set(key, []);
        eimer.get(key).push(q);
        baumzahl++;
      }
    }
    for (const n of baumnetze.values()) for (const m of n) m.visible = false;
    for (const [key, liste] of eimer) {
      let n = baumnetze.get(key);
      if (!n || n[0].instanceMatrix.count < liste.length) {
        n?.forEach((m) => (m.removeFromParent(), m.dispose()));
        n = pflanzen(floor(key / 3), key % 3).map(([form, st]) => {
          const m = new THREE.InstancedMesh(form, st, Math.ceil(liste.length * 1.5) + 24);
          m.castShadow = key % 3 > 0;
          m.receiveShadow = true;
          m.frustumCulled = false;
          baumgruppe.add(m);
          return m;
        });
        baumnetze.set(key, n);
      }
      liste.forEach((q, i) => {
        for (const m of n) setze(m, i, q.x - x, q.h, q.y - y, q.dreh, q.g);
      });
      for (const m of n) {
        m.count = liste.length;
        m.visible = true;
        m.instanceMatrix.needsUpdate = true;
      }
    }
    return true;
  }

  // ---------- Was liegen soll ----------
  let horizont = null,
    neu = true;
  function baueUmher(x, y, alles) {
    let frei = alles ? 1e9 : ruhig ? 6 : 2; // so viele neue Stücke je Bild, damit nichts stockt
    const reihe = (f, soll, baue, viel = false) => {
      f.raeume(soll);
      for (const k of soll) {
        if (f.da.has(k)) continue;
        if (!viel && frei <= 0) break;
        frei--;
        const g = baue(k);
        f.da.set(k, g);
        welt.add(g);
        neu = true;
      }
    };
    const weg = ABSCHNITTE.map((q) => [hypot(q.x - x, q.y - y), q.id]).filter(([d]) => d < WEIT + LANG / 2);
    reihe(strecke, new Set(weg.sort((a, b) => a[0] - b[0]).map((q) => q[1])), baueAbschnitt);
    const knoten = N.kliste.map((k) => [hypot(k.x - x, k.y - y), k.id]).filter(([d]) => d < WEIT);
    reihe(plaetze, new Set(knoten.sort((a, b) => a[0] - b[0]).map((q) => q[1])), bauePlatz);
    const nahe = (l, r, f = (h) => h.id) => new Set(l.filter((h) => { const o = B.ort(h.s); return hypot(o.x - x, o.y - y) < r; }).map(f)); // prettier-ignore
    const finde = (id) => B.halte.find((h) => h.id === id);
    reihe(bahnhoefe, nahe(B.halte, 5 * KM), (id) => baueBahnhof(finde(id)), true);
    const orte = N.staedte.filter((q) => hypot(q.x - x, q.y - y) < 13 * KM);
    reihe(staedte, new Set(orte.map((q) => q.id)), (id) => baueStadt({ id }), true);
    reihe(hoefe, nahe(B.halte.filter((h) => h.art === 'feld'), klein ? 1.6 * KM : 2.6 * KM), (id) => baueHof(finde(id)), true); // prettier-ignore
    const felder = new Set();
    B.sonne.forEach((q, i) => hypot(q.x - x, q.y - y) < (klein ? 5 : 8) * KM && felder.add(i));
    reihe(sonnen, felder, (i) => {
      const q = B.sonne[i],
        g = setzeOrt(new THREE.Group(), [q.x, q.y]);
      netz(g, FORM.sonnenform(B, q), fest, { nimmt: false });
      return g;
    });
    const platten = [],
      [ci, cj] = [floor(x / KACHEL), floor(y / KACHEL)],
      r = Math.ceil(KACHELWEIT / KACHEL);
    for (let i = ci - r; i <= ci + r; i++)
      for (let j = cj - r; j <= cj + r; j++) {
        const d = hypot((i + 0.5) * KACHEL - x, (j + 0.5) * KACHEL - y);
        if (d < KACHELWEIT + KACHEL * 0.7 && vorhanden.has(i + '|' + j)) platten.push([d, i + '|' + j]);
      }
    const vorher = [...kacheln.da.keys()].join();
    reihe(kacheln, new Set(platten.sort((a, b) => a[0] - b[0]).map((q) => q[1])), baueKachel);
    for (const g of kacheln.da.values()) if (g.userData.zeige(liegtDa)) neu = true;
    const liegt = (i, j) => kacheln.da.has(i + '|' + j);
    if (!horizont || hypot(horizont.ort[0] - x, horizont.ort[1] - y) > 9 * KM) {
      horizont?.netz.removeFromParent();
      horizont?.form.dispose();
      horizont = FORM.fernform(B, B.land, x, y, liegt);
      horizont.netz = setzeOrt(new THREE.Mesh(horizont.form, weit), horizont.ort);
      horizont.netz.frustumCulled = false;
      welt.add(horizont.netz);
    } else if (vorher !== [...kacheln.da.keys()].join()) horizont.schneide(liegt);
    return frei <= 0;
  }

  // ---------- Züge ----------
  const spitze = merke(FORM.wagenform(true)),
    mittel = merke(FORM.wagenform(false)),
    zug3 = () =>
      [spitze, mittel, spitze].map((f) => {
        const n = new THREE.Mesh(f, fest);
        n.frustumCulled = false;
        gruppe.add(n);
        return n;
      }),
    [eigener, gegen] = [zug3(), zug3()],
    AX = new THREE.Vector3(),
    AY = new THREE.Vector3(),
    AZ = new THREE.Vector3();
  /** Lage eines Punktes auf dem rechten Gleis in Fahrtrichtung r, in der Welt */
  const aufGleis = (s, r) => {
    const o = B.ort(s),
      b = (r * GLEIS) / 2;
    return { x: o.x - o.ty * b - basis[0], y: o.y + o.tx * b - basis[1], h: o.h, tx: o.tx * r, ty: o.ty * r, steil: o.steil * r }; // prettier-ignore
  };
  function stelleZug(netze, s, r) {
    netze.forEach((n, i) => {
      const o = aufGleis(s + r * (1 - i) * WAGEN, r),
        k = i === 2 ? -1 : 1; // der letzte Wagen schaut nach hinten
      AX.set(o.tx * k, o.steil * k, o.ty * k).normalize();
      AZ.set(-AX.z, 0, AX.x).normalize();
      AY.crossVectors(AZ, AX);
      n.matrix.makeBasis(AX, AY, AZ).setPosition(o.x, o.h, o.y);
      n.matrixAutoUpdate = false;
      n.matrixWorldNeedsUpdate = true;
    });
  }
  const zug = { s: B.halte.find((h) => h.id === 'stadt').s, v: 0 },
    begegnung = { s: -1e9, rest: 0, r: 1 };
  let modus = 'zug', // 'zug' im Wagen, 'aussen' daneben, 'feld' ausgestiegen, 'weg' auf Straßen und Wegen
    r = -1, // Fahrtrichtung: 1 = nach Süden
    ziel = null,
    halt = B.halte.find((h) => h.id === 'stadt'),
    raffung = 10,
    platz = { a: ZUG.l / 2 - 10.4, b: 1.45 },
    winkel = null;
  let ernte = 0,
    erntet = false,
    zaehlt = null;
  /** Trägt den Nullpunkt mit; gibt zurück, um wie viel er gewandert ist */
  const wendeBasis = (o = B.ort(zug.s)) => {
    if (hypot(o.x - basis[0], o.y - basis[1]) < 9 * KM) return null;
    const alt = [...basis];
    [basis[0], basis[1]] = [o.x, o.y].map((v) => round(v / FORM.FLURMASS) * FORM.FLURMASS);
    welt.position.set(-basis[0], 0, -basis[1]);
    return [basis[0] - alt[0], basis[1] - alt[1]];
  };
  wendeBasis();
  const imWagen = () => {
    const o = aufGleis(zug.s + r * WAGEN, r),
      { a, b } = platz;
    return { x: o.x + o.tx * a - o.ty * b, y: o.y + o.ty * a + o.tx * b, h: o.h + ZUG.boden + o.steil * a, w: atan2(o.ty, o.tx) + PI / 2 }; // prettier-ignore
  };
  const hofBei = () => {
    const h = halt?.art === 'feld' ? hoefe.da.get(halt.id) : null;
    return h?.userData.hof;
  };
  const drehung = (n) => ((n % (2 * PI)) + 3 * PI) % (2 * PI) - PI; // prettier-ignore

  const ort = {
    id: 'bahn',
    plan: { regen_mm: 300 },
    art: '',
    bahn: B,
    basis,
    boden: (x, y) => N.boden(x + basis[0], y + basis[1]),
    stand(x, y) {
      if (modus === 'weg') return N.stand(x + basis[0], y + basis[1]);
      if (modus !== 'feld') return imWagen().h;
      const [X, Y] = [x + basis[0], y + basis[1]],
        g = B.boden(X, Y),
        q = B.naechst(X, Y);
      if (!q || !halt || abs(q.b) > STEIG.innen + STEIG.breit) return g;
      const lang = 55,
        a = abs(q.s - halt.s) - lang,
        h = B.ort(q.s).h;
      if (abs(q.b) < STEIG.innen) return max(g, h - 0.4);
      return a < 0 ? h + STEIG.h : a < 24 ? max(g, h + STEIG.h - ((STEIG.h + UNTERBAU + 0.6) * a) / 24) : g;
    },
    /** Zu Fuß bleibt man in der Nähe des Halts und dem Gleis fern */
    frei(x, y, vx, vy) {
      if (modus === 'weg') return N.frei(...[x, y, vx, vy].map((v, i) => v + basis[i % 2]));
      const H = hofBei();
      if (!H) return false;
      const [a, b] = H.ein(x + basis[0], y + basis[1]),
        P = HOF.pferch,
        amZaun = (u, v, d) => abs(abs(u) - d) < 1.6 && v;
      if (b < STEIG.innen + 1 || hypot(a, b) > HOF.halb) return false;
      const [u, v] = [a - P.a, b - P.b];
      if (amZaun(u, abs(v) < P.t / 2 + 1, P.l / 2)) return false;
      if (amZaun(v, abs(u) < P.l / 2 + 1, P.t / 2) && !(v > 0 && abs(u) < P.tor / 2)) return false;
      return true;
    },
    fahrende(t, x, y, weit) {
      if (klein && modus !== 'weg') return [];
      return N.fahrende(t, x + basis[0], y + basis[1], weit).map((f) => ({
        ...f,
        x: f.x - basis[0],
        y: f.y - basis[1],
      }));
    },
    leute(t, schabbat, mx, my) {
      const aus = [];
      if (modus === 'weg') {
        for (const m of N.wandernde(t, mx + basis[0], my + basis[1], 690, schabbat)) aus.push({ x: m.x - basis[0], y: m.y - basis[1], h: m.h, w: m.w, farbe: m.z, geht: true, art: m.z > 0.9 ? 'kind' : 'gross' }); // prettier-ignore
        // Wer auf den Bus oder auf Freunde wartet
        for (const k of N.knotenBei(mx + basis[0], my + basis[1], 690)) {
          if (k.r < 20 || !N.namen(k.id.replace('tor-', ''))) continue;
          for (let i = 0; i < 7; i++) {
            const w = zufall(i + k.x) * 2 * PI,
              d = k.r - 4 - zufall(i * 3) * 9,
              [x, y] = [k.x + d * cos(w), k.y + d * sin(w)];
            if (N.umgebung(x, y).some((q) => q.d < 17)) continue;
            aus.push({ x: x - basis[0], y: y - basis[1], h: N.knotenhoehe(k, x, y), w: w + PI + zufall(i * 9) - 0.5, farbe: zufall(i * 7), geht: false, art: i === 3 ? 'kind' : i === 5 ? 'alt' : 'gross' }); // prettier-ignore
          }
        }
      }
      if (modus === 'zug' || modus === 'aussen') {
        const o = aufGleis(zug.s + r * WAGEN, r);
        FORM.SITZE.forEach(([a, b], i) => {
          if (zufall(i * 3 + 5) < 0.45 || hypot(a - platz.a, b - platz.b) < 3.4) return;
          aus.push({ x: o.x + o.tx * a - o.ty * b, y: o.y + o.ty * a + o.tx * b, h: o.h + ZUG.boden + 0.25 + o.steil * a, w: atan2(o.ty, o.tx), art: i % 7 === 3 ? 'kind' : 'alt', farbe: zufall(i + 0.4), geht: false }); // prettier-ignore
        });
      }
      for (const h of B.halte) {
        const o = B.ort(h.s);
        if (modus === 'weg' ? hypot(o.x - basis[0] - mx, o.y - basis[1] - my) > 900 : abs(h.s - zug.s) > 900) continue;
        if (h.art === 'stadt')
          for (let i = 0; i < 26; i++) {
            const a = (zufall(i + h.s) - 0.5) * STEIG.l * 0.8,
              seite = i % 2 ? 1 : -1,
              b = seite * (STEIG.innen + 3 + zufall(i + 0.6) * 9);
            aus.push({ x: o.x + o.tx * a - o.ty * b - basis[0], y: o.y + o.ty * a + o.tx * b - basis[1], h: B.ort(h.s + a).h + STEIG.h, w: atan2(o.ty, o.tx) - (seite * PI) / 2 + (zufall(i) - 0.5) * 2, farbe: zufall(i * 7), geht: false, art: i % 6 === 4 ? 'kind' : 'gross' }); // prettier-ignore
          }
        const H = hoefe.da.get(h.id)?.userData.hof;
        if (H)
          for (const m of H.leute(t, {
            geerntet: h === halt ? ernte : 0,
            erntet: h === halt && erntet,
            zaehlt: h === halt && zaehlt != null,
            schabbat,
          })) {
            // prettier-ignore
            const [x, y] = H.aus(m.a, m.b);
            aus.push({ ...m, x: x - basis[0], y: y - basis[1], h: B.boden(x, y) + 0.25 });
          }
      }
      return aus;
    },
  };

  let bauzeit = true; // alles auf einmal bauen, etwa nach einem Sprung
  function springe(h) {
    [halt, zug.s, zug.v, ziel, winkel] = [h, h.s, 0, null, null];
    [ernte, erntet, zaehlt, begegnung.s] = [0, false, null, -1e9];
    N.setze(null);
    wendeBasis();
    bauzeit = true;
    gesetzt = '';
  }
  const naechster = (richtung, art = 'stadt') => {
    const l = B.halte.filter((h) => h.art === art && (h.s - zug.s) * richtung > 40);
    return (richtung > 0 ? l[0] : l.at(-1)) ?? null;
  };
  /** Wer an der Bahn entlang geht oder fährt, sieht ab und zu einen Zug */
  function vorueber(x, y, dt, schabbat) {
    const q = schabbat ? null : N.umgebung(x, y).find((z) => z.L === B);
    if (begegnung.s > 0) {
      begegnung.s -= begegnung.r * B.erlaubt(max(0, min(B.LAENGE, begegnung.s))) * dt;
      if (schabbat || begegnung.s < WAGEN * 3 || begegnung.s > B.LAENGE - WAGEN * 3 || abs(begegnung.s - begegnung.um) > 6 * KM) begegnung.s = -1e9; // prettier-ignore
      return;
    }
    begegnung.rest -= dt;
    if (!q || begegnung.rest > 0) return;
    begegnung.r = zufall(x) < 0.5 ? 1 : -1;
    begegnung.um = q.s;
    begegnung.s = max(WAGEN * 4, min(B.LAENGE - WAGEN * 4, q.s + begegnung.r * 2.2 * KM));
    begegnung.rest = 45;
  }
  const steuer = {
    halte: B.halte,
    /** An einem Halt in den Zug; ohne Angabe dort, wo er steht */
    steigEin(id) {
      const h = B.halte.find((q) => q.id === id);
      // Ohne Angabe bleibt der Zug, wo er ist, auch mitten auf der Strecke
      if ((h && h !== halt) || modus === 'feld' || modus === 'weg') springe(h ?? halt ?? naechster(r) ?? naechster(-r));
      if (!ziel && !naechster(r)) r = -r;
      modus = 'zug';
      platz = { a: ZUG.l / 2 - 10.4, b: 1.45 };
      const o = imWagen();
      winkel = o.w;
      return { welt: 'ort', fuss: { x: o.x, y: o.y, w: o.w + 1.02, neigung: 0 } };
    },
    /** Auf dem Feld aussteigen; wohin: 'steig' | 'korn' | 'frucht' | 'herde' | 'zaehlen' */
    steigAus(id, wohin = 'steig') {
      const h = B.halte.find((q) => q.id === id) ?? halt;
      if (h !== halt || abs(zug.s - h.s) > 1) springe(h);
      modus = 'feld';
      const H = BAHN.erzeugeHof(B, h.stamm),
        { korn: K, frucht: F, pferch: P, herde: W } = HOF,
        // Platz und Blickziel
        [a, b, za, zb, neigung] = {
          steig: [-9, 42, 20, 190, 0.0],
          korn: [K.a1 + 13, K.b0 - 16, K.a1 - 40, K.b0 + 34, -0.05],
          frucht: [F.a0 - 12, F.b0 - 13, F.a0 + 46, F.b0 + 42, 0.0],
          herde: [P.a + 24, P.b + 26, W.a - 6, W.b, -0.05],
          zaehlen: [P.a + 13, P.b + P.t / 2 + 21, P.a - 1.5, P.b + P.t / 2, -0.12],
        }[wohin],
        [x, y] = H.aus(a, b),
        [zx, zy] = H.aus(za, zb);
      return { welt: 'ort', fuss: { x: x - basis[0], y: y - basis[1], w: atan2(zy - y, zx - x) + PI / 2, neigung } };
    },
    /** Auf Straßen und Wegen, am Ort [x, y] vom Haus aus mit Blick nach w; h = Höhe, wenn es eine Brücke ist */
    aufWeg({ x, y, w = 0, h = null }) {
      const vorher = modus === 'weg' && hypot(x - basis[0], y - basis[1]) < 9 * KM;
      modus = 'weg';
      [ernte, erntet, zaehlt] = [0, false, null];
      if (!vorher) ((bauzeit = true), (gesetzt = ''), wendeBasis({ x, y }));
      N.setze(h);
      return { welt: 'ort', fuss: { x: x - basis[0], y: y - basis[1], w, neigung: 0 } };
    },
    /** Lage in der Welt → vom Haus aus */
    vomHaus: (x, y) => [x + basis[0], y + basis[1]],
    wege: N,
    /** Los: in Richtung 1 (Süden) oder −1 (Norden) bis zum nächsten Halt oder zu einem bestimmten */
    los(richtung = r, id) {
      const h = id ? B.halte.find((q) => q.id === id) : naechster(richtung);
      if (!h || modus === 'feld' || modus === 'weg') return null;
      const nr = sign(h.s - zug.s) || richtung;
      if (nr !== r) {
        r = nr;
        winkel = null;
        wechsel = true;
      }
      ziel = h;
      begegnung.rest = 2500 + zufall(h.s) * 9000;
      return h;
    },
    /** Unterwegs: auf dem Feld halten, wenn der Zug noch bremsen kann */
    feldVoraus() {
      if (!ziel) return null;
      const h = naechster(r, 'feld');
      return h && (ziel.s - h.s) * r > 0 && abs(h.s - zug.s) > zug.v ** 2 / (2 * BAHN.FAHRT.antritt) + 400 ? h : null;
    },
    raffe: (n) => (raffung = n),
    /** Neben dem Zug oder darin */
    aussen(an) {
      if (modus === 'feld' || modus === 'weg') return null;
      modus = an ? 'aussen' : 'zug';
      const o = aufGleis(zug.s, r);
      if (an) return { welt: 'ort', x: o.x, y: o.y, h: 6 + o.h - ort.boden(o.x, o.y), d: 230, az: atan2(o.ty, o.tx) + PI / 2 + 0.75 * r, el: 0.2 }; // prettier-ignore
      return steuer.steigEin();
    },
    /** Schabbat: Der Zug ist vorher angekommen und steht */
    ruhe() {
      if (!ziel) return null;
      const h = ziel;
      springe(h);
      return modus === 'aussen' ? steuer.aussen(true) : steuer.steigEin();
    },
    ernte() {
      if (ernte < 1) erntet = true;
    },
    zaehle: () => (zaehlt = zaehlt == null || zaehlt > HOF_ENDE() ? 0 : zaehlt),
    /** Alles sofort: für die Prüfung und wenn keine Bewegung gewünscht ist */
    vor(sekunden) {
      if (erntet) [ernte, erntet] = [1, false];
      if (zaehlt != null) zaehlt += sekunden;
      if (ziel) B.fahre(zug, ziel.s, sekunden);
    },
    lage: () => ({
      modus,
      halt,
      ziel,
      richtung: r,
      raffung,
      s: zug.s,
      v: zug.v * ELLE * 3.6,
      hoehe: B.ort(zug.s).h * ELLE,
      bau: B.bauart(zug.s),
      rest: ziel ? abs(ziel.s - zug.s) / KM : 0,
      ernte,
      erntet,
      gezaehlt: zaehlt == null ? null : max(0, min(hofBei()?.tiere.length ?? 0, floor(zaehlt / BAHN.ZAEHLT) + 1)),
      tiere: hofBei()?.tiere.length ?? 0,
      vor: naechster(1),
      zurueck: naechster(-1),
    }),
  };
  const HOF_ENDE = () => (hofBei()?.tiere.length ?? 0) * BAHN.ZAEHLT;
  let wechsel = false;

  const schilder = new THREE.Group();
  gruppe.add(schilder);
  for (const z of [...N.ziele.filter((q) => q.art === 'ort'), { knoten: 'tor-jericho', name: 'Ebene von Jericho' }]) {
    const k = N.knoten.get(z.knoten),
      s = schild([z.name], { gross: 0.024 });
    s.userData = { ort: [k.x, k.y, k.h + 26], bis: 5000 };
    schilder.add(s);
  }
  for (const h of B.halte) {
    const o = B.ort(h.s),
      s = schild(h.art === 'stadt' ? [h.name, ...(h.stamm ? ['Hauptstadt ' + h.stamm] : [])] : [h.stamm, 'Halt auf dem Feld'], { gross: 0.026 }); // prettier-ignore
    s.userData = { ort: [o.x, o.y, o.h + 34], bis: h.art === 'stadt' ? 9000 : 2600 };
    schilder.add(s);
  }

  return {
    ort,
    gruppe,
    schilder,
    steuer,
    get baeume() {
      return baumzahl;
    },
    /** Kein Schattenwurf neu berechnen, solange die Landschaft vorüberfliegt */
    get eilt() {
      return !!ziel && modus !== 'weg';
    },
    basis,
    /** Ein Bild weiter: führt den Zug und trägt den Geher oder den Blick mit. Gibt true zurück, wenn der Zug eben hält */
    fahre(dt, geher, blick, zuFuss, schabbat) {
      let da = false;
      if (erntet) {
        ernte = min(1, ernte + dt / 16);
        if (ernte === 1) erntet = false;
      }
      if (zaehlt != null) zaehlt += dt;
      if (modus === 'feld') return false;
      if (modus === 'weg') {
        const wer = zuFuss ? geher : blick,
          d = wendeBasis({ x: wer.x + basis[0], y: wer.y + basis[1] });
        if (d) {
          for (const g of [geher, blick]) ((g.x -= d[0]), (g.y -= d[1]));
          gesetzt = '';
          neu = true;
        }
        vorueber(wer.x + basis[0], wer.y + basis[1], dt, schabbat);
        return false;
      }
      begegnung.r = r;
      if (ziel && !schabbat) {
        const vor = zug.s;
        if (B.fahre(zug, ziel.s, dt * raffung)) [halt, ziel, da] = [ziel, null, true];
        else halt = null;
        begegnung.rest -= abs(zug.s - vor);
        if (begegnung.rest < 0 && abs(begegnung.s - zug.s) > 1.4 * KM && zug.v > 40) {
          begegnung.s = zug.s + r * 1.35 * KM;
          begegnung.rest = 9000 + zufall(zug.s) * 24000;
        }
        begegnung.s -= r * B.erlaubt(max(0, min(B.LAENGE, begegnung.s))) * dt * raffung;
      }
      wendeBasis();
      if (modus === 'aussen') {
        const o = aufGleis(zug.s, r),
          w = atan2(o.ty, o.tx);
        [blick.x, blick.y, blick.h] = [o.x, o.y, o.h + 6];
        if (winkel != null) blick.az += drehung(w - winkel);
        winkel = w;
        return da;
      }
      if (!zuFuss) return da;
      // Im Wagen gehen: längs und quer, zwischen den Sitzen hindurch
      const o0 = imWagen(),
        kurs = geher.w - o0.w,
        v = 6 * dt;
      if (geher.vor || geher.seit) {
        const l = cos(kurs) * geher.vor - sin(kurs) * geher.seit,
          q = sin(kurs) * geher.vor + cos(kurs) * geher.seit;
        platz.a = max(-ZUG.l / 2 + 1.5, min(ZUG.l / 2 - 5.4, platz.a + l * v));
        const sitzreihe = platz.a < ZUG.l / 2 - 13.4,
          halb = sitzreihe ? 0.75 : 1.9;
        platz.b = max(-halb, min(halb, platz.b + q * v));
      }
      const o = imWagen();
      if (wechsel) {
        geher.w = o.w + 1.02;
        wechsel = false;
      } else if (winkel != null) geher.w += drehung(o.w - winkel);
      winkel = o.w;
      [geher.x, geher.y] = [o.x, o.y];
      return da;
    },
    bewege(t, x, y, { schabbat, zuFuss }) {
      const [X, Y] = [x + basis[0], y + basis[1]],
        amWeg = modus === 'weg';
      neu = false;
      baueUmher(X, Y, bauzeit);
      bauzeit = false;
      if (setzeBaeume(X, Y, zuFuss && (modus === 'feld' || amWeg))) neu = true;
      stelleZug(eigener, zug.s, r);
      const da = (amWeg || abs(begegnung.s - zug.s) < 4 * KM) && begegnung.s > WAGEN * 2 && begegnung.s < B.LAENGE - WAGEN * 2 && !schabbat; // prettier-ignore
      for (const n of gegen) n.visible = da;
      if (da) stelleZug(gegen, begegnung.s, -begegnung.r);
      for (const [id, g] of hoefe.da) {
        const H = g.userData.hof,
          hier = halt?.id === id;
        for (const m of H.korn) m.count = round(m.instanceMatrix.count * (hier ? 1 - ernte : 1));
        const zahl = Object.fromEntries(Object.keys(H.netze).map((k) => [k, 0]));
        let rot = 0;
        for (const q of H.herde(t, hier ? zaehlt : null, schabbat)) {
          const [px, py] = H.aus(q.a, q.b),
            art = H.flur.herde === 'rind' ? 'rind' : q.ziege ? 'ziege' : 'schaf',
            k = art + !!q.frisst,
            gross = 0.88 + q.hell * 0.24,
            h = B.boden(px, py);
          setze(H.netze[k], zahl[k]++, px - H.ort[0], h, py - H.ort[1], q.w, gross);
          if (q.rot && rot < 8) setze(H.rot, rot++, px - H.ort[0], h + (art === 'rind' ? 2.75 : 1.74) * gross, py - H.ort[1], q.w); // prettier-ignore
        }
        for (const k in H.netze) {
          H.netze[k].count = zahl[k];
          H.netze[k].instanceMatrix.needsUpdate = true;
        }
        H.rot.count = rot;
        H.rot.instanceMatrix.needsUpdate = true;
      }
      return neu;
    },
    fertig() {
      bauzeit = true;
    },
    beschilder(p) {
      for (const s of schilder.children) {
        const [x, y, h] = s.userData.ort;
        s.position.set(x - basis[0], h, y - basis[1]);
        const d = p.distanceTo(s.position);
        s.visible = d < s.userData.bis && d > 170 && (modus === 'aussen' || modus === 'weg' || B.bauart(zug.s) !== 2);
      }
    },
    entferne() {
      for (const f of [strecke, kacheln, bahnhoefe, staedte, sonnen, hoefe, plaetze]) f.raeume(new Set());
      for (const n of [...baumnetze.values()].flat()) n.dispose();
      horizont?.form.dispose();
      for (const w of weg) w.dispose();
      for (const s of schilder.children) (s.material.map.dispose(), s.material.dispose());
      gruppe.removeFromParent();
    },
  };
}
