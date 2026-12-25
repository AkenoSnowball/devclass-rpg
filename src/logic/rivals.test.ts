import { describe, expect, it } from 'vitest';
import { SKILLS } from '../data/skills';
import type { Branch } from '../types/rpg.types';
import { createRival } from './rivals';

function makeRng(seed = 42): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

describe('createRival', () => {
  it('devuelve un array de longitud SKILLS.length con valores enteros entre 0 y 3', () => {
    const rng = makeRng(123);
    for (let i = 0; i < 30; i++) {
      const rival = createRival(15, i % 6, rng);
      expect(rival).toHaveLength(SKILLS.length);
      for (const val of rival) {
        expect(Number.isInteger(val)).toBe(true);
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThanOrEqual(3);
      }
    }
  });

  it('calcula los puntos totales según la racha: playerPoints + [-3, -2, 0, 1, 3][min(streak, 4)]', () => {
    const expectedDeltas = [-3, -2, 0, 1, 3, 3, 3];
    expectedDeltas.forEach((delta, streak) => {
      const rival = createRival(15, streak, makeRng(streak + 1));
      const total = rival.reduce((acc, v) => acc + v, 0);
      expect(total).toBe(15 + delta);
    });
  });

  it('limita el total de puntos entre 3 y SKILLS.length * 3', () => {
    const lowRival = createRival(0, 0, makeRng(7));
    expect(lowRival.reduce((acc, v) => acc + v, 0)).toBe(3);

    const negativeRival = createRival(-10, 1, makeRng(8));
    expect(negativeRival.reduce((acc, v) => acc + v, 0)).toBe(3);

    const maxPossible = SKILLS.length * 3;
    const highRival = createRival(maxPossible + 20, 4, makeRng(9));
    expect(highRival.reduce((acc, v) => acc + v, 0)).toBe(maxPossible);
  });

  it('concentra los puntos en 1 o 2 ramas antes de usar otras cuando caben en ellas', () => {
    const rng = makeRng(99);
    for (let i = 0; i < 25; i++) {
      const rival = createRival(12, 2, rng);
      const activeBranches = new Set<Branch>();
      rival.forEach((pts, idx) => {
        if (pts > 0) activeBranches.add(SKILLS[idx].branch);
      });
      expect(activeBranches.size).toBeGreaterThanOrEqual(1);
      expect(activeBranches.size).toBeLessThanOrEqual(2);
    }
  });
});
