import React, { useState } from 'react';
import { BarChart3, Download, MessageSquarePlus, Send } from 'lucide-react';
import type { AppRoute } from '../types/game';
import { useGame } from '../features/game/GameContext';
import { CATEGORIES } from '../data/categories';
import {
  computeAnalyticsSummary,
  exportAnalyticsCsv,
  loadAnalyticsEvents,
  loadFeedback,
  saveFeedback,
} from '../features/analytics/analyticsEngine';
import { Badge, Button, Card, ProgressBar } from '../components/ui/Primitives';

interface StatsPageProps {
  onNavigate: (route: AppRoute) => void;
}

export const StatsPage: React.FC<StatsPageProps> = ({ onNavigate }) => {
  const { stats, dailyHistory, showToast } = useGame();
  const [events] = useState(() => loadAnalyticsEvents());
  const [feedbackList, setFeedbackList] = useState(() => loadFeedback());
  const [funRating, setFunRating] = useState(5);
  const [difficultyRating, setDifficultyRating] = useState(3);
  const [clarityRating, setClarityRating] = useState(5);
  const [wouldPlayAgain, setWouldPlayAgain] = useState(true);
  const [suggestions, setSuggestions] = useState('');

  const summary = computeAnalyticsSummary(events);

  const accuracy =
    stats.totalRoundsPlayed > 0
      ? Math.round((stats.totalCorrect / stats.totalRoundsPlayed) * 100)
      : 0;
  const avgScore =
    stats.totalGamesCompleted > 0
      ? Math.round(stats.totalPointsEarned / stats.totalGamesCompleted)
      : 0;
  const avgClues =
    stats.totalRoundsPlayed > 0
      ? (stats.totalCluesUsed / stats.totalRoundsPlayed).toFixed(2)
      : '0.00';
  const firstClueRate =
    stats.totalCorrect > 0 ? Math.round((stats.firstClueSolves / stats.totalCorrect) * 100) : 0;

  const dailyRecords = Object.values(dailyHistory).sort((a, b) =>
    b.dateKey.localeCompare(a.dateKey),
  );

  const downloadFile = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const saved = saveFeedback({
      funRating,
      difficultyRating,
      clarityRating,
      wouldPlayAgain,
      suggestions: suggestions.trim(),
    });
    setFeedbackList([saved, ...feedbackList]);
    setSuggestions('');
    showToast('Feedback Saved Locally', 'Thank you for playtesting CLUE HEIST!', 'success');
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 pb-24 pt-5 sm:px-6 md:pb-12 md:pt-8">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-[#F8FAFC]">
          Player Statistics & Analytics
        </h1>
        <p className="mt-1 text-sm text-[#A1A6BB]">
          Performance overview and local browser playtest telemetry.
        </p>
      </div>

      {stats.totalGamesCompleted === 0 ? (
        <Card className="p-8 text-center">
          <BarChart3 className="mx-auto h-10 w-10 text-[#FFD54A]" />
          <h2 className="font-display mt-3 text-lg font-bold text-[#F8FAFC]">
            No Completed Sessions Yet
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-[#A1A6BB]">
            Play your first round of Daily, Practice, Speed, or Survival Heist to unlock detailed
            performance stats and category mastery.
          </p>
          <Button variant="primary" className="mt-5" onClick={() => onNavigate('home')}>
            Start Your First Heist
          </Button>
        </Card>
      ) : (
        <>
          {/* Headline KPIs */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Card elevated className="p-4">
              <div className="text-xs text-[#A1A6BB] uppercase">Sessions</div>
              <div className="font-mono-score mt-1 text-2xl font-extrabold text-[#F8FAFC]">
                {stats.totalGamesCompleted}
              </div>
              <div className="text-xs text-[#A1A6BB]">{stats.totalRoundsPlayed} rounds</div>
            </Card>
            <Card elevated className="p-4">
              <div className="text-xs text-[#A1A6BB] uppercase">Accuracy</div>
              <div className="font-mono-score mt-1 text-2xl font-extrabold text-[#22C55E]">
                {accuracy}%
              </div>
              <div className="text-xs text-[#A1A6BB]">Avg {avgScore} pts/game</div>
            </Card>
            <Card elevated className="p-4">
              <div className="text-xs text-[#A1A6BB] uppercase">1st-Clue Rate</div>
              <div className="font-mono-score mt-1 text-2xl font-extrabold text-[#FFD54A]">
                {firstClueRate}%
              </div>
              <div className="text-xs text-[#A1A6BB]">{stats.firstClueSolves} instant solves</div>
            </Card>
            <Card elevated className="p-4">
              <div className="text-xs text-[#A1A6BB] uppercase">Avg Clues</div>
              <div className="font-mono-score mt-1 text-2xl font-extrabold text-[#F8FAFC]">
                {avgClues}
              </div>
              <div className="text-xs text-[#A1A6BB]">
                Best streak: {stats.bestCorrectStreak}
              </div>
            </Card>
          </div>

          {/* Best Scores by Mode & Category Mastery */}
          <div className="grid gap-4 md:grid-cols-2">
            <Card className="p-5">
              <h2 className="font-display mb-3 text-base font-bold text-[#F8FAFC]">
                Best Scores by Mode
              </h2>
              <div className="space-y-2.5">
                {(['daily', 'practice', 'speed', 'survival'] as const).map((m) => (
                  <div
                    key={m}
                    className="flex items-center justify-between rounded-xl bg-[#22263B] px-3.5 py-2.5"
                  >
                    <span className="text-sm font-semibold capitalize text-[#F8FAFC]">{m}</span>
                    <span className="font-mono-score text-sm font-bold text-[#FFD54A]">
                      {stats.bestScoresByMode[m]} pts
                    </span>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-5">
              <h2 className="font-display mb-3 text-base font-bold text-[#F8FAFC]">
                Category Mastery
              </h2>
              <div className="space-y-3">
                {CATEGORIES.filter((c) => c.id !== 'mixed').map((cat) => {
                  const cs =
                    cat.id === 'mixed' ? undefined : stats.categoryStats[cat.id];
                  const pct =
                    cs && cs.roundsPlayed > 0
                      ? Math.round((cs.correctCount / cs.roundsPlayed) * 100)
                      : 0;
                  return (
                    <div key={cat.id} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-semibold text-[#F8FAFC]">{cat.name}</span>
                        <span className="font-mono-score text-[#A1A6BB]">
                          {cs?.correctCount ?? 0}/{cs?.roundsPlayed ?? 0} ({pct}%)
                        </span>
                      </div>
                      <ProgressBar value={pct} max={100} />
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>

          {/* Daily Streak History */}
          {dailyRecords.length > 0 && (
            <Card className="p-5">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-[#F8FAFC]">
                  Daily Challenge History
                </h2>
                <Badge variant="gold">Streak: {stats.dailyStreak}d</Badge>
              </div>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {dailyRecords.slice(0, 6).map((rec) => (
                  <div
                    key={rec.dateKey}
                    className="flex items-center justify-between rounded-xl border border-[#34394F] bg-[#22263B] px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <div className="font-mono-score font-bold text-[#F8FAFC]">{rec.dateKey}</div>
                      <div className="text-[#A1A6BB]">{rec.accuracy}% accuracy</div>
                    </div>
                    <div className="font-mono-score text-sm font-bold text-[#FFD54A]">
                      {rec.score}/{rec.maxScore}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </>
      )}

      {/* Local Product Analytics */}
      <Card className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold text-[#F8FAFC]">
              Local Gameplay Analytics ({events.length} events)
            </h2>
            <p className="text-xs text-[#A1A6BB]">
              Reflects only this browser’s recorded activity. No personal data is transmitted.
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                downloadFile(
                  JSON.stringify(events, null, 2),
                  'clue-heist-analytics.json',
                  'application/json',
                )
              }
            >
              <Download className="h-3.5 w-3.5" />
              JSON
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                downloadFile(
                  exportAnalyticsCsv(events),
                  'clue-heist-analytics.csv',
                  'text/csv',
                )
              }
            >
              <Download className="h-3.5 w-3.5" />
              CSV
            </Button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl bg-[#22263B] p-3">
            <div className="text-[11px] text-[#A1A6BB]">Completion Rate</div>
            <div className="font-mono-score text-lg font-bold text-[#F8FAFC]">
              {summary.sessionCompletionRate}%
            </div>
          </div>
          <div className="rounded-xl bg-[#22263B] p-3">
            <div className="text-[11px] text-[#A1A6BB]">Avg Round Time</div>
            <div className="font-mono-score text-lg font-bold text-[#F8FAFC]">
              {summary.averageRoundDurationSec}s
            </div>
          </div>
          <div className="rounded-xl bg-[#22263B] p-3">
            <div className="text-[11px] text-[#A1A6BB]">Avg Session Time</div>
            <div className="font-mono-score text-lg font-bold text-[#F8FAFC]">
              {summary.averageSessionDurationSec}s
            </div>
          </div>
          <div className="rounded-xl bg-[#22263B] p-3">
            <div className="text-[11px] text-[#A1A6BB]">Replay Rate</div>
            <div className="font-mono-score text-lg font-bold text-[#F8FAFC]">
              {summary.replayRate}%
            </div>
          </div>
        </div>
      </Card>

      {/* Playtest Feedback Form */}
      <Card className="p-5">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageSquarePlus className="h-5 w-5 text-[#FFD54A]" />
            <h2 className="font-display text-base font-bold text-[#F8FAFC]">
              Playtest Feedback (Local)
            </h2>
          </div>
          {feedbackList.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                downloadFile(
                  JSON.stringify(feedbackList, null, 2),
                  'clue-heist-feedback.json',
                  'application/json',
                )
              }
            >
              <Download className="h-3.5 w-3.5" />
              Export ({feedbackList.length})
            </Button>
          )}
        </div>

        <form onSubmit={handleFeedbackSubmit} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block text-xs font-semibold text-[#A1A6BB]">
              Fun Rating ({funRating}/5)
              <input
                type="range"
                min={1}
                max={5}
                value={funRating}
                onChange={(e) => setFunRating(Number(e.target.value))}
                className="mt-1.5 w-full accent-[#FFD54A]"
              />
            </label>
            <label className="block text-xs font-semibold text-[#A1A6BB]">
              Difficulty ({difficultyRating}/5)
              <input
                type="range"
                min={1}
                max={5}
                value={difficultyRating}
                onChange={(e) => setDifficultyRating(Number(e.target.value))}
                className="mt-1.5 w-full accent-[#8B5CF6]"
              />
            </label>
            <label className="block text-xs font-semibold text-[#A1A6BB]">
              Clue Clarity ({clarityRating}/5)
              <input
                type="range"
                min={1}
                max={5}
                value={clarityRating}
                onChange={(e) => setClarityRating(Number(e.target.value))}
                className="mt-1.5 w-full accent-[#22C55E]"
              />
            </label>
          </div>

          <label className="flex items-center gap-2 text-sm text-[#F8FAFC]">
            <input
              type="checkbox"
              checked={wouldPlayAgain}
              onChange={(e) => setWouldPlayAgain(e.target.checked)}
              className="h-4 w-4 accent-[#FFD54A]"
            />
            I would play CLUE HEIST again
          </label>

          <div>
            <label htmlFor="playtest-notes" className="mb-1 block text-xs font-semibold text-[#A1A6BB]">
              Suggested Improvements
            </label>
            <textarea
              id="playtest-notes"
              rows={2}
              value={suggestions}
              onChange={(e) => setSuggestions(e.target.value)}
              placeholder="Share thoughts on clues, pacing, or UI..."
              className="w-full rounded-xl border border-[#34394F] bg-[#111425] p-3 text-sm text-[#F8FAFC] placeholder-[#A1A6BB]/60 focus:border-[#FFD54A] focus:outline-none"
            />
          </div>

          <Button type="submit" variant="primary" size="md">
            <Send className="h-4 w-4" />
            Save Playtest Feedback
          </Button>
        </form>
      </Card>
    </div>
  );
};
