import { SKILLS } from '../data/skills'
import { CLASSES } from '../data/classes'
import type { Branch, Levels } from '../types/rpg.types'

export const UNLOCK = 5
export const LEGEND_TOTAL = 28

export function calculate(levels: Levels) {
  const points: Record<Branch, number> = { front: 0, back: 0, data: 0, ops: 0 }
  SKILLS.forEach((s, i) => (points[s.branch] += levels[i] ?? 0))
  const total = Object.values(points).reduce((a, b) => a + b, 0)
  const sum = (req: Branch[]) => req.reduce((a, b) => a + points[b], 0)

  const meets = (c: (typeof CLASSES)[number]) =>
    c.req.every((b) => points[b] >= UNLOCK) && (c.name !== 'Leyenda' || total >= LEGEND_TOTAL)

  const hero = CLASSES.filter(meets)
    .sort((a, b) => b.req.length - a.req.length || sum(b.req) - sum(a.req))[0]

  const missing = (c: (typeof CLASSES)[number]) => {
    const branchGap = c.req.reduce((a, b) => a + Math.max(0, UNLOCK - points[b]), 0)
    return c.name === 'Leyenda' ? Math.max(branchGap, LEGEND_TOTAL - total) : branchGap
  }

  const evolutions = CLASSES.filter((c) => c.req.length > hero.req.length && hero.req.every((b) => c.req.includes(b)))
    .map((c) => ({ ...c, missing: missing(c) }))
    .sort((a, b) => a.missing - b.missing)
    .slice(0, 3)

  const stars = Math.min(5, 1 + Math.floor((total + hero.req.length * 3) / 10))
  return { points, total, hero, evolutions, level: 1 + Math.floor(total / 3), stars }
}

/** Qué subir para ganar `need` puntos en una rama: primero lo que ya empezaste. */
export function suggest(levels: Levels, branch: Branch, need: number, prep = 'a') {
  const options = SKILLS.map((s, i) => ({ name: s.name, branch: s.branch, level: levels[i] ?? 0 }))
    .filter((s) => s.branch === branch && s.level < 3)
    .sort((a, b) => b.level - a.level)
  const plan: string[] = []
  for (const s of options) {
    if (need <= 0) break
    const gain = Math.min(need, 3 - s.level)
    plan.push(`${s.name} ${prep} ${'★'.repeat(s.level + gain)}`)
    need -= gain
  }
  return plan
}
