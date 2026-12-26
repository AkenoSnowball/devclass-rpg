import { expect, test } from 'vitest'
import { nextTier, pickQuestion } from './quiz'
import { QUESTIONS } from '../data/questions'
import { QUESTIONS_EN } from '../data/questions.en'
import { SKILLS } from '../data/skills'

test('cada reto tiene al menos 3 preguntas y una tecnología real', () => {
  for (const q of QUESTIONS) {
    expect(SKILLS.some((s) => s.id === q.skillId)).toBe(true)
    expect(QUESTIONS.filter((o) => o.skillId === q.skillId && o.tier === q.tier).length).toBeGreaterThanOrEqual(3)
    expect(new Set(q.options).size).toBe(4)
  }
})

test('paridad completa y equilibrio editorial entre ES y EN (324 preguntas)', () => {
  expect(QUESTIONS).toHaveLength(162)
  expect(QUESTIONS_EN).toHaveLength(162)
  const enById = new Map(QUESTIONS_EN.map((q) => [q.id, q]))
  for (const q of QUESTIONS) {
    const en = enById.get(q.id)
    expect(en).toBeDefined()
    expect(en?.skillId).toBe(q.skillId)
    expect(en?.tier).toBe(q.tier)
    expect(new Set(en?.options).size).toBe(4)
    for (const item of [q, en!]) {
      const [correctOpt, ...wrongOpts] = item.options
      const okLen = correctOpt.length
      const avgWrong = wrongOpts.reduce((s, o) => s + o.length, 0) / 3
      expect(okLen).toBeLessThanOrEqual(avgWrong * 2.5)
    }
  }
})

test('se verifica en orden: 2 y luego 3', () => {
  expect(nextTier('SQL', 1, {})).toBeNull()
  expect(nextTier('SQL', 3, {})).toBe(2)
  expect(nextTier('SQL', 3, { SQL: 2 })).toBe(3)
  expect(nextTier('SQL', 3, { SQL: 3 })).toBeNull()
})

test('no repite la última pregunta y conserva una sola correcta', () => {
  const q = pickQuestion('Git', 2, 'Git-2-0', () => 0)
  expect(q.id).not.toBe('Git-2-0')
  expect(q.options.filter((o) => o.correct)).toHaveLength(1)
})
