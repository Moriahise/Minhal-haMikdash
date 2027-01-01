// Ein Tag als Schüler im Gericht: drei Richter im Ort, dreiundzwanzig im Stadttor, und eine Frage, die niemand beantworten kann, geht
// hinauf bis zu den einundsiebzig auf dem Berg (Sanhedrin 1:1, 1:6, 4:3–4, 11:2; Pea 2:6). Aufbau der Schritte wie in eigen.js.
//
// Strafen zeigen wir nicht, auch kein Urteil gegen jemanden: Beide Verfahren enden mit einem Freispruch. Wer in den Bänken sitzt, ist
// niemand Bestimmtes; die Bilder des ersten Beit Din Gadol hängen in der Synagoge am Berg (rat.js).
import { HAUS, HEILIG } from './masse.js';
import { AM_BERG, nachHaus } from './jecheskel.js';
import { IN_JERUSALEM } from './saal.js';
import { HOLZ, MARMOR } from '../mikdash/stoffe.js';

const { PI, sin, cos, max, min } = Math,
  SUED = 0,
  OST = PI / 2,
  NORD = PI,
  WEST = -PI / 2;
const klemme = (v) => max(0, min(1, v)),
  weich = (u) => ((u = klemme(u)), u * u * (3 - 2 * u));

// ---------- Die Plätze ----------
/** Wo die Gerichte sitzen, auf dem Blatt des Hauses. Jeder Platz ist der Nullpunkt seiner Schritte. */
export const SITZE = {
  ort: nachHaus(IN_JERUSALEM[0] + 78, IN_JERUSALEM[1] + 20), // der freie Platz neben der Synagoge der Stadt
  stadttor: nachHaus(-84, -13424), // gleich hinter dem Tor Jehuda, auf dem Platz neben der Hauptstraße
  bergtor: nachHaus(HAUS.x - 78, HAUS.y + HEILIG / 2 - 50), // auf dem Berg, hinter dem westlichen Chulda-Tor
  hoftor: [34, 206], // vor dem Südtor des äußeren Hofes
  berg: [AM_BERG.x + 92, AM_BERG.y], // östlich der Synagoge am Berg, wo der Boden eben ist
  tenne: nachHaus(150 - 40, -16620 - 20), // am Hauptweg vor der Stadt
};
/** Halbrund: Halbmesser, Plätze je Reihe, Tiefe und Höhe einer Reihe */
export const DREIUNDZWANZIG = { innen: 11, zahl: [23], tief: 1.3, stufe: 0.9 };
export const EINUNDSIEBZIG = { innen: 9.6, zahl: [19, 23, 29], tief: 1.7, stufe: 0.9, mitte: WEST, erster: 6400 };
/** Ein Platz im Halbrund um (0, 0): [x, y, Richtung, Höhe der Füße]. mitte = wo der Größte sitzt; gegenüber ist es offen */
export function platz({ innen, tief, stufe, mitte = NORD }, reihe, i, n) {
  const w = mitte + ((i + 0.5) / n - 0.5) * PI,
    r = innen + reihe * tief + 0.42;
  return [sin(w) * r, cos(w) * r, w + PI, reihe * stufe];
}

// ---------- Bänke und Richter ----------
const STEIN = '#d9cdb0',
  BRETT = '#8f6a45';
