import { describe, expect, it } from 'vitest';
import { emptyStreak, getClassEnding, recordDuelOutcome } from './streak';

describe('streak progression', () => {
  it('incrementa la racha al ganar y desbloquea título en 3 y final en 5', () => {
    let state = emptyStreak();

    const r1 = recordDuelOutcome(state, true, 'Mago');
    state = r1.next;
    expect(state.current).toBe(1);
    expect(r1.milestone).toBeNull();

    const r2 = recordDuelOutcome(state, true, 'Mago');
    state = r2.next;
    expect(state.current).toBe(2);
    expect(r2.milestone).toBeNull();

    const r3 = recordDuelOutcome(state, true, 'Mago');
    state = r3.next;
    expect(state.current).toBe(3);
    expect(r3.milestone).toBe('title');
    expect(state.unlockedTitles).toContain('Mago');

    const r4 = recordDuelOutcome(state, true, 'Mago');
    state = r4.next;
    expect(state.current).toBe(4);
    expect(r4.milestone).toBeNull();

    const r5 = recordDuelOutcome(state, true, 'Mago');
    state = r5.next;
    expect(state.current).toBe(5);
    expect(state.best).toBe(5);
    expect(r5.milestone).toBe('ending');
    expect(state.unlockedEndings).toContain('Mago');
  });

  it('reinicia la racha actual a 0 al perder manteniendo récord y desbloqueos', () => {
    let state = emptyStreak();
    for (let i = 0; i < 3; i++) {
      state = recordDuelOutcome(state, true, 'Guerrero').next;
    }
    expect(state.current).toBe(3);

    const lost = recordDuelOutcome(state, false, 'Guerrero');
    expect(lost.next.current).toBe(0);
    expect(lost.next.best).toBe(3);
    expect(lost.next.unlockedTitles).toContain('Guerrero');
    expect(lost.milestone).toBeNull();
  });

  it('devuelve un texto de final específico para cada clase', () => {
    expect(getClassEnding('Leyenda')).toContain('stack');
    expect(getClassEnding('ClaseDesconocida')).toContain('ClaseDesconocida');
  });
});
