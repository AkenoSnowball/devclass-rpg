import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { CharacterSheet } from './components/CharacterSheet'
import { SkillTree } from './components/SkillTree'
import { EvolutionPath } from './components/EvolutionPath'
import { calculate } from './logic/classCalculator'
import { empty, load, save } from './logic/shareUrl'
import './index.css'
function App() {
  const [levels, setLevels] = useState(load)
  const [summons, setSummons] = useState(0)
  const [msg, setMsg] = useState('')
  const r = calculate(levels)
  const update = (next: number[]) => { setLevels(next); save(next); setMsg('') }
  const share = async () => {
    save(levels)
    try { await navigator.clipboard.writeText(location.href); setMsg('Enlace copiado') }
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
          <div className="flex gap-2">
            <button className="btn alt flex-1" onClick={share}>Compartir</button>
            <button className="btn alt flex-1" onClick={() => update(empty())}>Reiniciar</button>
          </div>
          <p role="status" className="text-center text-sm">{msg}</p>
        </div>
        <div className="space-y-4">
          <SkillTree levels={levels} onCycle={(i) => update(levels.map((v, j) => (j === i ? (v + 1) % 4 : v)))} />
          <EvolutionPath r={r} />
        </div>
      </div>
    </main>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
