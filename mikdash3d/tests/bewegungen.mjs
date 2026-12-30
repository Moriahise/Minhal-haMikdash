// Prüft alle Modelle (Netze, Lider, Aufwand) sowie die Bewegungen der Nachtwache in kohen.glb und levi.glb und ihre Wiedergabe. Läuft ohne Browser und Server.
//   npm run test:bewegungen
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { erzeugeKern } from '../src/kern/kern.js';
import { AUGE, lidschluss } from '../src/scene/three/augen.js';
import { Figuren } from '../src/scene/three/figuren.js';

// kernfiguren.js hängt über human3 an der Seite; für die reine Auswahl der Bewegung genügt ein Platzhalter.
const quelle = readFileSync(new URL('../src/scene/kernfiguren.js', import.meta.url), 'utf8')
    .replace(/import \{ (human3|fackelflamme|schemel) \}.*\n/g, 'const $1 = null;\n')
    .replace(/'\.\.\/kern\/kern\.js'/, JSON.stringify(new URL('../src/kern/kern.js', import.meta.url).href)),
  { bewegung } = await import('data:text/javascript,' + encodeURIComponent(quelle));

let fehler = 0,
  geprueft = 0;
const pruefe = (name, ok, zusatz = '') => {
  geprueft++;
  if (ok) return;
  fehler++;
  console.log('FEHLT', name, zusatz);
};
const GRAD = 2, // Sprung je Knochen
  ORT = 0.02, // Ellen
  BILD = 1 / 20; // so dicht liest figuren.js die Haltungen ab
/** Name: [Dauer, beginnt wie, endet wie]; [Clip, Anteil] */
const NACHT = {
  Doze: [8, ['Idle', 0], ['Doze', 0]],
  Sleep: [5, null, ['Sleep', 0]],
  SitDown: [3.6, ['Idle', 0], ['Sleep', 0]],
  StandUp: [4.2, ['Sleep', 0], ['Idle', 0]],
  Greet: [2.8, ['Idle', 0], ['Idle', 0]],
  TorchWalk: [1.05, null, ['TorchWalk', 0]],
  TorchIdle: [4, null, ['TorchIdle', 0]],
  StaffWalk: [1.05, null, ['StaffWalk', 0]],
  StaffIdle: [4, null, ['StaffIdle', 0]],
  StaffTap: [1.2, ['StaffIdle', 0], ['StaffIdle', 0]],
};
/** Nur die Kohanim: am Ring und am Altar */
const DIENST = {
  Slaughter: [5, null, null],
  Receive: [4, null, ['Receive', 0]],
  Hold: [4, null, ['Hold', 0]],
  Throw: [2.6, null, ['Throw', 0]],
  Pour: [5, ['Throw', 0], ['Throw', 0]],
  Tenufa: [8, ['Throw', 0], ['Throw', 0]],
  Smear: [7, null, ['Smear', 0]],
};
const GROB = { kohen_gadol: 5200, pilger: 3400, gelehrter: 3400 }; // Dreiecke der fernen Fassung, sonst 2800
const MENSCHEN = ['kohen', 'kohen_gadol', 'kohen_gadol_weiss', 'levi', 'pilger', 'pilgerin', 'arbeiter', 'gelehrter'];

