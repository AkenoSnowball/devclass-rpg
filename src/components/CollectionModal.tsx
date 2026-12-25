import type { CSSProperties } from 'react'
import { CLASSES } from '../data/classes'
import { tBranchName, tClassName, UI, useLang } from '../logic/i18n'
import { Sprite } from './Sprite'

interface Props {
  discovered: string[]
  currentHero: string
  onClose: () => void
}

export function CollectionModal({ discovered, currentHero, onClose }: Props) {
  const [lang] = useLang()
  const t = UI[lang]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" onClick={onClose}>
      <div className="panel max-h-[85vh] w-full max-w-3xl overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between gap-2">
          <div>
            <h2 className="pixel text-sm text-amber-300">{t.grimoireTitle}</h2>
            <p className="mt-1 text-xs opacity-80">{t.discovered(discovered.length, CLASSES.length)}</p>
          </div>
          <button className="btn alt !py-2 !px-3" onClick={onClose}>{t.close}</button>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {CLASSES.map((c) => {
            const unlocked = discovered.includes(c.name)
            const active = c.name === currentHero
            const starsCount = Math.max(1, c.req.length)
            return (
              <div
                key={c.name}
                tabIndex={unlocked ? 0 : undefined}
                className={`rounded-lg border p-3 text-center outline-none ${
                  unlocked ? 'grimoire-card cursor-pointer' : 'border-white/10 bg-black/40 opacity-50'
                }`}
                style={
                  unlocked
                    ? ({
                        '--gc': c.color,
                        borderColor: c.color,
                        boxShadow: active ? `0 0 18px ${c.color}` : undefined,
                      } as CSSProperties)
                    : undefined
                }
              >
                {unlocked && (
                  <div className="mb-1 text-[10px] tracking-widest" style={{ color: c.color }}>
                    {'★'.repeat(starsCount)}
                  </div>
                )}
                <div className="grimoire-sprite mx-auto mb-2 h-16 w-16 flex items-center justify-center">
                  {unlocked ? (
                    <Sprite color={c.color} name={c.name} />
                  ) : (
                    <span className="pixel text-lg opacity-40">?</span>
                  )}
                </div>
                <p className="pixel text-[10px] leading-snug" style={unlocked ? { color: c.color } : undefined}>
                  {unlocked ? tClassName(c.name, lang) : t.locked}
                </p>
                <p className="mt-1 text-[11px] opacity-75">
                  {c.req.length === 0 ? t.noRequirements : c.req.map((b) => tBranchName(b, lang)).join(' + ')}
                </p>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
