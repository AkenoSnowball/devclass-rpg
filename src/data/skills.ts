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
// Los códigos compartidos guardan posiciones: no toques `list`.
// Las tecnologías nuevas van SIEMPRE al final de `extra`.
const extra: [Branch, string][] = [
  ['front', 'Vue'], ['front', 'Angular'], ['front', 'Tailwind'],
  ['back', 'Go'], ['back', 'Spring Boot'], ['data', 'Firebase'], ['ops', 'Kubernetes'],
]
const toSkill = (branch: Branch, name: string): Skill => ({ id: name, name, branch })
export const SKILLS: Skill[] = [
  ...list.flatMap(([b, names]) => names.split(',').map((n) => toSkill(b, n))),
  ...extra.map(([b, n]) => toSkill(b, n)),
]
export const maxPoints = (b: Branch) => SKILLS.filter((s) => s.branch === b).length * 3
