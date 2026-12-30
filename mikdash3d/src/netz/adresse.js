// Wo der Server der gemeinsamen Nachtwache steht. Leer = noch keiner; dann bietet die Seite sie nicht an, und alles andere
// läuft wie immer ganz im Browser. Eingetragen wird die Adresse mit Paket 6.4, zum Beispiel 'wss://nachtwache.….workers.dev'.
import { istCode } from './protokoll.js';

export const SERVER = '';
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
  const code = /^#raum=(.+)$/.exec(hash)?.[1] ?? null;
  return istCode(code) ? code : null;
}
export function einladung(code, von = location) {
  const u = new URL(von.href);
  u.search = '';
  u.searchParams.set('ansicht', 'erleben');
  const server = new URLSearchParams(von.search).get('server');
  if (server) u.searchParams.set('server', server);
  u.hash = `raum=${code}`;
  return u.href;
}
