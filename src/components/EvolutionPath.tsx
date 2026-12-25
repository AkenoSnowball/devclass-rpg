import type { Levels } from '../types/rpg.types'
import { calculate, suggest, UNLOCK } from '../logic/classCalculator'
import { tBranchName, tClassName, UI, useLang } from '../logic/i18n'

export function EvolutionPath({ r, levels }: { r: ReturnType<typeof calculate>; levels: Levels }) {
  const [lang] = useLang()
  const t = UI[lang]
  if (!r.evolutions.length) return <p className="panel">{t.maxClassReached}</p>
  return (
    <section className="panel">
      <h3 className="pixel mb-3 text-xs">{t.nextEvolutions}</h3>
      {r.evolutions.map((e) => (
        <div key={e.name} className="mt-3 text-sm">
          <b style={{ color: e.color }}>{tClassName(e.name, lang)}</b>: {t.missingPoints(e.missing)}
          {e.req.filter((b) => r.points[b] < UNLOCK).map((b) => (
            <p key={b} className="opacity-80">
              {tBranchName(b, lang)}: {t.raiseSkills(suggest(levels, b, UNLOCK - r.points[b], lang === 'en' ? 'to' : 'a').join(', '))}
            </p>
          ))}
        </div>
      ))}
    </section>
  )
}
