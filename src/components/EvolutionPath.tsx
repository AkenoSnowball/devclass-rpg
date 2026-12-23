import type { Levels } from '../types/rpg.types'
import { BRANCHES } from '../data/skills'
import { calculate, suggest, UNLOCK } from '../logic/classCalculator'
export function EvolutionPath({ r, levels }: { r: ReturnType<typeof calculate>; levels: Levels }) {
  if (!r.evolutions.length) return <p className="panel">Has llegado a la clase máxima. Sube tu dominio para ganar niveles.</p>
  return (
    <section className="panel">
      <h3 className="pixel mb-3 text-xs">Próximas evoluciones</h3>
      {r.evolutions.map((e) => (
        <div key={e.name} className="mt-3 text-sm">
          <b style={{ color: e.color }}>{e.name}</b>: te faltan {e.missing} puntos
          {e.req.filter((b) => r.points[b] < UNLOCK).map((b) => (
            <p key={b} className="opacity-80">{BRANCHES[b].name}: sube {suggest(levels, b, UNLOCK - r.points[b]).join(', ')}</p>
          ))}
        </div>
      ))}
    </section>
  )
}
