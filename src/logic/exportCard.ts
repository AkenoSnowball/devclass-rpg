import { BRANCHES, maxPoints } from '../data/skills'
import type { Branch } from '../types/rpg.types'
import type { calculate } from './classCalculator'
import { getLang, tBranchStat, tClassMotto, tClassName, tRarity, UI } from './i18n'

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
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

  const [scene, sprite, emblem] = await Promise.all([
    loadSelector('.card [data-scene]', 900, 560),
    loadSelector('.card [data-sprite]', 520, 520),
    loadOptionalImage('/assets/brand/emblema.png'),
  ])

  await Promise.allSettled([
    document.fonts.load('700 48px "Silkscreen"'),
    document.fonts.load('600 24px "JetBrains Mono"'),
  ])

  const c = document.createElement('canvas')
  c.width = 1080
  c.height = 1350
  const x = c.getContext('2d')!
  x.imageSmoothingEnabled = false

  // 1. Fondo con degradado arcano
  const bg = x.createLinearGradient(0, 0, 0, 1350)
  bg.addColorStop(0, '#071822')
  bg.addColorStop(0.5, '#0c3339')
  bg.addColorStop(1, '#051118')
  x.fillStyle = bg
  x.fillRect(0, 0, 1080, 1350)

  // Resplandor superior del color de clase
  const glow = x.createRadialGradient(540, 380, 40, 540, 380, 520)
  glow.addColorStop(0, `${r.hero.color}33`)
  glow.addColorStop(1, 'transparent')
  x.fillStyle = glow
  x.fillRect(0, 0, 1080, 1350)

  // 2. Marco doble coleccionable
  x.strokeStyle = r.hero.color
  x.lineWidth = 24
  roundRect(x, 18, 18, 1044, 1314, 28)
  x.stroke()

  x.strokeStyle = '#ffd23f88'
  x.lineWidth = 4
  roundRect(x, 42, 42, 996, 1266, 18)
  x.stroke()

  // Esquinas ornamentales pixel
  x.fillStyle = '#ffd23f'
  const corners: [number, number][] = [[32, 32], [1028, 32], [32, 1298], [1028, 1298]]
  for (const [cx, cy] of corners) x.fillRect(cx, cy, 20, 20)

  // 3. Cabecera de marca
  if (emblem) {
    x.drawImage(emblem, 76, 70, 56, 56)
  }
  x.textAlign = 'left'
  x.fillStyle = '#ffd23f'
  x.font = '700 32px "Silkscreen", monospace'
  x.fillText('DEVCLASS RPG', emblem ? 148 : 76, 110)

  // Píldora de rareza arriba a la derecha
  const tier = Math.min(4, r.hero.req.length)
  const rarityText = tRarity(tier, lang).toUpperCase()
  x.font = '700 20px "Silkscreen", monospace'
  const badgeW = Math.max(180, x.measureText(rarityText).width + 44)
  x.fillStyle = '#04141a'
  roundRect(x, 1004 - badgeW, 74, badgeW, 46, 12)
  x.fill()
  x.strokeStyle = r.hero.color
  x.lineWidth = 3
  x.stroke()
  x.textAlign = 'center'
  x.fillStyle = r.hero.color
  x.fillText(rarityText, 1004 - badgeW / 2, 104)

  // 4. Retrato enmarcado (Escenario + Sprite)
  const frameX = 84
  const frameY = 152
  const frameW = 912
  const frameH = 540

  x.save()
  roundRect(x, frameX, frameY, frameW, frameH, 20)
  x.clip()
  x.drawImage(scene, frameX, frameY, frameW, frameH)

  // Viñeta inferior del retrato para resaltar estrellas y personaje
  const shade = x.createLinearGradient(0, frameY + frameH - 150, 0, frameY + frameH)
  shade.addColorStop(0, 'transparent')
  shade.addColorStop(1, '#04141add')
  x.fillStyle = shade
  x.fillRect(frameX, frameY + frameH - 150, frameW, 150)

  // Sprite centrado
  x.drawImage(sprite, 315, 188, 450, 450)
  x.restore()

  x.strokeStyle = r.hero.color
  x.lineWidth = 6
  roundRect(x, frameX, frameY, frameW, frameH, 20)
  x.stroke()

  // Nivel arriba a la izquierda dentro del retrato
  x.fillStyle = '#04141acc'
  roundRect(x, frameX + 18, frameY + 18, 148, 44, 10)
  x.fill()
  x.textAlign = 'center'
  x.fillStyle = '#eafff8'
  x.font = '700 22px "Silkscreen", monospace'
  x.fillText(`${t.lvlShort.toUpperCase()} ${r.level}`, frameX + 92, frameY + 47)

  // Estrellas en la base del retrato
  x.textAlign = 'center'
  x.font = '700 44px "Silkscreen", monospace'
  x.fillStyle = '#04141a'
  x.fillText('★'.repeat(r.stars), 544, frameY + frameH - 22)
  x.fillStyle = '#ffd23f'
  x.fillText('★'.repeat(r.stars), 540, frameY + frameH - 26)

  // 5. Nombre de clase y lema
  const heroTitle = tClassName(r.hero.name, lang).toUpperCase()
  x.textAlign = 'center'
  x.font = '700 54px "Silkscreen", monospace'
  x.fillStyle = '#04141a'
  x.fillText(heroTitle, 544, 766, 940)
  x.fillStyle = r.hero.color
  x.fillText(heroTitle, 540, 762, 940)

  x.font = '600 24px "JetBrains Mono", monospace'
  x.fillStyle = '#c9e8e0'
  x.fillText(tClassMotto(r.hero.name, lang), 540, 814, 920)

  // 6. Panel de las 4 estadísticas (2x2)
  x.fillStyle = '#04141ab8'
  roundRect(x, 84, 854, 912, 310, 18)
  x.fill()
  x.strokeStyle = '#5fe0c044'
  x.lineWidth = 3
  x.stroke()

  const branches = Object.keys(BRANCHES) as Branch[]
  branches.forEach((b, idx) => {
    const col = idx % 2
    const row = Math.floor(idx / 2)
    const bx = 122 + col * 438
    const by = 905 + row * 132
    const bw = 398
    const cur = r.points[b]
    const max = maxPoints(b)
    const pct = Math.max(0, Math.min(1, cur / max))

    x.textAlign = 'left'
    x.fillStyle = '#eafff8'
    x.font = '700 22px "Silkscreen", monospace'
    x.fillText(tBranchStat(b, lang), bx, by)

    x.textAlign = 'right'
    x.fillStyle = BRANCHES[b].color
    x.font = '700 22px "JetBrains Mono", monospace'
    x.fillText(`${cur}/${max}`, bx + bw, by)

    // Barra fondo
    x.fillStyle = '#020b0f'
    roundRect(x, bx, by + 18, bw, 28, 8)
    x.fill()

    // Barra relleno
    if (pct > 0) {
      x.fillStyle = BRANCHES[b].color
      roundRect(x, bx, by + 18, Math.max(20, Math.round(bw * pct)), 28, 8)
      x.fill()
    }
  })

  // 7. Pie con URL limpia
  const cleanUrl = url.replace(/^https?:\/\//, '').split('#')[0]
  x.textAlign = 'center'
  x.fillStyle = '#5fe0c0'
  x.font = '600 21px "JetBrains Mono", monospace'
  x.fillText(cleanUrl, 540, 1244, 920)

  const slug = r.hero.name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, '-')
  const blob = await new Promise<Blob>((ok, fail) => c.toBlob((b) => (b ? ok(b) : fail(new Error('canvas'))), 'image/png'))
  return new File([blob], `devclass-${slug}.png`, { type: 'image/png' })
}

export function download(file: File) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(file)
  a.download = file.name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
