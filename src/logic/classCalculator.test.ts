import { expect, test } from 'vitest'
import { calculate, suggest } from './classCalculator'
import { decode, empty } from './shareUrl'
import { SKILLS } from '../data/skills'
const make = (...idx: number[]) => Array.from({ length: SKILLS.length }, (_, i) => (idx.includes(i) ? 3 : 0))
test('sin habilidades es Aprendiz', () => expect(calculate(make()).hero.name).toBe('Aprendiz'))
test('frontend da Mago', () => expect(calculate(make(0, 1)).hero.name).toBe('Mago'))
test('front + back da Paladín', () => expect(calculate(make(0, 1, 5, 6)).hero.name).toBe('Paladín'))
test('las cuatro ramas dan Leyenda', () => expect(calculate(make(0, 1, 5, 6, 10, 11, 15, 16)).hero.name).toBe('Leyenda'))
test('un enlace antiguo de 20 posiciones se lee igual', () => {
  const l = decode('h-30000000000000000002')!
  expect(l).toHaveLength(SKILLS.length)
  expect([SKILLS[0].name, l[0], SKILLS[19].name, l[19]]).toEqual(['HTML', 3, 'Cloud', 2])
})
test('sugiere primero lo ya empezado', () => {
  const l = empty()
  l[17] = 1 // Docker
  expect(suggest(l, 'ops', 3)).toEqual(['Docker a ★★★', 'Git a ★'])
})
