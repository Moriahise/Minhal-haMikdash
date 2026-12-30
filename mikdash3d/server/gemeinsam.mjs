// Was beide Anschlüsse brauchen: wer von wo kommen darf, welcher Raum gemeint ist und welche Nacht heute ist.
import { istCode } from '../src/netz/protokoll.js';
import { erzeugeRaum } from '../src/netz/raum.js';

/** Von diesen Seiten aus darf man sich verbinden; mehrere mit Komma. Jeder Browser nennt sie selbst (»Origin«). */
export const SEITEN = 'https://moriahise.github.io';
const HIER = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
export const darf = (origin, seiten = SEITEN) =>
  !!origin && (seiten.split(',').some((s) => s.trim() === origin) || HIER.test(origin));

/** /raum/ABCDE23456 → Einladung, sonst null */
export function codeAus(pfad) {
  const code = /^\/raum\/([^/?]+)$/.exec(pfad)?.[1] ?? null;
  return istCode(code) ? code : null;
}
/** Der Tag in Jerusalem */
export const heute = (d = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jerusalem', dateStyle: 'short' }).format(d);

/** ms; so lange bleibt ein leerer Raum, falls nur die Verbindung abriss (etwas länger als GRENZEN.wiederkehr) */
export const NACHHALL = 130_000;
export const neuerRaum = (code, jetzt, { leute } = {}) =>
  erzeugeRaum({
    code,
    iso: heute(),
    jetzt,
    startwert: crypto.getRandomValues(new Uint32Array(1))[0],
    grenzen: leute ? { leute } : {},
  });
export const AUSKUNFT = 'Avodat HaMikdash 3D – gemeinsame Nachtwache. Hier läuft nur der Raum; die Seite selbst liegt auf GitHub Pages.\n'; // prettier-ignore
