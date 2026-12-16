import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  CheckCircle2,
  XCircle,
  SkipForward,
  Unlock,
  Send,
  Flame,
  Heart,
  Clock,
  Settings,
  ArrowRight,
  LogOut,
  Lightbulb,
} from 'lucide-react';
import type { AppRoute } from '../types/game';
import { useGame } from '../features/game/GameContext';
import { getPuzzleById } from '../data/puzzles';
import { getCategoryMeta } from '../data/categories';
import {
  CLUE_COST,
  getPotentialPoints,
  SPEED_MODE_SECONDS,
} from '../features/game/engine';
import { useVisibilityTimer } from '../hooks/useVisibilityTimer';
import { ClueCard } from '../components/ClueCard';
import { ScoreCounter } from '../components/ScoreCounter';
import { Badge, Button, Card, ProgressBar } from '../components/ui/Primitives';

interface PlayPageProps {
  onNavigate: (route: AppRoute) => void;
}

export const PlayPage: React.FC<PlayPageProps> = ({ onNavigate }) => {
  const {
    activeSession,
    previewPuzzle,
    clearPreviewPuzzle,
    unlockClue,
    submitAnswer,
    skipCurrentRound,
    handleRoundTimeout,
    advanceToNextRound,
    abandonSession,
  } = useGame();

  const [answerInput, setAnswerInput] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  const currentRound = activeSession?.rounds[activeSession.currentIndex];
  const puzzle = currentRound
    ? previewPuzzle && previewPuzzle.id === currentRound.puzzleId
      ? previewPuzzle
      : getPuzzleById(currentRound.puzzleId)
    : undefined;

  const isSpeedMode = activeSession?.mode === 'speed';
  const isPending = currentRound?.outcome === 'pending';

  const secondsLeft = useVisibilityTimer({
    active: Boolean(isSpeedMode && isPending),
    totalSeconds: SPEED_MODE_SECONDS,
    startedAt: currentRound?.startedAt ?? Date.now(),
    onTimeout: handleRoundTimeout,
  });

  // Reset input and focus when advancing to a new pending round
  useEffect(() => {
    setAnswerInput('');
    if (isPending) {
      inputRef.current?.focus();
    }
  }, [activeSession?.currentIndex, isPending]);

  if (!activeSession || !currentRound || !puzzle) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <Card className="p-6">
          <h1 className="font-display text-xl font-bold text-[#F8FAFC]">No Active Heist</h1>
          <p className="mt-2 text-sm text-[#A1A6BB]">
            Start a Daily, Practice, Speed, or Survival session from the home screen.
          </p>
          <Button variant="primary" className="mt-5" onClick={() => onNavigate('home')}>
            Back to Home
          </Button>
        </Card>
      </div>
    );
  }

  const categoryMeta = getCategoryMeta(puzzle.category);
  const potentialPoints = getPotentialPoints(currentRound.cluesRevealed);
  const totalRounds = activeSession.puzzleIds.length;
  const isLastRound =
    activeSession.currentIndex >= totalRounds - 1 ||
    (activeSession.mode === 'survival' && (activeSession.livesRemaining ?? 0) <= 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isPending || !answerInput.trim()) return;
    submitAnswer(answerInput);
  };

  const handleNext = () => {
    const res = advanceToNextRound();
    if (res.sessionCompleted) {
      if (previewPuzzle) {
        clearPreviewPuzzle();
        onNavigate('studio');
      } else {
        onNavigate('results');
      }
    }
  };

  const handleExit = () => {
    if (previewPuzzle) {
      clearPreviewPuzzle();
      onNavigate('studio');
    } else {
      abandonSession();
      onNavigate('home');
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-4 px-4 pb-28 pt-4 sm:px-6 md:pb-12 md:pt-6">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {previewPuzzle && <Badge variant="violet">Studio Preview</Badge>}
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${categoryMeta.badgeBg}`}
          >
            {categoryMeta.name}
          </span>
          <span className="font-mono-score text-xs font-semibold text-[#A1A6BB]">
            Round {activeSession.currentIndex + 1}/{totalRounds}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {activeSession.mode === 'survival' && activeSession.livesRemaining !== undefined && (
            <div
              className="flex items-center gap-1 rounded-xl border border-[#34394F] bg-[#191D30] px-2.5 py-1.5"
              aria-label={`${activeSession.livesRemaining} lives remaining`}
            >
              {[1, 2, 3].map((life) => (
                <Heart
                  key={life}
                  className={`h-4 w-4 ${
                    life <= (activeSession.livesRemaining ?? 0)
                      ? 'fill-[#F87171] text-[#F87171]'
                      : 'text-[#34394F]'
                  }`}
                />
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => onNavigate('settings')}
            aria-label="Open Settings"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[#34394F] bg-[#191D30] text-[#A1A6BB] hover:text-[#F8FAFC]"
          >
            <Settings className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={handleExit}
            aria-label="Exit game"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[#34394F] bg-[#191D30] text-[#A1A6BB] hover:text-[#F87171]"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>

      <ProgressBar value={activeSession.currentIndex + 1} max={totalRounds} />

      {/* Score & Stakes HUD */}
      <Card elevated className="flex flex-wrap items-center justify-between gap-4 px-4 py-3.5">
        <ScoreCounter label="Session Score" value={activeSession.totalScore} />

        <div className="flex items-center gap-5">
          {isSpeedMode && (
            <div className="flex flex-col items-end">
              <span className="text-[11px] font-semibold tracking-wider text-[#A1A6BB] uppercase">
                Timer
              </span>
              <span
                className={`font-mono-score inline-flex items-center gap-1 text-xl font-extrabold ${
                  secondsLeft <= 8 ? 'text-[#F87171]' : 'text-sky-400'
                }`}
              >
                <Clock className="h-4 w-4" />
                {secondsLeft}s
              </span>
            </div>
          )}

          <div className="flex flex-col items-end">
            <span className="text-[11px] font-semibold tracking-wider text-[#A1A6BB] uppercase">
              Streak
            </span>
            <span className="font-mono-score inline-flex items-center gap-1 text-xl font-extrabold text-[#F8FAFC]">
              <Flame className="h-4 w-4 text-[#FFD54A]" />
              {activeSession.currentStreak}
            </span>
          </div>

          <ScoreCounter label="At Stake" value={potentialPoints} highlight suffix=" pts" />
        </div>
      </Card>

      {/* Clues Stack */}
      <div className="space-y-2.5" aria-live="polite">
        {([1, 2, 3, 4] as const).map((num) => (
          <ClueCard
            key={`${puzzle.id}-clue-${num}`}
            clueNumber={num}
            text={puzzle.clues[num - 1]}
            revealed={num <= currentRound.cluesRevealed}
            isCurrentTopTier={num === currentRound.cluesRevealed && isPending}
          />
        ))}
      </div>

      {/* Controls or Round Result */}
      <AnimatePresence mode="wait">
        {isPending ? (
          <motion.form
            key="controls"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            onSubmit={handleSubmit}
            className="space-y-3 rounded-2xl border border-[#34394F] bg-[#191D30] p-4"
          >
            <div>
              <label
                htmlFor="clue-heist-answer"
                className="mb-1.5 block text-xs font-semibold tracking-wider text-[#A1A6BB] uppercase"
              >
                Your Answer
              </label>
              <div className="flex gap-2">
                <input
                  id="clue-heist-answer"
                  ref={inputRef}
                  type="text"
                  value={answerInput}
                  onChange={(e) => setAnswerInput(e.target.value)}
                  placeholder="Type your guess..."
                  autoComplete="off"
                  autoCapitalize="words"
                  className="min-h-12 flex-1 rounded-xl border border-[#34394F] bg-[#111425] px-4 text-base text-[#F8FAFC] placeholder-[#A1A6BB]/60 focus:border-[#FFD54A] focus:outline-none"
                />
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  disabled={!answerInput.trim()}
                  aria-label="Submit Answer"
                >
                  <Send className="h-4 w-4" />
                  <span className="hidden sm:inline">Submit</span>
                </Button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <Button
                type="button"
                variant="secondary"
                size="md"
                disabled={currentRound.cluesRevealed >= 4}
                onClick={unlockClue}
                className="flex-1 sm:flex-initial"
              >
                <Unlock className="h-4 w-4" />
                {currentRound.cluesRevealed >= 4
                  ? 'All 4 Clues Revealed'
                  : `Unlock Clue ${currentRound.cluesRevealed + 1} (-${CLUE_COST} pts)`}
              </Button>

              <Button
                type="button"
                variant="ghost"
                size="md"
                onClick={skipCurrentRound}
              >
                <SkipForward className="h-4 w-4" />
                Skip Round
              </Button>
            </div>
          </motion.form>
        ) : (
          <motion.div
            key="round-result"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`rounded-2xl border p-5 ${
              currentRound.outcome === 'correct'
                ? 'border-[#22C55E]/50 bg-[#22C55E]/10'
                : 'animate-shake border-[#F87171]/45 bg-[#F87171]/10'
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                {currentRound.outcome === 'correct' ? (
                  <CheckCircle2 className="h-7 w-7 shrink-0 text-[#22C55E]" />
                ) : (
                  <XCircle className="h-7 w-7 shrink-0 text-[#F87171]" />
                )}
                <div>
                  <p className="text-xs font-bold tracking-wider uppercase text-[#A1A6BB]">
                    {currentRound.outcome === 'correct'
                      ? 'Heist Successful!'
                      : currentRound.outcome === 'timeout'
                        ? 'Time Expired'
                        : currentRound.outcome === 'skipped'
                          ? 'Round Skipped'
                          : 'Not Quite'}
                  </p>
                  <h2 className="font-display text-xl font-extrabold text-[#F8FAFC]">
                    {puzzle.answer}
                  </h2>
                </div>
              </div>

              <div className="text-right">
                <span
                  className={`font-mono-score text-2xl font-extrabold ${
                    currentRound.pointsEarned > 0 ? 'text-[#22C55E]' : 'text-[#A1A6BB]'
                  }`}
                >
                  +{currentRound.pointsEarned} pts
                </span>
                <p className="text-xs text-[#A1A6BB]">
                  {currentRound.cluesRevealed} clue{currentRound.cluesRevealed > 1 ? 's' : ''} used
                </p>
              </div>
            </div>

            {currentRound.submittedAnswer && currentRound.outcome === 'incorrect' && (
              <p className="mt-2 text-xs text-[#A1A6BB]">
                Your guess: <span className="text-[#F8FAFC]">{currentRound.submittedAnswer}</span>
              </p>
            )}

            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#34394F] bg-[#191D30] p-3.5">
              <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[#FFD54A]" />
              <p className="text-xs leading-relaxed text-[#F8FAFC]/90 sm:text-sm">{puzzle.fact}</p>
            </div>

            <div className="mt-4 flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A1A6BB]">
                <Flame className="h-4 w-4 text-[#FFD54A]" />
                Current Streak:{' '}
                <strong className="font-mono-score text-[#F8FAFC]">
                  {activeSession.currentStreak}
                </strong>
              </span>

              <Button variant="primary" size="lg" onClick={handleNext}>
                {previewPuzzle
                  ? 'Back to Studio'
                  : isLastRound
                    ? 'View Final Results'
                    : 'Next Round'}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
