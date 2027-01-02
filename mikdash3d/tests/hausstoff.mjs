// node tests/hausstoff.mjs – prüft nur die Oberflächen des dritten Hauses.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import * as THREE from 'three';
import { haus } from '../src/kuenftig/hausbau.js';
import { hausstoff } from '../src/kuenftig/hausstoff.js';
import { LESARTEN, setzeLesart, setzeSchabbat, setzeGruppeDrin, setzeVonHand } from '../src/kuenftig/jecheskel.js';

const geladen = new Map();
function lade(name) {
  assert.ok(existsSync(new URL('../public/textures/' + name + '.webp', import.meta.url)), name);
  const t = new THREE.Texture();
  geladen.set(name, t);
  return t;
}
const bezug = hausstoff(lade, lade('quader_farbe'), (x) => x, false);
const p = {
  uniforms: {},
  vertexShader: THREE.ShaderLib.phong.vertexShader,
  fragmentShader: THREE.ShaderLib.phong.fragmentShader,
};
bezug.material.onBeforeCompile(p);
bezug.material.onBeforeRender();
assert.equal(p.uniforms.quader.value.image.width, 1);
for (const t of geladen.values()) t.image = { width: 1024, height: 1024 };
bezug.material.onBeforeRender();
assert.equal(p.uniforms.quader.value, geladen.get('quader_farbe'));
assert.equal(p.uniforms.plattenN.value, geladen.get('pflaster_normal'));
assert.ok(p.vertexShader.includes('vArt=werkstoff') && p.fragmentShader.includes('material.specularColor=glanz'));

let anzahl = 0;
for (const art of Object.keys(LESARTEN))
  for (const offen of [false, true])
    for (const zustand of ['normal', 'schabbat', 'gruppe', 'vonHand']) {
      setzeLesart(art);
      setzeSchabbat(zustand === 'schabbat');
      setzeGruppeDrin(zustand === 'gruppe');
      setzeVonHand(zustand === 'vonHand' ? 'innen-ost' : null);
      const { stein, glatt } = haus(art, { offen });
      const kopie = (g) => ['position', 'normal', 'color'].map((k) => g.attributes[k].array.slice());
      const vorher = [stein, glatt].map(kopie);
      const formen = bezug.beziehe(stein, glatt);
      assert.equal(formen.length, 2);
      assert.deepEqual(formen.map(kopie), vorher);
      const arten = new Set();
      for (const g of formen) {
        for (const k of ['werkstoff', 'fenster']) assert.equal(g.attributes[k].count, g.attributes.position.count);
        const werte = g.attributes.werkstoff.array;
        for (let i = 0; i < werte.length; i += 3) {
          assert.ok(werte[i] === werte[i + 1] && werte[i] === werte[i + 2]);
          arten.add(werte[i]);
        }
        g.dispose();
      }
      assert.ok(arten.size >= 8);
      const kontakt = p.uniforms.kontakt.value.image.data;
      assert.ok(kontakt.some((v) => v > 200) && kontakt.some((v) => v === 0));
      anzahl++;
    }
console.log(anzahl + ' Zustände geprüft. Positionen, Normalen und Grundfarben unverändert.');
