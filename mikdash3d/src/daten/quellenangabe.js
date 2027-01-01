// Quellenangaben lesen: kennt die Schreibweisen der Bücher im Bestand und findet zu »Middot 2:3; 3:7« die Stellen bei
// Sefaria. Reine Rechnung ohne Seite; benutzt von der Erklärung (src/oberflaechen/erklaerung.js), den Dienstblättern
// (src/dienste/schema.js) und später vom Kern. Ein fehlendes Buch wird hier ergänzt, nirgends sonst.

// Name bei Sefaria: [Name in der Anzeige, weitere Schreibweisen im Bestand]
const MISCHNA = {
  Arakhin: ['Arachin'],
  Bekhorot: ['Bechorot'],
  Berakhot: ['Berachot'],
  Bikkurim: ['Bikkurim'],
  Chagigah: ['Chagiga'],
  Chullin: ['Chullin'],
  'Bava Batra': ['Bawa Batra'],
  Berurah: ['Mischna Berura', 'Berura'], // »Mischna« am Anfang zählt beim Suchen nicht mit
  Eduyot: ['Edujot'],
  Terumot: ['Terumot'],
  'Avodah Zarah': ['Awoda Sara', 'Avoda Zara'],
  Beitzah: ['Beiza'],
  Eruvin: ['Eruvin'],
  Gittin: ['Gittin'],
  Ketubot: ['Ketubot'],
  'Bava Kamma': ['Bawa Kama', 'Bawa Kamma'],
  Kiddushin: ['Kidduschin'],
  Nedarim: ['Nedarim'],
  Keritot: ['Keritot'],
  Kinnim: ['Kinnim'],
  Kelim: ['Kelim'],
  Makkot: ['Makkot'],
  Megillah: ['Megilla'],
  Menachot: ['Menachot'],
  Middot: ['Middot'],
  Mikvaot: ['Mikwaot'],
  Negaim: ['Negaim'],
  Parah: ['Para'],
  Peah: ['Pea'],
  Pesachim: ['Pessachim', 'Pesachim'],
  'Rosh Hashanah': ['Rosch HaSchana', 'Rosh HaShana'],
  Sanhedrin: ['Sanhedrin'],
  Shabbat: ['Schabbat'],
  Shekalim: ['Schekalim', 'Shekalim'],
  Shevuot: ['Schewuot'],
  Sotah: ['Sota', 'Sotah'],
  Sukkah: ['Sukka'],
  Taanit: ['Taanit'],
  Tamid: ['Tamid'],
  Temurah: ['Temura'],
  Yoma: ['Joma', 'Yoma'],
  Zevachim: ['Sewachim', 'Zevachim'],
};
const TANACH = {
  Genesis: ['Bereschit'],
  Exodus: ['Schemot', 'Shemot'],
  Leviticus: ['Wajikra', 'Vayikra'],
  Numbers: ['Bamidbar'],
  Deuteronomy: ['Devarim', 'Dewarim'],
  Joshua: ['Jehoschua'],
  Judges: ['Schoftim', 'Shoftim'],
  'I Samuel': ['I Schmuel'],
  'II Samuel': ['II Schmuel'],
  'I Kings': ['I Melachim'],
  'II Kings': ['II Melachim'],
  Isaiah: ['Jeschajahu'],
  Jeremiah: ['Jirmejahu'],
  Ezekiel: ['Jecheskel'],
  Hosea: ['Hoschea'],
  Joel: ['Joel'],
  Amos: ['Amos'],
  Zechariah: ['Secharja'],
  Malachi: ['Maleachi'],
  Psalms: ['Tehillim'],
  Proverbs: ['Mischlei'],
  Nehemiah: ['Nechemja'],
  Ecclesiastes: ['Kohelet'],
  'Song of Songs': ['Schir HaSchirim'],
  'I Chronicles': ['Divrei HaYamim I', 'I Diwrei HaJamim', 'I Chronik'],
  'II Chronicles': ['Divrei HaYamim II', 'II Diwrei HaJamim', 'II Chronik'],
};
// Was neben Mischna und Talmud steht; der Titel gilt bei Sefaria so, wie er hier steht.
const BARAITA = {
  'Tosefta Arakhin': ['Tosefta Arachin'],
  'Tosefta Berakhot': ['Tosefta Berachot'],
  'Tosefta Megillah': ['Tosefta Megilla'],
  'Tosefta Menachot': ['Tosefta Menachot'],
  'Tosefta Pesachim': ['Tosefta Pessachim'],
  'Tosefta Sanhedrin': ['Tosefta Sanhedrin'],
  'Tosefta Sukkah': ['Tosefta Sukka'],
  'Sifrei Devarim': ['Sifrei Devarim', 'Sifrei Dewarim'],
  'Sifrei Bamidbar': ['Sifrei Bamidbar'],
  'Kohelet Rabbah': ['Kohelet Rabba'],
  'Midrash Tanchuma, Tzav': ['Tanchuma Zaw'],
  // des Tosafot Jom Tow, nach Abschnitten gezählt
  'The Third Beit HaMikdash': ['Zurat Beit HaMikdasch'],
  'Tractate Semachot': ['Semachot'],
  'Tractate Soferim': ['Soferim'],
  'Pirkei Avot': ['Awot'],
  'Vayikra Rabbah': ['Wajikra Rabba'],
  'Sefer HaChinukh': ['Sefer HaChinuch'], // nach Geboten gezählt
};
const RAMBAM = {
  'Admission into the Sanctuary': ['Biat HaMikdasch'],
  'The Chosen Temple': ['Beit HaBechira'],
  'Offerings for Those with Incomplete Atonement': ['Mechussrei Kappara'],
  'Things Forbidden on the Altar': ['Issurei Mizbeach'],
  'Sacrifices Rendered Unfit': ['Pessulei HaMukdaschin'],
  'Sheqel Dues': ['Schekalim'],
  'Sacrificial Procedure': ['Maasse HaKorbanot'],
  Sabbath: ['Schabbat'],
  'Shofar, Sukkah and Lulav': ['Lulaw', 'Schofar'],
  'Daily Offerings and Additional Offerings': ['Temidin uMusafin', 'Temidin'],
  'Service on the Day of Atonement': ['Awodat Jom HaKippurim', 'Avodat Yom HaKippurim'],
  'Vessels of the Sanctuary and Those who Serve Therein': ['Klei HaMikdasch', 'Klei HaMikdash'],
  'Festival Offering': ['Chagiga'],
  'Rest on a Holiday': ['Jom Tow'],
  'Those Who Defile Bed or Seat': ['Metamei Mischkaw'],
  'Paschal Offering': ['Korban Pessach', 'Korban Pesach'],
  'Sanctification of the New Month': ['Kiddusch HaChodesch'],
  'Gifts to the Poor': ['Matnot Anijim'],
  'Heave Offerings': ['Terumot'],
  Tithes: ['Ma’aser'],
  "Second Tithes and Fourth Year's Fruit": ['Ma’aser Scheni'],
  'First Fruits and other Gifts to Priests Outside the Sanctuary': ['Bikkurim'],
  Firstlings: ['Bechorot'],
  'Red Heifer': ['Para Aduma'],
  'Offerings for Unintentional Transgressions': ['Schegagot'],
  'Defilement of Foods': ['Tumat Ochlin'],
  'Murderer and the Preservation of Life': ['Rotzeach', 'Rozeach'],
  'Kings and Wars': ['Melachim'],
  Mourning: ['Ewel'],
  'The Sanhedrin and the Penalties within their Jurisdiction': ['Sanhedrin'],
  Testimony: ['Edut'],
  Rebels: ['Mamrim'],
  'Sabbatical Year and the Jubilee': ['Schmita', 'Schmita weJowel'],
  'Prayer and the Priestly Blessing': ['Tefilla'],
  Neighbors: ['Schechenim'],
  'Damages to Property': ['Niskei Mamon'],
};
const ARUCH = {
  'Orach Chayim': ['Orach Chajim'],
  "Yoreh De'ah": ['Jore Dea'],
  'Even HaEzer': ['Ewen HaEser'],
  'Choshen Mishpat': ['Choschen Mischpat'],
};
// Kommentare: »Bartenura zu Middot 1:1«. Nach Abschnitten statt nach Mischnajot zählt bei Sefaria nur Jachin (1:15 = Kapitel 1,
// Abschnitt 15).
const KOMMENTAR = {
  Bartenura: ['Bartenura'],
  'Hasagot HaRaavad': ['Raawad'],
  Rashi: ['Raschi'],
  Radak: ['Radak'],
  Ralbag: ['Ralbag'],
  'Metzudat David': ['Metzudat David'],
  Malbim: ['Malbim'],
  Tosafot: ['Tosafot'],
  'Tosafot Yom Tov': ['Tosafot Jom Tow', 'Tosafot Jom Tov'],
  "R' Shemaiah": ['Rabbi Schemaja'],
  Yachin: ['Jachin'],
  'Lechem Shamayim': ['Lechem Schamajim'],
  'Melekhet Shelomoh': ['Melechet Schlomo'],
  'Mishnat Eretz Yisrael': ['Mischnat Erez Jisrael'],
  Rambam: ['Mischnakommentar des Rambam'],
  Mefaresh: ['Mefaresch'],
  'Rabbeinu Gershom': ['Rabbenu Gerschom'],
  'Commentary of the Rosh': ['Rosch'],
  "Be'er Sheva": ['Beer Schewa'],
  'Har HaMoriyah': ['Har HaMorija'],
  'Mishneh LaMelech': ['Mischne LaMelech'],
  'Piskei Tosafot': ['Piskei Tosafot'], // zum Talmud, in eigenen Absätzen gezählt
};
const schluessel = (s) => s.toLowerCase().replace(/[^a-z]/g, '');
const verzeichnis = (tafel) =>
  new Map(Object.entries(tafel).flatMap(([titel, namen]) => namen.map((n) => [schluessel(n), [titel, namen[0]]])));
