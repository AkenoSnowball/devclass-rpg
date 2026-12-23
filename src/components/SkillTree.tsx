import { Code, Server, Database, Cloud } from 'lucide-react'
import { BRANCHES, SKILLS } from '../data/skills'
import type { Branch, Levels } from '../types/rpg.types'
const ICONS = { front: Code, back: Server, data: Database, ops: Cloud }
export function SkillTree({ levels, onCycle }: { levels: Levels; onCycle: (i: number) => void }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {(Object.keys(BRANCHES) as Branch[]).map((b) => {
        const Icon = ICONS[b]
        return (
          <section key={b} className="panel">
            <h3 className="mb-2 flex items-center gap-2 font-bold" style={{ color: BRANCHES[b].color }}><Icon size={18} />{BRANCHES[b].name}</h3>
            {SKILLS.map((s, i) => s.branch === b && (
              <button key={s.id} onClick={() => onCycle(i)} className={`skill ${levels[i] ? 'on' : ''}`} aria-label={`${s.name}: dominio ${levels[i]} de 3`}>
                <span>{s.name}</span>
                <span className="tracking-widest text-rose-400">{'★'.repeat(levels[i])}<span className="text-white/25">{'★'.repeat(3 - levels[i])}</span></span>
              </button>
            ))}
          </section>
        )
      })}
    </div>
  )
}
