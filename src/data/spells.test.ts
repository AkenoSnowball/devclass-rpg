import { describe, expect, it } from 'vitest'
import { CLASSES } from './classes'
import { getClassSpell } from './spells'

describe('class quick spells', () => {
  it('define un conjuro de 3 tokens únicos para cada una de las 12 clases', () => {
    for (const c of CLASSES) {
      const spell = getClassSpell(c.name)
      expect(spell.heroName).toBe(c.name)
      expect(spell.nameEs.length).toBeGreaterThan(2)
      expect(spell.nameEn.length).toBeGreaterThan(2)
      expect(spell.tokens).toHaveLength(3)
      expect(new Set(spell.tokens).size).toBe(3)
    }
  })
})
