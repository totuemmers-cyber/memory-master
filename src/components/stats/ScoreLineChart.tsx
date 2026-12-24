import { lazy, Suspense } from 'react';

// The chart library is by far the largest part of the game, so it is only loaded here.
// Loading can fail offline or after an update; that must not take the whole page down.
const ScoreLinePlot = lazy(() => import('./ScoreLinePlot').catch(() => ({ default: PlotUnavailable })));

function PlotUnavailable() {
  return <PlotMessage text="Could not load the chart. Please reload the page." />;
}

function PlotMessage({ text }: { text: string }) {
  return (
    <div className="h-[200px] flex items-center justify-center text-center text-pixel-muted text-sm">
      {text}
    </div>
  );
}

export function ScoreLineChart() {
  return (
    <div className="mb-8">
      <h2 className="text-pixel-sm text-white mb-4">Score History</h2>
      <div className="bg-pixel-surface p-4 pixel-border-muted" style={{ fontFamily: 'system-ui, sans-serif' }}>
        <Suspense fallback={<PlotMessage text="Loading…" />}>
          <ScoreLinePlot />
        </Suspense>
      </div>
    </div>
  );
}
