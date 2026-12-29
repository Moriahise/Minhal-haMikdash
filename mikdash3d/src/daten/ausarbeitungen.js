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
  'K:NIG-11': [
    'Sein Angesicht sehen, das Opfer des Erscheinens',
    'Korbanot baMikdash',
    'korbanot-bamikdash/הַקָּרְבָּנוֹת — עוֹלַת רְאִיָּה-Korbanot_Lieder_I-V_Yetzirah_Hausstil.html#song-1',
  ],
  'K:NIG-12': [
    'Freude des Festes, die Chagiga',
    'Korbanot baMikdash',
    'korbanot-bamikdash/הַקָּרְבָּנוֹת — שַׁלְמֵי חֲגִיגָה-Korbanot_Lieder_I-V_Yetzirah_Hausstil.html#song-2',
  ],
  'K:NIG-13': [
    'Wahre Freude, das Freudenopfer',
    'Korbanot baMikdash',
    'korbanot-bamikdash/הַקָּרְבָּנוֹת — שַׁלְמֵי שִׂמְחָה-Korbanot_Lieder_I-V_Yetzirah_Hausstil.html#song-3',
  ],
  'G:HIL-28': [
    'Die Festopfer in der Halacha',
    'Ge’ulla & Mikdasch',
    'Ge-ulla-Mikdasch/קׇרְבְּנוֹת הֶחָג-Hilchata_Lieder_Korbanot_I-IV.html#song-4',
  ],
  'N:SUK-11': [
    'Re’ija, Chagiga und Simcha an Sukkot',
    'Nigunei HaMo’adim',
    'Nigunei-HaMo-adim-veSeder-Ha-Avodot/חַג הַסֻּכּוֹת — עוֹלַת רְאִיָּה · שַׁלְמֵי חֲגִיגָה · שַׁלְמֵי שִׂמְחָה-Sukkoth_III-2_Chesed_Korbenot_HaRegel.html',
  ],
  'B:DEV-04': [
    'Paraschat Re’eh',
    'Shirei Torah u-Nevi’im B',
    'Shirei-Torah-u-Nevi-im-Part-B/פָּרָשַׁת רְאֵה-Parashat_Reeh.html',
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
  'N:SUK-03': [
    'Der Mussaf des ersten Tages',
    'Nigunei HaMo’adim',
    'Nigunei-HaMo-adim-veSeder-Ha-Avodot/חַג הַסֻּכּוֹת — מוּסַף יוֹם רִאשׁוֹן-Sukkoth_I-3_Chesed_Musaf_Jom_Rischon.html',
  ],
  'N:SUK-04': [
    'Die Mussafim der Tage zwei bis sieben',
    'Nigunei HaMo’adim',
    'Nigunei-HaMo-adim-veSeder-Ha-Avodot/חַג הַסֻּכּוֹת — מוּסְפֵי יָמִים ב׳–ז׳-Sukkoth_I-4_Tiferet_Musafim_Jamim_2-7.html',
  ],
  'N:SUK-05': [
    'Der Ziegenbock als Chatat',
    'Nigunei HaMo’adim',
    'Nigunei-HaMo-adim-veSeder-Ha-Avodot/חַג הַסֻּכּוֹת — שְׂעִיר עִזִּים אֶחָד לְחַטָּאת-Sukkoth_I-5_Gevurah_Sair_Chatat.html',
  ],
  'G:SED-67': [
    'Siebzig Stiere',
    'Ge’ulla & Mikdasch',
    'Ge-ulla-Mikdasch/שִׁבְעִים פָּרִים-Haschlamot_34-39_Jom_Kippur_Sukkot.html#song-37',
  ],
  'K:NIG-119': [
    'Von dreizehn hinab bis sieben',
    'Korbanot baMikdash',
    'korbanot-bamikdash/שִׁבְעִים פָּרִים-Haschlamot_34-39_Jom_Kippur_Sukkot.html#song-37',
  ],
  'N:SUK-06': [
    'Mehl mit Öl an Sukkot',
    'Nigunei HaMo’adim',
    'Nigunei-HaMo-adim-veSeder-Ha-Avodot/חַג הַסֻּכּוֹת — מִנְחָה בְּלוּלָה בַּשֶּׁמֶן-Sukkoth_II-1_Bina_Minchah.html',
  ],
  'N:SUK-07': [
    'Der Wein auf dem Altar',
    'Nigunei HaMo’adim',
    'Nigunei-HaMo-adim-veSeder-Ha-Avodot/חַג הַסֻּכּוֹת — נְסָכִים — נֶסֶךְ הַיַּיִן עַל הַמִּזְבֵּחַ-Sukkoth_II-2_Chochma_Nesachim.html',
  ],
  'N:SUK-08': [
    'Wasser aus dem Schiloach',
    'Nigunei HaMo’adim',
    'Nigunei-HaMo-adim-veSeder-Ha-Avodot/חַג הַסֻּכּוֹת — נִסּוּךְ הַמַּיִם — מִן הַשִּׁלּוֹחַ-Sukkoth_II-3_Keter_Nisuch_HaMayim.html',
  ],
  'K:NIG-120': [
    'Hebe deine Hand',
    'Korbanot baMikdash',
    'korbanot-bamikdash/נִסּוּךְ הַמַּיִם-Haschlamot_34-39_Jom_Kippur_Sukkot.html#song-38',
  ],
  'G:SED-68': [
    'Der Wasserguss',
    'Ge’ulla & Mikdasch',
    'Ge-ulla-Mikdasch/נִסּוּךְ הַמַּיִם-Haschlamot_34-39_Jom_Kippur_Sukkot.html#song-38',
  ],
  'G:SED-69': [
    'Weidenzweige rings um den Altar',
    'Ge’ulla & Mikdasch',
    'Ge-ulla-Mikdasch/עֲרָבָה סְבִיב הַמִּזְבֵּחַ-Haschlamot_34-39_Jom_Kippur_Sukkot.html#song-39',
  ],
  'K:NIG-121': [
    'Elf Ellen hoch, die Spitzen über den Altar gebeugt',
    'Korbanot baMikdash',
    'korbanot-bamikdash/עֲרָבָה סְבִיב הַמִּזְבֵּחַ-Haschlamot_34-39_Jom_Kippur_Sukkot.html#song-39',
  ],
  'N:SUK-09': [
    'Die Arawa und die Umgänge',
    'Nigunei HaMo’adim',
    'Nigunei-HaMo-adim-veSeder-Ha-Avodot/חַג הַסֻּכּוֹת — מִצְוַת עֲרָבָה — הַקָּפוֹת הַמִּזְבֵּחַ-Sukkoth_II-4_Netzach_Mitzvat_Aravah.html',
  ],
  'N:SMT-07': [
    'Schönheit dir, Altar',
    'Nigunei HaMo’adim',
    'Nigunei-HaMo-adim-veSeder-Ha-Avodot/שמיני עצרת ושמחת תורה — יְפִי לְךָ מִזְבֵּחַ-SimchatTora_II-3_Hod_Pridah_min_haMizbeach.html',
  ],
  'G:SED-71': [
    'Die Freude des Wasserschöpfens',
    'Ge’ulla & Mikdasch',
    'Ge-ulla-Mikdasch/שִׂמְחַת בֵּית הַשּׁוֹאֵבָה-Haschlamot_40-45_Sukkot_Chutz_LaLuach.html#song-41',
  ],
  'K:NIG-123': [
    'Vier goldene Leuchter',
    'Korbanot baMikdash',
    'korbanot-bamikdash/שִׂמְחַת בֵּית הַשּׁוֹאֵבָה-Haschlamot_40-45_Sukkot_Chutz_LaLuach.html#song-41',
  ],
  'N:SMT-02': [
    'Der Mussaf von Schemini Azeret',
    'Nigunei HaMo’adim',
    'Nigunei-HaMo-adim-veSeder-Ha-Avodot/שמיני עצרת ושמחת תורה — מוּסַף שְׁמִינִי עֲצֶרֶת-SimchatTora_I-2_Malchut_Musaf_Schemini_Atzeret.html',
  ],
  'G:SED-72': [
    'Das Mussaf-Opfer von Schemini Azeret',
    'Ge’ulla & Mikdasch',
    'Ge-ulla-Mikdasch/מוּסַף שְׁמִינִי עֲצֶרֶת-Haschlamot_40-45_Sukkot_Chutz_LaLuach.html#song-42',
  ],
  'K:NIG-124': [
    'Ein eigenes Fest, kein achter Tag von Sukkot',
    'Korbanot baMikdash',
    'korbanot-bamikdash/מוּסַף שְׁמִינִי עֲצֶרֶת-Haschlamot_40-45_Sukkot_Chutz_LaLuach.html#song-42',
  ],
  'N:SMT-03': [
    'Der Ziegenbock des achten Tages',
    'Nigunei HaMo’adim',
    'Nigunei-HaMo-adim-veSeder-Ha-Avodot/שמיני עצרת ושמחת תורה — שְׂעִיר חַטָּאת שֶׁל הַיּוֹם הַשְּׁמִינִי-SimchatTora_I-3_Gevurah_Sair_Chatat.html',
  ],
  'N:SMT-04': [
    'Mehl und Wein des achten Tages',
    'Nigunei HaMo’adim',
    'Nigunei-HaMo-adim-veSeder-Ha-Avodot/שמיני עצרת ושמחת תורה — מִנְחָה וּנְסָכִים שֶׁל הַיּוֹם הַשְּׁמִינִי-SimchatTora_I-4_Binah_Minchah_Nesachim.html',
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
  'G:SED-54': [
    'Mussaf von Rosch HaSchana',
    'Ge’ulla & Mikdasch',
    'Ge-ulla-Mikdasch/מוּסַף רֹאשׁ הַשָּׁנָה — וּמִלְּבַד וּמִלְּבַד-Haschlamot_24-28_Rosch_Haschana_Jom_Kippur.html#song-24',
  ],
  'G:SED-55': [
    'Das Blasen des Schofars im Tempel',
    'Ge’ulla & Mikdasch',
    'Ge-ulla-Mikdasch/תְּקִיעַת שׁוֹפָר בַּמִּקְדָּשׁ-Haschlamot_24-28_Rosch_Haschana_Jom_Kippur.html#song-25',
  ],
  'G:SED-56': [
    'Königsherrschaften · Gedenken · Schofarot',
    'Ge’ulla & Mikdasch',
    'Ge-ulla-Mikdasch/מַלְכֻיּוֹת · זִכְרוֹנוֹת · שׁוֹפָרוֹת-Haschlamot_24-28_Rosch_Haschana_Jom_Kippur.html#song-26',
  ],
  'G:SED-57': [
    'Die siebentägige Absonderung',
    'Ge’ulla & Mikdasch',
    'Ge-ulla-Mikdasch/פְּרִישַׁת שִׁבְעַת יָמִים-Haschlamot_24-28_Rosch_Haschana_Jom_Kippur.html#song-27',
  ],
  'G:SED-58': [
    'Fünf Tauchbäder und zehn Waschungen',
    'Ge’ulla & Mikdasch',
    'Ge-ulla-Mikdasch/חָמֵשׁ טְבִילוֹת וַעֲשָׂרָה קִדּוּשִׁין-Haschlamot_24-28_Rosch_Haschana_Jom_Kippur.html#song-28',
  ],
  'G:SED-59': [
    'Der Stier des Kohen und das erste Sündenbekenntnis',
    'Ge’ulla & Mikdasch',
    'Ge-ulla-Mikdasch/פַּר הַכֹּהֵן וּוִדּוּי רִאשׁוֹן-Haschlamot_29-33_Awodat_Jom_HaKippurim.html#song-29',
  ],
  'G:SED-60': [
    'Die Lose',
    'Ge’ulla & Mikdasch',
    'Ge-ulla-Mikdasch/הַגּוֹרָלוֹת-Haschlamot_29-33_Awodat_Jom_HaKippurim.html#song-30',
  ],
  'G:SED-61': [
    'Räucherwerk im Allerheiligsten',
    'Ge’ulla & Mikdasch',
    'Ge-ulla-Mikdasch/קְטֹרֶת בְּקֹדֶשׁ הַקֳּדָשִׁים-Haschlamot_29-33_Awodat_Jom_HaKippurim.html#song-31',
  ],
  'G:SED-62': [
    'Die Besprengungen — eine und eine, eine und zwei',
    'Ge’ulla & Mikdasch',
    'Ge-ulla-Mikdasch/הַזָּאוֹת — אַחַת וְאַחַת, אַחַת וּשְׁתַּיִם-Haschlamot_29-33_Awodat_Jom_HaKippurim.html#song-32',
  ],
  'G:SED-63': [
    'Der Ziegenbock für Asasel',
    'Ge’ulla & Mikdasch',
    'Ge-ulla-Mikdasch/שָׂעִיר לַעֲזָאזֵל-Haschlamot_29-33_Awodat_Jom_HaKippurim.html#song-33',
  ],
  'G:SED-64': [
    'Das Gebet des Hohepriesters',
    'Ge’ulla & Mikdasch',
    'Ge-ulla-Mikdasch/תְּפִלַּת כֹּהֵן גָּדוֹל-Haschlamot_34-39_Jom_Kippur_Sukkot.html#song-34',
  ],
  'G:SED-65': [
    'Die Toralesung',
    'Ge’ulla & Mikdasch',
    'Ge-ulla-Mikdasch/קְרִיאַת הַתּוֹרָה-Haschlamot_34-39_Jom_Kippur_Sukkot.html#song-35',
  ],
  'G:SED-66': [
    'Das Mussaf-Opfer von Jom Kippur',
    'Ge’ulla & Mikdasch',
    'Ge-ulla-Mikdasch/מוּסַף יוֹם הַכִּפּוּרִים-Haschlamot_34-39_Jom_Kippur_Sukkot.html#song-36',
  ],
  'K:NIG-106': [
    'Und dazu das des neuen Monats',
    'Korbanot baMikdash',
    'korbanot-bamikdash/מוּסַף רֹאשׁ הַשָּׁנָה — וּמִלְּבַד וּמִלְּבַד-Haschlamot_24-28_Rosch_Haschana_Jom_Kippur.html#song-24',
  ],
  'K:NIG-107': [
    'Ein Schofar, zwei Trompeten',
    'Korbanot baMikdash',
    'korbanot-bamikdash/תְּקִיעַת שׁוֹפָר בַּמִּקְדָּשׁ-Haschlamot_24-28_Rosch_Haschana_Jom_Kippur.html#song-25',
  ],
  'K:NIG-118': [
    'Der Mussaf von Jom Kippur',
    'Korbanot baMikdash',
    'korbanot-bamikdash/מוּסַף יוֹם הַכִּפּוּרִים-Haschlamot_34-39_Jom_Kippur_Sukkot.html#song-36',
  ],
  'N:RSH-04': [
    'Par, Ayil und sieben Kevasim · Das Krönungs-Olah',
    'Nigunei HaMo’adim',
    'Nigunei-HaMo-adim-veSeder-Ha-Avodot/רֹאשׁ הַשָּׁנָה — מוּסַף עוֹלָה-RoschHaschana_II-1_Tiferet_Musaf_Olah.html',
  ],
  'N:RSH-05': [
    'Mehlopfer mit Öl gemischt · zu jedem Tier',
    'Nigunei HaMo’adim',
    'Nigunei-HaMo-adim-veSeder-Ha-Avodot/רֹאשׁ הַשָּׁנָה — מִנְחָה בְּלוּלָה בַשֶּׁמֶן-RoschHaschana_II-2_Chesed_Minchah.html',
  ],
  'N:RSH-06': [
    'Ein Ziegenbock als Chatat',
    'Nigunei HaMo’adim',
    'Nigunei-HaMo-adim-veSeder-Ha-Avodot/רֹאשׁ הַשָּׁנָה — שְׂעִיר עִזִּים לְחַטָּאת-RoschHaschana_II-4_Gevurah_Sair_Chatat.html',
  ],
  'N:RSH-07': [
    'Schofar-Blasen im Beit HaMikdash · flankiert von zwei Chatzotzrot',
    'Nigunei HaMo’adim',
    'Nigunei-HaMo-adim-veSeder-Ha-Avodot/רֹאשׁ הַשָּׁנָה — תְּקִיעַת שׁוֹפָר בַּמִּקְדָּשׁ-RoschHaschana_III-1_Keter_Tekiat_Schofar.html',
  ],
  'N:RSH-08': [
    'Die Bracha der Königs-Erklärung · zehn Pesukim',
    'Nigunei HaMo’adim',
    'Nigunei-HaMo-adim-veSeder-Ha-Avodot/רֹאשׁ הַשָּׁנָה — בִּרְכַּת מַלְכֻיּוֹת-RoschHaschana_III-2_Malchut_Malchuyot.html',
  ],
  'N:RSH-09': [
    'Die Bracha der Erinnerungen · zehn Pesukim',
    'Nigunei HaMo’adim',
    'Nigunei-HaMo-adim-veSeder-Ha-Avodot/רֹאשׁ הַשָּׁנָה — בִּרְכַּת זִכְרוֹנוֹת-RoschHaschana_III-3_Chochma_Zichronot.html',
  ],
  'N:RSH-10': [
    'Die Bracha der Schofar-Klänge · zehn Pesukim · Vor-Klang des Maschiach',
    'Nigunei HaMo’adim',
    'Nigunei-HaMo-adim-veSeder-Ha-Avodot/רֹאשׁ הַשָּׁנָה — בִּרְכַּת שׁוֹפָרוֹת-RoschHaschana_III-4_Jesod_Schofrot.html',
  ],
  'N:RSH-12': [
    'Ich und mein Haus · die Söhne Aharons · das ganze Haus Israel',
    'Nigunei HaMo’adim',
    'Nigunei-HaMo-adim-veSeder-Ha-Avodot/יוֹם הַכִּפּוּרִים — שְׁלֹשָׁה וִדּוּיִים-JomKippur_I-3_Binah_Widuj.html',
  ],
  'N:KIP-01': [
    'Der Stier für ihn und sein Haus',
    'Nigunei HaMo’adim',
    'Nigunei-HaMo-adim-veSeder-Ha-Avodot/יוֹם הַכִּפּוּרִים — פַּר חַטָּאת שֶׁל כֹּהֵן גָּדוֹל-JomKippur_I-2_Gevurah_Par_Chatat.html',
  ],
  'N:KIP-02': [
    'Zwei Ziegenböcke – das Losverfahren',
    'Nigunei HaMo’adim',
    'Nigunei-HaMo-adim-veSeder-Ha-Avodot/יוֹם הַכִּפּוּרִים — שְׁנֵי שְׂעִירֵי עִזִּים-JomKippur_I-4_Chochma_Hagralot.html',
  ],
  'N:KIP-03': [
    'Das Räucherwerk im Allerheiligsten',
    'Nigunei HaMo’adim',
    'Nigunei-HaMo-adim-veSeder-Ha-Avodot/יוֹם הַכִּפּוּרִים — קְטֹרֶת לִפְנַי וְלִפְנִים-JomKippur_II-1_Keter_Ketoret_lifnai_velifnim.html',
  ],
  'N:KIP-04': [
    'Der Bock, dessen Blut hineingeht',
    'Nigunei HaMo’adim',
    'Nigunei-HaMo-adim-veSeder-Ha-Avodot/יוֹם הַכִּפּוּרִים — שָׂעִיר לַאדֹנָי-JomKippur_II-2_Gevurah_Sair_LaAdonai.html',
  ],
  'N:KIP-05': [
    'Der Bock, der hinausgeht',
    'Nigunei HaMo’adim',
    'Nigunei-HaMo-adim-veSeder-Ha-Avodot/יוֹם הַכִּפּוּרִים — שָׂעִיר לַעֲזָאזֵל-JomKippur_II-3_Hod_Sair_LaAzazel.html',
  ],
  'N:KIP-06': [
    'Zwei Abschnitte aus der Rolle, einer auswendig',
    'Nigunei HaMo’adim',
    'Nigunei-HaMo-adim-veSeder-Ha-Avodot/יוֹם הַכִּפּוּרִים — קְרִיאַת הַכֹּהֵן הַגָּדוֹל-JomKippur_III-1_Tiferet_Kriat_HaKohen_HaGadol.html',
  ],
  'N:KIP-08': [
    'Sein eigener Widder',
    'Nigunei HaMo’adim',
    'Nigunei-HaMo-adim-veSeder-Ha-Avodot/יוֹם הַכִּפּוּרִים — אַיִל לְעֹלָה שֶׁל כֹּהֵן גָּדוֹל-JomKippur_IV-1_Chesed_Ayil_Kohen_Gadol.html',
  ],
  'N:KIP-09': [
    'Der Widder der Gemeinde',
    'Nigunei HaMo’adim',
    'Nigunei-HaMo-adim-veSeder-Ha-Avodot/יוֹם הַכִּפּוּרִים — אַיִל לְעֹלָה שֶׁל הָעָם-JomKippur_IV-2_Netzach_Ayil_HaAm.html',
  ],
  'N:KIP-10': [
    'Das Opfer am Versöhnungstag – ein Stier, ein Widder, sieben Schafe',
    'Nigunei HaMo’adim',
    'Nigunei-HaMo-adim-veSeder-Ha-Avodot/יוֹם הַכִּפּוּרִים — מוּסַף יוֹם הַכִּפּוּרִים-JomKippur_IV-3_Tiferet_Musaf.html',
  ],
  'N:KIP-13': [
    'Das Nachmittagstamid und die Ne’ilah',
    'Nigunei HaMo’adim',
    'Nigunei-HaMo-adim-veSeder-Ha-Avodot/יוֹם הַכִּפּוּרִים — תָּמִיד שֶׁל בֵּין הָעַרְבָּיִם-JomKippur_IV-6_Hod_Tamid_BeinHaArbayim_Neilah.html',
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
  'mussaf-rosch-haschana': 'Mussaf an Rosch HaSchana',
  'schofar-rosch-haschana': 'Das Schofar im Mikdasch',
  'awodat-jom-kippur': 'Awodat Jom HaKippurim',
  'opfer-der-pilger': 'Die Opfer der Pilger',
  'jom-kippur-blut': 'Jom Kippur · Das Blut im Haus',
  'mussaf-sukkot': 'Mussaf an Sukkot',
  'nisuch-hamajim': 'Nissuch HaMajim',
  arawa: 'Arawa',
  'simchat-beit-haschoewa': 'Simchat Beit HaSchoewa',
  'mussaf-schemini-azeret': 'Mussaf an Schemini Azeret',
  tekiot: 'Die Tekiot des Tages',
};
/** Zu jedem Dienstblatt seine Seiten */
const BLATT = {
  'mussaf-schabbat': 'G:SED-43 K:NIG-95 K:NIG-07 K:NIG-90 K:NIG-25 B:BAM-08',
  'mussaf-rosch-chodesch': 'G:SED-45 K:NIG-97 G:SED-38 K:NIG-90 K:NIG-25 B:BAM-08',
  'lechem-hapanim': 'G:SED-20 K:NIG-21 K:NIG-72',
  'korban-pessach':
    'G:SED-49 K:NIG-101 K:NIG-10 G:SED-50 K:NIG-102 G:SED-51 K:NIG-103 G:HIL-27 G:HIL-37 A:SCHEM-03 B:BAM-03',
  'opfer-der-pilger': 'K:NIG-11 K:NIG-12 K:NIG-13 G:HIL-28 N:SUK-11 B:DEV-04 K:NIG-103 G:SED-51',
  'mussaf-pessach': 'G:SED-52 K:NIG-104 G:SED-38 K:NIG-90 K:NIG-25 B:BAM-08',
  omer: 'G:SED-53 K:NIG-105 K:NIG-19 A:WAJ-08',
  'mussaf-schawuot': 'K:NIG-133 K:NIG-134 K:NIG-135 B:BAM-08',
  'schte-halechem': 'K:NIG-20 K:NIG-132 K:NIG-136 K:NIG-135 A:WAJ-08',
  bikkurim: 'K:NIG-137 K:NIG-30 B:DEV-07',
  'mussaf-rosch-haschana': 'G:SED-54 K:NIG-106 N:RSH-04 N:RSH-05 N:RSH-06 B:BAM-08',
  'schofar-rosch-haschana': 'G:SED-55 K:NIG-107 N:RSH-07 G:SED-56 N:RSH-08 N:RSH-09 N:RSH-10',
  'awodat-jom-kippur':
    'G:SED-57 G:SED-58 N:KIP-10 G:SED-66 K:NIG-118 N:RSH-12 G:SED-59 N:KIP-01 G:SED-60 N:KIP-02 G:SED-61 N:KIP-03 G:SED-64 G:SED-63 N:KIP-05 G:SED-65 N:KIP-06 N:KIP-08 N:KIP-09 N:KIP-13',
  'jom-kippur-blut': 'G:SED-62 N:KIP-04',
  'mussaf-sukkot': 'G:SED-67 K:NIG-119 N:SUK-03 N:SUK-04 N:SUK-05 N:SUK-06 N:SUK-07 G:SED-38 K:NIG-25 B:BAM-08',
  'nisuch-hamajim': 'G:SED-68 K:NIG-120 N:SUK-08',
  arawa: 'G:SED-69 K:NIG-121 N:SUK-09 N:SMT-07',
  'simchat-beit-haschoewa': 'G:SED-71 K:NIG-123',
  'mussaf-schemini-azeret': 'G:SED-72 K:NIG-124 N:SMT-02 N:SMT-03 N:SMT-04 B:BAM-08',
};
const seite = (id) => {
  const [titel, sammlung, pfad] = SEITEN[id];
  return { titel, sammlung, adresse: new URL(pfad, DOMAIN).href };
};
export const seitenZumBlatt = (id) => (BLATT[id] ? BLATT[id].split(' ').map(seite) : []);
/** Welche Dienstblätter zu einem Dienst im Tagesplan gehören. plan: Tagesplan mit fest.code */
export function blaetterZumDienst(titel, plan) {
  if (/^Lechem HaPanim/.test(titel)) return ['lechem-hapanim'];
  if (/^Korbanot Yachid · Olat/.test(titel)) return ['opfer-der-pilger'];
  if (/^Korban Pesach/.test(titel)) return ['korban-pessach'];
  if (/Omer/.test(titel)) return ['omer'];
  if (/Shtei HaLechem|^Backen der/.test(titel)) return ['schte-halechem'];
  if (/^Bikkurim/.test(titel)) return ['bikkurim'];
  if (/^(Nisuch HaMayim|Millui HeChavit)/.test(titel)) return ['nisuch-hamajim'];
  if (/^Arava/.test(titel)) return ['arawa'];
  if (/^Tekiat Schofar/.test(titel)) return ['schofar-rosch-haschana'];
  if (/^Haza'(at Dam|ot auf)|^Shechitat Se'ir laShem/.test(titel)) return ['jom-kippur-blut', 'awodat-jom-kippur'];
  if (/^Musaf des Tages|^Tevila [1-5]|^Goral über|^Vidui [23]|^Ketoret lifnai|^Kriat HaTorah \(Acharei/.test(titel))
    return ['awodat-jom-kippur'];
  if (/^Simchat Beit/.test(titel)) return ['simchat-beit-haschoewa'];
  if (/^Erev Shabbat ·/.test(titel)) return ['tekiot'];
  if (!/^Musaf/.test(titel)) return [];
  const code = plan?.fest?.code ?? [];
  return [
    code.includes('shabbat') && 'mussaf-schabbat',
    (code.includes('rc') || code.includes('rh')) && 'mussaf-rosch-chodesch',
    code.includes('rh') && 'mussaf-rosch-haschana',
    code.includes('pesach') && 'mussaf-pessach',
    code.includes('shavuot') && 'mussaf-schawuot',
    code.includes('sukkot') && 'mussaf-sukkot',
    code.includes('sa') && 'mussaf-schemini-azeret',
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
