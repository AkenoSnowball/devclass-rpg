import { afterEach, describe, expect, it, vi } from 'vitest'
import { SKILLS } from '../data/skills'
import { calculate } from '../logic/classCalculator'
import { buildSampleLevels, hasSeenTutorial, markTutorialSeen } from './TutorialModal'

describe('TutorialModal helpers', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('genera un héroe de ejemplo válido y equilibrado (Paladín) para curiosos', () => {
    const sample = buildSampleLevels()
    expect(sample).toHaveLength(SKILLS.length)
    const calc = calculate(sample)
    expect(calc.hero.name).toBe('Paladín')
    expect(calc.total).toBeGreaterThanOrEqual(10)
  })

  it('persiste el estado visto en localStorage', () => {
    const store = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
    })
    expect(hasSeenTutorial()).toBe(false)
    markTutorialSeen()
    expect(hasSeenTutorial()).toBe(true)
  })
})
