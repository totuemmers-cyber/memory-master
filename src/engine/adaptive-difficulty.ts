import type { DifficultyRecord } from '../types';

interface AdaptiveConfig {
  upThreshold: number;
  downThreshold: number;
  consecutiveUpNeeded: number;
  consecutiveDownNeeded: number;
  maxDifficulty: number;
  minDifficulty: number;
}

const DEFAULT_CONFIG: AdaptiveConfig = {
  upThreshold: 85,
  downThreshold: 50,
  consecutiveUpNeeded: 3,
  consecutiveDownNeeded: 2,
  maxDifficulty: 10,
  minDifficulty: 1,
};

/**
 * Does this round say something about the current level?
 * Doing well on a harder level or badly on an easier one counts,
 * doing badly on a harder level or well on an easier one does not.
 */
function isRelevant(record: DifficultyRecord, level: number, config: AdaptiveConfig): boolean {
  if (record.difficulty > level) return record.score >= config.upThreshold;
  if (record.difficulty < level) return record.score < config.downThreshold;
  return true;
}

/** `roundsSinceLevelChange` is ordered newest first */
export function calculateNewDifficulty(
  currentDifficulty: number,
  roundsSinceLevelChange: DifficultyRecord[],
  config: AdaptiveConfig = DEFAULT_CONFIG
): { newDifficulty: number; reason: 'up' | 'down' | 'stable' } {
  const relevant = roundsSinceLevelChange.filter(r => isRelevant(r, currentDifficulty, config));

  const lastUp = relevant.slice(0, config.consecutiveUpNeeded);
  if (
    currentDifficulty < config.maxDifficulty &&
    lastUp.length >= config.consecutiveUpNeeded &&
    lastUp.every(r => r.score >= config.upThreshold)
  ) {
    return { newDifficulty: currentDifficulty + 1, reason: 'up' };
  }

  const lastDown = relevant.slice(0, config.consecutiveDownNeeded);
  if (
    currentDifficulty > config.minDifficulty &&
    lastDown.length >= config.consecutiveDownNeeded &&
    lastDown.every(r => r.score < config.downThreshold)
  ) {
    return { newDifficulty: currentDifficulty - 1, reason: 'down' };
  }

  return { newDifficulty: currentDifficulty, reason: 'stable' };
}
