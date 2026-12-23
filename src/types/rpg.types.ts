export type Branch = 'front' | 'back' | 'data' | 'ops'
export interface Skill { id: string; name: string; branch: Branch }
/** 0 = no la conozco, 1 básico, 2 intermedio, 3 avanzado (mismo orden que SKILLS) */
export type Levels = number[]
export interface HeroClass { name: string; req: Branch[]; color: string; motto: string }
