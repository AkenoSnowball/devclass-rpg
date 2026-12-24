import { QUESTIONS } from '../data/questions'
export type Tier = 2 | 3
export type Verified = Record<string, Tier>
export const SECONDS: Record<Tier, number> = { 2: 20, 3: 30 }
export const COOLDOWN_MS = 30_000
const KEY = 'devclass_verified_v1'

/** Siguiente reto posible: exige haber declarado ese nivel y tener preguntas. */
export function nextTier(skillId: string, level: number, verified: Verified): Tier | null {
  const tier: Tier = verified[skillId] ? 3 : 2
  if (verified[skillId] === 3 || level < tier) return null
  return QUESTIONS.some((q) => q.skillId === skillId && q.tier === tier) ? tier : null
}
/** Elige sin repetir la anterior y baraja las opciones. */
export function pickQuestion(skillId: string, tier: Tier, lastId?: string, random = Math.random) {
  const pool = QUESTIONS.filter((q) => q.skillId === skillId && q.tier === tier && q.id !== lastId)
  const q = pool[Math.floor(random() * pool.length)]
  const options = q.options.map((text, i) => ({ text, correct: i === q.answerIndex, order: random() }))
    .sort((a, b) => a.order - b.order)
  return { ...q, options }
}
export function loadVerified(): Verified {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '{}') ?? {} } catch { return {} }
}
export function saveVerified(v: Verified) {
  try { localStorage.setItem(KEY, JSON.stringify(v)) } catch { /* sin almacenamiento */ }
}
