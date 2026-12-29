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

const slugifyHero = (heroName: string) =>
  heroName.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '-')

export function getActionSpritePath(heroName: string): string {
  return `/assets/characters-action/${slugifyHero(heroName)}.png`
}

export function getManifestationPath(heroName: string): string {
  return `/assets/manifestations/${slugifyHero(heroName)}.png`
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
  ctx.fillRect(cx - 16, cy - 16, 32, 32)
  ctx.fillStyle = color
  ctx.fillRect(cx - 12, cy - 12, 24, 24)
  ctx.fillStyle = highlight
  ctx.fillRect(cx - 8, cy - 8, 8, 8)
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
    { sx: 270, sy: 22, sz: 6 },
    { sx: 810, sy: 22, sz: 6 },
    { sx: 270, sy: 1328, sz: 6 },
    { sx: 810, sy: 1328, sz: 6 },
  ]
  const count = Math.min(positions.length, 2 + tier * 2)
  for (let i = 0; i < count; i++) {
    const { sx, sy, sz } = positions[i]
    ctx.fillStyle = '#04141a'
    ctx.fillRect(sx - sz - 2, sy - 4, (sz + 2) * 2 + 4, 8)
    ctx.fillRect(sx - 4, sy - sz - 2, 8, (sz + 2) * 2 + 4)
    ctx.fillStyle = i % 2 === 0 ? theme.highlight : '#5fe0c0'
    ctx.fillRect(sx - sz, sy - 2, sz * 2 + 4, 4)
    ctx.fillRect(sx - 2, sy - sz, 4, sz * 2 + 4)
  }
  ctx.restore()
}

function drawCrispManifestation(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  lvlTier: "low" | "mid" | "high" = "mid",
) {
  ctx.save()
  ctx.imageSmoothingEnabled = false
  ctx.filter = lvlTier === "low" ? "blur(1.2px) brightness(92%) saturate(108%)" : lvlTier === "mid" ? "blur(1.2px) saturate(118%) contrast(106%)" : "blur(1.1px) brightness(103%) saturate(122%) contrast(108%)"
  ctx.drawImage(img, dx - 6, dy - 6, dw + 12, dh + 12)
  ctx.filter = "none"
  ctx.restore()
}

