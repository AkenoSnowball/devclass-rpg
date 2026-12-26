import { useEffect, useState } from 'react'
import { SKILLS } from '../data/skills'
import type { Lang } from '../logic/i18n'
import { useLang } from '../logic/i18n'
import type { Levels } from '../types/rpg.types'
import { Sprite } from './Sprite'

const TUTORIAL_KEY = 'devclass_tutorial_seen_v1'

export function hasSeenTutorial(): boolean {
  try {
    return localStorage.getItem(TUTORIAL_KEY) === '1'
  } catch {
    return true
  }
}

export function markTutorialSeen(): void {
  try {
    localStorage.setItem(TUTORIAL_KEY, '1')
  } catch {
    /* sin almacenamiento */
  }
}

/** Stack equilibrado de ejemplo (Paladín) para que visitantes curiosos prueben el juego al instante. */
export function buildSampleLevels(): Levels {
  const sample: Record<string, number> = {
    HTML: 2,
    CSS: 2,
    JavaScript: 2,
    TypeScript: 1,
    'Node.js': 3,
    Python: 2,
    SQL: 2,
    Git: 2,
  }
  return SKILLS.map((s) => sample[s.id] ?? 0)
}

interface Props {
  onClose: () => void
  onTrySample?: () => void
}

const COPY: Record<
  Lang,
  {
    badge: string
    skip: string
    back: string
    next: string
    start: string
    trySample: string
    trySampleHint: string
    steps: {
      title: string
      lead: string
      bullets: { icon: string; label: string; desc: string }[]
    }[]
  }
> = {
  es: {
    badge: 'GUÍA RÁPIDA',
    skip: 'Saltar',
    back: 'Atrás',
    next: 'Siguiente',
    start: '¡A jugar!',
    trySample: '✨ Probar héroe de ejemplo',
    trySampleHint: '¿No programas? Pulsa aquí para rellenar un héroe listo para combatir.',
    steps: [
      {
        title: '¿Qué estás viendo aquí?',
        lead: 'Este juego convierte las herramientas con las que se crea una web o app en un héroe de rol pixel art. Cada columna representa una parte de la tecnología:',
        bullets: [
          { icon: '🎨', label: 'Frontend (Carisma)', desc: 'Lo que ves y tocas en pantalla: botones, colores y diseño.' },
          { icon: '⚙️', label: 'Backend (Fuerza)', desc: 'El cerebro invisible que procesa las reglas y responde peticiones.' },
          { icon: '🗄️', label: 'Datos (Inteligencia)', desc: 'La memoria donde se guardan usuarios, partidas y mensajes.' },
          { icon: '🚀', label: 'DevOps (Agilidad)', desc: 'La infraestructura que mantiene la web encendida y rápida.' },
        ],
      },
      {
        title: 'Toca estrellas y evoluciona',
        lead: 'Marca las tecnologías que conozcas (o experimenta libremente) pulsando cada tarjeta:',
        bullets: [
          { icon: '★☆☆', label: '1 estrella · Lo conozco', desc: 'Has visto cómo funciona o diste tus primeros pasos.' },
          { icon: '★★☆', label: '2 estrellas · Lo uso', desc: 'Construyes cosas reales con esa herramienta.' },
          { icon: '★★★', label: '3 estrellas · Lo domino', desc: 'Resuelves problemas complejos con soltura.' },
          { icon: '🛡️', label: 'Tests 100 % opcionales', desc: 'Al sumar 5 puntos en una rama desbloqueas clase. Los mini-tests solo dan medalla extra.' },
        ],
      },
      {
        title: 'Combate y comparte tu carta',
        lead: 'Con tu héroe invocado puedes ponerlo a prueba o guardar su carta coleccionable:',
        bullets: [
          { icon: '⚔️', label: 'Arena PvE por turnos', desc: 'Pulsa «Buscar rival» para luchar contra otro dev generado a tu nivel.' },
          { icon: '⚡', label: 'Sobrecarga y Conjuro', desc: 'Usa ataques especiales opcionales en combate para ganar ventaja.' },
          { icon: '🃏', label: 'Carta PNG y Grimorio', desc: 'Descarga tu carta pixel art o comparte tu enlace para que otros te reten.' },
        ],
      },
    ],
  },
  en: {
    badge: 'QUICK GUIDE',
    skip: 'Skip',
    back: 'Back',
    next: 'Next',
    start: 'Let’s play!',
    trySample: '✨ Try sample hero',
    trySampleHint: 'Not a coder? Tap here to load a ready-to-battle sample hero.',
    steps: [
      {
        title: 'What are you looking at?',
        lead: 'This game turns the tools used to build websites and apps into a pixel-art RPG hero. Each column represents one part of software:',
        bullets: [
          { icon: '🎨', label: 'Frontend (Charisma)', desc: 'Everything you see and tap on screen: layout, colors, and UI.' },
          { icon: '⚙️', label: 'Backend (Strength)', desc: 'The behind-the-scenes engine that runs logic and requests.' },
          { icon: '🗄️', label: 'Data (Intelligence)', desc: 'The memory where accounts, scores, and records live.' },
          { icon: '🚀', label: 'DevOps (Agility)', desc: 'The servers and pipelines keeping the app live and fast.' },
        ],
      },
      {
        title: 'Tap stars & evolve your class',
        lead: 'Rate any tools you know (or just experiment freely) by tapping each card:',
        bullets: [
          { icon: '★☆☆', label: '1 star · Familiar', desc: 'You know the basics or have tried it out.' },
          { icon: '★★☆', label: '2 stars · Practical', desc: 'You build real features with this tool.' },
          { icon: '★★★', label: '3 stars · Mastery', desc: 'You handle advanced scenarios with confidence.' },
          { icon: '🛡️', label: 'Quizzes are 100% optional', desc: 'Reach 5 points in a branch to unlock a class. Skill quizzes are just a bonus badge.' },
        ],
      },
      {
        title: 'Battle & share your card',
        lead: 'Once your hero appears, take them to the arena or export your collectible card:',
        bullets: [
          { icon: '⚔️', label: 'Turn-based PvE Arena', desc: 'Tap “Find rival” to duel a balanced opponent matched to your level.' },
          { icon: '⚡', label: 'Overcharge & Spell', desc: 'Trigger optional bonus moves in battle for extra damage and shields.' },
          { icon: '🃏', label: 'PNG Card & Grimoire', desc: 'Download your pixel-art card or share your link so friends can duel you.' },
        ],
      },
    ],
  },
}

