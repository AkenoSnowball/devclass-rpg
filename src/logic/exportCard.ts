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
  { outer: '#64748b', inner: '#94a3b8', highlight: '#e2e8f0', shadow: '#1e293b', glowAlpha: 0.14 },
  // 1: Rara (Zafiro arcano)
  { outer: '#2563eb', inner: '#38bdf8', highlight: '#bae6fd', shadow: '#172554', glowAlpha: 0.24 },
  // 2: Épica (Oro forjado)
  { outer: '#d97706', inner: '#ffd23f', highlight: '#fff1a8', shadow: '#451a03', glowAlpha: 0.34 },
  // 3: Mítica (Amatista astral)
  { outer: '#9333ea', inner: '#e879f9', highlight: '#fae8ff', shadow: '#3b0764', glowAlpha: 0.42 },
  // 4: Legendaria (Prisma estelar)
  { outer: '#e11d48', inner: '#ffd23f', highlight: '#5fe0c0', shadow: '#4c0519', glowAlpha: 0.5 },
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

function drawPixelCornerOrnament(ctx: CanvasRenderingContext2D, cx: number, cy: number, color: string, highlight: string) {
  ctx.save()
  ctx.fillStyle = '#04141a'
  ctx.fillRect(cx - 14, cy - 14, 28, 28)
  ctx.fillStyle = color
  ctx.fillRect(cx - 10, cy - 10, 20, 20)
  ctx.fillStyle = highlight
  ctx.fillRect(cx - 6, cy - 6, 8, 8)
  ctx.restore()
}

