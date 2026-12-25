import { useEffect, useState } from 'react'
import { CLASSES } from '../data/classes'
import { SKILLS } from '../data/skills'
import type { ActionId, BattleState, Fighter, TurnLog } from '../logic/battleEngine'
import { pickQuestion, type Tier } from '../logic/quiz'
import { tClassName, UI, useLang } from '../logic/i18n'
import { Sprite } from './Sprite'

export interface BattleArenaProps {
  state: BattleState
  playerLevels?: number[]
  onAction: (action: ActionId, overcharge?: boolean) => void
  onReset?: () => void
  onClose?: () => void
}

const ACTIONS: { id: ActionId; label: string; desc: string }[] = [
  { id: 'strike', label: 'Ataque', desc: 'Golpe directo' },
  { id: 'index', label: 'Indexación', desc: 'Penetra y baja DEF' },
  { id: 'patch', label: 'Parche', desc: 'Cura y protege' },
  { id: 'burst', label: 'Ráfaga', desc: 'Daño alto' },
]

interface CardFx {
  lunge?: 'left' | 'right'
  hit?: boolean
  heal?: boolean
  floatText?: string
  floatColor?: string
}

function FighterCard({ fighter, label, fx, animKey }: { fighter: Fighter; label: string; fx: CardFx; animKey: string }) {
  const [lang] = useLang()
  const color = CLASSES.find((c) => c.name === fighter.name)?.color ?? '#5fe0c0'
  const pct = Math.max(0, Math.min(100, Math.round((fighter.hp / fighter.maxHp) * 100)))

  const cardAnim = [
    fx.hit ? 'battle-shake battle-flash-hit' : '',
    fx.heal ? 'battle-flash-heal' : '',
  ]
    .filter(Boolean)
    .join(' ')

  const spriteAnim =
    fx.lunge === 'right'
      ? 'battle-lunge-right'
      : fx.lunge === 'left'
        ? 'battle-lunge-left'
        : ''

  return (
    <div key={animKey} className={`relative rounded-lg border border-white/15 bg-black/35 p-3 ${cardAnim}`}>
      {fx.floatText && (
        <span className="pixel battle-dmg-pop text-xs" style={{ color: fx.floatColor ?? '#ffd23f' }}>
          {fx.floatText}
        </span>
      )}

      <div className="mb-2 flex items-center justify-between text-xs">
        <span className="opacity-70">{label}</span>
        <span className="pixel text-[11px]" style={{ color }}>{tClassName(fighter.name, lang)}</span>
      </div>

      <div className={`mx-auto my-2 flex h-24 w-24 items-center justify-center ${spriteAnim}`}>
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

function computeFx(logs: TurnLog[], side: 'player' | 'enemy'): CardFx {
  if (logs.length === 0) return {}
  const ownAction = [...logs].reverse().find((l) => l.actor === side)
  const incoming = [...logs].reverse().find((l) => l.actor !== side)

  const fx: CardFx = {}
  if (ownAction && ownAction.healed === 0) {
    fx.lunge = side === 'player' ? 'right' : 'left'
  }
  if (ownAction && ownAction.healed > 0) {
    fx.heal = true
    fx.floatText = `+${ownAction.healed}`
    fx.floatColor = '#4ee6a8'
  }
  if (incoming && incoming.healed === 0) {
    if (incoming.evaded) {
      fx.floatText = 'ESQUIVA'
      fx.floatColor = '#93c5fd'
    } else if (incoming.damage > 0) {
      fx.hit = true
      fx.floatText = incoming.crit ? `-${incoming.damage}!` : `-${incoming.damage}`
      fx.floatColor = incoming.crit ? '#ffd23f' : '#ff4d6d'
    }
  }
  return fx
}

export function BattleArena({ state, playerLevels, onAction, onReset, onClose }: BattleArenaProps) {
  const [lang] = useLang()
  const t = UI[lang]
  const [overchargeUsed, setOverchargeUsed] = useState(false)
  const [challenge, setChallenge] = useState<ReturnType<typeof pickQuestion> | null>(null)
  const [timeLeft, setTimeLeft] = useState(15)
  const finished = state.winnerId !== null
  const lastLogs = state.log.slice(-2)
  const [activeLogLen, setActiveLogLen] = useState(0)

  useEffect(() => {
    if (state.log.length === 0) {
      setActiveLogLen(0)
      setOverchargeUsed(false)
      setChallenge(null)
      return
    }
    setActiveLogLen(state.log.length)
    const timer = setTimeout(() => setActiveLogLen(0), 850)
    return () => clearTimeout(timer)
  }, [state.log.length])

  useEffect(() => {
    if (!challenge) return
    if (timeLeft <= 0) {
      setChallenge(null)
      onAction('strike', false)
      return
    }
    const timer = setTimeout(() => setTimeLeft((t) => t - 1), 1000)
    return () => clearTimeout(timer)
  }, [challenge, timeLeft, onAction])

  const triggerOvercharge = () => {
    if (overchargeUsed || finished || challenge) return
    const candidates = SKILLS.map((skill, idx) => ({ skill, lvl: playerLevels?.[idx] ?? 0 })).filter((x) => x.lvl > 0)
    const pool = candidates.length > 0 ? candidates : SKILLS.map((skill) => ({ skill, lvl: 2 }))
    const picked = pool[Math.floor(Math.random() * pool.length)]
    const tier: Tier = picked.lvl >= 3 ? 3 : 2
    setOverchargeUsed(true)
    setTimeLeft(15)
    setChallenge(pickQuestion(picked.skill.id, tier))
  }

  const answerOvercharge = (correct: boolean) => {
    setChallenge(null)
    const attackAction: ActionId = state.player.cooldowns.burst === 0 ? 'burst' : 'strike'
    onAction(correct ? attackAction : 'strike', correct)
  }

  const recentTurnLogs = activeLogLen > 0 ? lastLogs : []
  const playerFx = computeFx(recentTurnLogs, 'player')
  const enemyFx = computeFx(recentTurnLogs, 'enemy')

  return (
    <section className="panel space-y-4" aria-label="Arena de combate">
      <div className="flex items-center justify-between gap-2">
        <h2 className="pixel text-xs text-amber-300">{t.arenaTitle(state.turn)}</h2>
        {!finished && (
            <button
              type="button"
              className="btn !py-1.5 !px-3 disabled:opacity-45"
              disabled={overchargeUsed || Boolean(challenge)}
              onClick={triggerOvercharge}
            >
              ⚡ {t.overcharge} {overchargeUsed ? '(0/1)' : '(1/1)'}
            </button>
          )}
          {onClose && (
          <button type="button" className="btn alt !py-1.5 !px-3" onClick={onClose}>
            Salir
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FighterCard fighter={state.player} label={t.you} fx={playerFx} animKey={`p-${activeLogLen}`} />
        <FighterCard fighter={state.enemy} label={t.rivalAi} fx={enemyFx} animKey={`e-${activeLogLen}`} />
      </div>

      {challenge && (
        <div className="rounded-lg border-2 border-sky-400 bg-slate-950/90 p-3 space-y-2.5">
          <div className="flex items-center justify-between text-xs text-sky-300">
            <span className="pixel text-[10px]">⚡ SOBRECARGA · {challenge.skillId}</span>
            <span className="font-bold">{timeLeft}s</span>
          </div>
          <p className="text-xs font-semibold text-white">{challenge.prompt}</p>
          {challenge.code && (
            <pre className="overflow-x-auto rounded bg-black/70 p-2 text-[11px] text-emerald-300">{challenge.code}</pre>
          )}
          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {challenge.options.map((opt, idx) => (
              <button
                key={idx}
                type="button"
                className="btn alt !py-2 !px-2.5 text-left text-[11px] normal-case"
                onClick={() => answerOvercharge(opt.correct)}
              >
                {opt.text}
              </button>
            ))}
          </div>
        </div>
      )}

      {lastLogs.length > 0 && (
        <div className="rounded border border-white/10 bg-black/40 p-2 text-xs space-y-1">
          {lastLogs.map((entry, idx) => {
            const actorName = entry.actor === 'player' ? 'Tú' : 'Rival'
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
              ? '{t.victory}'
              : state.winnerId === 'enemy'
                ? '{t.defeat}'
                : '{t.draw}'}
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
            const disabled = cd > 0 || Boolean(challenge)
            return (
              <button
                key={act.id}
                type="button"
                className="btn !py-2 !px-2 text-left flex flex-col gap-0.5 disabled:opacity-45"
                disabled={disabled}
                onClick={() => onAction(act.id, false)}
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
