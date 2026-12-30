import { Analytics } from '@vercel/analytics/react'
import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { CharacterSheet } from './components/CharacterSheet'
import { SkillTree } from './components/SkillTree'
import { EvolutionPath } from './components/EvolutionPath'
import { CollectionModal } from './components/CollectionModal'
import { MobileHud } from './components/MobileHud'
import { BattleArena } from './components/BattleArena'
import { Sprite } from './components/Sprite'
import { BrandHeader } from './components/BrandHeader'
import { IntroOrbit } from './components/IntroOrbit'
import { buildSampleLevels, hasSeenTutorial, TutorialModal } from './components/TutorialModal'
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
import { loadStreak, recordDuelOutcome, saveStreak } from './logic/streak'
import { tClassEnding, tClassName, UI, useLang } from './logic/i18n'
import './index.css'

function App() {
  const [lang] = useLang()
  const t = UI[lang]
  const [levels, setLevels] = useState(load)
  const [summons, setSummons] = useState(0)
  const [msg, setMsg] = useState('')
  const [visit, setVisit] = useState(isVisit)
  const [muted, setMuted] = useState(sfx.isMuted)
  const [discovered, setDiscovered] = useState(loadDiscovered)
  const [showDex, setShowDex] = useState(false)
  const [showTutorial, setShowTutorial] = useState(() => !isVisit() && !hasSeenTutorial())
  const [showIntro, setShowIntro] = useState(() => {
    try {
      if (sessionStorage.getItem('devclass_intro_seen_v1')) return false
      sessionStorage.setItem('devclass_intro_seen_v1', '1')
      return true
    } catch {
      return false
    }
  })
  const [battle, setBattle] = useState<BattleState | null>(null)
  const [rival, setRival] = useState<number[] | null>(null)
  const [rankedRival, setRankedRival] = useState(false)
  const [streak, setStreak] = useState(loadStreak)
  const [endingBanner, setEndingBanner] = useState<{ hero: string } | null>(null)
  const arenaRef = useRef<HTMLDivElement>(null)
  const hasOwn = loadOwn().some((v) => v > 0)
  const cardRef = useRef<HTMLDivElement>(null)

  const r = calculate(levels)

  useEffect(() => {
    if (!visit) {
      setDiscovered((prev) => (prev.includes(r.hero.name) ? prev : registerDiscovered(r.hero.name)))
    }
  }, [r.hero.name, visit])

  const url = () => buildShareUrl(levels, lang)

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
    trackEvent('find_rival', { playerHero: r.hero.name, currentStreak: streak.current })
    setRival(foe)
    setEndingBanner(null)
    startDuelWith(foe, true)
  }

  const handleBattleAction = (action: ActionId, overcharge = false, spell = false) => {
    setBattle((prev) => {
      if (!prev || prev.winnerId) return prev
      const next = playTurn(prev, action, Math.random, overcharge, spell)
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
          trackEvent('streak_updated', {
            streak: outcome.next.current,
            best: outcome.next.best,
            won: won ? 1 : 0,
            milestone: outcome.milestone ?? 'none',
          })
          setStreak(outcome.next)
          saveStreak(outcome.next)
          if (outcome.milestone === 'title') {
            setMsg(t.titleUnlockedMsg(tClassName(next.player.name, lang)))
          } else if (outcome.milestone === 'ending') {
            setEndingBanner({ hero: next.player.name })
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
        await navigator.share({ files: [file], text: t.shareText(tClassName(r.hero.name, lang)), url: url() })
      } else {
        trackEvent('download_image', { hero: r.hero.name })
        download(file)
      }
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setMsg(t.imageError)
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
      setMsg(t.linkCopied)
    } catch {
      setMsg(t.copyAddressFallback)
    }
  }

  const heroTitle = tClassName(r.hero.name, lang)
  const heroStars = '★'.repeat(r.stars)
  const linkedInText = lang === 'en'
    ? `I just summoned my developer class in DevClass RPG: ${heroTitle} (Lv ${r.level} ${heroStars}) ⚔️✨\n\nWhat developer class is your tech stack? Find out here 👇\n${url()}\n\n#DevClassRPG #SoftwareEngineering #WebDev`
    : `Acabo de invocar mi clase en DevClass RPG: ${heroTitle} (Nv ${r.level} ${heroStars}) ⚔️✨\n\n¿Qué clase de desarrollador eres según tu stack? Descúbrelo aquí 👇\n${url()}\n\n#DevClassRPG #DesarrolloWeb #Programacion`
  const linkedInHref = "https://www.linkedin.com/feed/?shareActive=true&text=" + encodeURIComponent(linkedInText)
  const handleLinkedInClick = async () => {
    trackEvent('share_linkedin', { hero: r.hero.name })
    try {
      if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
        const file = await cardBlob(r, url())
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': file })])
        setMsg(lang === 'en' ? 'Card copied! Paste it with Ctrl+V on LinkedIn.' : '¡Carta copiada! Pégala con Ctrl+V en LinkedIn.')
      }
    } catch {
      /* el enlace nativo abre LinkedIn igualmente */
    }
  }

  const jumpToCard = () => {
    handleSummon()
    cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const hasTitle = streak.unlockedTitles.includes(r.hero.name)

  return (
    <main className="mx-auto max-w-5xl p-4 pb-24 md:pb-6">
      {showIntro && <IntroOrbit onDone={() => setShowIntro(false)} />}
      <BrandHeader
        discoveredCount={discovered.length}
        totalClasses={CLASSES.length}
        muted={muted}
        onOpenDex={() => setShowDex(true)}
        onOpenGuide={() => {
          trackEvent('tutorial_opened', { source: 'header' })
          setShowTutorial(true)
        }}
        onToggleMute={() => setMuted(sfx.toggleMute())}
      />

      <div className="grid items-start gap-6 md:grid-cols-[300px_1fr]">
        <div ref={cardRef} className="space-y-3 md:sticky md:top-4">
          <CharacterSheet r={r} summons={summons} />
          {!visit && (hasTitle || streak.current > 0 || streak.best > 0) && (
            <div className="rounded border border-amber-400/40 bg-slate-900/80 px-3 py-2 text-center text-xs text-amber-200">
              {hasTitle && <p className="font-bold text-amber-300">★ {t.titleBadge} {tClassName(r.hero.name, lang)}</p>}
              <p>{t.arenaStreak}: {streak.current} ({t.best}: {streak.best})</p>
              {streak.unlockedEndings.includes(r.hero.name) && (
                <button type="button" onClick={() => setEndingBanner({ hero: r.hero.name })} className="mt-1.5 inline-block rounded border border-amber-300/50 bg-amber-400/10 px-2 py-0.5 text-[11px] text-amber-200 hover:bg-amber-400/20">
                  ✦ {t.endingUnlocked}
                </button>
              )}
            </div>
          )}
          <button className="btn w-full" onClick={handleSummon}>{t.summonHero}</button>
          {visit ? (
            <div className="grid grid-cols-1 gap-2">
              {hasOwn && <button className="btn w-full" onClick={startDuel}>{t.challengeDuel}</button>}
              <button className="btn alt w-full" onClick={createMine}>{hasOwn ? t.createMine : t.createMineToChallenge}</button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <button className="btn col-span-2" disabled={!r.total} onClick={findRival}>
                {t.findRival} {streak.current > 0 ? `(${t.streak} ${streak.current})` : ''}
              </button>
              <button className="btn alt" onClick={() => image(false)}>{t.download}</button>
              <button className="btn alt" onClick={() => image(true)}>{t.send}</button>
              <button className="btn alt" onClick={share}>{t.copyLink}</button>
              <a className="btn alt inline-flex items-center justify-center" href={linkedInHref} target="_blank" rel="noopener noreferrer" onClick={handleLinkedInClick}>LinkedIn</a>
              <button className="btn alt col-span-2" onClick={() => update(empty())}>{t.reset}</button>
            </div>
          )}
          <p role="status" className="text-center text-sm">{msg}</p>
        </div>

        <div className="space-y-4">
          <div ref={arenaRef} />
          {endingBanner && (() => {
            const heroMeta = CLASSES.find((c) => c.name === endingBanner.hero) ?? r.hero
            return (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs" onClick={() => setEndingBanner(null)}>
                <div className="ending-modal w-full max-w-md rounded-xl p-6 text-center" style={{ '--ec': heroMeta.color } as React.CSSProperties} onClick={(e) => e.stopPropagation()}>
                  {Array.from({ length: 12 }, (_, i) => (
                    <i key={i} className="spark" style={{ '--c': heroMeta.color, left: `${(i * 29 + 7) % 94}%`, animationDelay: `${i * 0.32}s` } as React.CSSProperties} />
                  ))}
                  <p className="pixel text-[10px] tracking-widest text-amber-300">✦ {t.endingUnlocked} ✦</p>
                  <div className="ending-sprite mx-auto my-5 flex h-28 w-28 items-center justify-center">
                    <Sprite color={heroMeta.color} name={heroMeta.name} />
                  </div>
                  <h2 className="pixel text-base" style={{ color: heroMeta.color }}>{tClassName(heroMeta.name, lang)}</h2>
                  <p className="ending-quote mt-3 text-sm italic leading-relaxed text-emerald-50/95">“{tClassEnding(heroMeta.name, lang)}”</p>
                  <button type="button" className="btn mt-5 !py-2 !px-5 text-xs" onClick={() => setEndingBanner(null)}>{t.close}</button>
                </div>
              </div>
            )
          })()}
          {!visit && rival && !battle && (
            <button className="btn w-full" disabled={!r.total} onClick={startDuel}>{t.challengeRival}</button>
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
      {!showIntro && showTutorial && (
        <TutorialModal
          onClose={() => setShowTutorial(false)}
          onTrySample={
            !visit
              ? () => {
                  trackEvent('tutorial_sample_applied')
                  sfx.summon()
                  update(buildSampleLevels())
                  setShowTutorial(false)
                }
              : undefined
          }
        />
      )}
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
