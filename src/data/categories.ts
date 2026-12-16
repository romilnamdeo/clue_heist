import type { CategoryMeta, CategorySelection, PrimaryCategory } from '../types/game';

export const PRIMARY_CATEGORIES: PrimaryCategory[] = [
  'cricket',
  'football',
  'bollywood',
  'general-knowledge',
  'brands-pop-culture',
];

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'cricket',
    name: 'Cricket',
    shortName: 'Cricket',
    description: 'Legends, World Cup moments, iconic shots and records.',
    accentColor: '#22C55E',
    badgeBg: 'bg-emerald-500/15 text-emerald-300',
    borderColor: 'border-emerald-500/35',
    iconName: 'Trophy',
  },
  {
    id: 'football',
    name: 'Football',
    shortName: 'Football',
    description: 'Clubs, World Cup icons, derby history and Ballon d’Or greats.',
    accentColor: '#38BDF8',
    badgeBg: 'bg-sky-500/15 text-sky-300',
    borderColor: 'border-sky-500/35',
    iconName: 'Goal',
  },
  {
    id: 'bollywood',
    name: 'Bollywood',
    shortName: 'Bollywood',
    description: 'Cult classics, iconic dialogues, stars and cinema milestones.',
    accentColor: '#F472B6',
    badgeBg: 'bg-pink-500/15 text-pink-300',
    borderColor: 'border-pink-500/35',
    iconName: 'Film',
  },
  {
    id: 'general-knowledge',
    name: 'General Knowledge',
    shortName: 'General',
    description: 'World landmarks, science breakthroughs, history and geography.',
    accentColor: '#8B5CF6',
    badgeBg: 'bg-violet-500/15 text-violet-300',
    borderColor: 'border-violet-500/35',
    iconName: 'Globe',
  },
  {
    id: 'brands-pop-culture',
    name: 'Brands & Pop Culture',
    shortName: 'Brands',
    description: 'Global brands, origin stories, gaming icons and cultural phenomena.',
    accentColor: '#FFD54A',
    badgeBg: 'bg-amber-400/15 text-amber-300',
    borderColor: 'border-amber-400/35',
    iconName: 'Sparkles',
  },
  {
    id: 'mixed',
    name: 'Mixed Heist',
    shortName: 'Mixed',
    description: 'All five categories shuffled together for the ultimate test.',
    accentColor: '#A78BFA',
    badgeBg: 'bg-indigo-500/15 text-indigo-300',
    borderColor: 'border-indigo-400/35',
    iconName: 'Shuffle',
  },
];

export function getCategoryMeta(id: CategorySelection): CategoryMeta {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[5];
}
