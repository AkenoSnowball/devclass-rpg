import type { calculate } from './classCalculator'

export async function cardBlob(r: ReturnType<typeof calculate>, url: string) {
  const load = async (selector: string, width: number, height: number) => {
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

  const [scene, sprite] = await Promise.all([
    load('.card [data-scene]', 920, 700),
    load('.card [data-sprite]', 735, 630),
  ])

  await document.fonts.load('40px "Press Start 2P"')
  const c = document.createElement('canvas')
  c.width = 1080
  c.height = 1350
  const x = c.getContext('2d')!
  x.imageSmoothingEnabled = false
  x.fillStyle = '#0a3a3d'
  x.fillRect(0, 0, 1080, 1350)
  x.strokeStyle = r.hero.color
  x.lineWidth = 36
  x.strokeRect(18, 18, 1044, 1314)
  x.drawImage(scene, 80, 170, 920, 700)
  x.drawImage(sprite, 210, 215, 660, 660)
  x.textAlign = 'center'
  const text = (t: string, y: number, size: number, color = '#eafff8') => {
    x.fillStyle = color
    x.font = `${size}px "Press Start 2P", monospace`
    x.fillText(t, 540, y, 960)
  }
  text('DevClass RPG', 120, 44, '#ffd23f')
  text('★'.repeat(r.stars), 920, 90, '#e8396b')
  text(r.hero.name, 1030, 60, r.hero.color)
  text(`Nivel ${r.level}`, 1120, 36)
  text(r.hero.motto, 1190, 22)
  text(url.replace(/^https?:\/\//, '').split('#')[0], 1280, 22, '#5fe0c0')
  const blob = await new Promise<Blob>((ok, fail) => c.toBlob((b) => (b ? ok(b) : fail(new Error('canvas'))), 'image/png'))
  return new File([blob], 'mi-heroe-devclass.png', { type: 'image/png' })
}

export function download(file: File) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(file)
  a.download = file.name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