const BUECHER = {
    mischna: verzeichnis(MISCHNA),
    tanach: verzeichnis(TANACH),
    rambam: verzeichnis(RAMBAM),
    baraita: verzeichnis(BARAITA),
    aruch: verzeichnis(ARUCH),
  },
  KOMMENTARE = verzeichnis(KOMMENTAR);
const DAF = /^(\d+)([ab])(?:–(\d*)([ab]))?$/;
const VERS = /^(\d+)(?::(\d+)(?:–(?:(\d+):)?(\d+))?|–(\d+))?$/;

/** »Middot«, »Rambam Bechorot« oder nur »Rambam«; vorher = zuletzt genanntes Buch derselben Angabe */
function findeBuch(name, vorher) {
  const zu = name.match(/^(.+) zu (.+)$/),
    werk = zu && KOMMENTARE.get(schluessel(zu[1]));
  if (werk) {
    const buch = findeBuch(zu[2]);
    return buch && { ...buch, zu: werk[0] + ' on ', name: `${werk[1]} zu ${buch.name}` };
  }
  const rambam = /^Rambam\b/.test(name),
    mischna = /^Mischna\b/.test(name),
    aruch = /^Schulchan Aruch\b/.test(name),
    k = schluessel(name.replace(/^(Rambam|Mischna|Schulchan Aruch)\b/, ''));
  const treffer = (art) => {
    const b = BUECHER[art].get(k);
    return b && { art, titel: b[0], name: ({ rambam: 'Rambam ', aruch: 'Schulchan Aruch ' }[art] ?? '') + b[1] };
  };
  if (rambam) return k ? treffer('rambam') : { ...findeBuch('Rambam Beit HaBechira') };
  if (aruch) return treffer('aruch');
  if (/^Jeruschalmi\b/.test(name)) {
    const b = BUECHER.mischna.get(k.replace(/^jeruschalmi/, ''));
    return b && { art: 'jeruschalmi', titel: b[0], name: 'Jeruschalmi ' + b[1] };
  }
  // »Rambam Ma’aser 3; Terumot 3:23«: das zweite Buch gehört noch zu Rambam. Nur »Schabbat« und »Sanhedrin« allein meinen immer den Traktat.
  if (vorher?.art === 'rambam' && !mischna && !['schabbat', 'sanhedrin'].includes(k) && BUECHER.rambam.has(k))
    return treffer('rambam');
  return treffer('mischna') || (!mischna && (treffer('tanach') || treffer('baraita')));
}
const sefaria = (titel, stelle) =>
  'https://www.sefaria.org/' + encodeURI(`${titel}.${stelle}`.replace(/ /g, '_')).replace(/'/g, '%27');
function stelleIn(buch, t, stand) {
  const d = t.match(DAF),
    v = t.match(VERS),
    zu = buch.zu || '';
  if (d && buch.art === 'mischna')
    return { adresse: sefaria(zu + buch.titel, d[1] + d[2] + (d[4] ? `-${d[3] || d[1]}${d[4]}` : '')) };
  if (!v) return {};
  if (/^Piskei/.test(zu)) return { adresse: sefaria(zu + buch.titel, t.replace(':', '.')) };
  const titel =
    zu +
    {
      mischna: 'Mishnah ',
      jeruschalmi: 'Jerusalem Talmud ',
      rambam: 'Mishneh Torah, ',
      aruch: 'Shulchan Arukh, ',
      tanach: '',
      baraita: '',
    }[buch.art] +
    buch.titel;
  const bis = v[4] ? `-${v[3] ? v[3] + '.' : ''}${v[4]}` : v[5] ? `-${v[5]}` : '';
  if (v[2]) {
    stand.kapitel = v[1];
    return { adresse: sefaria(titel, `${v[1]}.${v[2]}${bis}`) };
  }
  // »46:1–3,12«: nach einem Vers zählt die nächste Zahl ohne Doppelpunkt im selben Kapitel
  if (stand.kapitel)
    return { adresse: sefaria(titel, `${stand.kapitel}.${v[1]}${bis}`), text: `${stand.kapitel}:${t}` };
  return { adresse: sefaria(titel, v[1] + bis), pauschal: buch.titel !== 'Sefer HaChinukh' };
}
/** Zerlegt eine Quellenangabe in { buch, text, stelle, adresse, pauschal }; pauschal = nur Buch oder ganzes Kapitel */
export function zerlege(angabe) {
  const erg = [];
  let vorher = null;
  for (const roh of String(angabe || '').split(/\s*;\s*|\s+·\s+(?=https?:)/)) {
    const stueck = roh.trim().replace(/\.$/, '');
    if (!stueck) continue;
    if (/^https?:/.test(stueck)) {
      if (!/^https:\/\/[\w.-]+\//.test(stueck)) continue;
      const letzte = erg[erg.length - 1];
      if (letzte && !letzte.adresse) letzte.adresse = stueck;
      else erg.push({ text: new URL(stueck).hostname.replace(/^www\./, ''), adresse: stueck });
      continue;
    }
    const m = stueck.match(/^(.*?)\s*(\d+(?:[ab:]|–|\s*,|$)[\dab:–, ]*)(\s*\(.*\))?$/),
      buch = m ? (m[1] ? findeBuch(m[1], vorher) : vorher) : findeBuch(stueck, vorher);
    if (!buch) {
      erg.push({ text: stueck });
      vorher = null;
      continue;
    }
    vorher = buch;
    if (!m) {
      erg.push({ buch: buch.titel, text: buch.name, pauschal: true });
      continue;
    }
    const stand = {};
    for (const t of m[2].trim().split(/\s*,\s*/)) {
      const s = stelleIn(buch, t, stand),
        stelle = s.text || t;
      erg.push({ ...s, buch: buch.titel, name: buch.name, stelle, text: `${buch.name} ${stelle}` });
    }
  }
  return erg;
}
