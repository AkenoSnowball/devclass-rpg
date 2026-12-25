import { describe, expect, it } from 'vitest'
import { CLASSES } from '../data/classes'
import { setLang, tBranchName, tBranchStat, tClassEnding, tClassMotto, tClassName, tRarity } from './i18n'

describe('i18n', () => {
  it('traduce todas las clases, lemas y finales al inglés manteniendo el español intacto', () => {
    for (const c of CLASSES) {
      expect(tClassName(c.name, 'es')).toBe(c.name)
      expect(tClassName(c.name, 'en')).not.toBe('')
      expect(tClassMotto(c.name, 'en')).not.toBe('')
      expect(tClassEnding(c.name, 'en')).not.toBe('')
    }
    expect(tClassName('Mago', 'en')).toBe('Mage')
    expect(tClassName('Caballero Arcano', 'en')).toBe('Arcane Knight')
  })

  it('traduce ramas, estadísticas y rarezas', () => {
    expect(tBranchName('data', 'en')).toBe('Data')
    expect(tBranchStat('front', 'en')).toBe('Charisma')
    expect(tRarity(4, 'en')).toBe('Legendary')
    setLang('es')
  })
})
