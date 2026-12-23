// Sprites pixel art 32x32 con contorno, luces y sombras automáticas
const ARMOR_BODY = [
  '................................',
  '................................',
  '................................',
  '................................',
  '...........kkkkkkkkk............',
  '..........khhhhhhhhhk...........',
  '.........khhhhhhhhhhhk..........',
  '.........khhssssssshhk..........',
  '.........khsswsswssshk..........',
  '.........khssbssbssshk..........',
  '..........ksssssssssk...........',
  '...........ksssssssk............',
  '........kkkccccccccckkk.........',
  '.......kccckccgggcckccck........',
  '......kcccckccccccc kccck.......',
  '......kssckccccccccckcssk.......',
  '......ksskkgggggggggkkssk.......',
  '.......kk..kccccccck..kk........',
  '...........kccckccck............',
  '..........kcccckcccck...........',
  '..........kccck.kccck...........',
  '..........kbbk...kbbk...........',
  '.........kbbbbk.kbbbbk..........',
  '........kbbbbbk.kbbbbbk.........',
]

const ROBE_BODY = [
  '................................',
  '................................',
  '................................',
  '................................',
  '...........kkkkkkkkk............',
  '..........khhhhhhhhhk...........',
  '.........khhhhhhhhhhhk..........',
  '.........khhssssssshhk..........',
  '.........khsswsswssshk..........',
  '.........khssbssbssshk..........',
  '..........ksssssssssk...........',
  '...........ksssssssk............',
  '........kkkccccccccckkk.........',
  '.......kccckccgggcckccck........',
  '......kcccckccccccckccck........',
  '......kssckccccccccckcssk.......',
  '......ksskkgggggggggkkssk.......',
  '.......kk.kccccccccck.kk........',
  '.........kccccccccccck..........',
  '........kccccccccccccc k........',
  '........kccccccccccccck.........',
  '........kgggggggggggggk.........',
  '.........kbbbk...kbbbk..........',
  '........kbbbbk...kbbbbk.........',
]

// Tocados detallados 32x32 para las 12 clases
const HATS: Record<string, string[]> = {
  Aprendiz: [
    '................................',
    '................................',
    '..........wwwwwwwwwww...........',
    '.........wgggggggggggw..........',
    '..........kkkkkkkkkkk...........',
  ],
  Mago: [
    '..............hh................',
    '.............hhhh...............',
    '............hhhhhh..............',
    '...........hhgggghh.............',
    '.........hhhhhhhhhhhh...........',
    '.......hhhhhhhhhhhhhhhh.........',
  ],
  Guerrero: [
    '.......ww..............ww.......',
    '......www......gg......www......',
    '......wwww.kkkkkkkk.wwww........',
    '.......wwwwwwwwwwwwwwww.........',
  ],
  Alquimista: [
    '.............gggg...............',
    '..........kkkwwwwkkk............',
    '.........kwwkk..kkwwk...........',
    '.........kwwk....kwwk...........',
    '..........kk......kk............',
  ],
  Ingeniero: [
    '...........ggggggggg............',
    '.........ggggggggggggg..........',
    '.........kwwkk..kkwwk...........',
    '.........kwwk....kwwk...........',
  ],
  'Paladín': [
    '...............gg...............',
    '..............gggg..............',
    '.......ww....gggggg....ww.......',
    '......wwwwwwwwggggwwwwwwww......',
    '.......wwwwwwwwwwwwwwwwww.......',
  ],
  'Caballero Arcano': [
    '.......ww......gg......ww.......',
    '......www....hhhhhh....www......',
    '.......wwwwhhhhhhhhhhwwww.......',
    '........hhhhhhhhhhhhhhhh........',
  ],
  Ilusionista: [
    '............gg....gg............',
    '...........hhhhhhhhhh...........',
    '..........hhhwgwwgwhhh..........',
    '.........hhhhhhhhhhhhhh.........',
  ],
  Explorador: [
    '............gg..................',
    '...........hhhhhh...............',
    '.........hhhhhhhhhh.............',
    '.......hhhhhhhhhhhhhh...........',
    '........kkkkkkkkkkkk............',
  ],
  Centinela: [
    '..........kkkkkkkkkkk...........',
    '.........kwwwwwwwwwwwk..........',
    '.........kwgwgwgwgwgwk..........',
    '.........kwwwwwwwwwwwk..........',
  ],
  Artificiero: [
    '........gg............gg........',
    '.......gggg.kkwwwwkk.gggg.......',
    '...........kggk..kggk...........',
    '...........kggk..kggk...........',
  ],
  Leyenda: [
    '........gg.....gg.....gg........',
    '.......gggg...gggg...gggg.......',
    '.......gggggggggggggggggg.......',
    '.......ggwggwggggggwggwgg.......',
    '.......gggggggggggggggggg.......',
  ],
}

