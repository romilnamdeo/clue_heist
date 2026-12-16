import type {
  AchievementDefinition,
  GameSession,
  PlayerStats,
  UnlockedAchievement,
} from '../../types/game';

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'first-heist',
    title: 'First Heist',
    description: 'Complete your first Clue Heist game session.',
    iconName: 'Flag',
    target: 1,
  },
  {
    id: 'sharp-mind',
    title: 'Sharp Mind',
    description: 'Solve 5 puzzles using only the first clue (100 pts each).',
    iconName: 'Zap',
    target: 5,
  },
  {
    id: 'perfect-heist',
    title: 'Perfect Heist',
    description: 'Score 1,000 points in a single 10-round standard session.',
    iconName: 'Crown',
    target: 1000,
  },
  {
    id: 'cricket-master',
    title: 'Cricket Master',
    description: 'Solve 25 Cricket puzzles correctly.',
    iconName: 'Trophy',
    target: 25,
  },
  {
    id: 'cinema-detective',
    title: 'Cinema Detective',
    description: 'Solve 25 Bollywood puzzles correctly.',
    iconName: 'Film',
    target: 25,
  },
  {
    id: 'on-a-roll',
    title: 'On a Roll',
    description: 'Answer 10 consecutive puzzles correctly.',
    iconName: 'Flame',
    target: 10,
  },
  {
    id: 'dedicated-detective',
    title: 'Dedicated Detective',
    description: 'Complete 7 consecutive Daily Heist challenges.',
    iconName: 'CalendarCheck',
    target: 7,
  },
];

export function getAchievementProgress(
  achievementId: string,
  stats: PlayerStats,
): number {
  switch (achievementId) {
    case 'first-heist':
      return Math.min(1, stats.totalGamesCompleted);
    case 'sharp-mind':
      return Math.min(5, stats.firstClueSolves);
    case 'perfect-heist': {
      const bestStandard = Math.max(
        stats.bestScoresByMode.daily,
        stats.bestScoresByMode.practice,
        stats.bestScoresByMode.speed,
      );
      return Math.min(1000, bestStandard);
    }
    case 'cricket-master':
      return Math.min(25, stats.categoryStats.cricket.correctCount);
    case 'cinema-detective':
      return Math.min(25, stats.categoryStats.bollywood.correctCount);
    case 'on-a-roll':
      return Math.min(10, stats.bestCorrectStreak);
    case 'dedicated-detective':
      return Math.min(7, stats.bestDailyStreak);
    default:
      return 0;
  }
}

export function evaluateNewAchievements(
  stats: PlayerStats,
  existingUnlocked: UnlockedAchievement[],
  completedSession?: GameSession,
  now: number = Date.now(),
): UnlockedAchievement[] {
  const alreadyIds = new Set(existingUnlocked.map((a) => a.id));
  const newlyUnlocked: UnlockedAchievement[] = [];

  for (const def of ACHIEVEMENTS) {
    if (alreadyIds.has(def.id)) continue;

    let earned = false;
    if (def.id === 'perfect-heist' && completedSession) {
      earned =
        completedSession.mode !== 'survival' &&
        completedSession.rounds.length === 10 &&
        completedSession.totalScore >= 1000;
    } else {
      earned = getAchievementProgress(def.id, stats) >= def.target;
    }

    if (earned) {
      newlyUnlocked.push({ id: def.id, unlockedAt: now });
    }
  }

  return newlyUnlocked;
}