// Alle Modelle: Netze, Lider, Aufwand der fernen Fassung, eigene Farbe des Umhangs
let summe = 0;
for (const name of [...MENSCHEN, 'schaf', 'widder', 'ziege', 'rind', 'rind_bikkurim', 'para', 'esel']) {
  const roh = readFileSync(new URL(`../public/models/${name}.glb`, import.meta.url)),
    gltf = await new GLTFLoader()
      .setMeshoptDecoder(MeshoptDecoder)
      .parseAsync(roh.buffer.slice(roh.byteOffset, roh.byteOffset + roh.length), ''),
    netze = {};
  summe += roh.length;
  gltf.scene.updateMatrixWorld(true);
  gltf.scene.traverse((n) => n.isMesh && (netze[n.name] = n));
  const zahl = (fern) =>
    Object.entries(netze)
      .filter(([n]) => !n.startsWith('prop_') && n.endsWith('_LOD1') === fern)
      .reduce((a, [, n]) => a + n.geometry.index.count / 3, 0);
  pruefe(`${name}: ferne Fassung leicht`, zahl(true) <= (GROB[name] ?? 2800), zahl(true));
  pruefe(`${name}: nahe Fassung unter 40 000`, zahl(false) < 40000, zahl(false));
  if (!MENSCHEN.includes(name)) continue;
  for (const n of ['haut', 'lid', 'auge', 'haar']) pruefe(`${name}: Netz ${n}`, !!netze[n]);
  if (netze.mantel) pruefe(`${name}: Umhang hat eigenen Stoff`, netze.mantel.material.name === 'mantel');
  for (const c of ['Idle2', 'Idle3', 'Walk2'])
    pruefe(`${name}: Bewegung ${c}`, gltf.animations.some((a) => a.name === c)); // prettier-ignore
  // Offen liegt das Auge frei, geschlossen treffen sich die Lider vor ihm.
  const p = new THREE.Vector3(),
    rand = [1e9, -1e9],
    spalt = [1e9, -1e9];
  let vorn = 1e9;
  for (let i = 0; i < netze.lid.geometry.attributes.position.count; i++) {
    netze.lid.getVertexPosition(i, p);
    const oben = p.y > AUGE.y,
      zu = lidschluss(p.toArray());
    if (Math.abs(p.x - AUGE.x) > 0.003 || p.z < AUGE.z + AUGE.r * 0.85) continue;
    rand[+oben] = oben ? Math.min(rand[1] < 0 ? 1e9 : rand[1], p.y) : Math.max(rand[0] > 1e8 ? -1e9 : rand[0], p.y);
    spalt[+oben] = oben
      ? Math.min(spalt[1] < 0 ? 1e9 : spalt[1], zu[1])
      : Math.max(spalt[0] > 1e8 ? -1e9 : spalt[0], zu[1]);
    vorn = Math.min(vorn, Math.hypot(zu[0] - AUGE.x, zu[1] - AUGE.y, zu[2] - AUGE.z));
  }
  pruefe(`${name}: Augen offen`, rand[1] - rand[0] > 0.006, rand);
  pruefe(`${name}: Augen schließen sich`, Math.abs(spalt[1] - spalt[0]) < 0.0012, spalt);
  pruefe(`${name}: Lid liegt vor dem Auge`, vorn > AUGE.r * 1.03, vorn);
  // Zwei Flügel mit je 36 Schellen (Rambam, Klei HaMikdasch 9:4): je Schelle ein eigenes Stück am Saum
  if (name === 'kohen_gadol') {
    const g = netze.gold.geometry,
      eltern = Array.from({ length: g.attributes.position.count }, (_, i) => i),
      wurzel = (i) => (eltern[i] === i ? i : (eltern[i] = wurzel(eltern[i]))),
      orte = new Map();
    for (let i = 0; i < g.attributes.position.count; i++) {
      netze.gold.getVertexPosition(i, p);
      const k = p.toArray().map((w) => Math.round(w * 2e4)).join(); // prettier-ignore
      orte.has(k) ? (eltern[wurzel(i)] = wurzel(orte.get(k))) : orte.set(k, i);
    }
    for (let i = 0; i < g.index.count; i += 3)
      for (const k of [1, 2]) eltern[wurzel(g.index.getX(i + k))] = wurzel(g.index.getX(i));
    const schellen = new Map();
    for (let i = 0; i < g.attributes.position.count; i++) {
      netze.gold.getVertexPosition(i, p);
      if (p.y < 0.4) schellen.set(wurzel(i), p.z > 0);
    }
    const vorne = [...schellen.values()].filter(Boolean).length;
    pruefe('Meil: 72 Schellen, 36 je Flügel', schellen.size === 72 && vorne === 36, [schellen.size, vorne]);
  }
}
pruefe('alle Modelle zusammen unter 4,2 MB', summe < 4.2e6, summe);

