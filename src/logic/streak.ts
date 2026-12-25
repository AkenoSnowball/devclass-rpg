export interface StreakState {
  current: number;
  best: number;
  unlockedTitles: string[];
  unlockedEndings: string[];
}

const STORAGE_KEY = 'devclass_streak_v1';

const CLASS_ENDINGS: Record<string, string> = {
  Aprendiz: 'De tu primer Hola mundo nació una arquitectura que nadie se atrevió a apagar.',
  Mago: 'Tus interfaces cobraron vida propia; cada píxel responde a tu voluntad.',
  Guerrero: 'Soportaste millones de peticiones por segundo sin caer jamás en combate.',
  Alquimista: 'Transformaste terabytes de ruido en decisiones de oro puro.',
  Ingeniero: 'Automatizaste hasta el último despliegue; el sistema se repara solo.',
  'Paladín': 'Uniste cliente y servidor bajo un contrato inquebrantable.',
  'Caballero Arcano': 'Dominaste la lógica de negocio y los índices más profundos.',
  Ilusionista: 'Hiciste visible lo invisible con visualizaciones que cuentan historias.',
  Explorador: 'Diseñas, construyes y despliegas en solitario donde otros ven abismos.',
  Centinela: 'Guardas las alertas de madrugada; ninguna caída pasa tu guardia.',
  Artificiero: 'Tus pipelines mueven ríos de datos en tiempo real sin perder un evento.',
  Leyenda: 'El stack entero te obedece. Tu código ya es parte de la historia.',
};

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
