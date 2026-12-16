import React from 'react';
import {
  Share2,
  Copy,
  Download,
  RotateCcw,
  Home,
  Trophy,
  CheckCircle2,
  XCircle,
  Award,
} from 'lucide-react';
import type { AppRoute } from '../types/game';
import { useGame } from '../features/game/GameContext';
import { getPuzzleById } from '../data/puzzles';
import { ACHIEVEMENTS } from '../features/achievements/achievementsEngine';
import {
  buildSpoilerFreeShareText,
  copyTextToClipboard,
  downloadResultCardPng,
} from '../lib/share';
import { recordAnalyticsEvent } from '../features/analytics/analyticsEngine';
import { Badge, Button, Card } from '../components/ui/Primitives';

interface ResultsPageProps {
  onNavigate: (route: AppRoute) => void;
}

export const ResultsPage: React.FC<ResultsPageProps> = ({ onNavigate }) => {
  const {
    lastCompletedSession,
    dailyHistory,
    todayDateKey,
    stats,
    startGame,
    showToast,
  } = useGame();

  const dailyRecord = dailyHistory[todayDateKey];

  // Fallback to today's daily record if user returned to view daily results
  if (!lastCompletedSession && dailyRecord) {
    return (
      <div className="mx-auto max-w-2xl space-y-5 px-4 pb-24 pt-6 sm:px-6 md:pb-12">
        <Card className="p-6 text-center">
          <Badge variant="gold">Daily Challenge • {dailyRecord.dateKey} (UTC)</Badge>
          <h1 className="font-display mt-3 text-3xl font-extrabold text-[#F8FAFC]">
            Today’s Daily Results
          </h1>
          <div className="font-mono-score mt-4 text-5xl font-extrabold text-[#FFD54A]">
            {dailyRecord.score}
            <span className="text-xl text-[#A1A6BB]"> / {dailyRecord.maxScore}</span>
          </div>
          <div className="mt-5 grid grid-cols-3 gap-3 text-center">
            <Card elevated className="p-3">
              <div className="text-xs text-[#A1A6BB]">Accuracy</div>
              <div className="font-mono-score mt-1 text-xl font-bold text-[#F8FAFC]">
                {dailyRecord.accuracy}%
              </div>
            </Card>
            <Card elevated className="p-3">
              <div className="text-xs text-[#A1A6BB]">Solved</div>
              <div className="font-mono-score mt-1 text-xl font-bold text-[#22C55E]">
                {dailyRecord.correctCount}/{dailyRecord.totalRounds}
              </div>
            </Card>
            <Card elevated className="p-3">
              <div className="text-xs text-[#A1A6BB]">1st-Clue</div>
              <div className="font-mono-score mt-1 text-xl font-bold text-[#FFD54A]">
                {dailyRecord.firstClueSolves}
              </div>
            </Card>
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button variant="primary" onClick={() => onNavigate('categories')}>
              Play Practice Mode
            </Button>
            <Button variant="outline" onClick={() => onNavigate('home')}>
              Return Home
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  if (!lastCompletedSession) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <Card className="p-6">
          <h1 className="font-display text-xl font-bold">No Completed Session</h1>
          <p className="mt-2 text-sm text-[#A1A6BB]">
            Finish a game session to view your breakdown and shareable card.
          </p>
          <Button variant="primary" className="mt-5" onClick={() => onNavigate('home')}>
            Back to Home
          </Button>
        </Card>
      </div>
    );
  }

  const session = lastCompletedSession;
  const totalRounds = session.rounds.length;
  const correctRounds = session.rounds.filter((r) => r.outcome === 'correct');
  const incorrectCount = totalRounds - correctRounds.length;
  const accuracy = totalRounds > 0 ? Math.round((correctRounds.length / totalRounds) * 100) : 0;
  const avgClues =
    totalRounds > 0
      ? (session.rounds.reduce((s, r) => s + r.cluesRevealed, 0) / totalRounds).toFixed(1)
      : '0.0';
  const bestRoundPts = Math.max(0, ...session.rounds.map((r) => r.pointsEarned));
  const firstClueSolves = correctRounds.filter((r) => r.cluesRevealed === 1).length;
  const firstClueRate =
    correctRounds.length > 0 ? Math.round((firstClueSolves / correctRounds.length) * 100) : 0;
  const durationSec = Math.round(((session.completedAt ?? Date.now()) - session.startedAt) / 1000);
  const modeBest = stats.bestScoresByMode[session.mode] ?? session.totalScore;
  const isNewBest = session.totalScore > 0 && session.totalScore >= modeBest;
  const maxPossible = session.mode === 'survival' ? totalRounds * 100 : session.maxPossibleScore;

  const shareText = buildSpoilerFreeShareText(session);

  const handleCopyShare = async () => {
    recordAnalyticsEvent('share_requested', { mode: session.mode, category: session.category });
    const ok = await copyTextToClipboard(shareText);
    showToast(
      ok ? 'Result Copied' : 'Copy Failed',
      ok ? 'Spoiler-free summary copied to clipboard.' : 'Please copy manually.',
      ok ? 'success' : 'error',
    );
  };

  const handleNativeShare = async () => {
    recordAnalyticsEvent('share_requested', { mode: session.mode, category: session.category });
    if (navigator.share) {
      try {
        await navigator.share({ title: 'CLUE HEIST Result', text: shareText });
        return;
      } catch {
        // Fallback to clipboard if user cancels or share fails
      }
    }
    await handleCopyShare();
  };

  const handleDownloadPng = () => {
    recordAnalyticsEvent('share_requested', { mode: session.mode, category: session.category });
    const ok = downloadResultCardPng(session);
    showToast(
      ok ? 'Card Downloaded' : 'Download Failed',
      ok ? 'PNG result card saved.' : 'Could not render image.',
      ok ? 'success' : 'error',
    );
  };

  const handlePlayAgain = () => {
    if (session.mode === 'daily') {
      onNavigate('categories');
      return;
    }
    const res = startGame({
      mode: session.mode,
      category: session.category,
      difficulty: session.difficulty,
      isReplay: true,
    });
    if (res.started) onNavigate('play');
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5 px-4 pb-24 pt-5 sm:px-6 md:pb-12 md:pt-8">
      {/* Score Summary Card */}
      <Card className="border-[#FFD54A]/40 bg-[#191D30] p-6 text-center">
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Badge variant="gold">{session.mode.toUpperCase()} HEIST COMPLETE</Badge>
          {isNewBest && (
            <Badge variant="success">
              <Trophy className="h-3 w-3" /> Personal Best!
            </Badge>
          )}
        </div>

        <div className="font-mono-score mt-4 text-5xl font-extrabold text-[#FFD54A] sm:text-6xl">
          {session.totalScore}
          <span className="text-xl font-bold text-[#A1A6BB]"> / {maxPossible}</span>
        </div>
        <p className="mt-1 text-xs text-[#A1A6BB]">
          Mode Personal Best: <span className="font-mono-score text-[#F8FAFC]">{modeBest} pts</span>
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Card elevated className="p-3">
            <div className="text-[11px] text-[#A1A6BB] uppercase">Accuracy</div>
            <div className="font-mono-score mt-1 text-xl font-bold text-[#F8FAFC]">{accuracy}%</div>
            <div className="text-[11px] text-[#A1A6BB]">
              {correctRounds.length}✓ / {incorrectCount}✗
            </div>
          </Card>

          <Card elevated className="p-3">
            <div className="text-[11px] text-[#A1A6BB] uppercase">Avg Clues</div>
            <div className="font-mono-score mt-1 text-xl font-bold text-[#F8FAFC]">{avgClues}</div>
            <div className="text-[11px] text-[#A1A6BB]">Best: {bestRoundPts} pts</div>
          </Card>

          <Card elevated className="p-3">
            <div className="text-[11px] text-[#A1A6BB] uppercase">1st-Clue Solves</div>
            <div className="font-mono-score mt-1 text-xl font-bold text-[#FFD54A]">
              {firstClueSolves}
            </div>
            <div className="text-[11px] text-[#A1A6BB]">{firstClueRate}% of solves</div>
          </Card>

          <Card elevated className="p-3">
            <div className="text-[11px] text-[#A1A6BB] uppercase">Duration</div>
            <div className="font-mono-score mt-1 text-xl font-bold text-[#F8FAFC]">
              {durationSec}s
            </div>
            <div className="text-[11px] text-[#A1A6BB]">Streak: {session.bestStreakInSession}</div>
          </Card>
        </div>

        {/* Share & Action Buttons */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          <Button variant="primary" onClick={handleNativeShare}>
            <Share2 className="h-4 w-4" />
            Share Result
          </Button>
          <Button variant="outline" onClick={handleCopyShare}>
            <Copy className="h-4 w-4" />
            Copy Text
          </Button>
          <Button variant="outline" onClick={handleDownloadPng}>
            <Download className="h-4 w-4" />
            Save PNG
          </Button>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <Button variant="secondary" onClick={handlePlayAgain}>
            <RotateCcw className="h-4 w-4" />
            {session.mode === 'daily' ? 'Play Practice' : 'Play Again'}
          </Button>
          <Button variant="ghost" onClick={() => onNavigate('home')}>
            <Home className="h-4 w-4" />
            Return Home
          </Button>
        </div>
      </Card>

      {/* Newly Unlocked Achievements */}
      {session.newlyUnlockedAchievements && session.newlyUnlockedAchievements.length > 0 && (
        <Card className="border-[#FFD54A]/40 bg-[#22263B] p-4">
          <div className="mb-2 flex items-center gap-2 text-sm font-bold text-[#FFD54A]">
            <Award className="h-4 w-4" />
            New Achievements Unlocked
          </div>
          <div className="flex flex-wrap gap-2">
            {session.newlyUnlockedAchievements.map((id) => {
              const def = ACHIEVEMENTS.find((a) => a.id === id);
              return def ? (
                <Badge key={id} variant="gold">
                  {def.title}
                </Badge>
              ) : null;
            })}
          </div>
        </Card>
      )}

      {/* Round-by-Round Breakdown */}
      <Card className="p-5">
        <h2 className="font-display mb-3 text-base font-bold text-[#F8FAFC]">
          Round-by-Round Breakdown
        </h2>
        <div className="space-y-2">
          {session.rounds.map((r, idx) => {
            const p = getPuzzleById(r.puzzleId);
            const ok = r.outcome === 'correct';
            return (
              <div
                key={`${r.puzzleId}-${idx}`}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#34394F] bg-[#22263B]/70 px-3.5 py-2.5"
              >
                <div className="flex items-center gap-3">
                  {ok ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#22C55E]" />
                  ) : (
                    <XCircle className="h-4 w-4 shrink-0 text-[#F87171]" />
                  )}
                  <div>
                    <p className="text-sm font-semibold text-[#F8FAFC]">
                      {idx + 1}. {p?.answer ?? r.puzzleId}
                    </p>
                    <p className="text-xs text-[#A1A6BB]">
                      {r.cluesRevealed} clue{r.cluesRevealed > 1 ? 's' : ''} •{' '}
                      {Math.round(r.durationMs / 1000)}s
                    </p>
                  </div>
                </div>
                <span
                  className={`font-mono-score text-sm font-bold ${
                    r.pointsEarned > 0 ? 'text-[#22C55E]' : 'text-[#A1A6BB]'
                  }`}
                >
                  +{r.pointsEarned}
                </span>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
};
