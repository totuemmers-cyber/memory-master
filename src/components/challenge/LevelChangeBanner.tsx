import type { LevelUpdate } from '../../types';
import { cn } from '../../utils/cn';

export function LevelChangeBanner({ update }: { update: LevelUpdate | null }) {
  if (!update || update.change === 'stable') return null;

  const isUp = update.change === 'up';
  return (
    <div className={cn(
      'text-center font-pixel text-pixel-sm mb-6 py-2 px-4 rounded-lg',
      isUp ? 'bg-pixel-emerald/20 text-pixel-emerald' : 'bg-pixel-red/20 text-pixel-red'
    )}>
      {isUp ? '⬆ Level Up! Now level' : '⬇ Level adjusted: now level'} {update.level}
    </div>
  );
}
