import { CLASSES } from '../data/classes'
import { BRANCHES, maxPoints } from '../data/skills'
import { getClassSpell } from '../data/spells'
import type { Branch } from '../types/rpg.types'
import type { calculate } from './classCalculator'
import { getLang, tBranchStat, tClassMotto, tClassName, tRarity, UI } from './i18n'

export interface TcgFrameTheme {
  outer: string
  inner: string
  highlight: string
  shadow: string
  holoAlpha: number
}

const RARITY_THEMES: TcgFrameTheme[] = [
  // 0: Común (Acero / Plata)
  { outer: '#8fa4b0', inner: '#c8d6de', highlight: '#eef6fa', shadow: '#3c4c57', holoAlpha: 0.05 },
  // 1: Rara (Cobalto)
  { outer: '#3b82f6', inner: '#7dd3fc', highlight: '#e0f2fe', shadow: '#1e3a8a', holoAlpha: 0.14 },
  // 2: Épica (Oro clásico)
  { outer: '#e5a91a', inner: '#ffd23f', highlight: '#fff3b0', shadow: '#7c4d00', holoAlpha: 0.22 },
  // 3: Mítica (Amatista)
  { outer: '#a855f7', inner: '#e879f9', highlight: '#fae8ff', shadow: '#581c87', holoAlpha: 0.3 },
  // 4: Legendaria (Prisma)
  { outer: '#f43f5e', inner: '#ffd23f', highlight: '#5fe0c0', shadow: '#6b21a8', holoAlpha: 0.38 },
]

export function getTcgTheme(tier: number): TcgFrameTheme {
  return RARITY_THEMES[Math.min(4, Math.max(0, tier))]
}

export function getDominantBranch(points: Record<Branch, number>, req: Branch[]): Branch {
  const candidates = req.length > 0 ? req : (['front', 'back', 'data', 'ops'] as Branch[])
  return [...candidates].sort((a, b) => points[b] - points[a])[0] ?? 'front'
}

export function formatSpellCode(tokens: readonly string[]): string {
  return tokens
    .join(" ")
    .replace(/\(\s+/g, "(")
    .replace(/\s+\)/g, ")")
    .replace(/\s+\./g, ".")
}

