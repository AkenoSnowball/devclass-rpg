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
  glowAlpha: number
}

const RARITY_THEMES: TcgFrameTheme[] = [
  // 0: Común (Acero rúnico)
  { outer: '#64748b', inner: '#94a3b8', highlight: '#e2e8f0', shadow: '#1e293b', glowAlpha: 0.16 },
  // 1: Rara (Zafiro arcano)
  { outer: '#2563eb', inner: '#38bdf8', highlight: '#bae6fd', shadow: '#172554', glowAlpha: 0.28 },
  // 2: Épica (Oro forjado)
  { outer: '#d97706', inner: '#ffd23f', highlight: '#fff1a8', shadow: '#451a03', glowAlpha: 0.38 },
  // 3: Mítica (Amatista astral)
  { outer: '#9333ea', inner: '#e879f9', highlight: '#fae8ff', shadow: '#3b0764', glowAlpha: 0.46 },
  // 4: Legendaria (Prisma estelar)
  { outer: '#e11d48', inner: '#ffd23f', highlight: '#5fe0c0', shadow: '#4c0519', glowAlpha: 0.56 },
]

export function getTcgTheme(tier: number): TcgFrameTheme {
  return RARITY_THEMES[Math.min(4, Math.max(0, tier))]
}

export function getDominantBranch(points: Record<Branch, number>, req: Branch[]): Branch {
  const candidates = req.length > 0 ? req : (['front', 'back', 'data', 'ops'] as Branch[])
  return [...candidates].sort((a, b) => points[b] - points[a])[0] ?? 'front'
}

export function getCardCollectorNumber(heroName: string): string {
  const idx = CLASSES.findIndex((c) => c.name === heroName)
  const num = idx >= 0 ? idx + 1 : 1
  return `${String(num).padStart(2, '0')}/${String(CLASSES.length).padStart(2, '0')}`
}

export function getActionSpritePath(heroName: string): string {
  const slug = heroName.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '-')
  return `/assets/characters-action/${slug}.png`
}

