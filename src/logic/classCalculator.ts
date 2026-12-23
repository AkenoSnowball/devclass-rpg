import { SKILLS } from '../data/skills'
import { CLASSES } from '../data/classes'
import type { Branch, Levels } from '../types/rpg.types'
export const UNLOCK = 5
export function calculate(levels: Levels) {
  const points: Record<Branch, number> = { front: 0, back: 0, data: 0, ops: 0 }
  SKILLS.forEach((s, i) => (points[s.branch] += levels[i] ?? 0))
  const total = Object.values(points).reduce((a, b) => a + b, 0)
  const sum = (req: Branch[]) => req.reduce((a, b) => a + points[b], 0)
  const hero = CLASSES.filter((c) => c.req.every((b) => points[b] >= UNLOCK))
    .sort((a, b) => b.req.length - a.req.length || sum(b.req) - sum(a.req))[0]
  const missing = (req: Branch[]) => req.reduce((a, b) => a + Math.max(0, UNLOCK - points[b]), 0)
  const evolutions = CLASSES.filter((c) => c.req.length > hero.req.length && hero.req.every((b) => c.req.includes(b)))
    .map((c) => ({ ...c, missing: missing(c.req) }))
    .sort((a, b) => a.missing - b.missing).slice(0, 3)
  return { points, total, hero, evolutions, level: 1 + Math.floor(total / 3), stars: Math.min(5, 1 + Math.floor(total / 9)) }
}

/** Qué subir para ganar `need` puntos en una rama: primero lo que ya empezaste. */
export function suggest(levels: Levels, branch: Branch, need: number) {
  const options = SKILLS.map((s, i) => ({ name: s.name, branch: s.branch, level: levels[i] ?? 0 }))
    .filter((s) => s.branch === branch && s.level < 3)
    .sort((a, b) => b.level - a.level)
  const plan: string[] = []
  for (const s of options) {
    if (need <= 0) break
    const gain = Math.min(need, 3 - s.level)
    plan.push(`${s.name} a ${'★'.repeat(s.level + gain)}`)
    need -= gain
  }
  return plan
}
