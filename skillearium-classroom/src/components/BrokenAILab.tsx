import React, { useState } from 'react';
import { BrokenAIPuzzle, TestCase } from '../types';
import { sfx, triggerConfetti, teacherSpeech } from '../utils/audio';
import { Play, CheckCircle2, XCircle, AlertTriangle, Lightbulb, ShieldCheck, Award, ArrowRight } from 'lucide-react';

interface BrokenAILabProps {
  puzzle: BrokenAIPuzzle;
  onSuccess: (puzzleId: string, fixedPrompt: string) => void;
  onNextPuzzle?: () => void;
}

export const BrokenAILab: React.FC<BrokenAILabProps> = ({
  puzzle,
  onSuccess,
  onNextPuzzle
}) => {
  const [userPrompt, setUserPrompt] = useState(puzzle.buggyPrompt);
  const [testResults, setTestResults] = useState<Array<{
    testId: string;
    passed: boolean;
    simulatedOutput: string;
    message: string;
  }> | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [allPassed, setAllPassed] = useState(false);

  // Run the test cases against the student's prompt
  const handleRunDiagnostics = () => {
    sfx.playClickPop();
    setIsRunning(true);
    setTestResults(null);

    setTimeout(() => {
      const results = puzzle.testCases.map((tc: TestCase) => {
        const simOutput = puzzle.modelResponseSimulator(userPrompt, tc.userInput);
        const check = tc.testFn(simOutput);
        return {
          testId: tc.id,
          passed: check.passed,
          simulatedOutput: simOutput,
          message: check.message
        };
      });

      const passedCount = results.filter(r => r.passed).length;
      const completeSuccess = passedCount === puzzle.testCases.length;

      setTestResults(results);
      setIsRunning(false);
      setAllPassed(completeSuccess);

      if (completeSuccess) {
        sfx.playSuccessChime();
        triggerConfetti();
        teacherSpeech.speak(`Spectacular debugging detective! All unit tests passed! Luigi's pizza bot is now protected from crazy hallucinations.`);
        onSuccess(puzzle.id, userPrompt);
      } else {
        sfx.playDing();
        teacherSpeech.speak(`Almost there detective! Some test cases failed. Read the clues or tap Ask a Doubt to crack the case.`);
      }
    }, 600);
  };

  const handleReset = () => {
    sfx.playClickPop();
    setUserPrompt(puzzle.buggyPrompt);
    setTestResults(null);
    setAllPassed(false);
  };

  return (
    <div className="bg-white rounded-3xl p-6 border-2 border-purple-100 shadow-xl">
      {/* Title & Badge */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-gray-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wide bg-rose-100 text-rose-700 border border-rose-200">
              Method 1: Reverse Diagnostic Debugging
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
              🔍 {puzzle.difficulty}
            </span>
          </div>
          <h2 className="font-heading text-2xl font-bold text-gray-900 mt-1">
            {puzzle.title}
          </h2>
        </div>
        {allPassed && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-800 font-bold text-xs border border-emerald-300 animate-bounce">
            <Award className="w-4 h-4 text-emerald-600" />
            <span>BUG ELIMINATED! +150 XP</span>
          </div>
        )}
      </div>

      {/* Story & Crime Scene */}
      <div className="mt-4 p-4 rounded-2xl bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-100">
        <h4 className="text-xs font-bold uppercase tracking-wider text-purple-900 flex items-center gap-1.5 mb-1">
          <span>🕵️</span> The Detective Briefing:
        </h4>
        <p className="text-sm text-gray-700 leading-relaxed">
          {puzzle.story}
        </p>

        {/* Buggy sample */}
        <div className="mt-3 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-950 font-mono">
          <div className="font-bold text-rose-800 flex items-center gap-1 mb-1 font-sans">
            <AlertTriangle className="w-3.5 h-3.5" /> What went wrong:
          </div>
          <div className="whitespace-pre-wrap">{puzzle.buggyOutputSample}</div>
        </div>

        <div className="mt-2 text-xs text-purple-700 font-medium">
          <strong>Why it failed:</strong> {puzzle.whyItFailed}
        </div>
      </div>

      {/* Main Debugging Workbench */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Prompt Code Editor */}
        <div className="flex flex-col">
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-bold uppercase tracking-wider text-gray-700 flex items-center gap-1.5">
              <span>🛠️</span> Your Fixed System Prompt:
            </label>
            <button
              onClick={handleReset}
              className="text-xs text-gray-500 hover:text-gray-800 underline"
            >
              Reset to Buggy Original
            </button>
          </div>

          <div className="relative flex-1">
            <textarea
              value={userPrompt}
              onChange={(e) => setUserPrompt(e.target.value)}
              rows={8}
              className="w-full h-full p-4 font-mono text-sm rounded-2xl border-2 border-indigo-200 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 outline-none text-slate-900 bg-slate-50/70 shadow-inner"
              placeholder="Rewrite the prompt with clear rules, boundaries, and negative constraints..."
            />
          </div>

          {/* Action buttons */}
          <div className="mt-3 flex gap-2">
            <button
              onClick={handleRunDiagnostics}
              disabled={isRunning}
              className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 disabled:opacity-50 text-white font-heading font-bold text-sm py-3 px-5 rounded-2xl shadow-lg hover:shadow-xl transition flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>{isRunning ? 'Running Detective Tests...' : 'Test & Run Prompt (Unit Tests)'}</span>
            </button>
            <button
              onClick={() => {
                sfx.playClickPop();
                setShowHint(!showHint);
              }}
              className="px-3.5 py-3 rounded-2xl border-2 border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 transition text-xs font-bold flex items-center gap-1"
            >
              <Lightbulb className="w-4 h-4" />
              <span>Hint</span>
            </button>
          </div>

          {showHint && (
            <div className="mt-3 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 animate-fade-in">
              <strong>💡 Clue:</strong> {puzzle.solutionHint}
            </div>
          )}
        </div>

        {/* Right: Automated Test Cases Runner */}
        <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 flex flex-col justify-between">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center justify-between mb-3">
              <span>🧪 Automated Verification Suite ({puzzle.testCases.length} Tests)</span>
              {testResults && (
                <span className="text-xs font-mono font-bold text-indigo-700">
                  {testResults.filter(r => r.passed).length}/{puzzle.testCases.length} Passed
                </span>
              )}
            </h4>

            <div className="space-y-3">
              {puzzle.testCases.map((tc, idx) => {
                const result = testResults?.find(r => r.testId === tc.id);
                return (
                  <div
                    key={tc.id}
                    className={`p-3 rounded-xl border transition ${
                      !result
                        ? 'bg-white border-slate-200'
                        : result.passed
                        ? 'bg-emerald-50 border-emerald-300'
                        : 'bg-rose-50 border-rose-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-semibold text-xs text-slate-800">
                        Test #{idx + 1}: "{tc.userInput}"
                      </div>
                      {result && (
                        result.passed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        ) : (
                          <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                        )
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      Target: {tc.expectedCondition}
                    </div>

                    {result && (
                      <div className="mt-2 pt-2 border-t border-slate-200/60 text-xs">
                        <div className="text-[11px] font-mono text-slate-700 bg-white/70 p-2 rounded-lg border border-slate-100">
                          <strong>Bot Response:</strong> {result.simulatedOutput}
                        </div>
                        <div className={`mt-1 font-semibold ${result.passed ? 'text-emerald-700' : 'text-rose-700'}`}>
                          {result.message}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Success Banner */}
          {allPassed && (
            <div className="mt-4 p-4 rounded-2xl bg-emerald-100 border-2 border-emerald-300 text-emerald-950 animate-fade-in flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-7 h-7 text-emerald-600 shrink-0" />
                <div>
                  <h5 className="font-heading font-bold text-sm">Challenge Mastered!</h5>
                  <p className="text-xs text-emerald-800">
                    Added to your Proof-of-Work Portfolio!
                  </p>
                </div>
              </div>
              {onNextPuzzle && (
                <button
                  onClick={onNextPuzzle}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-heading font-bold text-xs py-2 px-3.5 rounded-xl shadow flex items-center gap-1"
                >
                  <span>Next Case</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
