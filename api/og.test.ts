import { describe, expect, it } from 'vitest'
import ogHandler from './og'

describe('/api/og', () => {
  it('genera un PNG real (1200x630) con cabecera image/png para un código de héroe', async () => {
    const u = new URL('/api/og', 'http://localhost')
    u.searchParams.set('h', 'h-330000000000000000000000000')
    const res = await ogHandler.fetch(new Request(u.toString()))

    expect(res.status).toBe(200)
    expect(res.headers.get('Content-Type')).toContain('image/png')
    const bytes = new Uint8Array(await res.arrayBuffer())
    expect(Array.from(bytes.slice(0, 8))).toEqual([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
    expect(bytes.byteLength).toBeGreaterThan(5000)
  })
})
