import { describe, expect, it } from 'vitest'
import { CLASSES } from './classes'

const slugify = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '-')

describe('convención de nombres de assets', () => {
  it('genera 12 slugs únicos en minúsculas y sin tildes', () => {
    const slugs = CLASSES.map((c) => slugify(c.name))
    expect(new Set(slugs).size).toBe(12)
    slugs.forEach((slug) => expect(slug).toMatch(/^[a-z0-9-]+$/))
  })
})
