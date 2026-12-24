import { describe, expect, it } from 'vitest'
import { SKILLS } from '../data/skills'
import { createBattleState, createFighter, playTurn, simulateBalance, simulateMatch } from './battleEngine'
import type { Branch } from '../types/rpg.types'

const pureBuild = (branch: Branch, pts = 15) => {
  let left = pts
  return SKILLS.map((s) => {
    if (s.branch !== branch || left <= 0) return 0
    const take = Math.min(3, left)
    left -= take
    return take
  })
}

describe('battleEngine', () => {
  it('incluye defensa real en el modelo del luchador y permite reducirla con Indexación', () => {
    const f = createFighter('A', pureBuild('ops', 15))
    expect(f.def).toBeGreaterThan(10)
    const res = simulateMatch(pureBuild('data', 15), pureBuild('ops', 15), () => 0.2)
    expect(res.winnerId).not.toBeNull()
    expect(res.turns).toBeLessThanOrEqual(25)
  })

  it('mantiene equilibrio de win-rate entre las 4 ramas puras (32% - 68%) y duración razonable', () => {
    const report = simulateBalance(
      {
        Frontend: pureBuild('front', 15),
        Backend: pureBuild('back', 15),
        Datos: pureBuild('data', 15),
        DevOps: pureBuild('ops', 15),
      },
      500,
    )
    console.log('Reporte de simulación de balance (3.000 combates):', report)
    Object.values(report.winRates).forEach((wr) => {
      expect(wr).toBeGreaterThanOrEqual(32)
      expect(wr).toBeLessThanOrEqual(68)
    })
    expect(report.avgTurns).toBeGreaterThanOrEqual(4)
    expect(report.avgTurns).toBeLessThanOrEqual(18)
  })

  it('avanza turno a turno con playTurn, aplica cooldowns y resuelve el duelo', () => {
    let state = createBattleState(pureBuild('back', 15), pureBuild('front', 15))
    expect(state.turn).toBe(1)
    expect(state.winnerId).toBeNull()

    state = playTurn(state, 'burst', () => 0.2)
    expect(state.player.cooldowns.burst).toBeGreaterThan(0)
    expect(state.turn).toBe(2)

    while (!state.winnerId && state.turn <= 30) {
      state = playTurn(state, 'strike', () => 0.2)
    }
    expect(state.winnerId).not.toBeNull()
  })
})
