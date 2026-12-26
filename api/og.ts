import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { ImageResponse } from '@vercel/og'
import { BRANCHES } from '../src/data/skills'
import { calculate } from '../src/logic/classCalculator'
import { decode, empty } from '../src/logic/shareUrl'
import type { Branch } from '../src/types/rpg.types'

const MAX_POINTS: Record<Branch, number> = {
  front: 24,
  back: 21,
  data: 18,
  ops: 18,
}

const slugify = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '-')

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

type VNode = { type: string; props: Record<string, unknown> }
const h = (type: string, props: Record<string, unknown>, ...children: unknown[]): VNode => ({
  type,
  props: {
    ...props,
    children: children.length === 0 ? undefined : children.length === 1 ? children[0] : children,
  },
})

export default {
  async fetch(request: Request) {
    try {
      const code = new URL(request.url).searchParams.get('h') ?? ''
      const levels = decode(code) ?? empty()
      const { points, hero, level, stars } = calculate(levels)
      const spriteUri = loadHeroSpriteDataUri(hero.name)

      const statRows = (['front', 'back', 'data', 'ops'] as Branch[]).map((b) => {
        const pct = Math.min(100, Math.round((points[b] / MAX_POINTS[b]) * 100))
        return h(
          'div',
          {
            key: b,
            style: {
              display: 'flex',
              alignItems: 'center',
              marginBottom: '18px',
            },
          },
          h(
            'div',
            {
              style: {
                width: '185px',
                color: '#eafff8',
                fontSize: '22px',
              },
            },
            BRANCHES[b].stat,
          ),
          h(
            'div',
            {
              style: {
                display: 'flex',
                width: '330px',
                height: '24px',
                borderRadius: '6px',
                backgroundColor: '#031215',
                overflow: 'hidden',
              },
            },
            h('div', {
              style: {
                width: `${pct}%`,
                height: '100%',
                borderRadius: '6px',
                backgroundColor: BRANCHES[b].color,
              },
            }),
          ),
          h(
            'div',
            {
              style: {
                marginLeft: '16px',
                color: '#eafff8',
                fontSize: '22px',
              },
            },
            `${points[b]}/${MAX_POINTS[b]}`,
          ),
        )
      })

      const artNode = spriteUri
        ? h('img', {
            src: spriteUri,
            width: 260,
            height: 260,
            style: {
              width: '260px',
              height: '260px',
              objectFit: 'contain',
              imageRendering: 'pixelated',
            },
          })
        : h(
            'div',
            {
              style: {
                color: hero.color,
                fontSize: '130px',
                lineHeight: 1,
              },
            },
            '★',
          )

      const root = h(
        'div',
        {
          style: {
            display: 'flex',
            width: '100%',
            height: '100%',
            backgroundColor: '#06262b',
            padding: '14px',
            fontFamily: 'monospace',
          },
        },
        h(
          'div',
          {
            style: {
              display: 'flex',
              width: '100%',
              height: '100%',
              borderRadius: '24px',
              border: `12px solid ${hero.color}`,
              padding: '38px 46px',
              justifyContent: 'space-between',
              alignItems: 'stretch',
            },
          },
          h(
            'div',
            {
              style: {
                display: 'flex',
                flexDirection: 'column',
                width: '650px',
              },
            },
            h(
              'div',
              {
                style: {
                  color: '#ffd23f',
                  fontSize: '26px',
                  fontWeight: 700,
                  marginBottom: '12px',
                },
              },
              'DEVCLASS RPG',
            ),
            h(
              'div',
              {
                style: {
                  color: hero.color,
                  fontSize: '58px',
                  fontWeight: 700,
                  lineHeight: 1.05,
                  marginBottom: '14px',
                },
              },
              hero.name,
            ),
            h(
              'div',
              {
                style: {
                  color: '#ffd23f',
                  fontSize: '28px',
                  marginBottom: '16px',
                },
              },
              `Nivel ${level}  ·  ${'★'.repeat(stars)}`,
            ),
            h(
              'div',
              {
                style: {
                  color: '#c9e8e0',
                  fontSize: '22px',
                  marginBottom: '34px',
                },
              },
              hero.motto,
            ),
            h(
              'div',
              {
                style: {
                  display: 'flex',
                  flexDirection: 'column',
                },
              },
              ...statRows,
            ),
          ),
          h(
            'div',
            {
              style: {
                display: 'flex',
                flexDirection: 'column',
                width: '376px',
                borderRadius: '24px',
                backgroundColor: '#0a3a3d',
                border: `6px solid ${hero.color}`,
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '36px 20px 32px',
              },
            },
            artNode,
            h(
              'div',
              {
                style: {
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                },
              },
              h(
                'div',
                {
                  style: {
                    color: '#ffd23f',
                    fontSize: '24px',
                    fontWeight: 700,
                    marginBottom: '8px',
                  },
                },
                'devclass-rpg.vercel.app',
              ),
              h(
                'div',
                {
                  style: {
                    color: '#9fe3d2',
                    fontSize: '18px',
                  },
                },
                'Descubre tu clase',
              ),
            ),
          ),
        ),
      )

      return new ImageResponse(root as never, {
        width: 1200,
        height: 630,
        headers: {
          'Cache-Control': 'public, max-age=3600',
        },
      })
    } catch (err) {
      return new Response(String(err), { status: 500 })
    }
  },
}
