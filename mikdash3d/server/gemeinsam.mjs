// Was beide Anschlüsse brauchen: wer von wo kommen darf, welcher Raum gemeint ist und welche Nacht heute ist.
import { artVon, istCode } from '../src/netz/protokoll.js';
import { erzeugeRaum } from '../src/netz/raum.js';

/** Von diesen Seiten aus darf man sich verbinden; mehrere mit Komma. Jeder Browser nennt sie selbst (»Origin«). */
export const SEITEN = 'https://moriahise.github.io';
const HIER = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
export const darf = (origin, seiten = SEITEN) =>
  !!origin && (seiten.split(',').some((s) => s.trim() === origin) || HIER.test(origin));

/**
 * /raum/ABCDE23456 → »ABCDE23456«, eine Nachtwache; /moked/ABCDE23456 → »moked:ABCDE23456«, eine Nacht im Beit HaMoked;
 * sonst null. Unter diesem Namen führen beide Anschlüsse den Raum.
 */
export function codeAus(pfad) {
  const [, weg, code] = /^\/([a-z]+)\/([^/?]+)$/.exec(pfad) ?? [],
    art = artVon(weg);
  return !art || !istCode(code) ? null : art === 'wache' ? code : `${art}:${code}`;
}
/** Der Tag in Jerusalem */
export const heute = (d = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jerusalem', dateStyle: 'short' }).format(d);

/** ms; so lange bleibt ein leerer Raum, falls nur die Verbindung abriss (etwas länger als GRENZEN.wiederkehr) */
export const NACHHALL = 130_000;
/** @param name aus codeAus() @param mehr weitere Angaben für erzeugeRaum() */
export const neuerRaum = (name, jetzt, mehr) => {
  const [code, art = 'wache'] = name.split(':').reverse();
  return erzeugeRaum({
    code,
    art,
    iso: heute(),
    jetzt,
    startwert: crypto.getRandomValues(new Uint32Array(1))[0],
    ...mehr,
  });
};
export const AUSKUNFT = 'Avodat HaMikdash 3D – gemeinsame Nachtwache und Nacht im Beit HaMoked. Hier laufen nur die Räume; die Seite selbst liegt auf GitHub Pages.\n'; // prettier-ignore
