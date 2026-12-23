// Personaje pixel art original: cada letra es un color
const BODY = [
  '................', '.....kkkkk......', '....khhhhhk.....', '...khhhhhhhk....', '...khsssssk.....',
  '...kskssksk.....', '....ksssssk.....', '...kkcccccckk...', '..kccccggcccck..', '..ksk cccc ksk..',
  '..kk.kggggk.kk..', '....kcccccck....', '....kcck.kcck...', '....kbbk.kbbk...', '...kbbbk.kbbbk..', '................',
]

// Tocados únicos para las 12 clases, dibujados encima de la cabeza
const HATS: Record<string, string[]> = {
  Aprendiz: ['................', '.....wwwww......', '....wgggggw.....'],
  Mago: ['.......hh.......', '......hhhh......', '.....hhgghh.....', '...hhhhhhhhhh...'],
  Guerrero: ['...w.......w....', '...ww.kkk.ww....', '....wwwwwww.....'],
  Alquimista: ['......ggg.......', '....kkwwwkk.....', '...kwwk.kwwk....'],
  Ingeniero: ['.....ggggg......', '....ggggggg.....', '...kwwk.kwwk....'],
  'Paladín': ['........g.......', '.......ggg......', '.....wwwgwww....', '....wwwwwwww....'],
  'Caballero Arcano': ['...w...g...w....', '...ww.hhh.ww....', '....hhhhhhh.....'],
  Ilusionista: ['......g.g.......', '.....hhhhh......', '....hhwgwhh.....'],
  Explorador: ['......g.........', '.....hhhhh......', '...hhhhhhhhh....'],
  Centinela: ['.....kkkkk......', '....kwwwwwk.....', '....kwgwgwk.....'],
  Artificiero: ['....g.....g.....', '....kkwwwkk.....', '...kggk.kggk....'],
  Leyenda: ['....g..g..g.....', '....ggggggg.....', '....gwgwgwg.....', '....ggggggg.....'],
}

const ITEMS: Record<string, string[]> = {
  staff: ['.g.', 'ggg', '.g.', '.b.', '.b.', '.b.', '.b.', '.b.', '.b.'],
  sword: ['.w.', '.w.', '.w.', '.w.', '.w.', 'ggg', '.b.', '.g.'],
  flask: ['...', '.w.', '.w.', 'wgw', 'ggg', 'ggg', 'www'],
}

const CAPE = ['', '', '', '', '', '', '', '..rr........rr..', '.rrr........rrr.', '.rrr........rrr.', 'rrrr........rrrr', 'rrrr........rrrr', 'rrrr........rrrr', 'rrr..........rrr', 'rr............rr']
const CAPED = ['Mago', 'Paladín', 'Caballero Arcano', 'Ilusionista', 'Leyenda']

export function Sprite({ color, name }: { color: string; name: string }) {
  const item = ['Mago', 'Ilusionista', 'Leyenda'].includes(name) ? 'staff'
    : ['Alquimista', 'Ingeniero', 'Artificiero'].includes(name) ? 'flask' : 'sword'
  const pal: Record<string, string> = { k: '#0b2226', h: color, s: '#ffcf9e', c: color, g: '#ffd23f', b: '#7a4a2b', w: '#e8fbff', r: '#a3264f' }
  // Se componen las capas en una rejilla para calcular contorno y sombreado
  const grid: string[][] = Array.from({ length: 18 }, () => Array(21).fill(''))
  const layer = (rows: string[], dx: number, dy: number) => rows.forEach((row, y) =>
    [...row].forEach((ch, x) => { if (pal[ch]) grid[y + dy][x + dx] = ch }))
  if (CAPED.includes(name)) layer(CAPE, 1, 1)
  layer(BODY, 1, 1)
  layer(HATS[name] ?? [], 1, 1)
  layer(ITEMS[item], 16, 4)
  const at = (x: number, y: number) => grid[y]?.[x] ?? ''
  const rect = (key: string, x: number, y: number, fill: string, opacity = 1) =>
    <rect key={key} x={x} y={y} width="1.03" height="1.03" fill={fill} opacity={opacity} />
  const cells = grid.flatMap((row, y) => row.flatMap((ch, x) => {
    const id = `${x}-${y}`
    if (!ch) return at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1) ? [rect(id, x, y, '#04141a')] : []
    const out = [rect(id, x, y, pal[ch])]
    if (ch !== 'k') {
      if (!at(x + 1, y) || !at(x, y + 1)) out.push(rect(id + 'd', x, y, '#000', 0.28))
      else if (!at(x - 1, y) || !at(x, y - 1)) out.push(rect(id + 'l', x, y, '#fff', 0.35))
    }
    return out
  }))
  return (
    <svg data-sprite viewBox="0 0 21 18" shapeRendering="crispEdges" className="w-full" role="img" aria-label={name}>
      <ellipse cx="9" cy="16.8" rx="7" ry="1" fill="#000" opacity=".4" />
      {cells}
    </svg>
  )
}
