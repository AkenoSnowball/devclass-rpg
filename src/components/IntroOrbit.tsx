import { useEffect } from 'react'
import { CLASSES } from '../data/classes'
import { Sprite } from './Sprite'

const FEATURED = ['Mago', 'Guerrero', 'Alquimista', 'Ingeniero', 'Paladín', 'Leyenda']

export function IntroOrbit({ onDone }: { onDone: () => void }) {
  const cards = FEATURED.map((name) => CLASSES.find((c) => c.name === name)!).filter(Boolean)

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const timer = setTimeout(onDone, reduced ? 200 : 1680)
    return () => clearTimeout(timer)
  }, [onDone])

  return (
    <div
      onClick={onDone}
      role="presentation"
      className="intro-overlay fixed inset-0 z-50 flex cursor-pointer items-center justify-center bg-[#06111ee8] backdrop-blur-sm"
    >
      <div className="relative flex h-72 w-72 items-center justify-center">
        <div className="intro-ring absolute inset-0 flex items-center justify-center">
          {cards.map((c, idx) => {
            const angle = `${idx * (360 / cards.length)}deg`
            return (
              <div
                key={c.name}
                className="intro-card-node absolute flex h-16 w-14 flex-col items-center justify-center rounded-lg border-2 bg-[#0a3a3d] p-1 shadow-lg"
                style={
                  {
                    '--ang': angle,
                    '--delay': `${idx * 0.06}s`,
                    borderColor: c.color,
                    boxShadow: `0 0 16px ${c.color}66`,
                  } as React.CSSProperties
                }
              >
                <div className="h-10 w-10">
                  <Sprite color={c.color} name={c.name} />
                </div>
                <span className="pixel mt-0.5 text-[6px]" style={{ color: c.color }}>
                  ★{Math.max(1, c.req.length)}
                </span>
              </div>
            )
          })}
        </div>

        <div className="intro-center relative z-10 flex flex-col items-center text-center">
          <img
            src="/assets/brand/emblema.png"
            alt="DevClass RPG"
            width={64}
            height={64}
            style={{ imageRendering: 'pixelated' }}
            className="h-16 w-16 drop-shadow-[0_0_18px_#ffd23f88]"
          />
          <img
            src="/assets/brand/logo-titulo.png"
            alt="DevClass RPG"
            style={{ imageRendering: 'pixelated' }}
            className="mt-2 h-8 w-auto"
          />
        </div>
      </div>
    </div>
  )
}
