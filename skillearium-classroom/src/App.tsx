import React, { useState } from 'react';
import { BROKEN_AI_PUZZLES, SOCRATIC_BOSS_BATTLES, DAILY_MICRO_UTILITIES } from './data/curriculum';
import { StudentProfile } from './types';
import { TeacherClara } from './components/TeacherClara';
import { BrokenAILab } from './components/BrokenAILab';
import { SocraticBattle } from './components/SocraticBattle';
import { PortfolioView } from './components/PortfolioView';
import { MicroUtilityLab } from './components/MicroUtilityLab';
import { PromptBattleArena } from './components/PromptBattleArena';
import { SpacedWarmupModal } from './components/SpacedWarmupModal';
import { InstructorCockpit } from './components/InstructorCockpit';
import { sfx, teacherSpeech } from './utils/audio';
import { Sparkles, Brain, Shield, Award, Users, Flame, BookOpen, Layers } from 'lucide-react';

const INITIAL_STUDENT: StudentProfile = {
  id: 'st-1',
  name: 'Aarav Chen',
  avatar: '🚀',
  cohort: 'Junior AI Engineers - Cohort 4',
  streakDays: 6,
  badges: ['Hallucination Slayer', 'Token Master', 'Socratic Defense Victor', 'Community Prompt Champion'],
  solvedPuzzles: ['pizza-bot-disaster'],
  bossesDefeated: [],
  portfolioItems: [
    {
      id: 'p-1',
      title: 'Negative Constraint Pizza Bot Prompt',
      type: 'Prompt Weapon',
      codeOrPrompt: `You are Luigi's Pizza Bot. Only accept orders for [cheese, pepperoni, mushrooms, olives]. Politely decline all other toppings and ask for a valid quantity.`,
      date: 'Today'
    },
    {
      id: 'p-2',
      title: '5-Year-Old Homework Explainer Tool',
      type: 'Micro Tool',
      codeOrPrompt: `Explain [TOPIC] like a superhero cartoon with 3 bullet takeaways and a quick interactive test quiz.`,
      date: 'Yesterday'
    }
  ],
  recentDoubts: []
};

const COHORT_STUDENTS: StudentProfile[] = [
  INITIAL_STUDENT,
  {
    id: 'st-2',
    name: 'Maya Patel',
    avatar: '🎨',
    cohort: 'Junior AI Engineers - Cohort 4',
    streakDays: 8,
    badges: ['Prompt Artist', 'Bug Hunter'],
    solvedPuzzles: ['pizza-bot-disaster'],
    bossesDefeated: ['boss-chief-byte'],
    portfolioItems: [],
    recentDoubts: []
  },
  {
    id: 'st-3',
    name: 'Leo Rodriguez',
    avatar: '⚡',
    cohort: 'Junior AI Engineers - Cohort 4',
    streakDays: 4,
    badges: ['Logic Defender'],
    solvedPuzzles: ['pizza-bot-disaster'],
    bossesDefeated: [],
    portfolioItems: [],
    recentDoubts: []
  },
  {
    id: 'st-4',
    name: 'Sophia Kim',
    avatar: '🐱',
    cohort: 'Junior AI Engineers - Cohort 4',
    streakDays: 7,
    badges: ['Token Master'],
    solvedPuzzles: ['pizza-bot-disaster'],
    bossesDefeated: ['boss-chief-byte'],
    portfolioItems: [],
    recentDoubts: []
  }
];

