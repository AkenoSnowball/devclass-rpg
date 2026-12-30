import { calculate, decode, empty, type Lang } from './_lib/heroEval.js'

function resolveLang(url: URL, request: Request): Lang {
  const param = url.searchParams.get('lang')?.toLowerCase()
  if (param === 'en' || param === 'es') return param
  const accept = request.headers.get('accept-language')?.toLowerCase() ?? ''
  return accept.startsWith('en') ? 'en' : 'es'
}

export default {
  async fetch(request: Request) {
    try {
      const url = new URL(request.url)
      const code = url.searchParams.get('h') ?? ''
      const lang = resolveLang(url, request)
      const levels = decode(code) ?? empty()
      const { heroDef, level } = calculate(levels)

      const baseRes = await fetch(`${url.origin}/index.html`)
      let html = await baseRes.text()

      const heroName = lang === 'en' ? heroDef.nameEn : heroDef.name
      const heroMotto = lang === 'en' ? heroDef.mottoEn : heroDef.motto
      const lvlShort = lang === 'en' ? 'Lv' : 'Nv'
      const title = `${heroName} (${lvlShort} ${level}) — DevClass RPG`
      const desc =
        lang === 'en'
          ? `${heroMotto} Discover what developer class you are.`
          : `${heroMotto} Descubre qué clase de desarrollador eres.`
      const langQuery = lang === 'en' ? '&lang=en' : ''
      const shareUrl = `${url.origin}/share?h=${encodeURIComponent(code)}${langQuery}`
      const ogImg = `${url.origin}/api/og?h=${encodeURIComponent(code)}${langQuery}`

      const prevHtml = html
      html = html
        .replace(/<html lang="[^"]*">/, `<html lang="${lang}">`)
        .replace(/<title>.*?<\/title>/, `<title>${title}</title>`)
        .replace(/content="DevClass RPG: ¿qué clase de dev eres\?"/, `content="${title}"`)
        .replace(/content="Marca tus tecnologías e invoca tu héroe\."/, `content="${desc}"`)
        .replace(/(property="og:url"\s+content=")[^"]*(")/, `$1${shareUrl}$2`)
        .replace(/(property="og:image"\s+content=")[^"]*(")/, `$1${ogImg}$2`)

      if (html === prevHtml || !html.includes(ogImg)) {
        throw new Error('Failed to inject dynamic hero og:image into index.html')
      }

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
