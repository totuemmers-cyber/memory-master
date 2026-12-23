import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { GameState, PlayerProfile, DailyState, SessionRecord, UserSettings } from '../types';
import type { ChallengeCategory, ChallengeResult, LevelUpdate } from '../types';
import { getDaysBetween, getTodayString } from '../utils/date';
import { calculateNewDifficulty } from '../engine/adaptive-difficulty';
import { checkAchievements } from '../engine/achievement-engine';
import { v4Id } from './persistence';

const STORAGE_KEY = 'memory-master-state';

const defaultProfile: PlayerProfile = {
  createdAt: Date.now(),
  currentStreak: 0,
  longestStreak: 0,
  lastActiveDate: '',
  totalSessions: 0,
  categoryDifficulties: {},
  categoryHistory: {},
};

const defaultDailyState: DailyState = {
  date: '',
  challenges: [],
  completed: [false, false, false],
};

const defaultSettings: UserSettings = {
  soundEnabled: true,
  soundVolume: 0.5,
};

const initialState: GameState = {
  version: 1,
  profile: defaultProfile,
  history: [],
  achievements: [],
  dailyState: defaultDailyState,
  settings: defaultSettings,
};

interface RecordOutcome extends LevelUpdate {
  previousLevel: number;
  newAchievements: string[];
}

interface GameActions {
  recordChallengeResult: (challengeId: string, category: ChallengeCategory, result: ChallengeResult, mode: 'daily' | 'free', dailySlot?: 1 | 2 | 3) => RecordOutcome;
  setDailyChallenges: (state: DailyState) => void;
  unlockAchievement: (achievementId: string) => void;
  updateStreak: () => void;
  setSoundEnabled: (enabled: boolean) => void;
  setSoundVolume: (volume: number) => void;
  resetState: () => void;
  importState: (state: GameState) => void;
  getState: () => GameState;
}

export type GameStore = GameState & GameActions;

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      recordChallengeResult: (challengeId, category, result, mode, dailySlot) => {
        const currentState = get();
        // Replaying a finished daily counts as free training
        const isDaily = mode === 'daily' && !!dailySlot && !currentState.dailyState.completed[dailySlot - 1];

        const record: SessionRecord = {
          id: v4Id(),
          challengeId,
          category,
          result,
          mode: isDaily ? 'daily' : 'free',
          date: getTodayString(),
        };

        const currentDiff = currentState.profile.categoryDifficulties[category] || 1;
        const history = [...(currentState.profile.categoryHistory[category] || [])];
        history.unshift({ score: result.score, difficulty: result.difficulty, timestamp: result.timestamp });
        if (history.length > 20) history.length = 20;

        const { newDifficulty, reason } = calculateNewDifficulty(currentDiff, history);

        const newCompleted = [...currentState.dailyState.completed];
        if (isDaily) {
          newCompleted[dailySlot - 1] = true;
        }

        const newDailyChallenges = currentState.dailyState.challenges.map((c, i) => {
          if (isDaily && i === dailySlot - 1) {
            return { ...c, result };
          }
          return c;
        });

        const MAX_HISTORY = 500;
        set((state) => ({
          history: [...state.history, record].slice(-MAX_HISTORY),
          profile: {
            ...state.profile,
            totalSessions: state.profile.totalSessions + 1,
            categoryDifficulties: {
              ...state.profile.categoryDifficulties,
              [category]: newDifficulty,
            },
            categoryHistory: {
              ...state.profile.categoryHistory,
              // A new level starts with a clean slate
              [category]: reason === 'stable' ? history : [],
            },
          },
          dailyState: {
            ...state.dailyState,
            completed: newCompleted,
            challenges: newDailyChallenges,
          },
        }));

        // Check achievements
        const updatedState = get();
        const newAchievements = checkAchievements(updatedState, {
          type: 'challenge_completed',
          result,
          record,
        });

        if (newAchievements.length > 0) {
          set((state) => ({
            achievements: [
              ...state.achievements,
              ...newAchievements.map((id) => ({
                achievementId: id,
                unlocked: true,
                unlockedAt: Date.now(),
              })),
            ],
          }));
        }

        // Check if all dailies complete -> update streak
        const finalState = get();
        if (isDaily && finalState.dailyState.completed.every(Boolean)) {
          get().updateStreak();
        }

        return { change: reason, level: newDifficulty, previousLevel: currentDiff, newAchievements };
      },

      setDailyChallenges: (dailyState) => set({ dailyState }),

      unlockAchievement: (achievementId) => {
        set((state) => {
          if (state.achievements.find((a) => a.achievementId === achievementId && a.unlocked)) {
            return state;
          }
          return {
            achievements: [
              ...state.achievements,
              { achievementId, unlocked: true, unlockedAt: Date.now() },
            ],
          };
        });
      },

      updateStreak: () => {
        set((state) => {
          const { lastActiveDate, currentStreak } = state.profile;
          // The day the dailies belong to, even if they were finished after midnight
          const dailyDate = state.dailyState.date || getTodayString();
          const daysSince = lastActiveDate ? getDaysBetween(lastActiveDate, dailyDate) : Infinity;
          let newStreak = 1;
          if (daysSince === 0) newStreak = currentStreak;
          else if (daysSince === 1) newStreak = currentStreak + 1;
          return {
            profile: {
              ...state.profile,
              currentStreak: newStreak,
              longestStreak: Math.max(state.profile.longestStreak, newStreak),
              lastActiveDate: dailyDate,
            },
          };
        });

        // Check streak achievements
        const updatedState = get();
        const streakAchievements = checkAchievements(updatedState, {
          type: 'streak_updated',
          streak: updatedState.profile.currentStreak,
        });
        if (streakAchievements.length > 0) {
          set((state) => ({
            achievements: [
              ...state.achievements,
              ...streakAchievements.map((id) => ({
                achievementId: id,
                unlocked: true,
                unlockedAt: Date.now(),
              })),
            ],
          }));
        }
      },

      setSoundEnabled: (enabled) => set((s) => ({ settings: { ...s.settings, soundEnabled: enabled } })),
      setSoundVolume: (volume) => set((s) => ({ settings: { ...s.settings, soundVolume: volume } })),
      resetState: () => set({ ...initialState, profile: { ...defaultProfile, createdAt: Date.now() } }),
      importState: (state) => set(state),
      getState: () => {
        const { recordChallengeResult, setDailyChallenges, unlockAchievement, updateStreak, setSoundEnabled, setSoundVolume, resetState, importState, getState, ...state } = get();
        return state as GameState;
      },
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      version: 1,
      migrate: (persisted: unknown, version: number) => {
        const state = persisted as GameState & GameActions;
        if (version === 0 || !version) {
          // Migration from unversioned to v1: ensure all fields exist
          return {
            ...initialState,
            ...state,
            profile: { ...defaultProfile, ...state?.profile },
            settings: { ...defaultSettings, ...state?.settings },
            dailyState: { ...defaultDailyState, ...state?.dailyState },
          };
        }
        return state;
      },
    }
  )
);