function drawBehindStarbursts(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  heroColor: string,
  theme: TcgFrameTheme,
  tier: number,
  compact = false,
  lvlTier: "low" | "mid" | "high" = "mid",
) {
  ctx.save()

  const radius = compact ? 235 : 325
  const darkBackdrop = ctx.createRadialGradient(cx, cy - 6, 30, cx, cy - 6, radius)
  darkBackdrop.addColorStop(0, compact ? 'rgba(3, 11, 18, 0.72)' : 'rgba(3, 11, 18, 0.88)')
  darkBackdrop.addColorStop(0.58, compact ? 'rgba(4, 15, 24, 0.35)' : 'rgba(4, 15, 24, 0.62)')
  darkBackdrop.addColorStop(1, 'transparent')
  ctx.fillStyle = darkBackdrop
  ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2)

  const aura = ctx.createRadialGradient(cx, cy, 18, cx, cy, compact ? 165 : 195)
  aura.addColorStop(0, `${heroColor}66`)
  aura.addColorStop(0.55, `${heroColor}26`)
  aura.addColorStop(1, 'transparent')
  ctx.fillStyle = aura
  ctx.fillRect(cx - 210, cy - 210, 420, 420)

  const scale = compact ? 0.78 : 1
  const sparks = [
    { dx: -216, dy: -148, sz: 10, col: theme.highlight },
    { dx: 220, dy: -140, sz: 10, col: '#5fe0c0' },
    { dx: -248, dy: 28, sz: 8, col: heroColor },
    { dx: 248, dy: 42, sz: 8, col: theme.highlight },
    { dx: -148, dy: -196, sz: 6, col: '#5fe0c0' },
    { dx: 156, dy: -188, sz: 6, col: heroColor },
    { dx: -176, dy: 128, sz: 6, col: theme.highlight },
    { dx: 182, dy: 118, sz: 6, col: '#5fe0c0' },
  ]
  const baseCount = lvlTier === "low" ? 3 : lvlTier === "mid" ? 4 + tier : sparks.length
  const visibleCount = Math.min(sparks.length, baseCount)
  for (let i = 0; i < visibleCount; i++) {
    const { dx, dy, sz, col } = sparks[i]
    const sx = Math.round(cx + dx * scale)
    const sy = Math.round(cy + dy * scale)
    ctx.save()
    const sparkHalo = ctx.createRadialGradient(sx, sy, 1, sx, sy, sz * 2.4)
    sparkHalo.addColorStop(0, col)
    sparkHalo.addColorStop(0.5, `${heroColor}55`)
    sparkHalo.addColorStop(1, 'transparent')
    ctx.fillStyle = sparkHalo
    ctx.fillRect(sx - sz * 2.5, sy - sz * 2.5, sz * 5, sz * 5)
    ctx.restore()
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
    { dx: -6, dy: 0 },
    { dx: 6, dy: 0 },
    { dx: 0, dy: -6 },
    { dx: 0, dy: 6 },
    { dx: -4, dy: -4 },
    { dx: 4, dy: -4 },
    { dx: -4, dy: 4 },
    { dx: 4, dy: 4 },
  ]
  ctx.globalAlpha = 0.88
  for (const { dx, dy } of offsets) {
    ctx.drawImage(off, x + dx, y + dy, size, size)
  }
  ctx.globalAlpha = 1
  ctx.shadowColor = rimColor
  ctx.shadowBlur = 24
  ctx.shadowOffsetX = 0
  ctx.shadowOffsetY = 0
  ctx.drawImage(sprite, x, y, size, size)
  ctx.shadowColor = 'rgba(0, 0, 0, 0.85)'
  ctx.shadowBlur = 12
  ctx.shadowOffsetX = 0
  ctx.shadowOffsetY = 6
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

  const [scene, idleSprite, actionSprite, manifestation, emblem, orbFront, orbBack, orbData, orbOps, stampImg] =
    await Promise.all([
      loadSelector('.card [data-scene]', 900, 560),
      loadSelector('.card [data-sprite]', 520, 520),
      loadOptionalImage(getActionSpritePath(r.hero.name)),
      loadOptionalImage(getManifestationPath(r.hero.name)),
      loadOptionalImage('/assets/brand/emblema.png'),
      loadOptionalImage('/assets/tcg/energy-front.png'),
      loadOptionalImage('/assets/tcg/energy-back.png'),
      loadOptionalImage('/assets/tcg/energy-data.png'),
      loadOptionalImage('/assets/tcg/energy-ops.png'),
      loadOptionalImage('/assets/tcg/set-stamp.png'),
    ])

  const heroSprite = actionSprite ?? idleSprite
  const isAwakening = Boolean(manifestation)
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
  const lvlTier: "low" | "mid" | "high" = r.level >= 5 ? "high" : r.level >= 3 ? "mid" : "low"

  const c = document.createElement('canvas')
  c.width = 1080
  c.height = 1350
  const x = c.getContext('2d')!
  x.imageSmoothingEnabled = false

  x.fillStyle = '#04141a'
  x.fillRect(0, 0, 1080, 1350)

  x.save()
  if (lvlTier === "mid") {
    x.shadowColor = "rgba(255, 210, 115, 0.36)"
    x.shadowBlur = 16
  } else if (lvlTier === "high") {
    x.shadowColor = "rgba(255, 210, 63, 0.52)"
    x.shadowBlur = 24
  }
  const frameGrad = x.createLinearGradient(0, 0, 1080, 1350)
  if (lvlTier === "low") {
    frameGrad.addColorStop(0, "#cbb682")
    frameGrad.addColorStop(0.35, "#9c8554")
    frameGrad.addColorStop(0.7, r.hero.color)
    frameGrad.addColorStop(1, "#3b3222")
  } else if (lvlTier === "mid") {
    frameGrad.addColorStop(0, "#ffe49e")
    frameGrad.addColorStop(0.3, "#d9a74a")
    frameGrad.addColorStop(0.65, r.hero.color)
    frameGrad.addColorStop(1, theme.shadow)
  } else {
    frameGrad.addColorStop(0, "#fff3b8")
    frameGrad.addColorStop(0.22, "#ffd23f")
    frameGrad.addColorStop(0.48, "#f59e0b")
    frameGrad.addColorStop(0.74, r.hero.color)
    frameGrad.addColorStop(1, "#78350f")
  }
  x.fillStyle = frameGrad
  roundRect(x, 14, 14, 1052, 1322, 26)
  x.fill()
  x.restore()

  x.strokeStyle = lvlTier === "high" ? "rgba(255, 241, 168, 0.85)" : lvlTier === "mid" ? "rgba(255, 210, 115, 0.55)" : "rgba(203, 182, 130, 0.4)"
  x.lineWidth = 3
  roundRect(x, 22, 22, 1036, 1306, 22)
  x.stroke()

  x.strokeStyle = '#04141a'
  x.lineWidth = 6
  roundRect(x, 14, 14, 1052, 1322, 26)
  x.stroke()

  x.save()
  roundRect(x, 34, 34, 1012, 1282, 18)
  x.clip()

  x.fillStyle = '#04141a'
  x.fillRect(34, 34, 1012, 1282)

  if (manifestation) {
    drawCrispManifestation(x, manifestation, 60, 35, 960, 1280, lvlTier)

    const leftFade = x.createLinearGradient(34, 0, 88, 0)
    leftFade.addColorStop(0, '#04141a')
    leftFade.addColorStop(1, 'transparent')
    x.fillStyle = leftFade
    x.fillRect(34, 34, 54, 1282)

    const rightFade = x.createLinearGradient(992, 0, 1046, 0)
    rightFade.addColorStop(0, 'transparent')
    rightFade.addColorStop(1, '#04141a')
    x.fillStyle = rightFade
    x.fillRect(992, 34, 54, 1282)

    const starsBlendFade = x.createLinearGradient(0, 440, 0, 745)
    starsBlendFade.addColorStop(0, 'transparent')
    starsBlendFade.addColorStop(0.55, 'rgba(4, 20, 26, 0.72)')
    starsBlendFade.addColorStop(1, '#04141a')
    x.fillStyle = starsBlendFade
    x.fillRect(34, 440, 1012, 305)
  } else {
    x.drawImage(scene, 34, 96, 1012, 760)
    x.save()
    x.translate(34, 1316)
    x.scale(1, -1)
    x.drawImage(scene, 0, 0, 1012, 464)
    x.restore()
  }

  const topScrim = x.createLinearGradient(0, 34, 0, 226)
  topScrim.addColorStop(0, 'rgba(4, 16, 24, 0.96)')
  topScrim.addColorStop(0.55, 'rgba(4, 16, 24, 0.80)')
  topScrim.addColorStop(0.82, 'rgba(4, 16, 24, 0.36)')
  topScrim.addColorStop(1, 'transparent')
  x.fillStyle = topScrim
  x.fillRect(34, 34, 1012, 192)

  const bottomScrim = x.createLinearGradient(0, 535, 0, 1316)
  bottomScrim.addColorStop(0, 'transparent')
  bottomScrim.addColorStop(0.18, 'rgba(4, 16, 24, 0.68)')
  bottomScrim.addColorStop(0.28, 'rgba(4, 16, 24, 0.94)')
  bottomScrim.addColorStop(0.45, 'rgba(4, 16, 24, 0.97)')
  bottomScrim.addColorStop(1, 'rgba(3, 12, 18, 0.99)')
  x.fillStyle = bottomScrim
  x.fillRect(34, 535, 1012, 781)

  const lowerAura = x.createRadialGradient(540, 1010, 40, 540, 1010, 460)
  lowerAura.addColorStop(0, `${r.hero.color}24`)
  lowerAura.addColorStop(0.6, `${theme.outer}12`)
  lowerAura.addColorStop(1, 'transparent')
  x.fillStyle = lowerAura
  x.fillRect(34, 720, 1012, 596)

  const heroCenterY = isAwakening ? 536 : actionSprite ? 448 : 436
  const spriteSize = isAwakening ? 352 : 464
  drawBehindStarbursts(x, 540, heroCenterY, r.hero.color, theme, tier, isAwakening, lvlTier)
  drawHeroWithRimLight(
    x,
    heroSprite,
    Math.round(540 - spriteSize / 2),
    Math.round(heroCenterY - spriteSize / 2),
    spriteSize,
    r.hero.color,
  )

  const starsStr = '★'.repeat(r.stars)
  x.font = '700 44px "Silkscreen", monospace'
  const starsTextW = x.measureText(starsStr).width
  const pillW = Math.round(starsTextW + 64)
  const pillH = 56
  const pillX = Math.round(540 - pillW / 2)
  const pillY = 674

  const pillGlow = x.createRadialGradient(540, pillY + pillH / 2, 18, 540, pillY + pillH / 2, pillW * 0.95)
  pillGlow.addColorStop(0, 'rgba(4, 16, 24, 0.96)')
  pillGlow.addColorStop(0.55, 'rgba(255, 210, 63, 0.16)')
  pillGlow.addColorStop(1, 'transparent')
  x.fillStyle = pillGlow
  x.fillRect(pillX - 56, pillY - 22, pillW + 112, pillH + 44)

  x.save()
  x.shadowColor = 'rgba(255, 210, 63, 0.45)'
  x.shadowBlur = 16
  x.fillStyle = 'rgba(4, 20, 26, 0.96)'
  roundRect(x, pillX, pillY, pillW, pillH, 14)
  x.fill()
  x.restore()

  x.strokeStyle = '#ffd23f'
  x.lineWidth = 3
  roundRect(x, pillX, pillY, pillW, pillH, 14)
  x.stroke()

  x.save()
  x.textAlign = 'center'
  x.textBaseline = 'middle'
  x.lineWidth = 6
  x.strokeStyle = '#04141a'
  x.strokeText(starsStr, 540, pillY + pillH / 2 + 1)
  x.shadowColor = 'rgba(255, 210, 63, 0.9)'
  x.shadowBlur = 14
  x.fillStyle = '#ffd23f'
  x.fillText(starsStr, 540, pillY + pillH / 2 + 1)
  x.fillStyle = '#fff4b8'
  x.fillText(starsStr, 540, pillY + pillH / 2 + 1)
  x.restore()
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

  const heroTitle = tClassName(r.hero.name, lang).toUpperCase()
  x.textAlign = 'left'
  x.textBaseline = 'alphabetic'
  x.font = '700 48px "Silkscreen", monospace'
  x.lineWidth = 7
  x.strokeStyle = '#04141a'
  x.strokeText(heroTitle, 68, 114, 540)
  x.fillStyle = r.hero.color
  x.fillText(heroTitle, 68, 114, 540)

  const mottoText = tClassMotto(r.hero.name, lang)
  x.font = '600 19px "JetBrains Mono", monospace'
  x.lineWidth = 5
  x.strokeStyle = '#04141a'
  x.strokeText(mottoText, 68, 150, 580)
  x.fillStyle = '#eafff8'
  x.fillText(mottoText, 68, 150, 580)

  const rarityLabel = isAwakening ? `${tRarity(tier, lang).toUpperCase()} · AWAKENING` : tRarity(tier, lang).toUpperCase()
  x.font = '700 15px "Silkscreen", monospace'
  const badgeW = Math.max(138, x.measureText(rarityLabel).width + 26)
  x.fillStyle = 'rgba(4, 20, 26, 0.94)'
  roundRect(x, 1012 - badgeW, 64, badgeW, 32, 8)
  x.fill()
  x.strokeStyle = isAwakening ? r.hero.color : theme.inner
  x.lineWidth = 3
  x.stroke()
  x.textAlign = 'center'
  x.textBaseline = 'middle'
  x.fillStyle = isAwakening ? r.hero.color : theme.highlight
  x.fillText(rarityLabel, 1012 - badgeW / 2, 81)

  drawEnergyOrb(x, dominant, 988, 134, 24, orbSprites[dominant])
  x.textAlign = 'right'
  x.textBaseline = 'alphabetic'
  x.save()
  if (lvlTier === "high") {
    x.shadowColor = "rgba(255, 210, 63, 0.72)"
    x.shadowBlur = 12
  } else if (lvlTier === "mid") {
    x.shadowColor = "rgba(255, 210, 63, 0.35)"
    x.shadowBlur = 6
  }
  const lvlNum = String(r.level)
  x.font = '700 38px "Silkscreen", monospace'
  const lvlNumW = x.measureText(lvlNum).width
  x.lineWidth = 6
  x.strokeStyle = '#04141a'
  x.strokeText(lvlNum, 950, 146)
  x.fillStyle = lvlTier === "high" ? '#fff3b8' : '#eafff8'
  x.fillText(lvlNum, 950, 146)
  x.font = '700 20px "Silkscreen", monospace'
  x.strokeText(t.lvlShort.toUpperCase(), 950 - lvlNumW - 8, 146)
  x.fillStyle = '#ffd23f'
  x.fillText(t.lvlShort.toUpperCase(), 950 - lvlNumW - 8, 146)
  x.restore()

  const spell = getClassSpell(r.hero.name)
  const spellName = (lang === 'en' ? spell.nameEn : spell.nameEs).toUpperCase()
  const spellCode = formatSpellCode(spell.tokens)
  const sigY = 762

  x.fillStyle = 'rgba(4, 18, 26, 0.84)'
  roundRect(x, 68, sigY, 944, 120, 14)
  x.fill()
  x.strokeStyle = `${r.hero.color}aa`
  x.lineWidth = 3
  x.stroke()

  x.fillStyle = r.hero.color
  roundRect(x, 68, sigY, 12, 120, 6)
  x.fill()

  const costBranches: Array<Branch> = r.hero.req.length > 0 ? r.hero.req.slice(0, 2) : [dominant]
  const orbStep = 34
  const orbBaseX = 106
  costBranches.forEach((b, idx) => {
    drawEnergyOrb(x, b, orbBaseX + idx * orbStep, sigY + 60, 15, orbSprites[b])
  })

  const codeStartX = 186
  const maxSpellTextW = 696
  x.textAlign = 'left'
  x.textBaseline = 'alphabetic'
  x.font = '700 13px "JetBrains Mono", monospace'
  x.fillStyle = '#5fe0c0bb'
  x.fillText(lang === 'en' ? '// SIGNATURE_ABILITY' : '// HABILIDAD_FIRMA', codeStartX, sigY + 30, maxSpellTextW)

  x.font = '700 23px "Silkscreen", monospace'
  x.fillStyle = '#ffd23f'
  x.fillText(spellName, codeStartX, sigY + 63, maxSpellTextW)

  x.font = '600 20px "JetBrains Mono", monospace'
  x.fillStyle = '#5fe0c0'
  x.fillText(`> ${spellCode}`, codeStartX, sigY + 98, maxSpellTextW)

  const spellPower = 20 + r.level * 5
  x.textAlign = 'right'
  x.font = '700 13px "Silkscreen", monospace'
  x.fillStyle = '#9fe3d2'
  x.fillText('PWR', 984, sigY + 36)
  x.font = '700 36px "Silkscreen", monospace'
  x.fillStyle = '#eafff8'
  x.fillText(`${spellPower}`, 984, sigY + 82)

  const statsY = sigY + 134
  x.fillStyle = 'rgba(4, 18, 26, 0.86)'
  roundRect(x, 68, statsY, 944, 232, 16)
  x.fill()
  x.strokeStyle = `${r.hero.color}66`
  x.lineWidth = 3
  x.stroke()

  const branches = Object.keys(BRANCHES) as Array<Branch>
  branches.forEach((b, idx) => {
    const col = idx % 2
    const row = Math.floor(idx / 2)
    const bx = 96 + col * 458
    const by = statsY + 42 + row * 96
    const bw = 428
    const cur = r.points[b]
    const max = maxPoints(b)
    const pct = Math.max(0, Math.min(1, cur / max))

    drawEnergyOrb(x, b, bx + 16, by - 8, 16, orbSprites[b])
    x.textAlign = 'left'
    x.textBaseline = 'alphabetic'
    x.fillStyle = '#eafff8'
    x.font = '700 20px "Silkscreen", monospace'
    x.fillText(tBranchStat(b, lang), bx + 40, by)

    x.textAlign = 'right'
    x.fillStyle = BRANCHES[b].color
    x.font = '700 20px "JetBrains Mono", monospace'
    x.fillText(`${cur}/${max}`, bx + bw, by)

    x.fillStyle = 'rgba(15, 38, 48, 0.92)'
    roundRect(x, bx, by + 13, bw, 24, 6)
    x.fill()
    x.strokeStyle = 'rgba(201, 232, 224, 0.35)'
    x.lineWidth = 1
    x.stroke()

    if (pct > 0) {
      const fillW = Math.max(18, Math.round(bw * pct))
      x.fillStyle = BRANCHES[b].color
      roundRect(x, bx, by + 13, fillW, 24, 6)
      x.fill()

      x.fillStyle = 'rgba(255, 255, 255, 0.34)'
      x.fillRect(bx + 4, by + 16, Math.max(8, fillW - 8), 4)
    }
  })

  const footerY = 1226

  if (lvlTier === "high") {
    x.save()
    roundRect(x, 34, 34, 1012, 1282, 18)
    x.clip()
    const foilBeam = x.createLinearGradient(160, 40, 920, 1310)
    foilBeam.addColorStop(0, "transparent")
    foilBeam.addColorStop(0.44, "transparent")
    foilBeam.addColorStop(0.5, "rgba(255, 243, 184, 0.06)")
    foilBeam.addColorStop(0.56, "transparent")
    foilBeam.addColorStop(1, "transparent")
    x.fillStyle = foilBeam
    x.fillRect(34, 34, 1012, 1282)
    x.restore()
  }


  x.imageSmoothingEnabled = false
  if (emblem) {
    x.drawImage(emblem, 68, footerY - 26, 40, 40)
  }
  x.textAlign = 'left'
  x.textBaseline = 'middle'
  x.font = '700 22px "Silkscreen", monospace'
  x.fillStyle = '#ffd23f'
  x.fillText('DEVCLASS RPG', emblem ? 120 : 68, footerY - 6)

  const collectorNum = getCardCollectorNumber(r.hero.name)
  x.textAlign = 'right'
  x.font = '700 20px "JetBrains Mono", monospace'
  x.fillStyle = '#9fe3d2'
  x.fillText(collectorNum, 952, footerY - 6)
  drawSetStamp(x, 964, footerY - 30, 48, stampImg)

  const slug = slugifyHero(r.hero.name)
  const blob: Blob = await new Promise((ok, fail) => c.toBlob((b) => (b ? ok(b) : fail(new Error('canvas'))), 'image/png'))
  return new File([blob], ['devclass-', slug, '.png'].join(''), { type: 'image/png' })
}

export function download(file: File) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(file)
  a.download = file.name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