export function formatSpellCode(tokens: readonly string[]): string {
  return tokens
    .join(' ')
    .replace(/\(\s+/g, '(')
    .replace(/\s+\)/g, ')')
    .replace(/\s+\./g, '.')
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
  ctx.save()
  ctx.imageSmoothingEnabled = false
  if (sprite) {
    const size = Math.round(radius * 2)
    ctx.drawImage(sprite, Math.round(cx - radius), Math.round(cy - radius), size, size)
    ctx.restore()
    return
  }
  const p = ORB_PALETTE[branch]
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
  ctx.save()
  ctx.imageSmoothingEnabled = false
  if (sprite) {
    ctx.drawImage(sprite, Math.round(x), Math.round(y), Math.round(size), Math.round(size))
    ctx.restore()
    return
  }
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

function drawPixelCornerOrnament(ctx: CanvasRenderingContext2D, cx: number, cy: number, color: string, highlight: string) {
  ctx.save()
  ctx.fillStyle = '#04141a'
  ctx.fillRect(cx - 15, cy - 15, 30, 30)
  ctx.fillStyle = color
  ctx.fillRect(cx - 11, cy - 11, 22, 22)
  ctx.fillStyle = highlight
  ctx.fillRect(cx - 7, cy - 7, 9, 9)
  ctx.restore()
}

function drawOuterFrameSparks(ctx: CanvasRenderingContext2D, tier: number, theme: TcgFrameTheme) {
  if (tier <= 0) return
  ctx.save()
  const positions = [
    { sx: 540, sy: 22, sz: 8 },
    { sx: 540, sy: 1328, sz: 8 },
    { sx: 22, sy: 340, sz: 7 },
    { sx: 1058, sy: 340, sz: 7 },
    { sx: 22, sy: 980, sz: 7 },
    { sx: 1058, sy: 980, sz: 7 },
    { sx: 810, sy: 22, sz: 6 },
    { sx: 810, sy: 1328, sz: 6 },
  ]
  const count = Math.min(positions.length, 2 + tier * 2)
  for (let i = 0; i < count; i++) {
    const { sx, sy, sz } = positions[i]
    ctx.fillStyle = i % 2 === 0 ? theme.highlight : '#5fe0c0'
    ctx.fillRect(sx - sz, sy - 2, sz * 2 + 4, 4)
    ctx.fillRect(sx - 2, sy - sz, 4, sz * 2 + 4)
  }
  ctx.restore()
}

function drawBehindStarbursts(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  heroColor: string,
  theme: TcgFrameTheme,
  tier: number,
) {
  ctx.save()
  const aura = ctx.createRadialGradient(cx, cy, 24, cx, cy, 285)
  aura.addColorStop(0, `${heroColor}88`)
  aura.addColorStop(0.45, `${theme.highlight}44`)
  aura.addColorStop(0.8, `${heroColor}18`)
  aura.addColorStop(1, 'transparent')
  ctx.fillStyle = aura
  ctx.fillRect(cx - 320, cy - 300, 640, 600)

  const sparks = [
    { dx: -210, dy: -145, sz: 11, col: theme.highlight },
    { dx: 215, dy: -135, sz: 11, col: '#5fe0c0' },
    { dx: -245, dy: 30, sz: 8, col: heroColor },
    { dx: 245, dy: 45, sz: 8, col: theme.highlight },
    { dx: -145, dy: -195, sz: 7, col: '#5fe0c0' },
    { dx: 155, dy: -185, sz: 7, col: heroColor },
    { dx: -175, dy: 130, sz: 7, col: theme.highlight },
    { dx: 180, dy: 120, sz: 7, col: '#5fe0c0' },
  ]
  const visibleCount = Math.min(sparks.length, 4 + tier)
  for (let i = 0; i < visibleCount; i++) {
    const { dx, dy, sz, col } = sparks[i]
    const sx = Math.round(cx + dx)
    const sy = Math.round(cy + dy)
    ctx.fillStyle = '#04141a'
    ctx.fillRect(sx - sz - 2, sy - 4, (sz + 2) * 2 + 4, 8)
    ctx.fillRect(sx - 4, sy - sz - 2, 8, (sz + 2) * 2 + 4)
    ctx.fillStyle = col
    ctx.fillRect(sx - sz, sy - 2, sz * 2 + 4, 4)
    ctx.fillRect(sx - 2, sy - sz, 4, sz * 2 + 4)
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(sx - 2, sy - 2, 4, 4)
  }
  ctx.restore()
}

function drawHeroWithRimLight(
  ctx: CanvasRenderingContext2D,
  sprite: HTMLImageElement,
  x: number,
  y: number,
  size: number,
  rimColor: string,
) {
  const off = document.createElement('canvas')
  off.width = size
  off.height = size
  const ox = off.getContext('2d')!
  ox.imageSmoothingEnabled = false
  ox.drawImage(sprite, 0, 0, size, size)
  ox.globalCompositeOperation = 'source-in'
  ox.fillStyle = rimColor
  ox.fillRect(0, 0, size, size)

  ctx.save()
  ctx.imageSmoothingEnabled = false
  const offsets = [
    { dx: -6, dy: 0 }, { dx: 6, dy: 0 }, { dx: 0, dy: -6 }, { dx: 0, dy: 6 },
    { dx: -4, dy: -4 }, { dx: 4, dy: -4 }, { dx: -4, dy: 4 }, { dx: 4, dy: 4 },
  ]
  ctx.globalAlpha = 0.85
  for (const { dx, dy } of offsets) {
    ctx.drawImage(off, x + dx, y + dy, size, size)
  }
  ctx.globalAlpha = 1
  ctx.drawImage(sprite, x, y, size, size)
  ctx.restore()
}

export async function cardBlob(r: ReturnType<typeof calculate>, _url: string) {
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

  const [scene, idleSprite, actionSprite, emblem, orbFront, orbBack, orbData, orbOps, stampImg] = await Promise.all([
    loadSelector('.card [data-scene]', 900, 560),
    loadSelector('.card [data-sprite]', 520, 520),
    loadOptionalImage(getActionSpritePath(r.hero.name)),
    loadOptionalImage('/assets/brand/emblema.png'),
    loadOptionalImage('/assets/tcg/energy-front.png'),
    loadOptionalImage('/assets/tcg/energy-back.png'),
    loadOptionalImage('/assets/tcg/energy-data.png'),
    loadOptionalImage('/assets/tcg/energy-ops.png'),
    loadOptionalImage('/assets/tcg/set-stamp.png'),
  ])

  const heroSprite = actionSprite ?? idleSprite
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

  // 1. Sangrado completo (full-bleed) sin esquinas blancas
  x.fillStyle = '#04141a'
  x.fillRect(0, 0, 1080, 1350)

  // Marco exterior iridiscente / metálico según rareza
  const frameGrad = x.createLinearGradient(0, 0, 1080, 1350)
  frameGrad.addColorStop(0, theme.highlight)
  frameGrad.addColorStop(0.28, theme.inner)
  frameGrad.addColorStop(0.55, r.hero.color)
  frameGrad.addColorStop(0.8, theme.outer)
  frameGrad.addColorStop(1, theme.shadow)
  x.fillStyle = frameGrad
  roundRect(x, 14, 14, 1052, 1322, 26)
  x.fill()

  x.strokeStyle = '#04141a'
  x.lineWidth = 6
  roundRect(x, 14, 14, 1052, 1322, 26)
  x.stroke()

  // 2. Lienzo interior Full Art (el escenario se extiende de arriba a abajo)
  x.save()
  roundRect(x, 34, 34, 1012, 1282, 18)
  x.clip()

  x.drawImage(scene, 34, 96, 1012, 760)

  x.save()
  x.translate(34, 1316)
  x.scale(1, -1)
  x.drawImage(scene, 0, 0, 1012, 464)
  x.restore()

  const topScrim = x.createLinearGradient(0, 34, 0, 215)
  topScrim.addColorStop(0, 'rgba(4, 16, 24, 0.94)')
  topScrim.addColorStop(0.7, 'rgba(4, 16, 24, 0.72)')
  topScrim.addColorStop(1, 'transparent')
  x.fillStyle = topScrim
  x.fillRect(34, 34, 1012, 185)

  const bottomScrim = x.createLinearGradient(0, 610, 0, 1316)
  bottomScrim.addColorStop(0, 'transparent')
  bottomScrim.addColorStop(0.22, 'rgba(4, 17, 25, 0.80)')
  bottomScrim.addColorStop(0.52, 'rgba(4, 16, 24, 0.93)')
  bottomScrim.addColorStop(1, 'rgba(3, 12, 18, 0.98)')
  x.fillStyle = bottomScrim
  x.fillRect(34, 610, 1012, 706)

  const heroCenterY = actionSprite ? 430 : 418
  drawBehindStarbursts(x, 540, heroCenterY, r.hero.color, theme, tier)

  const spriteSize = 448
  drawHeroWithRimLight(x, heroSprite, Math.round(540 - spriteSize / 2), Math.round(heroCenterY - spriteSize / 2), spriteSize, theme.highlight)

  const starsStr = '★'.repeat(r.stars)
  x.font = '700 34px "Silkscreen", monospace'
  const starsTextW = x.measureText(starsStr).width
  const pillW = Math.round(starsTextW + 44)
  const pillH = 48
  const pillX = Math.round(540 - pillW / 2)
  const pillY = 640

  x.fillStyle = 'rgba(4, 20, 26, 0.92)'
  roundRect(x, pillX, pillY, pillW, pillH, 12)
  x.fill()
  x.strokeStyle = theme.inner
  x.lineWidth = 3
  x.stroke()

  x.textAlign = 'center'
  x.textBaseline = 'middle'
  x.lineWidth = 5
  x.strokeStyle = '#04141a'
  x.strokeText(starsStr, 540, pillY + pillH / 2 + 1)
  x.fillStyle = '#ffd23f'
  x.fillText(starsStr, 540, pillY + pillH / 2 + 1)
  x.restore()

  x.strokeStyle = '#04141a'
  x.lineWidth = 6
  roundRect(x, 34, 34, 1012, 1282, 18)
  x.stroke()
  drawPixelCornerOrnament(x, 34, 34, theme.inner, theme.highlight)
  drawPixelCornerOrnament(x, 1046, 34, theme.inner, theme.highlight)
  drawPixelCornerOrnament(x, 34, 1316, theme.inner, theme.highlight)
  drawPixelCornerOrnament(x, 1046, 1316, theme.inner, theme.highlight)
  drawOuterFrameSparks(x, tier, theme)

  // 3. Cabecera flotante: Clase + Lema a la izquierda | Rareza + Nivel + Orbe a la derecha
  const heroTitle = tClassName(r.hero.name, lang).toUpperCase()
  x.textAlign = 'left'
  x.textBaseline = 'alphabetic'
  x.font = '700 48px "Silkscreen", monospace'
  x.fillStyle = '#04141a'
  x.fillText(heroTitle, 72, 118, 560)
  x.fillStyle = r.hero.color
  x.fillText(heroTitle, 68, 114, 560)

  x.font = '600 19px "JetBrains Mono", monospace'
  x.fillStyle = '#eafff8'
  x.fillText(tClassMotto(r.hero.name, lang), 68, 150, 590)

  const rarityText = tRarity(tier, lang).toUpperCase()
  x.font = '700 16px "Silkscreen", monospace'
  const badgeW = Math.max(138, x.measureText(rarityText).width + 28)
  x.fillStyle = 'rgba(4, 20, 26, 0.92)'
  roundRect(x, 1012 - badgeW, 64, badgeW, 32, 8)
  x.fill()
  x.strokeStyle = theme.inner
  x.lineWidth = 3
  x.stroke()
  x.textAlign = 'center'
  x.textBaseline = 'middle'
  x.fillStyle = theme.highlight
  x.fillText(rarityText, 1012 - badgeW / 2, 81)

  drawEnergyOrb(x, dominant, 988, 130, 24, orbSprites[dominant])
  x.textAlign = 'right'
  x.textBaseline = 'alphabetic'
  const lvlNum = String(r.level)
  x.font = '700 38px "Silkscreen", monospace'
  const lvlNumW = x.measureText(lvlNum).width
  x.fillStyle = '#04141a'
  x.fillText(lvlNum, 954, 146)
  x.fillStyle = '#eafff8'
  x.fillText(lvlNum, 950, 142)
  x.font = '700 20px "Silkscreen", monospace'
  x.fillStyle = '#ffd23f'
  x.fillText(t.lvlShort.toUpperCase(), 950 - lvlNumW - 8, 142)

  // 4. Habilidad Firma translúcida flotando sobre el escenario extendido
  const spell = getClassSpell(r.hero.name)
  const spellName = (lang === 'en' ? spell.nameEn : spell.nameEs).toUpperCase()
  const spellCode = formatSpellCode(spell.tokens)
  const sigY = 712

  x.fillStyle = 'rgba(4, 18, 26, 0.72)'
  roundRect(x, 68, sigY, 944, 122, 14)
  x.fill()
  x.strokeStyle = `${r.hero.color}aa`
  x.lineWidth = 3
  x.stroke()

  x.fillStyle = r.hero.color
  roundRect(x, 68, sigY, 12, 122, 6)
  x.fill()

  const costBranches: Branch[] = r.hero.req.length > 0 ? r.hero.req.slice(0, 2) : [dominant]
  costBranches.forEach((b, idx) => {
    drawEnergyOrb(x, b, 114 + idx * 42, sigY + 61, 18, orbSprites[b])
  })

  const codeStartX = 114 + costBranches.length * 42 + 14
  x.textAlign = 'left'
  x.textBaseline = 'alphabetic'
  x.font = '700 13px "JetBrains Mono", monospace'
  x.fillStyle = '#5fe0c0bb'
  x.fillText(lang === 'en' ? '// SIGNATURE_ABILITY' : '// HABILIDAD_FIRMA', codeStartX, sigY + 31)

  x.font = '700 23px "Silkscreen", monospace'
  x.fillStyle = '#ffd23f'
  x.fillText(spellName, codeStartX, sigY + 64, 580)

  x.font = '600 20px "JetBrains Mono", monospace'
  x.fillStyle = '#5fe0c0'
  x.fillText(`> ${spellCode}`, codeStartX, sigY + 99, 600)

  const spellPower = 20 + r.level * 5
  x.textAlign = 'right'
  x.font = '700 13px "Silkscreen", monospace'
  x.fillStyle = '#9fe3d2'
  x.fillText('PWR', 984, sigY + 37)
  x.font = '700 36px "Silkscreen", monospace'
  x.fillStyle = '#eafff8'
  x.fillText(`${spellPower}`, 984, sigY + 82)

  // 5. Atributos compactados flotando sobre el escenario (padding vertical equilibrado)
  const statsY = sigY + 140
  x.fillStyle = 'rgba(4, 18, 26, 0.74)'
  roundRect(x, 68, statsY, 944, 248, 16)
  x.fill()
  x.strokeStyle = 'rgba(95, 224, 192, 0.35)'
  x.lineWidth = 3
  x.stroke()

  const branches = Object.keys(BRANCHES) as Branch[]
  branches.forEach((b, idx) => {
    const col = idx % 2
    const row = Math.floor(idx / 2)
    const bx = 98 + col * 456
    const by = statsY + 44 + row * 108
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

    x.fillStyle = 'rgba(15, 38, 48, 0.92)'
    roundRect(x, bx, by + 14, bw, 24, 7)
    x.fill()
    x.strokeStyle = 'rgba(201, 232, 224, 0.32)'
    x.lineWidth = 1.5
    x.stroke()

    if (pct > 0) {
      const fillW = Math.max(20, Math.round(bw * pct))
      x.fillStyle = BRANCHES[b].color
      roundRect(x, bx, by + 14, fillW, 24, 7)
      x.fill()

      x.fillStyle = 'rgba(255, 255, 255, 0.34)'
      x.fillRect(bx + 4, by + 17, Math.max(8, fillW - 8), 5)
    }
  })

  // 6. Pie limpio de marca (Emblema </> + DEVCLASS RPG + índice 06/12 + Sello S1)
  const footerY = 1268
  x.imageSmoothingEnabled = false
  if (emblem) {
    x.drawImage(emblem, 68, footerY - 26, 38, 38)
  }
  x.textAlign = 'left'
  x.textBaseline = 'middle'
  x.font = '700 22px "Silkscreen", monospace'
  x.fillStyle = '#ffd23f'
  x.fillText('DEVCLASS RPG', emblem ? 118 : 68, footerY - 6)

  const collectorNum = getCardCollectorNumber(r.hero.name)
  x.textAlign = 'right'
  x.font = '700 20px "Silkscreen", monospace'
  x.fillStyle = '#9fe3d2'
  x.fillText(collectorNum, 962, footerY - 6)
  drawSetStamp(x, 974, footerY - 25, 38, stampImg)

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
