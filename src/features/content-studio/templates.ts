import type { Difficulty, PrimaryCategory, Puzzle } from '../../types/game';

export interface EditorialTemplate {
  id: string;
  label: string;
  category: PrimaryCategory;
  subcategory: string;
  defaultDifficulty: Difficulty;
  cluePrompts: [string, string, string, string];
  tags: string[];
}

export const EDITORIAL_TEMPLATES: EditorialTemplate[] = [
  {
    id: 'cricketer',
    label: 'Guess the Cricketer',
    category: 'cricket',
    subcategory: 'players',
    defaultDifficulty: 'medium',
    cluePrompts: [
      'Debut year, early domestic milestone, or lesser-known record.',
      'Signature shot, bowling style, or iconic tournament stat.',
      'Major ICC trophy, IPL team, or captaincy achievement.',
      'Famous nickname or unmistakable career hallmark.',
    ],
    tags: ['cricket', 'player'],
  },
  {
    id: 'footballer',
    label: 'Guess the Footballer',
    category: 'football',
    subcategory: 'players',
    defaultDifficulty: 'medium',
    cluePrompts: [
      'Youth academy, nationality, or first senior club.',
      'Iconic jersey number, position, or transfer milestone.',
      'Major Champions League, World Cup, or Ballon d’Or achievement.',
      'Signature celebration, nickname, or defining career club.',
    ],
    tags: ['football', 'player'],
  },
  {
    id: 'movie',
    label: 'Guess the Movie',
    category: 'bollywood',
    subcategory: 'movies',
    defaultDifficulty: 'medium',
    cluePrompts: [
      'Release year, director, or production trivia.',
      'Setting, soundtrack composer, or supporting character detail.',
      'Lead star(s) and central plot premise.',
      'Iconic dialogue, famous song, or cultural catchphrase.',
    ],
    tags: ['bollywood', 'cinema'],
  },
  {
    id: 'celebrity',
    label: 'Guess the Celebrity',
    category: 'bollywood',
    subcategory: 'actors',
    defaultDifficulty: 'medium',
    cluePrompts: [
      'Birthplace, debut project, or early career breakthrough.',
      'Notable award, production house, or signature genre.',
      'Two defining blockbuster films or iconic collaborations.',
      'Popular title or unmistakable public persona.',
    ],
    tags: ['bollywood', 'celebrity'],
  },
  {
    id: 'brand',
    label: 'Guess the Brand',
    category: 'brands-pop-culture',
    subcategory: 'brands',
    defaultDifficulty: 'easy',
    cluePrompts: [
      'Founding year, city, or original company name.',
      'Early product pivot or behind-the-scenes origin story.',
      'Signature logo element, color, or global market position.',
      'Famous slogan or flagship household product.',
    ],
    tags: ['brand', 'business'],
  },
  {
    id: 'landmark',
    label: 'Guess the Landmark',
    category: 'general-knowledge',
    subcategory: 'landmarks',
    defaultDifficulty: 'medium',
    cluePrompts: [
      'Construction era, architect, or original purpose.',
      'Key material, height, or engineering detail.',
      'City/country location and UNESCO or historical status.',
      'Unmistakable visual silhouette or world-famous title.',
    ],
    tags: ['landmark', 'geography'],
  },
];

export function createDraftFromTemplate(template: EditorialTemplate, indexSuffix: number): Puzzle {
  return {
    id: `draft-${template.id}-${Date.now()}-${indexSuffix}`,
    category: template.category,
    subcategory: template.subcategory,
    answer: '',
    aliases: [''],
    clues: [...template.cluePrompts] as [string, string, string, string],
    difficulty: template.defaultDifficulty,
    fact: '',
    tags: [...template.tags],
    sources: [],
    verificationStatus: 'pending',
    publicationStatus: 'draft',
    version: 1,
  };
}
