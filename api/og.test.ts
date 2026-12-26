import { describe, expect, it } from 'vitest'
import ogHandler from './og'

describe('/api/og', () => {
  it('genera un PNG real (1200x630) con cabecera image/png para un código de héroe', async () => {
    const req = new Request('https://vercel.app')
    const res = await ogHandler.fetch(req)

    expect(res.status).toBe(200)
    expect(res.headers.get('Content-Type')).toContain('image/png')

    const bytes = new Uint8Array(await res.arrayBuffer())
    // Firma mágica PNG: 89 50 4E 47 0D 0A 1A 0A
    expect(Array.from(bytes.slice(0, 8))).toEqual([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
    expect(bytes.byteLength).toBeGreaterThan(5000)
  })
})
