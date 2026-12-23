import { ImageResponse } from '@vercel/og'
import { calculate } from '../src/logic/classCalculator'
import { decode, empty } from '../src/logic/shareUrl'
import { BRANCHES, maxPoints } from '../src/data/skills'
import type { Branch } from '../src/types/rpg.types'

export const config = { runtime: 'edge' }

export default async function handler(request: Request) {
  const { searchParams } = new URL(request.url)
  const levels = decode(searchParams.get('h') ?? '') ?? empty()
  const r = calculate(levels)

  const bars = (Object.keys(BRANCHES) as Branch[]).map((b) => ({
    type: 'div',
    props: {
      style: { display: 'flex', alignItems: 'center', gap: '16px', fontSize: '22px', marginBottom: '14px' },
      children: [
        { type: 'span', props: { style: { width: '170px', color: '#eafff8' }, children: BRANCHES[b].stat } },
        {
          type: 'div',
          props: {
            style: { display: 'flex', width: '320px', height: '22px', background: '#031215', borderRadius: '6px' },
            children: {
              type: 'div',
              props: {
                style: {
                  width: `${Math.round((r.points[b] / maxPoints(b)) * 100)}%`,
                  height: '100%',
                  background: BRANCHES[b].color,
                  borderRadius: '6px',
                },
              },
            },
          },
        },
        { type: 'span', props: { style: { color: '#eafff8' }, children: `${r.points[b]}/${maxPoints(b)}` } },
      ],
    },
  }))

  return new ImageResponse(
    {
      type: 'div',
      props: {
        style: {
          width: '1200px',
          height: '630px',
          display: 'flex',
          background: '#06262b',
          color: '#eafff8',
          padding: '48px',
          border: `14px solid ${r.hero.color}`,
          fontFamily: 'monospace',
          justifyContent: 'space-between',
          alignItems: 'center',
        },
        children: [
          {
            type: 'div',
            props: {
              style: { display: 'flex', flexDirection: 'column', width: '64%' },
              children: [
                { type: 'span', props: { style: { fontSize: '24px', color: '#ffd23f', marginBottom: '14px' }, children: 'DEVCLASS RPG' } },
                { type: 'span', props: { style: { fontSize: '56px', fontWeight: 700, color: r.hero.color, marginBottom: '12px' }, children: r.hero.name } },
                { type: 'span', props: { style: { fontSize: '28px', color: '#ffd23f', marginBottom: '16px' }, children: `Nivel ${r.level}  ·  ${'★'.repeat(r.stars)}` } },
                { type: 'span', props: { style: { fontSize: '22px', color: '#c9e8e0', marginBottom: '28px' }, children: r.hero.motto } },
                ...bars,
              ],
            },
          },
          {
            type: 'div',
            props: {
              style: {
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                width: '32%',
                height: '100%',
                background: '#0a3a3d',
                borderRadius: '24px',
                border: `6px solid ${r.hero.color}`,
                padding: '24px',
              },
              children: [
                { type: 'span', props: { style: { fontSize: '96px', color: r.hero.color, marginBottom: '24px' }, children: '★' } },
                { type: 'span', props: { style: { fontSize: '22px', color: '#ffd23f', textAlign: 'center' }, children: 'devclass-rpg' } },
                { type: 'span', props: { style: { fontSize: '18px', color: '#9fe3d2', marginTop: '8px' }, children: 'Descubre tu clase' } },
              ],
            },
          },
        ],
      },
    } as never,
    { width: 1200, height: 630 },
  )
}
