import { createReadStream, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

// Die Städte im Land laden ihre Entwürfe aus /blaupause/ neben /3d/. Beim Entwickeln und in der Vorschau liefert dieser
// kleine Zusatz sie aus dem Ordner des Repositorys.
const blaupause = () => {
  const liefere = (server) =>
    void server.middlewares.use((anfrage, antwort, weiter) => {
      const name = /\/blaupause\/data\/((?:staedte|land)\/[a-z_]+\.(?:json|hoehe|jpg))$/.exec(
          (anfrage.url ?? '').split('?')[0],
        )?.[1],
        datei = name && fileURLToPath(new URL('../blaupause/data/' + name, import.meta.url));
      if (!datei || !existsSync(datei)) return weiter();
      antwort.setHeader(
        'Content-Type',
        { json: 'application/json', jpg: 'image/jpeg' }[name.split('.')[1]] ?? 'application/octet-stream',
      );
      createReadStream(datei).pipe(antwort);
    });
  return { name: 'blaupause', configureServer: liefere, configurePreviewServer: liefere };
};

// base './' statt eines festen Repository-Pfads: Die gebaute Seite läuft damit
// unter /Minhal-haMikdash/3d/ genauso wie in der lokalen Vorschau.
// Ausgabe nach ../3d, weil GitHub Pages den Branch direkt ausliefert und dort
// auch app/, seker/ und blaupause/ liegen, die unberührt bleiben müssen.
export default defineConfig({
  base: './',
  plugins: [blaupause()],
  // Für Prüfungen (PRUEFUNG=1 npx vite …) ohne Überwachung: Sonst liefert der Server geänderte Module mit ?t=… ein
  // zweites Mal aus, und eine Prüfung spricht mit einem anderen Exemplar als die Seite.
  server: process.env.PRUEFUNG ? { watch: null, hmr: false } : {},
  build: {
    outDir: '../3d',
    emptyOutDir: true,
    chunkSizeWarningLimit: 2000,
    target: 'es2022',
  },
});
