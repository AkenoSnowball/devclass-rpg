export interface StreakState {
  current: number;
  best: number;
  unlockedTitles: string[];
  unlockedEndings: string[];
}

const STORAGE_KEY = 'devclass_streak_v1';

const CLASS_ENDINGS: Record<string, string> = {
  Aprendiz: 'Incluso el universo más vasto comenzó con un tímido Hola mundo; tu curiosidad sigue siendo tu mayor magia.',
  Mago: 'Entre mil líneas de código, el verdadero hechizo siempre fue la calma con la que diste forma al caos.',
  Guerrero: 'Soportaste cada tormenta sin quebrarte; recuerda que hasta la armadura más firme merece descansar en paz.',
  Alquimista: 'Supiste hallar oro silencioso donde otros solo veían ruido; tu mirada transforma lo complejo en claridad.',
  Ingeniero: 'Automatizaste el peso del mundo para liberar el tiempo; hoy el sistema respira al compás de tu ingenio.',
  'Paladín': 'Tendiste puentes donde había fronteras; la armonía que proteges entre mundos habla de tu propio equilibrio.',
  'Caballero Arcano': 'Forjaste lógica profunda y consultas eternas; en cada índice oculto late la huella de tu paciencia.',
  Ilusionista: 'Hiciste visible lo que nadie más lograba ver; tu luz convierte datos fríos en historias que acompañan.',
  Explorador: 'Caminaste senderos desconocidos sin mapa y aun así llegaste lejos; confía siempre en tu propio norte.',
  Centinela: 'Velaste en silencio mientras otros dormían; tu constancia es el faro que mantiene encendido el horizonte.',
  Artificiero: 'Moviste ríos enteros de información sin perder una chispa; tu ritmo sereno domina cualquier corriente.',
  Leyenda: 'El stack entero guarda silencio ante tu paso, pero tu verdadera grandeza reside en seguir creando con humildad.',
}

export function getClassEnding(heroName: string): string {
  return CLASS_ENDINGS[heroName] ?? `${heroName} alcanzó la cima de la arena.`;
}

export function emptyStreak(): StreakState {
  return { current: 0, best: 0, unlockedTitles: [], unlockedEndings: [] };
}

export function loadStreak(): StreakState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyStreak();
    const parsed = JSON.parse(raw) as Partial<StreakState>;
    return {
      current: typeof parsed.current === 'number' && parsed.current >= 0 ? Math.floor(parsed.current) : 0,
      best: typeof parsed.best === 'number' && parsed.best >= 0 ? Math.floor(parsed.best) : 0,
      unlockedTitles: Array.isArray(parsed.unlockedTitles) ? parsed.unlockedTitles.filter((x): x is string => typeof x === 'string') : [],
      unlockedEndings: Array.isArray(parsed.unlockedEndings) ? parsed.unlockedEndings.filter((x): x is string => typeof x === 'string') : [],
    };
  } catch {
    return emptyStreak();
  }
}

export function saveStreak(state: StreakState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export function recordDuelOutcome(
  prev: StreakState,
  won: boolean,
  heroName: string,
): { next: StreakState; milestone: 'title' | 'ending' | null } {
  if (!won) {
    return {
      next: { ...prev, current: 0 },
      milestone: null,
    };
  }

  const current = prev.current + 1;
  const best = Math.max(prev.best, current);
  const unlockedTitles = [...prev.unlockedTitles];
  const unlockedEndings = [...prev.unlockedEndings];
  let milestone: 'title' | 'ending' | null = null;

  if (current >= 3 && !unlockedTitles.includes(heroName)) {
    unlockedTitles.push(heroName);
    milestone = 'title';
  }

  if (current >= 5 && !unlockedEndings.includes(heroName)) {
    unlockedEndings.push(heroName);
    milestone = 'ending';
  }

  return {
    next: { current, best, unlockedTitles, unlockedEndings },
    milestone,
  };
}
