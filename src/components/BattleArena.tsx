import { CLASSES } from '../data/classes'
import type { ActionId, BattleState, Fighter } from '../logic/battleEngine'
import { Sprite } from './Sprite'

export interface BattleArenaProps {
  state: BattleState
  onAction: (action: ActionId) => void
  onReset?: () => void
  onClose?: () => void
}

const ACTIONS: { id: ActionId; label: string; desc: string }[] = [
  { id: 'strike', label: 'Ataque', desc: 'Golpe directo' },
  { id: 'index', label: 'Indexación', desc: 'Penetra y baja DEF' },
  { id: 'patch', label: 'Parche', desc: 'Cura y protege' },
  { id: 'burst', label: 'Ráfaga', desc: 'Daño alto' },
]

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

export function BattleArena({ state, onAction, onReset, onClose }: BattleArenaProps) {
  const finished = state.winnerId !== null
  const lastLogs = state.log.slice(-2)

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

      {lastLogs.length > 0 && (
        <div className="rounded border border-white/10 bg-black/40 p-2 text-xs space-y-1">
          {lastLogs.map((entry, idx) => {
            const actorName = entry.actor === 'player' ? state.player.name : state.enemy.name
            const actLabel = ACTIONS.find((a) => a.id === entry.action)?.label ?? entry.action
            return (
              <div key={`${entry.turn}-${entry.actor}-${idx}`} className="opacity-85">
                T{entry.turn} · <strong>{actorName}</strong> usa {actLabel}
                {entry.evaded
                  ? ' (esquivado)'
                  : entry.healed > 0
                    ? ` (+${entry.healed} HP)`
                    : ` (-${entry.damage} HP${entry.crit ? ' ¡CRÍTICO!' : ''})`}
              </div>
            )
          })}
        </div>
      )}

      {finished ? (
        <div className="rounded-lg border border-amber-300/30 bg-amber-400/10 p-3 text-center space-y-2">
          <p className="pixel text-xs text-amber-300">
            {state.winnerId === 'player'
              ? '¡Victoria en el duelo!'
              : state.winnerId === 'enemy'
                ? 'Derrota en el duelo'
                : 'Empate técnico'}
          </p>
          {onReset && (
            <button type="button" className="btn !py-1.5 !px-4" onClick={onReset}>
              Revancha
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {ACTIONS.map((act) => {
            const cd = state.player.cooldowns[act.id]
            const disabled = cd > 0
            return (
              <button
                key={act.id}
                type="button"
                className="btn !py-2 !px-2 text-left flex flex-col gap-0.5 disabled:opacity-45"
                disabled={disabled}
                onClick={() => onAction(act.id)}
              >
                <span className="pixel text-[10px]">
                  {act.label} {cd > 0 ? `(${cd})` : ''}
                </span>
                <span className="text-[11px] font-normal opacity-80">{act.desc}</span>
              </button>
            )
          })}
        </div>
      )}
    </section>
  )
}
