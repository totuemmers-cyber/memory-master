import type { GameStore } from './game-store';
import type { CategoryStats, StreakDay } from '../types';
import type { ChallengeCategory } from '../types';
import { getCurrentTitle } from '../engine/title-engine';
import { getLastNDays, isToday, isYesterday } from '../utils/date';

export function selectCurrentTitle(state: GameStore) {
  return getCurrentTitle(state.profile.categoryDifficulties);
}

/** The stored streak only counts while it can still be continued */
export function selectCurrentStreak(state: GameStore): number {
  const { currentStreak, lastActiveDate } = state.profile;
  return isToday(lastActiveDate) || isYesterday(lastActiveDate) ? currentStreak : 0;
}

export function selectCategoryStats(state: GameStore): CategoryStats[] {
  const byCategory = new Map<ChallengeCategory, typeof state.history>();

  for (const record of state.history) {
    const existing = byCategory.get(record.category) || [];
    existing.push(record);
    byCategory.set(record.category, existing);
  }

  return Array.from(byCategory.entries()).map(([category, records]) => {
    const scores = records.map(r => r.result.score);
    const diffs = records.map(r => r.result.difficulty);
    const recent = scores.slice(-5);
    const older = scores.slice(-10, -5);
    const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length;
    const olderAvg = older.length > 0 ? older.reduce((a, b) => a + b, 0) / older.length : recentAvg;

    let recentTrend: 'improving' | 'stable' | 'declining' = 'stable';
    if (recentAvg - olderAvg > 5) recentTrend = 'improving';
    else if (olderAvg - recentAvg > 5) recentTrend = 'declining';

    return {
      category,
      totalSessions: records.length,
      averageScore: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length),
      averageDifficulty: Math.round((diffs.reduce((a, b) => a + b, 0) / diffs.length) * 10) / 10,
      bestScore: Math.max(...scores),
      bestDifficulty: Math.max(...diffs),
      recentTrend,
    };
  });
}

export function selectStreakDays(state: GameStore, days: number = 90): StreakDay[] {
  const dayList = getLastNDays(days);
  return dayList.map(date => {
    const dayRecords = state.history.filter(r => r.date === date);
    const scores = dayRecords.map(r => r.result.score);
    return {
      date,
      completed: dayRecords.filter(r => r.mode === 'daily').length >= 3,
      sessionsCount: dayRecords.length,
      averageScore: scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0,
    };
  });
}
