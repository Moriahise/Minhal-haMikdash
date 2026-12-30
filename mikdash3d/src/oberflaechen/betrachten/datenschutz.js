// Datenschutz in einfachen Worten: was die Seite tut und was nicht. Wer hier etwas ändert, prüft es am Programm nach
// (tests/gemeinsam.mjs zählt die Verbindungen) und an den verlinkten Angaben der Anbieter; Stand 30. Dezember 2026.
import { serveradresse } from '../../netz/adresse.js';
import { modal } from '../../simulation/engine.js';

const link = (text, url) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${text}</a>`;
/** Wie man den Betreiber erreicht; das bestimmt er selbst. Leer = Abschnitt fehlt. */
const KONTAKT = `Fragen und Hinweise zur Seite: ${link('Meldung bei GitHub schreiben', 'https://github.com/Moriahise/Minhal-haMikdash/issues')}. Dafür braucht man dort ein Konto, und jeder kann die Meldung lesen; schreib also nichts Persönliches hinein.`;

export function datenschutz() {
  const abschnitte = [
    [
      'Kurz gesagt',
      'Es gibt kein Konto, keine Werbung, keine Cookies und keine Zählung der Besucher. Deinen Namen fragt niemand.',
    ],
    [
      'Die Seite',
      `Sie liegt bei GitHub Pages, auch die Lieder kommen von dort. GitHub sieht beim Laden deine Internetadresse und speichert sie aus Sicherheitsgründen: ${link('Angaben von GitHub', 'https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection')}, ${link('Datenschutzerklärung', 'https://docs.github.com/de/site-policy/privacy-policies/github-general-privacy-statement')}. Links zu Quellen führen auf fremde Seiten; dort gelten deren Regeln.`,
    ],
    [
      'In deinem Browser',
      'Einstellungen und dein Fortschritt, etwa im Fahrplan, bleiben auf deinem Gerät. Du löschst sie mit den Websitedaten im Browser.',
    ],
    ...(serveradresse()
      ? [
          [
            'Gemeinsame Räume',
            'Es gibt sie für die Nachtwache und für die Nacht im Beit HaMoked. Nur wenn du einen Raum betrittst, verbindet sich dein Browser mit unserem Server bei Cloudflare. Er erfährt, wohin du in der Szene gehst und schaust, welche Knöpfe du drückst und welche festen Sätze du sagst; die anderen im Raum sehen es. Freien Text und Ton gibt es nicht. Du bekommst den Namen eines Torhüters oder eines der Häupter der Kohanim.',
          ],
          [
            'Was davon bleibt',
            `Nichts von dir. Reißt die Verbindung ab, bleibt dein Platz zwei Minuten frei. Die Internetadresse dessen, der einen Raum eröffnet, merkt sich der Server im Arbeitsspeicher, solange der Raum offen ist, damit niemand alle Räume belegt. Aufgeschrieben wird nur, wie viele Minuten und Anfragen es am Tag insgesamt waren. Gerechnet wird in der EU; der Weg dorthin führt über das Cloudflare-Rechenzentrum in deiner Nähe. Cloudflare selbst sieht wie jeder Anbieter deine Internetadresse: ${link('Datenschutzerklärung', 'https://www.cloudflare.com/privacypolicy/')}.`,
          ],
          [
            'Wer mitmacht',
            'In den Raum kommt, wer den Link hat. Gib ihn nur Leuten, die du kennst. Kinder fragen vorher ihre Eltern.',
          ],
        ]
      : []),
    ...(KONTAKT ? [['Kontakt', KONTAKT]] : []),
  ];
  modal('Datenschutz', abschnitte.map(([titel, text]) => `<h3>${titel}</h3><p>${text}</p>`).join(''));
}