export function App() {
  const [activeTab, setActiveTab] = useState<'fix-ai' | 'socratic' | 'portfolio' | 'micro-tool' | 'battle' | 'instructor'>('fix-ai');
  const [student, setStudent] = useState<StudentProfile>(INITIAL_STUDENT);
  const [puzzleIndex, setPuzzleIndex] = useState(0);
  const [showSpacedWarmup, setShowSpacedWarmup] = useState(false);
  const [recentDoubts, setRecentDoubts] = useState<Array<{ studentName: string; question: string; time: string }>>([
    {
      studentName: 'Aarav Chen',
      question: 'What is a negative constraint in a prompt?',
      time: '10 mins ago'
    },
    {
      studentName: 'Maya Patel',
      question: 'Why did the AI say glitter belongs on a pizza?',
      time: '18 mins ago'
    }
  ]);

  const activePuzzle = BROKEN_AI_PUZZLES[puzzleIndex % BROKEN_AI_PUZZLES.length];
  const activeBoss = SOCRATIC_BOSS_BATTLES[0];
  const activeMicroTool = DAILY_MICRO_UTILITIES[0];

  const handleTabChange = (tab: typeof activeTab) => {
    sfx.playClickPop();
    setActiveTab(tab);
  };

  const handlePuzzleSuccess = (puzzleId: string, fixedPrompt: string) => {
    // Add to portfolio
    const newItem = {
      id: `p-${Date.now()}`,
      title: `Fixed: ${activePuzzle.title}`,
      type: 'Prompt Weapon' as const,
      codeOrPrompt: fixedPrompt,
      date: 'Just now'
    };
    setStudent(prev => ({
      ...prev,
      portfolioItems: [newItem, ...prev.portfolioItems],
      solvedPuzzles: Array.from(new Set([...prev.solvedPuzzles, puzzleId]))
    }));
  };

  const handleBossVictory = (bossId: string) => {
    const newItem = {
      id: `b-${Date.now()}`,
      title: `Defeated ${activeBoss.name} in Socratic Battle`,
      type: 'Boss Defeat' as const,
      codeOrPrompt: `Defended reasoning on LLM next-token probability and System Prompt guardrails against jailbreak personas.`,
      date: 'Just now'
    };
    setStudent(prev => ({
      ...prev,
      portfolioItems: [newItem, ...prev.portfolioItems],
      bossesDefeated: Array.from(new Set([...prev.bossesDefeated, bossId]))
    }));
  };

  const handleAddMicroToolPortfolio = (title: string, prompt: string) => {
    const newItem = {
      id: `m-${Date.now()}`,
      title: title,
      type: 'Micro Tool' as const,
      codeOrPrompt: prompt,
      date: 'Just now'
    };
    setStudent(prev => ({
      ...prev,
      portfolioItems: [newItem, ...prev.portfolioItems]
    }));
  };

  const handleDoubtAsked = (question: string) => {
    setRecentDoubts(prev => [
      {
        studentName: student.name,
        question,
        time: 'Just now'
      },
      ...prev
    ]);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Navigation */}
      <header className="bg-white/90 backdrop-blur-md border-b-2 border-purple-100 sticky top-0 z-40 px-4 py-3 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-pink-500 flex items-center justify-center text-2xl shadow-md text-white">
              🎓
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-heading text-xl font-bold bg-gradient-to-r from-purple-800 to-indigo-800 bg-clip-text text-transparent">
                  Skillearium Kids AI
                </h1>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-700">
                  Small Class Studio
                </span>
              </div>
              <p className="text-[11px] text-gray-500">
                Reverse Debugging • Socratic Battles • Proof-of-Work
              </p>
            </div>
          </div>

          {/* Student Status & 60s Memory Warmup Trigger */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                sfx.playClickPop();
                setShowSpacedWarmup(true);
              }}
              className="bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 font-bold text-xs py-2 px-3 rounded-xl transition flex items-center gap-1.5 shadow-sm"
            >
              <Brain className="w-4 h-4 text-indigo-600 animate-pulse" />
              <span>60s Memory Warm-up</span>
              <span className="w-2 h-2 rounded-full bg-rose-500"></span>
            </button>

            <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-xl border border-slate-200">
              <span className="text-xl">{student.avatar}</span>
              <div className="text-left hidden sm:block">
                <div className="text-xs font-bold text-gray-800 leading-none">{student.name}</div>
                <div className="text-[10px] text-amber-600 font-bold flex items-center gap-0.5">
                  <Flame className="w-3 h-3 fill-current" /> {student.streakDays} Day Streak
                </div>
              </div>
            </div>

            <button
              onClick={() => handleTabChange(activeTab === 'instructor' ? 'fix-ai' : 'instructor')}
              className={`text-xs font-heading font-bold py-2 px-3 rounded-xl transition flex items-center gap-1.5 ${
                activeTab === 'instructor'
                  ? 'bg-purple-700 text-white'
                  : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>{activeTab === 'instructor' ? 'Student View' : 'Teacher View'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto w-full p-4 md:p-6 flex-1 flex flex-col gap-6">
        {/* Assistant Teacher Clara Row */}
        <section>
          <TeacherClara
            currentTopic={
              activeTab === 'fix-ai'
                ? activePuzzle.title
                : activeTab === 'socratic'
                ? activeBoss.challengeTitle
                : activeTab === 'portfolio'
                ? 'Your Engineering Portfolio'
                : activeTab === 'micro-tool'
                ? activeMicroTool.title
                : 'Prompt Battle Arena'
            }
            currentContext={
              activeTab === 'fix-ai'
                ? activePuzzle.story
                : activeTab === 'socratic'
                ? activeBoss.scenario
                : 'Reviewing verified student artifacts'
            }
            onDoubtAsked={handleDoubtAsked}
          />
        </section>

        {/* Tab Navigation for Methods */}
        {activeTab !== 'instructor' && (
          <nav className="flex flex-wrap items-center gap-2 border-b border-purple-100 pb-2">
            {[
              { id: 'fix-ai', label: '1. Fix the Broken AI', icon: '🕵️' },
              { id: 'socratic', label: '2. Socratic Boss Battle', icon: '⚔️' },
              { id: 'portfolio', label: '3. Proof-of-Work Portfolio', icon: '🚀' },
              { id: 'micro-tool', label: '4. Learn → Use Today', icon: '⚡' },
              { id: 'battle', label: '5. Social Prompt Arena', icon: '🏆' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.id as typeof activeTab)}
                className={`flex items-center gap-1.5 py-2.5 px-4 rounded-2xl text-xs font-heading font-bold transition-all shadow-sm ${
                  activeTab === tab.id
                    ? 'bg-purple-600 text-white shadow-purple-200'
                    : 'bg-white text-gray-700 hover:bg-purple-50 border border-gray-200'
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        )}

        {/* Active View Container */}
        <section className="flex-1">
          {activeTab === 'fix-ai' && (
            <BrokenAILab
              puzzle={activePuzzle}
              onSuccess={handlePuzzleSuccess}
              onNextPuzzle={() => {
                sfx.playClickPop();
                setPuzzleIndex(i => i + 1);
              }}
            />
          )}

          {activeTab === 'socratic' && (
            <SocraticBattle
              boss={activeBoss}
              onVictory={handleBossVictory}
            />
          )}

          {activeTab === 'portfolio' && (
            <PortfolioView student={student} />
          )}

          {activeTab === 'micro-tool' && (
            <MicroUtilityLab
              tool={activeMicroTool}
              onAddPortfolio={handleAddMicroToolPortfolio}
            />
          )}

          {activeTab === 'battle' && (
            <PromptBattleArena />
          )}

          {activeTab === 'instructor' && (
            <InstructorCockpit
              students={COHORT_STUDENTS}
              recentDoubts={recentDoubts}
            />
          )}
        </section>
      </main>

      {/* 60-Second Spaced Repetition Warmup Modal */}
      {showSpacedWarmup && (
        <SpacedWarmupModal onComplete={() => setShowSpacedWarmup(false)} />
      )}
    </div>
  );
}
