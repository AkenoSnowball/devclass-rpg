import { calculate } from './classCalculator'
import { SKILLS } from '../data/skills'
import type { Verified } from './quiz'
import type { Levels } from '../types/rpg.types'

export type ActionId = 'strike' | 'index' | 'patch' | 'burst'

export interface Fighter {
  id: string
  name: string
  maxHp: number
  hp: number
  atk: number
  def: number
  spd: number
  guard: number
  critChance: number
  evadeChance: number
  penetration: number
  techPower: number
  healPower: number
  cooldowns: Record<ActionId, number>
}

export interface TurnLog {
  turn: number
  actor: string
  action: ActionId
  target: string
  damage: number
  healed: number
  crit: boolean
  evaded: boolean
  overcharged?: boolean
  spellCast?: boolean
}

export interface BattleResult {
  winnerId: string | null
  turns: number
  log: TurnLog[]
}

export function createFighter(id: string, levels: Levels, verified?: Verified): Fighter {
  const { points, hero } = calculate(levels)
  const maxHp = Math.round(135 + points.ops * 4.7)
  const verifiedCount = verified ? SKILLS.filter((s, idx) => (levels[idx] ?? 0) > 0 && Boolean(verified[s.id])).length : 0
  const atk = Math.round(20 + points.back * 0.69) + verifiedCount
  const def = Math.round(8 + points.ops * 0.41 + points.back * 0.15)
  const spd = Math.round(10 + points.front * 1.4)
  const critChance = Math.min(0.5, 0.08 + points.front * 0.028)
  const evadeChance = Math.min(0.28, points.front * 0.009)
  const penetration = Math.min(0.65, 0.08 + points.data * 0.028)
  const techPower = Math.round(points.data * 0.97)
  const healPower = Math.round(14 + points.ops * 1.2)

  return {
    id,
    name: hero.name,
    maxHp,
    hp: maxHp,
    atk,
    def,
    spd,
    guard: 0,
    critChance,
    evadeChance,
    penetration,
    techPower,
    healPower,
    cooldowns: { strike: 0, index: 0, patch: 0, burst: 0 },
  }
}

export function chooseAction(me: Fighter, foe: Fighter, rng: () => number): ActionId {
  if (me.hp / me.maxHp < 0.45 && me.cooldowns.patch === 0) return 'patch'
  if ((foe.def >= 10 || me.techPower >= 8) && me.cooldowns.index === 0 && rng() < 0.7) return 'index'
  if (me.cooldowns.burst === 0 && rng() < 0.55) return 'burst'
  return 'strike'
}

export function executeAction(
  actor: Fighter,
  target: Fighter,
  action: ActionId,
  turn: number,
  rng: () => number,
  overcharge = false,
  spell = false,
): TurnLog {
  ;(Object.keys(actor.cooldowns) as ActionId[]).forEach((k) => {
    if (actor.cooldowns[k] > 0) actor.cooldowns[k] -= 1
  })

  let damage = 0
  let healed = 0
  let crit = false
  let evaded = false
  const ocMult = overcharge ? 1.5 : spell ? 1.35 : 1

  const calcDamage = (mult: number, extraPen = 0, bonusTrue = 0) => {
    const speedAdv = Math.max(0, (target.spd - actor.spd) * 0.004)
    if (rng() < Math.min(0.32, target.evadeChance + speedAdv)) {
      evaded = true
      return 0
    }
    crit = rng() < actor.critChance
    const pen = Math.min(0.85, actor.penetration + extraPen)
    const effectiveDef = Math.max(0, target.def * (1 - pen))
    const raw = actor.atk * mult * ocMult * (crit ? 1.65 : 1)
    const mitigated = Math.max(5, raw - effectiveDef * 0.55) + Math.round(bonusTrue * ocMult)
    const afterGuard = Math.max(3, Math.round(mitigated * (1 - target.guard)))
    target.guard = 0
    target.hp = Math.max(0, target.hp - afterGuard)
    return afterGuard
  }

  if (action === 'strike') {
    damage = calcDamage(1.0, spell ? 0.5 : 0, Math.round(actor.techPower * 0.45))
    if (spell) actor.guard = Math.max(actor.guard, 0.25)
  } else if (action === 'burst') {
    actor.cooldowns.burst = 2
    damage = calcDamage(1.32, 0, Math.round(actor.techPower * 0.6))
  } else if (action === 'index') {
    actor.cooldowns.index = 2
    damage = calcDamage(0.95, 0.3, actor.techPower)
    if (!evaded) target.def = Math.max(0, target.def - 4)
  } else if (action === 'patch') {
    actor.cooldowns.patch = 3
    healed = Math.min(actor.maxHp - actor.hp, actor.healPower)
    actor.hp += healed
    actor.guard = 0.35
  }

  return {
    turn,
    actor: actor.id,
    action,
    target: target.id,
    damage,
    healed,
    crit,
    evaded,
    ...(overcharge && action !== 'patch' ? { overcharged: true } : {}),
    ...(spell ? { spellCast: true } : {}),
  }
}

