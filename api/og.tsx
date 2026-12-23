import { ImageResponse } from '@vercel/og'
import { calculate } from '../src/logic/classCalculator'
import { decode, empty } from '../src/logic/shareUrl'
import { BRANCHES, maxPoints } from '../src/data/skills'
import type { Branch } from '../src/types/rpg.types'

const FONT_URL = 'https://gstatic.com'

export default {
  async fetch(request: Request) {
    const { searchParams } = new URL(request.url)
    const levels = decode(searchParams.get('h') ?? '') ?? empty()
    const r = calculate(levels)

    let fontData: ArrayBuffer | null = null
    try {
      const res = await fetch(FONT_URL)
      if (res.ok) fontData = await res.arrayBuffer()
    } catch {
      /* fallback sin fuente remota */
    }

    return new ImageResponse(
      (
        <div
          style={{
            width: '1200px',
            height: '630px',
            display: 'flex',
            background: '#06262b',
            color: '#eafff8',
            padding: '44px',
            border: `12px solid ${r.hero.color}`,
            fontFamily: fontData ? 'PressStart' : 'monospace',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', width: '62%' }}>
            <span style={{ fontSize: '20px', color: '#ffd23f', marginBottom: '18px' }}>DEVCLASS RPG</span>
            <span style={{ fontSize: '44px', color: r.hero.color, marginBottom: '16px' }}>{r.hero.name}</span>
            <span style={{ fontSize: '22px', color: '#ffd23f', marginBottom: '18px' }}>
              Nivel {r.level} · {'★'.repeat(r.stars)}
            </span>
            <span style={{ fontSize: '18px', opacity: 0.85, lineHeight: 1.5, marginBottom: '28px' }}>{r.hero.motto}</span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {(Object.keys(BRANCHES) as Branch[]).map((b) => (
                <div key={b} style={{ display: 'flex', alignItems: 'center', gap: '14px', fontSize: '16px' }}>
                  <span style={{ width: '190px' }}>{BRANCHES[b].stat}</span>
                  <div style={{ display: 'flex', width: '280px', height: '18px', background: '#031215', borderRadius: '4px' }}>
                    <div
                      style={{
                        width: `${Math.round((r.points[b] / maxPoints(b)) * 100)}%`,
                        height: '100%',
                        background: BRANCHES[b].color,
                      }}
                    />
                  </div>
                  <span>{r.points[b]}/{maxPoints(b)}</span>
                </div>
              ))}
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              width: '34%',
              height: '100%',
              background: '#0a3a3d',
              borderRadius: '20px',
              border: `6px solid ${r.hero.color}`,
              padding: '24px',
            }}
          >
            <div style={{ fontSize: '84px', color: r.hero.color, marginBottom: '20px' }}>⚔️</div>
            <span style={{ fontSize: '16px', textAlign: 'center', color: '#ffd23f' }}>devclass-rpg.vercel.app</span>
          </div>
        </div>
      ),
      {
        width: 1200,
        height: 630,
        fonts: fontData ? [{ name: 'PressStart', data: fontData, style: 'normal', weight: 400 }] : [],
      },
    )
  },
}
