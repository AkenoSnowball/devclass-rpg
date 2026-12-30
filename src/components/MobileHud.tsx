import { Sprite } from './Sprite'
import { calculate } from '../logic/classCalculator'
import { tClassName, UI, useLang } from '../logic/i18n'

export function MobileHud({ r, onJump }: { r: ReturnType<typeof calculate>; onJump: () => void }) {
  const [lang] = useLang()
  const t = UI[lang]
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-[#5fe0c088] bg-[#04191df2] px-3 py-2 backdrop-blur md:hidden">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="h-10 w-11 shrink-0">
            <Sprite color={r.hero.color} name={r.hero.name} alt={tClassName(r.hero.name, lang)} />
          </div>
          <div className="min-w-0">
            <p className="pixel truncate text-[10px]" style={{ color: r.hero.color }}>{tClassName(r.hero.name, lang)}</p>
            <p className="mt-0.5 text-xs">
              {t.lvlShort} {r.level} · <span className="text-amber-300">{'★'.repeat(r.stars)}</span>
            </p>
          </div>
        </div>
        <button className="btn !py-2 !px-3 shrink-0" onClick={onJump}>
          {t.viewCard}
        </button>
      </div>
    </div>
  )
}
