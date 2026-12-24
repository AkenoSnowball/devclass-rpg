import { expect, test } from 'vitest'
import { nextTier, pickQuestion } from './quiz'
import { QUESTIONS } from '../data/questions'
import { SKILLS } from '../data/skills'
test('cada reto tiene al menos 3 preguntas y una tecnología real', () => {
  for (const q of QUESTIONS) {
    expect(SKILLS.some((s) => s.id === q.skillId)).toBe(true)
    expect(QUESTIONS.filter((o) => o.skillId === q.skillId && o.tier === q.tier).length).toBeGreaterThanOrEqual(3)
    expect(new Set(q.options).size).toBe(4)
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
