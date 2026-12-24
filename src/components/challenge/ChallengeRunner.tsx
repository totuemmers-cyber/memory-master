import { useParams, useSearchParams, useNavigate } from 'react-router';
import { challengeRegistry } from '../../engine/challenge-registry';
import { useGameStore } from '../../state/game-store';
import { useSound } from '../../hooks/useSound';
import type { ChallengeResult, LevelUpdate } from '../../types';
import { PixelButton } from '../ui/PixelButton';
import { useCallback, useRef } from 'react';

export function ChallengeRunner() {
  const { id } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const recordResult = useGameStore(s => s.recordChallengeResult);
  const sound = useSound();

  const module = id ? challengeRegistry.get(id) : undefined;
  const mode = (searchParams.get('mode') as 'daily' | 'free') || 'free';
  const slot = searchParams.get('slot') ? (parseInt(searchParams.get('slot')!) as 1 | 2 | 3) : undefined;
  const difficulty = parseInt(searchParams.get('difficulty') || '1');

  const nextDifficultyRef = useRef(difficulty);

  const handleComplete = useCallback((result: ChallengeResult): LevelUpdate => {
    if (!module) return { change: 'stable', level: result.difficulty };
    const { newAchievements, previousLevel, change, level } =
      recordResult(module.id, module.category, result, mode, slot);
    // Follow a level change, but keep a level the player picked on purpose
    nextDifficultyRef.current = result.difficulty === previousLevel ? level : result.difficulty;
    if (newAchievements.length > 0) {
      sound.playAchievement();
    }
    return { change, level };
  }, [module, mode, slot, recordResult, sound]);

  const handlePlayAgain = useCallback((restart: () => void) => {
    const next = nextDifficultyRef.current;
    if (next === difficulty) restart();
    else setSearchParams({ mode: 'free', difficulty: String(next) }, { replace: true });
  }, [difficulty, setSearchParams]);

  const handleQuit = useCallback(() => {
    navigate('/');
  }, [navigate]);

  if (!module) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-pixel-red font-pixel text-pixel-sm">Challenge not found</div>
      </div>
    );
  }

  const ChallengeComponent = module.component;

  return (
    <div className="min-h-screen bg-pixel-dark">
      {/* Above the countdown overlay, so there is always a way out */}
      <div className="relative z-[60] max-w-2xl mx-auto flex justify-end px-3 pt-3">
        <PixelButton variant="ghost" size="sm" onClick={handleQuit}>✕ Quit</PixelButton>
      </div>
      <ChallengeComponent
        key={`${module.id}-${difficulty}`}
        difficulty={difficulty}
        mode={mode}
        dailySlot={slot}
        onComplete={handleComplete}
        onPlayAgain={handlePlayAgain}
        onQuit={handleQuit}
      />
    </div>
  );
}
