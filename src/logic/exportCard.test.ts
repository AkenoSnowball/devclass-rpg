import { describe, expect, it } from 'vitest'
import { formatSpellCode, getCardCollectorNumber, getDominantBranch, getTcgTheme } from './exportCard'

describe('exportCard TCG helpers', () => {
  it('escala la intensidad holográfica y paleta metálica según rareza', () => {
    const common = getTcgTheme(0)
    const epic = getTcgTheme(2)
    const legend = getTcgTheme(4)

    expect(common.holoAlpha).toBeLessThan(epic.holoAlpha)
    expect(epic.holoAlpha).toBeLessThan(legend.holoAlpha)
    expect(epic.inner).toBe('#ffd23f')
  })

  it('calcula la rama dominante y el número de colección #XX/12', () => {
    expect(getDominantBranch({ front: 8, back: 6, data: 2, ops: 2 }, ['front', 'back'])).toBe('front')
    expect(getDominantBranch({ front: 5, back: 9, data: 1, ops: 0 }, ['front', 'back'])).toBe('back')
    expect(getCardCollectorNumber('Aprendiz')).toBe('01/12')
    expect(getCardCollectorNumber('Paladín')).toBe('06/12')
    expect(getCardCollectorNumber('Leyenda')).toBe('12/12')
  })

  it('formatea los tokens del conjuro sin espacios sobrantes junto a paréntesis o puntos', () => {
    expect(formatSpellCode(['await', 'sync(', 'api, ui)'])).toBe('await sync(api, ui)')
    expect(formatSpellCode(['render(', '<Arcane />', ')'])).toBe('render(<Arcane />)')
    expect(formatSpellCode(['chart(', 'stream', ').glow()'])).toBe('chart(stream).glow()')
  })
})
