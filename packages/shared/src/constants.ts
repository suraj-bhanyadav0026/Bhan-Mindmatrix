/**
 * BHAN MINDMATRIX — Shared Constants & 30-Game Catalogue Mapping
 */

import { WorldSlug, ISubjectWorld, ILevelDefinition, IAvatar, IAchievement, IMission } from './types';

export const APP_NAME = 'BHAN MINDMATRIX';
export const APP_TAGLINE = 'Explore. Think. Discover. Grow.';

export const SUBJECT_WORLDS: Record<WorldSlug, ISubjectWorld> = {
  math: {
    slug: 'math',
    name: 'Math Universe',
    description: 'Explore inductive number sequences, geometric transformations, and algebraic balances.',
    themeColor: '#00bcd4',
    iconPath: '/worlds/math.svg',
    totalGames: 6
  },
  science: {
    slug: 'science',
    name: 'Science Explorer',
    description: 'Formulate hypotheses, predict chemical reactions, and construct electrical circuits.',
    themeColor: '#10b981',
    iconPath: '/worlds/science.svg',
    totalGames: 5
  },
  code: {
    slug: 'code',
    name: 'Code Galaxy',
    description: 'Master algorithmic sequencing, debug robot mazes, and optimize iteration loops.',
    themeColor: '#8b5cf6',
    iconPath: '/worlds/code.svg',
    totalGames: 5
  },
  bio: {
    slug: 'bio',
    name: 'Bio World',
    description: 'Map anatomical systems, classify living organisms, and balance ecosystem food webs.',
    themeColor: '#84cc16',
    iconPath: '/worlds/bio.svg',
    totalGames: 5
  },
  discovery: {
    slug: 'discovery',
    name: 'Discovery Planet',
    description: 'Navigate cartographic projections, plot Cartesian coordinates, and solve ecological puzzles.',
    themeColor: '#f59e0b',
    iconPath: '/worlds/discovery.svg',
    totalGames: 5
  },
  creative: {
    slug: 'creative',
    name: 'Creative Studio',
    description: 'Solve tangram geometric silhouettes, assemble voxel models, and reflect pixel symmetry.',
    themeColor: '#ec4899',
    iconPath: '/worlds/creative.svg',
    totalGames: 4
  }
};

export const GAME_CATALOGUE = [
  // Math Universe (6)
  { slug: 'pattern-detective', name: 'Pattern Detective', world: 'math', skill: 'Pattern Recognition' },
  { slug: 'equation-solver', name: 'Equation Solver', world: 'math', skill: 'Algebraic Deduction' },
  { slug: 'number-builder', name: 'Number Builder', world: 'math', skill: 'Place Value Cognition' },
  { slug: 'shape-architect', name: 'Shape Architect', world: 'math', skill: 'Spatial Geometry' },
  { slug: 'fraction-challenge', name: 'Fraction Challenge', world: 'math', skill: 'Proportional Reasoning' },
  { slug: 'quick-calculation', name: 'Quick Calculation', world: 'math', skill: 'Arithmetic Fluency' },
  // Science Explorer (5)
  { slug: 'experiment-predictor', name: 'Experiment Predictor', world: 'science', skill: 'Hypothesis Formulation' },
  { slug: 'force-motion-lab', name: 'Force and Motion Lab', world: 'science', skill: 'Intuitive Physics' },
  { slug: 'circuit-builder', name: 'Circuit Builder', world: 'science', skill: 'Systems Thinking' },
  { slug: 'science-sorter', name: 'Science Sorter', world: 'science', skill: 'Material Classification' },
  { slug: 'what-happens-next', name: 'What Happens Next?', world: 'science', skill: 'Temporal Modeling' },
  // Code Galaxy (5)
  { slug: 'sequence-master', name: 'Sequence Master', world: 'code', skill: 'Algorithmic Sequencing' },
  { slug: 'robot-maze', name: 'Robot Maze', world: 'code', skill: 'Path Planning' },
  { slug: 'bug-hunter', name: 'Bug Hunter', world: 'code', skill: 'Error Debugging' },
  { slug: 'algorithm-builder', name: 'Algorithm Builder', world: 'code', skill: 'Logic Decomposition' },
  { slug: 'loop-lab', name: 'Loop Lab', world: 'code', skill: 'Pattern Abstraction' },
  // Bio World (5)
  { slug: 'body-mapper', name: 'Body Mapper', world: 'bio', skill: 'Spatial Anatomy' },
  { slug: 'animal-match', name: 'Animal Match', world: 'bio', skill: 'Ecological Adaptation' },
  { slug: 'food-chain-builder', name: 'Food Chain Builder', world: 'bio', skill: 'Interdependence Modeling' },
  { slug: 'life-cycle-quest', name: 'Life Cycle Quest', world: 'bio', skill: 'Biological Chronology' },
  { slug: 'living-things-sorter', name: 'Living Things Sorter', world: 'bio', skill: 'Taxonomy Branching' },
  // Discovery Planet (5)
  { slug: 'map-navigator', name: 'Map Navigator', world: 'discovery', skill: 'Spatial Navigation' },
  { slug: 'landmark-explorer', name: 'Landmark Explorer', world: 'discovery', skill: 'Spatial Memory' },
  { slug: 'direction-detective', name: 'Direction Detective', world: 'discovery', skill: 'Perspective Taking' },
  { slug: 'eco-guardian', name: 'Eco Guardian', world: 'discovery', skill: 'Environmental Categorization' },
  { slug: 'treasure-coordinates', name: 'Treasure Coordinates', world: 'discovery', skill: 'Coordinate Geometry' },
  // Creative Studio (4)
  { slug: 'tangram-quest', name: 'Tangram Quest', world: 'creative', skill: 'Mental Assembly' },
  { slug: 'pattern-artist', name: 'Pattern Artist', world: 'creative', skill: 'Tessellation Symmetry' },
  { slug: 'block-designer', name: 'Block Designer', world: 'creative', skill: '3D Voxel Modeling' },
  { slug: 'symmetry-studio', name: 'Symmetry Studio', world: 'creative', skill: 'Radial Reflection' }
];

// ═══ Phase 6: Gamification Constants ═══

export const LEVEL_DEFINITIONS: ILevelDefinition[] = [
  { level: 1, xpRequired: 0, title: 'Curious Explorer', badge: '🌱' },
  { level: 2, xpRequired: 100, title: 'Eager Learner', badge: '📗' },
  { level: 3, xpRequired: 300, title: 'Knowledge Seeker', badge: '🔍' },
  { level: 4, xpRequired: 600, title: 'Smart Thinker', badge: '💡' },
  { level: 5, xpRequired: 1000, title: 'Rising Star', badge: '⭐' },
  { level: 6, xpRequired: 1500, title: 'Skill Builder', badge: '🛠️' },
  { level: 7, xpRequired: 2200, title: 'Brain Champion', badge: '🧠' },
  { level: 8, xpRequired: 3000, title: 'Master Mind', badge: '🏆' },
  { level: 9, xpRequired: 4000, title: 'Genius Explorer', badge: '🚀' },
  { level: 10, xpRequired: 5500, title: 'Legend', badge: '👑' },
];

export const AVATAR_CATALOGUE: IAvatar[] = [
  { id: 'astronaut-cyan', name: 'Cosmo Cyan', emoji: '🧑🚀', category: 'astronaut', unlockCondition: 'free' },
  { id: 'astro-violet', name: 'Nova Violet', emoji: '👩🚀', category: 'astronaut', unlockCondition: 'free' },
  { id: 'fox-amber', name: 'Synapse Fox', emoji: '🦊', category: 'animal', unlockCondition: 'free' },
  { id: 'owl-purple', name: 'Robo Owl', emoji: '🦉', category: 'animal', unlockCondition: 'free' },
  { id: 'sprout-green', name: 'Bio Sprout', emoji: '🌱', category: 'nature', unlockCondition: 'free' },
  { id: 'robot-blue', name: 'Circuit Bot', emoji: '🤖', category: 'robot', unlockCondition: 'free' },
  { id: 'dragon-fire', name: 'Blaze Dragon', emoji: '🐉', category: 'animal', unlockCondition: 'level', requiredLevel: 3 },
  { id: 'unicorn-magic', name: 'Prism Unicorn', emoji: '🦄', category: 'animal', unlockCondition: 'level', requiredLevel: 5 },
  { id: 'phoenix-gold', name: 'Phoenix Gold', emoji: '🔥', category: 'animal', unlockCondition: 'level', requiredLevel: 7 },
  { id: 'star-legend', name: 'Star Legend', emoji: '🌟', category: 'astronaut', unlockCondition: 'level', requiredLevel: 10 },
];

