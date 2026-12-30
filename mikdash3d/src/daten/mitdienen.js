// Die Dienste, die man Schritt für Schritt mittut, an einem Ort: Namen fürs Menü, Schritte des Tages, Schluss.
// Die Schritte selbst stehen in tamid.js, mussaf.js, leviim.js, kohanim.js und den übrigen Tafeln; wann sie geschehen, rechnet kern/rollen/tamid.js.
import { nikanorHeute, torzeiten } from '../mikdash/torzeiten.js';
import { addDays, backtagZweiBrote, bikkurimTag, festInfo, mussafVon, tagesplan } from '../simulation/kalender.js';
import { sunlight } from '../simulation/tagesablauf.js';
import * as TAMID from './tamid.js';
import { TAGE } from './ganzer-tag.js';
import { KETORET_MORGEN, KETORET_NACHMITTAG, TAMID_NACHMITTAG } from './tamid-rollen.js';
import { SAENGER, TORHUETER } from './leviim.js';
import { KOHENWACHE, SEGEN } from './kohanim.js';
import { ALTARDIENST } from './altardienst.js';
import { KETORET_HERSTELLEN } from './ketoret.js';
import { CHAZOZROT, LECHEM_HAPANIM, MUSSAF_ROSCH, MUSSAF_SCHABBAT } from './mussaf.js';
import { MUSSAF_PESSACH, OMER_DARBRINGUNG, OMER_SCHNITT, PESSACH_JISRAEL, PESSACH_REIHE } from './pessach.js';
import { BIKKURIM, BROTE_BACKEN, MUSSAF_SCHAWUOT, SCHTE_HALECHEM } from './schawuot.js';
import { MUSSAF_NEUJAHR, SCHOFAR_BLASEN } from './neujahr.js';
import { HELFER_KIPPUR, ISCH_ITI, SEGAN_KIPPUR } from './kippur.js';
import {
  ARAWA_UMGANG,
  BEIT_HASCHOEWA,
  GOLDENES_FASS,
  MUSSAF_SCHEMINI,
  MUSSAF_SUKKOT,
  NISUCH_HAMAJIM,
} from './sukkot.js';

/** 17. Tammus, 9. und 10. Aw, 3. Tischrei, 10. Tewet, 13. Adar; Purim am 14. und 15. */
const eigenerTag = ({ day, month, isAdar }) =>
  (isAdar && day >= 13 && day <= 15) ||
  [['Tamuz', 17, 18], ['Av', 9, 10], ['Tishri', 3, 4], ['Tevet', 10]].some(([m, ...t]) => m === month && t.includes(day)); // prettier-ignore
/** Was die Schritte über den Tag wissen müssen; auf und zu = ob sich Nikanor heute öffnet und schließt */
export function tagFuer(iso) {
  const plan = tagesplan(iso),
    { auf, zu } = nikanorHeute(iso),
    { hof, hofZu } = torzeiten(iso),
    feste = new Set(plan.fest.code),
    morgen = festInfo(addDays(iso, 1)),
    teile = mussafVon(plan),
    halb = (f) => f.code.includes('sukkot') && !f.shabbat && !f.yomTov; // Chol HaMoed Sukkot ohne Schabbat
  return {
    schabbat: !!plan.fest.shabbat,
    feste,
    rosch: feste.has('rc'),
    chanukka: feste.has('chanukka'),
    holz: feste.has('etzim'),
    eigen: eigenerTag(plan.heb), // hat sein eigenes Fasten oder seine eigene Freude
    regulaer: !feste.has('yk'),
    musaf: plan.fest.code.some((c) => /^(shabbat|rc|pesach|shavuot|rh|sukkot|sa)$/.test(c)) || !!plan.fest.shabbat,
    mussaf: teile?.map((q) => q.was) ?? null, // die ausgearbeiteten Mussafim; an Jom Kippur null
    stiere: teile?.find((q) => q.was === 'sukkot')?.tiere.par, // an Sukkot dreizehn bis sieben
    festtag: feste.has('sukkot') ? plan.heb.day - 14 : undefined,
    regel: ['pesach', 'shavuot', 'sukkot', 'sa'].some((c) => feste.has(c)),
    ruesttag: !!morgen.shabbat,
    // Die Nacht des Wasserschöpfens gehört zum Tag danach; am Morgen darauf blasen zwei mit dem Hahnenruf.
    simchaAbend: halb(morgen),
    simchaMorgen: halb(plan.fest),
    wochentag: new Date(`${iso}T12:00:00Z`).getUTCDay(),
    schir: plan.shir,
    haazinu: plan.haazinu,
    auf: auf !== null,
    zu: zu !== null,
    hof,
    hofZu,
    dunkel: sunlight(iso).set,
  };
}
/** Schritte aus der Tafel eines Dienstes, wie sie heute gelten, der Reihe nach gezählt */
const heutige =
  (d) =>
  (iso, tag = tagFuer(iso)) => {
    return d.SCHRITTE.filter((s) => !s.nur || s.nur(tag)).map(({ nur, texte, ...s }, i) => ({
      ...s,
      um: typeof s.um === 'function' ? s.um(tag) : s.um,
      ...texte?.(tag),
      nr: i + 1,
    }));
  };
