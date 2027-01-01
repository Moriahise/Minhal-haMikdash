// Die Karte des Landes als Relief: Höhen und Bild kommen aus blaupause/data/land/ (staedtebau/land.py, Copernicus und
// ESA WorldCover). Darüber liegen die Anteile, die Gewässer und die Städte. Kartenraum in Kilometern; benutzt von szene.js.
import * as THREE from 'three';
import * as LAND from './land.js';
import { KM } from './bahn.js';
import { schild } from './formen.js';

const { min, max, hypot, ceil, abs } = Math;
/** Höhen sind vierfach überhöht, sonst wären die Berge auf dieser Karte kaum zu sehen */
export const UEBERHOEHT = 4;
const HOCH = UEBERHOEHT / 1000;
const ORDNER = '../blaupause/data/land/';
// prettier-ignore
const TOENE = ['#e0a458', '#7fae6a', '#d9c25a', '#5f9ea0', '#c9825b', '#a3b85c', '#d4a94e'];
const HIMMEL = '#a9c0ca';

let geladen = null;
/** Höhen und Bilder holen; ein Fehlschlag wird nicht gemerkt */
export function ladeLand() {
  const hole = async (datei) => {
      const a = await fetch(new URL(ORDNER + datei, document.baseURI));
      if (!a.ok) throw new Error(`${datei}: ${a.status}`);
      return a;
    },
    bild = async (datei) => createImageBitmap(await (await hole(datei)).blob(), { imageOrientation: 'flipY' });
  geladen ??= Promise.all([hole('land.hoehe').then((a) => a.arrayBuffer()), bild('nah.jpg'), bild('fern.jpg')])
    .then(async ([puffer, nah, fern]) => ({ ...(await LAND.entpackeLand(puffer)), bilder: { nah, fern } }))
    .catch((e) => {
      geladen = null;
      throw e;
    });
  return geladen;
}

/** Gitter eines Ausschnitts als Netz; loch: dort liegt schon das feinere */
function netzform(g, weite, loch) {
  const nx = ceil((g.nx - 1) / weite) + 1,
    ny = ceil((g.ny - 1) / weite) + 1,
    ort = new Float32Array(nx * ny * 3),
    uv = new Float32Array(nx * ny * 2),
    ecken = [],
    innen = (x, y, rand) =>
      loch && x > loch.x0 + rand && x < loch.x1 - rand && y > loch.y0 + rand && y < loch.y1 - rand;
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const [a, b] = [min(i * weite, g.nx - 1), min(j * weite, g.ny - 1)],
        [x, y] = [g.x0 + a * g.schritt, g.y0 + b * g.schritt],
        k = j * nx + i;
      // Unter dem Rand des feinen Gitters taucht das grobe weg, damit keine Naht klafft
      ort.set([x, g.z[b * g.nx + a] * HOCH - (innen(x, y, 0) ? 1.5 : loch ? 0.1 : 0), y], k * 3);
      uv.set([a / (g.nx - 1), 1 - b / (g.ny - 1)], k * 2);
      if (i && j && !innen(x - (g.schritt * weite) / 2, y - (g.schritt * weite) / 2, g.schritt * weite * 1.5))
        ecken.push(k - nx - 1, k - 1, k - nx, k - nx, k - 1, k);
    }
  const f = new THREE.BufferGeometry();
  f.setAttribute('position', new THREE.BufferAttribute(ort, 3));
  f.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  f.setIndex(ecken);
  return f;
}
const textur = (quelle, flip) => {
  const t = new THREE.Texture(quelle);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  t.flipY = flip;
  t.needsUpdate = true;
  return t;
};

