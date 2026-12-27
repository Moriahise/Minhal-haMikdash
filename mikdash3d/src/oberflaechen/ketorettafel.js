// Lehrtafel zum Dienstblatt »Ketoret herstellen«: 368 Felder, jedes ein Mane, nach Gewürzen oder nach Tagen; darunter die elf
// Gewürze mit Deutungen, was dazukommt, das Haus Awtinas und das Verbot. Idee: ketoret.html des Auftraggebers.
import { GEWUERZE, VERBOT, ZUSAETZE } from '../daten/ketoret.js';
import { neu, schreibe, setze } from './betrachten/hilfen.js';
import { beleg, he, heKurz, meinungen, teil } from './dienstblaetter.js';

const GANZ = GEWUERZE.reduce((s, g) => s + g.mane, 0), // 368
  TAGE = 365;
/** Farben der Tafel: kräftiger als das Pulver, damit Nachbarn sich trennen */
const FARBE = { zori: '#d9a441', ziporen: '#a9765c', chelbena: '#6f5a2f', lewona: '#ece0b8', mor: '#8f3f27', kezia: '#c07a4c', nerd: '#8d9254', karkom: '#e0662a', koscht: '#c9b48c', kilufa: '#7d4a2c', kinamon: '#b5672f' }; // prettier-ignore
const prozent = (n) => ((n / GANZ) * 100).toFixed(1).replace('.', ',');

function felder() {
  const raster = neu('div', 'kt-raster'),
    auskunft = neu('p', 'kt-auskunft'),
    leiste = neu('div', 'kt-leiste'),
    legende = neu('div', 'kt-legende'),
    zellen = GEWUERZE.flatMap((g) => Array.from({ length: g.mane }, () => [g, neu('i')])),
    arten = {},
    knoepfe = new Map();
  let art = 'gewuerz';
  raster.setAttribute('role', 'img');
  auskunft.setAttribute('aria-live', 'polite');
  raster.append(...zellen.map(([, e]) => e));

  const hebe = (passt, text) => {
    zellen.forEach(([g, e], i) => e.classList.toggle('kt-leise', !!passt && !passt(g, i)));
    schreibe(auskunft, text);
  };
  const waehle = (id) => {
    for (const [k, e] of knoepfe) setze(e, 'aria-pressed', String(k === id));
    if (art === 'gewuerz') {
      const g = GEWUERZE.find((q) => q.id === id);
      hebe(g && ((q) => q === g), g ? `${g.name}: ${g.mane} von ${GANZ} Mane, ${prozent(g.mane)} %` : `${GANZ} Felder, jedes ein Mane. Tippe auf ein Gewürz.`); // prettier-ignore
    } else if (id === 'jk')
      hebe((_, i) => i >= TAGE, 'Drei Mane für Jom Kippur: Am Tag davor noch einmal gestoßen; davon füllt der Kohen Gadol beide Hände.'); // prettier-ignore
    else if (id === 'tage')
      hebe((_, i) => i < TAGE, '365 Mane, eines für jeden Tag des Sonnenjahres: die Hälfte am Morgen, die Hälfte am Nachmittag.'); // prettier-ignore
    else hebe(null, `${GANZ} Felder, jedes ein Mane: 365 für die Tage, drei für Jom Kippur.`);
  };
  const eintrag = (id, text, farbe) => {
    const punkt = neu('i'),
      k = neu('button', 'kt-eintrag', punkt, text);
    punkt.style.background = farbe;
    k.onclick = () => waehle(k.getAttribute('aria-pressed') === 'true' ? null : id);
    knoepfe.set(id, k);
    legende.append(k);
  };
  function zeige(neueArt) {
    art = neueArt;
    for (const [a, k] of Object.entries(arten)) setze(k, 'aria-pressed', String(a === art));
    legende.replaceChildren();
    knoepfe.clear();
    if (art === 'gewuerz') for (const g of GEWUERZE) eintrag(g.id, `${g.name} · ${g.mane}`, FARBE[g.id]);
    else {
      eintrag('tage', 'Die Tage · 365', '#d9b45b');
      eintrag('jk', 'Jom Kippur · 3', '#f7f3e6');
    }
    zellen.forEach(([g, e], i) => {
      e.style.background = art === 'gewuerz' ? FARBE[g.id] : i < TAGE ? '#d9b45b' : '#f7f3e6';
    });
    raster.setAttribute('aria-label', art === 'gewuerz' ? `${GANZ} Felder: ${GEWUERZE.map((g) => `${g.name} ${g.mane}`).join(', ')}` : `${GANZ} Felder: 365 für die Tage, drei für Jom Kippur`); // prettier-ignore
    waehle(null);
  }
  for (const [a, text] of [
    ['gewuerz', 'Nach Gewürzen'],
    ['tag', 'Nach Tagen'],
  ]) {
    // prettier-ignore
    arten[a] = neu('button', 'kt-art', text);
    arten[a].onclick = () => zeige(a);
    leiste.append(arten[a]);
  }
  raster.onclick = (e) => {
    const i = zellen.findIndex(([, z]) => z === e.target);
    if (i >= 0) waehle(art === 'gewuerz' ? zellen[i][0].id : i < TAGE ? 'tage' : 'jk');
  };
  zeige('gewuerz');
  return [leiste, raster, auskunft, legende];
}

