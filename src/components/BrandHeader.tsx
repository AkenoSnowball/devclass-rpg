import { useState } from 'react'
import { UI, useLang } from '../logic/i18n'

export interface BrandHeaderProps {
  discoveredCount: number
  totalClasses: number
  muted: boolean
  onOpenDex: () => void
  onToggleMute: () => void
}

function EmblemFallback() {
  return (
    <svg
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className="h-11 w-11 shrink-0 drop-shadow-[0_3px_0_#04141a]"
      aria-hidden="true"
    >
      <path fill="#04141a" d="M2 1h12v8h-1v2h-1v2h-2v1H9v1H7v-1H6v-1H4v-2H3V9H2z" />
      <path fill="#ffd23f" d="M3 2h10v7H9v1H7V9H3z" />
      <path fill="#0c2b3a" d="M4 3h8v5h-1v2h-2v2H7v-2H5V8H4z" />
      <path fill="#5fe0c0" d="M6 5h1v1H6zm3 0h1v1H9zM5 6h1v2H5zm5 0h1v2h-1zM6 8h1v1H6zm3 0h1v1H9z" />
      <path fill="#fff1a8" d="M7 4h2v1H8v4h1v1H7V9h1V5H7z" />
    </svg>
  )
}

export function BrandHeader({
  discoveredCount,
  totalClasses,
  muted,
  onOpenDex,
  onToggleMute,
}: BrandHeaderProps) {
  const [emblemMissing, setEmblemMissing] = useState(false)
  const [logoMissing, setLogoMissing] = useState(false)
  const [lang, setLang] = useLang()
  const t = UI[lang]

  return (
    <header className="panel mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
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

        <div className="min-w-0">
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
            <h1 className="pixel text-lg sm:text-xl text-amber-300 leading-none">
              DevClass RPG
            </h1>
          )}
          <p className="mt-1 text-xs text-emerald-100/80">
            {t.tagline}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 shrink-0">
        <button type="button" className="btn alt !py-2 !px-3" onClick={() => setLang(lang === 'es' ? 'en' : 'es')}>{lang === 'es' ? 'EN' : 'ES'}</button><button type="button" className="btn alt !py-2 !px-3" onClick={onOpenDex}>
          {t.grimoire} {discoveredCount}/{totalClasses}
        </button>
        <button type="button" className="btn alt !py-2 !px-3" onClick={onToggleMute}>
          SFX: {muted ? 'OFF' : 'ON'}
        </button>
      </div>
    </header>
  )
}
