import { Sprite } from './Sprite'
import { BRANCHES, maxPoints } from '../data/skills'
import { calculate } from '../logic/classCalculator'
import type { Branch } from '../types/rpg.types'

const RARITY = ['Común', 'Rara', 'Épica', 'Mítica', 'Legendaria'] as const

export function CharacterSheet({ r, summons }: { r: ReturnType<typeof calculate>; summons: number }) {
  const tier = Math.min(4, r.hero.req.length)
  return (
    <div key={summons} className={`card rarity-${tier} ${summons ? 'summon' : ''}`} style={{ '--c': r.hero.color } as React.CSSProperties}>
      <div className="art">
        <span className="pixel absolute left-3 top-3 text-[10px]">Nv {r.level}</span>
        <span className="pixel rarity-badge absolute right-3 top-3 text-[8px]">{RARITY[tier]}</span>
        <div className="float w-4/5"><Sprite color={r.hero.color} name={r.hero.name} /></div>
        <div className="stars" aria-label={`${r.stars} de 5 estrellas`}>
          {Array.from({ length: r.stars }, (_, i) => <span key={i} style={{ animationDelay: `${i * 0.12}s` }}>★</span>)}
        </div>
      </div>
      <h2 className="pixel mt-4 text-sm">{r.hero.name}</h2>
      <p className="mt-1 text-sm opacity-80">{r.hero.motto}</p>
      {(Object.keys(BRANCHES) as Branch[]).map((b) => (
        <div key={b} className="mt-2 text-xs">
          <div className="flex justify-between"><span>{BRANCHES[b].stat}</span><span>{r.points[b]}/{maxPoints(b)}</span></div>
          <div className="h-2 bg-black/40"><div className="h-full transition-all duration-500" style={{ width: `${(r.points[b] / maxPoints(b)) * 100}%`, background: BRANCHES[b].color }} /></div>
        </div>
      ))}
    </div>
  )
}
