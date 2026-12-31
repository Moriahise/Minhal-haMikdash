// Der Strom zu Fuß: die Halte vom Haus bis zu den Salzlachen und was dort zu lesen ist (Jecheskel 47:1–12).
// s = Ellen vor der Mauer des Berges; fuss(ort) = Platz an der Mündung, sobald ihr Gelände geladen ist.
import { amStrom } from './hebe.js';
import { karte } from './land.js';

const { PI } = Math;
const GRUPPE = 'Der Strom zu Fuß';
/** Halt am Nordufer, Blick nach dreh Grad (0 = Norden, 90 = Osten) */
const amUfer = (s, a, dreh, neigung = -0.05) => {
  const [x, y] = amStrom(s, a, -1);
  return { x, y, w: (dreh * PI) / 180, neigung };
};
const HALTE = [
  {
    id: 'strom-quelle',
    name: 'Der Strom beginnt',
    he: 'מַיִם מְפַכִּים',
    unterzeile: 'An der Mauer, so schmal wie aus einem Krug',
    s: 46,
    fuss: amUfer(46, 9, 236, 0.06),
    kahl: true,
    tipp: 'Selbst gehen: »Gehen« halten oder Taste W. Oder auf »Tausend Ellen messen« tippen.',
    punkte: [
      ['vers', 'Wasser quillt unter der Schwelle des Hauses hervor, nach Osten hin, und fließt südlich am Altar vorbei.', 'Jecheskel 47:1–2'],
      ['weise', 'Erst ist es so fein wie die Fühler von Heuschrecken, am Tor des Heichal wie ein Kettfaden, am Ulam wie ein Schussfaden, am Tor der Asara wie aus dem Mund eines kleinen Kruges.', 'Joma 77b–78a'],
      ['prophet', '»An jenem Tag wird dem Haus Dawids eine Quelle geöffnet sein.«', 'Secharja 13:1'],
      ['annahme', 'Der Lauf außerhalb der Mauer. Innen ist nur eine schmale Rinne gezeigt.'],
    ],
  },
  {
    id: 'strom-knoechel',
    name: 'Tausend Ellen: bis zu den Knöcheln',
    kurz: 'Knöchel',
    he: 'מֵי אָפְסָיִם',
    unterzeile: 'Erste Messung',
    s: 1000,
    fuss: amUfer(1000, 7, 122, -0.12),
    kahl: true,
    tipp: 'Geh hinein und durch das Wasser hindurch. Oben steht, wie weit es dir reicht.',
    punkte: [
      ['vers', '»Er maß tausend Ellen und ließ mich durch das Wasser gehen, Wasser bis zu den Knöcheln.«', 'Jecheskel 47:3'],
      ['weise', 'Gemessen wird draußen, von der Mauer an. Die Messschnur ist dieselbe wie am Haus.', 'Raschi zu Jecheskel 47:3'],
      ['weise', 'Das Wasser bedeckt nur den Fuß.', 'Metzudat David zu Jecheskel 47:3'],
    ],
  },
  {
    id: 'strom-knie',
    name: 'Zweitausend Ellen: bis zu den Knien',
    kurz: 'Knie',
    he: 'מַיִם בִּרְכָּיִם',
    unterzeile: 'Zweite Messung',
    s: 2000,
    fuss: amUfer(2000, 7, 122, -0.1),
    kahl: true,
    tipp: 'Geh hinein: Es ist tiefer geworden.',
    punkte: [
      ['vers', '»Er maß tausend und ließ mich durch das Wasser gehen, Wasser bis zu den Knien.«', 'Jecheskel 47:4'],
      ['weise', 'Kein Bach mündet hinein, und doch wächst der Strom. So wächst auch das Gute Israels von Tag zu Tag.', 'Radak zu Jecheskel 47:6'],
    ],
  },
  {
    id: 'strom-huefte',
    name: 'Dreitausend Ellen: bis zu den Hüften',
    kurz: 'Hüften',
    he: 'מֵי מָתְנָיִם',
    unterzeile: 'Dritte Messung',
    s: 3000,
    fuss: amUfer(3000, 7, 122, -0.08),
    kahl: true,
    tipp: 'Noch kann man hindurch. Tiefer geht man nicht.',
    punkte: [
      ['vers', '»Er maß tausend und ließ mich hindurchgehen, Wasser bis zu den Hüften.«', 'Jecheskel 47:4'],
      ['weise', 'Bis hierher darf man in ein Wasser gehen. Reicht es höher, geht man nicht hinein, damit es einen nicht fortreißt.', 'Joma 77b; Raschi zu Jecheskel 47:4'],
    ],
  },
  {
    id: 'strom-schwimmen',
    name: 'Viertausend Ellen: nicht mehr zu durchschreiten',
    kurz: 'Schwimmtiefe',
    he: 'מֵי שָׂחוּ',
    unterzeile: 'Vierte Messung, vom Ufer aus',
    s: 4000,
    fuss: amUfer(4000, 7, 118, -0.06),
    kahl: true,
    tipp: 'Versuch es: Nach wenigen Schritten steht das Wasser zu hoch.',
    punkte: [
      ['vers', '»Ein Strom, den ich nicht durchschreiten konnte, denn das Wasser war hoch, Wasser zum Schwimmen.«', 'Jecheskel 47:5'],
      ['weise', 'Die letzten tausend Ellen maß er zu Fuß am trockenen Ufer.', 'Raschi zu Jecheskel 47:4'],
      ['weise', 'Auch Schiffe fahren hier nicht: »Kein Ruderschiff geht darauf.«', 'Joma 77b; Jeschajahu 33:21'],
    ],
  },
  {
    id: 'strom-baeume',
    name: 'Zurück am Ufer: Bäume hüben und drüben',
    kurz: 'Die Bäume',
    he: 'עֵץ רַב מְאֹד',
    unterzeile: 'Jeder trägt essbare Frucht',
    s: 3600,
    fuss: amUfer(3600, 14, 262, 0.05),
    wuchs: true,
    tipp: 'Als er zurückkam, standen sie da. Sieh dich um: Sie wachsen auf beiden Seiten.',
    punkte: [
      ['vers', '»Als ich zurückkam, siehe, am Ufer des Stroms sehr viele Bäume, hüben und drüben.«', 'Jecheskel 47:7'],
      ['weise', 'Auf dem Hinweg waren sie noch nicht da. Sie sind gewachsen, während er hinaufging.', 'Raschi zu Jecheskel 47:7; Malbim zu Jecheskel 47:7'],
      ['vers', 'Ihr Laub welkt nicht, ihre Frucht hört nicht auf, jeden Monat reifen neue. »Ihre Frucht ist zum Essen und ihr Laub zur Heilung.«', 'Jecheskel 47:12'],
      ['weise', 'Von allen Früchten, die es auf der Welt gibt.', 'Radak zu Jecheskel 47:12'],
      ['weise', 'Heilung heißt: Das Blatt öffnet den Mund der Stummen; nach anderen hilft es den Kinderlosen.', 'Sanhedrin 100a'],
      ['annahme', 'Gezeigt sind Ölbaum, Feige, Granatapfel und Dattelpalme.'],
    ],
  },
  {
    id: 'strom-arawa',
    name: 'Hinab in die Arawa',
    kurz: 'Hinab zum Meer',
    he: 'וְיָרְדוּ עַל הָעֲרָבָה',
    unterzeile: 'Der ganze Weg auf der Karte',
    ort: () => ({ welt: 'land', x: karte([35.44808, 31.68224])[0] - 9, y: karte([35.44808, 31.68224])[1] + 3, d: 62, az: 0.5, el: 0.62 }),
    punkte: [
      ['vers', '»Diese Wasser gehen hinaus in den östlichen Bezirk, hinab in die Arawa und kommen ins Meer.«', 'Jecheskel 47:8'],
      ['prophet', '»Eine Quelle geht aus vom Haus und tränkt das Tal Schittim.«', 'Joel 4:18'],
      ['prophet', 'Die Hälfte fließt zum östlichen Meer, die Hälfte zum westlichen, im Sommer wie im Winter.', 'Secharja 14:8'],
      ['weise', 'Der Strom kommt in das Meer von Tiberias, in das Meer von Sedom und in das große Meer und heilt ihr salziges Wasser.', 'Tosefta Sukka 3:3; Raschi zu Jecheskel 47:8'],
      ['annahme', 'Der Lauf folgt den Tälern des heutigen Geländes. Auf der Karte ist nur der Weg zum Salzmeer und zum großen Meer eingezeichnet.'],
    ],
  },
  {
    id: 'strom-muendung',
    name: 'Der Strom kommt ins Meer',
    kurz: 'An der Mündung',
    he: 'וְנִרְפְּאוּ הַמָּיִם',
    unterzeile: 'Das Salzmeer wird geheilt',
    muendung: true,
    fuss: (W) => {
      const [x, y] = W.amUfer(W.muendung - 760, 12, -1);
      return { welt: 'ort', fuss: { x, y, w: (100 * PI) / 180, neigung: -0.08 } };
    },
    tipp: 'Geh am Ufer hinunter zum Meer.',
    punkte: [
      ['vers', '»Ins Meer kommen die Wasser, und sein Wasser wird geheilt.«', 'Jecheskel 47:8'],
      ['vers', '»Alles, was sich regt, wohin der Strom kommt, wird leben, und sehr viele Fische werden sein.«', 'Jecheskel 47:9'],
      ['weise', 'Der Strom teilt sich hier in viele Arme.', 'Raschi zu Jecheskel 47:9'],
      ['karte', 'Wo En Eglajim lag, ist unbekannt. Ein Vorschlag ist die Quelle En Feschcha, einige Kilometer nördlich von hier.', 'OpenBible.info, Eneglaim', 'https://www.openbible.info/geo/ancient/ad44943/eneglaim'],
      ['annahme', 'Gelände, Ufer und Wasserstand sind wie heute (Höhen: Copernicus).'],
    ],
  },
  {
    id: 'strom-fischer',
    name: 'Fischer und Netze',
    kurz: 'Zu den Fischern',
    he: 'וְעָמְדוּ עָלָיו דַּוָּגִים',
    unterzeile: 'Von En Gedi bis En Eglajim',
    muendung: true,
    fuss: (W) => {
      const [x, y] = W.amUfer(W.muendung - 400, 9, -1);
      return { welt: 'ort', fuss: { x, y, w: (112 * PI) / 180, neigung: -0.06 } };
    },
    mehr: [['Zum Ufer von En Gedi', 'engedi-ufer']],
    tipp: 'Schau ins Wasser: Dort ziehen die Fische. Am Strand liegen Netze zum Trocknen.',
    punkte: [
      ['vers', '»Fischer werden an ihm stehen, von En Gedi bis En Eglajim, ein Platz zum Ausbreiten der Netze. Nach ihrer Art werden ihre Fische sein, wie die Fische des großen Meeres, sehr viele.«', 'Jecheskel 47:10'],
      ['weise', 'Man breitet die Netze aus, damit sie in der Sonne trocknen.', 'Metzudat David zu Jecheskel 47:10'],
      ['weise', 'Am Schabbat ruhen Fischer und Netze.', 'Schabbat 7:2'],
      ['annahme', 'Boote stehen nur auf dem Meer, nicht auf dem Strom.'],
    ],
  },
  {
    id: 'strom-salz',
    name: 'Lachen für das Salz',
    kurz: 'Zu den Salzlachen',
    he: 'לְמֶלַח נִתָּנוּ',
    unterzeile: 'Sie werden nicht geheilt',
    muendung: true,
    fuss: (W) => {
      const l = W.LACHEN.reduce((a, b) => (b.y > a.y ? b : a)),
        [x, y] = [l.x - 58, l.y + l.q + 16];
      return { welt: 'ort', fuss: { x, y, w: (32 * PI) / 180, neigung: -0.1 } };
    },
    punkte: [
      ['vers', '»Seine Sümpfe und Lachen werden nicht geheilt, zum Salz sind sie bestimmt.«', 'Jecheskel 47:11'],
      ['weise', 'Gemeint sind Gruben, in denen sich Wasser sammelt. Sie bleiben salzig, denn Salz braucht man.', 'Raschi zu Jecheskel 47:11; Metzudat David zu Jecheskel 47:11'],
      ['tora', '»Mit jedem deiner Opfer sollst du Salz darbringen.«', 'Wajikra 2:13'],
      ['annahme', 'Lage und Größe der Lachen, Schieber, Körbe und Haufen.'],
    ],
  },
]; // prettier-ignore
/** Halte mit ihren Knöpfen: weiter, zurück und was es dort sonst gibt */
export const STROMBLICKE = HALTE.map((h, i) => {
  const [vor, nach] = [HALTE[i - 1], HALTE[i + 1]];
  return {
    ...h,
    gruppe: GRUPPE,
    halt: i,
    // Wer zu Fuß ankommt, darf gleich gehen; nur die Karte sieht man von oben
    gehen: !h.ort,
    wege: [
      ...(nach ? [[nach.s && nach.s > (h.s ?? 0) ? 'Tausend Ellen messen' : 'Weiter: ' + nach.kurz, nach.id]] : [['Wieder zum Haus', 'strom']]),
      ...(h.mehr ?? []),
      ...(vor ? [['Zurück', vor.id]] : []),
    ],
  };
}); // prettier-ignore
export const REICHT = ['', 'Das Wasser reicht bis zu den Knöcheln', 'Das Wasser reicht bis zu den Knien', 'Das Wasser reicht bis zu den Hüften']; // prettier-ignore
export const HALT = 'Weiter geht es nicht: Tiefer als bis zu den Hüften geht man nicht ins Wasser (Joma 77b)';
