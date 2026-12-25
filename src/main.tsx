import { Analytics } from '@vercel/analytics/react'
import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { CharacterSheet } from './components/CharacterSheet'
import { SkillTree } from './components/SkillTree'
import { EvolutionPath } from './components/EvolutionPath'
import { CollectionModal } from './components/CollectionModal'
import { MobileHud } from './components/MobileHud'
import { BattleArena } from './components/BattleArena'
import { CLASSES } from './data/classes'
import { calculate } from './logic/classCalculator'
import { buildShareUrl, empty, isVisit, load, loadOwn, save } from './logic/shareUrl'
import { cardBlob, download } from './logic/exportCard'
import { loadDiscovered, registerDiscovered } from './logic/collection'
import { loadVerified } from './logic/quiz'
import { trackEvent } from './logic/telemetry'
import { sfx } from './logic/sound'
import { type ActionId, type BattleState, createBattleState, playTurn } from './logic/battleEngine'
import { createRival } from './logic/rivals'
import { getClassEnding, loadStreak, recordDuelOutcome, saveStreak } from './logic/streak'
import './index.css'

function App() {
  const [levels, setLevels] = useState(load)
  const [summons, setSummons] = useState(0)
  const [msg, setMsg] = useState('')
  const [visit, setVisit] = useState(isVisit)
  const [muted, setMuted] = useState(sfx.isMuted)
  const [discovered, setDiscovered] = useState(loadDiscovered)
  const [showDex, setShowDex] = useState(false)
  const [battle, setBattle] = useState<BattleState | null>(null)
  const [rival, setRival] = useState<number[] | null>(null)
  const [rankedRival, setRankedRival] = useState(false)
  const [streak, setStreak] = useState(loadStreak)
  const [endingBanner, setEndingBanner] = useState<{ hero: string; text: string } | null>(null)
  const arenaRef = useRef<HTMLDivElement>(null)
  const hasOwn = loadOwn().some((v) => v > 0)
  const cardRef = useRef<HTMLDivElement>(null)

  const r = calculate(levels)

  useEffect(() => {
    if (!visit) {
      setDiscovered((prev) => (prev.includes(r.hero.name) ? prev : registerDiscovered(r.hero.name)))
    }
  }, [r.hero.name, visit])

  const url = () => buildShareUrl(levels)

  const createMine = () => {
    trackEvent('create_mine', { fromHero: r.hero.name })
    history.replaceState(null, '', location.pathname)
    setRival(levels)
    setRankedRival(false)
    setLevels(loadOwn())
    setVisit(false)
    setBattle(null)
  }

  const startDuelWith = (foe: number[], isRanked: boolean) => {
    const playerLevels = visit ? loadOwn() : levels
    const nextBattle = createBattleState(playerLevels, foe, loadVerified())
    trackEvent('duel_started', { playerHero: nextBattle.player.name, enemyHero: nextBattle.enemy.name })
    setRankedRival(isRanked)
    setBattle(nextBattle)
    setTimeout(() => arenaRef.current?.scrollIntoView({ behavior: 'smooth' }))
  }

  const startDuel = () => {
    const foe = visit ? levels : rival
    if (!foe) return
    startDuelWith(foe, rankedRival)
  }

  const findRival = () => {
    if (visit || r.total <= 0) return
    const foe = createRival(r.total, streak.current)
    setRival(foe)
    setEndingBanner(null)
    startDuelWith(foe, true)
  }

  const handleBattleAction = (action: ActionId, overcharge = false) => {
    setBattle((prev) => {
      if (!prev || prev.winnerId) return prev
      const next = playTurn(prev, action, Math.random, overcharge)
      if (!prev.winnerId && next.winnerId) {
        trackEvent('duel_finished', {
          result: next.winnerId,
          turns: next.turn,
          playerHero: next.player.name,
          enemyHero: next.enemy.name,
        })
        if (rankedRival) {
          const won = next.winnerId === 'player'
          const outcome = recordDuelOutcome(streak, won, next.player.name)
          setStreak(outcome.next)
          saveStreak(outcome.next)
          if (outcome.milestone === 'title') {
            setMsg(`¡Título desbloqueado: Campeón ${next.player.name} (racha 3)!`)
          } else if (outcome.milestone === 'ending') {
            setEndingBanner({ hero: next.player.name, text: getClassEnding(next.player.name) })
          }
        }
      }
      return next
    })
  }

  const image = async (share: boolean) => {
    try {
      const file = await cardBlob(r, url())
      if (share && navigator.canShare?.({ files: [file] })) {
        trackEvent('share_image', { hero: r.hero.name })
        await navigator.share({ files: [file], text: `Soy ${r.hero.name} en DevClass RPG`, url: url() })
      } else {
        trackEvent('download_image', { hero: r.hero.name })
        download(file)
      }
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setMsg('No se pudo crear la imagen')
    }
  }

  const update = (next: number[]) => {
    const nextCalc = calculate(next)
    if (nextCalc.hero.req.length > r.hero.req.length) sfx.classUp()
    setLevels(next)
    save(next)
    setMsg('')
  }

  const handleCycle = (i: number) => {
    if (visit) return
    const nextLvl = (levels[i] + 1) % 4
    sfx.skillUp(nextLvl)
    update(levels.map((v, j) => (j === i ? nextLvl : v)))
  }

  const handleSummon = () => {
    sfx.summon()
    setSummons((s) => s + 1)
  }

  const share = async () => {
    trackEvent('share_link', { hero: r.hero.name })
    try {
      await navigator.clipboard.writeText(url())
      setMsg('Enlace copiado')
    } catch {
      setMsg('Copia la dirección de la barra del navegador')
    }
  }

  const shareLinkedIn = () => {
    trackEvent('share_linkedin', { hero: r.hero.name })
    open(`https://linkedin.com{encodeURIComponent(url())}`, '_blank', 'noopener')
  }

  const jumpToCard = () => {
    handleSummon()
    cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const hasTitle = streak.unlockedTitles.includes(r.hero.name)

  return (
    <main className="mx-auto max-w-5xl p-4 pb-24 md:pb-6">
      <div className="my-4 flex flex-wrap items-center justify-between gap-2">
        <button className="btn alt !py-2 !px-3" onClick={() => setShowDex(true)}>
          Grimorio {discovered.length}/{CLASSES.length}
        </button>
        <h1 className="pixel text-center text-xl text-amber-300">DevClass RPG</h1>
        <button className="btn alt !py-2 !px-3" onClick={() => setMuted(sfx.toggleMute())}>
          SFX: {muted ? 'OFF' : 'ON'}
        </button>
      </div>

      <p className="mb-6 text-center">Toca una tecnología para subir su dominio (1 a 3 estrellas) y luego invoca tu héroe.</p>

      <div className="grid items-start gap-6 md:grid-cols-[300px_1fr]">
        <div ref={cardRef} className="space-y-3 md:sticky md:top-4">
          <CharacterSheet r={r} summons={summons} />
          {!visit && (hasTitle || streak.current > 0 || streak.best > 0) && (
            <div className="rounded border border-amber-400/40 bg-slate-900/80 px-3 py-2 text-center text-xs text-amber-200">
              {hasTitle && <p className="font-bold text-amber-300">★ Título: Campeón {r.hero.name}</p>}
              <p>Racha Arena: {streak.current} (Récord: {streak.best})</p>
            </div>
          )}
          <button className="btn w-full" onClick={handleSummon}>Invocar héroe</button>
          {visit ? (
            <div className="grid grid-cols-1 gap-2">
              {hasOwn && <button className="btn w-full" onClick={startDuel}>Retar a duelo</button>}
              <button className="btn alt w-full" onClick={createMine}>{hasOwn ? 'Crea tu héroe' : 'Crea tu héroe para retarlo'}</button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <button className="btn col-span-2" disabled={!r.total} onClick={findRival}>
                Buscar rival {streak.current > 0 ? `(Racha ${streak.current})` : ''}
              </button>
              <button className="btn alt" onClick={() => image(false)}>Descargar</button>
              <button className="btn alt" onClick={() => image(true)}>Enviar</button>
              <button className="btn alt" onClick={share}>Copiar enlace</button>
              <button className="btn alt" onClick={shareLinkedIn}>LinkedIn</button>
              <button className="btn alt col-span-2" onClick={() => update(empty())}>Reiniciar</button>
            </div>
          )}
          <p role="status" className="text-center text-sm">{msg}</p>
        </div>

        <div className="space-y-4">
          <div ref={arenaRef} />
          {endingBanner && (
            <div className="rounded-lg border-2 border-amber-300 bg-amber-950/80 p-4 text-center shadow-lg">
              <p className="pixel text-xs text-amber-300">FINAL DE CLASE DESBLOQUEADO · {endingBanner.hero.toUpperCase()}</p>
              <p className="mt-2 text-sm text-amber-100">{endingBanner.text}</p>
              <button className="btn alt mt-3 !py-1 !px-3 text-xs" onClick={() => setEndingBanner(null)}>Cerrar</button>
            </div>
          )}
          {!visit && rival && !battle && (
            <button className="btn w-full" disabled={!r.total} onClick={startDuel}>Retar al rival</button>
          )}
          {battle && (
            <BattleArena
              state={battle}
              playerLevels={visit ? loadOwn() : levels}
              onAction={handleBattleAction}
              onReset={rankedRival ? findRival : startDuel}
              onClose={() => setBattle(null)}
            />
          )}
          <SkillTree levels={levels} onCycle={handleCycle} readOnly={visit} />
          <EvolutionPath r={r} levels={levels} />
        </div>
      </div>

      <MobileHud r={r} onJump={jumpToCard} />
      {showDex && <CollectionModal discovered={discovered} currentHero={r.hero.name} onClose={() => setShowDex(false)} />}
    </main>
  )
}

function mount() {
  const root = document.getElementById('root')
  if (!root) return
  createRoot(root).render(
    <>
      <App />
      <Analytics />
    </>,
  )
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mount)
} else {
  mount()
}
