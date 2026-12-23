import type { HeroClass } from '../types/rpg.types'
const c = (name: string, req: HeroClass['req'], color: string, motto: string): HeroClass => ({ name, req, color, motto })
export const CLASSES: HeroClass[] = [
  c('Aprendiz', [], '#c9d6d3', 'Toda leyenda empieza con un Hola mundo.'),
  c('Mago', ['front'], '#d77bff', 'Conjura interfaces de la nada.'),
  c('Guerrero', ['back'], '#ff6b4a', 'Aguanta cualquier petición.'),
  c('Alquimista', ['data'], '#4ad8ff', 'Convierte datos en oro.'),
  c('Ingeniero', ['ops'], '#b7e34a', 'Si se hace dos veces, se automatiza.'),
  c('Paladín', ['front', 'back'], '#ffd23f', 'Protege ambos lados de la API.'),
  c('Caballero Arcano', ['back', 'data'], '#7d8bff', 'Forja lógica y consultas.'),
  c('Ilusionista', ['front', 'data'], '#ff8fb1', 'Hace que los datos se vean.'),
  c('Explorador', ['front', 'ops'], '#4ee6a8', 'Diseña y despliega sin ayuda.'),
  c('Centinela', ['back', 'ops'], '#ff9d2e', 'Vigila producción de noche.'),
  c('Artificiero', ['data', 'ops'], '#35d0c0', 'Mueve datos a toda máquina.'),
  c('Leyenda', ['front', 'back', 'data', 'ops'], '#fff1a8', 'El stack entero te obedece.'),
]
