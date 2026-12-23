import { Analytics } from '@vercel/analytics/react';
import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { CharacterSheet } from './components/CharacterSheet'
import { SkillTree } from './components/SkillTree'
import { EvolutionPath } from './components/EvolutionPath'
import { calculate } from './logic/classCalculator'
import { empty, encode, isVisit, load, loadOwn, save } from './logic/shareUrl'
import { cardBlob, download } from './logic/exportCard'
import './index.css'
function App() {
  const [levels, setLevels] = useState(load)
  const [summons, setSummons] = useState(0)
  const [msg, setMsg] = useState('')
  const [visit, setVisit] = useState(isVisit)
  const r = calculate(levels)
  const url = () => `${location.origin}${location.pathname}#${encode(levels)}`
  const createMine = () => {
    history.replaceState(null, '', location.pathname)
    setLevels(loadOwn()); setVisit(false)
  }
  const image = async (share: boolean) => {
    try {
      const file = await cardBlob(r, url())
      if (share && navigator.canShare?.({ files: [file] }))
        await navigator.share({ files: [file], text: `Soy ${r.hero.name} en DevClass RPG`, url: url() })
      else download(file)
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setMsg('No se pudo crear la imagen')
    }
  }
  const update = (next: number[]) => { setLevels(next); save(next); setMsg('') }
  const share = async () => {
    try { await navigator.clipboard.writeText(url()); setMsg('Enlace copiado') }
    catch { setMsg('Copia la dirección de la barra del navegador') }
  }
  return (
    <main className="mx-auto max-w-5xl p-4">
      <h1 className="pixel my-4 text-center text-xl text-amber-300">DevClass RPG</h1>
      <p className="mb-6 text-center">Toca una tecnología para subir su dominio (1 a 3 estrellas) y luego invoca tu héroe.</p>
      <div className="grid items-start gap-6 md:grid-cols-[300px_1fr]">
        <div className="space-y-3 md:sticky md:top-4">
          <CharacterSheet r={r} summons={summons} />
          <button className="btn w-full" onClick={() => setSummons(summons + 1)}>Invocar héroe</button>
          {visit ? <button className="btn alt w-full" onClick={createMine}>Crea tu héroe</button> : (
            <div className="grid grid-cols-2 gap-2">
              <button className="btn alt" onClick={() => image(false)}>Descargar</button>
              <button className="btn alt" onClick={() => image(true)}>Enviar</button>
              <button className="btn alt" onClick={share}>Copiar enlace</button>
              <button className="btn alt" onClick={() => open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url())}`, '_blank', 'noopener')}>LinkedIn</button>
              <button className="btn alt col-span-2" onClick={() => update(empty())}>Reiniciar</button>
            </div>
          )}
          <p role="status" className="text-center text-sm">{msg}</p>
        </div>
        <div className="space-y-4">
          <SkillTree levels={levels} onCycle={(i) => !visit && update(levels.map((v, j) => (j === i ? (v + 1) % 4 : v)))} />
          <EvolutionPath r={r} levels={levels} />
        </div>
      </div>
    </main>
  )
}
createRoot(document.getElementById('root')!).render(<>
    <App />
    <Analytics />
  </>)
