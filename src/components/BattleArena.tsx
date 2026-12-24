import { CLASSES } from '../data/classes'
import type { BattleState, Fighter } from '../logic/battleEngine'
import { Sprite } from './Sprite'

export interface BattleArenaProps {
  state: BattleState
  onClose?: () => void
}

function FighterCard({ fighter, label }: { fighter: Fighter; label: string }) {
  const color = CLASSES.find((c) => c.name === fighter.name)?.color ?? '#5fe0c0'
  const pct = Math.max(0, Math.min(100, Math.round((fighter.hp / fighter.maxHp) * 100)))

  return (
    <div className="rounded-lg border border-white/15 bg-black/35 p-3">
      <div className="mb-2 flex items-center justify-between text-xs">
        <span className="opacity-70">{label}</span>
        <span className="pixel text-[11px]" style={{ color }}>{fighter.name}</span>
      </div>

      <div className="mx-auto my-2 flex h-24 w-24 items-center justify-center">
        <Sprite color={color} name={fighter.name} />
      </div>

      <div className="mt-2 text-xs">
        <div className="mb-1 flex justify-between">
          <span>HP</span>
          <span>{fighter.hp}/{fighter.maxHp}</span>
        </div>
        <div className="h-3 overflow-hidden rounded bg-black/60 p-0.5">
          <div
            className="h-full rounded-sm transition-all duration-300"
            style={{ width: `${pct}%`, background: pct > 30 ? color : '#ff4d6d' }}
          />
        </div>
      </div>
    </div>
  )
}

export function BattleArena({ state, onClose }: BattleArenaProps) {
  return (
    <section className="panel space-y-4" aria-label="Arena de combate">
      <div className="flex items-center justify-between gap-2">
        <h2 className="pixel text-xs text-amber-300">Arena PvE · Turno {state.turn}</h2>
        {onClose && (
          <button type="button" className="btn alt !py-1.5 !px-3" onClick={onClose}>
            Salir
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FighterCard fighter={state.player} label="Tú" />
        <FighterCard fighter={state.enemy} label="Rival IA" />
      </div>
    </section>
  )
}