for (const name of ['kohen', 'levi']) {
  const roh = readFileSync(new URL(`../public/models/${name}.glb`, import.meta.url)),
    gltf = await new GLTFLoader()
      .setMeshoptDecoder(MeshoptDecoder)
      .parseAsync(roh.buffer.slice(roh.byteOffset, roh.byteOffset + roh.length), ''),
    szene = gltf.scene,
    netz = (n) => szene.getObjectByName(n),
    knochen = netz('haut').skeleton.bones,
    mixer = new THREE.AnimationMixer(szene),
    clips = Object.fromEntries(gltf.animations.map((c) => [c.name, c]));
  // Maß im Bild: Figur des Kerns, 1,13 × 3,1 Ellen von der Sohle bis zum Scheitel
  const kasten = new THREE.Box3();
  szene.updateMatrixWorld(true);
  szene.traverse((n) => n.isMesh && !n.name.startsWith('prop_') && kasten.expandByObject(n, true));
  const ELLE = (3.1 * 1.13) / (kasten.max.y - kasten.min.y);

  let laeuft = null;
  const stelle = (clip, anteil) => {
    if (laeuft?.getClip().name !== clip) {
      laeuft?.stop();
      laeuft = mixer.clipAction(clips[clip]).play();
    }
    mixer.setTime(Math.min(0.99999, anteil) * clips[clip].duration);
    szene.updateMatrixWorld(true);
  };
  const haltung = (clip, anteil) => {
    stelle(clip, anteil);
    return knochen.map((k) => ({
      n: k.name,
      q: k.quaternion.clone(),
      p: new THREE.Vector3().setFromMatrixPosition(k.matrixWorld).multiplyScalar(ELLE),
    }));
  };
  /** Größter Unterschied zweier Haltungen: [Grad, Ellen, Knochen] */
  const sprung = (a, b) =>
    a.reduce(
      ([g, o, wo], x, i) => {
        const w = THREE.MathUtils.radToDeg(x.q.angleTo(b[i].q));
        return [Math.max(g, w), Math.max(o, x.p.distanceTo(b[i].p)), w > g ? x.n : wo];
      },
      [0, 0, ''],
    );
  /** Mitte und tiefster Punkt eines Netzes in der jetzigen Haltung, in Ellen */
  const punkte = (n) => {
    const m = netz(n),
      liste = [];
    for (let i = 0; i < m.geometry.attributes.position.count; i++)
      liste.push(m.getVertexPosition(i, new THREE.Vector3()).applyMatrix4(m.matrixWorld).multiplyScalar(ELLE));
    return liste;
  };
  const tiefste = (n) => punkte(n).reduce((a, p) => Math.min(a, p.y), 1e9);
  /** Neigung eines Geräts gegen die Senkrechte: vom untersten zum obersten Ring seines Netzes in Ruhe */
  const neigung = (n) => {
    const l = punkte(n),
      m = netz(n).userData.enden ?? (netz(n).userData.enden = enden(l));
    const mitte = (ii) => ii.reduce((a, i) => a.add(l[i]), new THREE.Vector3()).divideScalar(ii.length);
    return THREE.MathUtils.radToDeg(
      mitte(m[1])
        .sub(mitte(m[0]))
        .angleTo(new THREE.Vector3(0, 1, 0)),
    );
  };
  const enden = (l) => {
    const y = l.map((p) => p.y),
      u = Math.min(...y),
      o = Math.max(...y);
    return [y.flatMap((v, i) => (v < u + 0.03 ? [i] : [])), y.flatMap((v, i) => (v > o - 0.03 ? [i] : []))];
  };

  const boden = (stelle('Idle', 0), Math.min(tiefste('haut'), 0)),
    fuss = (h) => h.filter((k) => /^foot/.test(k.n)),
    ruhe = fuss(haltung('SitDown', 0));
  for (const [clip, [dauer, anfang, ende]] of Object.entries(name === 'kohen' ? { ...NACHT, ...DIENST } : NACHT)) {
    const wer = `${name} ${clip}`;
    if (!clips[clip]) {
      pruefe(`${wer}: vorhanden`, false);
      continue;
    }
    pruefe(`${wer}: Dauer`, Math.abs(clips[clip].duration - dauer) < 1e-4, clips[clip].duration);
    for (const [was, soll, bei] of [
      ['Anfang', anfang, 0],
      ['Ende', ende, 1],
    ]) {
      if (!soll) continue;
      const s = sprung(haltung(clip, bei), haltung(...soll));
      pruefe(`${wer}: ${was} wie ${soll[0]}`, s[0] < GRAD && s[1] < ORT, s);
    }
    // Von Bild zu Bild: nichts springt, Füße stehen, nichts sinkt in den Boden.
    const n = Math.round(dauer / BILD);
    let vorige = null,
      schnell = [0, 0, ''],
      gleiten = [0, 0, ''],
      tief = 0,
      schief = 0,
      stab = [];
    for (let i = 0; i <= n; i++) {
      const h = haltung(clip, i / n);
      if (vorige) {
        const s = sprung(vorige, h);
        if (s[0] > schnell[0]) schnell = s;
      }
      vorige = h;
      const f = fuss(h),
        s = sprung(f, /Walk$/.test(clip) ? fuss(haltung('Walk', i / n)) : ruhe);
      // Der Knochen allein sagt nichts über die Sohle: Lage im Raum vergleichen.
      if (s[1] > gleiten[1]) gleiten = s;
      stelle(clip, i / n);
      if (i % 4 === 0) for (const k of ['haut_LOD1', 'gewand_LOD1']) tief = Math.min(tief, tiefste(k) - boden);
      if (/^Torch/.test(clip)) schief = Math.max(schief, neigung('prop_fackelhand'));
      if (/^Staff/.test(clip)) {
        schief = Math.max(schief, neigung('prop_stab'));
        stab.push(tiefste('prop_stab'));
      }
    }
    pruefe(
      `${wer}: kein Ruck zwischen zwei Bildern`,
      schnell[0] < (/^(Throw|Slaughter)$/.test(clip) ? 18 : 15),
      schnell,
    ); // Wurf und Schnitt sind zügig
    pruefe(`${wer}: Füße gleiten nicht`, gleiten[1] < ORT, gleiten);
    if (!/Walk$/.test(clip)) pruefe(`${wer}: nichts sinkt in den Boden`, tief > -0.04, tief);
    if (/^Torch|^Staff/.test(clip)) pruefe(`${wer}: Gerät bleibt aufrecht`, schief < 15, schief);
    if (stab.length) {
      const hub = Math.max(...stab);
      pruefe(`${wer}: Stab nie im Boden`, Math.min(...stab) > -ORT, Math.min(...stab));
      if (clip === 'StaffIdle') pruefe(`${wer}: Stab steht auf`, hub < ORT, hub);
      if (clip === 'StaffTap')
        pruefe(`${wer}: hebt kurz an und setzt auf`, hub > 0.08 && hub < 0.25 && stab.at(-1) < ORT, [hub, stab.at(-1)]);
    }
    if (process.env.AUSFUEHRLICH)
      console.log(wer, { ruck: schnell, gleiten: gleiten[1], tief, schief, stab: stab.length && Math.max(...stab) });
  }
  // Die Haltungstextur (2048 breit, vier Zahlen zu vier Byte) bleibt klein.
  const bilder = gltf.animations.reduce((a, c) => a + Math.max(2, Math.round(c.duration / BILD) + 1), 0),
    zeilen = Math.ceil((bilder * knochen.length * 3) / 2048);
  pruefe(`${name}: Haltungstextur klein genug`, zeilen <= 128, zeilen);
  stelle('TorchIdle', 0);
  const flamme = punkte('prop_fackelhand__glut').reduce((a, p) => a.add(p), new THREE.Vector3());
  flamme.divideScalar(netz('prop_fackelhand__glut').geometry.attributes.position.count);
  console.log(
    `${name}: Haltungstextur 2048 × ${zeilen}, ${((zeilen * 2048 * 16) / 2 ** 20).toFixed(1)} MB; Flamme in TorchIdle`,
    flamme.toArray().map((v) => +v.toFixed(2)),
  );
}

