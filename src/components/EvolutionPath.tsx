import { BRANCHES } from '../data/skills'
import { calculate, UNLOCK } from '../logic/classCalculator'
export function EvolutionPath({ r }: { r: ReturnType<typeof calculate> }) {
  if (!r.evolutions.length) return <p className="panel">Has llegado a la clase máxima. Sube tu dominio para ganar niveles.</p>
  return (
    <section className="panel">
      <h3 className="pixel mb-3 text-xs">Próximas evoluciones</h3>
      {r.evolutions.map((e) => (
        <p key={e.name} className="mt-2 text-sm">
          <b style={{ color: e.color }}>{e.name}</b>: te faltan {e.missing} puntos (
          {e.req.filter((b) => r.points[b] < UNLOCK).map((b) => `${UNLOCK - r.points[b]} de ${BRANCHES[b].name}`).join(' y ')})
        </p>
      ))}
    </section>
  )
}
