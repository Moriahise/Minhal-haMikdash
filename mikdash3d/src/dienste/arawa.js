// Dienstblatt »Arawa«: Weidenzweige an den Seiten des Altars und der Umgang, an den Tagen Sukkot.
// Aufbau und Lesehilfe: schema.js. Prüfen: node werkzeuge/dienstpruefung.mjs
// Jede Stelle wurde im hebräischen Text nachgelesen; »he« ist der Wortlaut der zuerst genannten Stelle.
const altar = { bis: 'ulam-altar', quelle: 'Kelim 1:9; Rambam, Beit HaBechira 7:20' };
export default {
  id: 'arawa',
  name: 'Die Arawa am Altar',
  he: 'מִצְוַת עֲרָבָה',
  kurz: 'Lange Weidenzweige aus Moza stellt man an die Seiten des Altars, bis ihre Spitzen sich über ihn neigen. Dann geht man einmal um ihn herum, am siebten Tag siebenmal.',
  quelle: 'Sukka 4:3–6; 45a; Rambam, Lulaw 7:20–23',
  tage: ['sukkot'],
  beginn: [
    {
      um: 6,
      text: 'am Tag, hier nach dem Mussaf',
      quelle: 'Rambam, Lulaw 7:21; 7:23',
      annahme: 'Wann am Tag man die Zweige brachte, ist nicht gesagt.',
    },
  ],
  dauerAnnahme: 'Die Quellen nennen keine Dauer; angesetzt ist ein ruhiger Schritt um den Altar.',
  voraussetzungen: [
    {
      text: 'Unterhalb von Jeruschalajim, in Moza, hat man lange Zweige geschnitten',
      quelle: 'Sukka 4:5; 45a',
    },
    {
      text: 'Am Schabbat stellt man sie nur auf, wenn der siebte Tag darauf fällt',
      quelle: 'Rambam, Lulaw 7:21; Sukka 4:3',
    },
  ],
  rollen: {
    bringer: {
      name: 'die Kohanim mit den Zweigen',
      he: 'מְבִיאֵי הָעֲרָבָה',
      wer: 'kohen',
      anzahl: {
        zahl: 28,
        annahme: 'Die Zahl ist nicht genannt; gezeigt sind so viele, wie um den Altar Platz finden.',
      },
      zugang: altar,
      quelle: 'Sukka 4:5; 43b–44a',
      meinungen: [
        {
          wer: 'Resch Lakisch',
          sagt: 'für dieses Gebot treten auch Kohanim mit einem Makel zwischen Ulam und Altar',
          quelle: 'Sukka 44a',
        },
        {
          wer: 'Rabbi Jochanan',
          sagt: 'das ist nicht überliefert; vielleicht gilt es nur für Kohanim ohne Makel, und nur für das Aufstellen',
          quelle: 'Sukka 44a',
          gezeigt: true,
        },
      ],
    },
    trompeter: {
      name: 'zwei Kohanim mit silbernen Trompeten',
      he: 'בַּעֲלֵי הַחֲצוֹצְרוֹת',
      wer: 'kohen',
      anzahl: { zahl: 2, annahme: 'Die Zahl ist nicht genannt; sie folgt den zweien beim Tamid (Tamid 7:3).' },
      zugang: altar,
      quelle: 'Rambam, Lulaw 7:21; Rambam, Klei HaMikdasch 7:6',
    },
  },
  geraete: {
    zweige: {
      name: 'Weidenzweige, viele, lang, elf Ellen hoch',
      he: 'מֻרְבִּיּוֹת שֶׁל עֲרָבָה',
      traegt: 'bringer',
      quelle: 'Sukka 4:5; 45a',
    },
    lulaw: { name: 'Lulaw und Etrog', he: 'לוּלָב', traegt: 'bringer', quelle: 'Rambam, Lulaw 7:23' },
  },
  ablauf: [
    {
      id: 'aufstellen',
      wer: 'bringer',
      ort: 'altar-seiten',
      tut: 'stellen die Zweige auf dem Jesod an die Seiten des Altars. Sie ragen elf Ellen auf, damit ihre Spitzen sich eine Elle weit über ihn neigen',
      he: 'וּבָאִין וְזוֹקְפִין אוֹתָן בְּצִדֵּי הַמִּזְבֵּחַ, וְרָאשֵׁיהֶן כְּפוּפִין עַל גַּבֵּי הַמִּזְבֵּחַ',
      benutzt: 'zweige',
      legt: 'zweige',
      dauer: 10,
      quelle: 'Sukka 4:5; 45a; Rambam, Lulaw 7:21',
      annahme: 'An der Ostseite, wo der Jesod fehlt (Middot 3:1), stehen sie hier auf dem Boden.',
    },
    {
      id: 'blasen',
      wer: 'trompeter',
      ort: 'altar-west',
      nach: 'aufstellen',
      tut: 'blasen Tekia, Terua, Tekia zu den Zweigen',
      he: 'וּבְעֵת שֶׁהָיוּ מְבִיאִין אוֹתָהּ וְסוֹדְרִין אוֹתָהּ תּוֹקְעִין וּמְרִיעִין וְתוֹקְעִין',
      dauer: 1,
      quelle: 'Rambam, Lulaw 7:21; Sukka 4:5',
      annahme: 'Der Ort der beiden. In der Zählung der achtundvierzig Töne kommen diese drei nicht vor (Sukka 5:5).',
    },
    {
      id: 'umgang',
      wer: 'bringer',
      ort: 'altar-seiten',
      nach: 'blasen',
      tut: 'gehen mit dem Lulaw in den Händen einmal um den Altar, am siebten Tag siebenmal, und rufen dabei',
      he: 'בְּכָל יוֹם וָיוֹם הָיוּ מַקִּיפִין אֶת הַמִּזְבֵּחַ בְּלוּלְבֵיהֶן בִּידֵיהֶן פַּעַם אַחַת',
      sagt: { he: 'אֲנִי וָהוֹ הוֹשִׁיעָה נָּא', de: 'Ani waho, bitte rette uns!', laut: true },
      benutzt: 'lulaw',
      dauer: 3,
      quelle: 'Rambam, Lulaw 7:23; Sukka 4:5',
      meinungen: [
        { wer: 'Rambam', sagt: 'mit dem Lulaw in den Händen', quelle: 'Rambam, Lulaw 7:23', gezeigt: true },
        { wer: 'andere im Talmud', sagt: 'mit der Arawa', quelle: 'Sukka 43b' },
        {
          wer: 'Mischna',
          sagt: 'man rief den Vers »Bitte rette uns, bitte lass es gelingen«; »Ani waho« ist der Wortlaut Rabbi Jehudas',
          quelle: 'Sukka 4:5; Tehillim 118:25',
        },
      ],
    },
    {
      id: 'abschied',
      wer: 'bringer',
      ort: 'altar-seiten',
      nach: 'umgang',
      tut: 'wenden sich beim Weggehen noch einmal dem Altar zu',
      he: 'בְּשָׁעַת פְּטִירָתָן, מָה הֵן אוֹמְרִים? יֹפִי לָךְ, מִזְבֵּחַ! יֹפִי לָךְ, מִזְבֵּחַ',
      sagt: { he: 'יֹפִי לָךְ, מִזְבֵּחַ! יֹפִי לָךְ, מִזְבֵּחַ!', de: 'Schönheit dir, Altar! Schönheit dir, Altar!', laut: true },
      dauer: 1,
      quelle: 'Sukka 4:5; 45b',
      meinungen: [
        { wer: 'Mischna', sagt: '»Schönheit dir, Altar!«', quelle: 'Sukka 4:5', gezeigt: true },
        {
          wer: 'Rabbi Elieser',
          sagt: '»Ihm und dir, Altar!« Ihm danken wir, und dich loben wir',
          quelle: 'Sukka 4:5; 45b',
        },
      ],
    },
  ],
  folgen: {
    schabbat: {
      name: 'Der siebte Tag ist Schabbat',
      wann: 'Hoschana Rabba fällt auf Schabbat.',
      geschieht:
        'Man bringt die Zweige schon am Freitag und stellt sie in goldene Becken, damit die Blätter nicht welken. Am Schabbat stellt man sie auf, damit alle wissen: Es ist ein Gebot.',
      he: 'מְבִיאִין אוֹתָהּ מֵעֶרֶב שַׁבָּת לַמִּקְדָּשׁ וּמַנִּיחִין אוֹתָהּ בְּגִגִּיּוֹת שֶׁל זָהָב כְּדֵי שֶׁלֹּא יִכְמְשׁוּ הֶעָלִין',
      art: 'text',
      quelle: 'Rambam, Lulaw 7:22; 7:21; Sukka 4:6',
    },
    'andere-arawa': {
      name: 'Nicht die Arawa am Lulaw',
      wann: 'Jemand meint, die Weide im Lulaw genüge.',
      geschieht:
        'Es ist eine andere Arawa, außer der im Lulaw, eine Halacha, die Mosche am Sinai gesagt ist. Mit der im Lulaw erfüllt man dieses Gebot nicht.',
      he: 'הֲלָכָה לְמשֶׁה מִסִּינַי שֶּׁמְּבִיאִין בַּמִּקְדָּשׁ עֲרָבָה אַחֶרֶת חוּץ מֵעֲרָבָה שֶׁבַּלּוּלָב',
      art: 'text',
      quelle: 'Rambam, Lulaw 7:20; Sukka 44a',
    },
    heute: {
      name: 'Heute',
      wann: 'Das Haus steht nicht.',
      geschieht:
        'Zur Erinnerung stellt man in der Synagoge einen Tisch in die Mitte und geht jeden Tag einmal darum. Am siebten Tag nimmt man auch die Arawa, ohne Segensspruch, denn das ist ein Brauch der Propheten.',
      he: 'וּכְבָר נָהֲגוּ יִשְׂרָאֵל בְּכָל הַמְּקוֹמוֹת לְהַנִּיחַ תֵּבָה בְּאֶמְצַע בֵּית הַכְּנֶסֶת וּמַקִּיפִין אוֹתָהּ בְּכָל יוֹם',
      art: 'text',
      quelle: 'Rambam, Lulaw 7:23; 7:22',
    },
  },
};
