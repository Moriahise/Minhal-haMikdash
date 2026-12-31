// Setzt eine Stadt der Blaupause aus ihren Formen zusammen und lädt ihre Daten. Benutzt von szene.js.
import * as THREE from 'three';
import { entpacke, erzeugeOrt } from './ort.js';
import { malePlan } from './ortbild.js';
import * as BAU from './ortbau.js';
import { Form, farbe, schild } from './formen.js';

const { floor, ceil, max, min } = Math;
/** Die Entwürfe liegen auf derselben Seite neben /3d/; eine zweite Kopie gibt es nicht. */
const ORDNER = '../blaupause/data/staedte/';
const geladen = new Map();
/** Entwurf und Gelände einer Stadt holen; ein Fehlschlag wird nicht gemerkt, damit man es noch einmal versuchen kann */
export function ladeOrt(id) {
  if (!geladen.has(id)) {
    const hole = async (datei) => {
      const a = await fetch(new URL(ORDNER + datei, document.baseURI));
      if (!a.ok) throw new Error(`${datei}: ${a.status}`);
      return a;
    };
    const p = Promise.all([hole(id + '.json').then((a) => a.json()), hole(id + '.hoehe').then((a) => a.arrayBuffer())])
      .then(async ([plan, hoehe]) => erzeugeOrt(plan, await entpacke(hoehe)))
      .catch((e) => {
        geladen.delete(id);
        throw e;
      });
    geladen.set(id, p);
  }
  return geladen.get(id);
}

