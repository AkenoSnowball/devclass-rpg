import { SKILLS } from '../data/skills'
import type { Levels } from '../types/rpg.types'

const KEY = 'devclass-levels'

export const empty = (): Levels => SKILLS.map(() => 0)
export const encode = (l: Levels) => 'h-' + l.join('')
export const decode = (s: string): Levels | null =>
  /^h-[0-3]+$/.test(s) ? empty().map((_, i) => Number(s[i + 2] ?? 0)) : null

function readRawCode(): string {
  const fromQuery = new URLSearchParams(location.search).get('h') ?? ''
  if (fromQuery) return fromQuery
  return location.hash.slice(1)
}

export function buildShareUrl(l: Levels, lang?: 'es' | 'en'): string {
  const suffix = lang === 'en' ? '&lang=en' : ''
  const origin = typeof location !== 'undefined' && location.origin === "https://devclass-rpg.vercel.app" ? location.origin : "https://devclass-rpg.vercel.app"
  return `${origin}/share?h=${encode(l)}${suffix}`
}

export function load(): Levels {
  const shared = decode(readRawCode())
  if (shared) return shared
  try {
    return decode(localStorage.getItem(KEY) ?? '') ?? empty()
  } catch {
    return empty()
  }
}

let urlSyncTimer: ReturnType<typeof setTimeout> | null = null

export function save(l: Levels) {
  const code = encode(l)
  try {
    localStorage.setItem(KEY, code)
  } catch {
    /* sin almacenamiento */
  }
  if (urlSyncTimer) clearTimeout(urlSyncTimer)
  urlSyncTimer = setTimeout(() => {
    urlSyncTimer = null
    try {
      history.replaceState(null, '', `/?h=${code}`)
    } catch {
      /* vista restringida */
    }
  }, 180)
}

export function loadOwn(): Levels {
  try {
    return decode(localStorage.getItem(KEY) ?? '') ?? empty()
  } catch {
    return empty()
  }
}

export function isVisit() {
  const shared = decode(readRawCode())
  return !!shared && encode(shared) !== encode(loadOwn())
}
