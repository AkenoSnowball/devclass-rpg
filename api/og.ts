import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { ImageResponse } from '@vercel/og'
import { BRANCH_META, HERO_CLASSES, calculate, decode, empty, type Branch, type Lang } from './_lib/heroEval.js'

const slugify = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '-')

const RARITY_STYLES = [
  { es: 'COMUN', en: 'COMMON', outer: '#64748b', inner: '#94a3b8', glow: '#334155' },
  { es: 'RARA', en: 'RARE', outer: '#2563eb', inner: '#38bdf8', glow: '#1d4ed8' },
  { es: 'EPICA', en: 'EPIC', outer: '#d97706', inner: '#ffd23f', glow: '#b45309' },
  { es: 'MITICA', en: 'MYTHIC', outer: '#9333ea', inner: '#e879f9', glow: '#7e22ce' },
  { es: 'LEGENDARIA', en: 'LEGENDARY', outer: '#e11d48', inner: '#ffd23f', glow: '#be123c' },
]

function loadAssetDataUri(relPath: string): string | null {
  try {
    const filePath = join(process.cwd(), 'public', 'assets', relPath)
    const base64 = readFileSync(filePath).toString('base64')
    return `data:image/png;base64,${base64}`
  } catch {
    return null
  }
}

function loadHeroSpriteDataUri(heroName: string): string | null {
  const slug = slugify(heroName)
  return (
    loadAssetDataUri(join('characters-action', `${slug}.png`)) ??
    loadAssetDataUri(join('characters', `${slug}.png`))
  )
}

