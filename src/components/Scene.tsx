import { useEffect, useState } from 'react'
import type { Branch } from '../types/rpg.types'

const SKYLINES: Record<Branch | 'none', number[]> = {
  none: [4, 5, 6, 7, 8, 7, 6, 5, 4, 3, 4, 5, 6, 5, 4, 3, 4, 5, 6, 7],
  front: [6, 9, 14, 9, 6, 4, 5, 8, 12, 17, 12, 8, 5, 4, 6, 10, 15, 10, 6, 4],
  back: [14, 12, 14, 8, 8, 8, 18, 16, 18, 16, 8, 8, 8, 13, 11, 13, 7, 7, 10, 10],
  data: [3, 8, 16, 11, 4, 6, 13, 7, 3, 4, 10, 20, 14, 6, 3, 9, 15, 8, 5, 3],
  ops: [12, 12, 5, 9, 9, 5, 15, 15, 5, 5, 7, 7, 16, 16, 5, 10, 10, 5, 13, 13],
}

const SCENE_FILE: Record<Branch | 'none', string> = {
  none: 'neutral',
  front: 'frontend',
  back: 'backend',
  data: 'datos',
  ops: 'devops',
}

export function Scene({ color, branch }: { color: string; branch?: Branch }) {
  const key = branch ?? 'none'
  const file = SCENE_FILE[key]
  const [useFallback, setUseFallback] = useState(false)

  useEffect(() => {
    setUseFallback(false)
  }, [file])

  if (!useFallback) {
    return (
      <img
        data-scene
        src={`/assets/scenes/${file}.png`}
        alt=""
        aria-hidden="true"
        onError={() => setUseFallback(true)}
        style={{ imageRendering: 'pixelated' }}
        className="absolute inset-0 h-full w-full select-none object-cover"
        draggable={false}
      />
    )
  }

  const sky = SKYLINES[key]
  return (
    <svg data-scene viewBox="0 0 40 50" preserveAspectRatio="xMidYMax slice" shapeRendering="crispEdges" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <rect width="40" height="50" fill="#071c2b" />
      <rect width="40" height="50" fill={color} opacity=".18" />
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d="M20 28 L17 -30 L23 -30Z" fill={color} opacity=".14" transform={`rotate(${i * 30} 20 28)`} />
      ))}
      <circle cx="20" cy="28" r="13" fill={color} opacity=".25" />
      {Array.from({ length: 26 }, (_, i) => (
        <rect key={i} x={(i * 17) % 40} y={(i * 11) % 30 + 8} width=".5" height=".5" fill="#fff" />
      ))}
      {sky.map((h, i) => (
        <rect key={i} x={i * 2} y={42 - h} width="2.05" height={h + 8} fill="#06141c" opacity=".85" />
      ))}
      <rect y="42" width="40" height="8" fill="#0d2c30" />
      <rect y="42" width="40" height="1" fill={color} />
      {Array.from({ length: 10 }, (_, i) => (
        <rect key={i} x={i * 4 + 1} y={44 + (i % 3) * 2} width="2" height="1" fill="#fff" opacity=".15" />
      ))}
    </svg>
  )
}
