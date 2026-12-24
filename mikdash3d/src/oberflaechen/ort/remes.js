// »Punkt & Zahl«: was der Punkt bedeutet, was die Zahlen dazu andeuten und was sie nicht beweisen.
// Alle Werte rechnet zahlenwert() aus den Buchstaben; hier steht keine Zahl, die nicht nachgerechnet ist.
import { ERSTER_VERS, KREISMASS, MEINUNGEN, REMES, zahlenwert } from '../../daten/ort-der-welt.js';

const komma = (n, stellen) => n.toFixed(stellen).replace('.', ',');

export function fuelleRemes(el, link) {
  const teil = (titel) => {
    const s = document.createElement('section'),
      h = document.createElement('h3');
    s.className = 'ort-remes';
    h.textContent = titel;
    s.append(h);
    el.append(s);
    return (inhalt, ...quellen) => {
      const p = document.createElement('p');
      p.append(inhalt);
      quellen.forEach((q, i) => p.append(i ? '; ' : ' ', link(q)));
      s.append(p);
      return s;
    };
  };
  const wert = (w) => zahlenwert(w).toLocaleString('de');

  let satz = teil('Warum ein Punkt?');
  satz(
    'Der Weg vom Punkt zum Kreis steht im Midrasch: Welt, Land, Jerusalem, Beit HaMikdasch, Heichal, Aron und Even HaSchetija liegen jeweils ineinander.',
    'Tanchuma, Kedoschim 10',
  );
  satz(
    '»In der Mitte« meint Ursprung und Rang, nicht den Zirkel: Auf dem Tempelberg selbst ist der Abstand nach jeder Seite anders. Das ist unsere Lesart.',
    'Middot 2:1',
  );

  satz = teil('Von wo aus wurde die Welt erschaffen?');
  const meinungen = document.createElement('ul');
  for (const [wer, was] of MEINUNGEN) {
    const li = document.createElement('li'),
      b = document.createElement('b');
    b.textContent = wer + ': ';
    li.append(b, was);
    meinungen.append(li);
  }
  satz('Darüber sind sich die Weisen nicht einig:', 'Joma 54b').append(meinungen);

  satz = teil('Die Zahlen dazu');
  const tafel = document.createElement('table');
  for (const { he, name, sinn } of REMES) {
    const z = tafel.insertRow(),
      w = z.insertCell();
    w.textContent = he;
    w.lang = 'he';
    w.dir = 'rtl';
    z.insertCell().textContent = `${name} · ${sinn}`;
    z.insertCell().textContent = wert(he);
  }
  satz('Zahlenwerte der Wörter:').append(tafel);
  satz(
    `Der erste Vers der Tora ergibt ${wert(ERSTER_VERS.he)} = 37 × 73. Das ist zugleich 1 + 2 + … + 73: ein Dreieck, das aus einem Punkt wächst.`,
    'Bereschit 1:1',
  );

  satz = teil('Der Kreis');
  satz(
    'Für die Halacha gilt: Was drei Handbreit Umfang hat, ist eine Handbreit breit. Rambam erklärt dazu, dass das wahre Verhältnis nie genau erkannt werden kann.',
    'Eruvin 1:5',
    'Rambam zu Eruvin 1:5',
  );
  const { geschrieben, gelesen } = KREISMASS;
  satz(
    `Beim Meer Schlomos steht ${geschrieben} (${wert(geschrieben)}) geschrieben, gelesen wird ${gelesen} (${wert(gelesen)}). 3 × ${wert(geschrieben)} ÷ ${wert(gelesen)} = ${komma((3 * zahlenwert(geschrieben)) / zahlenwert(gelesen), 4)}; die Kreiszahl ist ${komma(Math.PI, 4)}.`,
    'I Melachim 7:23',
  );

  satz = teil('Was das heißt');
  satz(
    'Zahlen sind hier Andeutung (Remes), kein Beweis. Kein Maß und keine Halacha in dieser Darstellung beruht darauf: »Gematriot sind Zukost zur Weisheit.«',
    'Awot 3:18',
  );
}
