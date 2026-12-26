// Verdichtet die Figuren in public/models (Meshopt, gerundete Eckdaten): rund ein Viertel der Größe, gleiches Bild.
// Nach werkzeuge/figuren.mjs einmal ausführen. Die Bausteine gehören nicht zur Seite und werden nur dafür geholt:
//   npm install --no-save @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer
//   node werkzeuge/verdichten.mjs
import fs from 'node:fs';
import path from 'node:path';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS, EXTMeshoptCompression } from '@gltf-transform/extensions';
import { dedup, prune, quantize, reorder, resample, weld } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';

const ORT = process.env.ZIEL || path.resolve(import.meta.dirname, '../public/models');
await MeshoptEncoder.ready;
await MeshoptDecoder.ready;
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
for (const datei of fs.readdirSync(ORT).filter((f) => f.endsWith('.glb'))) {
  const ziel = path.join(ORT, datei),
    vorher = fs.statSync(ziel).size,
    d = await io.read(ziel);
  const schon = d
    .getRoot()
    .listExtensionsUsed()
    .some((e) => /meshopt/.test(e.extensionName));
  if (schon) {
    console.log(datei, 'ist schon verdichtet');
    continue;
  }
  await d.transform(
    dedup(),
    weld(),
    resample(),
    prune({ keepLeaves: true, keepAttributes: true }),
    reorder({ encoder: MeshoptEncoder, target: 'size' }),
    // Ein gemeinsames Maß für die ganze Figur, damit alle Kleidungsstücke dasselbe Skelett teilen können
    quantize({ quantizationVolume: 'scene', quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 12 }),
  );
  d.createExtension(EXTMeshoptCompression)
    .setRequired(true)
    .setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.FILTER });
  await io.write(ziel, d);
  console.log(datei, vorher >> 10, '→', fs.statSync(ziel).size >> 10, 'KB');
}
