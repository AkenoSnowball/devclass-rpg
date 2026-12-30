import { useEffect, useState } from 'react'
import { CLASSES } from '../data/classes'
import { getClassAction, getClassCombatProfile, type AttackMoveStyle, type VfxKind } from '../data/classActions'
import { SKILLS } from '../data/skills'
import { trackEvent } from '../logic/telemetry'
import { getClassSpell, type ClassSpell } from '../data/spells'
import type { ActionId, BattleState, Fighter, TurnLog } from '../logic/battleEngine'
import { pickQuestion, type Tier } from '../logic/quiz'
import { tClassName, UI, useLang } from '../logic/i18n'
import { Sprite } from './Sprite'

export interface BattleArenaProps {
  state: BattleState
  playerLevels?: Array<number>
  onAction: (action: ActionId, overcharge?: boolean, spell?: boolean) => void
  onReset?: () => void
  onClose?: () => void
}

const ACTION_IDS: Array<ActionId> = ['strike', 'index', 'patch', 'burst']

interface CardFx {
  move?: { side: 'left' | 'right'; style: AttackMoveStyle }
  hit?: boolean
  heal?: boolean
  vfx?: VfxKind | null
  vfxColor?: string
  vfxFlip?: boolean
  floatText?: string
  floatColor?: string
}

function ActionVfx({ kind, color, flip }: { kind: VfxKind | null; color: string; flip?: boolean }) {
  if (!kind) return null
  const flipStyle = flip ? { transform: 'scaleX(-1)' } : undefined

  if (kind === 'slash') {
    return (
      <div className="vfx-layer" style={flipStyle}>
        <svg viewBox="0 0 64 64" className="vfx-slash h-24 w-24">
          <path d="M10 54 L54 10" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
          <path d="M14 50 L50 14" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="48" cy="16" r="4" fill="#ffd23f" />
        </svg>
      </div>
    )
  }
  if (kind === 'cross-slash') {
    return (
      <div className="vfx-layer" style={flipStyle}>
        <svg viewBox="0 0 64 64" className="vfx-cross h-28 w-28">
          <path d="M12 12 L52 52" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M52 12 L12 52" stroke={color} strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="32" cy="32" r="7" fill="#ffd23f" opacity="0.85" />
        </svg>
      </div>
    )
  }
  if (kind === 'pierce') {
    return (
      <div className="vfx-layer" style={flipStyle}>
        <svg viewBox="0 0 64 64" className="vfx-pierce h-24 w-24">
          <polygon points="32,6 58,32 32,58 6,32" fill="none" stroke="#38bdf8" strokeWidth="3.5" />
          <circle cx="32" cy="32" r="10" fill="none" stroke="#fff" strokeWidth="2" />
        </svg>
      </div>
    )
  }
  if (kind === 'arc') {
    return (
      <div className="vfx-layer" style={flipStyle}>
        <svg viewBox="0 0 64 64" className="vfx-arc h-28 w-28">
          <polyline points="16,10 34,26 22,34 48,54" fill="none" stroke="#fff" strokeWidth="4" strokeLinejoin="round" />
          <polyline points="16,10 34,26 22,34 48,54" fill="none" stroke={color} strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="48" cy="54" r="4" fill="#38bdf8" />
        </svg>
      </div>
    )
  }
  if (kind === 'flask') {
    return (
      <div className="vfx-layer" style={flipStyle}>
        <svg viewBox="0 0 64 64" className="vfx-flask h-24 w-24">
          <circle cx="22" cy="40" r="6" fill={color} opacity="0.7" />
          <circle cx="40" cy="34" r="8" fill="#fff" opacity="0.55" />
          <circle cx="32" cy="20" r="5" fill={color} />
          <circle cx="44" cy="46" r="4" fill="#4ee6a8" />
        </svg>
      </div>
    )
  }
  if (kind === 'arrow') {
    return (
      <div className="vfx-layer" style={flipStyle}>
        <svg viewBox="0 0 64 64" className="vfx-arrow h-24 w-24">
          <line x1="8" y1="32" x2="52" y2="32" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="12" y1="24" x2="42" y2="24" stroke={color} strokeWidth="2" strokeLinecap="round" />
          <line x1="12" y1="40" x2="42" y2="40" stroke={color} strokeWidth="2" strokeLinecap="round" />
          <polygon points="56,32 44,24 44,40" fill="#ffd23f" />
        </svg>
      </div>
    )
  }
  if (kind === 'vortex') {
    return (
      <div className="vfx-layer" style={flipStyle}>
        <svg viewBox="0 0 64 64" className="vfx-vortex h-28 w-28">
          <circle cx="32" cy="32" r="23" fill="none" stroke={color} strokeWidth="3.5" strokeDasharray="10 5" />
          <circle cx="32" cy="32" r="14" fill="none" stroke="#fff" strokeWidth="2.5" strokeDasharray="6 4" />
          <circle cx="32" cy="32" r="6" fill={color} opacity="0.6" />
        </svg>
      </div>
    )
  }
  if (kind === 'meteor') {
    return (
      <div className="vfx-layer" style={flipStyle}>
        <svg viewBox="0 0 64 64" className="vfx-meteor h-28 w-28">
          <line x1="52" y1="12" x2="26" y2="38" stroke="#ffd23f" strokeWidth="5" strokeLinecap="round" />
          <circle cx="24" cy="40" r="12" fill={color} opacity="0.65" />
          <circle cx="24" cy="40" r="6" fill="#fff" />
        </svg>
      </div>
    )
  }
  if (kind === 'rune') {
    return (
      <div className="vfx-layer">
        <svg viewBox="0 0 64 64" className="vfx-rune h-28 w-28">
          <circle cx="32" cy="32" r="24" fill="none" stroke="#c084fc" strokeWidth="3" strokeDasharray="6 4" />
          <polygon points="32,10 51,43 13,43" fill="none" stroke="#f0abfc" strokeWidth="2" />
          <polygon points="32,54 51,21 13,21" fill="none" stroke="#38bdf8" strokeWidth="2" />
        </svg>
      </div>
    )
  }
  return (
    <div className="vfx-layer">
      <svg viewBox="0 0 64 64" className="vfx-heal h-24 w-24">
        <path d="M20 42v-8m-4 4h8M44 36v-8m-4 4h8M32 24v-10m-5 5h10" stroke="#4ee6a8" strokeWidth="3" strokeLinecap="round" />
      </svg>
    </div>
  )
}

