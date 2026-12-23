let ctx: AudioContext | null = null
let muted = false

function getContext(): AudioContext | null {
  if (muted || typeof window === 'undefined') return null
  if (!ctx) {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (AudioCtx) ctx = new AudioCtx()
  }
  if (ctx?.state === 'suspended') ctx.resume()
  return ctx
}

function tone(freq: number, duration: number, type: OscillatorType = 'square', delay = 0, gainVal = 0.08) {
  const audio = getContext()
  if (!audio) return
  const now = audio.currentTime + delay
  const osc = audio.createOscillator()
  const gain = audio.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, now)
  gain.gain.setValueAtTime(gainVal, now)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)
  osc.connect(gain)
  gain.connect(audio.destination)
  osc.start(now)
  osc.stop(now + duration)
}

export const sfx = {
  isMuted: () => muted,
  toggleMute: () => {
    muted = !muted
    return muted
  },
  /** Clic al subir nivel de una habilidad (1 a 3 estrellas) */
  skillUp: (level: number) => {
    if (level === 0) return tone(220, 0.08, 'triangle', 0, 0.06)
    const base = [440, 554.37, 659.25][level - 1] ?? 440
    tone(base, 0.09, 'square', 0, 0.07)
  },
  /** Fanfarria corta al pulsar "Invocar héroe" */
  summon: () => {
    tone(392.0, 0.08, 'square', 0, 0.08)
    tone(523.25, 0.08, 'square', 0.08, 0.08)
    tone(659.25, 0.16, 'square', 0.16, 0.09)
  },
  /** Arpegio ascendente al desbloquear una clase superior */
  classUp: () => {
    ;[523.25, 659.25, 783.99, 1046.5].forEach((n, i) => tone(n, 0.12, 'square', i * 0.07, 0.09))
  },
}
