export interface TestCase {
  id: string;
  userInput: string;
  expectedCondition: string;
  testFn: (output: string) => { passed: boolean; message: string };
}

export interface BrokenAIPuzzle {
  id: string;
  title: string;
  category: string;
  difficulty: 'Detective Cadet' | 'Bug Hunter' | 'Master Sleuth';
  story: string;
  buggyPrompt: string;
  buggyOutputSample: string;
  whyItFailed: string;
  clues: string[];
  testCases: TestCase[];
  modelResponseSimulator: (prompt: string, input: string) => string;
  solutionHint: string;
}

export interface SocraticBoss {
  id: string;
  name: string;
  role: string;
  avatar: string;
  challengeTitle: string;
  scenario: string;
  openingStatement: string;
  questions: Array<{
    id: string;
    prompt: string;
    keyPointsExpected: string[];
    helpfulHint: string;
  }>;
}

export interface MicroTool {
  id: string;
  title: string;
  badge: string;
  tagline: string;
  description: string;
  defaultPromptTemplate: string;
  placeholderInput: string;
  sampleOutput: string;
  exportFormat: 'prompt' | 'python' | 'bookmarklet';
}

export interface PromptBattleItem {
  id: string;
  studentName: string;
  avatar: string;
  promptText: string;
  demoOutput: string;
  votes: number;
  comments: string[];
}

export interface SpacedMemoryCard {
  id: string;
  concept: string;
  decayLevel: 'Due Now' | 'Fresh' | 'Mastered';
  question: string;
  options: string[];
  correctIndex: number;
  funFact: string;
}

export interface StudentProfile {
  id: string;
  name: string;
  avatar: string;
  cohort: string;
  streakDays: number;
  badges: string[];
  solvedPuzzles: string[];
  bossesDefeated: string[];
  portfolioItems: Array<{
    id: string;
    title: string;
    type: 'Prompt Weapon' | 'Micro Tool' | 'Boss Defeat';
    codeOrPrompt: string;
    date: string;
  }>;
  recentDoubts: Array<{
    question: string;
    context: string;
    timestamp: string;
  }>;
}
