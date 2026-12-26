import { describe, expect, it } from 'vitest'
import {
  formatSpellCode,
  getActionSpritePath,
  getCardCollectorNumber,
  getDominantBranch,
  getManifestationPath,
  getTcgTheme,
} from './exportCard'

describe('exportCard v2.5 & Awakening helpers', () => {
  it('escala el resplandor periférico y paleta iridiscente según rareza', () => {
    const common = getTcgTheme(0)
    const epic = getTcgTheme(2)
    const legend = getTcgTheme(4)
    expect(common.glowAlpha).toBeLessThan(epic.glowAlpha)
    expect(epic.glowAlpha).toBeLessThan(legend.glowAlpha)
    expect(epic.inner).toBe('#ffd23f')
  })

  it('calcula rama dominante, índice de grimorio y rutas de action sprite y manifestation', () => {
    expect(getDominantBranch({ front: 8, back: 6, data: 2, ops: 2 }, ['front', 'back'])).toBe('front')
    expect(getDominantBranch({ front: 5, back: 9, data: 1, ops: 0 }, ['front', 'back'])).toBe('back')
    expect(getCardCollectorNumber('Aprendiz')).toBe('01/12')
    expect(getCardCollectorNumber('Paladín')).toBe('06/12')
    expect(getCardCollectorNumber('Leyenda')).toBe('12/12')
    expect(getActionSpritePath('Paladín')).toBe('/assets/characters-action/paladin.png')
    expect(getManifestationPath('Paladín')).toBe('/assets/manifestations/paladin.png')
    expect(getManifestationPath('Caballero Arcano')).toBe('/assets/manifestations/caballero-arcano.png')
  })

  it('formatea los tokens de habilidad firma sin espacios sobrantes', () => {
    expect(formatSpellCode(['await', 'sync(', 'api, ui)'])).toBe('await sync(api, ui)')
    expect(formatSpellCode(['render(', '', ')'])).toBe('render()')
    expect(formatSpellCode(['chart(', 'stream', ').glow()'])).toBe('chart(stream).glow()')
  })
})