export const ACHIEVEMENT_DEFINITIONS: IAchievement[] = [
  { id: 'first-discovery', name: 'First Discovery', description: 'Complete your very first game', emoji: '🎉', category: 'exploration', xpReward: 25, condition: { type: 'first_game', threshold: 1 } },
  { id: 'pattern-master', name: 'Pattern Master', description: 'Complete 5 Math Universe games', emoji: '🧮', category: 'mastery', xpReward: 50, condition: { type: 'games_completed', threshold: 5, worldSlug: 'math' } },
  { id: 'science-explorer', name: 'Science Explorer', description: 'Complete 5 Science Explorer games', emoji: '🔬', category: 'mastery', xpReward: 50, condition: { type: 'games_completed', threshold: 5, worldSlug: 'science' } },
  { id: 'code-starter', name: 'Code Starter', description: 'Complete 3 Code Galaxy games', emoji: '💻', category: 'mastery', xpReward: 40, condition: { type: 'games_completed', threshold: 3, worldSlug: 'code' } },
  { id: 'creative-thinker', name: 'Creative Thinker', description: 'Complete 3 Creative Studio games', emoji: '🎨', category: 'creative', xpReward: 40, condition: { type: 'games_completed', threshold: 3, worldSlug: 'creative' } },
  { id: 'streak-3', name: 'On a Roll', description: 'Maintain a 3-day learning streak', emoji: '🔥', category: 'streak', xpReward: 30, condition: { type: 'streak_days', threshold: 3 } },
  { id: 'streak-7', name: 'Weekly Warrior', description: 'Maintain a 7-day learning streak', emoji: '⚡', category: 'streak', xpReward: 75, condition: { type: 'streak_days', threshold: 7 } },
  { id: 'streak-30', name: 'Monthly Legend', description: 'Maintain a 30-day learning streak', emoji: '🏆', category: 'streak', xpReward: 200, condition: { type: 'streak_days', threshold: 30 } },
  { id: 'world-explorer', name: 'World Explorer', description: 'Play at least one game in every world', emoji: '🌍', category: 'exploration', xpReward: 100, condition: { type: 'worlds_explored', threshold: 6 } },
  { id: 'perfectionist', name: 'Perfectionist', description: 'Get a perfect score on any game', emoji: '💯', category: 'mastery', xpReward: 60, condition: { type: 'perfect_score', threshold: 1 } },
  { id: 'xp-500', name: 'Half Grand', description: 'Earn 500 total XP', emoji: '✨', category: 'exploration', xpReward: 50, condition: { type: 'xp_earned', threshold: 500 } },
  { id: 'xp-2000', name: 'Two Thousand Club', description: 'Earn 2000 total XP', emoji: '💎', category: 'exploration', xpReward: 100, condition: { type: 'xp_earned', threshold: 2000 } },
];

export const DAILY_MISSION_TEMPLATES: IMission[] = [
  { id: 'daily-math', title: 'Math Challenge', description: 'Complete one Math Universe game', emoji: '🔢', frequency: 'daily', xpReward: 20, condition: { type: 'complete_game', threshold: 1, worldSlug: 'math' } },
  { id: 'daily-explore', title: 'World Explorer', description: 'Explore a new world today', emoji: '🗺️', frequency: 'daily', xpReward: 15, condition: { type: 'explore_world', threshold: 1 } },
  { id: 'daily-variety', title: 'Variety Learner', description: 'Complete two different game types', emoji: '🎯', frequency: 'daily', xpReward: 25, condition: { type: 'complete_different_games', threshold: 2 } },
  { id: 'daily-practice', title: 'Practice Makes Perfect', description: 'Revisit a previously played game', emoji: '🔄', frequency: 'daily', xpReward: 15, condition: { type: 'practice_skill', threshold: 1 } },
];

export const WEEKLY_MISSION_TEMPLATES: IMission[] = [
  { id: 'weekly-5-games', title: 'Weekly Champion', description: 'Complete 5 games this week', emoji: '🏅', frequency: 'weekly', xpReward: 60, condition: { type: 'complete_game', threshold: 5 } },
  { id: 'weekly-3-worlds', title: 'Multi-World Explorer', description: 'Play in 3 different worlds this week', emoji: '🌐', frequency: 'weekly', xpReward: 50, condition: { type: 'explore_world', threshold: 3 } },
  { id: 'weekly-return', title: 'Comeback Kid', description: 'Return to a world you haven\'t visited in 3+ days', emoji: '🔙', frequency: 'weekly', xpReward: 35, condition: { type: 'return_to_world', threshold: 1 } },
];

// XP Utility
export function getLevelForXP(xp: number): ILevelDefinition {
  let currentLevel = LEVEL_DEFINITIONS[0];
  for (const def of LEVEL_DEFINITIONS) {
    if (xp >= def.xpRequired) {
      currentLevel = def;
    } else {
      break;
    }
  }
  return currentLevel;
}

export function getXPProgressToNextLevel(xp: number): { current: number; next: number; progress: number } {
  const currentLevel = getLevelForXP(xp);
  const nextLevelIndex = LEVEL_DEFINITIONS.findIndex(d => d.level === currentLevel.level) + 1;
  if (nextLevelIndex >= LEVEL_DEFINITIONS.length) {
    return { current: xp, next: xp, progress: 1 };
  }
  const nextLevel = LEVEL_DEFINITIONS[nextLevelIndex];
  const xpIntoLevel = xp - currentLevel.xpRequired;
  const xpForLevel = nextLevel.xpRequired - currentLevel.xpRequired;
  return { current: xpIntoLevel, next: xpForLevel, progress: xpForLevel > 0 ? xpIntoLevel / xpForLevel : 1 };
}


// ═══ Phase 7: Calibrated 6-Game Question Seed Banks (Tiers 1 to 5) ═══

import { IQuestion } from './types';