function FighterCard({ fighter, label, heroLabel, fx, animKey }: { fighter: Fighter; label: string; heroLabel: string; fx: CardFx; animKey: string }) {
  const color = CLASSES.find((c) => c.name === fighter.name)?.color ?? '#5fe0c0'
  const pct = Math.max(0, Math.min(100, Math.round((fighter.hp / fighter.maxHp) * 100)))
  const shielded = fighter.guard > 0

  const cardAnim = [
    fx.hit ? 'battle-shake battle-flash-hit' : '',
    fx.heal ? 'battle-flash-heal' : '',
    shielded ? 'fighter-shielded' : '',
  ]
    .filter(Boolean)
    .join(' ')

  const spriteAnim = fx.heal
    ? 'battle-heal-pulse'
    : fx.move
      ? `battle-${fx.move.style}-${fx.move.side}`
      : ''

  return (
    <div key={animKey} className={`relative rounded-lg border border-white/15 bg-black/35 p-3 ${cardAnim}`}>
      {fx.floatText && (
        <span className="pixel battle-dmg-pop text-xs" style={{ color: fx.floatColor ?? '#ffd23f' }}>
          {fx.floatText}
        </span>
      )}

      <div className="mb-2 flex items-center justify-between text-xs">
        <span className="opacity-70 flex items-center gap-1.5">
          {label}
          {shielded && <span className="rounded bg-sky-400/20 px-1.5 py-0.5 text-[10px] text-sky-300">🛡</span>}
        </span>
        <span className="pixel text-[11px]" style={{ color }}>{heroLabel}</span>
      </div>

      <div className={`relative mx-auto my-2 flex h-24 w-24 items-center justify-center ${spriteAnim}`}>
        <Sprite color={color} name={fighter.name} />
        <ActionVfx kind={fx.vfx ?? null} color={fx.vfxColor ?? color} flip={fx.vfxFlip} />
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

function resolveAttackVfx(attackerName: string, action: ActionId, turn: number): VfxKind {
  if (action === 'patch') return 'heal'
  const profile = getClassCombatProfile(attackerName)
  const base = profile.vfxByAction[action]
  if (turn % 2 === 0 && action === 'strike') {
    const alternates: Array<VfxKind> = ['slash', 'cross-slash', 'arc', 'arrow']
    const idx = (alternates.indexOf(base) + 1) % alternates.length
    return alternates[idx]
  }
  return base
}

function computeFx(
  logs: Array<TurnLog>,
  side: 'player' | 'enemy',
  ownHeroName: string,
  attackerHeroName: string,
  evadeText: string,
): CardFx {
  if (logs.length === 0) return {}
  const ownAction = [...logs].reverse().find((l) => l.actor === side)
  const incoming = [...logs].reverse().find((l) => l.actor !== side)
  const ownProfile = getClassCombatProfile(ownHeroName)
  const attackerColor = CLASSES.find((c) => c.name === attackerHeroName)?.color ?? '#ffd23f'

  const fx: CardFx = {}
  if (ownAction && ownAction.healed === 0) {
    fx.move = {
      side: side === 'player' ? 'right' : 'left',
      style: ownAction.action === 'burst' ? 'slam' : ownProfile.moveStyle,
    }
  }
  if (ownAction && ownAction.healed > 0) {
    fx.heal = true
    fx.vfx = 'heal'
    fx.floatText = `+${ownAction.healed}`
    fx.floatColor = '#4ee6a8'
  }
  if (incoming && incoming.healed === 0) {
    if (incoming.evaded) {
      fx.floatText = evadeText
      fx.floatColor = '#93c5fd'
    } else if (incoming.damage > 0) {
      fx.hit = true
      fx.vfxFlip = side === 'player'
      const boosted = incoming.crit || incoming.overcharged || incoming.spellCast
      fx.floatText = boosted ? `-${incoming.damage}!` : `-${incoming.damage}`
      fx.floatColor = incoming.spellCast
        ? '#c084fc'
        : incoming.overcharged
          ? '#38bdf8'
          : incoming.crit
            ? '#ffd23f'
            : '#ff4d6d'

      if (incoming.spellCast) {
        fx.vfx = 'rune'
        fx.vfxColor = '#c084fc'
      } else if (incoming.overcharged) {
        fx.vfx = 'meteor'
        fx.vfxColor = '#38bdf8'
      } else {
        fx.vfx = resolveAttackVfx(attackerHeroName, incoming.action, incoming.turn)
        fx.vfxColor = incoming.crit ? '#ffd23f' : attackerColor
      }
    }
  }
  return fx
}

export function BattleArena({ state, playerLevels, onAction, onReset, onClose }: BattleArenaProps) {
  const [lang] = useLang()
  const t = UI[lang]
  const finished = state.winnerId !== null
  const lastLogs = state.log.slice(-2)
  const [activeLogLen, setActiveLogLen] = useState(0)

  const [overchargeUsed, setOverchargeUsed] = useState(false)
  const [challenge, setChallenge] = useState<ReturnType<typeof pickQuestion> | null>(null)
  const [timeLeft, setTimeLeft] = useState(15)

  const [spellUsed, setSpellUsed] = useState(false)
  const [activeSpell, setActiveSpell] = useState<{ spell: ClassSpell; pool: Array<string>; step: number } | null>(null)
  const [spellTime, setSpellTime] = useState(6)

  const busy = Boolean(challenge || activeSpell)

  useEffect(() => {
    if (state.log.length === 0) {
      setActiveLogLen(0)
      setOverchargeUsed(false)
      setChallenge(null)
      setSpellUsed(false)
      setActiveSpell(null)
      return
    }
    setActiveLogLen(state.log.length)
    const timer = setTimeout(() => setActiveLogLen(0), 850)
    return () => clearTimeout(timer)
  }, [state.log.length])

  useEffect(() => {
    if (!challenge) return
    if (timeLeft <= 0) {
      trackEvent('overcharge_used', { outcome: 'timeout', skill: challenge.skillId })
      setChallenge(null)
      onAction('strike', false, false)
      return
    }
    const timer = setTimeout(() => setTimeLeft((sec) => sec - 1), 1000)
    return () => clearTimeout(timer)
  }, [challenge, timeLeft, onAction])

  useEffect(() => {
    if (!activeSpell) return
    if (spellTime <= 0) {
      trackEvent('spell_used', { outcome: 'timeout', hero: state.player.name })
      setActiveSpell(null)
      onAction('strike', false, false)
      return
    }
    const timer = setTimeout(() => setSpellTime((sec) => sec - 1), 1000)
    return () => clearTimeout(timer)
  }, [activeSpell, spellTime, onAction])

  const triggerOvercharge = () => {
    if (overchargeUsed || finished || busy) return
    const candidates = SKILLS.map((skill, idx) => ({ skill, lvl: playerLevels?.[idx] ?? 0 })).filter((x) => x.lvl > 0)
    const pool = candidates.length > 0 ? candidates : SKILLS.map((skill) => ({ skill, lvl: 2 }))
    const picked = pool[Math.floor(Math.random() * pool.length)]
    const tier: Tier = picked.lvl >= 3 ? 3 : 2
    setOverchargeUsed(true)
    setTimeLeft(15)
    setChallenge(pickQuestion(picked.skill.id, tier))
  }

  const answerOvercharge = (correct: boolean) => {
    trackEvent('overcharge_used', {
      outcome: correct ? 'success' : 'fail',
      skill: challenge?.skillId ?? 'unknown',
    })
    setChallenge(null)
    const attackAction: ActionId = state.player.cooldowns.burst === 0 ? 'burst' : 'strike'
    onAction(correct ? attackAction : 'strike', correct, false)
  }

  const triggerSpell = () => {
    if (spellUsed || finished || busy) return
    const spell = getClassSpell(state.player.name)
    const shuffled = [...spell.tokens].sort(() => Math.random() - 0.5)
    if (shuffled.join('') === spell.tokens.join('')) {
      shuffled.reverse()
    }
    setSpellUsed(true)
    setSpellTime(6)
    setActiveSpell({ spell, pool: shuffled, step: 0 })
  }

  const pickSpellToken = (token: string) => {
    if (!activeSpell) return
    const expected = activeSpell.spell.tokens[activeSpell.step]
    if (token !== expected) {
      trackEvent('spell_used', { outcome: 'fail', hero: state.player.name })
      setActiveSpell(null)
      onAction('strike', false, false)
      return
    }
    const nextStep = activeSpell.step + 1
    if (nextStep >= activeSpell.spell.tokens.length) {
      trackEvent('spell_used', { outcome: 'success', hero: state.player.name })
      setActiveSpell(null)
      onAction('strike', false, true)
    } else {
      setActiveSpell({ ...activeSpell, step: nextStep })
    }
  }

  const recentTurnLogs = activeLogLen > 0 ? lastLogs : []
  const playerFx = computeFx(recentTurnLogs, 'player', state.player.name, state.enemy.name, t.evaded)
  const enemyFx = computeFx(recentTurnLogs, 'enemy', state.enemy.name, state.player.name, t.evaded)
  const heavyHit = recentTurnLogs.some((l) => !l.evaded && (l.crit || l.overcharged || l.spellCast))

  return (
    <section
      key={`arena-${activeLogLen}-${heavyHit ? 1 : 0}`}
      className={`panel space-y-4 ${heavyHit ? 'arena-quake' : ''}`}
      aria-label="Arena de combate"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="pixel text-xs text-amber-300">{t.arenaTitle(state.turn)}</h2>
        <div className="flex flex-wrap items-center gap-2">
          {!finished && (
            <>
              <button
                type="button"
                className="btn alt !py-1.5 !px-3 disabled:opacity-45"
                disabled={spellUsed || busy}
                onClick={triggerSpell}
                title={t.spellHint}
              >
                ✨ {t.spellBtn} {spellUsed ? '(0/1)' : '(1/1)'}
              </button>
              <button
                type="button"
                className="btn !py-1.5 !px-3 disabled:opacity-45"
                disabled={overchargeUsed || busy}
                onClick={triggerOvercharge}
                title={t.overchargeHint}
              >
                ⚡ {t.overcharge} {overchargeUsed ? '(0/1)' : '(1/1)'}
              </button>
            </>
          )}
          {onClose && (
            <button type="button" className="btn alt !py-1.5 !px-3" onClick={onClose}>
              {t.exit}
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FighterCard fighter={state.player} label={t.you} heroLabel={tClassName(state.player.name, lang)} fx={playerFx} animKey={`p-${activeLogLen}`} />
        <FighterCard fighter={state.enemy} label={t.rivalAi} heroLabel={tClassName(state.enemy.name, lang)} fx={enemyFx} animKey={`e-${activeLogLen}`} />
      </div>

      {activeSpell && (
        <div className="rounded-lg border-2 border-purple-400 bg-slate-950/90 p-3 space-y-2.5">
          <div className="flex items-center justify-between text-xs text-purple-300">
            <span className="pixel text-[10px]">
              ✨ {lang === 'en' ? activeSpell.spell.nameEn : activeSpell.spell.nameEs}
            </span>
            <span className="font-bold">{spellTime}s</span>
          </div>
          <p className="text-xs font-semibold text-white">{t.spellPrompt}</p>
          <div className="rounded bg-black/70 p-2 text-center font-mono text-xs text-emerald-300">
            {activeSpell.spell.tokens.map((tok, i) => (
              <span key={i} className={i < activeSpell.step ? 'text-emerald-300' : 'opacity-30'}>
                {i < activeSpell.step ? `${tok} ` : ' [?] '}
              </span>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {activeSpell.pool.map((tok) => {
              const used = activeSpell.spell.tokens.slice(0, activeSpell.step).includes(tok)
              return (
                <button
                  key={tok}
                  type="button"
                  disabled={used}
                  className="btn alt !py-2 !px-2 font-mono text-xs normal-case disabled:opacity-30"
                  onClick={() => pickSpellToken(tok)}
                >
                  {tok}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {challenge && (
        <div className="rounded-lg border-2 border-sky-400 bg-slate-950/90 p-3 space-y-2.5">
          <div className="flex items-center justify-between text-xs text-sky-300">
            <span className="pixel text-[10px]">⚡ {t.overcharge.toUpperCase()} · {challenge.skillId}</span>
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
            const actorName = entry.actor === 'player' ? t.you : t.rivalShort
            const actorHero = entry.actor === 'player' ? state.player.name : state.enemy.name
            const actLabel = getClassAction(actorHero, entry.action, lang).label
            return (
              <div key={`${entry.turn}-${entry.actor}-${idx}`} className="opacity-85">
                T{entry.turn} · <strong>{actorName}</strong> {t.uses} {actLabel}
                {entry.spellCast ? t.spellLog : entry.overcharged ? t.overchargeLog : ''}
                {entry.evaded
                  ? ` ${t.evadedLog}`
                  : entry.healed > 0
                    ? ` (+${entry.healed} HP)`
                    : ` (-${entry.damage} HP${entry.crit ? t.critLog : ''})`}
              </div>
            )
          })}
        </div>
      )}

      {finished ? (
        <div className="rounded-lg border border-amber-300/30 bg-amber-400/10 p-3 text-center space-y-2">
          <p className="pixel text-xs text-amber-300">
            {state.winnerId === 'player'
              ? t.victory
              : state.winnerId === 'enemy'
                ? t.defeat
                : t.draw}
          </p>
          {onReset && (
            <button type="button" className="btn !py-1.5 !px-4" onClick={onReset}>
              {t.rematch}
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {ACTION_IDS.map((actId) => {
            const act = getClassAction(state.player.name, actId, lang)
            const cd = state.player.cooldowns[actId]
            const disabled = cd > 0 || busy
            return (
              <button
                key={actId}
                type="button"
                className="btn !py-2 !px-2 text-left flex flex-col gap-0.5 disabled:opacity-45"
                disabled={disabled}
                onClick={() => onAction(actId, false, false)}
              >
                <span className="font-bold text-xs">
                  {act.label} {cd > 0 ? `(${cd})` : ''}
                </span>
                <span className="text-[10px] opacity-75 normal-case">{act.desc}</span>
              </button>
            )
          })}
        </div>
      )}
    </section>
  )
}