// Armas y artefactos 32x32 colocados en la mano derecha
const ITEMS: Record<string, string[]> = {
  staff: [
    '..ggg..',
    '.gwwwg.',
    'gwcccwg',
    '.gwwwg.',
    '..ggg..',
    '...b...',
    '...b...',
    '...b...',
    '...b...',
    '...b...',
    '...b...',
    '...b...',
    '...b...',
    '...g...',
  ],
  scepter: [
    '.g.g.g.',
    'ggggggg',
    '.gwwwg.',
    'gwcccwg',
    '.gwwwg.',
    '..ggg..',
    '...g...',
    '...b...',
    '...b...',
    '...b...',
    '...b...',
    '...b...',
    '...g...',
    '...g...',
  ],
  sword: [
    '...w...',
    '..www..',
    '..www..',
    '..www..',
    '..www..',
    '..www..',
    '..www..',
    '..www..',
    'ggggggg',
    '.gwwwg.',
    '...b...',
    '...b...',
    '..ggg..',
  ],
  flask: [
    '.......',
    '.......',
    '..www..',
    '...w...',
    '..wgw..',
    '.wcccw.',
    'wcccccw',
    'wgggggw',
    'wgggggw',
    '.wwwww.',
  ],
  wrench: [
    '.ww.ww.',
    'wwwwwww',
    'ww...ww',
    '.wwwww.',
    '..www..',
    '...w...',
    '...w...',
    '...w...',
    '...w...',
    '..ggg..',
  ],
  tome: [
    '.......',
    '.ggggg.',
    'grrrrrg',
    'grwGwrg',
    'grrrrrg',
    'grwwwrg',
    'grrrrrg',
    '.ggggg.',
  ],
}

const CAPE = [
  '', '', '', '', '', '', '', '', '', '', '', '',
  '......rrr..............rrr......',
  '.....rrrrr............rrrrr.....',
  '....rrrrrrr..........rrrrrrr....',
  '....rrrrrrr..........rrrrrrr....',
  '...rrrrrrrrr........rrrrrrrrr...',
  '...rrrrrrrrr........rrrrrrrrr...',
  '...rrrrrrrrr........rrrrrrrrr...',
  '..rrrrrrrrrrr......rrrrrrrrrrr..',
  '..rrrrrrrrrrr......rrrrrrrrrrr..',
  '..rrrrrrrrrr........rrrrrrrrrr..',
  '...rrrrrrrr..........rrrrrrrr...',
]

const CAPED = ['Mago', 'Paladín', 'Caballero Arcano', 'Ilusionista', 'Centinela', 'Leyenda']
const ROBED = ['Mago', 'Alquimista', 'Ilusionista', 'Leyenda']

export function Sprite({ color, name }: { color: string; name: string }) {
  const item =
    name === 'Leyenda' ? 'scepter'
    : name === 'Mago' ? 'staff'
    : name === 'Ilusionista' ? 'tome'
    : ['Alquimista', 'Artificiero'].includes(name) ? 'flask'
    : name === 'Ingeniero' ? 'wrench'
    : 'sword'

  const pal: Record<string, string> = {
    k: '#0b2226',
    h: color,
    s: '#ffcf9e',
    c: color,
    g: '#ffd23f',
    G: '#ffd23f',
    b: '#7a4a2b',
    w: '#e8fbff',
    r: '#a3264f',
  }

  const grid: string[][] = Array.from({ length: 30 }, () => Array(32).fill(''))
  const layer = (rows: string[], dx: number, dy: number) =>
    rows.forEach((row, y) =>
      [...row].forEach((ch, x) => {
        if (pal[ch] && grid[y + dy]?.[x + dx] !== undefined) grid[y + dy][x + dx] = ch
      }),
    )

  if (CAPED.includes(name)) layer(CAPE, 0, 2)
  layer(ROBED.includes(name) ? ROBE_BODY : ARMOR_BODY, 0, 2)
  layer(HATS[name] ?? [], 0, 2)
  layer(ITEMS[item], 24, 8)

  const at = (x: number, y: number) => grid[y]?.[x] ?? ''
  const rect = (key: string, x: number, y: number, fill: string, opacity = 1) => (
    <rect key={key} x={x} y={y} width="1.03" height="1.03" fill={fill} opacity={opacity} />
  )

  const cells = grid.flatMap((row, y) =>
    row.flatMap((ch, x) => {
      const id = `${x}-${y}`
      if (!ch) return at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1) ? [rect(id, x, y, '#04141a')] : []
      const out = [rect(id, x, y, pal[ch])]
      if (ch !== 'k') {
        if (!at(x + 1, y) || !at(x, y + 1)) out.push(rect(id + 'd', x, y, '#000', 0.28))
        else if (!at(x - 1, y) || !at(x, y - 1)) out.push(rect(id + 'l', x, y, '#fff', 0.35))
      }
      return out
    }),
  )

  return (
    <svg data-sprite viewBox="0 0 32 30" shapeRendering="crispEdges" className="w-full" role="img" aria-label={name}>
      <ellipse cx="16" cy="27.5" rx="10" ry="1.4" fill="#000" opacity=".45" />
      {cells}
    </svg>
  )
}