const JOM_KIPPUR = 'An Jom Kippur dient der Kohen Gadol allein (Joma 1:2; Rambam, Awodat Jom HaKippurim 1:2)';
const NUR_KIPPUR = 'Diesen Dienst gibt es nur an Jom Kippur (Wajikra 16)';

const ohneJomKippur = (iso) => (tagesplan(iso).fest.code.includes('yk') ? JOM_KIPPUR : null);

/** Der Mussaf des Schabbat, von Rosch Chodesch oder an Pessach; an den übrigen Festen ist er noch nicht so ausgearbeitet. */
const nurMussaf = (was, sonst) => (iso) => {
  const { mussaf, ...tag } = tagFuer(iso);
  if (mussaf?.includes(was)) return null;
  if (!tag[was]) return sonst; // an Pessach steht er immer oben: Dann gilt nur »sonst«
  return (
    ohneJomKippur(iso) ??
    'Heute kommt der Mussaf eines Festes dazu; diesen Ablauf gibt es hier noch nicht Schritt für Schritt'
  );
};
/** Nur an Tagen mit einer dieser Kennungen (simulation/kalender.js) */
const nurAm = (feste, sonst) => (iso) => (tagesplan(iso).fest.code.some((c) => feste.includes(c)) ? null : sonst);
/** Der nächste Tag, an dem es diesen Dienst gibt, oder null */
export function naechsterTag(dienst, iso) {
  for (let i = 1, tag = iso; i <= 800; i++) if (!dienst.gesperrt((tag = addDays(tag, 1)))) return tag;
  return null;
}

const ANDERS =
  'An Jom Kippur ist der Dienst anders geordnet; diese Schritte gelten für die übrigen Tage (Wajikra 16; Joma 1–7)';

/**
 * name      steht im Menü und in der Leiste; titel = Überschrift der Liste; speicher = wo die Häkchen liegen
 * vorn      steht selbst im Menü der Rollen, nicht erst unter den weiteren Diensten
 * festtag   Überschrift im Menü »Schabbat, Rosch Chodesch und Feste«, unter der er steht
 * ohneTafel der Kasten sagt, wo man ist; die Tafel des Ortes bleibt weg
 * gesperrt  (iso) => Grund, warum es ihn heute nicht gibt, oder null
 */