/** Die Bank im Halbrund; wo mehrere Reihen sind, steigt sie an */
function halbrund(B, { innen, zahl, tief, stufe, mitte = NORD }, farbe, stoff) {
  const g = B.grund(0, 0),
    n = 30;
  zahl.forEach((_, k) => {
    const [r0, r1, h] = [innen + k * tief, innen + (k + 1) * tief, g + (k + 1) * stufe];
    for (let i = 0; i < n; i++) {
      const P = (w, r, z) => [sin(w) * r, z, cos(w) * r],
        [a, e] = [i, i + 1].map((q) => mitte + (q / n - 0.5) * PI),
        m = (a + e) / 2,
        vor = [-sin(m), 0, -cos(m)];
      B.m.quad(P(a, r0, h), P(e, r0, h), P(e, r1, h), P(a, r1, h), farbe, stoff, [0, 1, 0]);
      B.m.quad(P(a, r0, h - stufe), P(e, r0, h - stufe), P(e, r0, h), P(a, r0, h), farbe, stoff, vor);
      if (k === zahl.length - 1)
        B.m.quad(P(a, r1, g), P(e, r1, g), P(e, r1, h), P(a, r1, h), farbe, stoff, [sin(m), 0, cos(m)]);
    }
    for (const q of [-1, 1]) {
      const P = (r, z) => [sin(mitte + (q * PI) / 2) * r, z, cos(mitte + (q * PI) / 2) * r];
      B.m.quad(P(r0, g), P(r1, g), P(r1, h), P(r0, h), farbe, stoff, [-sin(mitte), 0, -cos(mitte)]);
    }
  });
}
/** Eine gerade Bank; wer darauf sitzt, hat die Füße bei y und sieht nach Norden (vor = 1) oder Süden (−1) */
const bank = (B, x0, x1, y, vor, farbe = BRETT, stoff = HOLZ) => B.m.box(x0, vor > 0 ? y - 0.42 : y - 0.7, B.grund(x0, y), x1 - x0, 1.12, 0.88, farbe, stoff); // prettier-ignore
/** Wer im Halbrund sitzt; spricht(reihe, i) = wer gerade aufsteht */
function richter(B, maße, { schuhe = true, spricht = () => false } = {}) {
  maße.zahl.forEach((n, k) => {
    for (let i = 0; i < n; i++) {
      const [x, y, dreh, hub] = platz(maße, k, i, n),
        auf = spricht(k, i);
      B.steh((maße.erster ?? 5400) + k * 40 + i, x - (auf ? sin(dreh + PI) * 0.7 : 0), y - (auf ? cos(dreh + PI) * 0.7 : 0), { modell: 'gelehrter', dreh, clip: auf ? 'Idle' : 'Sit', schuhe, hub }); // prettier-ignore
    }
  });
}
const REIHEN = [6, 8.8, 11.6], // wo die drei Reihen der Schüler sitzen
  BREIT = 1.5,
  MEIN = [6, 2]; // dein Platz: sechster von der Mitte, dritte Reihe
function schueler(B) {
  REIHEN.forEach((y, k) => {
    bank(B, -11.5 * BREIT, 11.5 * BREIT, y, 1);
    for (let i = 0; i < 23; i++) {
      const x = (i - 11) * BREIT;
      if (k === MEIN[1] && i - 11 === MEIN[0]) continue;
      B.steh(5600 + k * 30 + i, x, y, { modell: (i * 7 + k * 3) % 5 < 2 ? 'gelehrter' : 'pilger', dreh: NORD, clip: 'Sit', schuhe: true }); // prettier-ignore
    }
  });
}
/** Zwei Schreiber stehen vor den Richtern, einer rechts und einer links (Sanhedrin 4:3) */
function schreiber(B, r, schuhe = true, mitte = NORD) {
  const [s, c] = [sin(mitte), cos(mitte)];
  for (const q of [-1, 1]) {
    const an = (vor, quer) => [s * vor + c * quer, c * vor - s * quer],
      [x, y] = an(2.2, q * r),
      pult = (vor, breit, tief, h0, h, farbe, stoff) => {
        const [a, b] = an(vor, q * r),
          [l, t] = Math.abs(c) > 0.5 ? [breit, tief] : [tief, breit];
        B.m.box(a - l / 2, b - t / 2, B.grund(x, y) + h0, l, t, h, farbe, stoff);
      };
    pult(3.3, 1.6, 0.8, 0, 1.9, BRETT, HOLZ);
    pult(3.3, 1, 0.6, 1.9, 0.03, '#efe4c8');
    B.steh(5380 + q, x, y, { modell: 'gelehrter', dreh: mitte, clip: 'Work', schuhe });
  }
}
/** Das Gericht im Tor: dreiundzwanzig Richter, zwei Schreiber, drei Reihen Schüler */
function imTor(B, mehr = {}) {
  halbrund(B, DREIUNDZWANZIG, STEIN, MARMOR);
  richter(B, DREIUNDZWANZIG, mehr);
  schreiber(B, 5.6);
  schueler(B);
}
/** Drei Richter auf einer Bank (Sanhedrin 1:1) */
function zuDritt(B, spricht = -1) {
  bank(B, -3.2, 3.2, -3, -1);
  for (const i of [0, 1, 2]) B.steh(5370 + i, (i - 1) * 2, i === spricht ? -2.4 : -3, { modell: 'gelehrter', dreh: SUED, clip: i === spricht ? 'Idle' : 'Sit', schuhe: true }); // prettier-ignore
}
const mensch = (B, id, x, y, dreh, mehr) => B.steh(id, x, y, { modell: 'pilger', dreh, schuhe: true, ...mehr });
/** Jemand geht in t0 … t1 von a nach b und sieht danach nach dreh */
function kommt(B, id, a, b, t, [t0, t1], dreh, mehr) {
  const u = weich((t - t0) / (t1 - t0)),
    geht = t > t0 && t < t1;
  mensch(B, id, a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, geht || t <= t0 ? Math.atan2(b[0] - a[0], b[1] - a[1]) : dreh, { geht, ...mehr }); // prettier-ignore
}
/** Der Bauer und wer mit ihm und dir hinaufgeht */
const mitDir = (B, liste, dreh = NORD) => liste.forEach(([x, y, modell], i) => B.steh(5300 + i, x, y, { modell, dreh })); // prettier-ignore

