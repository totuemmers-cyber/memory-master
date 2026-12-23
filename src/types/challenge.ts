import type { ComponentType } from 'react';

export type ChallengeCategory =
  | 'observation'
  | 'association'
  | 'spatial'
  | 'numerical'
  | 'social'
  | 'sequential'
  | 'narrative';

export interface ChallengeModule {
  id: string;
  name: string;
  nameDE: string;
  description: string;
  icon: string;
  category: ChallengeCategory;
  difficultyRange: { min: number; max: number };
  component: ComponentType<ChallengeProps>;
  available: boolean;
}

export interface ChallengeProps {
  difficulty: number;
  mode: 'daily' | 'free';
  dailySlot?: 1 | 2 | 3;
  /** Saves the result and returns what it did to the player's level */
  onComplete: (result: ChallengeResult) => LevelUpdate;
  /** Calls `restart`, or moves on to the new level if the level changed */
  onPlayAgain: (restart: () => void) => void;
  onQuit: () => void;
}

export interface LevelUpdate {
  change: 'up' | 'down' | 'stable';
  level: number;
}

export interface ChallengeResult {
  challengeId: string;
  difficulty: number;
  score: number;
  accuracy: number;
  totalQuestions: number;
  correctAnswers: number;
  timeUsed: number;
  timeAllowed: number;
  timestamp: number;
}
