import React from 'react';
import type { CategoryMeta, CategoryStats, DifficultyFilter } from '../types/game';
import { CategoryIcon } from './CategoryIcon';
import { Button } from './ui/Primitives';
import { Play } from 'lucide-react';

interface CategoryCardProps {
  meta: CategoryMeta;
  puzzleCount: number;
  personalStats?: CategoryStats;
  selectedDifficulty: DifficultyFilter;
  onPlay: (category: CategoryMeta['id'], difficulty: DifficultyFilter) => void;
}

export const CategoryCard: React.FC<CategoryCardProps> = ({
  meta,
  puzzleCount,
  personalStats,
  selectedDifficulty,
  onPlay,
}) => {
  const accuracy =
    personalStats && personalStats.roundsPlayed > 0
      ? Math.round((personalStats.correctCount / personalStats.roundsPlayed) * 100)
      : null;

  return (
    <div
      className={`flex flex-col justify-between rounded-2xl border bg-[#191D30] p-4 transition-colors hover:bg-[#22263B]/80 ${meta.borderColor}`}
    >
      <div>
        <div className="mb-3 flex items-start justify-between gap-2">
          <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${meta.badgeBg}`}>
            <CategoryIcon name={meta.iconName} className="h-5 w-5" />
          </div>
          <span className="font-mono-score rounded-full border border-[#34394F] bg-[#22263B] px-2.5 py-0.5 text-xs font-semibold text-[#A1A6BB]">
            {puzzleCount} puzzles
          </span>
        </div>

        <h3 className="font-display text-lg font-bold text-[#F8FAFC]">{meta.name}</h3>
        <p className="mt-1 text-xs leading-relaxed text-[#A1A6BB]">{meta.description}</p>
      </div>

      <div className="mt-4 border-t border-[#34394F]/70 pt-3">
        <div className="mb-3 flex items-center justify-between text-xs text-[#A1A6BB]">
          <span>
            {personalStats && personalStats.roundsPlayed > 0
              ? `${personalStats.correctCount}/${personalStats.roundsPlayed} solved`
              : 'Not played yet'}
          </span>
          {accuracy !== null && (
            <span className="font-mono-score font-semibold text-[#F8FAFC]">{accuracy}% acc</span>
          )}
        </div>

        <Button
          variant="outline"
          size="md"
          className="w-full justify-between"
          disabled={puzzleCount === 0}
          onClick={() => onPlay(meta.id, selectedDifficulty)}
        >
          <span>Play {meta.shortName}</span>
          <Play className="h-4 w-4 text-[#FFD54A]" />
        </Button>
      </div>
    </div>
  );
};
