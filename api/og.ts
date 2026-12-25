import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const BRANCH_ORDER = [
  'front', 'front', 'front', 'front', 'front',
  'back', 'back', 'back', 'back', 'back',
  'data', 'data', 'data', 'data', 'data',
  'ops', 'ops', 'ops', 'ops', 'ops',
  'front', 'front', 'front', 'back', 'back', 'data', 'ops',
] as const

type Branch = 'front' | 'back' | 'data' | 'ops'

const META: Record<Branch, { stat: string; color: string; max: number }> = {
  front: { stat: 'Carisma', color: '#ff7ac8', max: 24 },
  back: { stat: 'Fuerza', color: '#ff6b4a', max: 21 },
  data: { stat: 'Inteligencia', color: '#6cc8ff', max: 18 },
  ops: { stat: 'Agilidad', color: '#9dff6b', max: 18 },
}

const CLASSES = [
  { name: 'Aprendiz', req: [] as Branch[], color: '#c9d6d3', motto: 'Toda leyenda empieza con un Hola mundo.' },
  { name: 'Mago', req: ['front'] as Branch[], color: '#d77bff', motto: 'Conjura interfaces de la nada.' },
  { name: 'Guerrero', req: ['back'] as Branch[], color: '#ff6b4a', motto: 'Aguanta cualquier petición.' },
  { name: 'Alquimista', req: ['data'] as Branch[], color: '#4ad8ff', motto: 'Convierte datos en oro.' },
  { name: 'Ingeniero', req: ['ops'] as Branch[], color: '#b7e34a', motto: 'Si se hace dos veces, se automatiza.' },
  { name: 'Paladín', req: ['front', 'back'] as Branch[], color: '#ffd23f', motto: 'Protege ambos lados de la API.' },
  { name: 'Caballero Arcano', req: ['back', 'data'] as Branch[], color: '#7d8bff', motto: 'Forja lógica y consultas.' },
  { name: 'Ilusionista', req: ['front', 'data'] as Branch[], color: '#ff8fb1', motto: 'Hace que los datos se vean.' },
  { name: 'Explorador', req: ['front', 'ops'] as Branch[], color: '#4ee6a8', motto: 'Diseña y despliega sin ayuda.' },
  { name: 'Centinela', req: ['back', 'ops'] as Branch[], color: '#ff9d2e', motto: 'Vigila producción de noche.' },
  { name: 'Artificiero', req: ['data', 'ops'] as Branch[], color: '#35d0c0', motto: 'Mueve datos a toda máquina.' },
  { name: 'Leyenda', req: ['front', 'back', 'data', 'ops'] as Branch[], color: '#fff1a8', motto: 'El stack entero te obedece.' },
]

const slugify = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, '-')

function loadHeroSpriteDataUri(heroName: string): string | null {
  try {
    const slug = slugify(heroName)
    const filePath = join(process.cwd(), 'public', 'assets', 'characters', `${slug}.png`)
    const base64 = readFileSync(filePath).toString('base64')
    return `data:image/png;base64,${base64}`
  } catch {
    return null
  }
}

function evalHero(code: string) {
  const points: Record<Branch, number> = { front: 0, back: 0, data: 0, ops: 0 }
  if (/^h-[0-3]+$/.test(code)) {
    BRANCH_ORDER.forEach((b, i) => {
      points[b] += Number(code[i + 2] ?? 0)
    })
  }
  const total = points.front + points.back + points.data + points.ops
  const hero =
    CLASSES.filter((c) => c.req.every((b) => points[b] >= 5) && (c.name !== 'Leyenda' || total >= 28)).sort(
      (a, b) => b.req.length - a.req.length || b.req.reduce((s, k) => s + points[k], 0) - a.req.reduce((s, k) => s + points[k], 0),
    )[0] ?? CLASSES[0]
  const level = 1 + Math.floor(total / 3)
  const stars = Math.min(5, 1 + Math.floor((total + hero.req.length * 3) / 10))
  return { points, hero, level, stars }
}

export default {
  async fetch(request: Request) {
    try {
      const code = new URL(request.url).searchParams.get('h') ?? ''
      const { points, hero, level, stars } = evalHero(code)
      const spriteUri = loadHeroSpriteDataUri(hero.name)

      const bars = (['front', 'back', 'data', 'ops'] as Branch[])
        .map((b, idx) => {
          const y = 315 + idx * 54
          const w = Math.round((points[b] / META[b].max) * 340)
          return `
            <text x="64" y="${y + 20}" fill="#eafff8" font-family="monospace" font-size="22">${META[b].stat}</text>
            <rect x="255" y="${y}" width="340" height="24" rx="6" fill="#031215"/>
            <rect x="255" y="${y}" width="${w}" height="24" rx="6" fill="${META[b].color}"/>
            <text x="612" y="${y + 20}" fill="#eafff8" font-family="monospace" font-size="22">${points[b]}/${META[b].max}</text>`
        })
        .join('')

      const artMarkup = spriteUri
        ? `<image href="${spriteUri}" x="818" y="110" width="260" height="260" preserveAspectRatio="xMidYMid meet" style="image-rendering:pixelated"/>`
        : `<text x="948" y="310" text-anchor="middle" fill="${hero.color}" font-family="monospace" font-size="130">★</text>`

      const svg = `<svg xmlns="http://w3.org" width="1200" height="630" viewBox="0 0 1200 630">
        <rect width="1200" height="630" fill="#06262b"/>
        <rect x="14" y="14" width="1172" height="602" rx="24" fill="none" stroke="${hero.color}" stroke-width="12"/>
        <text x="64" y="88" fill="#ffd23f" font-family="monospace" font-size="26" font-weight="bold">DEVCLASS RPG</text>
        <text x="64" y="164" fill="${hero.color}" font-family="monospace" font-size="58" font-weight="bold">${hero.name}</text>
        <text x="64" y="218" fill="#ffd23f" font-family="monospace" font-size="28">Nivel ${level}  ·  ${'★'.repeat(stars)}</text>
        <text x="64" y="268" fill="#c9e8e0" font-family="monospace" font-size="22">${hero.motto}</text>
        ${bars}
        <rect x="760" y="64" width="376" height="502" rx="24" fill="#0a3a3d" stroke="${hero.color}" stroke-width="6"/>
        ${artMarkup}
        <text x="948" y="438" text-anchor="middle" fill="#ffd23f" font-family="monospace" font-size="24" font-weight="bold">devclass-rpg.vercel.app</text>
        <text x="948" y="476" text-anchor="middle" fill="#9fe3d2" font-family="monospace" font-size="18">Descubre tu clase</text>
      </svg>`

      return new Response(svg, {
        headers: {
          'Content-Type': 'image/svg+xml; charset=utf-8',
          'Cache-Control': 'public, max-age=3600',
        },
      })
    } catch (err) {
      return new Response(String(err), { status: 500 })
    }
  },
}