/** Die Teile der Tafel, in der Reihenfolge, in der sie im Blatt stehen */
export function zeichneTafel() {
  const gewuerze = neu('ul', 'db-liste kt-gewuerze');
  for (const g of GEWUERZE) {
    const punkt = neu('i');
    punkt.style.background = FARBE[g.id];
    const li = neu('li', '', neu('p', 'kt-name', punkt, neu('b', '', g.name), ` · ${g.mane} Mane `, heKurz(g.he))); // prettier-ignore
    li.append(neu('p', '', `Gezeigt als: ${g.deutung}. Deutung: ${g.stand}.`));
    if (g.meinungen.length) li.append(meinungen(g.meinungen));
    gewuerze.append(li);
  }
  const dazu = neu('ul', 'db-liste');
  for (const z of ZUSAETZE)
    dazu.append(neu('li', '', neu('b', '', z.name), `, ${z.menge} `, heKurz(z.he), neu('p', '', z.wozu), ...beleg(z)));
  return [
    teil('Nur für das Heiligtum', neu('p', '', VERBOT.text), he(VERBOT.he), ...beleg(VERBOT)),
    teil('368 Mane', ...felder(), ...beleg({ quelle: 'Keritot 6a; Rambam, Klei HaMikdasch 2:3' })),
    teil('Die elf Gewürze', gewuerze),
    teil('Was noch dazugehört', dazu),
    teil(
      'Das Haus Awtinas',
      neu('p', '', 'Die Familie kannte die Kunst und wollte sie nicht weitergeben. Die Weisen holten Handwerker aus Alexandria; die konnten mischen wie sie, aber ihr Rauch verlief nach allen Seiten, während der des Hauses Awtinas gerade aufstieg wie ein Stab. Da holte man sie zurück und verdoppelte ihren Lohn. Gefragt, warum sie nichts lehren, sagten sie: damit niemand, der es nicht wert ist, damit Götzen dient. Welches Kraut den Rauch so steigen ließ, weiß man heute nicht.'), // prettier-ignore
      ...beleg({ quelle: 'Joma 3:11; Joma 38a' }),
    ),
    teil(
      'Heute und künftig',
      neu('p', '', 'Heute lernt man die Worte vom Ketoret und spricht sie im Gebet: »Mein Gebet stehe vor Dir wie Ketoret.« Zum Dritten Tempel gehört, die elf Gewürze wieder sicher zu bestimmen; darüber entscheiden die Lehrer der Halacha.'), // prettier-ignore
      ...beleg({ quelle: 'Tehillim 141:2' }),
    ),
  ];
}
