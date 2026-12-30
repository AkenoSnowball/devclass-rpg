import { Sprite } from './Sprite'
import { Scene } from './Scene'
import { BRANCHES, maxPoints } from '../data/skills'
import { calculate } from '../logic/classCalculator'
import { tBranchStat, tClassMotto, tClassName, tRarity, UI, useLang } from '../logic/i18n'
import type { Branch } from '../types/rpg.types'

const RARITY = ['Común', 'Rara', 'Épica', 'Mítica', 'Legendaria'] as const

export function CharacterSheet({ r, summons }: { r: ReturnType<typeof calculate>; summons: number }) {
  const [lang] = useLang()
  const t = UI[lang]
  const tier = Math.min(4, r.hero.req.length)
  const lvlTier = r.level >= 5 ? 'lvl-high' : r.level >= 3 ? 'lvl-mid' : 'lvl-low'
  return (
    <div className="tilt" onPointerMove={(e) => {
      const b = e.currentTarget.getBoundingClientRect()
      const x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height
      e.currentTarget.style.setProperty('--rx', `${(0.5 - y) * 10}deg`)
      e.currentTarget.style.setProperty('--ry', `${(x - 0.5) * 12}deg`)
      e.currentTarget.style.setProperty('--mx', `${x * 100}%`)
      e.currentTarget.style.setProperty('--my', `${y * 100}%`)
    }} onPointerLeave={(e) => e.currentTarget.removeAttribute('style')}>
    <div key={summons} className={`card rarity-${tier} ${lvlTier} ${summons ? 'summon' : ''}`} style={{ '--c': r.hero.color, '--class-primary': r.hero.color, '--class-glow': `${r.hero.color}66`, '--rarity-accent': r.hero.color } as React.CSSProperties}>
      <div className="art">
        <Scene color={r.hero.color} branch={r.hero.req[0]} />
        {Array.from({ length: 10 }, (_, i) => <i key={i} className="spark" style={{ left: `${(i * 37) % 95}%`, animationDelay: `${i * 0.45}s` }} />)}
        <span className="pixel card-lvl absolute left-3 top-3 text-[10px]">{t.lvlShort} {r.level}</span>
        <span className="pixel rarity-badge absolute right-3 top-3 text-[8px]">{tRarity(tier, lang)}</span>
        <div className="float relative mt-6 w-[88%]"><Sprite color={r.hero.color} name={r.hero.name} alt={tClassName(r.hero.name, lang)} /></div>
        <div className="stars" aria-label={`${r.stars} de 5 estrellas`}>
          {Array.from({ length: r.stars }, (_, i) => <span key={i} style={{ animationDelay: `${i * 0.12}s` }}>★</span>)}
        </div>
      </div>
      <h2 className="pixel mt-4 text-sm">{tClassName(r.hero.name, lang)}</h2>
      <p className="mt-1 text-sm opacity-80">{tClassMotto(r.hero.name, lang)}</p>
      {(Object.keys(BRANCHES) as Branch[]).map((b) => (
        <div key={b} className="mt-2 text-xs">
          <div className="flex justify-between"><span>{tBranchStat(b, lang)}</span><span>{r.points[b]}/{maxPoints(b)}</span></div>
          <div className="h-2 bg-black/40"><div className="h-full transition-all duration-500" style={{ width: `${(r.points[b] / maxPoints(b)) * 100}%`, background: BRANCHES[b].color }} /></div>
        </div>
      ))}
    </div>
    </div>
  )
}
