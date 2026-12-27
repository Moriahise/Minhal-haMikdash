// Die Dienste, die man Schritt für Schritt mittut, an einem Ort: Namen fürs Menü, Schritte des Tages, Schluss.
// Die Schritte selbst stehen in tamid.js, mussaf.js, leviim.js, kohanim.js und den übrigen Tafeln; wann sie geschehen, rechnet kern/rollen/tamid.js.
import { nikanorHeute, torzeiten } from '../mikdash/torzeiten.js';
import { addDays, mussafVon, tagesplan } from '../simulation/kalender.js';
import { sunlight } from '../simulation/tagesablauf.js';
import * as TAMID from './tamid.js';
import { KETORET_MORGEN, KETORET_NACHMITTAG, TAMID_NACHMITTAG } from './tamid-rollen.js';
import { SAENGER, TORHUETER } from './leviim.js';
import { KOHENWACHE, SEGEN } from './kohanim.js';
import { ALTARDIENST } from './altardienst.js';
import { KETORET_HERSTELLEN } from './ketoret.js';
import { CHAZOZROT, LECHEM_HAPANIM, MUSSAF_ROSCH, MUSSAF_SCHABBAT } from './mussaf.js';

/** Was die Schritte über den Tag wissen müssen; auf und zu = ob sich Nikanor heute öffnet und schließt */
export function tagFuer(iso) {
  const plan = tagesplan(iso),
    { auf, zu } = nikanorHeute(iso),
    { hof, hofZu } = torzeiten(iso),
    feste = new Set(plan.fest.code);
  return {
    schabbat: !!plan.fest.shabbat,
    feste,
    rosch: feste.has('rc'),
    regulaer: !feste.has('yk'),
    musaf: plan.fest.code.some((c) => /^(shabbat|rc|pesach|shavuot|rh|sukkot|sa)$/.test(c)) || !!plan.fest.shabbat,
    mussaf: mussafVon(plan)?.map((q) => q.was) ?? null, // nur Schabbat und Rosch Chodesch, sonst null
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
const heutige = (d) => (iso) => {
  const tag = tagFuer(iso);
  return d.SCHRITTE.filter((s) => !s.nur || s.nur(tag)).map(({ nur, texte, ...s }, i) => ({
    ...s,
    um: typeof s.um === 'function' ? s.um(tag) : s.um,
    ...texte?.(tag),
    nr: i + 1,
  }));
};
const JOM_KIPPUR = 'An Jom Kippur dient der Kohen Gadol allein (Joma 1:2; Rambam, Awodat Jom HaKippurim 1:2)';

const ohneJomKippur = (iso) => (tagesplan(iso).fest.code.includes('yk') ? JOM_KIPPUR : null);

/** Der Mussaf des Schabbat oder von Rosch Chodesch; an den Festen ist er noch nicht so ausgearbeitet. */
const nurMussaf = (was, sonst) => (iso) => {
  const { schabbat, rosch, mussaf } = tagFuer(iso);
  if (mussaf?.includes(was)) return null;
  if (!(was === 'schabbat' ? schabbat : rosch)) return sonst;
  return (
    ohneJomKippur(iso) ??
    'Heute kommt der Mussaf eines Festes dazu; diesen Ablauf gibt es hier noch nicht Schritt für Schritt'
  );
};
/** Der nächste Tag, an dem es diesen Dienst gibt, oder null */
export function naechsterTag(dienst, iso) {
  for (let i = 1, tag = iso; i <= 70; i++) if (!dienst.gesperrt((tag = addDays(tag, 1)))) return tag;
  return null;
}

const ANDERS =
  'An Jom Kippur ist der Dienst anders geordnet; diese Schritte gelten für die übrigen Tage (Wajikra 16; Joma 1–7)';

/**
 * name      steht im Menü und in der Leiste; titel = Überschrift der Liste; speicher = wo die Häkchen liegen
 * vorn      steht selbst im Menü der Rollen, nicht erst unter den weiteren Diensten
 * festtag   steht im Menü unter »Schabbat und Rosch Chodesch«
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
    schritteAm: (iso) => TAMID.schritteFuer({ schabbat: !!tagesplan(iso).fest.shabbat }),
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
    festtag: true,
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
    festtag: true,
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
    festtag: true,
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
    id: 'chazozrot',
    herkunft: 'kohen',
    name: 'Kohen · Silberne Trompeten',
    titel: 'Die silbernen Trompeten',
    he: 'חֲצוֹצְרוֹת',
    speicher: 'minhal_3d_chazozrot',
    zusatz: 'neun Töne zum Tamid, neun weitere zum Mussaf',
    beginn: 'auf dem Marmortisch neben der Rampe',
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
export const DIENST = new Map(MITDIENEN.map((d) => [d.id, d]));
