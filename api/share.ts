const BRANCH_ORDER = [
  'front', 'front', 'front', 'front', 'front',
  'back', 'back', 'back', 'back', 'back',
  'data', 'data', 'data', 'data', 'data',
  'ops', 'ops', 'ops', 'ops', 'ops',
  'front', 'front', 'front', 'back', 'back', 'data', 'ops',
] as const

type Branch = 'front' | 'back' | 'data' | 'ops'

const CLASSES = [
  { name: 'Aprendiz', req: [] as Branch[], motto: 'Toda leyenda empieza con un Hola mundo.' },
  { name: 'Mago', req: ['front'] as Branch[], motto: 'Conjura interfaces de la nada.' },
  { name: 'Guerrero', req: ['back'] as Branch[], motto: 'Aguanta cualquier petición.' },
  { name: 'Alquimista', req: ['data'] as Branch[], motto: 'Convierte datos en oro.' },
  { name: 'Ingeniero', req: ['ops'] as Branch[], motto: 'Si se hace dos veces, se automatiza.' },
  { name: 'Paladín', req: ['front', 'back'] as Branch[], motto: 'Protege ambos lados de la API.' },
  { name: 'Caballero Arcano', req: ['back', 'data'] as Branch[], motto: 'Forja lógica y consultas.' },
  { name: 'Ilusionista', req: ['front', 'data'] as Branch[], motto: 'Hace que los datos se vean.' },
  { name: 'Explorador', req: ['front', 'ops'] as Branch[], motto: 'Diseña y despliega sin ayuda.' },
  { name: 'Centinela', req: ['back', 'ops'] as Branch[], motto: 'Vigila producción de noche.' },
  { name: 'Artificiero', req: ['data', 'ops'] as Branch[], motto: 'Mueve datos a toda máquina.' },
  { name: 'Leyenda', req: ['front', 'back', 'data', 'ops'] as Branch[], motto: 'El stack entero te obedece.' },
]

function getHeroMeta(code: string) {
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
  return { hero, level: 1 + Math.floor(total / 3) }
}

export default {
  async fetch(request: Request) {
    try {
      const url = new URL(request.url)
      const code = url.searchParams.get('h') ?? ''
      const { hero, level } = getHeroMeta(code)

      const baseRes = await fetch(`${url.origin}/index.html`)
      let html = await baseRes.text()

      const title = `${hero.name} (Nv ${level}) — DevClass RPG`
      const desc = `${hero.motto} Descubre qué clase de desarrollador eres.`
      const ogImg = `${url.origin}/api/og?h=${encodeURIComponent(code)}`

      html = html
        .replace(/<title>.*?<\/title>/, `<title>${title}</title>`)
        .replace(/content="DevClass RPG: ¿qué clase de dev eres\?"/, `content="${title}"`)
        .replace(/content="Marca tus tecnologías e invoca tu héroe\."/, `content="${desc}"`)
        .replace(/content="https:\/\/devclass-rpg\.vercel\.app\/og\.png"/, `content="${ogImg}"`)

      return new Response(html, {
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'public, max-age=0, must-revalidate',
        },
      })
    } catch (err) {
      return new Response(String(err), { status: 500 })
    }
  },
}
