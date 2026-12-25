import { useEffect, useRef, useState } from 'react'
import { pickQuestion, SECONDS, type Tier } from '../logic/quiz'
import { UI, useLang } from '../logic/i18n'
type Props = { skillId: string; tier: Tier; lastId?: string; onDone: (passed: boolean, questionId: string) => void }
export function QuizModal({ skillId, tier, lastId, onDone }: Props) {
  const [lang] = useLang()
  const t = UI[lang]
  const ref = useRef<HTMLDialogElement>(null)
  const [q] = useState(() => pickQuestion(skillId, tier, lastId))
  const [deadline] = useState(() => Date.now() + SECONDS[tier] * 1000)
  const [left, setLeft] = useState(SECONDS[tier])
  const [result, setResult] = useState<boolean | null>(null)
  useEffect(() => { if (!ref.current?.open) ref.current?.showModal() }, [])
  useEffect(() => {
    if (result !== null) return
    const id = setInterval(() => {
      const rest = Math.ceil((deadline - Date.now()) / 1000)
      setLeft(Math.max(0, rest))
      if (rest <= 0) setResult(false)
    }, 200)
    return () => clearInterval(id)
  }, [deadline, result])
  // Cerrar sin responder cuenta como fallo, para no poder elegir pregunta
  const close = () => onDone(result === true, q.id)
  return (
    <dialog ref={ref} onClose={close} className="panel m-auto w-[min(92vw,460px)] text-inherit backdrop:bg-black/70">
      <p className="pixel text-[10px]">{skillId} {'★'.repeat(tier)} · {left}s</p>
      <p className="mt-3 font-bold">{q.prompt}</p>
      {q.code && <pre className="mt-2 overflow-x-auto rounded bg-black/50 p-2 text-sm">{q.code}</pre>}
      {q.options.map((o) => (
        <button key={o.text} disabled={result !== null} className="skill"
          onClick={() => setResult(Date.now() <= deadline && o.correct)}>{o.text}</button>
      ))}
      {result !== null && (
        <>
          <p role="status" className="mt-3">{result ? t.quizVerified : t.quizFailed}</p>
          <button className="btn mt-3 w-full" onClick={() => ref.current?.close()}>{t.continueBtn}</button>
        </>
      )}
    </dialog>
  )
}
