import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import shareHandler from './share'

const indexHtmlFixture = readFileSync(join(process.cwd(), 'index.html'), 'utf8')

describe('/share', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('inserta la imagen dinámica del héroe (/api/og) y metadatos en español', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(indexHtmlFixture, { status: 200 })),
    )
    const code = 'h-330000000000000000000000000'
    const u = new URL('/share', 'http://localhost')
    u.searchParams.set('h', code)
    const res = await shareHandler.fetch(new Request(u.toString()))
    const html = await res.text()

    expect(res.status).toBe(200)
    expect(html).toContain(`content="${u.origin}/api/og?h=${code}"`)
    expect(html).not.toContain('content="vercel.app"')
    expect(html).toContain('Mago (Nv 3) — DevClass RPG')
  })

  it('soporta inglés (?lang=en) usando el motor oficial de clases e i18n', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(indexHtmlFixture, { status: 200 })),
    )
    const code = 'h-330000000000000000000000000'
    const u = new URL('/share', 'http://localhost')
    u.searchParams.set('h', code)
    u.searchParams.set('lang', 'en')
    const res = await shareHandler.fetch(new Request(u.toString()))
    const html = await res.text()

    expect(res.status).toBe(200)
    expect(html).toContain('<html lang="en">')
    expect(html).toContain(`content="${u.origin}/api/og?h=${code}&lang=en"`)
    expect(html).toContain('Mage (Lv 3) — DevClass RPG')
  })
})
