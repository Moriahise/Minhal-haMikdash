// Das Modell des Mikdash ohne Browser: für Prüfungen, die nur das Netz brauchen.
import { registerHooks } from 'node:module';

// bau.js braucht nur die Klasse Mesh3D. Deren Datei lädt sonst die ganze Seite mit; hier bekommt sie dafür leere Namen.
registerHooks({
  resolve(ziel, ctx, weiter) {
    if (ctx.parentURL?.endsWith('/src/scene/mesh3d.js')) return { url: 'leer:' + ziel, shortCircuit: true };
    return weiter(ziel, ctx);
  },
  load(url, ctx, weiter) {
    if (!url.startsWith('leer:')) return weiter(url, ctx);
    const namen = '$ roomView DPR H W ctx view country RITUAL_SCOPES firstbornJourney ritualPhase ritualState titheAmounts justiceMapStage bikPhase'; // prettier-ignore
    const source = namen.split(' ').map((s) => `export const ${s} = null;`).join('\n'); // prettier-ignore
    return { format: 'module', source, shortCircuit: true };
  },
});
globalThis.location ??= new URL('http://localhost/');
export const { baueMikdash } = await import('../src/mikdash/bau.js');
