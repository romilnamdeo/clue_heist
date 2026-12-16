import React from 'react';
import { Layers, Sparkles, Repeat, Code2, User, ArrowRight } from 'lucide-react';
import type { AppRoute } from '../types/game';
import { ALL_PUZZLES, PENDING_OR_DRAFT_PUZZLES, PUBLIC_PUZZLES } from '../data/puzzles';
import { Badge, Button, Card } from '../components/ui/Primitives';

interface AboutPageProps {
  onNavigate: (route: AppRoute) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 pb-24 pt-5 sm:px-6 md:pb-12 md:pt-8">
      <div className="space-y-2">
        <Badge variant="violet">Game Design Portfolio Case Study</Badge>
        <h1 className="font-display text-2xl font-extrabold text-[#F8FAFC] sm:text-3xl">
          About CLUE HEIST
        </h1>
        <p className="text-sm text-[#A1A6BB]">
          Know More. Risk More. Win More. — Built by <strong className="text-[#F8FAFC]">Romil Namdeo</strong>.
        </p>
      </div>

      <Card className="border-[#FFD54A]/35 bg-[#22263B]/70 p-4 text-xs leading-relaxed text-[#A1A6BB]">
        <strong className="text-[#FFD54A]">Portfolio Disclosure:</strong> CLUE HEIST is an
        independent portfolio demonstration created for a Game Design Internship application at
        dubdub. It is not an official dubdub product or affiliated service.
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="space-y-2 p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-[#FFD54A]">
            <Sparkles className="h-4 w-4" />
            Core Risk-vs-Reward Mechanic
          </div>
          <p className="text-sm leading-relaxed text-[#A1A6BB]">
            Unlike binary trivia quizzes, every round in CLUE HEIST creates immediate tension:
            players start with 100 points on Clue 1 and must decide whether to lock in an early
            guess or spend 25 points per extra clue (100 → 75 → 50 → 25).
          </p>
        </Card>

        <Card className="space-y-2 p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-[#8B5CF6]">
            <Repeat className="h-4 w-4" />
            Built for Replayability
          </div>
          <p className="text-sm leading-relaxed text-[#A1A6BB]">
            Four complementary modes—deterministic UTC Daily Heist, non-repeating Practice Heist,
            30-second Speed Heist, and 3-life Survival Heist—pair with streaks, category mastery, and
            achievements without manipulative reward loops.
          </p>
        </Card>

        <Card className="space-y-2 p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-[#22C55E]">
            <Layers className="h-4 w-4" />
            Scalable Content Architecture
          </div>
          <p className="text-sm leading-relaxed text-[#A1A6BB]">
            Puzzles live in a strict JSON schema ({PUBLIC_PUZZLES.length} verified published,{' '}
            {PENDING_OR_DRAFT_PUZZLES.length} pending draft, {ALL_PUZZLES.length} total records)
            with alias normalization, source tracking, and automated validation. Adding new
            categories or thousands of puzzles requires zero gameplay code changes.
          </p>
        </Card>

        <Card className="space-y-2 p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-sky-400">
            <Code2 className="h-4 w-4" />
            Zero-Cost Static Stack
          </div>
          <p className="text-sm leading-relaxed text-[#A1A6BB]">
            React, TypeScript, Vite, Tailwind CSS, Lucide icons, Motion, Web Audio API synthesis,
            LocalStorage persistence, and Vitest—running 100% client-side with zero backend or paid
            APIs.
          </p>
        </Card>
      </div>

      <Card className="flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#22263B] text-[#FFD54A]">
            <User className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-[#F8FAFC]">
              Explore the Editorial Content Studio
            </h2>
            <p className="text-xs text-[#A1A6BB]">
              Create, validate, import/export, and preview puzzle drafts locally in your browser.
            </p>
          </div>
        </div>
        <Button variant="primary" onClick={() => onNavigate('studio')}>
          Open Content Studio
          <ArrowRight className="h-4 w-4" />
        </Button>
      </Card>
    </div>
  );
};