export const MITDIENEN = [
  {
    id: 'tamid',
    vorn: true,
    herkunft: 'kohen',
    name: 'Kohen · Tamid am Morgen',
    titel: 'Tamid am Morgen',
    he: 'סֵדֶר הַתָּמִיד',
    speicher: 'minhal_3d_tamid',
    beginn: 'mit dem Heiligen von Händen und Füßen am Kijor',
    stelle: (k) => `Mischna Tamid, Kapitel ${k.nr}`,
    KAPITEL: TAMID.KAPITEL,
    SCHLUSS: { text: 'Das Tamid des Morgens ist dargebracht.', ...TAMID.SCHLUSS },
    schluss: 'Seder HaTamid',
    hinweis: 'Der Dienst am Morgen nach Mischna Tamid 2 bis 7. Der Name eines Schritts führt dich hin.',
    grenzen:
      'Die Zeiten sind Annahmen; belegt sind Reihenfolge, Ort und Handgriff, wo eine Quelle dabeisteht. Wo Mischna und Rambam die Reihenfolge verschieden angeben (Temidin 6:1–5), gilt hier die Mischna. Zum Lernen gedacht; über die Ausführung entscheiden die Lehrer der Halacha.',
    schritteAm: (iso) => TAMID.schritteFuer(tagFuer(iso)),
    gesperrt: ohneJomKippur,
  },
  {
    id: 'ketoret-morgen',
    vorn: true,
    herkunft: 'kohen',
    name: 'Kohen · Ketoret am Morgen',
    titel: 'Ketoret am Morgen',
    he: 'קְטֹרֶת שֶׁל שַׁחַר',
    speicher: 'minhal_3d_ketoret_morgen',
    zusatz: 'vom Entaschen des goldenen Altars bis »Räuchere!« und zum Segen',
    beginn: 'am goldenen Altar',
    ...KETORET_MORGEN,
    schritteAm: heutige(KETORET_MORGEN),
    gesperrt: ohneJomKippur,
  },
  {
    id: 'tamid-nachmittag',
    vorn: true,
    herkunft: 'kohen',
    name: 'Kohen · Tamid am Nachmittag',
    titel: 'Tamid am Nachmittag',
    he: 'תָּמִיד שֶׁל בֵּין הָעַרְבַּיִם',
    speicher: 'minhal_3d_tamid_nachmittag',
    zusatz: 'das zweite Lamm, im Nordosten, mit zwei Scheiten, bis zu Wein und Lied',
    beginn: 'in der Lischkat HaTla’im',
    ...TAMID_NACHMITTAG,
    schritteAm: heutige(TAMID_NACHMITTAG),
    gesperrt: ohneJomKippur,
  },
  {
    id: 'ketoret-nachmittag',
    vorn: true,
    herkunft: 'kohen',
    name: 'Kohen · Ketoret am Nachmittag',
    titel: 'Ketoret am Nachmittag',
    he: 'קְטֹרֶת שֶׁל בֵּין הָעַרְבַּיִם',
    speicher: 'minhal_3d_ketoret_nachmittag',
    zusatz: 'ein neues Los, das Ketoret zwischen Gliedern und Wein, dann die Lampen',
    beginn: 'beim Los in der Lischkat HaGasit',
    ...KETORET_NACHMITTAG,
    schritteAm: heutige(KETORET_NACHMITTAG),
    gesperrt: ohneJomKippur,
  },
  {
    id: 'ketoret-herstellen',
    vorn: true,
    herkunft: 'kohen',
    name: 'Haus Awtinas · Ketoret herstellen',
    titel: 'Ketoret herstellen',
    he: 'פִּטּוּם הַקְּטֹרֶת',
    speicher: 'minhal_3d_ketoret_herstellen',
    zusatz: 'zehn Schritte: wiegen, abreiben, einlegen, stoßen, mischen, aufbewahren',
    beginn: 'am Tisch mit den elf Gewürzen',
    ...KETORET_HERSTELLEN,
    grenzen:
      'Nur für das Heiligtum: Wer diese Mischung nach ihren Gewichten macht, um daran zu riechen, dem droht Karet (Schemot 30:37–38; Rambam, Klei HaMikdasch 2:9). Was in Wahrheit Tage und Monate braucht, folgt hier gleich aufeinander. Platz, Geräte und Tempo sind Annahmen; über die Ausführung entscheiden die Lehrer der Halacha.',
    schritteAm: heutige(KETORET_HERSTELLEN),
    gesperrt: (iso) => {
      const { fest } = tagesplan(iso);
      return fest.shabbat || fest.yomTov || fest.code.includes('yk')
        ? 'Was man am Tag davor tun kann, verdrängt den Schabbat nicht (Menachot 11:3); beim Ketoret ist das gefolgert'
        : null;
    },
  },
  {
    id: 'saenger',
    herkunft: 'levi',
    name: 'Levi · Sänger',
    titel: 'Sänger auf dem Duchan',
    he: 'הַשִּׁיר',
    speicher: 'minhal_3d_saenger',
    zusatz: 'auf dem Duchan, vom Ruf der Magrefa bis zum Lied des Tages',
    beginn: 'an der Kammer der Instrumente',
    ...SAENGER,
    schritteAm: heutige(SAENGER),
    gesperrt: (iso) => (tagesplan(iso).fest.code.includes('yk') ? ANDERS : null),
  },
  {
    id: 'torhueter',
    herkunft: 'levi',
    name: 'Levi · Torhüter',
    titel: 'Torhüter an Nikanor',
    he: 'שׁוֹמְרֵי הַסַּף',
    speicher: 'minhal_3d_torhueter',
    ohneTafel: true,
    zusatz: 'an Nikanor, vom Öffnen am Morgen bis zum Schließen am Abend',
    beginn: 'vor Tag, am geschlossenen Tor',
    ...TORHUETER,
    schritteAm: heutige(TORHUETER),
    gesperrt: () => null,
  },
  {
    id: 'altardienst',
    vorn: true,
    herkunft: 'kohen',
    name: 'Kohen am Altar',
    titel: 'Kohen am Altar',
    he: 'עֲבוֹדַת הַקָּרְבָּנוֹת',
    speicher: 'minhal_3d_altardienst',
    zusatz: 'die Korbanot der Einzelnen mit eigener Hand: Ola, Tenufa, Chatat, Mincha, Taubenpaar',
    beginn: 'am silbernen Tisch für die Gefäße',
    ...ALTARDIENST,
    schritteAm: heutige(ALTARDIENST),
    gesperrt: (iso) => {
      const { fest } = tagesplan(iso);
      if (fest.shabbat || fest.code.includes('yk'))
        return 'Die Korbanot der Einzelnen verdrängen Schabbat und Jom Kippur nicht (Temura 2:1)';
      return fest.yomTov ? 'An Jom Tow bringt der Einzelne nur Ola und Schelamim (Beiza 2:4)' : null;
    },
  },
  {
    id: 'mussaf-schabbat',
    festtag: 'Schabbat',
    herkunft: 'kohen',
    name: 'Kohen · Mussaf am Schabbat',
    titel: 'Mussaf am Schabbat',
    he: 'מוּסַף שַׁבָּת',
    speicher: 'minhal_3d_mussaf_schabbat',
    zusatz: 'zwei Lämmer, vom Segen der Wachen bis zu Lewona, Wein und Haasinu',
    beginn: 'beim Segen in der Lischkat HaGasit',
    ...MUSSAF_SCHABBAT,
    schritteAm: heutige(MUSSAF_SCHABBAT),
    gesperrt: nurMussaf('schabbat', 'Diesen Mussaf gibt es nur am Schabbat (Bamidbar 28:9–10)'),
  },
  {
    id: 'lechem-hapanim',
    festtag: 'Schabbat',
    herkunft: 'kohen',
    name: 'Kohen · Lechem HaPanim',
    titel: 'Lechem HaPanim',
    he: 'לֶחֶם הַפָּנִים',
    speicher: 'minhal_3d_lechem_hapanim',
    zusatz: 'zwölf Brote wechseln, die Lewona räuchern, mit der neuen Wache teilen',
    beginn: 'am Marmortisch im Ulam',
    ...LECHEM_HAPANIM,
    schritteAm: heutige(LECHEM_HAPANIM),
    gesperrt: (iso) =>
      ohneJomKippur(iso) ?? (tagFuer(iso).schabbat ? null : 'Man wechselt die Brote nur am Schabbat (Wajikra 24:8)'),
  },
  {
    id: 'mussaf-rosch-chodesch',
    festtag: 'Rosch Chodesch',
    herkunft: 'kohen',
    name: 'Kohen · Mussaf an Rosch Chodesch',
    titel: 'Mussaf an Rosch Chodesch',
    he: 'מוּסַף רֹאשׁ חֹדֶשׁ',
    speicher: 'minhal_3d_mussaf_rosch',
    zusatz: 'zwei Stiere, ein Widder, sieben Lämmer und der Bock als Chatat',
    beginn: 'auf dem Sowew, mit dem Blut des Bocks',
    ...MUSSAF_ROSCH,
    schritteAm: heutige(MUSSAF_ROSCH),
    gesperrt: nurMussaf('rosch', 'Diesen Mussaf gibt es nur an Rosch Chodesch (Bamidbar 28:11–15)'),
  },
  {
    id: 'pessach-reihe',
    festtag: 'Pessach',
    herkunft: 'kohen',
    name: 'Kohen · Korban Pessach',
    titel: 'Korban Pessach: in der Reihe',
    he: 'שׁוּרוֹת שׁוּרוֹת',
    speicher: 'minhal_3d_pessach_reihe',
    zusatz: 'goldene Schalen von Hand zu Hand, die Fettteile, zuletzt der Boden',
    beginn: 'beim Tisch mit den Schalen',
    ...PESSACH_REIHE,
    schritteAm: heutige(PESSACH_REIHE),
    gesperrt: nurAm(
      ['erevpesach', 'pesachsheni'],
      'Das Pessach bringt man am 14. Nissan, das zweite am 14. Ijar (Bamidbar 9:2–12)',
    ),
  },
  {
    id: 'pessach-jisrael',
    festtag: 'Pessach',
    herkunft: 'jisrael',
    name: 'Jisrael · Mein Pessach',
    titel: 'Korban Pessach: für deine Gesellschaft',
    he: 'שָׁחַט יִשְׂרָאֵל',
    speicher: 'minhal_3d_pessach_jisrael',
    zusatz: 'schächten, an den Haken enthäuten, über der Schulter heimtragen',
    beginn: 'in der ersten Gruppe',
    ...PESSACH_JISRAEL,
    schritteAm: heutige(PESSACH_JISRAEL),
    gesperrt: nurAm(
      ['erevpesach', 'pesachsheni'],
      'Das Pessach bringt man am 14. Nissan, das zweite am 14. Ijar (Bamidbar 9:2–12)',
    ),
  },
  {
    id: 'mussaf-pessach',
    festtag: 'Pessach',
    herkunft: 'kohen',
    name: 'Kohen · Mussaf an Pessach',
    titel: 'Mussaf an Pessach',
    he: 'מוּסַף פֶּסַח',
    speicher: 'minhal_3d_mussaf_pessach',
    zusatz: 'an allen sieben Tagen: zwei Stiere, ein Widder, sieben Lämmer und der Bock',
    beginn: 'auf dem Sowew, mit dem Blut des Bocks',
    ...MUSSAF_PESSACH,
    schritteAm: heutige(MUSSAF_PESSACH),
    gesperrt: nurMussaf('pessach', 'Diesen Mussaf gibt es an den sieben Tagen Pessach (Bamidbar 28:19–24)'),
  },
  {
    id: 'omer-schnitt',
    festtag: 'Pessach',
    herkunft: 'jisrael',
    name: 'Bote des Beit Din · Schnitt des Omer',
    titel: 'Der Schnitt des Omer',
    he: 'קְצִירַת הָעֹמֶר',
    speicher: 'minhal_3d_omer_schnitt',
    ohneTafel: true,
    zusatz: 'auf dem Feld im Tal, wenn der erste Festtag zu Ende ist',
    beginn: 'mit dem Korb am Rand des Feldes',
    ...OMER_SCHNITT,
    schritteAm: heutige(OMER_SCHNITT),
    gesperrt: (iso) =>
      tagesplan(addDays(iso, 1)).fest.code.includes('omer')
        ? null
        : 'Man schneidet in der Nacht, die auf den ersten Tag Pessach folgt (Menachot 10:3)',
  },
  {
    id: 'omer-darbringung',
    festtag: 'Pessach',
    herkunft: 'kohen',
    name: 'Kohen · Omer',
    titel: 'Der Omer',
    he: 'מִנְחַת הָעֹמֶר',
    speicher: 'minhal_3d_omer',
    zusatz: 'von den Garben bis zur Handvoll im Feuer, dazu das Lamm',
    beginn: 'vor Tag, mit dem Rohr an der Matte',
    ...OMER_DARBRINGUNG,
    schritteAm: heutige(OMER_DARBRINGUNG),
    gesperrt: nurAm(['omer'], 'Den Omer bringt man am 16. Nissan (Wajikra 23:11; Menachot 65b–66a)'),
  },
  {
    id: 'mussaf-schawuot',
    festtag: 'Schawuot',
    herkunft: 'kohen',
    name: 'Kohen · Mussaf an Schawuot',
    titel: 'Mussaf an Schawuot',
    he: 'מוּסַף שָׁבוּעוֹת',
    speicher: 'minhal_3d_mussaf_schawuot',
    zusatz: 'die erste der beiden Gruppen: zwei Stiere, ein Widder, sieben Lämmer und der Bock',
    beginn: 'auf dem Sowew, mit dem Blut des Bocks',
    ...MUSSAF_SCHAWUOT,
    schritteAm: heutige(MUSSAF_SCHAWUOT),
    gesperrt: nurMussaf('schawuot', 'Diesen Mussaf gibt es nur an Schawuot (Bamidbar 28:26–31)'),
  },
  {
    id: 'brote-backen',
    festtag: 'Schawuot',
    herkunft: 'kohen',
    name: 'Kohen · Die zwei Brote backen',
    titel: 'Die zwei Brote backen',
    he: 'לִישָׁתָן וַאֲפִיָּתָן',
    speicher: 'minhal_3d_brote_backen',
    zusatz: 'am Tag davor: vom neuen Weizen bis in den Ofen, mit Sauerteig',
    beginn: 'an der Matte im Chel, mit dem Weizen',
    ...BROTE_BACKEN,
    schritteAm: heutige(BROTE_BACKEN),
    gesperrt: (iso) =>
      backtagZweiBrote(iso)
        ? null
        : 'Man bäckt die zwei Brote am Tag vor Schawuot; ist der ein Schabbat, am Freitag (Menachot 11:9)',
  },
  {
    id: 'schte-halechem',
    festtag: 'Schawuot',
    herkunft: 'kohen',
    name: 'Kohen · Schte HaLechem',
    titel: 'Schte HaLechem, die zwei Brote',
    he: 'שְׁתֵּי הַלֶּחֶם',
    speicher: 'minhal_3d_schte_halechem',
    zusatz: 'zweimal schwingen: mit den lebenden Lämmern, dann mit Brust und Schenkel',
    beginn: 'im Osten des Mizbeach, mit einem der Brote',
    ...SCHTE_HALECHEM,
    schritteAm: heutige(SCHTE_HALECHEM),
    gesperrt: nurAm(['shavuot'], 'Die zwei Brote bringt man nur an Schawuot (Wajikra 23:16–21)'),
  },
  {
    id: 'bikkurim',
    festtag: 'Schawuot',
    herkunft: 'jisrael',
    name: 'Jisrael · Bikkurim',
    titel: 'Deine Bikkurim',
    he: 'בִּכּוּרִים',
    speicher: 'minhal_3d_bikkurim',
    zusatz: 'mit Ochse und Flöte hinauf, den Korb auf der Schulter bis neben den Mizbeach',
    beginn: 'auf der Straße von Süden, mit deinem Korb',
    ...BIKKURIM,
    schritteAm: heutige(BIKKURIM),
    gesperrt: (iso) =>
      bikkurimTag(iso)
        ? null
        : 'Vor Schawuot nimmt man keine Bikkurim an; hier zieht der Zug am ersten Werktag danach (Bikkurim 1:3)',
  },
  {
    id: 'mussaf-rosch-haschana',
    festtag: 'Rosch HaSchana',
    herkunft: 'kohen',
    name: 'Kohen · Mussaf an Rosch HaSchana',
    titel: 'Mussaf an Rosch HaSchana',
    he: 'מוּסַף רֹאשׁ הַשָּׁנָה',
    speicher: 'minhal_3d_mussaf_rosch_haschana',
    zusatz: 'nach dem Mussaf von Rosch Chodesch: ein Bock, ein Stier, ein Widder, sieben Lämmer',
    beginn: 'auf dem Sowew, mit dem Blut des Bocks',
    ...MUSSAF_NEUJAHR,
    schritteAm: heutige(MUSSAF_NEUJAHR),
    gesperrt: nurMussaf('neujahr', 'Diesen Mussaf gibt es nur am ersten Tischri (Bamidbar 29:1–6)'),
  },
  {
    id: 'schofar-rosch-haschana',
    festtag: 'Rosch HaSchana',
    herkunft: 'kohen',
    name: 'Kohen · Schofar an Rosch HaSchana',
    titel: 'Das Schofar',
    he: 'תְּקִיעַת שׁוֹפָר',
    speicher: 'minhal_3d_schofar',
    zusatz: 'ein Schofar und zwei silberne Trompeten, dreimal Tekia, Terua, Tekia',
    beginn: 'vor dem Tor Nikanor, zwischen den beiden mit den Trompeten',
    ...SCHOFAR_BLASEN,
    schritteAm: heutige(SCHOFAR_BLASEN),
    gesperrt: nurAm(['rh'], 'Das Schofar mit den zwei Trompeten bläst man am ersten Tischri (Rosch HaSchana 3:3)'),
  },
  {
    id: 'helfer-jom-kippur',
    festtag: 'Jom Kippur',
    herkunft: 'kohen',
    name: 'Kohen · an der Seite des Kohen Gadol',
    titel: 'Dem Kohen Gadol zur Hand',
    he: 'סֵדֶר הָעֲבוֹדָה',
    speicher: 'minhal_3d_helfer_kippur',
    zusatz: 'vollenden, Blut rühren, Kaf reichen, Gefäß halten, hinaustragen',
    beginn: 'am Ring des Tamid, mit dem Messer',
    ...HELFER_KIPPUR,
    schritteAm: heutige(HELFER_KIPPUR),
    gesperrt: nurAm(['yk'], NUR_KIPPUR),
  },
  {
    id: 'segan-jom-kippur',
    festtag: 'Jom Kippur',
    herkunft: 'kohen',
    name: 'Segan an Jom Kippur',
    titel: 'Der Segan',
    he: 'הַסְּגָן בִּימִינוֹ',
    speicher: 'minhal_3d_segan_kippur',
    zusatz: 'das Tuch beim Wein, die beiden Lose, die Rolle',
    beginn: 'am Horn des Mizbeach, mit dem Tuch in der Hand',
    ...SEGAN_KIPPUR,
    schritteAm: heutige(SEGAN_KIPPUR),
    gesperrt: nurAm(['yk'], NUR_KIPPUR),
  },
  {
    id: 'isch-iti',
    festtag: 'Jom Kippur',
    herkunft: 'kohen',
    name: 'Der Beauftragte · der Bock für die Wüste',
    titel: 'Der Bock, der hinausgeht',
    he: 'אִישׁ עִתִּי',
    speicher: 'minhal_3d_isch_iti',
    zusatz: 'das Bekenntnis, die Übergabe, der Weg bis zum Tor des Berges',
    beginn: 'neben dem Bock mit der roten Wolle',
    ...ISCH_ITI,
    schritteAm: heutige(ISCH_ITI),
    gesperrt: nurAm(['yk'], NUR_KIPPUR),
  },
  {
    id: 'mussaf-sukkot',
    festtag: 'Sukkot',
    herkunft: 'kohen',
    name: 'Kohen · Mussaf an Sukkot',
    titel: 'Mussaf an Sukkot',
    he: 'מוּסַף הֶחָג',
    speicher: 'minhal_3d_mussaf_sukkot',
    zusatz: 'dreizehn Stiere am ersten Tag, sieben am letzten; alle vierundzwanzig Mischmarot dienen zugleich',
    beginn: 'auf dem Sowew, mit dem Blut des Bocks',
    ...MUSSAF_SUKKOT,
    schritteAm: heutige(MUSSAF_SUKKOT),
    gesperrt: nurMussaf('sukkot', 'Diesen Mussaf gibt es nur an den sieben Tagen Sukkot (Bamidbar 29:12–34)'),
  },
  {
    id: 'nisuch-hamajim',
    festtag: 'Sukkot',
    herkunft: 'kohen',
    name: 'Kohen · Nissuch HaMajim',
    titel: 'Nissuch HaMajim, das Wasser',
    he: 'נִסּוּךְ הַמַּיִם',
    speicher: 'minhal_3d_nisuch_hamajim',
    zusatz: 'mit dem goldenen Krug vom Schiloach bis in die silberne Schale',
    beginn: 'auf den Stufen des Schiloach; am Schabbat am goldenen Fass',
    ...NISUCH_HAMAJIM,
    schritteAm: heutige(NISUCH_HAMAJIM),
    gesperrt: nurAm(['sukkot'], 'Wasser gießt man nur an den sieben Tagen Sukkot (Sukka 4:1; Rambam, Temidin 10:6)'),
  },
  {
    id: 'goldenes-fass',
    festtag: 'Sukkot',
    herkunft: 'kohen',
    name: 'Kohen · das goldene Fass',
    titel: 'Das goldene Fass',
    he: 'חָבִית שֶׁל זָהָב',
    speicher: 'minhal_3d_goldenes_fass',
    zusatz: 'am Rüsttag: Wasser vom Schiloach für den Schabbat, zugedeckt in die Kammer',
    beginn: 'am Teich Schiloach, mit dem Krug neben dem Fass',
    ...GOLDENES_FASS,
    schritteAm: heutige(GOLDENES_FASS),
    gesperrt(iso) {
      const morgen = festInfo(addDays(iso, 1));
      return morgen.shabbat && morgen.code.includes('sukkot')
        ? null
        : 'Das Fass füllt man nur am Rüsttag des Schabbat, der in die sieben Tage Sukkot fällt (Sukka 4:10)';
    },
  },
  {
    id: 'arawa',
    festtag: 'Sukkot',
    herkunft: 'kohen',
    name: 'Kohen · Arawa',
    titel: 'Die Arawa am Mizbeach',
    he: 'מִצְוַת עֲרָבָה',
    speicher: 'minhal_3d_arawa',
    zusatz: 'Zweige aus Moza an den Mizbeach, dann der Umgang, am siebten Tag siebenmal',
    beginn: 'an der Nordseite des Mizbeach, mit einem Zweig',
    ...ARAWA_UMGANG,
    schritteAm: heutige(ARAWA_UMGANG),
    gesperrt(iso) {
      const { festtag, schabbat } = tagFuer(iso);
      if (!festtag) return 'Die Arawa stellt man nur an Sukkot an den Mizbeach (Sukka 4:5)';
      return schabbat && festtag !== 7
        ? 'Am Schabbat nur, wenn der siebte Tag darauf fällt (Sukka 4:3; Rambam, Lulaw 7:21)'
        : null;
    },
  },
  {
    id: 'beit-haschoewa',
    festtag: 'Sukkot',
    herkunft: 'kohen',
    name: 'Kohen · Beit HaSchoewa',
    titel: 'Simchat Beit HaSchoewa',
    he: 'שִׂמְחַת בֵּית הַשּׁוֹאֵבָה',
    speicher: 'minhal_3d_beit_haschoewa',
    zusatz: 'mit dem Hahnenruf die Trompeten, am Abend das Öl für die goldenen Leuchter',
    beginn: 'am Tor Nikanor, wenn der Hahn ruft; am Abend des ersten Tages bei den Leuchtern',
    ...BEIT_HASCHOEWA,
    schritteAm: heutige(BEIT_HASCHOEWA),
    gesperrt(iso) {
      const { simchaAbend, simchaMorgen } = tagFuer(iso);
      return simchaAbend || simchaMorgen
        ? null
        : 'Nur in den Nächten von Chol HaMoed Sukkot, nicht am Schabbat und nicht am Jom Tow (Sukka 5:1)';
    },
  },
  {
    id: 'mussaf-schemini-azeret',
    festtag: 'Schemini Azeret',
    herkunft: 'kohen',
    name: 'Kohen · Mussaf an Schemini Azeret',
    titel: 'Mussaf an Schemini Azeret',
    he: 'מוּסַף שְׁמִינִי עֲצֶרֶת',
    speicher: 'minhal_3d_mussaf_schemini',
    zusatz: 'ein Stier, ein Widder, sieben Lämmer und der Bock: das kleine Mahl',
    beginn: 'auf dem Sowew, mit dem Blut des Bocks',
    ...MUSSAF_SCHEMINI,
    schritteAm: heutige(MUSSAF_SCHEMINI),
    gesperrt: nurMussaf('schemini', 'Diesen Mussaf gibt es nur an Schemini Azeret (Bamidbar 29:35–38)'),
  },
  {
    id: 'chazozrot',
    herkunft: 'kohen',
    name: 'Kohen · Silberne Trompeten',
    titel: 'Die silbernen Trompeten',
    he: 'חֲצוֹצְרוֹת',
    speicher: 'minhal_3d_chazozrot',
    zusatz: 'an den Toren, zum Tamid und zum Mussaf; am Freitag sechs weitere von der Mauer',
    beginn: 'vor dem Tor Nikanor, auf den Ruf Ben Gevers',
    ...CHAZOZROT,
    schritteAm: heutige(CHAZOZROT),
    gesperrt: (iso) => (tagesplan(iso).fest.code.includes('yk') ? ANDERS : null),
  },
  {
    id: 'segen',
    herkunft: 'kohen',
    name: 'Kohen · Birkat Kohanim',
    titel: 'Birkat Kohanim',
    he: 'בִּרְכַּת כֹּהֲנִים',
    speicher: 'minhal_3d_segen',
    zusatz: 'der Segen auf den Stufen des Ulam',
    beginn: 'beim Ruf der Magrefa',
    ...SEGEN,
    schritteAm: heutige(SEGEN),
    gesperrt: (iso) => (tagesplan(iso).fest.code.includes('yk') ? ANDERS : null),
  },
  {
    id: 'kohenwache',
    herkunft: 'kohen',
    name: 'Kohen auf Wache',
    titel: 'Kohen auf Wache',
    he: 'שְׁמִירַת הַכֹּהֲנִים',
    speicher: 'minhal_3d_kohenwache',
    ohneTafel: true,
    zusatz: 'eine Nacht an den drei Orten der Kohanim',
    beginn: 'um Mitternacht über dem Tor HaNizoz',
    ...KOHENWACHE,
    schritteAm: heutige(KOHENWACHE),
    gesperrt: () => null,
  },
].map((d) => ({
  stelle: (k) => k.stelle,
  schluss: d.titel,
  hinweis: 'Der Name eines Schritts führt dich hin.',
  grenzen:
    'Die Uhrzeiten, Plätze und Personen sind Annahmen; belegt ist, wo eine Quelle dabeisteht. Zum Lernen gedacht; über die Ausführung entscheiden die Lehrer der Halacha.',
  ...d,
}));
const EINZELN = new Map(MITDIENEN.map((d) => [d.id, d]));

