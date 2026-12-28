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
  'K:NIG-10': [
    'Das Pessachopfer',
    'Korbanot baMikdash',
    'korbanot-bamikdash/הַקָּרְבָּנוֹת — קָרְבָּן פֶּסַח-Korbanot_Lieder_VI-X_Assiya_Hausstil.html#song-pesach',
  ],
  'K:NIG-101': [
    'Pessach in drei Gruppen',
    'Korbanot baMikdash',
    'korbanot-bamikdash/קָרְבָּן פֶּסַח בְּשָׁלֹשׁ כִּתּוֹת-Haschlamot_16-20_Pessach.html#song-16',
  ],
  'K:NIG-102': [
    'Hallel zur Schechita',
    'Korbanot baMikdash',
    'korbanot-bamikdash/הַלֵּל בִּשְׁעַת הַשְּׁחִיטָה-Haschlamot_16-20_Pessach.html#song-17',
  ],
  'K:NIG-103': [
    'Die Chagiga des 14. Nissan',
    'Korbanot baMikdash',
    'korbanot-bamikdash/חֲגִיגַת אַרְבָּעָה עָשָׂר-Haschlamot_16-20_Pessach.html#song-18',
  ],
  'K:NIG-104': [
    'Mussaf an sieben Tagen',
    'Korbanot baMikdash',
    'korbanot-bamikdash/מוּסַף שִׁבְעַת יְמֵי הַפֶּסַח-Haschlamot_16-20_Pessach.html#song-19',
  ],
  'K:NIG-105': [
    'Das Schneiden des Omer',
    'Korbanot baMikdash',
    'korbanot-bamikdash/קְצִירַת הָעֹמֶר בַּלַּיְלָה-Haschlamot_16-20_Pessach.html#song-20',
  ],
  'K:NIG-19': [
    'Minchat HaOmer',
    'Korbanot baMikdash',
    'korbanot-bamikdash/הַקָּרְבָּנוֹת — מִנְחַת הָעֹמֶר-Korbanot_Lieder_VI-X_Yetzirah_Hausstil.html#song-9',
  ],
  'K:NIG-20': [
    'Die zwei Brote',
    'Korbanot baMikdash',
    'korbanot-bamikdash/הַקָּרְבָּנוֹת — שְׁתֵּי הַלֶּחֶם-Korbanot_Lieder_VI-X_Yetzirah_Hausstil.html#song-10',
  ],
  'K:NIG-132': [
    'Schwingen der zwei Brote und Lämmer',
    'Korbanot baMikdash',
    'korbanot-bamikdash/הָנָפַת שְׁתֵּי הַלֶּחֶם וְהַכְּבָשִׂים-Chag_HaSchawuot_Lieder_XXII-XXIV_Hausstil.html#song-22',
  ],
  'K:NIG-133': [
    'Die Olot des Mussaf an Schawuot',
    'Korbanot baMikdash',
    'korbanot-bamikdash/הַקְרָבַת עוֹלַת מוּסַף שֶׁל שָׁבוּעוֹת-Chag_HaSchawuot_Lieder_XXII-XXIV_Hausstil.html#song-23',
  ],
  'K:NIG-134': [
    'Mehl, Öl und Wein an Schawuot',
    'Korbanot baMikdash',
    'korbanot-bamikdash/הַקְרָבַת מְנַחוֹת וְנִסְכֵּי הַיַּיִן-Chag_HaSchawuot_Lieder_XXII-XXIV_Hausstil.html#song-24',
  ],
  'K:NIG-135': [
    'Der Ziegenbock als Chatat',
    'Korbanot baMikdash',
    'korbanot-bamikdash/הַקְרָבַת שָׂעִיר לְחַטָּאת-Chag_HaSchawuot_Lieder_XXV-XXVIII_Hausstil.html#song-25',
  ],
  'K:NIG-136': [
    'Die zwei Lämmer der Schelamim',
    'Korbanot baMikdash',
    'korbanot-bamikdash/הַקְרָבַת שְׁנֵי כְּבָשִׂים שֶׁל שְׁלָמִים-Chag_HaSchawuot_Lieder_XXV-XXVIII_Hausstil.html#song-26',
  ],
  'K:NIG-137': [
    'Bikkurim und ihr Abschnitt aus der Tora',
    'Korbanot baMikdash',
    'korbanot-bamikdash/הֲבָאַת הַבִּכּוּרִים וּמִקְרָא בִּכּוּרִים-Chag_HaSchawuot_Lieder_XXV-XXVIII_Hausstil.html#song-27',
  ],
  'K:NIG-30': [
    'Das Erste gehört dem König',
    'Korbanot baMikdash',
    'korbanot-bamikdash/בִּכּוּרִים-Korbanot_Lieder_VIII-X_Beriah_Hausstil.html#song-10',
  ],
  'B:DEV-07': [
    'Paraschat Ki Tavo',
    'Shirei Torah u-Nevi’im B',
    'Shirei-Torah-u-Nevi-im-Part-B/פרשת כי תבוא-Parashat_Ki_Tavo.html',
  ],
  'G:HIL-27': [
    'Das Pessachopfer in der Halacha',
    'Ge’ulla & Mikdasch',
    'Ge-ulla-Mikdasch/קׇרְבַּן פֶּסַח-Hilchata_Lieder_Korbanot_I-IV.html#song-3',
  ],
  'G:HIL-37': [
    'Häufige Fragen am Pessachfest',
    'Ge’ulla & Mikdasch',
    'Ge-ulla-Mikdasch/שְׁאֵלוֹת הַמְּצוּיוֹת בְּחַג הַפֶּסַח-Hilchata_Lieder_Moadim_Hekdesh_XIII-XVII.html#song-13',
  ],
  'G:SED-49': [
    'Pessach in drei Gruppen',
    'Ge’ulla & Mikdasch',
    'Ge-ulla-Mikdasch/קָרְבָּן פֶּסַח בְּשָׁלֹשׁ כִּתּוֹת-Haschlamot_16-20_Pessach.html#song-16',
  ],
  'G:SED-50': [
    'Hallel zur Schechita',
    'Ge’ulla & Mikdasch',
    'Ge-ulla-Mikdasch/הַלֵּל בִּשְׁעַת הַשְּׁחִיטָה-Haschlamot_16-20_Pessach.html#song-17',
  ],
  'G:SED-51': [
    'Die Chagiga des 14. Nissan',
    'Ge’ulla & Mikdasch',
    'Ge-ulla-Mikdasch/חֲגִיגַת אַרְבָּעָה עָשָׂר-Haschlamot_16-20_Pessach.html#song-18',
  ],
  'G:SED-52': [
    'Mussaf der sieben Tage Pessach',
    'Ge’ulla & Mikdasch',
    'Ge-ulla-Mikdasch/מוּסַף שִׁבְעַת יְמֵי הַפֶּסַח-Haschlamot_16-20_Pessach.html#song-19',
  ],
  'G:SED-53': [
    'Der Omer wird bei Nacht geschnitten',
    'Ge’ulla & Mikdasch',
    'Ge-ulla-Mikdasch/קְצִירַת הָעֹמֶר בַּלַּיְלָה-Haschlamot_16-20_Pessach.html#song-20',
  ],
  'A:SCHEM-03': ['Paraschat Bo', 'Shirei Torah u-Nevi’im A', 'Shirei-Torah-u-Nevi-im-Part-A/Parashat_Bo.html'],
  'A:WAJ-08': [
    'Paraschat Emor',
    'Shirei Torah u-Nevi’im A',
    'Shirei-Torah-u-Nevi-im-Part-A/פָּרָשַׁת אֱמֹר-Parashat_Emor.html',
  ],
  'B:BAM-03': [
    'Paraschat Beha’alotcha',
    'Shirei Torah u-Nevi’im B',
    'Shirei-Torah-u-Nevi-im-Part-B/פָּרָשַׁת בְּהַעֲלֹתְךָ-Parashat_Behaalotcha.html',
  ],
};
/** Namen der Dienstblätter, wie sie auf Knöpfen stehen */
export const BLATTNAME = {
  'mussaf-schabbat': 'Mussaf am Schabbat',
  'mussaf-rosch-chodesch': 'Mussaf an Rosch Chodesch',
  'lechem-hapanim': 'Lechem HaPanim',
  'korban-pessach': 'Korban Pessach',
  'mussaf-pessach': 'Mussaf an Pessach',
  omer: 'Omer',
  'mussaf-schawuot': 'Mussaf an Schawuot',
  'schte-halechem': 'Schte HaLechem',
  bikkurim: 'Bikkurim',
};
/** Zu jedem Dienstblatt seine Seiten */
const BLATT = {
  'mussaf-schabbat': 'G:SED-43 K:NIG-95 K:NIG-07 K:NIG-90 K:NIG-25 B:BAM-08',
  'mussaf-rosch-chodesch': 'G:SED-45 K:NIG-97 G:SED-38 K:NIG-90 K:NIG-25 B:BAM-08',
  'lechem-hapanim': 'G:SED-20 K:NIG-21 K:NIG-72',
  'korban-pessach':
    'G:SED-49 K:NIG-101 K:NIG-10 G:SED-50 K:NIG-102 G:SED-51 K:NIG-103 G:HIL-27 G:HIL-37 A:SCHEM-03 B:BAM-03',
  'mussaf-pessach': 'G:SED-52 K:NIG-104 G:SED-38 K:NIG-90 K:NIG-25 B:BAM-08',
  omer: 'G:SED-53 K:NIG-105 K:NIG-19 A:WAJ-08',
  'mussaf-schawuot': 'K:NIG-133 K:NIG-134 K:NIG-135 B:BAM-08',
  'schte-halechem': 'K:NIG-20 K:NIG-132 K:NIG-136 K:NIG-135 A:WAJ-08',
  bikkurim: 'K:NIG-137 K:NIG-30 B:DEV-07',
};
const seite = (id) => {
  const [titel, sammlung, pfad] = SEITEN[id];
  return { titel, sammlung, adresse: new URL(pfad, DOMAIN).href };
};
export const seitenZumBlatt = (id) => (BLATT[id] ? BLATT[id].split(' ').map(seite) : []);
/** Welche Dienstblätter zu einem Dienst im Tagesplan gehören. plan: Tagesplan mit fest.code */
export function blaetterZumDienst(titel, plan) {
  if (/^Lechem HaPanim/.test(titel)) return ['lechem-hapanim'];
  if (/^Korban Pesach/.test(titel)) return ['korban-pessach'];
  if (/Omer/.test(titel)) return ['omer'];
  if (/Shtei HaLechem|^Backen der/.test(titel)) return ['schte-halechem'];
  if (/^Bikkurim/.test(titel)) return ['bikkurim'];
  if (!/^Musaf/.test(titel)) return [];
  const code = plan?.fest?.code ?? [];
  return [
    code.includes('shabbat') && 'mussaf-schabbat',
    code.includes('rc') && 'mussaf-rosch-chodesch',
    code.includes('pesach') && 'mussaf-pessach',
    code.includes('shavuot') && 'mussaf-schawuot',
  ].filter(Boolean);
}
/** Die Seiten zu einem Dienst an diesem Tag, jede einmal */
export const seitenZumDienst = (titel, plan) => [
  ...new Map(
    blaetterZumDienst(titel, plan)
      .flatMap(seitenZumBlatt)
      .map((s) => [s.adresse, s]),
  ).values(),
];
