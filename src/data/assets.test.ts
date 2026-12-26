/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest'
import { CLASSES } from './classes'

const slugify = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '-')

const tcgAssets = import.meta.glob('/public/assets/tcg/*.png')
const actionAssets = import.meta.glob('/public/assets/characters-action/*.png')
const manifestationAssets = import.meta.glob('/public/assets/manifestations/*.png')

describe('convención de nombres de assets', () => {
  it('genera 12 slugs únicos en minúsculas y sin tildes', () => {
    const slugs = CLASSES.map((c) => slugify(c.name))
    expect(new Set(slugs).size).toBe(12)
    slugs.forEach((slug) => expect(slug).toMatch(/^[a-z0-9-]+$/))
  })

  it('incluye los 6 assets oficiales del paquete TCG en public/assets/tcg/', () => {
    const expected = [
      '/public/assets/tcg/energy-front.png',
      '/public/assets/tcg/energy-back.png',
      '/public/assets/tcg/energy-data.png',
      '/public/assets/tcg/energy-ops.png',
      '/public/assets/tcg/holo-foil.png',
      '/public/assets/tcg/set-stamp.png',
    ]
    for (const path of expected) {
      expect(tcgAssets[path]).toBeDefined()
    }
  })

  it('incluye los 12 sprites de acción en public/assets/characters-action/', () => {
    const slugs = CLASSES.map((c) => slugify(c.name))
    for (const slug of slugs) {
      expect(actionAssets[`/public/assets/characters-action/${slug}.png`]).toBeDefined()
    }
  })

  it('incluye las 12 manifestaciones Awakening en public/assets/manifestations/', () => {
    const slugs = CLASSES.map((c) => slugify(c.name))
    for (const slug of slugs) {
      expect(manifestationAssets[`/public/assets/manifestations/${slug}.png`]).toBeDefined()
    }
  })
})
