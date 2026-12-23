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

export function Sprite({ color, name }: { color: string; name: string }) {
  const item = ['Mago', 'Ilusionista', 'Leyenda'].includes(name) ? 'staff'
    : ['Alquimista', 'Ingeniero', 'Artificiero'].includes(name) ? 'flask' : 'sword'
  const pal: Record<string, string> = { k: '#0b2226', h: color, s: '#ffcf9e', c: color, g: '#ffd23f', b: '#7a4a2b', w: '#e8fbff' }
  const px = (rows: string[], dx: number, dy: number) => rows.flatMap((r, y) => [...r].map((ch, x) =>
    pal[ch] && <rect key={`${dx}-${x}-${y}`} x={x + dx} y={y + dy} width="1.03" height="1.03" fill={pal[ch]} />))
  return (
    <svg viewBox="0 0 19 16" shapeRendering="crispEdges" className="w-full" role="img" aria-label={name}>
      {px(BODY, 0, 0)}
      <g opacity=".3">{px(BODY.slice(1, 4), 0, 1)}</g>
      {px(HATS[name] ?? [], 0, 0)}
      {px(ITEMS[item], 15, 3)}
    </svg>
  )
}
