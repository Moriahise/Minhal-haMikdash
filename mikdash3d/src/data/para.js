// Para Aduma: Schritte und Quellen
import '../ui/stadtquellen.js'; // legt die Auswertungsreihenfolge fest – muss der erste Import bleiben
import { $ } from '../simulation/tagesablauf.js';
import { closeModal } from '../simulation/engine.js';
import { scene3d } from '../scene/mesh3d.js';
import { ritual, ritualCamera } from './riten.js';
import { setCountryScope } from '../ui/land.js';
import { paraCameraHome } from '../scene/para3d.js';
import { updateParaUI } from '../ui/para.js';

// Para Aduma: source-based ritual sequence, shown in Rambam's future tenth-heifer framing.
const PARA_LINKS = {
  bridge: 'https://www.mishnah.org/learn/parah/3/6/',
  prep: 'https://www.mishnah.org/learn/parah/3/1/',
  immersion: 'https://www.mishnah.org/learn/parah/3/7/',
  wood: 'https://www.mishnah.org/learn/parah/3/8/',
  blood: 'https://www.mishnah.org/learn/parah/3/9/',
  bundle: 'https://www.mishnah.org/learn/parah/3/10/',
  ash: 'https://www.mishnah.org/learn/parah/3/11/',
  rambam3: 'https://www.chabad.org/library/article_cdo/aid/1517256/jewish/Parah-Adumah-Chapter-3.htm',
  garments: 'https://www.chabad.org/library/article_cdo/aid/1517259/jewish/Parah-Adumah-Chapter-4.htm',
  water: 'https://www.chabad.org/library/article_cdo/aid/1517264/jewish/Parah-Adumah-Chapter-6.htm',
  sprinkle: 'https://www.chabad.org/library/article_cdo/aid/1517314/jewish/Parah-Adumah-Chapter-11.htm',
  king: 'https://www.chabad.org/library/article_cdo/aid/1188356/jewish/Melachim-uMilchamot-Chapter-11.htm',
  jerusalem: 'https://he.wikisource.org/wiki/ירושלמי_שקלים_ד_ב',
};
const PARA_STAGES = [
  [
    'Die zehnte Para Aduma · פרה אדומה',
    'Rambam verbindet die zehnte rote Färse mit dem König Mashiach. Diese Zukunftsszene verwendet den überlieferten Ritualablauf als Lernmodell. Mashiach ben David ist als königliche Begleitfigur dargestellt; die priesterlichen Handlungen führt der Kohen aus.',
    'Rambam, Para Aduma 3:4; Melachim 11:1',
    PARA_LINKS.rambam3,
    17,
  ],
  [
    'Sieben Tage Vorbereitung',
    'Der zuständige Kohen wird sieben Tage vorher abgesondert. Die Mischna nennt Besprengungen mit vorhandenem Reinigungswasser früherer roter Färsen; Einzelheiten der Tage sind umstritten. Das hier später entstehende Aschewasser steht dafür noch nicht bereit.',
    'Mischna Para 3:1',
    PARA_LINKS.prep,
    17,
  ],
  [
    'Über das Kidrontal · Bögen über Bögen',
    'Der Übergang führt vom Tempelberg zum Har HaMischcha, dem Ölberg. Obere Stützen stehen über den Hohlräumen der unteren Bögen. Die Hohlräume schützen den Weg des Kohen vor möglicher verborgener Grabunreinheit; bloßes Vermeiden einer Berührung wäre zu wenig.',
    'Mischna Para 3:6',
    PARA_LINKS.bridge,
    22,
  ],
  [
    'Der Kohen und die rote Färse ziehen hinüber',
    'Eine rote Färse geht mit dem Kohen und den Helfern zum Ölberg. Mashiach erscheint hier als symbolischer Begleiter am Ziel. Die Lage des Übergangs im bestehenden Zukunftsmodell ist schematisch; der historische Schuschan-Ausgang ist keine Öffnung des geschlossenen äußeren Osttors nach Jecheskel.',
    'Mischna Para 3:6; Middot 1:3',
    PARA_LINKS.bridge,
    28,
  ],
  [
    'Älteste & Tevul Jom',
    'Die Ältesten sind vorausgegangen. Der Kohen wird nach der überlieferten Ordnung berührt und taucht unter; für diesen Dienst darf er Tevul Jom sein. Auch der Bereich des Tauchbads und der Verbrennungsstätte ist gegen verborgene Grabunreinheit unterhöhlt.',
    'Mischna Para 3:7; Rambam, Para Aduma 3:1–2',
    PARA_LINKS.immersion,
    20,
  ],
  [
    'Der Holzaufbau · Luft für das Feuer',
    'Ein turmartiger Holzaufbau wird vorbereitet: unten breit, oben enger, mit Zwischenräumen. Die noch lebende rote Färse wartet daneben. Feuer und Verbrennung beginnen erst nach der Schlachtung und dem Blutdienst.',
    'Mischna Para 3:8',
    PARA_LINKS.wood,
    18,
  ],
  [
    'Schlachtung · symbolische Darstellung',
    'Die Färse wird auf dem Holzaufbau geschlachtet. Ihr Kopf liegt nach Süden, ihr Gesicht nach Westen. Der Kohen steht östlich, ebenfalls nach Westen gerichtet. Die Szene zeigt den liegenden Tierkörper ohne die Schlachtung bildlich auszuführen.',
    'Mischna Para 3:9',
    PARA_LINKS.blood,
    15,
  ],
  [
    'Sieben Blutsprengungen zum Heiligtum',
    'Der Kohen empfängt das Blut in der linken Hand. Mit dem Finger der rechten Hand sprengt er siebenmal in Richtung des Heiligtums und taucht den Finger vor jeder Sprengung erneut ein. Die roten Punkte sind vergrößerte Lernzeichen.',
    'Mischna Para 3:9; Rambam, Para Aduma 4:4–5',
    PARA_LINKS.blood,
    25,
  ],
  [
    'Den Tierkörper verbrennen',
    'Erst jetzt wird das Holz entzündet. Der geschlachtete Tierkörper verbrennt mit Haut, Fleisch, Blut und Dung. Die Figur der lebenden Färse ist aus der Szene verschwunden; sichtbar bleiben Feuer und der sich verkleinernde Tierkörper.',
    'Bamidbar 19:5; Mischna Para 3:9–10',
    PARA_LINKS.blood,
    24,
  ],
  [
    'Zedernholz · Esow · scharlachrote Wolle',
    'Während der Verbrennung werden Zedernholz, Esow (Hyssop) und scharlachrote Wolle gezeigt und in das brennende Feuer gegeben. Das Bündel ist zur Sichtbarkeit vergrößert.',
    'Mischna Para 3:10; Bamidbar 19:6',
    PARA_LINKS.bundle,
    22,
  ],
  [
    'Asche sammeln, zerkleinern & sieben',
    'Nach dem Ausbrennen wird die Asche gesammelt. Verbliebene Knochen werden zerkleinert; die Asche von Holz und Tier wird gesiebt. Die Asche ist ein Vorrat für viele spätere Reinigungen.',
    'Mischna Para 3:11; Rambam, Para Aduma 3:3',
    PARA_LINKS.ash,
    20,
  ],
  [
    'Drei Teile des Aschevorrats',
    'Rambam nennt drei Anteile: einen im Chel zur Aufbewahrung, einen auf dem Ölberg und einen für die Priesterwachen zur Verwendung. Die Behälter bilden diese Verteilung ab; sie behaupten keine vorgeschriebene Form oder Menge.',
    'Rambam, Para Aduma 3:4',
    PARA_LINKS.rambam3,
    20,
  ],
  [
    'Lebendiges Wasser in ein Gefäß schöpfen',
    'Für das Reinigungswasser wird Wasser einer geeigneten Quelle oder eines fließenden Flusses in ein Gefäß geschöpft. Diese Detailansicht ist ein Wasserschema, keine behauptete Quelle am Ölberg. Die Zisterne der Jerusalem-Karte dient hier nicht als Wasserquelle.',
    'Rambam, Para Aduma 6:1',
    PARA_LINKS.water,
    20,
  ],
  [
    'Kiddusch · Asche auf das Wasser',
    'Das Wasser ist bereits im Gefäß. Nun wird Asche darauf gegeben: dieser Vorgang heißt Kiddusch. Es entstehen Mei Chatat / Mei Nidda, das Wasser zur Reinigung von Totenunreinheit. Die Partikel zeigen den Vorgang, keine Dosierung.',
    'Rambam, Para Aduma 6:1',
    PARA_LINKS.water,
    20,
  ],
  [
    'Besprengung am dritten & siebten Tag',
    'Eine reine Person bindet drei Esow-Stängel zusammen, taucht sie in das Reinigungswasser und besprengt den zu Reinigenden. Der Lehrfall zeigt den dritten und später den siebten Tag in verdichteter Zeit. Dies sind nicht die sieben Blutsprengungen des Kohen.',
    'Rambam, Para Aduma 11:1; Bamidbar 19:12,19',
    PARA_LINKS.sprinkle,
    28,
  ],
  [
    'Siebter Tag · Untertauchen & Sonnenuntergang',
    'Nach der Besprengung am siebten Tag taucht die Person unter. Erst mit Sonnenuntergang ist die Reinigung abgeschlossen. Die Asche bleibt als Vorrat bestehen. Die Lernsequenz endet hier und wiederholt sich nur auf Wunsch.',
    'Rambam, Para Aduma 11; Bamidbar 19:19',
    PARA_LINKS.sprinkle,
    27,
  ],
];
const PARA_TOTAL = PARA_STAGES.reduce((a, s) => a + s[4], 0);
ritual.para = {
  clock: 0,
  running: true,
  speed: 1,
  follow: true,
  lastStage: -1,
  king: true,
  loop: false,
  camera: ritualCamera(),
};
function paraPhase() {
  let t = Math.max(0, Math.min(PARA_TOTAL - 0.000001, ritual.para.clock));
  for (let stage = 0; stage < PARA_STAGES.length; stage++) {
    if (t < PARA_STAGES[stage][4]) return { stage, u: t / PARA_STAGES[stage][4] };
    t -= PARA_STAGES[stage][4];
  }
  return { stage: 15, u: 1 };
}
function paraJump(n) {
  const r = ritual.para,
    stage = Math.max(0, Math.min(PARA_STAGES.length - 1, n));
  r.clock = PARA_STAGES.slice(0, stage).reduce((a, s) => a + s[4], 0) + 0.001;
  r.lastStage = -1;
  scene3d.key = '';
  if (r.follow) paraCameraHome();
  updateParaUI();
}
function startPara(n = 0) {
  if ($('modal').open) closeModal();
  ritual.para.running = true;
  setCountryScope('para');
  paraJump(n);
}

export { PARA_LINKS, PARA_STAGES, PARA_TOTAL, paraJump, paraPhase, startPara };
