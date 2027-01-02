// Welche Dienste aus dem Zweiten Tempel im künftigen Haus stehen, und an welchem Tag man sie mittut. Die Schritte kommen aus
// daten/mitdienen.js und werden erst geladen, wenn man hingeht (opferkarten.js).
// iso = ein Tag, an dem es den Dienst gibt; er bestimmt nur, was zu sehen ist. Ohne Tag: ein Dienst aus eigen.js.
export const GRUPPEN = { opfer: 'Opfer und Feste', wache: 'Pilger und Wachen', gericht: 'Gerichte' };
export const OPFER = [
  ['tamid-nachmittag', 'Tamid am Nachmittag', '2026-09-20'],
  ['ketoret-morgen', 'Ketoret am Morgen', '2026-09-20'],
  ['ketoret-nachmittag', 'Ketoret am Nachmittag', '2026-09-20'],
  ['altardienst', 'Opfer der Einzelnen', '2026-09-20'],
  ['saenger', 'Die Leviim singen', '2026-09-20'],
  ['chazozrot', 'Die Trompeten', '2026-09-20'],
  ['segen', 'Der Segen der Kohanim', '2026-09-20'],
  ['ketoret-herstellen', 'Ketoret herstellen', '2026-09-20'],
  ['mussaf-schabbat', 'Schabbat: Mussaf', '2026-09-26'],
  ['lechem-hapanim', 'Schabbat: Lechem HaPanim', '2026-09-26'],
  ['mussaf-rosch-chodesch', 'Rosch Chodesch: Mussaf', '2026-10-11'],
  ['pessach-jisrael', 'Pessach: dein Lamm', '2027-04-21'],
  ['pessach-reihe', 'Pessach: in der Reihe', '2027-04-21'],
  ['mussaf-pessach', 'Pessach: Mussaf', '2027-04-22'],
  ['omer-schnitt', 'Pessach: der Schnitt des Omer', '2027-04-22'],
  ['omer-darbringung', 'Pessach: der Omer', '2027-04-23'],
  ['mussaf-schawuot', 'Schawuot: Mussaf', '2027-06-11'],
  ['schte-halechem', 'Schawuot: die zwei Brote', '2027-06-11'],
  ['bikkurim', 'Schawuot: Bikkurim', '2027-06-13'],
  ['mussaf-rosch-haschana', 'Rosch HaSchana: Mussaf', '2027-10-02'],
  ['schofar-rosch-haschana', 'Rosch HaSchana: Schofar', '2027-10-02'],
  ['segan-jom-kippur', 'Jom Kippur: der Segan', '2026-09-21'],
  ['helfer-jom-kippur', 'Jom Kippur: der Helfer', '2026-09-21'],
  ['isch-iti', 'Jom Kippur: der Bote', '2026-09-21'],
  ['mussaf-sukkot', 'Sukkot: Mussaf', '2026-09-26'],
  ['nisuch-hamajim', 'Sukkot: das Wasser', '2026-09-26'],
  ['goldenes-fass', 'Sukkot: das goldene Fass', '2026-09-25'],
  ['arawa', 'Sukkot: die Arawa', '2026-09-27'],
  ['beit-haschoewa', 'Sukkot: die Leuchter', '2026-09-26'],
  ['mussaf-schemini-azeret', 'Schemini Azeret: Mussaf', '2026-10-03'],
  ['pilger', 'Der Weg des Pilgers'],
  ['vorhof', 'Durch den äußeren Hof'],
  ['hofkueche', 'In der Küche des Volkes'],
  ['torwache-aussen', 'Levi am äußeren Tor'],
  ['torhueter', 'Torhüter am Schabbat'],
  ['kohenwache', 'Kohen auf Wache'],
  ['levi-wache', 'Levi auf Wache'],
  ['gericht', 'Schüler im Gericht', null, 'gericht'],
].map(([id, name, iso, gruppe = iso ? 'opfer' : 'wache']) => ({ id, name, iso, gruppe: GRUPPEN[gruppe] }));

export const FOLGE = OPFER.map((o) => o.id);
/** Adresse eines Schritts: »opfer-altardienst« ist der erste, »opfer-altardienst-kabala« ein anderer */
export const kennung = (dienst, schritt) => 'opfer-' + dienst + (schritt ? '-' + schritt : '');
/** Zu welchem Dienst eine Adresse gehört, oder null */
export const dienstVon = (id) =>
  OPFER.filter((o) => id === kennung(o.id) || id.startsWith(kennung(o.id) + '-')).sort((a, b) => b.id.length - a.id.length)[0]?.id ?? null; // prettier-ignore
/** Was im Menü steht, bevor die Karten geladen sind */
export const OPFERBLICKE = OPFER.map(({ id, name, gruppe }) => ({
  id: kennung(id),
  gruppe,
  name,
  he: '',
  unterzeile: 'Schritt für Schritt',
  kapitel: [name, 'Schritt für Schritt'],
  dienst: { art: 'opfer-' + id, nr: 0 },
  laden: true,
  punkte: [],
}));
