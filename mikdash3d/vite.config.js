import { defineConfig } from 'vite';

// base './' statt eines festen Repository-Pfads: Die gebaute Seite läuft damit
// unter /Minhal-haMikdash/3d/ genauso wie in der lokalen Vorschau.
// Ausgabe nach ../3d, weil GitHub Pages den Branch direkt ausliefert und dort
// auch app/, seker/ und blaupause/ liegen, die unberührt bleiben müssen.
export default defineConfig({
  base: './',
  build: {
    outDir: '../3d',
    emptyOutDir: true,
    chunkSizeWarningLimit: 2000,
    target: 'es2022',
  },
});
