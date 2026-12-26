export type Branch = 'front' | 'back' | 'data' | 'ops'
export type Lang = 'es' | 'en'
export type Levels = number[]

export const BRANCH_ORDER: readonly Branch[] = [
  'front', 'front', 'front', 'front', 'front',
  'back', 'back', 'back', 'back', 'back',
  'data', 'data', 'data', 'data', 'data',
  'ops', 'ops', 'ops', 'ops', 'ops',
  'front', 'front', 'front', 'back', 'back', 'data', 'ops',
]

export const BRANCH_META: Record<Branch, { statEs: string; statEn: string; color: string; max: number }> = {
  front: { statEs: 'Carisma', statEn: 'Charisma', color: '#ff7ac8', max: 24 },
  back: { statEs: 'Fuerza', statEn: 'Strength', color: '#ff6b4a', max: 21 },
  data: { statEs: 'Inteligencia', statEn: 'Intelligence', color: '#6cc8ff', max: 18 },
  ops: { statEs: 'Agilidad', statEn: 'Agility', color: '#9dff6b', max: 18 },
}

export interface HeroClassDef {
  name: string
  nameEn: string
  req: Branch[]
  color: string
  motto: string
  mottoEn: string
}

export const HERO_CLASSES: HeroClassDef[] = [
  { name: 'Aprendiz', nameEn: 'Apprentice', req: [], color: '#c9d6d3', motto: 'Toda leyenda empieza con un Hola mundo.', mottoEn: 'Every legend begins with a Hello World.' },
  { name: 'Mago', nameEn: 'Mage', req: ['front'], color: '#d77bff', motto: 'Conjura interfaces de la nada.', mottoEn: 'Conjures interfaces out of thin air.' },
  { name: 'Guerrero', nameEn: 'Warrior', req: ['back'], color: '#ff6b4a', motto: 'Aguanta cualquier petición.', mottoEn: 'Withstands any incoming request.' },
  { name: 'Alquimista', nameEn: 'Alchemist', req: ['data'], color: '#4ad8ff', motto: 'Convierte datos en oro.', mottoEn: 'Turns raw data into pure gold.' },
  { name: 'Ingeniero', nameEn: 'Engineer', req: ['ops'], color: '#b7e34a', motto: 'Si se hace dos veces, se automatiza.', mottoEn: 'If it happens twice, automate it.' },
  { name: 'Paladín', nameEn: 'Paladin', req: ['front', 'back'], color: '#ffd23f', motto: 'Protege ambos lados de la API.', mottoEn: 'Protects both sides of the API.' },
  { name: 'Caballero Arcano', nameEn: 'Arcane Knight', req: ['back', 'data'], color: '#7d8bff', motto: 'Forja lógica y consultas.', mottoEn: 'Forges business logic and queries.' },
  { name: 'Ilusionista', nameEn: 'Illusionist', req: ['front', 'data'], color: '#ff8fb1', motto: 'Hace que los datos se vean.', mottoEn: 'Makes invisible data shine.' },
  { name: 'Explorador', nameEn: 'Explorer', req: ['front', 'ops'], color: '#4ee6a8', motto: 'Diseña y despliega sin ayuda.', mottoEn: 'Designs and deploys solo.' },
  { name: 'Centinela', nameEn: 'Sentinel', req: ['back', 'ops'], color: '#ff9d2e', motto: 'Vigila producción de noche.', mottoEn: 'Watches over production at night.' },
  { name: 'Artificiero', nameEn: 'Artificer', req: ['data', 'ops'], color: '#35d0c0', motto: 'Mueve datos a toda máquina.', mottoEn: 'Moves data at full speed.' },
  { name: 'Leyenda', nameEn: 'Legend', req: ['front', 'back', 'data', 'ops'], color: '#fff1a8', motto: 'El stack entero te obedece.', mottoEn: 'The entire stack obeys you.' },
]

export const UNLOCK = 5
export const LEGEND_TOTAL = 28

export const empty = (): Levels => BRANCH_ORDER.map(() => 0)
export const encode = (l: Levels) => 'h-' + l.join('')
export const decode = (s: string): Levels | null =>
  /^h-[0-3]+$/.test(s) ? empty().map((_, i) => Number(s[i + 2] ?? 0)) : null

export function calculate(levels: Levels) {
  const points: Record<Branch, number> = { front: 0, back: 0, data: 0, ops: 0 }
  BRANCH_ORDER.forEach((branch, i) => {
    points[branch] += levels[i] ?? 0
  })
  const total = Object.values(points).reduce((a, b) => a + b, 0)
  const sum = (req: Branch[]) => req.reduce((a, b) => a + points[b], 0)

  const meets = (c: HeroClassDef) =>
    c.req.every((b) => points[b] >= UNLOCK) && (c.name !== 'Leyenda' || total >= LEGEND_TOTAL)

  const hero = HERO_CLASSES.filter(meets)
    .sort((a, b) => b.req.length - a.req.length || sum(b.req) - sum(a.req))[0]

  const missing = (c: HeroClassDef) => {
    const branchGap = c.req.reduce((a, b) => a + Math.max(0, UNLOCK - points[b]), 0)
    return c.name === 'Leyenda' ? Math.max(branchGap, LEGEND_TOTAL - total) : branchGap
  }

  const evolutions = HERO_CLASSES.filter((c) => c.req.length > hero.req.length && hero.req.every((b) => c.req.includes(b)))
    .map((c) => ({ name: c.name, req: c.req, color: c.color, motto: c.motto, missing: missing(c) }))
    .sort((a, b) => a.missing - b.missing)
    .slice(0, 3)

  const stars = Math.min(5, 1 + Math.floor((total + hero.req.length * 3) / 10))
  return {
    points,
    total,
    hero: { name: hero.name, req: hero.req, color: hero.color, motto: hero.motto },
    heroDef: hero,
    evolutions,
    level: 1 + Math.floor(total / 3),
    stars,
  }
}