// ---------- Die Schritte ----------
// prettier-ignore
export const GERICHT = [
  {
    id: 'drei', kapitel: 1, um: SITZE.ort, boden: 0.4, steht: [6.2, 5.4], schau: [0.2, -1.6, 2], dauer: 8,
    titel: 'Drei Richter im Ort', he: 'דִּינֵי מָמוֹנוֹת בִּשְׁלֹשָׁה',
    text: 'Es ist Montag, und auf dem Platz sitzt das Gericht. Du bist Schüler und lernst beim Zusehen. Zwei Männer streiten um ein Darlehen von 200 Sus.',
    frage: { text: 'Einer ist reich und fein gekleidet, der andere arm. Was gilt?', wahl: ['Beide werden gleich behandelt', 'Der Reiche darf sich setzen'], richtig: 0, falsch: 'Nein. Es sitzen beide oder es stehen beide, und mit beiden spricht man gleich.', quelle: 'Rambam, Sanhedrin 21:1–3' },
    tat: 'Beiden ihren Platz weisen', dabei: 'Sie stehen nebeneinander, gleich nah vor den drei Richtern.',
    quelle: 'Wajikra 19:15', de: 'Du sollst den Geringen nicht bevorzugen und den Großen nicht ehren; in Gerechtigkeit richte deinen Nächsten.',
    hier: ['haus2', 'In den Städten sitzt das Gericht am Montag und am Donnerstag.', 'Ketubot 1:1'],
    annahme: 'der Platz neben der Synagoge. Gezeigt ist Jerusalem; Gerichte zu dritt gab es überall',
    geste: 'weist',
    zeige(B, t) {
      zuDritt(B);
      for (const q of [-1, 1]) kommt(B, 5300 + q, [q * 2, 13], [q * 1.5, 1.8], t, [0.4, 6.4], NORD);
      mensch(B, 5310, -6, 1.5, 2.2, { modell: 'gelehrter' });
    },
  },
  {
    id: 'ausgleich', kapitel: 1, um: SITZE.ort, boden: 0.4, steht: [6.2, 5.4], schau: [0.2, -1.6, 2], dauer: 7,
    titel: 'Recht oder Ausgleich?', he: 'אֱמֶת וּמִשְׁפַּט שָׁלוֹם',
    text: 'Der Älteste fragt zuerst: »Wollt ihr ein Urteil oder einen Ausgleich?« So zu fragen ist eine Mizwa.',
    frage: { text: 'Bis wann darf man einen Ausgleich vorschlagen?', wahl: ['Auch noch nach dem Urteil', 'Bis das Urteil gesprochen ist'], richtig: 1, falsch: 'Nein. Ist das Urteil gesprochen, gilt es. Vorher darf man noch einen Ausgleich suchen.', quelle: 'Rambam, Sanhedrin 22:4' },
    tat: 'Auf die Antwort warten', dabei: 'Der eine nickt, der andere schüttelt den Kopf. Also hört das Gericht die Zeugen.',
    quelle: 'Secharja 8:16', de: 'Wahrheit und Recht des Friedens richtet in euren Toren.',
    hier: ['weise', '»Jedes Gericht, das immer einen Ausgleich stiftet, ist zu loben.« So deutet es der Rambam aus diesem Vers.', 'Rambam, Sanhedrin 22:4'],
    annahme: 'dass hier keiner zustande kommt',
    zeige(B, t) {
      zuDritt(B, t >= 0 && t < 4 ? 1 : -1);
      mensch(B, 5299, -1.5, 1.8, NORD);
      mensch(B, 5301, 1.5, 1.8, NORD, { clip: t > 3.6 && t < 6.4 ? 'Point' : 'Idle' });
      mensch(B, 5310, -6, 1.5, 2.2, { modell: 'gelehrter' });
      for (const q of [0, 1]) mensch(B, 5320 + q, -13 - q * 2, 7 + q * 2, OST);
    },
  },
  {
    id: 'zeugen', kapitel: 1, um: SITZE.ort, boden: 0.4, steht: [6.2, 5.4], schau: [0, -1, 2], dauer: 9,
    titel: 'Die Zeugen, einer nach dem anderen', he: 'כֵּיצַד בּוֹדְקִים אֶת הָעֵדִים',
    text: 'Man hat die Zeugen ermahnt. Nur einer bleibt, alle anderen gehen außer Hörweite. Er sagt: »Der da hat mir erzählt, dass er ihm Geld schuldet.«',
    frage: { text: 'Genügt das?', wahl: ['Ja, er hat es ja gehört', 'Nein, er muss dabei gewesen sein'], richtig: 1, falsch: 'Nein. Es gilt erst, wenn er sagt: »Vor uns hat er zugegeben, dass er ihm 200 Sus schuldet.«', quelle: 'Sanhedrin 3:6' },
    tat: 'Den zweiten Zeugen rufen', dabei: 'Er kommt allein, und man fragt ihn dasselbe. Erst wenn beide übereinstimmen, berät das Gericht.',
    quelle: 'Devarim 19:15', de: 'Auf die Aussage von zwei Zeugen oder auf die Aussage von drei Zeugen hin besteht eine Sache.',
    hier: ['haus2', 'Man führt sie herein, ermahnt sie und schickt alle hinaus. Nur den Ersten lässt man da.', 'Sanhedrin 3:6'],
    geste: 'weist',
    zeige(B, t) {
      zuDritt(B);
      const weg = [-13, 7];
      kommt(B, 5320, [0, 0], weg, t, [0.5, 4], WEST);
      kommt(B, 5321, [-15, 9], [0, 0], t, [4, 8.6], NORD);
      for (const q of [-1, 1]) mensch(B, 5300 + q, -18 + q, 4, WEST);
    },
  },
  {
    id: 'urteil', kapitel: 1, um: SITZE.ort, boden: 0.4, steht: [6.2, 5.4], schau: [0, -1.2, 2], dauer: 7,
    titel: 'Das Urteil', he: 'אִישׁ פְּלוֹנִי, אַתָּה זַכַּאי',
    text: 'Man holt die beiden wieder herein. Zwei Richter sprechen ihn frei, einer nicht. Die Mehrheit gilt, und der Älteste sagt: »Du bist frei.«',
    frage: { text: 'Draußen fragt er dich, wer gegen ihn war. Was sagst du?', wahl: ['Das sage ich nicht', 'Den Namen des Richters'], richtig: 0, falsch: 'Nein. Keiner sagt draußen: »Ich war für dich, aber die anderen waren in der Mehrheit.«', quelle: 'Sanhedrin 3:7' },
    tat: 'Beide hinausbegleiten', dabei: 'Wenn sie das Urteil angenommen haben, sollen beide in deinen Augen wie Unschuldige sein.',
    quelle: 'Awot 1:8', spruch: 'וּכְשֶׁנִּפְטָרִים מִלְּפָנֶיךָ, יִהְיוּ בְעֵינֶיךָ כְּזַכָּאִין, כְּשֶׁקִּבְּלוּ עֲלֵיהֶם אֶת הַדִּין',
    hier: ['haus2', 'Zwei sprechen ihn frei, einer spricht ihn schuldig: Er ist frei. Sagt einer »Ich weiß es nicht«, holt man weitere Richter dazu.', 'Sanhedrin 3:6'],
    geste: 'weist',
    zeige(B, t) {
      zuDritt(B, t < 1.6 ? 1 : -1);
      for (const q of [-1, 1]) kommt(B, 5300 + q, [q * 1.5, 1.8], [-12 - q, 5 + q * 1.5], t, [1.6, 6.8], WEST, t < 1.6 ? { dreh: NORD } : {});
      mensch(B, 5310, -6, 1.5, 2.2, { modell: 'gelehrter' });
    },
  },
  {
    id: 'reihen', kapitel: 2, um: SITZE.stadttor, boden: 0.4, zug: [[14, 19], [MEIN[0] * BREIT, 14.4], [MEIN[0] * BREIT, 13.2]], tempo: 2.6, steht: [14, 19], schau: [0, -4, 2.6],
    titel: 'Dreiundzwanzig im Tor', he: 'וְהַצִּיגוּ בַשַּׁעַר מִשְׁפָּט',
    text: 'Im Stadttor sitzt das größere Gericht: dreiundzwanzig Richter im Halbkreis. Vor ihnen sitzen drei Reihen Schüler, und dort gehörst auch du hin.',
    frage: { text: 'Wohin setzt du dich?', wahl: ['Dahin, wo gerade etwas frei ist', 'An meinen Platz'], richtig: 1, falsch: 'Nein. Jeder kennt seinen Platz. Die Reihen sind nach der Weisheit geordnet.', quelle: 'Sanhedrin 4:4' },
    tat: 'Zu deinem Platz gehen', dabei: 'Die dritte Reihe, sechster Platz von der Mitte. Von hier siehst du alle Richter, und sie sehen einander.',
    quelle: 'Sanhedrin 4:3', spruch: 'סַנְהֶדְרִין הָיְתָה כַּחֲצִי גֹרֶן עֲגֻלָּה, כְּדֵי שֶׁיְּהוּ רוֹאִין זֶה אֶת זֶה',
    hier: ['weise', 'In jeder Stadt mit 120 Männern oder mehr sitzt ein kleiner Sanhedrin im Tor der Stadt.', 'Rambam, Sanhedrin 1:3'],
    annahme: 'das Tor Jehuda, der Platz neben der Straße und die Maße der Bänke',
    zeige(B) {
      imTor(B);
      mensch(B, 5330, 0, -3.4, NORD);
    },
  },
  {
    id: 'sieben', kapitel: 2, um: SITZE.stadttor, boden: 0.4, steht: [MEIN[0] * BREIT, REIHEN[2]], hoch: -0.55, schau: [0, -3, 2.2], dauer: 9,
    titel: 'Die sieben Fragen', he: 'בְּשֶׁבַע חֲקִירוֹת',
    text: 'Einem Mann wirft man das Schlimmste vor. Jeden Zeugen fragt man: In welchem Jahrsiebt? In welchem Jahr? In welchem Monat? Am wievielten? An welchem Tag? Zu welcher Stunde? An welchem Ort?',
    frage: { text: 'Welche Aussagen heben einander auf?', wahl: ['»Zweite Stunde« und »dritte Stunde«', '»Fünfte Stunde« und »siebte Stunde«'], richtig: 1, falsch: 'Um eine Stunde irrt man sich leicht. Aber in der fünften steht die Sonne im Osten und in der siebten im Westen.', quelle: 'Sanhedrin 5:3' },
    tat: 'Genau zuhören', dabei: 'Die Richter fragen weiter. Je mehr einer nachprüft, desto mehr ist er zu loben.',
    quelle: 'Sanhedrin 5:1', spruch: 'הָיוּ בוֹדְקִין אוֹתָן בְּשֶׁבַע חֲקִירוֹת … כָּל הַמַּרְבֶּה בִבְדִיקוֹת, הֲרֵי זֶה מְשֻׁבָּח',
    hier: ['haus2', 'Zuvor sagt man ihnen: »Wer einen einzigen Menschen am Leben erhält, dem rechnet man es an, als hätte er eine ganze Welt am Leben erhalten.«', 'Sanhedrin 4:5'],
    zeige(B, t) {
      const wer = t < 0 ? 11 : [11, 4, 18, 8][Math.min(3, Math.floor(t / 2.3))];
      imTor(B, { spricht: (k, i) => t >= 0 && i === wer });
      mensch(B, 5330, 0, -3.4, NORD);
      mensch(B, 5331, -2.6, 0.6, NORD, { clip: t > 0 && t % 2.3 > 1.1 ? 'Point' : 'Idle' });
    },
  },
  {
    id: 'fuersprache', kapitel: 2, um: SITZE.stadttor, boden: 0.4, zug: [[MEIN[0] * BREIT, 13.2], [19, 13.2], [19, 4], [14.4, 2.4], [11.6, 1.6]], tempo: 2.8, steht: [MEIN[0] * BREIT, 13.2], schau: [0, -3, 2.4],
    titel: 'Du hast etwas zu sagen', he: 'יֵשׁ לִי לְלַמֵּד עָלָיו זְכוּת',
    text: 'Dir ist etwas aufgefallen, das für den Mann spricht. Du bist nur ein Schüler in der dritten Reihe.',
    frage: { text: 'Was darf ein Schüler hier vorbringen?', wahl: ['Nur, was den Mann entlastet', 'Alles, was ihm auffällt'], richtig: 0, falsch: 'Nein. Will ein Schüler ihn belasten, heißt man ihn schweigen. Will er ihn entlasten, holt man ihn herauf.', quelle: 'Sanhedrin 5:4' },
    tat: 'Aufstehen und nach vorn gehen', dabei: 'Man holt dich herauf und setzt dich zu den Richtern. Den ganzen Tag gehst du nicht mehr hinunter.',
    quelle: 'Sanhedrin 5:4', spruch: 'אָמַר אֶחָד מִן הַתַּלְמִידִים, יֵשׁ לִי לְלַמֵּד עָלָיו זְכוּת, מַעֲלִין אוֹתוֹ וּמוֹשִׁיבִין אוֹתוֹ בֵינֵיהֶן',
    hier: ['weise', 'Ist etwas an seinen Worten, hört man auf ihn, und er bleibt für immer dort sitzen. Ist nichts daran, bleibt er diesen Tag.', 'Rambam, Sanhedrin 10:8'],
    annahme: 'der Platz am Ende der Bank',
    zeige(B) {
      imTor(B);
      platzFuerDich(B);
      mensch(B, 5330, 0, -3.4, NORD);
    },
  },
  {
    id: 'abstimmung', kapitel: 2, um: SITZE.stadttor, boden: 0.4, steht: [11.6, 1.6], hoch: -0.75, schau: [-5, -7, 2.4], dauer: 12,
    titel: 'Die Stimmen', he: 'מַתְחִילִין מִן הַצַּד',
    text: 'Am nächsten Morgen. Die ganze Nacht haben die Richter zu zweien beraten, mit wenig Essen und ohne Wein. Nun sagt einer nach dem anderen, wie er urteilt.',
    frage: { text: 'Wer spricht zuerst?', wahl: ['Der Geringste', 'Der Größte'], richtig: 0, falsch: 'Nein. Spräche der Größte zuerst, würden sich die anderen nach ihm richten.', quelle: 'Sanhedrin 4:2; Rambam, Sanhedrin 10:6' },
    tat: 'Mitzählen', dabei: 'Zwölf für ihn, elf gegen ihn: Er ist frei. Für einen Schuldspruch wäre eine Mehrheit von zweien nötig.',
    quelle: 'Sanhedrin 4:1', spruch: 'דִּינֵי נְפָשׁוֹת מַטִּין עַל פִּי אֶחָד לִזְכוּת, וְעַל פִּי שְׁנַיִם לְחוֹבָה',
    hier: ['haus2', 'Finden sie schon am ersten Tag, was ihn freispricht, lassen sie ihn gleich gehen. Sonst verschieben sie das Urteil auf den nächsten Tag.', 'Sanhedrin 5:5'],
    annahme: 'dass aufsteht, wer seine Stimme abgibt, und dass es abwechselnd von beiden Enden der Bank zur Mitte geht',
    zeige(B, t) {
      // Von beiden Enden der Bank zur Mitte, wo der Größte sitzt
      const n = Math.floor((t / 11) * 23),
        wer = t < 0 || t > 11 ? -1 : n % 2 ? 22 - (n - 1) / 2 : n / 2;
      imTor(B, { spricht: (k, i) => i === wer });
      platzFuerDich(B);
      mensch(B, 5330, 0, -3.4, NORD);
    },
  },
  {
    id: 'frage', kapitel: 3, um: SITZE.stadttor, boden: 0.4, steht: [7.6, 1.2], schau: [0, -1.6, 2.3], dauer: 8,
    titel: 'Eine Frage ohne Antwort', he: 'כִּי יִפָּלֵא מִמְּךָ דָבָר לַמִּשְׁפָּט',
    text: 'Ein Bauer tritt vor: »Ich habe auf einem Feld zwei Sorten Weizen gesät. Lasse ich eine Ecke für die Armen stehen oder zwei?« Die Richter sehen einander an.',
    frage: { text: 'Keiner hat es gehört. Was nun?', wahl: ['Man fragt das Gericht am Tor des Berges', 'Man sagt ihm irgendetwas'], richtig: 0, falsch: 'Nein. Haben sie es gehört, sagen sie es. Haben sie es nicht gehört, gehen sie hinauf und fragen.', quelle: 'Sanhedrin 11:2' },
    tat: 'Die Frage aufschreiben', dabei: 'Du darfst mitgehen, einer der Richter kommt mit. Morgen früh seid ihr oben.',
    quelle: 'Devarim 17:8', de: 'Wenn dir eine Sache im Recht zu schwer ist …, so mach dich auf und zieh hinauf an den Ort, den der Ewige, dein G-tt, erwählen wird.',
    hier: ['haus2', 'So kam Rabbi Schimon aus Mizpa mit seiner Frage vor Rabban Gamliel, und beide gingen hinauf in die Quaderhalle.', 'Pea 2:6'],
    annahme: 'dass ein Bauer aus der Gegend fragt und dass ein Schüler mitgehen darf',
    geste: 'reicht',
    zeige(B, t) {
      imTor(B, { spricht: (k, i) => t > 5 && i === 11 });
      kommt(B, 5332, [-15, 3.2], [0, -2.2], t, [-9, -8], NORD, { clip: t > 0 && t < 5 ? 'Point' : 'Idle' });
    },
  },
  {
    id: 'bergtor', kapitel: 3, um: SITZE.bergtor, steht: [0.6, 3.4], schau: [0, -11, 2.4], dauer: 7,
    titel: 'Am Tor des Berges', he: 'אֶחָד יוֹשֵׁב עַל פֶּתַח הַר הַבַּיִת',
    text: 'Ihr habt Stab, Schuhe und Geldgürtel abgelegt und seid durch das Chulda-Tor gegangen. Gleich dahinter sitzt das nächste Gericht, wieder dreiundzwanzig.',
    tat: 'Die Frage vortragen', dabei: 'Der Richter aus deiner Stadt sagt, wie er es sieht und wie die anderen es sehen. Sie beraten und sagen: »Das haben wir nicht gehört.«',
    quelle: 'Sanhedrin 11:2', spruch: 'אִם שָׁמְעוּ, אוֹמְרִים לָהֶם. וְאִם לָאו, בָּאִין לָהֶן לְאוֹתָן שֶׁעַל פֶּתַח הָעֲזָרָה',
    hier: ['annahme', 'Jecheskel nennt die Gerichte an den Toren nicht. Hier sitzt es, wo die Mischna es nennt, am Tor des Berges.', 'Sanhedrin 11:2'],
    geste: 'reicht',
    zeige(B, t) {
      halbrund(B, DREIUNDZWANZIG, STEIN, MARMOR);
      richter(B, DREIUNDZWANZIG, { schuhe: false, spricht: (k, i) => t > 4 && i === 11 });
      schreiber(B, 5.6, false);
      mitDir(B, [[-2, 2.8, 'gelehrter'], [3, 4.4, 'pilger']]);
    },
  },
  {
    id: 'hoftor', kapitel: 3, um: SITZE.hoftor, steht: [0.6, 3.4], schau: [0, -11, 3], dauer: 7,
    titel: 'Am Tor des Hofes', he: 'וְאֶחָד יוֹשֵׁב עַל פֶּתַח הָעֲזָרָה',
    text: 'Die vom Tor sind mitgekommen. Hinter den Richtern siehst du schon die Mauer des äußeren Hofes. Du trägst die Frage noch einmal vor.',
    frage: { text: 'Wie wird jemand Richter hier oben?', wahl: ['Er ist Richter in seiner Stadt und steigt auf', 'Er kauft sich den Sitz'], richtig: 0, falsch: 'Nein. Wer weise und bescheiden ist und wen die Menschen mögen, der wird Richter in seiner Stadt. Von dort holt man ihn herauf.', quelle: 'Sanhedrin 88b; Rambam, Sanhedrin 2:8' },
    tat: 'Noch einmal fragen', dabei: 'Auch sie haben es nicht gehört. »Dann gehen wir alle zusammen zum großen Gericht.«',
    quelle: 'Sanhedrin 11:2', spruch: 'אֵלּוּ וָאֵלּוּ בָּאִין לְבֵית דִּין הַגָּדוֹל',
    hier: ['annahme', 'Der Platz vor dem Südtor des äußeren Hofes. Die Mischna sagt nur: am Eingang der Asara.', 'Sanhedrin 11:2'],
    geste: 'reicht',
    zeige(B, t) {
      halbrund(B, DREIUNDZWANZIG, STEIN, MARMOR);
      richter(B, DREIUNDZWANZIG, { schuhe: false, spricht: (k, i) => t > 4 && i === 11 });
      schreiber(B, 5.6, false);
      mitDir(B, [[-2, 2.8, 'gelehrter'], [3, 4.4, 'pilger'], [-4.4, 4.2, 'gelehrter'], [5.4, 3, 'gelehrter']]);
    },
  },
  {
    id: 'grosse', kapitel: 3, um: SITZE.berg, steht: [5.2, -0.4], schau: [-9, 0, 3.4], dauer: 9,
    titel: 'Vor den Einundsiebzig', he: 'בֵּית דִּין הַגָּדוֹל',
    text: 'Einundsiebzig Richter. In der Mitte sitzt der Nasi, rechts von ihm der Aw Beit Din. Es ist ganz still, als du die Frage vorträgst.',
    frage: { text: 'Und wenn auch hier keiner die Antwort gehört hätte?', wahl: ['Dann bliebe die Frage offen', 'Dann stimmen sie ab, und die Mehrheit gilt'], richtig: 1, falsch: 'Nein. Dann stellt man die Frage zur Abstimmung, und die Mehrheit entscheidet für ganz Israel.', quelle: 'Sanhedrin 88b; Rambam, Mamrim 1:4' },
    tat: 'Auf die Antwort hören', dabei: 'Einer steht auf: »Ich habe es empfangen, von Lehrer zu Lehrer, als eine Halacha, die Mosche am Sinai gegeben wurde. Drischt er beide Sorten auf einer Tenne, lässt er eine Ecke stehen. Sind es zwei Tennen, lässt er zwei stehen.«',
    quelle: 'Pea 2:6', spruch: 'הַזּוֹרֵעַ אֶת שָׂדֵהוּ שְׁנֵי מִינֵי חִטִּין, אִם עֲשָׂאָן גֹּרֶן אַחַת, נוֹתֵן פֵּאָה אַחַת. שְׁתֵּי גְרָנוֹת, שְׁתֵּי פֵאוֹת',
    hier: ['vers', 'Von den Kohanim sagt Jecheskel: »Über einen Streit sollen sie stehen, um zu richten; nach Meinen Rechten sollen sie ihn richten.«', 'Jecheskel 44:24'],
    annahme: 'der Platz neben der Synagoge am Berg. Der große Sanhedrin saß in der Quaderhalle (Middot 5:4), und eine Quaderhalle nennt Jecheskel nicht. In der Mischna gibt Nachum der Schreiber die Antwort',
    zeige(B, t) {
      halbrund(B, EINUNDSIEBZIG, STEIN, MARMOR);
      richter(B, EINUNDSIEBZIG, { schuhe: false, spricht: (k, i) => t > 1 && k === 1 && i === 14 });
      schreiber(B, 5.4, false, WEST);
      mitDir(B, [[4.6, 2.2, 'gelehrter'], [5.8, -2.8, 'pilger'], [5.6, 4.6, 'gelehrter'], [4.6, -5.6, 'gelehrter'], [5, 7, 'gelehrter']], WEST);
    },
  },
  {
    id: 'antwort', kapitel: 4, um: SITZE.tenne, steht: [0, 3.4], schau: [0.4, -2.2, 1.6], dauer: 8,
    titel: 'Die Antwort kommt heim', he: 'שֶׁמִּמֶּנָּה יוֹצֵאת תּוֹרָה לְכָל יִשְׂרָאֵל',
    text: 'Zwei Tage später, vor der Stadt. Der Bauer hat beide Sorten auf einer Tenne gedroschen, und die Armen warten am Feld.',
    frage: { text: 'Wie viele Ecken gehören den Armen?', wahl: ['Eine', 'Zwei'], richtig: 0, falsch: 'Es ist nur eine Tenne. Also lässt er eine Ecke stehen; bei zwei Tennen wären es zwei.', quelle: 'Pea 2:6' },
    tat: 'Ihm die Antwort sagen', dabei: '»So lehrt es das große Gericht.« Jetzt weiß er es, und bald wissen es alle im Land.',
    quelle: 'Wajikra 19:9', de: 'Wenn ihr die Ernte eures Landes schneidet, sollst du die Ecke deines Feldes nicht ganz abernten.',
    hier: ['haus2', '»Von dort geht Tora aus für ganz Israel«, denn es heißt: »… nach der Sache, die sie dir sagen von jenem Ort, den der Ewige erwählen wird.«', 'Sanhedrin 11:2'],
    annahme: 'die Tenne am Hauptweg vor der Stadt',
    geste: 'weist',
    zeige(B, t) {
      tenne(B);
      mensch(B, 5332, 0.8, -1, t > 0 ? SUED : 0.3, { clip: t > 5 && t < 7.4 ? 'Point' : 'Idle' });
      for (const [i, [x, y, d]] of [[6.4, -2, WEST], [8, -3.4, WEST], [-8, -3, OST]].entries()) mensch(B, 5340 + i, x, y, d, { modell: i % 2 ? 'pilger' : 'pilgerin' });
    },
  },
];
/** Der Platz, zu dem man den Schüler heraufholt */
const platzFuerDich = (B) => B.m.box(11.2, 0.6, B.grund(11, 1), 1.12, 2, 0.88, BRETT, HOLZ);
/** Eine Tenne mit zwei Sorten Weizen und der Worfelgabel */
function tenne(B) {
  const g = B.grund(0, -5),
    { m } = B;
  m.cylinder(0, -5.4, g, 5.2, 0.12, '#c9b88f', 40, 5);
  for (let i = 0; i < 30; i++) {
    const w = (i / 30) * 2 * PI;
    m.ellipsoid(sin(w) * 5.3, -5.4 + cos(w) * 5.3, g + 0.12, 0.34, 0.3, 0.24, '#b7aa8c', 8, 4);
  }
  for (const [x, f, k] of [
    [-2, '#d8b45c', 1.3],
    [2.1, '#b9823f', 1.1],
  ])
    m.cylinder(x, -5.8, g + 0.1, k * 1.2, k, f, 22, 0.12);
  m.beam([3.4, g + 0.1, -3], [4.4, g + 2.6, -3.6], 0.05, BRETT, 7, HOLZ);
}
