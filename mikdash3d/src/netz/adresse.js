// Wo der Server der gemeinsamen Räume steht. Leer = keiner; dann bietet die Seite sie nicht an, und alles andere läuft
// wie immer ganz im Browser. So lässt sie sich jederzeit abschalten.
import { WEGE, artVon, istCode } from './protokoll.js';

export const SERVER = 'wss://nachtwache.avodat-hamikdash.workers.dev';
const HIER = /^(localhost|127\.0\.0\.1)$/;

/** Beim Entwickeln auf dem eigenen Rechner darf ?server=ws://127.0.0.1:8787 einen anderen nennen, der auch dort läuft. */
export function serveradresse({ hostname, search } = location) {
  const probe = HIER.test(hostname) && new URLSearchParams(search).get('server');
  if (!probe) return SERVER;
  const u = URL.parse(probe);
  return u?.protocol === 'ws:' && HIER.test(u.hostname) ? u.origin.replace(/^http/, 'ws') : SERVER;
}
/** Die Einladung steht hinter dem #; diesen Teil schickt der Browser an keinen Server mit. */
export function codeAusAdresse(hash = location.hash) {
  const [, weg, code] = /^#([a-z]+)=(.+)$/.exec(hash) ?? [],
    art = artVon(weg);
  return art && istCode(code) ? { art, code } : null;
}
export function einladung(code, art, von = location) {
  const u = new URL(von.href);
  u.search = '';
  u.searchParams.set('ansicht', 'erleben');
  const server = new URLSearchParams(von.search).get('server');
  if (server) u.searchParams.set('server', server);
  u.hash = `${WEGE[art]}=${code}`;
  return u.href;
}