export const INITIAL_GAMES_QUESTION_SEEDS: Record<string, Array<IQuestion<any, any>>> = {
  'pattern-detective': [
    {
      id: 'pd-q1-t1',
      gameSlug: 'pattern-detective',
      subject: 'math',
      topic: 'Arithmetic Progressions',
      subtopic: 'Linear Step Sequences',
      cognitiveSkill: 'Pattern Recognition',
      difficultyTier: 1,
      content: {
        sequence: [2, 4, 6, 8, '?'],
        ruleType: 'Constant Addition (+2)',
        options: [9, 10, 11, 12],
        visualPattern: 'circles_increasing'
      },
      solution: 10,
      hints: [
        { level: 1, hintText: 'Look at the gap between each pair of numbers.' },
        { level: 2, hintText: 'Each step increases by exactly 2.' },
        { level: 3, hintText: 'Compute 8 + 2 to determine the missing term.' }
      ],
      explanation: 'Each consecutive term in this arithmetic progression increases by +2: 2, 4, 6, 8, 10.',
      createdAt: new Date()
    },
    {
      id: 'pd-q2-t2',
      gameSlug: 'pattern-detective',
      subject: 'math',
      topic: 'Geometric Progressions',
      subtopic: 'Multiplicative Sequences',
      cognitiveSkill: 'Numerical Reasoning',
      difficultyTier: 2,
      content: {
        sequence: [3, 9, 27, '?'],
        ruleType: 'Geometric Factor (x3)',
        options: [54, 72, 81, 90],
        visualPattern: 'grid_multiplier'
      },
      solution: 81,
      hints: [
        { level: 1, hintText: 'Compare 3 to 9, and 9 to 27. The increase is accelerating.' },
        { level: 2, hintText: 'Each number is multiplied by 3 to generate the next number.' },
        { level: 3, hintText: 'Calculate 27 x 3 to find the missing terminal node.' }
      ],
      explanation: 'Every consecutive step multiplies by 3: 3 x 3 = 9, 9 x 3 = 27, 27 x 3 = 81.',
      createdAt: new Date()
    },
    {
      id: 'pd-q3-t3',
      gameSlug: 'pattern-detective',
      subject: 'math',
      topic: 'Recursive Sequences',
      subtopic: 'Fibonacci Additive Chain',
      cognitiveSkill: 'Pattern Recognition',
      difficultyTier: 3,
      content: {
        sequence: [1, 1, 2, 3, 5, 8, '?'],
        ruleType: 'Additive Recursion (a_n = a_{n-1} + a_{n-2})',
        options: [11, 12, 13, 14],
        visualPattern: 'golden_spiral_blocks'
      },
      solution: 13,
      hints: [
        { level: 1, hintText: 'Add two adjacent numbers together to see if they yield the following number.' },
        { level: 2, hintText: '1+1=2, 1+2=3, 2+3=5, 3+5=8. This is the Fibonacci sequence.' },
        { level: 3, hintText: 'Add the last two numbers: 5 + 8.' }
      ],
      explanation: 'In the Fibonacci sequence, each term is the sum of the preceding two terms: 5 + 8 = 13.',
      createdAt: new Date()
    },
    {
      id: 'pd-q4-t4',
      gameSlug: 'pattern-detective',
      subject: 'math',
      topic: 'Interleaved Progressions',
      subtopic: 'Dual Alternating Operations',
      cognitiveSkill: 'Cognitive Flexibility',
      difficultyTier: 4,
      content: {
        sequence: [5, 10, 8, 16, 14, '?'],
        ruleType: 'Alternating Operations (*2 then -2)',
        options: [24, 26, 28, 30],
        visualPattern: 'zigzag_pendulum'
      },
      solution: 28,
      hints: [
        { level: 1, hintText: 'Observe how the operation alternates from step to step.' },
        { level: 2, hintText: '5 x 2 = 10, then 10 - 2 = 8; 8 x 2 = 16, then 16 - 2 = 14.' },
        { level: 3, hintText: 'The next operation in the alternating cycle is multiplication by 2: 14 x 2.' }
      ],
      explanation: 'The pattern alternates between doubling and subtracting 2 (*2, -2). Next is 14 x 2 = 28.',
      createdAt: new Date()
    },
    {
      id: 'pd-q5-t5',
      gameSlug: 'pattern-detective',
      subject: 'math',
      topic: 'Second-Order Differences',
      subtopic: 'Quadratic Growth Sequences',
      cognitiveSkill: 'Logical Deduction',
      difficultyTier: 5,
      content: {
        sequence: [2, 5, 10, 17, 26, '?'],
        ruleType: 'Second-Order Linear Delta (+3, +5, +7, +9, +11)',
        options: [35, 37, 39, 41],
        visualPattern: 'growing_polygons'
      },
      solution: 37,
      hints: [
        { level: 1, hintText: 'Examine the differences between successive numbers: 5-2, 10-5, 17-10...' },
        { level: 2, hintText: 'The differences are consecutive odd numbers: +3, +5, +7, +9.' },
        { level: 3, hintText: 'The next difference is +11. Add 26 + 11.' }
      ],
      explanation: 'The differences are +3, +5, +7, +9, +11 (or n^2 + 1 for n=1,2,3,4,5,6). 26 + 11 = 37.',
      createdAt: new Date()
    },
    {
      id: 'pd-q2-t1',
      gameSlug: 'pattern-detective',
      subject: 'math',
      topic: 'Arithmetic Progressions',
      subtopic: 'Skip Counting by Five',
      cognitiveSkill: 'Pattern Recognition',
      difficultyTier: 1,
      content: {
        sequence: [5, 10, 15, 20, '?'],
        ruleType: 'Constant Addition (+5)',
        options: [22, 24, 25, 30],
        visualPattern: 'circles_increasing'
      },
      solution: 25,
      hints: [
        { level: 1, hintText: 'Compare adjacent pairs: 10 - 5 and 15 - 10.' },
        { level: 2, hintText: 'Each consecutive number adds 5.' },
        { level: 3, hintText: 'Compute 20 + 5 to complete the sequence.' }
      ],
      explanation: 'Each step increases by +5: 5, 10, 15, 20, 25.',
      createdAt: new Date()
    },
    {
      id: 'pd-q3-t1',
      gameSlug: 'pattern-detective',
      subject: 'math',
      topic: 'Descending Sequences',
      subtopic: 'Constant Subtraction (-3)',
      cognitiveSkill: 'Pattern Recognition',
      difficultyTier: 1,
      content: {
        sequence: [30, 27, 24, 21, '?'],
        ruleType: 'Constant Subtraction (-3)',
        options: [17, 18, 19, 20],
        visualPattern: 'circles_decreasing'
      },
      solution: 18,
      hints: [
        { level: 1, hintText: 'Notice the numbers are decreasing steadily from left to right.' },
        { level: 2, hintText: 'Each number is 3 less than the previous number.' },
        { level: 3, hintText: 'Compute 21 - 3 to find the missing element.' }
      ],
      explanation: 'Each consecutive step subtracts 3: 30, 27, 24, 21, 18.',
      createdAt: new Date()
    },
    {
      id: 'pd-q4-t1',
      gameSlug: 'pattern-detective',
      subject: 'math',
      topic: 'Arithmetic Progressions',
      subtopic: 'Constant Step (+4)',
      cognitiveSkill: 'Pattern Recognition',
      difficultyTier: 1,
      content: {
        sequence: [4, 8, 12, 16, '?'],
        ruleType: 'Constant Addition (+4)',
        options: [18, 20, 22, 24],
        visualPattern: 'circles_increasing'
      },
      solution: 20,
      hints: [
        { level: 1, hintText: 'Check the difference between consecutive tiles.' },
        { level: 2, hintText: 'Each step adds 4 to the previous term.' },
        { level: 3, hintText: 'Compute 16 + 4.' }
      ],
      explanation: 'Adding +4 each step yields 4, 8, 12, 16, 20.',
      createdAt: new Date()
    },
    {
      id: 'pd-q2-t2b',
      gameSlug: 'pattern-detective',
      subject: 'math',
      topic: 'Geometric Progressions',
      subtopic: 'Doubling Sequences (x2)',
      cognitiveSkill: 'Numerical Reasoning',
      difficultyTier: 2,
      content: {
        sequence: [4, 8, 16, 32, '?'],
        ruleType: 'Geometric Factor (x2)',
        options: [48, 56, 64, 72],
        visualPattern: 'grid_multiplier'
      },
      solution: 64,
      hints: [
        { level: 1, hintText: 'Notice how quickly the numbers grow compared to simple addition.' },
        { level: 2, hintText: 'Each term is doubled from the term before it.' },
        { level: 3, hintText: 'Compute 32 x 2.' }
      ],
      explanation: 'Multiplying by 2 at each step gives 4, 8, 16, 32, 64.',
      createdAt: new Date()
    },
    {
      id: 'pd-q2-t2c',
      gameSlug: 'pattern-detective',
      subject: 'math',
      topic: 'Linear Offset Progressions',
      subtopic: 'Constant Addition (+11)',
      cognitiveSkill: 'Numerical Reasoning',
      difficultyTier: 2,
      content: {
        sequence: [13, 24, 35, 46, '?'],
        ruleType: 'Constant Addition (+11)',
        options: [55, 57, 59, 61],
        visualPattern: 'grid_multiplier'
      },
      solution: 57,
      hints: [
        { level: 1, hintText: 'Look at both the tens digit and ones digit at each step.' },
        { level: 2, hintText: 'Both the tens and ones digits go up by 1 each time (+11).' },
        { level: 3, hintText: 'Compute 46 + 11.' }
      ],
      explanation: 'Each step adds 11: 13 + 11 = 24, 24 + 11 = 35, 35 + 11 = 46, 46 + 11 = 57.',
      createdAt: new Date()
    },
    {
      id: 'pd-q2-t2d',
      gameSlug: 'pattern-detective',
      subject: 'math',
      topic: 'Descending Multiples',
      subtopic: 'Halving Sequences (/2)',
      cognitiveSkill: 'Numerical Reasoning',
      difficultyTier: 2,
      content: {
        sequence: [160, 80, 40, 20, '?'],
        ruleType: 'Geometric Division (/2)',
        options: [5, 10, 12, 15],
        visualPattern: 'grid_multiplier'
      },
      solution: 10,
      hints: [
        { level: 1, hintText: 'Compare each number to the one immediately after it.' },
        { level: 2, hintText: 'Each value is half of the previous value.' },
        { level: 3, hintText: 'Divide 20 by 2.' }
      ],
      explanation: 'Dividing by 2 each step produces 160, 80, 40, 20, 10.',
      createdAt: new Date()
    },
    {
      id: 'pd-q3-t3b',
      gameSlug: 'pattern-detective',
      subject: 'math',
      topic: 'Perfect Squares',
      subtopic: 'Exponential Index n^2',
      cognitiveSkill: 'Pattern Recognition',
      difficultyTier: 3,
      content: {
        sequence: [1, 4, 9, 16, 25, '?'],
        ruleType: 'Square Numbers (n^2)',
        options: [30, 34, 36, 42],
        visualPattern: 'golden_spiral_blocks'
      },
      solution: 36,
      hints: [
        { level: 1, hintText: 'Think about multiplying counting numbers by themselves.' },
        { level: 2, hintText: '1x1=1, 2x2=4, 3x3=9, 4x4=16, 5x5=25.' },
        { level: 3, hintText: 'Calculate 6 x 6.' }
      ],
      explanation: 'The sequence lists perfect squares: 1^2, 2^2, 3^2, 4^2, 5^2, 6^2 = 36.',
      createdAt: new Date()
    },
    {
      id: 'pd-q3-t3c',
      gameSlug: 'pattern-detective',
      subject: 'math',
      topic: 'Triangular Numbers',
      subtopic: 'Cumulative Natural Sums',
      cognitiveSkill: 'Pattern Recognition',
      difficultyTier: 3,
      content: {
        sequence: [1, 3, 6, 10, 15, '?'],
        ruleType: 'Increasing Delta (+2, +3, +4, +5, +6)',
        options: [19, 20, 21, 22],
        visualPattern: 'golden_spiral_blocks'
      },
      solution: 21,
      hints: [
        { level: 1, hintText: 'Find the step gap between consecutive numbers.' },
        { level: 2, hintText: 'Gaps are +2, +3, +4, +5.' },
        { level: 3, hintText: 'Add +6 to 15.' }
      ],
      explanation: 'Triangular numbers add successive integers (+2, +3, +4, +5, +6): 15 + 6 = 21.',
      createdAt: new Date()
    },
    {
      id: 'pd-q3-t3d',
      gameSlug: 'pattern-detective',
      subject: 'math',
      topic: 'Recursive Sequences',
      subtopic: 'Tribonacci Three-Term Sum',
      cognitiveSkill: 'Pattern Recognition',
      difficultyTier: 3,
      content: {
        sequence: [1, 1, 2, 4, 7, 13, '?'],
        ruleType: 'Sum of Previous Three Terms',
        options: [20, 22, 24, 26],
        visualPattern: 'golden_spiral_blocks'
      },
      solution: 24,
      hints: [
        { level: 1, hintText: 'Adding just two prior terms does not match 7 or 13—try adding three.' },
        { level: 2, hintText: '1+1+2=4, 1+2+4=7, 2+4+7=13.' },
        { level: 3, hintText: 'Compute 4 + 7 + 13.' }
      ],
      explanation: 'Each term equals the sum of the previous three terms: 4 + 7 + 13 = 24.',
      createdAt: new Date()
    },
    {
      id: 'pd-q4-t4b',
      gameSlug: 'pattern-detective',
      subject: 'math',
      topic: 'Affine Recursion',
      subtopic: 'Double Plus One (2n + 1)',
      cognitiveSkill: 'Cognitive Flexibility',
      difficultyTier: 4,
      content: {
        sequence: [2, 5, 11, 23, 47, '?'],
        ruleType: 'Multiply by 2 and Add 1',
        options: [93, 94, 95, 97],
        visualPattern: 'zigzag_pendulum'
      },
      solution: 95,
      hints: [
        { level: 1, hintText: 'Each number is slightly more than twice the previous one.' },
        { level: 2, hintText: 'Test the rule: (term x 2) + 1.' },
        { level: 3, hintText: 'Compute (47 x 2) + 1.' }
      ],
      explanation: 'Applying (2n + 1) each step: (47 x 2) + 1 = 95.',
      createdAt: new Date()
    },
    {
      id: 'pd-q4-t4c',
      gameSlug: 'pattern-detective',
      subject: 'math',
      topic: 'Interleaved Streams',
      subtopic: 'Dual Alternating Tracks',
      cognitiveSkill: 'Cognitive Flexibility',
      difficultyTier: 4,
      content: {
        sequence: [10, 50, 20, 45, 30, 40, '?'],
        ruleType: 'Interleaved (+10 on odd indices, -5 on even indices)',
        options: [35, 40, 45, 50],
        visualPattern: 'zigzag_pendulum'
      },
      solution: 40,
      hints: [
        { level: 1, hintText: 'Look at every other number: 10, 20, 30, ? and 50, 45, 40.' },
        { level: 2, hintText: 'The missing element sits in the 10, 20, 30 stream.' },
        { level: 3, hintText: 'Add 10 to 30.' }
      ],
      explanation: 'Two interleaved streams run independently; the first stream increments by +10: 10, 20, 30, 40.',
      createdAt: new Date()
    },
    {
      id: 'pd-q4-t4d',
      gameSlug: 'pattern-detective',
      subject: 'math',
      topic: 'Prime Numbers',
      subtopic: 'Consecutive Primes',
      cognitiveSkill: 'Cognitive Flexibility',
      difficultyTier: 4,
      content: {
        sequence: [11, 13, 17, 19, 23, '?'],
        ruleType: 'Consecutive Prime Numbers',
        options: [25, 27, 29, 31],
        visualPattern: 'zigzag_pendulum'
      },
      solution: 29,
      hints: [
        { level: 1, hintText: 'Look at the divisors of each number in the sequence.' },
        { level: 2, hintText: 'None of these numbers have divisors other than 1 and themselves.' },
        { level: 3, hintText: 'Find the smallest prime number greater than 23.' }
      ],
      explanation: '25 (5x5) and 27 (3x9) are composite, so the next prime after 23 is 29.',
      createdAt: new Date()
    },
    {
      id: 'pd-q5-t5b',
      gameSlug: 'pattern-detective',
      subject: 'math',
      topic: 'Cubic Growth',
      subtopic: 'Perfect Cubes n^3',
      cognitiveSkill: 'Logical Deduction',
      difficultyTier: 5,
      content: {
        sequence: [1, 8, 27, 64, 125, '?'],
        ruleType: 'Cubic Numbers (n^3)',
        options: [196, 216, 225, 256],
        visualPattern: 'growing_polygons'
      },
      solution: 216,
      hints: [
        { level: 1, hintText: 'Test powers higher than squares: 2^3 = 8, 3^3 = 27.' },
        { level: 2, hintText: '1^3, 2^3, 3^3, 4^3, 5^3.' },
        { level: 3, hintText: 'Calculate 6 x 6 x 6.' }
      ],
      explanation: 'The sequence consists of perfect cubes: 6^3 = 216.',
      createdAt: new Date()
    },
    {
      id: 'pd-q5-t5c',
      gameSlug: 'pattern-detective',
      subject: 'math',
      topic: 'Factorial Progression',
      subtopic: 'Multiplicative Index Growth (n!)',
      cognitiveSkill: 'Logical Deduction',
      difficultyTier: 5,
      content: {
        sequence: [1, 2, 6, 24, 120, '?'],
        ruleType: 'Factorial Growth (x2, x3, x4, x5, x6)',
        options: [480, 600, 720, 840],
        visualPattern: 'growing_polygons'
      },
      solution: 720,
      hints: [
        { level: 1, hintText: 'Divide each term by its preceding term.' },
        { level: 2, hintText: 'The multipliers increase by 1 each step: x2, x3, x4, x5.' },
        { level: 3, hintText: 'Compute 120 x 6.' }
      ],
      explanation: 'Factorial progression multiplies by consecutive integers: 120 x 6 = 720 (6!).',
      createdAt: new Date()
    },
    {
      id: 'pd-q5-t5d',
      gameSlug: 'pattern-detective',
      subject: 'math',
      topic: 'Compound Recursion',
      subtopic: 'Index-Scaled Product (n*a_n + 1)',
      cognitiveSkill: 'Logical Deduction',
      difficultyTier: 5,
      content: {
        sequence: [1, 3, 7, 15, 31, '?'],
        ruleType: 'Powers of 2 Minus 1 (2^n - 1)',
        options: [57, 61, 63, 65],
        visualPattern: 'growing_polygons'
      },
      solution: 63,
      hints: [
        { level: 1, hintText: 'Check the gaps between terms: +2, +4, +8, +16.' },
        { level: 2, hintText: 'Each gap doubles, or equivalently 2^n - 1.' },
        { level: 3, hintText: 'Compute 31 + 32 (or 2^6 - 1).' }
      ],
      explanation: 'Adding doubling deltas (+2, +4, +8, +16, +32) yields 31 + 32 = 63.',
      createdAt: new Date()
    }
  ],

  'experiment-predictor': [
    {
      id: 'ep-q1-t1',
      gameSlug: 'experiment-predictor',
      subject: 'science',
      topic: 'Fluid Mechanics',
      subtopic: 'Density & Buoyancy',
      cognitiveSkill: 'Hypothesis Formulation',
      difficultyTier: 1,
      content: {
        scenario: 'A solid iron marble and a hollow plastic sphere of the exact same size are dropped into a tank of water.',
        hypothesisQuestion: 'What will happen when both objects are released beneath the surface?',
        options: [
          { id: 'opt_a', text: 'Both objects will sink to the bottom.' },
          { id: 'opt_b', text: 'Iron marble sinks to the bottom; plastic sphere floats to the surface.' },
          { id: 'opt_c', text: 'Both objects float indefinitely.' },
          { id: 'opt_d', text: 'The plastic sphere sinks faster than the iron marble.' }
        ],
        simulation: {
          apparatus: 'Graduated Glass Water Cylinder',
          fluidDensity: '1.0 g/cm³',
          ironDensity: '7.8 g/cm³',
          plasticDensity: '0.4 g/cm³'
        }
      },
      solution: 'opt_b',
      hints: [
        { level: 1, hintText: 'Think about density: objects denser than water sink, while less dense objects float.' },
        { level: 2, hintText: 'Iron has a density greater than 1 g/cm³, whereas hollow plastic is much less dense than water.' },
        { level: 3, hintText: 'The buoyant force pushes the lighter plastic sphere to the top, while gravity overcomes the marble.' }
      ],
      explanation: 'Archimedes principle: Iron is denser than water (7.8 > 1.0) and sinks. The plastic sphere is less dense (0.4 < 1.0) and rises to float.',
      createdAt: new Date()
    },
    {
      id: 'ep-q2-t2',
      gameSlug: 'experiment-predictor',
      subject: 'science',
      topic: 'Thermodynamics & Heat Transfer',
      subtopic: 'Thermal Conduction',
      cognitiveSkill: 'Hypothesis Formulation',
      difficultyTier: 2,
      content: {
        scenario: 'A metal spoon and a wooden spoon are placed into a bowl of freshly boiled hot soup.',
        hypothesisQuestion: 'After 3 minutes, which spoon handle will feel warmer to the touch?',
        options: [
          { id: 'opt_a', text: 'The metal spoon handle will feel much hotter.' },
          { id: 'opt_b', text: 'The wooden spoon handle will feel much hotter.' },
          { id: 'opt_c', text: 'Both spoon handles will be at identical temperatures.' },
          { id: 'opt_d', text: 'Neither spoon handle will absorb any heat.' }
        ],
        simulation: {
          apparatus: 'Thermal Gradient Sensor Chamber',
          metalConduction: 'High Thermal Conductivity (k=50 W/mK)',
          woodConduction: 'Thermal Insulator (k=0.15 W/mK)'
        }
      },
      solution: 'opt_a',
      hints: [
        { level: 1, hintText: 'Consider which material is a good conductor of heat.' },
        { level: 2, hintText: 'Metals have free electrons that rapidly transfer thermal vibrational energy.' },
        { level: 3, hintText: 'Wood is a thermal insulator; metal is a rapid conductor.' }
      ],
      explanation: 'Metals are excellent thermal conductors, allowing heat from the soup to transfer rapidly along the handle. Wood acts as an insulator.',
      createdAt: new Date()
    },
    {
      id: 'ep-q3-t3',
      gameSlug: 'experiment-predictor',
      subject: 'science',
      topic: 'Simple Electrical Circuits',
      subtopic: 'Series vs Parallel Resistances',
      cognitiveSkill: 'Systems Thinking',
      difficultyTier: 3,
      content: {
        scenario: 'A circuit has two identical light bulbs connected in series to a 6V battery. One light bulb is unscrewed and removed.',
        hypothesisQuestion: 'What happens to the second light bulb when the first is removed from the series circuit?',
        options: [
          { id: 'opt_a', text: 'It shines twice as brightly.' },
          { id: 'opt_b', text: 'It goes completely dark.' },
          { id: 'opt_c', text: 'It continues glowing at the exact same brightness.' },
          { id: 'opt_d', text: 'It blinks rapidly.' }
        ],
        simulation: {
          apparatus: 'Breadboard Circuit Simulator',
          circuitType: 'Series Loop',
          switchState: 'Open when bulb removed'
        }
      },
      solution: 'opt_b',
      hints: [
        { level: 1, hintText: 'In a series circuit, there is only one continuous path for the electrical current.' },
        { level: 2, hintText: 'Removing a component breaks the continuity of the circuit loop.' },
        { level: 3, hintText: 'Because the circuit loop is broken, zero current flows through the remaining bulb.' }
      ],
      explanation: 'In a series circuit, removing any component breaks the single electrical loop, creating an open circuit with zero current flow.',
      createdAt: new Date()
    },
    {
      id: 'ep-q1b-t1',
      gameSlug: 'experiment-predictor',
      subject: 'science',
      topic: 'States of Matter',
      subtopic: 'Evaporation & Condensation',
      cognitiveSkill: 'Hypothesis Formulation',
      difficultyTier: 1,
      content: {
        scenario: 'Two identical shallow bowls each hold 100 mL of water. Bowl A is placed in warm sunlight; Bowl B is placed in a cool, shaded cupboard.',
        hypothesisQuestion: 'After 4 hours, which bowl will have less water remaining?',
        options: [
          { id: 'opt_a', text: 'Bowl A in warm sunlight will lose more water to evaporation.' },
          { id: 'opt_b', text: 'Bowl B in the cool cupboard will evaporate faster.' },
          { id: 'opt_c', text: 'Both bowls will have identical amounts of water.' },
          { id: 'opt_d', text: 'Water cannot evaporate from shallow open bowls.' }
        ],
        simulation: { apparatus: 'Solar Evaporation Tray', tempA: '34 C', tempB: '16 C' }
      },
      solution: 'opt_a',
      hints: [
        { level: 1, hintText: 'Higher thermal energy helps water molecules escape into vapor.' },
        { level: 2, hintText: 'Warm air and sunlight speed up surface evaporation.' },
        { level: 3, hintText: 'Choose the warm sunlight bowl (Bowl A).' }
      ],
      explanation: 'Warmth increases molecular kinetic energy, accelerating evaporation from Bowl A.',
      createdAt: new Date()
    },
    {
      id: 'ep-q1c-t1',
      gameSlug: 'experiment-predictor',
      subject: 'science',
      topic: 'Magnetism',
      subtopic: 'Magnetic Materials',
      cognitiveSkill: 'Hypothesis Formulation',
      difficultyTier: 1,
      content: {
        scenario: 'A student holds a strong bar magnet near a steel paperclip and a wooden pencil resting on a desk.',
        hypothesisQuestion: 'Which object will be pulled toward the magnet?',
        options: [
          { id: 'opt_a', text: 'Only the wooden pencil will move toward the magnet.' },
          { id: 'opt_b', text: 'Only the steel paperclip will be attracted to the magnet.' },
          { id: 'opt_c', text: 'Both objects will be equally attracted.' },
          { id: 'opt_d', text: 'Neither object interacts with a magnet.' }
        ],
        simulation: { apparatus: 'Magnetic Field Bench', clipMaterial: 'Ferromagnetic Steel', pencilMaterial: 'Wood' }
      },
      solution: 'opt_b',
      hints: [
        { level: 1, hintText: 'Magnets attract ferromagnetic metals such as iron and steel.' },
        { level: 2, hintText: 'Wood and plastic are non-magnetic materials.' },
        { level: 3, hintText: 'Select the option where only the steel paperclip is attracted.' }
      ],
      explanation: 'Steel contains iron, making it ferromagnetic, while wood is unaffected by magnetic fields.',
      createdAt: new Date()
    },
    {
      id: 'ep-q1d-t1',
      gameSlug: 'experiment-predictor',
      subject: 'science',
      topic: 'Plant Biology',
      subtopic: 'Photosynthesis Light Requirement',
      cognitiveSkill: 'Hypothesis Formulation',
      difficultyTier: 1,
      content: {
        scenario: 'Two healthy green seedlings receive equal water and soil nutrients. Plant 1 sits by a sunny window; Plant 2 is kept inside a dark box.',
        hypothesisQuestion: 'What is the most likely outcome after 10 days?',
        options: [
          { id: 'opt_a', text: 'Plant 2 grows healthier and greener in complete darkness.' },
          { id: 'opt_b', text: 'Both plants stay identical forever without sunlight.' },
          { id: 'opt_c', text: 'Plant 1 thrives and stays green while Plant 2 turns pale and weak.' },
          { id: 'opt_d', text: 'Plant 1 stops absorbing water because of sunlight.' }
        ],
        simulation: { apparatus: 'Botanical Growth Chamber', light1: 'Full Daylight', light2: '0 Lux' }
      },
      solution: 'opt_c',
      hints: [
        { level: 1, hintText: 'Plants require light energy to make food via photosynthesis.' },
        { level: 2, hintText: 'Without light, chlorophyll production drops and growth weakens.' },
        { level: 3, hintText: 'Select the option where Plant 1 thrives and Plant 2 weakens.' }
      ],
      explanation: 'Sunlight drives photosynthesis and chlorophyll synthesis; light deprivation weakens seedlings.',
      createdAt: new Date()
    }
  ],

  'robot-maze': [
    {
      id: 'rm-q1-t1',
      gameSlug: 'robot-maze',
      subject: 'code',
      topic: 'Sequential Execution',
      subtopic: 'Linear Step Dispatch',
      cognitiveSkill: 'Algorithmic Sequencing',
      difficultyTier: 1,
      content: {
        gridSize: 3,
        start: [0, 0],
        startDir: 'E',
        goal: [0, 2],
        obstacles: [[1, 0], [1, 1]],
        availableCommands: ['MOVE_FORWARD', 'TURN_LEFT', 'TURN_RIGHT'],
        maxSteps: 3
      },
      solution: ['MOVE_FORWARD', 'MOVE_FORWARD'],
      hints: [
        { level: 1, hintText: 'The robot is already facing East towards the target.' },
        { level: 2, hintText: 'Move forward along Row 0 to reach the battery terminal.' },
        { level: 3, hintText: 'Two MOVE_FORWARD commands are needed to travel 2 grid cells.' }
      ],
      explanation: 'Facing East, the robot steps forward from (0,0) to (0,1) and then to (0,2).',
      createdAt: new Date()
    },
    {
      id: 'rm-q2-t2',
      gameSlug: 'robot-maze',
      subject: 'code',
      topic: 'Turning & Orientation',
      subtopic: 'Directional State Mutation',
      cognitiveSkill: 'Spatial Orientation',
      difficultyTier: 2,
      content: {
        gridSize: 4,
        start: [0, 0],
        startDir: 'E',
        goal: [2, 1],
        obstacles: [[0, 2], [1, 2], [2, 0]],
        availableCommands: ['MOVE_FORWARD', 'TURN_LEFT', 'TURN_RIGHT'],
        maxSteps: 6
      },
      solution: ['MOVE_FORWARD', 'TURN_RIGHT', 'MOVE_FORWARD', 'MOVE_FORWARD'],
      hints: [
        { level: 1, hintText: 'Notice the obstacle directly East at (0,2). You must turn South.' },
        { level: 2, hintText: 'Move forward 1 step to (0,1), turn right to face South, then move 2 steps down.' },
        { level: 3, hintText: 'Sequence: MOVE_FORWARD -> TURN_RIGHT -> MOVE_FORWARD -> MOVE_FORWARD.' }
      ],
      explanation: 'Step forward to (0,1), rotate 90° clockwise to face South, and step 2 units down to reach (2,1).',
      createdAt: new Date()
    },
    {
      id: 'rm-q3-t3',
      gameSlug: 'robot-maze',
      subject: 'code',
      topic: 'Loop Optimization',
      subtopic: 'Iteration Patterns',
      cognitiveSkill: 'Algorithmic Sequencing',
      difficultyTier: 3,
      content: {
        gridSize: 5,
        start: [0, 0],
        startDir: 'E',
        goal: [4, 4],
        obstacles: [[1, 0], [2, 1], [3, 2]],
        availableCommands: ['MOVE_FORWARD', 'TURN_LEFT', 'TURN_RIGHT', 'REPEAT_2X'],
        maxSteps: 8
      },
      solution: ['REPEAT_2X', 'MOVE_FORWARD', 'TURN_RIGHT', 'REPEAT_2X', 'MOVE_FORWARD'],
      hints: [
        { level: 1, hintText: 'Use the REPEAT_2X loop block to condense multiple forward steps.' },
        { level: 2, hintText: 'Move along the top edge, turn South, and descend.' },
        { level: 3, hintText: 'Optimize step count using repetition loops.' }
      ],
      explanation: 'Using procedural repetition reduces command stack depth and improves algorithmic efficiency.',
      createdAt: new Date()
    },
    {
      id: 'rm-q1b-t1',
      gameSlug: 'robot-maze',
      subject: 'code',
      topic: 'Sequential Execution',
      subtopic: 'Three-Step Eastward Line',
      cognitiveSkill: 'Algorithmic Sequencing',
      difficultyTier: 1,
      content: {
        gridSize: 4,
        start: [0, 0],
        startDir: 'E',
        goal: [0, 3],
        obstacles: [[1, 0], [1, 1], [1, 2]],
        availableCommands: ['MOVE_FORWARD', 'TURN_LEFT', 'TURN_RIGHT'],
        maxSteps: 4
      },
      solution: ['MOVE_FORWARD', 'MOVE_FORWARD', 'MOVE_FORWARD'],
      hints: [
        { level: 1, hintText: 'The robot starts facing East on column 0.' },
        { level: 2, hintText: 'You need to travel 3 cells East to column 3.' },
        { level: 3, hintText: 'Queue three MOVE_FORWARD commands.' }
      ],
      explanation: 'Moving forward 3 times advances from (0,0) across (0,1), (0,2) to (0,3).',
      createdAt: new Date()
    },
    {
      id: 'rm-q1c-t1',
      gameSlug: 'robot-maze',
      subject: 'code',
      topic: 'Single Turn Path',
      subtopic: 'Corner L-Step',
      cognitiveSkill: 'Algorithmic Sequencing',
      difficultyTier: 1,
      content: {
        gridSize: 3,
        start: [0, 0],
        startDir: 'E',
        goal: [1, 1],
        obstacles: [[1, 0], [0, 2]],
        availableCommands: ['MOVE_FORWARD', 'TURN_LEFT', 'TURN_RIGHT'],
        maxSteps: 4
      },
      solution: ['MOVE_FORWARD', 'TURN_RIGHT', 'MOVE_FORWARD'],
      hints: [
        { level: 1, hintText: 'Step East first to (0,1), then turn South.' },
        { level: 2, hintText: 'Turning right from East faces South.' },
        { level: 3, hintText: 'Sequence: MOVE_FORWARD -> TURN_RIGHT -> MOVE_FORWARD.' }
      ],
      explanation: 'Move to (0,1), turn right to face South, and step forward to (1,1).',
      createdAt: new Date()
    },
    {
      id: 'rm-q1d-t1',
      gameSlug: 'robot-maze',
      subject: 'code',
      topic: 'Adjacent Target',
      subtopic: 'Single Step Calibration',
      cognitiveSkill: 'Algorithmic Sequencing',
      difficultyTier: 1,
      content: {
        gridSize: 3,
        start: [1, 0],
        startDir: 'E',
        goal: [1, 1],
        obstacles: [[0, 0], [2, 0]],
        availableCommands: ['MOVE_FORWARD', 'TURN_LEFT', 'TURN_RIGHT'],
        maxSteps: 2
      },
      solution: ['MOVE_FORWARD'],
      hints: [
        { level: 1, hintText: 'The battery cell is immediately in front of the robot.' },
        { level: 2, hintText: 'Only 1 cell separates (1,0) and (1,1).' },
        { level: 3, hintText: 'Execute a single MOVE_FORWARD command.' }
      ],
      explanation: 'A single forward step advances the bot from (1,0) directly to (1,1).',
      createdAt: new Date()
    }
  ],

  'body-mapper': [
    {
      id: 'bm-q1-t1',
      gameSlug: 'body-mapper',
      subject: 'bio',
      topic: 'Major Human Organs',
      subtopic: 'Upper Torso & Cranial Anatomy',
      cognitiveSkill: 'Spatial Anatomy',
      difficultyTier: 1,
      content: {
        targetSystem: 'Major Organ Systems',
        parts: [
          { id: 'brain', name: 'Brain', clue: 'Directs nervous impulses, cognitive thoughts, and bodily coordination.', targetRegion: 'cranial', icon: '🧠' },
          { id: 'heart', name: 'Heart', clue: 'Muscular pump circulating oxygenated blood throughout arterial pathways.', targetRegion: 'thoracic_center', icon: '🫀' },
          { id: 'lungs', name: 'Lungs', clue: 'Facilitates gas exchange, taking in oxygen and expelling carbon dioxide.', targetRegion: 'thoracic_sides', icon: '🫁' }
        ]
      },
      solution: { brain: 'cranial', heart: 'thoracic_center', lungs: 'thoracic_sides' },
      hints: [
        { level: 1, hintText: 'The brain resides in the skull protected by the cranium.' },
        { level: 2, hintText: 'The heart sits slightly to the left center inside the rib cage.' },
        { level: 3, hintText: 'The lungs flank the heart on both sides within the chest.' }
      ],
      explanation: 'The brain commands the central nervous system from the head, while the heart and lungs fill the protective chest cavity.',
      createdAt: new Date()
    },
    {
      id: 'bm-q2-t2',
      gameSlug: 'body-mapper',
      subject: 'bio',
      topic: 'Digestive & Metabolic Systems',
      subtopic: 'Abdominal Viscera',
      cognitiveSkill: 'Taxonomy & Systems',
      difficultyTier: 2,
      content: {
        targetSystem: 'Digestive Tract',
        parts: [
          { id: 'stomach', name: 'Stomach', clue: 'Secretes gastric acids and digestive enzymes to break down food.', targetRegion: 'upper_left_abdomen', icon: '🥣' },
          { id: 'liver', name: 'Liver', clue: 'Processes blood, detoxifies chemicals, and synthesizes bile.', targetRegion: 'upper_right_abdomen', icon: '🧫' },
          { id: 'intestines', name: 'Intestines', clue: 'Absorbs nutrients and water through mucosal villi.', targetRegion: 'lower_abdomen', icon: '〰️' }
        ]
      },
      solution: { stomach: 'upper_left_abdomen', liver: 'upper_right_abdomen', intestines: 'lower_abdomen' },
      hints: [
        { level: 1, hintText: 'The liver is the largest solid internal organ and sits on the upper right side.' },
        { level: 2, hintText: 'The stomach sits just below the diaphragm on the upper left side.' },
        { level: 3, hintText: 'The small and large intestines occupy the mid-to-lower abdominal cavity.' }
      ],
      explanation: 'Food travels from the esophagus into the stomach, bile from the liver assists breakdown, and the intestines absorb vital nutrients.',
      createdAt: new Date()
    },
    {
      id: 'bm-q1b-t1',
      gameSlug: 'body-mapper',
      subject: 'bio',
      topic: 'Nervous & Respiratory Core',
      subtopic: 'Brain and Lungs Pairing',
      cognitiveSkill: 'Spatial Anatomy',
      difficultyTier: 1,
      content: {
        targetSystem: 'Control & Breathing Pair',
        parts: [
          { id: 'brain', name: 'Brain', clue: 'Processes sensory signals inside the protective skull.', targetRegion: 'cranial', icon: '🧠' },
          { id: 'lungs', name: 'Lungs', clue: 'Expands on both sides of the chest when inhaling air.', targetRegion: 'thoracic_sides', icon: '🫁' }
        ]
      },
      solution: { brain: 'cranial', lungs: 'thoracic_sides' },
      hints: [
        { level: 1, hintText: 'Match the Brain to the head (Cranial Cavity).' },
        { level: 2, hintText: 'Match the Lungs to the left and right sides of the chest.' },
        { level: 3, hintText: 'Select Cranial Cavity for Brain and Thoracic Sides for Lungs.' }
      ],
      explanation: 'The brain sits in the cranial cavity while the lungs fill the lateral thoracic spaces.',
      createdAt: new Date()
    },
    {
      id: 'bm-q1c-t1',
      gameSlug: 'body-mapper',
      subject: 'bio',
      topic: 'Circulatory & Digestive Link',
      subtopic: 'Heart and Stomach',
      cognitiveSkill: 'Spatial Anatomy',
      difficultyTier: 1,
      content: {
        targetSystem: 'Heart & Stomach Regions',
        parts: [
          { id: 'heart', name: 'Heart', clue: 'Pumps blood from the middle of the rib cage.', targetRegion: 'thoracic_center', icon: '🫀' },
          { id: 'stomach', name: 'Stomach', clue: 'Mixes food in the upper left abdominal region.', targetRegion: 'upper_left_abdomen', icon: '🥣' }
        ]
      },
      solution: { heart: 'thoracic_center', stomach: 'upper_left_abdomen' },
      hints: [
        { level: 1, hintText: 'The heart sits centrally inside the rib cage.' },
        { level: 2, hintText: 'The stomach sits below the ribs on the upper left.' },
        { level: 3, hintText: 'Place Heart in Thoracic Center and Stomach in Upper Left Abdomen.' }
      ],
      explanation: 'The heart occupies the central chest cavity and the stomach rests in the upper left abdomen.',
      createdAt: new Date()
    },
    {
      id: 'bm-q1d-t1',
      gameSlug: 'body-mapper',
      subject: 'bio',
      topic: 'Abdominal Detoxification',
      subtopic: 'Liver and Intestines',
      cognitiveSkill: 'Spatial Anatomy',
      difficultyTier: 1,
      content: {
        targetSystem: 'Metabolic Lower Torso',
        parts: [
          { id: 'liver', name: 'Liver', clue: 'Synthesizes bile in the upper right abdominal quadrant.', targetRegion: 'upper_right_abdomen', icon: '🧫' },
          { id: 'intestines', name: 'Intestines', clue: 'Coiled tract absorbing nutrients in the lower abdomen.', targetRegion: 'lower_abdomen', icon: '〰️' }
        ]
      },
      solution: { liver: 'upper_right_abdomen', intestines: 'lower_abdomen' },
      hints: [
        { level: 1, hintText: 'The liver sits on the upper right side of the abdomen.' },
        { level: 2, hintText: 'The coiled intestines fill the lower abdominal cavity.' },
        { level: 3, hintText: 'Place Liver in Upper Right Abdomen and Intestines in Lower Abdomen.' }
      ],
      explanation: 'The liver sits in the upper right abdomen above the lower abdominal intestinal tract.',
      createdAt: new Date()
    }
  ],

  'map-navigator': [
    {
      id: 'mn-q1-t1',
      gameSlug: 'map-navigator',
      subject: 'discovery',
      topic: 'Cardinal Direction Navigation',
      subtopic: 'Compass Vector Planning',
      cognitiveSkill: 'Spatial Navigation',
      difficultyTier: 1,
      content: {
        gridDimension: { cols: 5, rows: 5 },
        origin: { name: 'Lighthouse Base', coords: [0, 0] },
        destination: { name: 'Hidden Cove', coords: [2, 3] },
        instructions: [
          'From the Lighthouse Base (0,0), sail 2 units East.',
          'Then, navigate 3 units North.'
        ],
        compassKey: { N: [0, 1], S: [0, -1], E: [1, 0], W: [-1, 0] },
        options: [
          { id: 'route_a', path: [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2], [2, 3]], label: '2 East, then 3 North' },
          { id: 'route_b', path: [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]], label: '2 North, then 2 East' },
          { id: 'route_c', path: [[0, 0], [0, -1], [1, -1], [2, -1]], label: '1 South, then 2 East' }
        ]
      },
      solution: 'route_a',
      hints: [
        { level: 1, hintText: 'Remember the compass rose: East is to the right (+X), North is upwards (+Y).' },
        { level: 2, hintText: '2 units East brings you to X=2. 3 units North brings you to Y=3.' },
        { level: 3, hintText: 'Choose Route A, which moves right 2 units and up 3 units.' }
      ],
      explanation: 'Starting at (0,0), traveling 2 units East shifts coordinates to (2,0). Traveling 3 units North lands precisely on (2,3).',
      createdAt: new Date()
    },
    {
      id: 'mn-q2-t2',
      gameSlug: 'map-navigator',
      subject: 'discovery',
      topic: 'Cartesian Coordinate Geometry',
      subtopic: 'Obstacle Avoidance Trajectory',
      cognitiveSkill: 'Spatial Memory',
      difficultyTier: 2,
      content: {
        gridDimension: { cols: 6, rows: 6 },
        origin: { name: 'Ranger Station', coords: [1, 1] },
        destination: { name: 'Eagle Peak', coords: [4, 5] },
        obstacles: [{ coords: [2, 3], name: 'Boulder Ridge' }],
        instructions: ['Navigate from (1,1) to (4,5) without crossing the Boulder Ridge at (2,3).'],
        options: [
          { id: 'route_safe', path: [[1, 1], [3, 1], [4, 1], [4, 5]], label: 'Eastward Valley detour' },
          { id: 'route_blocked', path: [[1, 1], [2, 2], [2, 3], [4, 5]], label: 'Direct ridge traversal (Blocked)' }
        ]
      },
      solution: 'route_safe',
      hints: [
        { level: 1, hintText: 'Look for Boulder Ridge at (2,3) to avoid hazards.' },
        { level: 2, hintText: 'The Eastward Valley path keeps your team well clear of the ridge.' },
        { level: 3, hintText: 'Select the safe detour path around coordinate (2,3).' }
      ],
      explanation: 'Effective cartographic navigation requires routing around terrain hazards while maintaining direction towards the destination.',
      createdAt: new Date()
    },
    {
      id: 'mn-q1b-t1',
      gameSlug: 'map-navigator',
      subject: 'discovery',
      topic: 'Cardinal Direction Navigation',
      subtopic: 'Due Westward Vector',
      cognitiveSkill: 'Spatial Navigation',
      difficultyTier: 1,
      content: {
        gridDimension: { cols: 5, rows: 5 },
        origin: { name: 'Observatory', coords: [4, 2] },
        destination: { name: 'West Pier', coords: [1, 2] },
        instructions: ['Sail 3 units West from Observatory (4,2) to reach West Pier (1,2).'],
        options: [
          { id: 'route_w', path: [[4, 2], [3, 2], [2, 2], [1, 2]], label: '3 units West' },
          { id: 'route_n', path: [[4, 2], [4, 3], [4, 4]], label: '2 units North' },
          { id: 'route_e', path: [[4, 2], [5, 2]], label: '1 unit East' }
        ]
      },
      solution: 'route_w',
      hints: [
        { level: 1, hintText: 'Westward travel reduces the X-coordinate.' },
        { level: 2, hintText: 'Going from X=4 to X=1 requires 3 steps West.' },
        { level: 3, hintText: 'Select 3 units West.' }
      ],
      explanation: 'Moving 3 units West decreases X from 4 to 1 while holding Y at 2.',
      createdAt: new Date()
    },
    {
      id: 'mn-q1c-t1',
      gameSlug: 'map-navigator',
      subject: 'discovery',
      topic: 'Cardinal Direction Navigation',
      subtopic: 'Southbound Harbor Run',
      cognitiveSkill: 'Spatial Navigation',
      difficultyTier: 1,
      content: {
        gridDimension: { cols: 5, rows: 5 },
        origin: { name: 'North Lookout', coords: [2, 4] },
        destination: { name: 'Harbor Dock', coords: [2, 1] },
        instructions: ['Travel 3 units South from (2,4) to arrive at Harbor Dock (2,1).'],
        options: [
          { id: 'route_n', path: [[2, 4], [2, 5]], label: '1 unit North' },
          { id: 'route_s', path: [[2, 4], [2, 3], [2, 2], [2, 1]], label: '3 units South' },
          { id: 'route_e', path: [[2, 4], [3, 4], [4, 4]], label: '2 units East' }
        ]
      },
      solution: 'route_s',
      hints: [
        { level: 1, hintText: 'Southward travel decreases the Y-coordinate.' },
        { level: 2, hintText: 'From Y=4 down to Y=1 is 3 units South.' },
        { level: 3, hintText: 'Select 3 units South.' }
      ],
      explanation: 'Moving 3 units South lowers Y from 4 to 1 at constant X=2.',
      createdAt: new Date()
    },
    {
      id: 'mn-q1d-t1',
      gameSlug: 'map-navigator',
      subject: 'discovery',
      topic: 'Two-Leg Compass Course',
      subtopic: 'North then East',
      cognitiveSkill: 'Spatial Navigation',
      difficultyTier: 1,
      content: {
        gridDimension: { cols: 5, rows: 5 },
        origin: { name: 'Base Camp', coords: [0, 0] },
        destination: { name: 'Summit Camp', coords: [1, 2] },
        instructions: ['Hike 2 units North, then turn and hike 1 unit East.'],
        options: [
          { id: 'route_ne', path: [[0, 0], [0, 1], [0, 2], [1, 2]], label: '2 North, then 1 East' },
          { id: 'route_se', path: [[0, 0], [1, 0], [2, 0]], label: '2 East, then 0 North' },
          { id: 'route_nw', path: [[0, 0], [0, 1], [-1, 1]], label: '1 North, then 1 West' }
        ]
      },
      solution: 'route_ne',
      hints: [
        { level: 1, hintText: 'Follow the exact order: first North (+Y), then East (+X).' },
        { level: 2, hintText: '2 North reaches (0,2), then 1 East reaches (1,2).' },
        { level: 3, hintText: 'Select 2 North, then 1 East.' }
      ],
      explanation: '2 units North followed by 1 unit East leads directly from (0,0) to (1,2).',
      createdAt: new Date()
    }
  ],

  'tangram-quest': [
    {
      id: 'tq-q1-t1',
      gameSlug: 'tangram-quest',
      subject: 'creative',
      topic: 'Geometric Decomposition',
      subtopic: 'Silhouette Composition',
      cognitiveSkill: 'Mental Assembly',
      difficultyTier: 1,
      content: {
        puzzleName: 'Square Synthesis',
        targetSilhouette: 'square_composed',
        shapesRequired: [
          { id: 't1', type: 'triangle_large', color: '#06b6d4', defaultRotation: 0 },
          { id: 't2', type: 'triangle_large', color: '#8b5cf6', defaultRotation: 180 }
        ],
        targetArea: { width: 160, height: 160 },
        snapTolerancePx: 25
      },
      solution: { t1: { x: 0, y: 0, rotation: 0 }, t2: { x: 0, y: 0, rotation: 180 } },
      hints: [
        { level: 1, hintText: 'Two congruent right-angled isosceles triangles can join along their hypotenuses.' },
        { level: 2, hintText: 'Rotate one triangle so its longest edge faces the opposite triangle.' },
        { level: 3, hintText: 'Align the hypotenuses together to form a complete 4-sided square.' }
      ],
      explanation: 'Two identical right triangles placed hypotenuse-to-hypotenuse form a geometric square.',
      createdAt: new Date()
    },
    {
      id: 'tq-q2-t2',
      gameSlug: 'tangram-quest',
      subject: 'creative',
      topic: 'Silhouette Representation',
      subtopic: 'Boat Silhouette Assembly',
      cognitiveSkill: 'Spatial Rotation',
      difficultyTier: 2,
      content: {
        puzzleName: 'The Ocean Clipper',
        targetSilhouette: 'boat_outline',
        shapesRequired: [
          { id: 'hull_left', type: 'triangle_medium', color: '#10b981', defaultRotation: 90 },
          { id: 'hull_right', type: 'triangle_medium', color: '#f59e0b', defaultRotation: 270 },
          { id: 'sail_tall', type: 'triangle_large', color: '#ec4899', defaultRotation: 0 }
        ],
        targetArea: { width: 220, height: 200 },
        snapTolerancePx: 30
      },
      solution: { hull_left: { rotation: 90 }, hull_right: { rotation: 270 }, sail_tall: { rotation: 0 } },
      hints: [
        { level: 1, hintText: 'The large triangle forms the vertical sail pointing upwards.' },
        { level: 2, hintText: 'The two medium triangles face each other horizontally to shape the hull.' },
        { level: 3, hintText: 'Place the sail directly centered above the joined base triangles.' }
      ],
      explanation: 'The sail uses the upright large triangle, while the hull is formed by the horizontal base triangles.',
      createdAt: new Date()
    },
    {
      id: 'tq-q1b-t1',
      gameSlug: 'tangram-quest',
      subject: 'creative',
      topic: 'Directional Alignment',
      subtopic: 'Vertical Diamond Pair',
      cognitiveSkill: 'Mental Assembly',
      difficultyTier: 1,
      content: {
        puzzleName: 'Twin Diamond',
        targetSilhouette: 'diamond_pair',
        shapesRequired: [
          { id: 'top_tri', type: 'triangle_medium', color: '#06b6d4', defaultRotation: 90 },
          { id: 'bot_tri', type: 'triangle_medium', color: '#8b5cf6', defaultRotation: 90 }
        ],
        targetArea: { width: 160, height: 160 },
        snapTolerancePx: 25
      },
      solution: { top_tri: { rotation: 0 }, bot_tri: { rotation: 180 } },
      hints: [
        { level: 1, hintText: 'Point the top piece straight up (0 deg) and the bottom piece straight down (180 deg).' },
        { level: 2, hintText: 'Rotate top_tri to 0 deg and bot_tri to 180 deg.' },
        { level: 3, hintText: 'Check the degree readout below each piece: 0° and 180°.' }
      ],
      explanation: 'Aligning opposing triangles at 0° and 180° forms a symmetric vertical diamond.',
      createdAt: new Date()
    },
    {
      id: 'tq-q1c-t1',
      gameSlug: 'tangram-quest',
      subject: 'creative',
      topic: 'Horizontal Mirror',
      subtopic: 'Wing Butterfly',
      cognitiveSkill: 'Mental Assembly',
      difficultyTier: 1,
      content: {
        puzzleName: 'Winged Kite',
        targetSilhouette: 'kite_wings',
        shapesRequired: [
          { id: 'left_wing', type: 'triangle_medium', color: '#10b981', defaultRotation: 0 },
          { id: 'right_wing', type: 'triangle_medium', color: '#f59e0b', defaultRotation: 0 }
        ],
        targetArea: { width: 160, height: 160 },
        snapTolerancePx: 25
      },
      solution: { left_wing: { rotation: 270 }, right_wing: { rotation: 90 } },
      hints: [
        { level: 1, hintText: 'Orient the two wings outward left (270 deg) and right (90 deg).' },
        { level: 2, hintText: 'Rotate left_wing 3 times (270°) and right_wing 1 time (90°).' },
        { level: 3, hintText: 'Target angles: 270° and 90°.' }
      ],
      explanation: 'Rotating pieces to 270° and 90° establishes horizontal mirror symmetry.',
      createdAt: new Date()
    },
    {
      id: 'tq-q1d-t1',
      gameSlug: 'tangram-quest',
      subject: 'creative',
      topic: 'Quarter-Turn Symmetry',
      subtopic: 'Compass Arrow',
      cognitiveSkill: 'Mental Assembly',
      difficultyTier: 1,
      content: {
        puzzleName: 'Compass Pointer',
        targetSilhouette: 'compass_pointer',
        shapesRequired: [
          { id: 'tip', type: 'triangle_large', color: '#ec4899', defaultRotation: 180 },
          { id: 'tail', type: 'triangle_small', color: '#6366f1', defaultRotation: 90 }
        ],
        targetArea: { width: 160, height: 160 },
        snapTolerancePx: 25
      },
      solution: { tip: { rotation: 0 }, tail: { rotation: 0 } },
      hints: [
        { level: 1, hintText: 'Point both arrow pieces upright in the same direction (0 deg).' },
        { level: 2, hintText: 'Rotate both pieces until their indicators show 0°.' },
        { level: 3, hintText: 'Target orientations: 0° and 0°.' }
      ],
      explanation: 'Orienting both tip and tail to 0° aligns the compass pointer due North.',
      createdAt: new Date()
    }
  ]
};
