// Orte und Stufen der Heiligkeit im dritten Tempel: Was an einer Grenze gilt, sagt Jecheskel selbst, sonst die Mischna (Kelim 1:8–9).
// Plätze auf dem Blatt des Hauses [x, y, Blick in Grad: 0 = Norden, 90 = Osten]; die Achse des Hauses ist y = 0.
import { ALTAR, ECKHOEFE, HOF, INNEN, LISCHKOT, nachHaus, nachWelt } from '../../kuenftig/jecheskel.js';
import { HAUS } from '../../kuenftig/masse.js';
import { HALB, HEILIG } from '../../kuenftig/masse.js';

const { abs, max, PI } = Math;
const BERGWEIT = HEILIG / 2; // fünfhundert Ruten im Geviert (42:20)

/** Von außen nach innen: id, Name, hebräisch, was dort gilt, Stelle */
export const STUFEN = [
  ['stadt', 'Die Stadt', 'ה׳ שָׁמָּה', 'Ihr Name ist von diesem Tag an: »ה׳ ist dort«.', 'Jecheskel 48:35'],
  ['hebe', 'Die Hebe', 'תְּרוּמַת הַקֹּדֶשׁ', 'Heiliger Anteil vom Land: im Norden die Leviim, in der Mitte die Kohanim und das Haus.', 'Jecheskel 48:9–14'], // prettier-ignore
  ['berg', 'Der Berg des Hauses', 'הַר הַבַּיִת', '»Auf dem Gipfel des Berges ist sein ganzes Gebiet ringsum hochheilig.« Man geht ohne Stab, Schuhe und Geldbeutel und nicht als Abkürzung.', 'Jecheskel 43:12; Berachot 9:5'], // prettier-ignore
  ['aussenhof', 'Der äußere Hof', 'הֶחָצֵר הַחִיצוֹנָה', 'Hier steht das Volk. Herein kommt nur, wer rein ist; wer heute erst untergetaucht ist, wartet bis zum Abend. Wer durch das Nordtor kam, geht durch das Südtor hinaus.', 'Jecheskel 44:19; 46:9; Kelim 1:8'], // prettier-ignore
  ['kueche', 'Küchen des Volkes', 'בֵּית הַמְבַשְּׁלִים', 'In den vier Ecken des Hofes kocht man die Schlachtopfer des Volkes.', 'Jecheskel 46:21–24'], // prettier-ignore
  ['galerie', 'Auf der Galerie', 'לְשָׁכוֹת וְרִצְפָה', 'Nach Raschi liegt dieses Pflaster oben auf Säulen, so hoch wie die Tore, und darauf stehen die dreißig Kammern. Malbim sieht es unten im Hof, Radak unten und darüber auf Säulen.', 'Jecheskel 40:17–18 mit Raschi'], // prettier-ignore
  ['hofkammer', 'Eine der dreißig Kammern', 'שְׁלֹשִׁים לְשָׁכוֹת', 'Wozu sie dienen, sagt Jecheskel nicht. Hier isst Israel seine Schelamim; Radak schreibt, dass man das im äußeren Hof darf.', 'Jecheskel 40:17; Radak zu Jecheskel 46:24'], // prettier-ignore
  ['innenhof', 'Der innere Hof', 'הֶחָצֵר הַפְּנִימִית', 'Leinene Kleider tragen sie, wenn sie durch die Tore kommen; keine Wolle, und Wein trinkt kein Kohen.', 'Jecheskel 44:17, 21'], // prettier-ignore
  ['ulam-altar', 'Zwischen Ulam und Altar', 'בֵּין הָאוּלָם וְלַמִּזְבֵּחַ', 'Hier geht nur, wer dient, ohne Makel und nicht mit wildem Haar. Du gehst hier, um zu lernen.', 'Kelim 1:9; Jecheskel 44:20'], // prettier-ignore
  ['heichal', 'Der Heichal', 'הַהֵיכָל', '»Sie kommen in mein Heiligtum und treten an meinen Tisch.« Nur mit geheiligten Händen und Füßen. Du gehst hier, um zu lernen.', 'Jecheskel 44:16; Kelim 1:9'], // prettier-ignore
].map(([id, name, he, regel, stelle]) => ({ id, name, he, regel, stelle }));
const STUFE = new Map(STUFEN.map((s) => [s.id, s]));

/** In welchem Bezirk ein Punkt der Landschaft liegt */
export function bezirk(wx, wy) {
  const [x, y] = nachHaus(wx, wy),
    innen = (r) => x > r.x0 && x < r.x1 && y > r.y0 && y < r.y1;
  if (max(abs(wx - HAUS.x), abs(wy - HAUS.y)) > BERGWEIT) return max(abs(wx), abs(wy)) < HALB ? 'stadt' : 'hebe';
  if (x < -55 && x > INNEN.heichal.x0 && abs(y) < INNEN.heichal.halb) return 'heichal';
  if (x < -ALTAR.halb && x > -55 && abs(y) < 50) return 'ulam-altar';
  if (x < HOF.innenAussen && x > -60 && abs(y) < HOF.innenAussen) return 'innenhof';
  if (ECKHOEFE.some(innen)) return 'kueche';
  if (x < HOF.aussenAussen && x > HOF.westAussen && abs(y) < HOF.aussenAussen) return 'aussenhof';
  return 'berg';
}
export const stufe = (id) => STUFE.get(id);
export const ortsname = (wx, wy) => STUFE.get(bezirk(wx, wy)).name;

