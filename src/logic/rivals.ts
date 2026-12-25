import { SKILLS } from '../data/skills';
import type { Branch, Levels } from '../types/rpg.types';

const BRANCHES: Branch[] = ['front', 'back', 'data', 'ops'];
const STREAK_DELTA = [-3, -2, 0, 1, 3];

export function createRival(
  playerPoints: number,
  streak: number,
  rng: () => number = Math.random,
): Levels {
  const safeStreak = Math.max(0, Math.min(4, Math.floor(streak)));
  const minPoints = 3;
  const maxPoints = SKILLS.length * 3;
  const targetPoints = Math.max(
    minPoints,
    Math.min(maxPoints, Math.round(playerPoints) + STREAK_DELTA[safeStreak]),
  );

  const levels: Levels = Array(SKILLS.length).fill(0);

  const shuffledBranches = [...BRANCHES];
  for (let i = shuffledBranches.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [shuffledBranches[i], shuffledBranches[j]] = [shuffledBranches[j], shuffledBranches[i]];
  }

  const focusCount = rng() < 0.5 ? 1 : 2;
  const primaryBranches = shuffledBranches.slice(0, focusCount);
  const secondaryBranches = shuffledBranches.slice(focusCount);

  const getAvailableIndices = (branches: Branch[]): number[] => {
    const indices: number[] = [];
    for (let i = 0; i < SKILLS.length; i++) {
      if (branches.includes(SKILLS[i].branch) && levels[i] < 3) {
        indices.push(i);
      }
    }
    return indices;
  };

  let remaining = targetPoints;
  while (remaining > 0) {
    let pool = getAvailableIndices(primaryBranches);
    if (pool.length === 0) {
      pool = getAvailableIndices(secondaryBranches);
    }
    if (pool.length === 0) break;

    const chosenIdx = pool[Math.floor(rng() * pool.length)];
    levels[chosenIdx] += 1;
    remaining -= 1;
  }

  return levels;
}
