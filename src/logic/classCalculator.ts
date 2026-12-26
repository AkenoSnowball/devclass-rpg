import { calculate, LEGEND_TOTAL, UNLOCK } from '../../api/_lib/heroEval.js'
import { SKILLS } from '../data/skills'
import type { Branch, Levels } from '../types/rpg.types'

export { calculate, LEGEND_TOTAL, UNLOCK }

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
