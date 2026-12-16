import React, { useState } from 'react';
import type { AppRoute, CategorySelection, DifficultyFilter } from '../types/game';
import { CATEGORIES } from '../data/categories';
import { getPublicPuzzlesByFilter } from '../data/puzzles';
import { useGame } from '../features/game/GameContext';
import { CategoryCard } from '../components/CategoryCard';
import { cn } from '../lib/cn';

interface CategoriesPageProps {
  onNavigate: (route: AppRoute) => void;
}

const DIFFICULTIES: Array<{ id: DifficultyFilter; label: string }> = [
  { id: 'mixed', label: 'All Levels' },
  { id: 'easy', label: 'Easy' },
  { id: 'medium', label: 'Medium' },
  { id: 'hard', label: 'Hard' },
];

export const CategoriesPage: React.FC<CategoriesPageProps> = ({ onNavigate }) => {
  const { stats, startGame, showToast } = useGame();
  const [difficulty, setDifficulty] = useState<DifficultyFilter>('mixed');

  const handlePlayCategory = (category: CategorySelection, selectedDiff: DifficultyFilter) => {
    const res = startGame({ mode: 'practice', category, difficulty: selectedDiff });
    if (res.started) {
      onNavigate('play');
    } else {
      showToast('No Puzzles Available', 'Try switching difficulty to All Levels.', 'error');
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 pb-24 pt-5 sm:px-6 md:pb-12 md:pt-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#F8FAFC]">
            Practice Categories
          </h1>
          <p className="mt-1 text-sm text-[#A1A6BB]">
            Pick a topic and difficulty. Puzzles shuffle without repeats until the pool is complete.
          </p>
        </div>

        {/* Difficulty Filter Pills */}
        <div
          role="group"
          aria-label="Difficulty filter"
          className="inline-flex rounded-xl border border-[#34394F] bg-[#191D30] p-1"
        >
          {DIFFICULTIES.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setDifficulty(d.id)}
              className={cn(
                'cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
                difficulty === d.id
                  ? 'bg-[#FFD54A] text-[#111425]'
                  : 'text-[#A1A6BB] hover:text-[#F8FAFC]',
              )}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CATEGORIES.map((meta) => {
          const count = getPublicPuzzlesByFilter(meta.id, difficulty).length;
          const personalStats =
            meta.id === 'mixed' ? undefined : stats.categoryStats[meta.id];
          return (
            <CategoryCard
              key={meta.id}
              meta={meta}
              puzzleCount={count}
              personalStats={personalStats}
              selectedDifficulty={difficulty}
              onPlay={handlePlayCategory}
            />
          );
        })}
      </div>
    </div>
  );
};