// ---------- Ein ganzer Tag (daten/ganzer-tag.js) ----------
/** Setzt die Teile eines Tages zusammen: { kapitel, schritte } */
function setzeZusammen(d, iso) {
  const tag = tagFuer(iso),
    liste = (l) => (typeof l === 'function' ? l(tag) : l),
    kapitel = [],
    schritte = [];
  for (const teil of d.TEILE) {
    if (teil.wenn && !teil.wenn(tag)) continue;
    const quelle = EINZELN.get(teil.aus);
    if (quelle?.gesperrt(iso)) continue;
    const { kapitel: nummern, nur, ohne } = teil,
      [k, n, o] = [liste(nummern), liste(nur), liste(ohne)],
      dabei = quelle
        ? quelle.schritteAm(iso).filter((s) => (!k || k.includes(s.kapitel)) && (!n || n.includes(s.id)) && !o?.includes(s.id)) // prettier-ignore
        : heutige({ SCHRITTE: teil.schritte })(iso, tag);
    if (!dabei.length) continue;
    if (teil.name && kapitel.at(-1)?.name !== teil.name)
      kapitel.push({ nr: kapitel.length + 1, name: teil.name, he: teil.he, stelle: teil.stelle });
    for (const s of dabei)
      schritte.push({ ...s, kennung: quelle ? `${teil.aus}/${s.id}` : s.id, kapitel: kapitel.length, nr: schritte.length + 1 }); // prettier-ignore
  }
  return { kapitel, schritte, schluss: d.SCHLUSS(tag) };
}
let zuletzt = null; // Menü und Rolle fragen denselben Tag mehrmals
const amTag = (d, iso) =>
  zuletzt?.d === d && zuletzt.iso === iso ? zuletzt : (zuletzt = { d, iso, ...setzeZusammen(d, iso) });