/** Zeichen für eine Stadt, immer gleich groß auf dem Schirm. haupt: goldener Ring mit einem Haus */
function zeichen(haupt) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d'),
    kreis = (r, f) => {
      g.fillStyle = f;
      g.beginPath();
      g.arc(32, 32, r, 0, 7);
      g.fill();
    };
  if (haupt) {
    kreis(31, '#3a240d');
    kreis(28, '#f0c65a');
    kreis(21, '#8a3518');
    g.fillStyle = '#fff3d2';
    g.beginPath();
    for (const [x, y] of [[32, 17], [47, 31], [43, 31], [43, 45], [21, 45], [21, 31], [17, 31]]) g.lineTo(x, y); // prettier-ignore
    g.fill();
  } else {
    kreis(25, '#3a1c10');
    kreis(21, '#f4e3bd');
    kreis(15, '#b8552f');
  }
  return textur(c, true);
}

export function baueLand(land, { klein }) {
  const gruppe = new THREE.Group(),
    weg = [],
    merke = (x) => (weg.push(x), x),
    h = (x, y) => land.hoehe(x, y) * HOCH,
    { nah, fern } = land,
    lagen = {};
  // ---------- Boden und darüber die Farben der Anteile ----------
  for (const [name, g, weite, breit, hoch] of [
    ['nah', nah, klein ? 2 : 1, klein ? 720 : 1440, klein ? 960 : 1920],
    ['fern', fern, 1, 800, 857],
  ]) {
    const form = merke(netzform(g, weite, name === 'fern' && nah)),
      c = document.createElement('canvas'),
      malerei = merke(textur(c, true));
    Object.assign(c, { width: breit, height: hoch });
    const stoff = merke(
      new THREE.MeshBasicMaterial({ toneMapped: false, map: merke(textur(land.bilder[name], false)) }),
    );
    // Die Farben der Anteile liegen im selben Durchgang über dem Bild; ein zweites Netz kostete das Doppelte
    stoff.onBeforeCompile = (s) => {
      s.uniforms.decke = { value: malerei };
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform sampler2D decke;')
        .replace('#include <map_fragment>', '#include <map_fragment>\nvec4 lage = texture2D(decke, vMapUv);\ndiffuseColor.rgb = mix(diffuseColor.rgb, lage.rgb, lage.a);'); // prettier-ignore
    };
    gruppe.add(new THREE.Mesh(form, stoff));
    lagen[name] = { c, g, malerei };
  }
  /** Ein Band, das auf dem Gelände liegt */
  function band(punkte, breit, ton, { zu = false, ueber = 0.25, stoff = {} } = {}) {
    const p = [],
      alle = zu ? [...punkte, punkte[0]] : punkte;
    alle.forEach((a, i) => {
      if (!i) return void p.push(a);
      const v = alle[i - 1],
        n = max(1, ceil(hypot(a[0] - v[0], a[1] - v[1]) / 1.5));
      for (let k = 1; k <= n; k++) p.push([v[0] + ((a[0] - v[0]) * k) / n, v[1] + ((a[1] - v[1]) * k) / n]);
    });
    const ort = new Float32Array(p.length * 6),
      ecken = [];
    p.forEach(([x, y], i) => {
      const [a, b] = [p[max(0, i - 1)], p[min(p.length - 1, i + 1)]],
        l = hypot(b[0] - a[0], b[1] - a[1]) || 1,
        [qx, qy] = [((b[1] - a[1]) / l) * breit, (-(b[0] - a[0]) / l) * breit],
        // Über dem höchsten Punkt daneben, sonst schneidet der Hang das Band an
        o = max(h(x, y), h(x + qx, y + qy), h(x - qx, y - qy)) + ueber;
      ort.set([x + qx, o, y + qy, x - qx, o, y - qy], i * 6);
      if (i) ecken.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i, 2 * i - 1, 2 * i + 1);
    });
    const f = merke(new THREE.BufferGeometry());
    f.setAttribute('position', new THREE.BufferAttribute(ort, 3));
    f.setIndex(ecken);
    const n = new THREE.Mesh(f, merke(new THREE.MeshBasicMaterial({ color: ton, side: THREE.DoubleSide, toneMapped: false, ...stoff }))); // prettier-ignore
    n.renderOrder = 2;
    return n;
  }
  const wasser = '#3f8fb8',
    fluss = { ueber: klein ? 0.9 : 0.6 }; // über den Kanten der Dreiecke, sonst wirkt der Lauf gestrichelt
  gruppe.add(
    band(LAND.JORDAN_OBEN, 0.4, wasser, fluss),
    band(LAND.JORDAN, 0.5, wasser, fluss),
    band(land.strom.ost, 0.75, '#4fc0ee', fluss),
    band(land.strom.west, 0.75, '#4fc0ee', fluss),
  );

  // ---------- Anteile ----------
  const grenzen = {},
    S = LAND.HEBE;
  for (const art of ['raschi', 'mass']) {
    const g = (grenzen[art] = new THREE.Group());
    if (art === 'raschi') g.add(band(LAND.UMRISS, 0.55, '#fff0c4', { zu: true, ueber: 0.4 }));
    LAND.anteile(art).forEach((a) => {
      const p = LAND.flaeche(art, a).filter((q) => abs(q[1] - a.y1) < 1e-6);
      if (p.length > 1) g.add(band([[min(...p.map((q) => q[0])), a.y1], [max(...p.map((q) => q[0])), a.y1]], 0.3, '#fff0c4', { stoff: { transparent: true, opacity: 0.75 } })); // prettier-ignore
    });
    gruppe.add(g);
  }
  let rahmen = null;
  function male(art, gewaehlt) {
    const teile = LAND.anteile(art);
    for (const { c, g, malerei } of Object.values(lagen)) {
      const m = c.getContext('2d'),
        [u, v] = [c.width / (g.x1 - g.x0), c.height / (g.y1 - g.y0)];
      m.setTransform(1, 0, 0, 1, 0, 0);
      m.clearRect(0, 0, c.width, c.height);
      m.setTransform(u, 0, 0, v, -g.x0 * u, -g.y0 * v);
      const zug = (p) => {
        m.beginPath();
        p.forEach((q) => m.lineTo(...q));
        m.closePath();
      };
      if (art === 'raschi') {
        // Was außerhalb der Grenzen liegt, tritt zurück
        m.fillStyle = '#20262a59';
        m.beginPath();
        m.rect(g.x0, g.y0, g.x1 - g.x0, g.y1 - g.y0);
        LAND.UMRISS.forEach((q, i) => m[i ? 'lineTo' : 'moveTo'](...q));
        m.closePath();
        m.fill('evenodd');
      }
      teile.forEach((a, i) => {
        const p = LAND.flaeche(art, a);
        if (p.length < 3) return;
        const hier = a.name === gewaehlt;
        zug(p);
        m.globalAlpha = hier ? 0.34 : gewaehlt ? 0.14 : 0.28;
        m.fillStyle = a.hebe ? '#f3e2ad' : TOENE[i % TOENE.length];
        if (art === 'mass') {
          // Im Osten ist kein Ende genannt: Die Farbe läuft aus
          const f = m.createLinearGradient(120, 0, 520, 0);
          f.addColorStop(0, m.fillStyle);
          f.addColorStop(1, m.fillStyle + '00');
          m.fillStyle = f;
        }
        m.fill();
      });
      // Die Hebe in wahrer Größe
      m.globalAlpha = 0.72;
      const feld = ([y0, y1], x, t) => ((m.fillStyle = t), m.fillRect(-x, y0, 2 * x, y1 - y0));
      feld(S.kohanim, S.x, '#f4e8c6');
      feld(S.leviim, S.x, '#b9cf87');
      feld(S.stadt, S.x, '#dcc75f');
      m.globalAlpha = 1;
      feld([S.mitte - S.halb, S.mitte + S.halb], S.halb, '#fff6dd');
      // Die Seen behalten ihre eigene Farbe
      m.globalCompositeOperation = 'destination-out';
      for (const p of [LAND.KINNERET, LAND.JAM_HAMELACH]) (zug(p), m.fill());
      m.globalCompositeOperation = 'source-over';
      malerei.needsUpdate = true;
    }
    if (rahmen) gruppe.remove(rahmen);
    rahmen = null;
    const a = teile.find((q) => q.name === gewaehlt);
    if (a) {
      rahmen = band(
        LAND.flaeche(art, a).map(([x, y]) => [min(x, 420), y]),
        0.8,
        '#ffcf4d',
        { zu: true, ueber: 0.6 },
      );
      gruppe.add(rahmen);
    }
  }

  // ---------- Zeichen und Namen ----------
  const marken = [], // was man antippen kann
    schilder = new THREE.Group(),
    bilder = { haupt: merke(zeichen(true)), stadt: merke(zeichen(false)) },
    setze = (m, x, y, hoch) => (m.position.set(x, h(x, y) + hoch, y), m),
    name = (zeilen, x, y, o, art, rang) => {
      const s = setze(schild(zeilen, o), x, y, 1);
      s.userData = { art, rang };
      s.material.toneMapped = false;
      merke(s.material.map);
      merke(s.material);
      schilder.add(s);
      return s;
    };
  for (const s of LAND.STAEDTE) {
    const stamm = LAND.STAMM_VON[s.id],
      z = new THREE.Sprite(merke(new THREE.SpriteMaterial({ map: stamm ? bilder.haupt : bilder.stadt, sizeAttenuation: false, depthTest: false, toneMapped: false, fog: false }))), // prettier-ignore
      gross = stamm ? 0.036 : 0.022;
    z.scale.set(gross, gross, 1);
    z.renderOrder = stamm ? 9 : 8;
    setze(z, s.x, s.y, 0.6);
    gruppe.add(z);
    const n = name([s.name.replace(/ \(.*/, '')], s.x, s.y, { gross: 0.021, grund: stamm ? '#5b3410e8' : '#7a3418e0' }, 'stadt', stamm ? 2 : 4); // prettier-ignore
    n.center.set(0.5, -0.75);
    marken.push({ stadt: s.id, x: s.x, y: s.y, zeichen: z, schild: n });
  }
  const jeru = name(['Jerusalem · יְרוּשָׁלַיִם'], 0, S.mitte, { gross: 0.026, grund: '#6b4a12f0' }, 'ort', 0),
    haus = name(['Haus · הַבַּיִת'], 0, 0, { gross: 0.024, grund: '#6b4a12f0' }, 'ort', 3);
  jeru.center.set(0.5, -0.35);
  marken.push({ ort: 'stadt', x: 0, y: S.mitte, schild: jeru }, { ort: 'haus', x: 0, y: 0, schild: haus });
  const stammschilder = {};
  for (const art of ['raschi', 'mass'])
    for (const a of LAND.anteile(art)) {
      if (a.hebe) continue;
      const y = (a.y0 + a.y1) / 2,
        // Mitte des Landes auf halber Höhe des Streifens
        p = LAND.flaeche(art, a),
        x = [];
      p.forEach((q, i) => {
        const r = p[(i + 1) % p.length];
        if (q[1] > y !== r[1] > y) x.push(q[0] + ((r[0] - q[0]) * (y - q[1])) / (r[1] - q[1]));
      });
      const l = min(...x),
        r = min(max(...x), l + 190),
        haupt = art === 'raschi' && LAND.STAEDTE.find((s) => s.id === LAND.HAUPTSTADT[a.name]).x,
        // Neben die Hauptstadt, dorthin, wo mehr Platz ist
        mitte = !haupt ? (l + r) / 2 : r - haupt > haupt - l ? (haupt + r) / 2 : (l + haupt) / 2,
        n = name([a.name + ' · ' + a.he], mitte, y, { gross: 0.027, grund: '#16303ce0' }, 'stamm', 1);
      n.center.set(0.5, 0.5);
      n.userData.grenzen = art;
      (stammschilder[art] ??= []).push(n);
      marken.push({ stamm: a.name, x: n.position.x, y, schild: n });
    }
  for (const o of LAND.GRENZORTE) {
    const n = name([o.name + (o.sicher === 'offen' ? ' ?' : '')], o.x, o.y, { gross: 0.019, grund: '#4d5a3ae0' }, 'grenze', 5); // prettier-ignore
    marken.push({ grenze: o, x: o.x, y: o.y, schild: n });
  }
  gruppe.add(schilder);

  // ---------- Bahn und Sonnenfelder ----------
  /** B: die Bahn aus bahn.js. Die Strecke als doppeltes Band, die Sonnenfelder als blaue Flächen in wahrer Größe */
  function bahn(B) {
    const p = [];
    for (let i = 0; i < B.n; i += 8) p.push([B.kopf.px[i] / KM, B.kopf.py[i] / KM]);
    gruppe.add(band(p, 0.85, '#3a2a1c', { ueber: 1 }), band(p, 0.42, '#ffe9b0', { ueber: 1.3 }));
    const e = 0.42,
      ort = [];
    for (const q of B.sonne) {
      const [x, y] = [q.x / KM, q.y / KM],
        z = max(...[-e, e].flatMap((a) => [-e, e].map((b) => h(x + a, y + b)))) + 0.5;
      for (const [a, b] of [[-e, -e], [-e, e], [e, -e], [e, -e], [-e, e], [e, e]]) ort.push(x + a, z, y + b); // prettier-ignore
    }
    const f = merke(new THREE.BufferGeometry());
    f.setAttribute('position', new THREE.Float32BufferAttribute(ort, 3));
    const n = new THREE.Mesh(f, merke(new THREE.MeshBasicMaterial({ color: '#1f4a7a', side: THREE.DoubleSide, toneMapped: false }))); // prettier-ignore
    n.renderOrder = 2;
    gruppe.add(n);
    // Straßen und Wanderwege mit ihren Orten
    for (const L of B.wege?.linien ?? []) {
      const l = [],
        n = max(1, ceil(L.LAENGE / (0.7 * KM)));
      for (let i = 0; i <= n; i++) {
        const o = L.ort((i / n) * L.LAENGE);
        l.push([o.x / KM, o.y / KM]);
      }
      if (L.art === 'pfad') gruppe.add(band(l, 0.22, '#6b4f2e', { ueber: 1.2 }));
      else gruppe.add(band(l, 0.5, '#4b453a', { ueber: 0.8 }), band(l, 0.26, '#f6f1e2', { ueber: 1 }));
    }
    for (const z of [...(B.wege?.ziele ?? []).filter((q) => q.art === 'ort'), ...(B.wege?.pfade ?? [])]) {
      const k = B.wege.knoten.get(z.knoten ?? z.nach),
        s = name([z.name], k.x / KM, k.y / KM, { gross: 0.019, grund: z.L ? '#6b4f2ee8' : '#1f4b6be8' }, z.L ? 'pfad' : 'weg', z.L ? 5 : 4); // prettier-ignore
      marken.push({ ort: (z.L ? 'pfad-' : 'ort-') + z.id, x: k.x / KM, y: k.y / KM, schild: s });
    }
    for (const q of B.halte) {
      if (q.art !== 'feld') continue;
      const o = B.ort(q.s),
        s = name(['Feld und Herde'], o.x / KM, o.y / KM, { gross: 0.019, grund: '#3f6130e8' }, 'feld', 3);
      s.userData.stamm = q.stamm;
      marken.push({ ort: q.id, x: o.x / KM, y: o.y / KM, schild: s });
    }
  }

  // ---------- Was gerade zu sehen ist ----------
  let stand = { grenzen: 'raschi', staedte: true, stamm: null, grenzorte: false };
  function schalte(neu) {
    const alt = stand;
    stand = { ...stand, ...neu };
    for (const a in grenzen) grenzen[a].visible = a === stand.grenzen;
    if (alt === stand || alt.grenzen !== stand.grenzen || alt.stamm !== stand.stamm || !rahmen) male(stand.grenzen, stand.stamm); // prettier-ignore
    for (const m of marken) if (m.zeichen) m.zeichen.visible = stand.staedte;
  }
  const P = new THREE.Vector3();
  const lage = (s, kamera, breite, hoehe) => {
    P.copy(s.position).project(kamera);
    if (P.z > 1) return null;
    const k = hoehe / (2 * Math.tan((kamera.fov * Math.PI) / 360)),
      [b, t] = [s.scale.x * k, s.scale.y * k],
      [x, y] = [((P.x + 1) / 2) * breite, ((1 - P.y) / 2) * hoehe];
    return {
      x,
      y,
      l: x - s.center.x * b,
      r: x + (1 - s.center.x) * b,
      o: y - (1 - s.center.y) * t,
      u: y + s.center.y * t,
    };
  };
  /** Namen, die sich überdecken würden, weichen dem wichtigeren */
  function ordne(kamera, breite, hoehe, d) {
    const belegt = [];
    for (const m of [...marken].sort((a, b) => a.schild.userData.rang - b.schild.userData.rang)) {
      const s = m.schild,
        { art, grenzen: g } = s.userData;
      s.visible =
        art === 'stadt'
          ? stand.staedte && d < (LAND.STAMM_VON[m.stadt] ? 620 : 330)
          : art === 'grenze'
            ? stand.grenzorte && stand.grenzen === 'raschi'
            : art === 'stamm'
              ? g === stand.grenzen
              : art === 'weg' || art === 'pfad'
                ? stand.grenzen === 'raschi' && d < (art === 'weg' ? 330 : 120)
                : art === 'feld'
                  ? stand.grenzen === 'raschi' && (d < 130 || s.userData.stamm === stand.stamm)
                  : m.ort !== 'haus' || d < 240;
      if (!s.visible) continue;
      const f = lage(s, kamera, breite, hoehe);
      if (!f || belegt.some((q) => f.l < q.r + 3 && f.r > q.l - 3 && f.o < q.u + 2 && f.u > q.o - 2)) s.visible = false;
      else belegt.push(f);
    }
  }
  const strahl = new THREE.Raycaster();
  /** Was liegt unter diesem Punkt des Schirms? → { stadt } | { stamm } | { ort } | { grenze } | { eng: [x, y] } | null */
  function treffer(px, py, kamera, breite, hoehe, d, weit) {
    for (const m of marken) {
      const f = m.schild.visible && lage(m.schild, kamera, breite, hoehe);
      if (f && px >= f.l && px <= f.r && py >= f.o && py <= f.u) return m;
    }
    const nahe = stand.staedte
      ? marken
          .filter((m) => m.zeichen)
          .map((m) => ({ m, f: lage(m.zeichen, kamera, breite, hoehe) }))
          .filter(({ f }) => f)
          .map(({ m, f }) => ({ m, l: hypot(f.x - px, f.y - py) }))
          .filter(({ l }) => l < weit)
          .sort((a, b) => a.l - b.l)
      : [];
    // Liegen mehrere Städte unter dem Finger, erst näher heran
    if (nahe.length > 1 && nahe[1].l < nahe[0].l + weit * 0.45 && d > 200)
      return { eng: [(nahe[0].m.x + nahe[1].m.x) / 2, (nahe[0].m.y + nahe[1].m.y) / 2] };
    if (nahe.length) return nahe[0].m;
    // Sonst der Boden: den Sehstrahl entlang bis unter das Gelände
    strahl.setFromCamera(new THREE.Vector2((px / breite) * 2 - 1, 1 - (py / hoehe) * 2), kamera);
    const { origin: o, direction: r } = strahl.ray;
    if (r.y >= 0) return null;
    let t = max(0, (13 - o.y) / r.y);
    for (let i = 0; i < 400; i++) {
      const [x, y] = [o.x + r.x * t, o.z + r.z * t],
        ueber = o.y + r.y * t - h(x, y);
      if (ueber < 0.05) {
        const a = LAND.anteilBei(stand.grenzen, x, y);
        return a ? (a.hebe ? { ort: 'hebe', x, y } : { stamm: a.name, x, y }) : null;
      }
      t += max(0.15, ueber * 0.5);
    }
    return null;
  }
  schalte({});
  return {
    gruppe,
    h,
    schalte,
    bahn,
    ordne,
    treffer,
    himmel: new THREE.Color(HIMMEL),
    marken,
    entferne() {
      gruppe.removeFromParent();
      for (const w of weg) w.dispose();
    },
  };
}