export function simulateMatch(aLevels: Levels, bLevels: Levels, rng: () => number = Math.random, maxTurns = 30): BattleResult {
  const a = createFighter('A', aLevels)
  const b = createFighter('B', bLevels)
  const log: TurnLog[] = []

  for (let turn = 1; turn <= maxTurns; turn++) {
    const order = a.spd >= b.spd ? [a, b] : [b, a]
    for (const actor of order) {
      if (a.hp <= 0 || b.hp <= 0) break
      const target = actor.id === 'A' ? b : a
      const action = chooseAction(actor, target, rng)
      log.push(executeAction(actor, target, action, turn, rng))
    }
    if (a.hp <= 0 || b.hp <= 0) {
      return { winnerId: a.hp > 0 ? 'A' : 'B', turns: turn, log }
    }
  }
  return { winnerId: null, turns: maxTurns, log }
}

export function simulateBalance(builds: Record<string, Levels>, matchesPerPair = 400) {
  let seed = 1337
  const rng = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296
    return seed / 4294967296
  }

  const names = Object.keys(builds)
  const wins: Record<string, number> = Object.fromEntries(names.map((n) => [n, 0]))
  const games: Record<string, number> = Object.fromEntries(names.map((n) => [n, 0]))
  let totalTurns = 0
  let totalMatches = 0

  for (let i = 0; i < names.length; i++) {
    for (let j = i + 1; j < names.length; j++) {
      const a = names[i]
      const b = names[j]
      for (let m = 0; m < matchesPerPair; m++) {
        const res = simulateMatch(builds[a], builds[b], rng)
        games[a] += 1
        games[b] += 1
        totalTurns += res.turns
        totalMatches += 1
        if (res.winnerId === 'A') wins[a] += 1
        else if (res.winnerId === 'B') wins[b] += 1
      }
    }
  }

  const winRates = Object.fromEntries(names.map((n) => [n, Number(((wins[n] / games[n]) * 100).toFixed(1))]))
  return { winRates, avgTurns: Number((totalTurns / totalMatches).toFixed(1)) }
}

export interface BattleState {
  player: Fighter
  enemy: Fighter
  turn: number
  winnerId: string | null
  log: TurnLog[]
}

export function createBattleState(playerLevels: Levels, enemyLevels: Levels, playerVerified?: Verified): BattleState {
  return {
    player: createFighter('player', playerLevels, playerVerified),
    enemy: createFighter('enemy', enemyLevels),
    turn: 1,
    winnerId: null,
    log: [],
  }
}

export function playTurn(
  state: BattleState,
  action: ActionId,
  rng: () => number = Math.random,
  overcharge = false,
  spell = false,
): BattleState {
  if (state.winnerId || state.player.hp <= 0 || state.enemy.hp <= 0) return state

  const player: Fighter = { ...state.player, cooldowns: { ...state.player.cooldowns } }
  const enemy: Fighter = { ...state.enemy, cooldowns: { ...state.enemy.cooldowns } }
  const nextLog = [...state.log]

  const enemyAction = chooseAction(enemy, player, rng)
  const queue: [Fighter, Fighter, ActionId][] =
    player.spd >= enemy.spd
      ? [[player, enemy, action], [enemy, player, enemyAction]]
      : [[enemy, player, enemyAction], [player, enemy, action]]

  for (const [actor, target, act] of queue) {
    if (player.hp <= 0 || enemy.hp <= 0) break
    const isPlayer = actor.id === player.id
    const chosen = isPlayer && actor.cooldowns[act] > 0 ? 'strike' : act
    nextLog.push(executeAction(actor, target, chosen, state.turn, rng, isPlayer && overcharge, isPlayer && spell))
  }

  const winnerId =
    enemy.hp <= 0 ? player.id : player.hp <= 0 ? enemy.id : state.turn >= 30 ? 'draw' : null

  return {
    player,
    enemy,
    turn: winnerId ? state.turn : state.turn + 1,
    winnerId,
    log: nextLog,
  }
}
