import { describe, expect, it } from 'vitest'
import { calculate, suggest } from './classCalculator'
import { SKILLS } from '../data/skills'
import { decode, empty, encode } from './shareUrl'

const withSkill = (base: number[], name: string, val: number) => {
  const idx = SKILLS.findIndex((s) => s.name === name)
  const next = [...base]
  next[idx] = val
  return next
}

describe('classCalculator', () => {
  it('sin habilidades es Aprendiz', () => {
    expect(calculate(empty()).hero.name).toBe('Aprendiz')
  })

  it('frontend da Mago', () => {
    let l = empty()
    l = withSkill(l, 'HTML', 3)
    l = withSkill(l, 'CSS', 2)
    expect(calculate(l).hero.name).toBe('Mago')
  })

  it('front + back da Paladín', () => {
    let l = empty()
    l = withSkill(l, 'React', 3)
    l = withSkill(l, 'TypeScript', 2)
    l = withSkill(l, 'Node.js', 3)
    l = withSkill(l, 'Python', 2)
    expect(calculate(l).hero.name).toBe('Paladín')
  })

  it('las cuatro ramas con dominio suficiente dan Leyenda y al menos 4 estrellas', () => {
    let l = empty()
    l = withSkill(l, 'React', 3)
    l = withSkill(l, 'TypeScript', 3)
    l = withSkill(l, 'Node.js', 3)
    l = withSkill(l, 'Python', 3)
    l = withSkill(l, 'PostgreSQL', 3)
    l = withSkill(l, 'SQL', 3)
    l = withSkill(l, 'Docker', 3)
    l = withSkill(l, 'Git', 3)
    l = withSkill(l, 'Linux', 3)
    l = withSkill(l, 'Cloud', 2)
    const res = calculate(l)
    expect(res.hero.name).toBe('Leyenda')
    expect(res.stars).toBeGreaterThanOrEqual(4)
  })

  it('un enlace antiguo de 20 posiciones se lee igual', () => {
    const old20 = 'h-32000100002000000000'
    const decoded = decode(old20)!
    expect(decoded.length).toBe(SKILLS.length)
    expect(decoded[0]).toBe(3)
    expect(encode(decoded).startsWith(old20)).toBe(true)
  })

  it('sugiere primero lo ya empezado', () => {
    const l = withSkill(empty(), 'Docker', 1)
    expect(suggest(l, 'ops', 2)[0]).toBe('Docker a ★★★')
  })
})
