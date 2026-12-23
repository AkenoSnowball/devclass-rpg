import { expect, test } from 'vitest'
import { calculate } from './classCalculator'
const make = (...idx: number[]) => Array.from({ length: 20 }, (_, i) => (idx.includes(i) ? 3 : 0))
test('sin habilidades es Aprendiz', () => expect(calculate(make()).hero.name).toBe('Aprendiz'))
test('frontend da Mago', () => expect(calculate(make(0, 1)).hero.name).toBe('Mago'))
test('front + back da Paladín', () => expect(calculate(make(0, 1, 5, 6)).hero.name).toBe('Paladín'))
test('las cuatro ramas dan Leyenda', () => expect(calculate(make(0, 1, 5, 6, 10, 11, 15, 16)).hero.name).toBe('Leyenda'))