export const GANZE_TAGE = TAGE.map((d) => ({
  stelle: (k) => k.stelle,
  schluss: d.titel,
  ganzerTag: true,
  hinweis:
    'Ein Tag von Anfang bis Ende. Zwischen den Kapiteln vergehen Stunden im Dunkeln; der Name eines Schritts führt dich hin.',
  grenzen:
    'Wo es verschiedene Handgriffe sind, nimmst du nacheinander den Platz verschiedener Menschen derselben Gruppe ein. Uhrzeiten, Plätze und Personen sind Annahmen; belegt ist, wo eine Quelle dabeisteht. Zum Lernen gedacht; über die Ausführung entscheiden die Lehrer der Halacha.',
  ...d,
  gesperrt: (iso) => d.gesperrt(tagFuer(iso)),
  schritteAm: (iso) => amTag(d, iso).schritte,
  kapitelAm: (iso) => amTag(d, iso).kapitel,
  schlussAm: (iso) => amTag(d, iso).schluss,
}));
export const DIENST = new Map([...MITDIENEN, ...GANZE_TAGE].map((d) => [d.id, d]));
/** Kapitel und Schluss eines Dienstes, wie sie an diesem Tag gelten */
export const kapitelAm = (d, iso) => d.kapitelAm?.(iso) ?? d.KAPITEL;
export const schlussAm = (d, iso) => d.schlussAm?.(iso) ?? d.SCHLUSS;