export function getCardCollectorNumber(heroName: string): string {
  const idx = CLASSES.findIndex((c) => c.name === heroName)
  const num = idx >= 0 ? idx + 1 : 1
  return `${String(num).padStart(2, '0')}/${String(CLASSES.length).padStart(2, '0')}`
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

const ORB_PALETTE: Record<Branch, { base: string; light: string; dark: string; glyph: string }> = {
  front: { base: '#ff7ac8', light: '#ffcce9', dark: '#8f2462', glyph: '✦' },
  back: { base: '#ff6b4a', light: '#ffc8ba', dark: '#8f2410', glyph: '▲' },
  data: { base: '#6cc8ff', light: '#d4efff', dark: '#1a5c8a', glyph: '◆' },
  ops: { base: '#9dff6b', light: '#e2ffd4', dark: '#357a14', glyph: '⚡' },
}

function drawEnergyOrb(
  ctx: CanvasRenderingContext2D,
  branch: Branch,
  cx: number,
  cy: number,
  radius: number,
  sprite: HTMLImageElement | null,
) {
  if (sprite) {
    ctx.drawImage(sprite, Math.round(cx - radius), Math.round(cy - radius), radius * 2, radius * 2)
    return
  }
  const p = ORB_PALETTE[branch]
  ctx.save()
  ctx.beginPath()
  ctx.arc(cx, cy, radius, 0, Math.PI * 2)
  ctx.fillStyle = '#04141a'
  ctx.fill()

  const grad = ctx.createRadialGradient(cx - radius * 0.3, cy - radius * 0.35, 2, cx, cy, radius - 3)
  grad.addColorStop(0, p.light)
  grad.addColorStop(0.55, p.base)
  grad.addColorStop(1, p.dark)
  ctx.beginPath()
  ctx.arc(cx, cy, radius - 3, 0, Math.PI * 2)
  ctx.fillStyle = grad
  ctx.fill()

  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#04141a'
  ctx.font = `700 ${Math.round(radius * 1.15)}px "Silkscreen", monospace`
  ctx.fillText(p.glyph, cx, cy + 1)
  ctx.restore()
}

function drawSetStamp(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, sprite: HTMLImageElement | null) {
  if (sprite) {
    ctx.drawImage(sprite, x, y, size, size)
    return
  }
  ctx.save()
  roundRect(ctx, x, y, size, size, 8)
  ctx.fillStyle = '#ffd23f'
  ctx.fill()
  ctx.lineWidth = 3
  ctx.strokeStyle = '#04141a'
  ctx.stroke()

  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#04141a'
  ctx.font = `700 ${Math.round(size * 0.44)}px "Silkscreen", monospace`
  ctx.fillText('S1', x + size / 2, y + size / 2 + 1)
  ctx.restore()
}

function drawHoloFinish(
  ctx: CanvasRenderingContext2D,
  theme: TcgFrameTheme,
  holoImg: HTMLImageElement | null,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  if (theme.holoAlpha <= 0) return
  ctx.save()
  roundRect(ctx, x, y, w, h, 18)
  ctx.clip()
  ctx.globalCompositeOperation = 'screen'

  const beam = ctx.createLinearGradient(x, y, x + w, y + h)
  beam.addColorStop(0, 'transparent')
  beam.addColorStop(0.28, `rgba(255, 243, 176, ${theme.holoAlpha})`)
  beam.addColorStop(0.5, `rgba(95, 224, 192, ${theme.holoAlpha * 1.1})`)
  beam.addColorStop(0.72, `rgba(255, 122, 200, ${theme.holoAlpha * 0.9})`)
  beam.addColorStop(1, 'transparent')
  ctx.fillStyle = beam
  ctx.fillRect(x, y, w, h)

  if (holoImg) {
    const pattern = ctx.createPattern(holoImg, 'repeat')
    if (pattern) {
      ctx.globalAlpha = Math.min(0.65, theme.holoAlpha * 1.8)
      ctx.fillStyle = pattern
      ctx.fillRect(x, y, w, h)
    }
  } else {
    ctx.fillStyle = `rgba(255, 241, 168, ${Math.min(0.55, theme.holoAlpha * 1.6)})`
    const sparks: [number, number, number][] = [
      [0.14, 0.2, 6], [0.84, 0.16, 8], [0.24, 0.78, 6], [0.78, 0.72, 8],
      [0.5, 0.14, 6], [0.12, 0.52, 6], [0.88, 0.48, 6], [0.64, 0.84, 6],
    ]
    for (const [rx, ry, sz] of sparks) {
      const sx = Math.round(x + w * rx)
      const sy = Math.round(y + h * ry)
      ctx.fillRect(sx - sz, sy - 2, sz * 2 + 4, 4)
      ctx.fillRect(sx - 2, sy - sz, 4, sz * 2 + 4)
    }
  }

  ctx.restore()
}

export async function cardBlob(r: ReturnType<typeof calculate>, url: string) {
  const lang = getLang()
  const t = UI[lang]

  const loadSelector = async (selector: string, width: number, height: number) => {
    const el = document.querySelector(selector)!
    const img = new Image()
    if (el instanceof HTMLImageElement) {
      img.src = el.currentSrc || el.src
    } else {
      const svg = el.cloneNode(true) as SVGElement
      svg.setAttribute('width', String(width))
      svg.setAttribute('height', String(height))
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg))
    }
    await img.decode()
    return img
  }

  const loadOptionalImage = async (src: string) => {
    try {
      const img = new Image()
      img.src = src
      await img.decode()
      return img
    } catch {
      return null
    }
  }

  const [scene, sprite, emblem, orbFront, orbBack, orbData, orbOps, holoImg, stampImg] = await Promise.all([
    loadSelector('.card [data-scene]', 900, 560),
    loadSelector('.card [data-sprite]', 520, 520),
    loadOptionalImage('/assets/brand/emblema.png'),
    loadOptionalImage('/assets/tcg/energy-front.png'),
    loadOptionalImage('/assets/tcg/energy-back.png'),
    loadOptionalImage('/assets/tcg/energy-data.png'),
    loadOptionalImage('/assets/tcg/energy-ops.png'),
    loadOptionalImage('/assets/tcg/holo-foil.png'),
    loadOptionalImage('/assets/tcg/set-stamp.png'),
  ])

  const orbSprites: Record<Branch, HTMLImageElement | null> = {
    front: orbFront,
    back: orbBack,
    data: orbData,
    ops: orbOps,
  }

  await Promise.allSettled([
    document.fonts.load('700 48px "Silkscreen"'),
    document.fonts.load('600 24px "JetBrains Mono"'),
  ])

  const tier = Math.min(4, r.hero.req.length)
  const theme = getTcgTheme(tier)
  const dominant = getDominantBranch(r.points, r.hero.req)

  const c = document.createElement('canvas')
  c.width = 1080
  c.height = 1350
  const x = c.getContext('2d')!
  x.imageSmoothingEnabled = false

  // 1. Cuerpo base y borde metálico TCG según rareza
  const shellGrad = x.createLinearGradient(0, 0, 1080, 1350)
  shellGrad.addColorStop(0, theme.highlight)
  shellGrad.addColorStop(0.35, theme.inner)
  shellGrad.addColorStop(0.7, theme.outer)
  shellGrad.addColorStop(1, theme.shadow)
  x.fillStyle = shellGrad
  roundRect(x, 0, 0, 1080, 1350, 36)
  x.fill()

  x.strokeStyle = '#04141a'
  x.lineWidth = 10
  roundRect(x, 5, 5, 1070, 1340, 34)
  x.stroke()

  // Lámina interior de carta con textura sutil
  const cardBg = x.createLinearGradient(0, 36, 0, 1314)
  cardBg.addColorStop(0, '#09232e')
  cardBg.addColorStop(0.45, '#0d363d')
  cardBg.addColorStop(1, '#06161f')
  x.fillStyle = cardBg
  roundRect(x, 34, 34, 1012, 1282, 24)
  x.fill()

  x.fillStyle = 'rgba(255, 255, 255, 0.025)'
  for (let py = 44; py < 1308; py += 8) {
    x.fillRect(42, py, 996, 2)
  }

  x.strokeStyle = '#04141a'
  x.lineWidth = 6
  roundRect(x, 34, 34, 1012, 1282, 24)
  x.stroke()

  // 2. Cabecera estilo Pokémon TCG: Rareza + Clase a la izquierda | NV estilo HP + Orbe a la derecha
  const rarityText = tRarity(tier, lang).toUpperCase()
  x.font = '700 18px "Silkscreen", monospace'
  const stageW = Math.max(152, x.measureText(rarityText).width + 32)
  x.fillStyle = theme.inner
  roundRect(x, 66, 56, stageW, 34, 9)
  x.fill()
  x.strokeStyle = '#04141a'
  x.lineWidth = 3
  x.stroke()
  x.textAlign = 'center'
  x.textBaseline = 'middle'
  x.fillStyle = '#04141a'
  x.fillText(rarityText, 66 + stageW / 2, 74)

  const heroTitle = tClassName(r.hero.name, lang).toUpperCase()
  x.textAlign = 'left'
  x.textBaseline = 'alphabetic'
  x.font = '700 44px "Silkscreen", monospace'
  x.fillStyle = '#04141a'
  x.fillText(heroTitle, 70, 146, 610)
  x.fillStyle = '#f8fffc'
  x.fillText(heroTitle, 66, 142, 610)

  drawEnergyOrb(x, dominant, 982, 124, 28, orbSprites[dominant])
  x.textAlign = 'right'
  x.font = '700 22px "Silkscreen", monospace'
  x.fillStyle = '#ffd23f'
  const lvlNum = String(r.level)
  x.font = '700 44px "Silkscreen", monospace'
  const numW = x.measureText(lvlNum).width
  x.fillStyle = '#04141a'
  x.fillText(lvlNum, 944, 146)
  x.fillStyle = '#ff6b4a'
  x.fillText(lvlNum, 940, 142)
  x.font = '700 22px "Silkscreen", monospace'
  x.fillStyle = '#ffd23f'
  x.fillText(t.lvlShort.toUpperCase(), 940 - numW - 10, 142)

  // 3. Marco de Arte Metálico + Escenario + Sprite
  const frameX = 68
  const frameY = 166
  const frameW = 944
  const frameH = 472

  const artBevel = x.createLinearGradient(frameX, frameY, frameX + frameW, frameY + frameH)
  artBevel.addColorStop(0, theme.highlight)
  artBevel.addColorStop(0.5, theme.outer)
  artBevel.addColorStop(1, theme.shadow)
  x.fillStyle = artBevel
  roundRect(x, frameX - 10, frameY - 10, frameW + 20, frameH + 20, 18)
  x.fill()
  x.strokeStyle = '#04141a'
  x.lineWidth = 5
  x.stroke()

  x.save()
  roundRect(x, frameX, frameY, frameW, frameH, 12)
  x.clip()
  x.drawImage(scene, frameX, frameY, frameW, frameH)

  const heroGlow = x.createRadialGradient(540, frameY + 245, 24, 540, frameY + 245, 250)
  heroGlow.addColorStop(0, `${r.hero.color}55`)
  heroGlow.addColorStop(1, 'transparent')
  x.fillStyle = heroGlow
  x.fillRect(frameX, frameY, frameW, frameH)

  x.drawImage(sprite, 336, frameY + 34, 408, 408)
  x.restore()

  drawHoloFinish(x, theme, holoImg, frameX, frameY, frameW, frameH)
  x.strokeStyle = '#04141a'
  x.lineWidth = 4
  roundRect(x, frameX, frameY, frameW, frameH, 12)
  x.stroke()

  // 4. Barra tipo Pokédex pegada debajo del arte (Estrellas + Lema)
  const dexY = frameY + frameH + 14
  const dexGrad = x.createLinearGradient(68, dexY, 1012, dexY)
  dexGrad.addColorStop(0, theme.shadow)
  dexGrad.addColorStop(0.5, theme.outer)
  dexGrad.addColorStop(1, theme.shadow)
  x.fillStyle = dexGrad
  roundRect(x, 68, dexY, 944, 52, 10)
  x.fill()
  x.strokeStyle = '#04141a'
  x.lineWidth = 4
  x.stroke()

  x.textAlign = 'left'
  x.textBaseline = 'middle'
  x.font = '700 22px "Silkscreen", monospace'
  const starsStr = '★'.repeat(r.stars)
  x.lineWidth = 4
  x.strokeStyle = '#04141a'
  x.strokeText(starsStr, 88, dexY + 27)
  x.fillStyle = '#fff3b0'
  x.fillText(starsStr, 88, dexY + 27)
  const starsW = x.measureText(starsStr).width

  x.font = '600 19px "JetBrains Mono", monospace'
  x.fillStyle = '#04141a'
  x.fillText(tClassMotto(r.hero.name, lang), 88 + starsW + 18, dexY + 27, 904 - starsW)

  // 5. Bloque de Ataque / Conjuro Principal estilo TCG
  const spell = getClassSpell(r.hero.name)
  const spellName = (lang === 'en' ? spell.nameEn : spell.nameEs).toUpperCase()
  const spellCode = formatSpellCode(spell.tokens)
  const spellY = dexY + 72

  x.fillStyle = 'rgba(4, 20, 26, 0.72)'
  roundRect(x, 68, spellY, 944, 114, 14)
  x.fill()
  x.strokeStyle = `${theme.inner}88`
  x.lineWidth = 3
  x.stroke()

  const costBranches: Branch[] = r.hero.req.length > 0 ? r.hero.req.slice(0, 2) : [dominant]
  costBranches.forEach((b, idx) => {
    drawEnergyOrb(x, b, 112 + idx * 44, spellY + 57, 18, orbSprites[b])
  })

  const textStartX = 112 + costBranches.length * 44 + 14
  x.textAlign = 'left'
  x.textBaseline = 'alphabetic'
  x.font = '700 23px "Silkscreen", monospace'
  x.fillStyle = '#ffd23f'
  x.fillText(spellName, textStartX, spellY + 48, 560)

  x.font = '600 19px "JetBrains Mono", monospace'
  x.fillStyle = '#5fe0c0'
  x.fillText(spellCode, textStartX, spellY + 84, 580)

  const spellPower = 20 + r.level * 5
  x.textAlign = 'right'
  x.font = '700 34px "Silkscreen", monospace'
  x.fillStyle = '#eafff8'
  x.fillText(`${spellPower}`, 986, spellY + 68)

  // 6. Panel de las 4 estadísticas con iconos de energía (2x2)
  const statsY = spellY + 130
  x.fillStyle = 'rgba(4, 20, 26, 0.76)'
  roundRect(x, 68, statsY, 944, 306, 16)
  x.fill()
  x.strokeStyle = '#5fe0c044'
  x.lineWidth = 3
  x.stroke()

  const branches = Object.keys(BRANCHES) as Branch[]
  branches.forEach((b, idx) => {
    const col = idx % 2
    const row = Math.floor(idx / 2)
    const bx = 98 + col * 456
    const by = statsY + 52 + row * 136
    const bw = 424
    const cur = r.points[b]
    const max = maxPoints(b)
    const pct = Math.max(0, Math.min(1, cur / max))

    drawEnergyOrb(x, b, bx + 14, by - 7, 14, orbSprites[b])
    x.textAlign = 'left'
    x.textBaseline = 'alphabetic'
    x.fillStyle = '#eafff8'
    x.font = '700 20px "Silkscreen", monospace'
    x.fillText(tBranchStat(b, lang), bx + 36, by)

    x.textAlign = 'right'
    x.fillStyle = BRANCHES[b].color
    x.font = '700 20px "JetBrains Mono", monospace'
    x.fillText(`${cur}/${max}`, bx + bw, by)

    x.fillStyle = '#020b0f'
    roundRect(x, bx, by + 16, bw, 26, 8)
    x.fill()

    if (pct > 0) {
      const fillW = Math.max(20, Math.round(bw * pct))
      x.fillStyle = BRANCHES[b].color
      roundRect(x, bx, by + 16, fillW, 26, 8)
      x.fill()

      x.fillStyle = 'rgba(255, 255, 255, 0.24)'
      x.fillRect(bx + 4, by + 19, Math.max(8, fillW - 8), 5)
    }
  })

  // 7. Pie de colección TCG: Emblema + URL de serie + Sello S1 + #XX/12
  const footerY = 1262
  if (emblem) {
    x.drawImage(emblem, 68, footerY - 26, 36, 36)
  }
  const cleanUrl = url.replace(/^https?:\/\//, '').split('#')[0]
  x.textAlign = 'left'
  x.textBaseline = 'middle'
  x.fillStyle = '#9fe3d2'
  x.font = '600 17px "JetBrains Mono", monospace'
  x.fillText(cleanUrl, emblem ? 114 : 68, footerY - 7, 720)

  const collectorNum = getCardCollectorNumber(r.hero.name)
  x.textAlign = 'right'
  x.font = '700 18px "Silkscreen", monospace'
  x.fillStyle = '#ffd23f'
  x.fillText(collectorNum, 962, footerY - 7)
  drawSetStamp(x, 974, footerY - 25, 36, stampImg)

  const slug = r.hero.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '-')
  const blob = await new Promise<Blob>((ok, fail) => c.toBlob((b) => (b ? ok(b) : fail(new Error('canvas'))), 'image/png'))
  return new File([blob], ['devclass-', slug, '.png'].join(''), { type: 'image/png' })
}

export function download(file: File) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(file)
  a.download = file.name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
