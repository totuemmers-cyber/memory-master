import { useMemo } from 'react';
import { countOf } from '../../utils/text';
import { useGameStore } from '../../state/game-store';
import { selectStreakDays } from '../../state/selectors';
import { cn } from '../../utils/cn';

export function StreakCalendar() {
  const state = useGameStore(s => s.history);
  const streakDays = useMemo(() => selectStreakDays(useGameStore.getState(), 84), [state]);

  // Group by weeks
  const weeks: typeof streakDays[] = [];
  for (let i = 0; i < streakDays.length; i += 7) {
    weeks.push(streakDays.slice(i, i + 7));
  }

  return (
    <div className="mb-8">
      <h2 className="text-pixel-sm text-white mb-4">Activity</h2>
      <div className="bg-pixel-surface p-4 pixel-border-muted">
        <div className="flex gap-1 justify-center">
          {weeks.map((week, wi) => (
            <div key={wi} className="flex flex-col gap-1">
              {week.map((day) => (
                <div
                  key={day.date}
                  title={`${day.date}: ${countOf(day.sessionsCount, 'Session')}${day.completed ? ' (Daily complete)' : ''}`}
                  className={cn(
                    'w-3 h-3 rounded-sm transition-colors',
                    day.sessionsCount === 0
                      ? 'bg-pixel-surface-light'
                      : day.completed
                        ? 'bg-pixel-emerald'
                        : day.averageScore >= 80
                          ? 'bg-pixel-gold'
                          : 'bg-pixel-gold/40'
                  )}
                />
              ))}
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2 mt-3 text-pixel-xs text-pixel-muted">
          <div className="w-3 h-3 shrink-0 bg-pixel-surface-light rounded-sm" /> None
          <div className="w-3 h-3 shrink-0 bg-pixel-gold/40 rounded-sm" /> Played
          <div className="w-3 h-3 shrink-0 bg-pixel-gold rounded-sm" /> Good
          <div className="w-3 h-3 shrink-0 bg-pixel-emerald rounded-sm" /> Daily
        </div>
      </div>
    </div>
  );
}
