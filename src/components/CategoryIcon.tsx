import React from 'react';
import {
  Trophy,
  Goal,
  Film,
  Globe,
  Sparkles,
  Shuffle,
  Flag,
  Zap,
  Crown,
  Flame,
  CalendarCheck,
} from 'lucide-react';
import type { AchievementDefinition, CategoryMeta } from '../types/game';

export const CategoryIcon: React.FC<{
  name: CategoryMeta['iconName'];
  className?: string;
  color?: string;
}> = ({ name, className = 'h-5 w-5', color }) => {
  const style = color ? { color } : undefined;
  switch (name) {
    case 'Trophy':
      return <Trophy className={className} style={style} />;
    case 'Goal':
      return <Goal className={className} style={style} />;
    case 'Film':
      return <Film className={className} style={style} />;
    case 'Globe':
      return <Globe className={className} style={style} />;
    case 'Sparkles':
      return <Sparkles className={className} style={style} />;
    case 'Shuffle':
      return <Shuffle className={className} style={style} />;
  }
};

export const AchievementIcon: React.FC<{
  name: AchievementDefinition['iconName'];
  className?: string;
}> = ({ name, className = 'h-5 w-5' }) => {
  switch (name) {
    case 'Flag':
      return <Flag className={className} />;
    case 'Zap':
      return <Zap className={className} />;
    case 'Crown':
      return <Crown className={className} />;
    case 'Trophy':
      return <Trophy className={className} />;
    case 'Film':
      return <Film className={className} />;
    case 'Flame':
      return <Flame className={className} />;
    case 'CalendarCheck':
      return <CalendarCheck className={className} />;
  }
};
