import React, { useState } from 'react';
import {
  Calendar,
  Flame,
  Trophy,
  Play,
  Timer,
  HeartPulse,
  Compass,
  HelpCircle,
  BookOpen,
  Sparkles,
  RotateCcw,
} from 'lucide-react';
import type { AppRoute } from '../types/game';
import { useGame } from '../features/game/GameContext';
import { PUBLIC_PUZZLES } from '../data/puzzles';
import { DAILY_TIMEZONE_LABEL } from '../features/daily/dailyUtils';
import { Logo } from '../components/Logo';
import { Button, Card, Badge, Dialog } from '../components/ui/Primitives';
import { GameModeCard } from '../components/GameModeCard';

interface HomePageProps {
  onNavigate: (route: AppRoute) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const {
    activeSession,
    stats,
    dailyHistory,
    todayDateKey,
    hasCompletedTodayDaily,
    startGame,
    showToast,
  } = useGame();

  const [howToOpen, setHowToOpen] = useState(false);

  const todayRecord = dailyHistory[todayDateKey];
  const personalBest = Math.max(
    stats.bestScoresByMode.daily,
    stats.bestScoresByMode.practice,
    stats.bestScoresByMode.speed,
    stats.bestScoresByMode.survival,
  );

  const handlePlayDaily = () => {
    if (hasCompletedTodayDaily) {
      onNavigate('results');
      return;
    }
    const res = startGame({ mode: 'daily' });
    if (res.started) {
      onNavigate('play');
    } else {
      showToast('Daily Challenge Unavailable', 'No published puzzles found.', 'error');
    }
  };

  const handleQuickPractice = () => {
    const res = startGame({ mode: 'practice', category: 'mixed', difficulty: 'mixed' });
    if (res.started) onNavigate('play');
  };

  const handleStartSpeed = () => {
    const res = startGame({ mode: 'speed', category: 'mixed', difficulty: 'mixed' });
    if (res.started) onNavigate('play');
  };

