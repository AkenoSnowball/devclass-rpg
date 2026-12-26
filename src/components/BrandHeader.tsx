import { useState } from 'react'
import { UI, useLang } from '../logic/i18n'

export interface BrandHeaderProps {
  discoveredCount: number
  totalClasses: number
  muted: boolean
  onOpenDex: () => void
  onOpenGuide: () => void
  onToggleMute: () => void
}

function EmblemFallback() {
  return (
    <svg viewBox="0 0 16 16" className="h-11 w-11 shrink-0" shapeRendering="crispEdges" aria-hidden="true">
      <rect x="3" y="1" width="10" height="11" fill="#ffd23f" />
      <rect x="4" y="2" width="8" height="9" fill="#07262a" />
      <rect x="7" y="3" width="2" height="7" fill="#4ee6a8" />
      <rect x="5" y="5" width="6" height="2" fill="#4ee6a8" />
    </svg>
  )
}

export function BrandHeader({
  discoveredCount,
  totalClasses,
  muted,
  onOpenDex,
  onOpenGuide,
  onToggleMute,
}: BrandHeaderProps) {
  const [emblemMissing, setEmblemMissing] = useState(false)
  const [logoMissing, setLogoMissing] = useState(false)
  const [lang, setLang] = useLang()
  const t = UI[lang]

  return (
    <header className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-300/20 bg-[#07262a]/85 px-4 py-3">
      <div className="flex items-center gap-3">
        {!emblemMissing ? (
          <img
            src="/assets/brand/emblema.png"
            alt="Emblema DevClass RPG"
            onError={() => setEmblemMissing(true)}
            style={{ imageRendering: 'pixelated' }}
            className="h-11 w-11 shrink-0 object-contain select-none"
            draggable={false}
          />
        ) : (
          <EmblemFallback />
        )}
        <div>
          {!logoMissing ? (
            <img
              src="/assets/brand/logo-titulo.png"
              alt="DevClass RPG"
              onError={() => setLogoMissing(true)}
              style={{ imageRendering: 'pixelated' }}
              className="h-9 w-auto object-contain select-none"
              draggable={false}
            />
          ) : (
            <h1 className="pixel text-sm text-amber-300">DevClass RPG</h1>
          )}
          <p className="text-xs text-emerald-200/75">{t.tagline}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className="btn alt !py-2 !px-3" aria-label={t.guideAria} onClick={onOpenGuide}>
          ? {t.guide}
        </button>
        <button type="button" className="btn alt !py-2 !px-3" onClick={() => setLang(lang === 'es' ? 'en' : 'es')}>
          {lang === 'es' ? 'EN' : 'ES'}
        </button>
        <button type="button" className="btn alt !py-2 !px-3" onClick={onOpenDex}>
          {t.grimoire} {discoveredCount}/{totalClasses}
        </button>
        <button type="button" className="btn alt !py-2 !px-3" onClick={onToggleMute}>
          SFX: {muted ? 'OFF' : 'ON'}
        </button>
      </div>
    </header>
  )
}
