import type { GameState, PlayerProfile, DailyState, UserSettings } from '../types';

export const SAVE_VERSION = 1;

export const defaultProfile: PlayerProfile = {
  createdAt: Date.now(),
  currentStreak: 0,
  longestStreak: 0,
  lastActiveDate: '',
  totalSessions: 0,
  categoryDifficulties: {},
  categoryHistory: {},
};

export const defaultDailyState: DailyState = {
  date: '',
  challenges: [],
  completed: [false, false, false],
};

export const defaultSettings: UserSettings = {
  soundEnabled: true,
  soundVolume: 0.5,
};

export const initialState: GameState = {
  version: SAVE_VERSION,
  profile: defaultProfile,
  history: [],
  achievements: [],
  dailyState: defaultDailyState,
  settings: defaultSettings,
};