function drawOuterFrameSparks(ctx: CanvasRenderingContext2D, tier: number, theme: TcgFrameTheme) {
  if (tier <= 0) return
  ctx.save()
  const positions = [
    { sx: 30, sy: 160, sz: 6 },
    { sx: 1050, sy: 160, sz: 6 },
    { sx: 30, sy: 720, sz: 7 },
    { sx: 1050, sy: 720, sz: 7 },
    { sx: 30, sy: 1180, sz: 6 },
    { sx: 1050, sy: 1180, sz: 6 },
    { sx: 540, sy: 24, sz: 7 },
    { sx: 540, sy: 1326, sz: 7 },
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

  const [scene, sprite, emblem, orbFront, orbBack, orbData, orbOps, stampImg] = await Promise.all([
    loadSelector('.card [data-scene]', 900, 560),
    loadSelector('.card [data-sprite]', 520, 520),
    loadOptionalImage('/assets/brand/emblema.png'),
    loadOptionalImage('/assets/tcg/energy-front.png'),
    loadOptionalImage('/assets/tcg/energy-back.png'),
    loadOptionalImage('/assets/tcg/energy-data.png'),
    loadOptionalImage('/assets/tcg/energy-ops.png'),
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

  // 1. Sangrado completo (full-bleed) sin esquinas blancas en ningún visor o feed
  x.fillStyle = '#04141a'
  x.fillRect(0, 0, 1080, 1350)

  // Marco exterior dark-fantasy biselado según rareza
  const frameGrad = x.createLinearGradient(0, 0, 1080, 1350)
  frameGrad.addColorStop(0, theme.highlight)
  frameGrad.addColorStop(0.35, theme.inner)
  frameGrad.addColorStop(0.7, theme.outer)
  frameGrad.addColorStop(1, theme.shadow)
  x.fillStyle = frameGrad
  roundRect(x, 14, 14, 1052, 1322, 26)
  x.fill()

  x.strokeStyle = '#04141a'
  x.lineWidth = 6
  roundRect(x, 14, 14, 1052, 1322, 26)
  x.stroke()

  // Interior profundo dark-fantasy con resplandor periférico
  const bg = x.createLinearGradient(0, 34, 0, 1316)
  bg.addColorStop(0, '#071923')
  bg.addColorStop(0.5, '#0b2b34')
  bg.addColorStop(1, '#051118')
  x.fillStyle = bg
  roundRect(x, 34, 34, 1012, 1282, 18)
  x.fill()

  // Aura exterior de rareza en los bordes internos (sin tocar el arte)
  const borderGlow = x.createRadialGradient(540, 120, 80, 540, 120, 620)
  borderGlow.addColorStop(0, `${r.hero.color}${Math.round(theme.glowAlpha * 255).toString(16).padStart(2, '0')}`)
  borderGlow.addColorStop(1, 'transparent')
  x.fillStyle = borderGlow
  roundRect(x, 34, 34, 1012, 1282, 18)
  x.fill()

  x.strokeStyle = '#04141a'
  x.lineWidth = 6
  roundRect(x, 34, 34, 1012, 1282, 18)
  x.stroke()

  // Remaches ornamentales pixel art en las 4 esquinas del marco
  drawPixelCornerOrnament(x, 34, 34, theme.inner, theme.highlight)
  drawPixelCornerOrnament(x, 1046, 34, theme.inner, theme.highlight)
  drawPixelCornerOrnament(x, 34, 1316, theme.inner, theme.highlight)
  drawPixelCornerOrnament(x, 1046, 1316, theme.inner, theme.highlight)
  drawOuterFrameSparks(x, tier, theme)

  // 2. Cabecera protagonista: Clase + Lema a la izquierda | Rareza + Nivel + Orbe a la derecha
  const heroTitle = tClassName(r.hero.name, lang).toUpperCase()
  x.textAlign = 'left'
  x.textBaseline = 'alphabetic'
  x.font = '700 48px "Silkscreen", monospace'
  x.fillStyle = '#04141a'
  x.fillText(heroTitle, 72, 118, 560)
  x.fillStyle = r.hero.color
  x.fillText(heroTitle, 68, 114, 560)

  x.font = '600 19px "JetBrains Mono", monospace'
  x.fillStyle = '#c9e8e0'
  x.fillText(tClassMotto(r.hero.name, lang), 68, 150, 590)

  // Píldora de rareza arriba a la derecha
  const rarityText = tRarity(tier, lang).toUpperCase()
  x.font = '700 16px "Silkscreen", monospace'
  const badgeW = Math.max(138, x.measureText(rarityText).width + 28)
  x.fillStyle = '#04141a'
  roundRect(x, 1012 - badgeW, 64, badgeW, 32, 8)
  x.fill()
  x.strokeStyle = theme.inner
  x.lineWidth = 3
  x.stroke()
  x.textAlign = 'center'
  x.textBaseline = 'middle'
  x.fillStyle = theme.highlight
  x.fillText(rarityText, 1012 - badgeW / 2, 81)

  // Nivel + Orbe dominante justo debajo de la rareza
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

  // 3. Ventana de Arte 100% nítida y saturada (sin filtros ni velos encima)
  const frameX = 68
  const frameY = 178
  const frameW = 944
  const frameH = 516

  const stageBevel = x.createLinearGradient(frameX, frameY, frameX + frameW, frameY + frameH)
  stageBevel.addColorStop(0, theme.highlight)
  stageBevel.addColorStop(0.5, theme.outer)
  stageBevel.addColorStop(1, theme.shadow)
  x.fillStyle = stageBevel
  roundRect(x, frameX - 8, frameY - 8, frameW + 16, frameH + 16, 16)
  x.fill()
  x.strokeStyle = '#04141a'
  x.lineWidth = 5
  x.stroke()

  x.save()
  roundRect(x, frameX, frameY, frameW, frameH, 10)
  x.clip()

  x.drawImage(scene, frameX, frameY, frameW, frameH)

  const behindAura = x.createRadialGradient(540, frameY + 252, 20, 540, frameY + 252, 235)
  behindAura.addColorStop(0, `${r.hero.color}66`)
  behindAura.addColorStop(0.65, `${r.hero.color}22`)
  behindAura.addColorStop(1, 'transparent')
  x.fillStyle = behindAura
  x.fillRect(frameX, frameY, frameW, frameH)

  x.drawImage(sprite, 326, frameY + 32, 428, 428)

  const starsStr = '★'.repeat(r.stars)
  x.textAlign = 'center'
  x.textBaseline = 'alphabetic'
  x.font = '700 38px "Silkscreen", monospace'
  x.lineWidth = 8
  x.strokeStyle = '#04141a'
  x.strokeText(starsStr, 540, frameY + frameH - 18)
  x.fillStyle = '#ffd23f'
  x.fillText(starsStr, 540, frameY + frameH - 18)
  x.restore()

  x.strokeStyle = '#04141a'
  x.lineWidth = 4
  roundRect(x, frameX, frameY, frameW, frameH, 10)
  x.stroke()

  // 4. Habilidad Firma estilo Terminal Arcana (sin barra tipo Pokédex)
  const spell = getClassSpell(r.hero.name)
  const spellName = (lang === 'en' ? spell.nameEn : spell.nameEs).toUpperCase()
  const spellCode = formatSpellCode(spell.tokens)
  const sigY = frameY + frameH + 24

  x.fillStyle = '#05141d'
  roundRect(x, 68, sigY, 944, 126, 14)
  x.fill()
  x.strokeStyle = `${r.hero.color}99`
  x.lineWidth = 3
  x.stroke()

  x.fillStyle = r.hero.color
  roundRect(x, 68, sigY, 12, 126, 6)
  x.fill()

  const costBranches: Branch[] = r.hero.req.length > 0 ? r.hero.req.slice(0, 2) : [dominant]
  costBranches.forEach((b, idx) => {
    drawEnergyOrb(x, b, 114 + idx * 42, sigY + 63, 18, orbSprites[b])
  })

  const codeStartX = 114 + costBranches.length * 42 + 14
  x.textAlign = 'left'
  x.textBaseline = 'alphabetic'
  x.font = '700 13px "JetBrains Mono", monospace'
  x.fillStyle = '#5fe0c099'
  x.fillText(lang === 'en' ? '// SIGNATURE_ABILITY' : '// HABILIDAD_FIRMA', codeStartX, sigY + 32)

  x.font = '700 23px "Silkscreen", monospace'
  x.fillStyle = '#ffd23f'
  x.fillText(spellName, codeStartX, sigY + 66, 580)

  x.font = '600 20px "JetBrains Mono", monospace'
  x.fillStyle = '#5fe0c0'
  x.fillText(`> ${spellCode}`, codeStartX, sigY + 102, 600)

  const spellPower = 20 + r.level * 5
  x.textAlign = 'right'
  x.font = '700 13px "Silkscreen", monospace'
  x.fillStyle = '#9fe3d2'
  x.fillText('PWR', 984, sigY + 38)
  x.font = '700 36px "Silkscreen", monospace'
  x.fillStyle = '#eafff8'
  x.fillText(`${spellPower}`, 984, sigY + 84)

  // 5. Atributos compactos y expresivos (2x2)
  const statsY = sigY + 146
  x.fillStyle = 'rgba(4, 18, 25, 0.84)'
  roundRect(x, 68, statsY, 944, 292, 16)
  x.fill()
  x.strokeStyle = '#5fe0c044'
  x.lineWidth = 3
  x.stroke()

  const branches = Object.keys(BRANCHES) as Branch[]
  branches.forEach((b, idx) => {
    const col = idx % 2
    const row = Math.floor(idx / 2)
    const bx = 98 + col * 456
    const by = statsY + 50 + row * 130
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
    x.strokeStyle = 'rgba(255, 255, 255, 0.08)'
    x.lineWidth = 2
    x.stroke()

    if (pct > 0) {
      const fillW = Math.max(20, Math.round(bw * pct))
      x.fillStyle = BRANCHES[b].color
      roundRect(x, bx, by + 16, fillW, 26, 8)
      x.fill()

      x.fillStyle = 'rgba(255, 255, 255, 0.32)'
      x.fillRect(bx + 4, by + 19, Math.max(8, fillW - 8), 5)
    }
  })

  // 6. Firma visual limpia de marca en el pie (sin URL larga)
  const footerY = 1266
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