function resolveLang(url: URL, request: Request): Lang {
  const param = url.searchParams.get('lang')?.toLowerCase()
  if (param === 'en' || param === 'es') return param
  const accept = request.headers.get('accept-language')?.toLowerCase() ?? ''
  return accept.startsWith('en') ? 'en' : 'es'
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
      const url = new URL(request.url)
      const code = url.searchParams.get('h') ?? ''
      const lang = resolveLang(url, request)
      const levels = decode(code) ?? empty()
      const { points, heroDef, level, stars } = calculate(levels)

      const spriteUri = loadHeroSpriteDataUri(heroDef.name)
      const emblemUri = loadAssetDataUri(join('brand', 'emblema.png'))
      const rarity = RARITY_STYLES[Math.min(4, Math.max(0, stars - 1))]
      const rarityLabel = lang === 'en' ? rarity.en : rarity.es
      const idx = HERO_CLASSES.findIndex((c) => c.name === heroDef.name)
      const cardNo = `#${String((idx >= 0 ? idx : 0) + 1).padStart(2, '0')}/${String(HERO_CLASSES.length).padStart(2, '0')}`

      const displayName = lang === 'en' ? heroDef.nameEn : heroDef.name
      const displayMotto = lang === 'en' ? heroDef.mottoEn : heroDef.motto
      const levelText = lang === 'en' ? `LV ${level}` : `NV ${level}`
      const starsText = '*'.repeat(stars) + '-'.repeat(Math.max(0, 5 - stars))
      const ctaText = lang === 'en' ? 'Summon your dev class' : 'Invoca tu clase dev'
      const domainLabel = ['devclass-rpg', 'vercel', 'app'].join('.')

      const statRows = (['front', 'back', 'data', 'ops'] as Array<Branch>).map((b) => {
        const meta = BRANCH_META[b]
        const pct = Math.min(100, Math.round((points[b] / meta.max) * 100))
        return h(
          'div',
          { key: b, style: { display: 'flex', alignItems: 'center', marginBottom: '16px' } },
          h(
            'div',
            { style: { width: '175px', color: '#e2e8f0', fontSize: '21px', fontWeight: 700 } },
            lang === 'en' ? meta.statEn : meta.statEs,
          ),
          h(
            'div',
            {
              style: {
                display: 'flex',
                width: '320px',
                height: '24px',
                borderRadius: '6px',
                backgroundColor: '#090d1f',
                border: '2px solid #1e293b',
                overflow: 'hidden',
              },
            },
            h('div', { style: { width: `${pct}%`, height: '100%', backgroundColor: meta.color } }),
          ),
          h(
            'div',
            { style: { marginLeft: '14px', color: '#f8fafc', fontSize: '21px', fontWeight: 700 } },
            `${points[b]}/${meta.max}`,
          ),
        )
      })

      const artNode = spriteUri
        ? h('img', {
            src: spriteUri,
            width: 280,
            height: 280,
            style: { width: '280px', height: '280px', objectFit: 'contain', imageRendering: 'pixelated' },
          })
        : h('div', { style: { color: heroDef.color, fontSize: '130px', lineHeight: 1 } }, '*')

      const root = h(
        'div',
        {
          style: {
            display: 'flex',
            width: '100%',
            height: '100%',
            backgroundColor: '#050814',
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
              border: `8px solid ${rarity.outer}`,
              backgroundColor: '#090e24',
              padding: '6px',
            },
          },
          h(
            'div',
            {
              style: {
                display: 'flex',
                width: '100%',
                height: '100%',
                borderRadius: '18px',
                border: `3px solid ${rarity.inner}`,
                backgroundColor: '#0b122b',
                padding: '30px 38px',
                justifyContent: 'space-between',
                alignItems: 'stretch',
              },
            },
            h(
              'div',
              { style: { display: 'flex', flexDirection: 'column', width: '640px', justifyContent: 'space-between' } },
              h(
                'div',
                { style: { display: 'flex', flexDirection: 'column' } },
                h(
                  'div',
                  { style: { display: 'flex', alignItems: 'center', marginBottom: '12px' } },
                  emblemUri
                    ? h('img', {
                        src: emblemUri,
                        width: 34,
                        height: 34,
                        style: { width: '34px', height: '34px', marginRight: '12px', imageRendering: 'pixelated' },
                      })
                    : null,
                  h(
                    'div',
                    { style: { color: '#ffd23f', fontSize: '22px', fontWeight: 700, letterSpacing: '1px' } },
                    'DEVCLASS RPG',
                  ),
                  h(
                    'div',
                    {
                      style: {
                        marginLeft: '16px',
                        padding: '3px 12px',
                        borderRadius: '6px',
                        backgroundColor: rarity.glow,
                        border: `2px solid ${rarity.inner}`,
                        color: '#ffffff',
                        fontSize: '16px',
                        fontWeight: 700,
                      },
                    },
                    `${rarityLabel} | ${cardNo}`,
                  ),
                ),
                h(
                  'div',
                  {
                    style: {
                      color: heroDef.color,
                      fontSize: '56px',
                      fontWeight: 700,
                      lineHeight: 1.05,
                      marginBottom: '10px',
                    },
                  },
                  displayName,
                ),
                h(
                  'div',
                  { style: { display: 'flex', alignItems: 'center', marginBottom: '12px' } },
                  h(
                    'div',
                    {
                      style: {
                        padding: '4px 12px',
                        borderRadius: '6px',
                        backgroundColor: '#172042',
                        color: '#ffd23f',
                        fontSize: '24px',
                        fontWeight: 700,
                        marginRight: '16px',
                      },
                    },
                    levelText,
                  ),
                  h('div', { style: { color: '#ffd23f', fontSize: '28px', letterSpacing: '3px' } }, starsText),
                ),
                h('div', { style: { color: '#cbd5e1', fontSize: '20px', marginBottom: '20px' } }, `"${displayMotto}"`),
              ),
              h('div', { style: { display: 'flex', flexDirection: 'column' } }, ...statRows),
            ),
            h(
              'div',
              {
                style: {
                  display: 'flex',
                  flexDirection: 'column',
                  width: '390px',
                  borderRadius: '20px',
                  backgroundColor: '#101938',
                  border: `4px solid ${heroDef.color}`,
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '24px 18px 22px',
                },
              },
              h(
                'div',
                {
                  style: {
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '330px',
                    height: '330px',
                    borderRadius: '16px',
                    backgroundColor: '#080d21',
                    border: `2px solid ${rarity.inner}`,
                  },
                },
                artNode,
              ),
              h(
                'div',
                { style: { display: 'flex', flexDirection: 'column', alignItems: 'center' } },
                h('div', { style: { color: '#ffd23f', fontSize: '22px', fontWeight: 700, marginBottom: '4px' } }, domainLabel),
                h('div', { style: { color: '#94a3b8', fontSize: '17px' } }, ctaText),
              ),
            ),
          ),
        ),
      )

      return new ImageResponse(root as never, {
        width: 1200,
        height: 630,
        headers: { 'Cache-Control': 'public, max-age=3600' },
      })
    } catch (err) {
      return new Response(String(err), { status: 500 })
    }
  },
}