  const handleStartSurvival = () => {
    const res = startGame({ mode: 'survival', category: 'mixed', difficulty: 'mixed' });
    if (res.started) onNavigate('play');
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 pb-24 pt-4 sm:px-6 md:pb-12 md:pt-8">
      {/* Mobile Header */}
      <div className="flex items-center justify-between md:hidden">
        <Logo />
        <button
          type="button"
          onClick={() => setHowToOpen(true)}
          aria-label="How to Play"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#34394F] bg-[#191D30] text-[#A1A6BB] hover:text-[#FFD54A]"
        >
          <HelpCircle className="h-5 w-5" />
        </button>
      </div>

      {/* Resume Banner */}
      {activeSession && activeSession.status === 'active' && (
        <Card className="border-[#FFD54A]/50 bg-[#22263B] p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <Badge variant="gold">Active Session in Progress</Badge>
              <p className="mt-1.5 text-sm font-semibold text-[#F8FAFC]">
                Round {activeSession.currentIndex + 1} of {activeSession.puzzleIds.length} •{' '}
                <span className="font-mono-score text-[#FFD54A]">{activeSession.totalScore} pts</span>
              </p>
            </div>
            <Button variant="primary" size="md" onClick={() => onNavigate('play')}>
              <RotateCcw className="h-4 w-4" />
              Resume Heist
            </Button>
          </div>
        </Card>
      )}

      {/* Hero + Stats Grid */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Daily Heist Hero Card */}
        <Card className="relative overflow-hidden border-[#FFD54A]/40 bg-[#191D30] p-5 sm:p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge variant="gold">
              <Calendar className="h-3.5 w-3.5" />
              Daily Heist • {todayDateKey} ({DAILY_TIMEZONE_LABEL})
            </Badge>
            <span className="font-mono-score text-xs font-semibold text-[#A1A6BB]">
              10 Mysteries • 1,000 Max Pts
            </span>
          </div>

          <h1 className="font-display mt-4 text-2xl font-extrabold tracking-tight text-[#F8FAFC] sm:text-3xl">
            {hasCompletedTodayDaily
              ? 'Today’s Vault Is Cracked!'
              : 'Four Clues. One Shot. Risk Your Points.'}
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#A1A6BB]">
            {hasCompletedTodayDaily && todayRecord
              ? `You scored ${todayRecord.score}/${todayRecord.maxScore} with ${todayRecord.accuracy}% accuracy and ${todayRecord.firstClueSolves} first-clue solves.`
              : 'Every mystery starts at 100 points. Answer on Clue 1 for the full haul, or unlock extra clues at 25 points each.'}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Button
              variant="primary"
              size="lg"
              className={!hasCompletedTodayDaily ? 'animate-pulse-gold' : ''}
              onClick={handlePlayDaily}
            >
              <Play className="h-4 w-4 fill-current" />
              {hasCompletedTodayDaily ? 'View Daily Results' : 'Play Daily Heist'}
            </Button>
            <Button variant="outline" size="lg" onClick={handleQuickPractice}>
              Quick Practice
            </Button>
            <button
              type="button"
              onClick={() => setHowToOpen(true)}
              className="hidden cursor-pointer items-center gap-1.5 px-2 py-2 text-sm font-semibold text-[#A1A6BB] hover:text-[#FFD54A] md:inline-flex"
            >
              <HelpCircle className="h-4 w-4" />
              How to Play
            </button>
          </div>
        </Card>

        {/* Quick Player Metrics */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:col-span-5">
          <Card elevated className="flex flex-col justify-between p-4">
            <div className="flex items-center justify-between text-[#A1A6BB]">
              <span className="text-xs font-semibold uppercase">Daily Streak</span>
              <Flame className="h-4 w-4 text-[#FFD54A]" />
            </div>
            <div className="mt-3">
              <span className="font-mono-score text-3xl font-extrabold text-[#F8FAFC]">
                {stats.dailyStreak}
              </span>
              <span className="ml-1 text-xs text-[#A1A6BB]">days</span>
            </div>
          </Card>

          <Card elevated className="flex flex-col justify-between p-4">
            <div className="flex items-center justify-between text-[#A1A6BB]">
              <span className="text-xs font-semibold uppercase">Personal Best</span>
              <Trophy className="h-4 w-4 text-[#8B5CF6]" />
            </div>
            <div className="mt-3">
              <span className="font-mono-score text-3xl font-extrabold text-[#FFD54A]">
                {personalBest}
              </span>
              <span className="ml-1 text-xs text-[#A1A6BB]">pts</span>
            </div>
          </Card>

          <Card elevated className="flex flex-col justify-between p-4">
            <div className="flex items-center justify-between text-[#A1A6BB]">
              <span className="text-xs font-semibold uppercase">Games Played</span>
              <Sparkles className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="mt-3">
              <span className="font-mono-score text-3xl font-extrabold text-[#F8FAFC]">
                {stats.totalGamesCompleted}
              </span>
              <span className="ml-1 text-xs text-[#A1A6BB]">sessions</span>
            </div>
          </Card>

          <Card elevated className="flex flex-col justify-between p-4">
            <div className="flex items-center justify-between text-[#A1A6BB]">
              <span className="text-xs font-semibold uppercase">Verified Pool</span>
              <BookOpen className="h-4 w-4 text-sky-400" />
            </div>
            <div className="mt-3">
              <span className="font-mono-score text-3xl font-extrabold text-[#F8FAFC]">
                {PUBLIC_PUZZLES.length}
              </span>
              <span className="ml-1 text-xs text-[#A1A6BB]">puzzles</span>
            </div>
          </Card>
        </div>
      </div>

      {/* Game Modes */}
      <section aria-labelledby="modes-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 id="modes-heading" className="font-display text-lg font-bold text-[#F8FAFC]">
            Choose Your Heist Mode
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('categories')}
            className="cursor-pointer text-xs font-semibold text-[#FFD54A] hover:underline"
          >
            Browse Categories →
          </button>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          <GameModeCard
            title="Practice Heist"
            subtitle="Untimed • Pick any category & difficulty"
            badgeText="No Timer"
            icon={<Compass className="h-5 w-5" />}
            accent="violet"
            onClick={() => onNavigate('categories')}
          />
          <GameModeCard
            title="Speed Heist"
            subtitle="10 rounds • 30s countdown per round"
            badgeText="30s Clock"
            icon={<Timer className="h-5 w-5 text-sky-400" />}
            accent="sky"
            onClick={handleStartSpeed}
          />
          <GameModeCard
            title="Survival Heist"
            subtitle="3 lives • Survive as long as you can"
            badgeText="3 Lives"
            icon={<HeartPulse className="h-5 w-5 text-emerald-400" />}
            accent="emerald"
            onClick={handleStartSurvival}
          />
        </div>
      </section>

      {/* Portfolio & Studio Footer Links */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#34394F] bg-[#191D30] px-4 py-3 text-xs text-[#A1A6BB]">
        <span>
          Independent Game Design Portfolio Project by{' '}
          <strong className="text-[#F8FAFC]">Romil Namdeo</strong>
        </span>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => onNavigate('about')}
            className="cursor-pointer font-semibold text-[#F8FAFC] hover:text-[#FFD54A]"
          >
            About & Architecture
          </button>
          <button
            type="button"
            onClick={() => onNavigate('studio')}
            className="cursor-pointer font-semibold text-[#FFD54A] hover:underline"
          >
            Content Studio
          </button>
        </div>
      </div>

      {/* How to Play Dialog */}
      <Dialog open={howToOpen} onClose={() => setHowToOpen(false)} title="How to Play CLUE HEIST">
        <div className="space-y-3 text-sm text-[#A1A6BB]">
          <p>
            Each round hides a mystery person, movie, club, brand, or landmark behind{' '}
            <strong className="text-[#F8FAFC]">4 progressive clues</strong>.
          </p>
          <div className="grid grid-cols-4 gap-2 rounded-xl border border-[#34394F] bg-[#22263B] p-3 text-center">
            <div>
              <div className="text-[11px] uppercase">Clue 1</div>
              <div className="font-mono-score font-bold text-[#FFD54A]">100</div>
            </div>
            <div>
              <div className="text-[11px] uppercase">Clue 2</div>
              <div className="font-mono-score font-bold text-[#F8FAFC]">75</div>
            </div>
            <div>
              <div className="text-[11px] uppercase">Clue 3</div>
              <div className="font-mono-score font-bold text-[#F8FAFC]">50</div>
            </div>
            <div>
              <div className="text-[11px] uppercase">Clue 4</div>
              <div className="font-mono-score font-bold text-[#A1A6BB]">25</div>
            </div>
          </div>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>Clue 1 is revealed automatically.</li>
            <li>Unlocking another clue is irreversible and costs 25 potential points.</li>
            <li>You get one final answer submission per round—or skip for 0 points.</li>
            <li>Capitalization, punctuation, and common aliases (e.g. MSD, SRK, CR7) are accepted.</li>
          </ul>
          <Button variant="primary" className="mt-2 w-full" onClick={() => setHowToOpen(false)}>
            Got It — Let’s Play
          </Button>
        </div>
      </Dialog>
    </div>
  );
};
