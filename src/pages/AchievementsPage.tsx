import React from 'react';
import { Lock, CheckCircle2 } from 'lucide-react';
import { useGame } from '../features/game/GameContext';
import {
  ACHIEVEMENTS,
  getAchievementProgress,
} from '../features/achievements/achievementsEngine';
import { AchievementIcon } from '../components/CategoryIcon';
import { Badge, Card, ProgressBar } from '../components/ui/Primitives';

export const AchievementsPage: React.FC = () => {
  const { stats, unlockedAchievements } = useGame();
  const unlockedMap = new Map(unlockedAchievements.map((u) => [u.id, u.unlockedAt]));

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 pb-24 pt-5 sm:px-6 md:pb-12 md:pt-8">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#F8FAFC]">Achievements</h1>
          <p className="mt-1 text-sm text-[#A1A6BB]">
            Earn badges for sharp deduction, streaks, and category mastery.
          </p>
        </div>
        <Badge variant="gold">
          {unlockedAchievements.length}/{ACHIEVEMENTS.length} Unlocked
        </Badge>
      </div>

      <div className="grid gap-3.5 sm:grid-cols-2">
        {ACHIEVEMENTS.map((def) => {
          const unlockedAt = unlockedMap.get(def.id);
          const isUnlocked = Boolean(unlockedAt);
          const progress = isUnlocked ? def.target : getAchievementProgress(def.id, stats);

          return (
            <Card
              key={def.id}
              elevated={isUnlocked}
              className={`p-4 ${isUnlocked ? 'border-[#FFD54A]/50' : 'opacity-85'}`}
            >
              <div className="flex items-start gap-3.5">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                    isUnlocked
                      ? 'bg-[#FFD54A]/20 text-[#FFD54A]'
                      : 'bg-[#22263B] text-[#A1A6BB]'
                  }`}
                >
                  <AchievementIcon name={def.iconName} className="h-5 w-5" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-base font-bold text-[#F8FAFC]">{def.title}</h2>
                    {isUnlocked ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#22C55E]" />
                    ) : (
                      <Lock className="h-4 w-4 shrink-0 text-[#A1A6BB]" />
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-[#A1A6BB]">{def.description}</p>

                  <div className="mt-3 space-y-1">
                    <div className="flex justify-between text-[11px] text-[#A1A6BB]">
                      <span className="font-mono-score">
                        {progress} / {def.target}
                      </span>
                      {unlockedAt && (
                        <span>Unlocked {new Date(unlockedAt).toLocaleDateString()}</span>
                      )}
                    </div>
                    <ProgressBar
                      value={progress}
                      max={def.target}
                      barClassName={isUnlocked ? 'bg-[#22C55E]' : 'bg-[#8B5CF6]'}
                    />
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