/** Platz auf dem Blatt des Hauses → { x, y, w } der Landschaft */
export const P = (x, y, grad) => (([a, b]) => ({ x: a, y: b, w: (grad * PI) / 180 }))(nachWelt(x, y));
export const ORTE = [
  ['chulda', 'Am Fuß des Berges', 'vor dem Chulda-Tor im Süden', 'Der Berg', [HAUS.x - nachWelt(0, 0)[0] + 40, HAUS.y - nachWelt(0, 0)[1] + BERGWEIT + 46, 0]], // prettier-ignore
  ['aussen-nord', 'Vor dem äußeren Nordtor', 'hier kommen die Pilger herein', 'Der Berg', [0, -200, 180]],
  ['aussen-ost', 'Vor dem äußeren Osttor', 'Blick auf das ganze Haus', 'Der Berg', [214, 6, -90]],
  ['aussen-sued', 'Vor dem äußeren Südtor', 'hier gehen sie hinaus', 'Der Berg', [0, 200, 0]],
  ['hof-nord', 'Äußerer Hof im Norden', 'zwischen den Toren', 'Die Höfe', [0, -140, 180]],
  ['hof-ost', 'Äußerer Hof im Osten', 'vor dem inneren Osttor', 'Die Höfe', [132, 6, -90]],
  ['hof-sued', 'Äußerer Hof im Süden', 'zwischen den Toren', 'Die Höfe', [0, 140, 0]],
  ['kueche', 'Küche des Volkes', 'in der Ecke im Nordosten', 'Die Höfe', [108, -141, 90]],
  ['osttor', 'Im verschlossenen Osttor', 'die Halle mit dem Tisch des Nassi', 'Die Höfe', [141, 3, 99]],
  [
    'kammern',
    'Bei den dreißig Kammern',
    'oben auf der Galerie; die Türen stehen offen',
    'Die Höfe',
    [100, -152.4, 90],
    true,
  ],
  ['treppe', 'Am Fuß der Treppe', 'zur Galerie im Norden', 'Die Höfe', [113, -144.6, 0]],
  ['jisrael', 'Platz Israels', 'im Osten des inneren Hofes', 'Die Höfe', [42, 4, -90]],
  ['altar', 'Am Altar', 'von Südosten', 'Die Höfe', [25, 30, -42]],
  ['tische', 'Bei den Tischen', 'am inneren Nordtor', 'Die Höfe', [14, -24, -38]],
  ['rampe', 'An der Rampe', 'im Süden des Altars', 'Die Höfe', [3, 47.5, 0]],
  ['kijor', 'Am Kijor', 'zwischen Ulam und Altar', 'Die Höfe', [-20, 18, -45]],
  ['ulam', 'Vor dem Ulam', 'am Fuß der Stufen', 'Das Haus', [-25, 0, -90]],
  ['im-ulam', 'Im Ulam', 'vor dem Tor des Heichal', 'Das Haus', [-57.5, 1.5, -90]],
  ['heichal', 'Im Heichal', 'vor Tisch, Menora und goldenem Altar', 'Das Haus', [-78, 0, -90]],
].map(([id, name, zusatz, gruppe, ort, oben]) => ({
  id,
  name,
  zusatz,
  gruppe,
  ort: { ...P(...ort), ...(oben && { oben }) },
}));

/** Kammern: halt = Halt der Messrute, an dem man darin steht; sonst grund = warum man nicht hineingeht */
export const KAMMERLISTE = [
  { name: 'Kammer zum Abspülen', stelle: 'Jecheskel 40:38, 42', halt: 'rute-tische', gruppe: 'Im inneren Hof' },
  { name: 'Kammern der Sänger', stelle: 'Jecheskel 40:44', vor: LISCHKOT.find((l) => l.id === 'schir'), blick: 0, gruppe: 'Im inneren Hof' }, // prettier-ignore
  { name: 'Kammer der Söhne Zadoks', stelle: 'Jecheskel 40:46', vor: LISCHKOT.find((l) => l.id === 'zadok'), blick: 180, gruppe: 'Im inneren Hof' }, // prettier-ignore
  { name: 'Die heilige Kammer im Norden', stelle: 'Jecheskel 42:13–14', halt: 'rute-kammer', gruppe: 'Um das Haus' },
  { name: 'Küche der Kohanim', stelle: 'Jecheskel 46:19–20', halt: 'rute-kueche', gruppe: 'Um das Haus' },
  { name: 'Die Zellen am Haus', stelle: 'Jecheskel 41:6', halt: 'rute-zelle', gruppe: 'Um das Haus' },
  { name: 'Auf dem Dach der Zellen', stelle: 'Jecheskel 41:7', halt: 'rute-dach', gruppe: 'Um das Haus' },
  { name: 'Die dreißig Kammern', stelle: 'Jecheskel 40:17–18', platz: { ...P(104.4, -156.4, 105), oben: true }, gruppe: 'Im äußeren Hof' }, // prettier-ignore
  { name: 'Küche des Volkes', stelle: 'Jecheskel 46:21–24', platz: P(122, -140, 60), gruppe: 'Im äußeren Hof' },
  { name: 'Zelle der Torwächter', stelle: 'Jecheskel 40:7, 21', platz: P(10.5, -165, 90), gruppe: 'Im äußeren Hof' },
  {
    name: 'Die langen Häuser für das Volk',
    grund: 'Von innen beschreibt sie Jecheskel nicht (42:9–12)',
    gruppe: 'Im äußeren Hof',
  },
  { name: 'Kodesch HaKodaschim', grund: 'Nur der Kohen Gadol geht hinein, und nur an Jom Kippur (Kelim 1:9; Wajikra 16:2)', gruppe: 'Das Haus' }, // prettier-ignore
].map((k) => {
  if (!k.vor) return k;
  const { x0, x1, y0, y1 } = k.vor;
  return { ...k, platz: P((x0 + x1) / 2, k.blick ? y0 - 6 : y1 + 6, k.blick) };
});
