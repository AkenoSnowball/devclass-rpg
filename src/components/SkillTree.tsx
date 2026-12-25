import { useRef, useState } from 'react'
import { QuizModal } from './QuizModal'
import { COOLDOWN_MS, loadVerified, nextTier, saveVerified, type Tier } from '../logic/quiz'
import { sfx } from '../logic/sound'
import { trackEvent } from '../logic/telemetry'
import { tBranchName, UI, useLang } from '../logic/i18n'
import { Code, Server, Database, Cloud } from 'lucide-react'
import { BRANCHES, SKILLS } from '../data/skills'
import type { Branch, Levels } from '../types/rpg.types'
const ICONS = { front: Code, back: Server, data: Database, ops: Cloud }
export function SkillTree({ levels, onCycle, readOnly }: { levels: Levels; onCycle: (i: number) => void; readOnly?: boolean }) {
  const [lang] = useLang()
  const t = UI[lang]
  const [verified, setVerified] = useState(loadVerified)
  const [quiz, setQuiz] = useState<{ id: string; tier: Tier } | null>(null)
  const [msg, setMsg] = useState('')
  const last = useRef<Record<string, string>>({})
  const blocked = useRef<Record<string, number>>({})
  const challenge = (id: string, tier: Tier) => {
    const wait = Math.ceil(((blocked.current[id] ?? 0) - Date.now()) / 1000)
    if (wait > 0) return setMsg(`${id}: reintenta en ${wait} s`)
    setMsg(''); setQuiz({ id, tier })
  }
  const done = (passed: boolean, questionId: string) => {
    const { id, tier } = quiz!
    last.current[id] = questionId
    if (passed) {
      const next = { ...verified, [id]: tier }
      setVerified(next); saveVerified(next); sfx.classUp()
    } else blocked.current[id] = Date.now() + COOLDOWN_MS
    trackEvent(passed ? 'quiz_passed' : 'quiz_failed', { skill: id, tier })
    setQuiz(null)
  }
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {(Object.keys(BRANCHES) as Branch[]).map((b) => {
        const Icon = ICONS[b]
        return (
          <section key={b} className="panel">
            <h3 className="mb-2 flex items-center gap-2 font-bold" style={{ color: BRANCHES[b].color }}><Icon size={18} />{tBranchName(b, lang)}</h3>
            {SKILLS.map((s, i) => {
              if (s.branch !== b) return null
              const tier = readOnly ? null : nextTier(s.id, levels[i], verified)
              const badge = !readOnly && levels[i] >= (verified[s.id] ?? 9)
              return (
                <div key={s.id} className="flex items-center gap-1">
                  <button onClick={() => onCycle(i)} className={`skill ${levels[i] ? 'on' : ''}`} aria-label={`${s.name}: dominio ${levels[i]} de 3`}>
                    <span>{s.name} {badge && <span className="text-emerald-300" title="Verificado">✔{verified[s.id]}</span>}</span>
                    <span className="tracking-widest text-rose-400">{'★'.repeat(levels[i])}<span className="text-white/25">{'★'.repeat(3 - levels[i])}</span></span>
                  </button>
                  {tier && <button className="rounded border border-amber-300 px-2 py-1 text-xs text-amber-300" onClick={() => challenge(s.id, tier)}>{t.testTier(tier)}</button>}
                </div>
              )
            })}
          </section>
        )
      })}
      <p role="status" className="text-sm">{msg}</p>
      {quiz && <QuizModal skillId={quiz.id} tier={quiz.tier} lastId={last.current[quiz.id]} onDone={done} />}
    </div>
  )
}
