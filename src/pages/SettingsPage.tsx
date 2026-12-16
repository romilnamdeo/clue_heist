import React, { useState } from 'react';
import { Volume2, VolumeX, Sparkles, Shield, Trash2, Info } from 'lucide-react';
import type { AppRoute } from '../types/game';
import { useGame } from '../features/game/GameContext';
import { Button, Card, Dialog } from '../components/ui/Primitives';

interface SettingsPageProps {
  onNavigate: (route: AppRoute) => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({ onNavigate }) => {
  const { preferences, updatePreferences, resetAllProgress } = useGame();
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  return (
    <div className="mx-auto max-w-2xl space-y-5 px-4 pb-24 pt-5 sm:px-6 md:pb-12 md:pt-8">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-[#F8FAFC]">Settings</h1>
        <p className="mt-1 text-sm text-[#A1A6BB]">
          Audio, accessibility, privacy, and local storage controls.
        </p>
      </div>

      {/* Preferences */}
      <Card className="divide-y divide-[#34394F]">
        <div className="flex items-center justify-between gap-4 p-4">
          <div className="flex items-center gap-3">
            {preferences.soundEnabled ? (
              <Volume2 className="h-5 w-5 text-[#FFD54A]" />
            ) : (
              <VolumeX className="h-5 w-5 text-[#A1A6BB]" />
            )}
            <div>
              <p className="text-sm font-semibold text-[#F8FAFC]">Arcade Sound Effects</p>
              <p className="text-xs text-[#A1A6BB]">Synthesized Web Audio cues for clues & wins.</p>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={preferences.soundEnabled}
            onClick={() => updatePreferences({ soundEnabled: !preferences.soundEnabled })}
            className={`relative h-7 w-12 cursor-pointer rounded-full transition-colors ${
              preferences.soundEnabled ? 'bg-[#FFD54A]' : 'bg-[#34394F]'
            }`}
          >
            <span
              className={`block h-5 w-5 translate-y-1 rounded-full bg-[#111425] transition-transform ${
                preferences.soundEnabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        <div className="flex items-center justify-between gap-4 p-4">
          <div className="flex items-center gap-3">
            <Sparkles className="h-5 w-5 text-[#8B5CF6]" />
            <div>
              <p className="text-sm font-semibold text-[#F8FAFC]">Reduced Motion</p>
              <p className="text-xs text-[#A1A6BB]">Minimize transitions and animations.</p>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={preferences.reducedMotion}
            onClick={() => updatePreferences({ reducedMotion: !preferences.reducedMotion })}
            className={`relative h-7 w-12 cursor-pointer rounded-full transition-colors ${
              preferences.reducedMotion ? 'bg-[#FFD54A]' : 'bg-[#34394F]'
            }`}
          >
            <span
              className={`block h-5 w-5 translate-y-1 rounded-full bg-[#111425] transition-transform ${
                preferences.reducedMotion ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </Card>

      {/* Privacy & Portfolio Info */}
      <Card className="space-y-3 p-4">
        <div className="flex items-center gap-2 text-sm font-bold text-[#F8FAFC]">
          <Shield className="h-4 w-4 text-[#22C55E]" />
          Privacy & Local Persistence
        </div>
        <p className="text-xs leading-relaxed text-[#A1A6BB]">
          CLUE HEIST runs 100% in your browser with zero backend servers, zero tracking cookies, and
          zero external analytics transmission. All progress, streaks, and Content Studio drafts
          stay in your device’s LocalStorage.
        </p>
      </Card>

      {/* Navigation Shortcuts */}
      <Card className="flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex items-center gap-2.5">
          <Info className="h-5 w-5 text-[#FFD54A]" />
          <div>
            <p className="text-sm font-semibold text-[#F8FAFC]">Developer & Architecture</p>
            <p className="text-xs text-[#A1A6BB]">Built by Romil Namdeo • Portfolio Project</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => onNavigate('about')}>
            About
          </Button>
          <Button variant="outline" size="sm" onClick={() => onNavigate('studio')}>
            Content Studio
          </Button>
        </div>
      </Card>

      {/* Danger Zone */}
      <Card className="border-[#F87171]/35 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-[#F87171]">Reset Local Progress</p>
            <p className="text-xs text-[#A1A6BB]">
              Clears streaks, stats, achievements, daily history, and studio drafts.
            </p>
          </div>
          <Button variant="danger" size="sm" onClick={() => setConfirmResetOpen(true)}>
            <Trash2 className="h-4 w-4" />
            Reset Data
          </Button>
        </div>
      </Card>

      <Dialog
        open={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        title="Confirm Progress Reset"
      >
        <p className="text-sm text-[#A1A6BB]">
          This permanently clears all locally saved scores, streaks, achievements, and Content
          Studio drafts in this browser. This cannot be undone.
        </p>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="outline" onClick={() => setConfirmResetOpen(false)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              resetAllProgress();
              setConfirmResetOpen(false);
            }}
          >
            Yes, Reset Everything
          </Button>
        </div>
      </Dialog>
    </div>
  );
};
