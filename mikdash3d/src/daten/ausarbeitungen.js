// Ausgearbeitete Seiten aus den Sammlungen auf moriahise.github.io, die zu einem Dienst gehören. Grundlage ist die Zuordnung in
// unterlagen/Festopfer_HTML_Zuordnungen_2026-12-27.json; jede Adresse wurde aufgerufen. Kennungen wie in data/musik.js.
const DOMAIN = 'https://moriahise.github.io/';
/** Kennung: [Titel, Sammlung, Ordner und Datei mit Sprungmarke] */
const SEITEN = {
  'G:SED-43': [
    'Mussaf des Schabbat',
    'Ge’ulla & Mikdasch',
    'Ge-ulla-Mikdasch/מוּסַף שַׁבָּת — עֹלַת שַׁבַּת בְּשַׁבַּתּוֹ-Haschlamot_06-10_Awodat_Jom_Schabbat.html#song-10',
  ],
  'K:NIG-95': [
    'Zwei Lämmer zum Tamid hinzu',
    'Korbanot baMikdash',
    'korbanot-bamikdash/מוּסַף שַׁבָּת — עֹלַת שַׁבַּת בְּשַׁבַּתּוֹ-Haschlamot_06-10_Awodat_Jom_Schabbat.html#song-10',
  ],
  'K:NIG-07': [
    'Die Zusatzopfer an Schabbat und Fest',
    'Korbanot baMikdash',
    'korbanot-bamikdash/הַקָּרְבָּנוֹת — מוּסָף-Korbanot_Lieder_VI-X_Assiya_Hausstil.html#song-musaf',
  ],
  'G:SED-45': [
    'Mussaf von Rosch Chodesch',
    'Ge’ulla & Mikdasch',
    'Ge-ulla-Mikdasch/מוּסַף רֹאשׁ חֹדֶשׁ — וּשְׂעִיר עִזִּים אֶחָד לְחַטָּאת-Haschlamot_11-15_Schabbat_Rosch_Chodesch.html#song-12',
  ],
  'K:NIG-97': [
    'Der Ziegenbock als Chatat',
    'Korbanot baMikdash',
    'korbanot-bamikdash/מוּסַף רֹאשׁ חֹדֶשׁ — וּשְׂעִיר עִזִּים אֶחָד לְחַטָּאת-Haschlamot_11-15_Schabbat_Rosch_Chodesch.html#song-12',
  ],
  'K:NIG-90': [
    'Mehl, Öl und Wein',
    'Korbanot baMikdash',
    'korbanot-bamikdash/מִנְחַת נְסָכִים-Haschlamot_01-05_Awodat_Jom.html#song-5',
  ],
  'G:SED-38': [
    'Speiseopfer zum Gussopfer',
    'Ge’ulla & Mikdasch',
    'Ge-ulla-Mikdasch/מִנְחַת נְסָכִים-Haschlamot_01-05_Awodat_Jom.html#song-5',
  ],
  'K:NIG-25': [
    'Das Maß des Weins',
    'Korbanot baMikdash',
    'korbanot-bamikdash/נסכים בירושלים-Korbanot_Lieder_IV-VII_Beriah_Hausstil.html#song-5',
  ],
  'B:BAM-08': [
    'Paraschat Pinchas',
    'Shirei Torah u-Nevi’im B',
    'Shirei-Torah-u-Nevi-im-Part-B/פרשת פינחס-Parashat_Pinchas.html',
  ],
  'G:SED-20': [
    'Das Auflegen der Schaubrote',
    'Ge’ulla & Mikdasch',
    'Ge-ulla-Mikdasch/הַשָּׂמַת לֶחֶם הַפָּנִים-Shabbat_baMikdash_Lieder_XX-XXI_Hausstil-Neu.html#song-20',
  ],
  'K:NIG-21': [
    'Die zwölf Brote',
    'Korbanot baMikdash',
    'korbanot-bamikdash/לֶחֶם הַפָּנִים-Korbanot_Lieder_I-III_Beriah_Hausstil.html#song-1',
  ],
  'K:NIG-72': [
    'Zwölf frische Brote jeden Schabbat',
    'Korbanot baMikdash',
    'korbanot-bamikdash/הַשָּׂמַת לֶחֶם הַפָּנִים-Shabbat_baMikdash_Lieder_XX-XXI_Hausstil.html#song-20',
  ],
};
/** Namen der Dienstblätter, wie sie auf Knöpfen stehen */
export const BLATTNAME = {
  'mussaf-schabbat': 'Mussaf am Schabbat',
  'mussaf-rosch-chodesch': 'Mussaf an Rosch Chodesch',
  'lechem-hapanim': 'Lechem HaPanim',
};
/** Zu jedem Dienstblatt seine Seiten */
const BLATT = {
  'mussaf-schabbat': 'G:SED-43 K:NIG-95 K:NIG-07 K:NIG-90 K:NIG-25 B:BAM-08',
  'mussaf-rosch-chodesch': 'G:SED-45 K:NIG-97 G:SED-38 K:NIG-90 K:NIG-25 B:BAM-08',
  'lechem-hapanim': 'G:SED-20 K:NIG-21 K:NIG-72',
};
const seite = (id) => {
  const [titel, sammlung, pfad] = SEITEN[id];
  return { titel, sammlung, adresse: new URL(pfad, DOMAIN).href };
};
export const seitenZumBlatt = (id) => (BLATT[id] ? BLATT[id].split(' ').map(seite) : []);
/** Welche Dienstblätter zu einem Dienst im Tagesplan gehören. plan: Tagesplan mit fest.code */
export function blaetterZumDienst(titel, plan) {
  if (/^Lechem HaPanim/.test(titel)) return ['lechem-hapanim'];
  if (!/^Musaf/.test(titel)) return [];
  const code = plan?.fest?.code ?? [];
  return [code.includes('shabbat') && 'mussaf-schabbat', code.includes('rc') && 'mussaf-rosch-chodesch'].filter(
    Boolean,
  );
}
/** Die Seiten zu einem Dienst an diesem Tag, jede einmal */
export const seitenZumDienst = (titel, plan) => [
  ...new Map(
    blaetterZumDienst(titel, plan)
      .flatMap(seitenZumBlatt)
      .map((s) => [s.adresse, s]),
  ).values(),
];
