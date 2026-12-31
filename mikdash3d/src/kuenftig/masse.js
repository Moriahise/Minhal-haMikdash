// Das künftige Jerusalem nach Jecheskel 48: die Maße der Stadt und des Landes um sie herum. Reine Rechnung.
// Achsen wie im Mikdash: x = Osten, y = Süden, alles in Ellen; der Nullpunkt liegt in der Mitte der Stadt.
export const ELLE = 0.48; // Meter; nur für die Umrechnung der Blaupause und der Energie, Annahme wie in der ganzen Ansicht
export const RUTE = 6; // Ellen (Jecheskel 40:5; Malbim 48:30)
const r = (ruten) => ruten * RUTE;

export const STADT = r(4500); // je Seite (48:16; 48:30)
export const HALB = STADT / 2;
export const MIGRASCH = r(250); // freier Raum rundherum (48:17)
export const STREIFEN = r(25000); // Länge aller drei Streifen von Osten nach Westen (48:8–15)
export const TIEFE = { kohanim: r(10000), leviim: r(10000), stadt: r(5000) }; // von Norden nach Süden
export const BROTLAND = r(10000); // östlich und westlich der Stadt (48:18)
export const HEILIG = r(500); // der Berg des Hauses je Seite (42:20, nach Raschi in Ruten)

/** Von Norden nach Süden: Kohanim, Leviim, Stadt (Raschi 48:10; 48:13; 45:6) */
export const NORDRAND = {
  stadt: -TIEFE.stadt / 2,
  leviim: -TIEFE.stadt / 2 - TIEFE.leviim,
  kohanim: -TIEFE.stadt / 2 - TIEFE.leviim - TIEFE.kohanim,
};
/** Das Heiligtum in der Mitte des Streifens der Kohanim (Raschi 48:10) */
export const HAUS = { x: 0, y: NORDRAND.kohanim + TIEFE.kohanim / 2 };

/** Je Seite drei Tore; jedes bedient ein Drittel der Mauer (Annahme) */
const DRITTEL = STADT / 3;
/**
 * Die zwölf Tore (48:31–34), rundherum ab der Nordwestecke (Malbim 48:31): Norden von Westen nach Osten, Osten von Norden
 * nach Süden, Süden von Osten nach Westen, Westen von Süden nach Norden.
 */
export const TORE = [
  ['nord', ['reuven', 'Reuven', 'רְאוּבֵן'], ['jehuda', 'Jehuda', 'יְהוּדָה'], ['levi', 'Levi', 'לֵוִי']],
  ['ost', ['josef', 'Josef', 'יוֹסֵף'], ['binjamin', 'Binjamin', 'בִּנְיָמִן'], ['dan', 'Dan', 'דָּן']],
  ['sued', ['schimon', 'Schimon', 'שִׁמְעוֹן'], ['jissachar', 'Jissachar', 'יִשָּׂשכָר'], ['sevulun', 'Sevulun', 'זְבוּלֻן']],
  ['west', ['gad', 'Gad', 'גָּד'], ['ascher', 'Ascher', 'אָשֵׁר'], ['naftali', 'Naftali', 'נַפְתָּלִי']],
].flatMap(([seite, ...drei]) =>
  drei.map(([id, name, he], i) => {
    const u = (i - 1) * DRITTEL,
      [x, y] = { nord: [u, -HALB], ost: [HALB, u], sued: [-u, HALB], west: [-HALB, -u] }[seite];
    return { id, name, he: 'שַׁעַר ' + he, seite, x, y };
  }),
);
export const TORACHSEN = [-DRITTEL, 0, DRITTEL]; // Sechs Hauptstraßen verbinden je zwei gegenüberliegende Tore.
