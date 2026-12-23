import { SKILLS } from '../data/skills'
import type { Levels } from '../types/rpg.types'
const KEY = 'devclass-levels'
export const empty = (): Levels => SKILLS.map(() => 0)
export const encode = (l: Levels) => 'h-' + l.join('')
export const decode = (s: string): Levels | null =>
  /^h-[0-3]+$/.test(s) ? empty().map((_, i) => Number(s[i + 2] ?? 0)) : null
/** Un enlace compartido tiene prioridad, pero no pisa lo guardado hasta que edites. */
export function load(): Levels {
  const shared = decode(location.hash.slice(1))
  if (shared) return shared
  try { return decode(localStorage.getItem(KEY) ?? '') ?? empty() } catch { return empty() }
}
export function save(l: Levels) {
  try { localStorage.setItem(KEY, encode(l)) } catch { /* sin almacenamiento */ }
  try { history.replaceState(null, '', '#' + encode(l)) } catch { /* vista restringida */ }
}

export function loadOwn(): Levels {
  try { return decode(localStorage.getItem(KEY) ?? '') ?? empty() } catch { return empty() }
}
/** Verdadero si el enlace abierto es el héroe de otra persona. */
export function isVisit() {
  const shared = decode(location.hash.slice(1))
  return !!shared && encode(shared) !== encode(loadOwn())
}