// ---- Wiedergabe: einmal ablaufen, stehen bleiben, weich wechseln ----
{
  const k = (start, dauer) => ({ start, dauer, anzahl: Math.round(dauer * 20) + 1 }),
    m = { liste: { Idle: k(0, 4), Greet: k(81, 2.8), Walk: k(138, 1), TorchWalk: k(159, 1) }, clip: (n) => m.liste[n] },
    lauf = Figuren.prototype.ablauf,
    sp = {};
  const bild = (a, zeit) => {
    const r = lauf({ takt: 1, phase: 0.3, ...a }, sp, m, zeit),
      c = m.liste[a.clip];
    return { ...r, zeigt: c.start + r.phase * (c.anzahl - 1) };
  };
  let r = bild({ clip: 'Idle', weich: 0.3 }, 10);
  pruefe('erste Haltung ohne Überblendung', r.anteil === 0 && Math.abs(r.phase - 0.3) < 1e-6, r);
  r = bild({ clip: 'Idle', weich: 0.3 }, 10.05);
  const vorher = r.zeigt;
  r = bild({ clip: 'Greet', seit: 0, weich: 0.3 }, 10.05);
  pruefe('Wechsel beginnt genau in der vorigen Haltung', r.anteil === 1 && Math.abs(r.bild - vorher) < 1e-3, r);
  let anteil = 1,
    letzte = -1,
    ok = true;
  for (let t = 0.02; t <= 4; t += 0.02) {
    r = bild({ clip: 'Greet', seit: t, weich: 0.3 }, 10.05 + t);
    ok &&= r.anteil <= anteil && anteil - r.anteil < 0.15 && r.phase >= letzte;
    anteil = r.anteil;
    letzte = r.phase;
  }
  pruefe('einmalige Bewegung läuft vorwärts und bleibt am Ende stehen', ok && r.phase > 0.9999 && r.phase < 1, r);
  pruefe('Überblendung endet', r.anteil === 0, r);
  r = bild({ clip: 'Idle', weich: 0.3 }, 14.07);
  pruefe('danach weich in die Schleife, von vorn', r.anteil > 0.95 && r.phase < 0.02 && r.bild > 136.9, r);
  bild({ clip: 'Walk', weich: 0.3 }, 14.5);
  const schritt = bild({ clip: 'Walk', weich: 0.3 }, 14.8).phase;
  r = bild({ clip: 'TorchWalk', weich: 0.3 }, 14.8);
  pruefe('von Gang zu Gang bleibt der Schritt', Math.abs(r.phase - schritt) < 1e-9 && schritt > 0.29, [r, schritt]);
}