export function TutorialModal({ onClose, onTrySample }: Props) {
  const [lang] = useLang()
  const c = COPY[lang]
  const [step, setStep] = useState(0)
  const current = c.steps[step]
  const isLast = step === c.steps.length - 1

  const finish = () => {
    markTutorialSeen()
    onClose()
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        markTutorialSeen()
        onClose()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tutorial-title"
      onClick={finish}
    >
      <div
        className="panel max-h-[88vh] w-full max-w-lg overflow-y-auto border-2 border-amber-300/70 shadow-[0_0_32px_#ffd23f33]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="pixel text-[10px] tracking-wider text-amber-300">{c.badge}</span>
            <span className="rounded bg-emerald-950/90 px-2 py-0.5 text-[11px] text-emerald-200/80">
              {step + 1}/{c.steps.length}
            </span>
          </div>
          <button type="button" className="btn alt !py-1.5 !px-3 text-xs" onClick={finish}>
            {c.skip}
          </button>
        </div>

        <div className="mb-4 flex items-center gap-3">
          <div className="h-12 w-12 shrink-0 rounded-lg border border-amber-300/40 bg-[#07262a] p-1">
            <Sprite color="#ffd23f" name={step === 0 ? 'Aprendiz' : step === 1 ? 'Paladín' : 'Leyenda'} />
          </div>
          <div>
            <h2 id="tutorial-title" className="pixel text-xs sm:text-sm leading-snug text-amber-300">
              {current.title}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-emerald-50/90">{current.lead}</p>
          </div>
        </div>

        <ul className="space-y-2">
          {current.bullets.map((b) => (
            <li
              key={b.label}
              className="flex items-start gap-2.5 rounded-lg border border-emerald-300/15 bg-[#07262a]/80 p-2.5"
            >
              <span className="shrink-0 font-mono text-xs text-amber-300">{b.icon}</span>
              <div>
                <div className="text-xs font-semibold text-emerald-100">{b.label}</div>
                <div className="text-[11px] leading-snug text-emerald-200/75">{b.desc}</div>
              </div>
            </li>
          ))}
        </ul>

        {step === 0 && onTrySample && (
          <div className="mt-4 flex flex-col justify-between gap-2 rounded-lg border border-amber-300/30 bg-amber-400/10 p-3 sm:flex-row sm:items-center">
            <p className="text-[11px] text-amber-100/90">{c.trySampleHint}</p>
            <button
              type="button"
              className="btn alt !py-1.5 !px-3 shrink-0 text-xs"
              onClick={() => {
                markTutorialSeen()
                onTrySample()
              }}
            >
              {c.trySample}
            </button>
          </div>
        )}

        <div className="mt-5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {c.steps.map((_, idx) => (
              <span
                key={idx}
                className={`h-2 rounded-full transition-all ${
                  idx === step ? 'w-5 bg-amber-300' : 'w-2 bg-emerald-200/30'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            {step > 0 && (
              <button type="button" className="btn alt !py-2 !px-3 text-xs" onClick={() => setStep((s) => s - 1)}>
                {c.back}
              </button>
            )}
            <button
              type="button"
              className="btn !py-2 !px-4 text-xs"
              onClick={() => (isLast ? finish() : setStep((s) => s + 1))}
            >
              {isLast ? c.start : c.next}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
