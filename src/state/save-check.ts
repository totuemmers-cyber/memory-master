import type {
  AchievementProgress, ChallengeCategory, DailyState, GameState, PlayerProfile, SessionRecord, UserSettings,
} from '../types';
import { SAVE_VERSION, defaultDailyState, defaultSettings } from './defaults';

const CATEGORIES: ChallengeCategory[] = [
  'observation', 'association', 'spatial', 'numerical', 'social', 'sequential', 'narrative',
];

type Obj = Record<string, unknown>;

const isObject = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const isNumber = (v: unknown, min = -Infinity, max = Infinity): v is number =>
  typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max;
const isCount = (v: unknown) => isNumber(v, 0) && Number.isInteger(v);
const isLevel = (v: unknown) => isNumber(v, 1, 10) && Number.isInteger(v);
const isScore = (v: unknown) => isNumber(v, 0, 100);
const isMode = (v: unknown) => v === 'daily' || v === 'free';
const isCategory = (v: unknown) => CATEGORIES.includes(v as ChallengeCategory);
const isDate = (v: unknown) =>
  typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));

const isRound = (v: unknown) => isObject(v) && isScore(v.score) && isLevel(v.difficulty);

const isSession = (v: unknown) =>
  isObject(v) && typeof v.challengeId === 'string' && isCategory(v.category) &&
  isMode(v.mode) && isDate(v.date) && isRound(v.result);

const isAchievement = (v: unknown) =>
  isObject(v) && typeof v.achievementId === 'string' && typeof v.unlocked === 'boolean' &&
  (v.unlockedAt === undefined || isNumber(v.unlockedAt));

const isProfile = (v: Obj) =>
  isNumber(v.createdAt) && isCount(v.currentStreak) && isCount(v.longestStreak) && isCount(v.totalSessions) &&
  (v.lastActiveDate === '' || isDate(v.lastActiveDate)) &&
  isObject(v.categoryDifficulties) &&
  Object.entries(v.categoryDifficulties).every(([key, level]) => isCategory(key) && isLevel(level)) &&
  isObject(v.categoryHistory) &&
  Object.entries(v.categoryHistory).every(([key, rounds]) =>
    isCategory(key) && Array.isArray(rounds) && rounds.every(isRound));

const isDailyChallenge = (v: unknown, i: number) =>
  isObject(v) && typeof v.challengeId === 'string' && isCategory(v.category) &&
  isLevel(v.difficulty) && v.slot === i + 1 && (v.result === undefined || isRound(v.result));

const isDailyState = (v: unknown) =>
  isObject(v) && isDate(v.date) &&
  Array.isArray(v.challenges) && v.challenges.length === 3 && v.challenges.every(isDailyChallenge) &&
  Array.isArray(v.completed) && v.completed.length === 3 && v.completed.every(c => typeof c === 'boolean');

const isSettings = (v: unknown) =>
  isObject(v) && typeof v.soundEnabled === 'boolean' && isNumber(v.soundVolume, 0, 1);

export type SaveCheck = { success: true; state: GameState } | { success: false; error: string };

/**
 * Only lets a save through that the game can safely load. Damaged progress is refused
 * instead of silently dropped; daily challenges and settings can fall back to the defaults.
 */
export function checkSave(save: unknown): SaveCheck {
  if (!isObject(save) || !isNumber(save.version) || !isObject(save.profile) || !Array.isArray(save.history)) {
    return { success: false, error: 'This is not a Memory Master save file.' };
  }
  if (save.version > SAVE_VERSION) {
    return { success: false, error: 'This file comes from a newer version of the game.' };
  }

  const { profile, achievements } = save;
  if (
    !isProfile(profile) || !save.history.every(isSession) ||
    !Array.isArray(achievements) || !achievements.every(isAchievement)
  ) {
    return { success: false, error: 'This save file is damaged.' };
  }

  return {
    success: true,
    state: {
      version: SAVE_VERSION,
      profile: profile as unknown as PlayerProfile,
      history: save.history as SessionRecord[],
      achievements: achievements as AchievementProgress[],
      dailyState: isDailyState(save.dailyState) ? save.dailyState as unknown as DailyState : defaultDailyState,
      settings: isSettings(save.settings) ? save.settings as unknown as UserSettings : defaultSettings,
    },
  };
}
