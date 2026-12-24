// Anleitung für »Betrachten«. Der Teil »Modell und Quellen« kommt aus der klassischen Anleitung; nur die Bedienung ist neu.
import { help } from '../../simulation/engine.js';

const SCHRITTE = [
  ['Bild', 'Ziehen dreht und neigt, Mausrad oder zwei Finger zoomen, Umschalt und Ziehen verschiebt.'],
  ['Antippen', 'Gebäude, Figuren und Schilder erklären sich in der Karte unten; »Mehr« nennt Quellen und Meinungen.'],
  [
    'Ort',
    'Blicke, alle Orte, Kammern von innen und die anderen Themen, von Jerusalem bis Para Aduma. »Punkt heranziehen« holt eine Stelle nah heran.',
  ],
  ['Dienst', 'Der Tag Dienst für Dienst; dazu Festtage und andere Tage. In einem Thema stehen hier seine Schritte.'],
  ['Zeit', 'Von der Echtzeit in Jerusalem bis zum Jahr in wenigen Minuten. Ein offenes Fenster hält die Zeit an.'],
  ['☰', 'Verwaltung, Quellen und Einstellungen. Der Stand sichert sich in diesem Browser von selbst.'],
];
const TASTEN =
  'Tasten im Bild: Q und E drehen, R und F neigen, Pfeile verschieben, + und − zoomen, V von oben, P schräg.';

export function anleitung() {
  help();
  const feld = document.getElementById('modalbody'),
    liste = document.createElement('ol'),
    tasten = document.createElement('p'),
    mehr = document.createElement('details'),
    kopf = document.createElement('summary');
  for (const [name, text] of SCHRITTE) {
    const li = document.createElement('li'),
      b = document.createElement('b');
    b.textContent = `${name}:`;
    li.append(b, ' ', text);
    liste.append(li);
  }
  tasten.textContent = TASTEN;
  kopf.textContent = 'Modell und Quellen';
  document.getElementById('modaltitle').textContent = 'Anleitung';
  // Der klassische Text beginnt mit einem Absatz und der Liste zur Bedienung; danach kommen Modell und Quellen.
  const [einleitung, bedienung, ...quellen] = feld.children;
  einleitung.remove();
  bedienung.remove();
  mehr.append(kopf, ...quellen);
  feld.append(liste, tasten, mehr);
}
