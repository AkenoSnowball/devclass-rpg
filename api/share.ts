import { calculate } from '../src/logic/classCalculator'
import { decode, empty } from '../src/logic/shareUrl'

export const config = { runtime: 'edge' }

export default async function handler(request: Request) {
  const url = new URL(request.url)
  const code = url.searchParams.get('h') ?? ''
  const levels = decode(code) ?? empty()
  const r = calculate(levels)

  const baseRes = await fetch(`${url.origin}/index.html`)
  let html = await baseRes.text()

  const title = `${r.hero.name} (Nv ${r.level}) — DevClass RPG`
  const desc = `${r.hero.motto} Descubre qué clase de desarrollador eres.`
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
}