const ZEICHEN = { synagoge: ['בֵּית הַכְּנֶסֶת', 1500], beitmidrasch: ['בֵּית הַמִּדְרָשׁ', 1300], hochbehaelter: ['מַיִם', 5000], klaeranlage: ['מַיִם', 4000], garten: ['דֻּשְׁנָהּ שֶׁל יְרִיחוֹ', 7000] }; // prettier-ignore
export function baueOrt(ort, { stoff, waende, lampen, klein }) {
  const gruppe = new THREE.Group(),
    weg = [],
    merke = (x) => (weg.push(x), x),
    netz = (form, st, schatten = true) => {
      const n = new THREE.Mesh(merke(form), st);
      n.castShadow = schatten;
      n.receiveShadow = true;
      gruppe.add(n);
      return n;
    },
    fest = merke(stoff()),
    beid = merke(stoff({ side: THREE.DoubleSide }));
  // Boden: das ganze Fenster grob, die Stadt darin mit einem feineren Bild
  const { nah, radius } = ort,
    bildstoff = (flaeche, px, genau) => {
      const t = merke(new THREE.CanvasTexture(malePlan(ort, flaeche, px, genau)));
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      const st = merke(new THREE.MeshLambertMaterial({ map: t, alphaTest: genau ? 0.5 : 0 }));
      st.onBeforeCompile = koernung;
      return st;
    },
    r = radius + 70,
    i0 = max(1, floor((-r - nah.x0) / nah.schritt)),
    i1 = min(nah.n - 2, ceil((r - nah.x0) / nah.schritt)),
    j0 = max(1, floor((-r - nah.y0) / nah.schritt)),
    j1 = min(nah.n - 2, ceil((r - nah.y0) / nah.schritt)),
    stadt = {
      x0: nah.x0 + i0 * nah.schritt,
      y0: nah.y0 + j0 * nah.schritt,
      weite: max(i1 - i0, j1 - j0) * nah.schritt,
    },
    ganz = { x0: nah.x0, y0: nah.y0, weite: (nah.n - 1) * nah.schritt };
  netz(BAU.feld(ort, [i0, i1, j0, j1], stadt), bildstoff(stadt, klein ? 2048 : 4096, true), false);
  netz(
    BAU.feld(ort, [0, nah.n - 1, 0, nah.n - 1], ganz, (a, b) => a >= i0 && a < i1 && b >= j0 && b < j1),
    bildstoff(ganz, klein ? 1024 : 2048, false),
    false,
  );
  const weit = merke(stoff({ polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 4 }));
  weit.onBeforeCompile = koernung;
  netz(BAU.umgebung(ort), weit, false);
  if (ort.pegel != null) {
    // Das Salzmeer, geheilt nach Jecheskel 47:8–9
    const f = new Form(),
      R = 41600;
    f.viereck([-R, R, ort.pegel], [R, R, ort.pegel], [R, -R, ort.pegel], [-R, -R, ort.pegel], farbe('#4f93ab'));
    netz(f.fertig(), fest, false);
  }
  for (const [wand, erd, dach] of BAU.haeuser(ort)) {
    netz(wand, waende[0]);
    netz(erd, waende[1]);
    netz(dach, fest);
  }
  netz(BAU.schmuck(ort), beid);
  netz(BAU.synagogen(ort), beid);
  const wasser = merke(stoff({ transparent: true, opacity: 0.84 })),
    [dinge, licht, nass] = BAU.ausstattung(ort);
  netz(dinge, beid);
  netz(licht, lampen, false);
  netz(nass, fest, false);
  if (ort.art === 'terrassen' || ort.art === 'palmen') {
    const [stein, wand, bogen, leuchten, kanal] = BAU[ort.art === 'terrassen' ? 'terrassen' : 'palmenstadt'](ort);
    netz(stein, beid);
    netz(wand, waende[2]);
    netz(bogen, waende[3]);
    netz(leuchten, lampen, false);
    if (kanal) netz(kanal, wasser, false);
  }
  // Bäume
  const formen = BAU.baumformen(klein ? 6 : 8),
    M = new THREE.Matrix4(),
    G = new THREE.Vector3(),
    orte = BAU.baeume(ort, klein ? 0.55 : 1);
  let zahl = 0;
  for (const a in formen) {
    merke(formen[a]);
    if (!orte[a].length) continue;
    const n = merke(new THREE.InstancedMesh(formen[a], beid, orte[a].length));
    orte[a].forEach(([x, y, g, h], i) => n.setMatrixAt(i, M.makeRotationY(i * 2.4).scale(G.set(g, g, g)).setPosition(x, h, y))); // prettier-ignore
    n.castShadow = n.receiveShadow = true;
    n.frustumCulled = false;
    gruppe.add(n);
    zahl += orte[a].length;
  }
  // Schilder
  const schilder = new THREE.Group();
  const zeige = (zeilen, x, y, h, bis, gross = 0.03) => {
    const s = schild(zeilen, { gross });
    s.position.set(x, ort.boden(x, y) + h, y);
    s.userData = { bis };
    schilder.add(s);
  };
  for (const s of ort.sonder) {
    const z = ZEICHEN[s.typ];
    if (z && !(ort.art === 'terrassen' && s.haupt && s.typ === 'synagoge')) zeige([z[0], s.name], s.x, s.y, s.typ === 'synagoge' ? 74 : 46, s.haupt ? 3200 : z[1], 0.026); // prettier-ignore
  }
  for (const d of ort.denkmale) if (d.art === 'hauptdenkmal') zeige([ort.plan.antik], d.x, d.y, 90, 16000);
  if (ort.ufer) zeige(['יָם הַמֶּלַח', 'Salzmeer'], ort.ufer.x + 2600 * Math.cos(ort.ufer.w), ort.ufer.y + 2600 * Math.sin(ort.ufer.w), 260, 40000); // prettier-ignore
  if (ort.art === 'terrassen') zeige(['בֵּית הַכְּנֶסֶת', 'Hauptsynagoge und Lehrhaus'], 0, 0, 172, 3600);
  if (ort.art === 'palmen') zeige(['חֲצִי מִשְׁמָר', 'Haus der halben Wache'], ...ort.aus(20, 0), 100, 3600);
  gruppe.add(schilder);
  return {
    ort,
    gruppe,
    schilder,
    baeume: zahl,
    /** Nur Schilder, die man von hier lesen kann */
    beschilder(p, zuFuss) {
      for (const s of schilder.children) {
        const d = p.distanceTo(s.position),
          { bis } = s.userData;
        s.visible = d < (zuFuss ? min(bis, 1100) : bis) && d > min(200, bis * 0.03);
      }
    },
    entferne() {
      for (const w of weg) w.dispose();
      for (const s of schilder.children) (s.material.map.dispose(), s.material.dispose());
      gruppe.removeFromParent();
    },
  };
}
/** Feines Korn auf dem Boden, nur aus der Nähe, damit das Bild unter den Füßen nicht verschwimmt */
function koernung(p) {
  p.vertexShader = p.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vOrt; varying float vSteil;')
    .replace(
      '#include <fog_vertex>',
      '#include <fog_vertex>\nvOrt = (modelMatrix * vec4(transformed, 1.0)).xyz; vSteil = 1.0 - normal.y;',
    );
  p.fragmentShader = p.fragmentShader
    .replace(
      '#include <common>',
      '#include <common>\nvarying vec3 vOrt; varying float vSteil;\nfloat korn(vec2 q) { vec2 i = floor(q), f = fract(q); f = f * f * (3.0 - 2.0 * f); vec4 s = fract(sin(vec4(dot(i, vec2(12.99, 78.23)), dot(i + vec2(1, 0), vec2(12.99, 78.23)), dot(i + vec2(0, 1), vec2(12.99, 78.23)), dot(i + vec2(1, 1), vec2(12.99, 78.23)))) * 43758.5); return mix(mix(s.x, s.y, f.x), mix(s.z, s.w, f.x), f.y) - 0.5; }',
    )
    .replace(
      '#include <color_fragment>',
      `#include <color_fragment>
      {
        float d = distance(cameraPosition, vOrt), weg = 1.0 - smoothstep(80.0, 500.0, d), fern = 1.0 - smoothstep(600.0, 6000.0, d);
        diffuseColor.rgb *= 1.0 + weg * (korn(vOrt.xz * 2.3) * 0.13 + korn(vOrt.xz * 0.6) * 0.1) + fern * korn(vOrt.xz * 0.045) * 0.12 + (korn(vOrt.xz * 0.0021) * 0.16 + korn(vOrt.xz * 0.0083) * 0.14) * smoothstep(300.0, 2500.0, d);
        // Steile Hänge: Gesteinsbänder und Rinnen, damit die Felswand nicht wie Sand aussieht
        float fels = smoothstep(0.035, 0.2, vSteil), zeile = vOrt.y * 0.055 + korn(vOrt.xz * 0.004) * 3.0;
        float bank = korn(vec2(zeile, 3.7)) + 0.6 * korn(vec2(zeile * 3.1, 9.1));
        float rinne = korn(vOrt.xz * 0.013) + 0.7 * korn(vOrt.xz * 0.036);
        diffuseColor.rgb *= 1.0 + fels * (bank * 0.42 + rinne * 0.34);
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.04, 0.95, 0.86), fels * 0.6);
      }`,
    );
}
