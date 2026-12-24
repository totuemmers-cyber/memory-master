import { useRef } from 'react';
import { useGameStore } from '../../state/game-store';
import { exportGameState, importGameState, downloadAsFile } from '../../state/persistence';
import type { GameState } from '../../types';
import { PixelButton } from '../ui/PixelButton';
import { PixelCard } from '../ui/PixelCard';

function describeProgress({ profile, achievements }: GameState): string {
  const unlocked = achievements.filter(a => a.unlocked).length;
  return `sessions: ${profile.totalSessions}, achievements: ${unlocked}`;
}

export function SettingsPage() {
  const soundEnabled = useGameStore(s => s.settings.soundEnabled);
  const soundVolume = useGameStore(s => s.settings.soundVolume);
  const setSoundEnabled = useGameStore(s => s.setSoundEnabled);
  const setSoundVolume = useGameStore(s => s.setSoundVolume);
  const resetState = useGameStore(s => s.resetState);
  const importState = useGameStore(s => s.importState);
  const getState = useGameStore(s => s.getState);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const state = getState();
    const json = exportGameState(state);
    const date = new Date().toISOString().slice(0, 10);
    downloadAsFile(json, `memory-master-backup-${date}.json`);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;
    const json = await file.text().catch(() => '');
    input.value = ''; // so the same file can be picked again

    const result = importGameState(json);
    if (!result.success) {
      alert(`${result.error}\n\nYour progress was not changed.`);
      return;
    }
    const question = 'Replace your progress with this file? This cannot be undone!\n\n' +
      `Now: ${describeProgress(getState())}\nFile: ${describeProgress(result.state)}`;
    if (confirm(question)) {
      importState(result.state);
      alert('Data imported successfully!');
    }
  };

  const handleReset = () => {
    if (confirm('Delete all data? This cannot be undone!')) {
      resetState();
    }
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h1 className="text-pixel-gold text-pixel-xl text-center mb-6">Settings</h1>

      <div className="space-y-4">
        {/* Sound */}
        <PixelCard>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-white text-pixel-sm">Sound</div>
              <div className="text-pixel-muted text-pixel-xs mt-1">8-bit sounds</div>
            </div>
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              role="switch"
              aria-checked={soundEnabled}
              aria-label="Sound"
              className={`w-14 h-8 rounded-full transition-colors flex items-center px-1 ${
                soundEnabled ? 'bg-pixel-emerald' : 'bg-pixel-surface-light'
              }`}
            >
              <div className={`w-6 h-6 bg-white rounded-full transition-transform ${
                soundEnabled ? 'translate-x-6' : 'translate-x-0'
              }`} />
            </button>
          </div>
          {soundEnabled && (
            <div className="mt-4 flex items-center gap-3">
              <span className="text-pixel-muted text-pixel-xs">Vol</span>
              <input
                type="range"
                aria-label="Volume"
                min={0}
                max={1}
                step={0.05}
                value={soundVolume}
                onChange={(e) => setSoundVolume(Number(e.target.value))}
                className="flex-1 accent-pixel-gold h-2"
              />
              <span className="text-pixel-muted text-pixel-xs w-8 text-right">
                {Math.round(soundVolume * 100)}%
              </span>
            </div>
          )}
        </PixelCard>

        {/* Export */}
        <PixelCard>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-white text-pixel-sm">Export Data</div>
              <div className="text-pixel-muted text-pixel-xs mt-1">Save as JSON file</div>
            </div>
            <PixelButton size="sm" variant="secondary" onClick={handleExport}>
              Export
            </PixelButton>
          </div>
        </PixelCard>

        {/* Import */}
        <PixelCard>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-white text-pixel-sm">Import Data</div>
              <div className="text-pixel-muted text-pixel-xs mt-1">Load JSON file</div>
            </div>
            <div>
              <input
                type="file"
                accept=".json"
                ref={fileInputRef}
                onChange={handleImport}
                className="hidden"
              />
              <PixelButton size="sm" variant="secondary" onClick={() => fileInputRef.current?.click()}>
                Import
              </PixelButton>
            </div>
          </div>
        </PixelCard>

        {/* Reset */}
        <PixelCard>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-white text-pixel-sm">Reset Data</div>
              <div className="text-pixel-muted text-pixel-xs mt-1">Delete everything</div>
            </div>
            <PixelButton size="sm" variant="danger" onClick={handleReset}>
              Reset
            </PixelButton>
          </div>
        </PixelCard>
      </div>
    </div>
  );
}
