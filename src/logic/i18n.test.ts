import { describe, expect, it } from 'vitest'
import { CLASSES } from '../data/classes'
import { QUESTIONS } from '../data/questions'
import { QUESTIONS_EN } from '../data/questions.en'
import { setLang, tBranchName, tBranchStat, tClassEnding, tClassMotto, tClassName, tRarity } from './i18n'
import { pickQuestion } from './quiz'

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

  it('cubre las 162 preguntas en inglés con los mismos IDs y devuelve preguntas en inglés cuando lang=en', () => {
    expect(QUESTIONS_EN).toHaveLength(QUESTIONS.length)
    const enIds = new Set(QUESTIONS_EN.map((q) => q.id))
    for (const q of QUESTIONS) {
      expect(enIds.has(q.id)).toBe(true)
    }
    setLang('en')
    const picked = pickQuestion('JavaScript', 2, undefined, () => 0.1)
    expect(picked.prompt).toContain('typeof null')
    setLang('es')
  })
})
