import type { Branch, Skill } from '../types/rpg.types'
export const BRANCHES: Record<Branch, { name: string; stat: string; color: string }> = {
  front: { name: 'Frontend', stat: 'Carisma', color: '#ff7ac8' },
  back: { name: 'Backend', stat: 'Fuerza', color: '#ff6b4a' },
  data: { name: 'Datos', stat: 'Inteligencia', color: '#6cc8ff' },
  ops: { name: 'DevOps', stat: 'Agilidad', color: '#9dff6b' },
}
const list: [Branch, string][] = [
  ['front', 'HTML,CSS,JavaScript,TypeScript,React'],
  ['back', 'Java,Python,Node.js,PHP,C#'],
  ['data', 'SQL,MySQL,PostgreSQL,MongoDB,Redis'],
  ['ops', 'Git,Linux,Docker,CI/CD,Cloud'],
]
// El orden importa: los códigos para compartir dependen de él. Añade nuevas solo al final.
export const SKILLS: Skill[] = list.flatMap(([branch, names]) =>
  names.split(',').map((name) => ({ id: name, name, branch })))