// ---- Aus dem Kern: tut.clip mit Anfangszeit, haltung, Getragenes ----
{
  const kern = erzeugeKern({ figuren: [{ id: 'w', x: 0, y: 0 }] }),
    f = () => kern.zustand.figuren.w,
    zeigt = (u = 0) => bewegung(f(), kern.zustand.nr, u);
  pruefe('Kern: steht', zeigt().clip === 'Idle' && zeigt().seit === undefined, zeigt());
  kern.befehl({ art: 'tue', wer: 'w', was: 'setzen', dauer: 3.6 });
  kern.schritt();
  f().tut.clip = 'SitDown';
  f().haltung = { steht: 'Sleep' };
  pruefe('Kern: SitDown beginnt bei 0', zeigt().clip === 'SitDown' && zeigt().seit === 0, zeigt());
  kern.laufe(1);
  pruefe('Kern: Zeit läuft mit', Math.abs(zeigt(0.5).seit - 1.025) < 1e-9, zeigt(0.5));
  kern.laufe(3);
  pruefe('Kern: danach schläft er ohne Schritt im Stehen', zeigt().clip === 'Sleep', zeigt());
  delete f().haltung;
  f().prop = 'fackel';
  pruefe('Kern: Fackel', zeigt().clip === 'TorchIdle', zeigt());
  f().vx = 1;
  pruefe('Kern: Fackel im Gehen', zeigt().clip === 'TorchWalk', zeigt());
  f().prop = 'korb';
  pruefe('Kern: anderes wie bisher', zeigt().clip === 'Carry', zeigt());
}
console.log(fehler ? `${fehler} von ${geprueft} Prüfungen fehlgeschlagen` : `ok: ${geprueft} Prüfungen`);
process.exit(fehler ? 1 : 0);
