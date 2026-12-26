import { CLASSES } from '../data/classes'
import { BRANCHES, SKILLS } from '../data/skills'
import type { Branch, Levels } from '../types/rpg.types'

export type Lang = 'es' | 'en'

export const UNLOCK = 5
export const LEGEND_TOTAL = 28

export const empty = (): Levels => SKILLS.map(() => 0)
export const encode = (l: Levels) => 'h-' + l.join('')
export const decode = (s: string): Levels | null =>
  /^h-[0-3]+$/.test(s) ? empty().map((_, i) => Number(s[i + 2] ?? 0)) : null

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

const CLASS_META_EN: Record<string, { name: string; motto: string }> = {
  Aprendiz: { name: 'Apprentice', motto: 'Every legend begins with a Hello World.' },
  Mago: { name: 'Mage', motto: 'Conjures interfaces out of thin air.' },
  Guerrero: { name: 'Warrior', motto: 'Withstands any incoming request.' },
  Alquimista: { name: 'Alchemist', motto: 'Turns raw data into pure gold.' },
  Ingeniero: { name: 'Engineer', motto: 'If it happens twice, automate it.' },
  'Paladín': { name: 'Paladin', motto: 'Protects both sides of the API.' },
  'Caballero Arcano': { name: 'Arcane Knight', motto: 'Forges business logic and queries.' },
  Ilusionista: { name: 'Illusionist', motto: 'Makes invisible data shine.' },
  Explorador: { name: 'Explorer', motto: 'Designs and deploys solo.' },
  Centinela: { name: 'Sentinel', motto: 'Watches over production at night.' },
  Artificiero: { name: 'Artificer', motto: 'Moves data at full speed.' },
  Leyenda: { name: 'Legend', motto: 'The entire stack obeys you.' },
}

const BRANCH_STAT_EN: Record<Branch, string> = {
  front: 'Charisma',
  back: 'Strength',
  data: 'Intelligence',
  ops: 'Agility',
}

export const tHeroName = (name: string, lang: Lang): string =>
  lang === 'en' ? (CLASS_META_EN[name]?.name ?? name) : name

export const tHeroMotto = (name: string, lang: Lang): string =>
  lang === 'en' ? (CLASS_META_EN[name]?.motto ?? '') : (CLASSES.find((c) => c.name === name)?.motto ?? '')

export const tHeroStat = (branch: Branch, lang: Lang): string =>
  lang === 'en' ? BRANCH_STAT_EN[branch] : BRANCHES[branch].stat
