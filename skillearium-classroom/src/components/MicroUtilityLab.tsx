import React, { useState } from 'react';
import { MicroTool } from '../types';
import { sfx, triggerConfetti, teacherSpeech } from '../utils/audio';
import { Sparkles, Copy, Check, Play, ArrowUpRight, Zap } from 'lucide-react';

interface MicroUtilityLabProps {
  tool: MicroTool;
  onAddPortfolio: (title: string, prompt: string) => void;
}

export const MicroUtilityLab: React.FC<MicroUtilityLabProps> = ({
  tool,
  onAddPortfolio
}) => {
  const [userInput, setUserInput] = useState(tool.placeholderInput);
  const [output, setOutput] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [savedToPortfolio, setSavedToPortfolio] = useState(false);

  const handleRunTool = () => {
    sfx.playClickPop();
    setIsGenerating(true);
    setOutput(null);

    setTimeout(() => {
      setIsGenerating(false);
      setOutput(tool.sampleOutput);
      sfx.playSuccessChime();
      teacherSpeech.speak("Here is your practical daily utility output! You can copy and use this right away today.");
    }, 500);
  };

  const handleCopyPrompt = () => {
    sfx.playClickPop();
    const finalPrompt = tool.defaultPromptTemplate.replace('[PASTE_YOUR_HOMEWORK_TOPIC_HERE]', userInput).replace('[MY_REASON_AND_DETAILS]', userInput);
    navigator.clipboard.writeText(finalPrompt);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 2000);
  };

  const handleSaveToPortfolio = () => {
    sfx.playClickPop();
    triggerConfetti();
    const finalPrompt = tool.defaultPromptTemplate.replace('[PASTE_YOUR_HOMEWORK_TOPIC_HERE]', userInput).replace('[MY_REASON_AND_DETAILS]', userInput);
    onAddPortfolio(tool.title, finalPrompt);
    setSavedToPortfolio(true);
  };

  return (
    <div className="bg-white rounded-3xl p-6 border-2 border-emerald-100 shadow-xl">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-gray-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wide bg-emerald-100 text-emerald-800 border border-emerald-200">
              Method 4: Learn → Use Today (Micro-Utility)
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
              ⚡ Daily Habit
            </span>
          </div>
          <h2 className="font-heading text-2xl font-bold text-gray-900 mt-1">
            {tool.title}
          </h2>
          <p className="text-xs text-gray-600 mt-0.5">{tool.tagline}</p>
        </div>

        <button
          onClick={handleCopyPrompt}
          className="bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 font-heading font-bold text-xs py-2 px-3.5 rounded-xl transition flex items-center gap-1.5 shadow-sm"
        >
          {copiedPrompt ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
          <span>{copiedPrompt ? 'Copied to Clipboard!' : 'Copy Prompt Template'}</span>
        </button>
      </div>

      {/* Main interactive testing playground */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Input Form */}
        <div className="flex flex-col justify-between">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-2">
              Step 1: Test with your own real-life topic or homework today:
            </label>
            <textarea
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              rows={4}
              className="w-full p-4 rounded-2xl border-2 border-emerald-200 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-100 outline-none text-sm text-gray-800 shadow-inner"
              placeholder="e.g. Photosynthesis, fractions, or an email to my football coach..."
            />

            <div className="mt-3 p-3 bg-emerald-50 rounded-xl border border-emerald-100 text-xs text-emerald-900">
              <Zap className="w-3.5 h-3.5 text-emerald-600 inline mr-1" />
              <strong>Why this works:</strong> You leave every single class with a real tool you can use right away on your phone or computer.
            </div>
          </div>

          <div className="mt-4 flex gap-2">
            <button
              onClick={handleRunTool}
              disabled={isGenerating || !userInput.trim()}
              className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 disabled:opacity-50 text-white font-heading font-bold text-sm py-3 px-5 rounded-2xl shadow-lg transition flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>{isGenerating ? 'Generating Utility...' : 'Run Micro-Utility Live'}</span>
            </button>
            <button
              onClick={handleSaveToPortfolio}
              disabled={savedToPortfolio}
              className="bg-purple-100 hover:bg-purple-200 text-purple-800 font-heading font-bold text-xs py-3 px-4 rounded-2xl transition"
            >
              {savedToPortfolio ? '✓ Saved to Portfolio' : '+ Add to Portfolio'}
            </button>
          </div>
        </div>

        {/* Right: Live Output Screen */}
        <div className="bg-slate-900 rounded-2xl p-4 text-slate-100 border border-slate-800 shadow-inner flex flex-col justify-between min-h-[250px]">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-slate-800 text-xs text-slate-400">
              <span className="font-mono">Output Preview</span>
              <span className="text-emerald-400 font-bold">Ready to Use</span>
            </div>

            {output ? (
              <div className="mt-3 text-xs leading-relaxed whitespace-pre-wrap font-sans text-slate-200 animate-fade-in">
                {output}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-40 text-slate-500 text-xs text-center">
                <Sparkles className="w-8 h-8 text-slate-600 mb-2" />
                <span>Click "Run Micro-Utility Live" to test with your input!</span>
              </div>
            )}
          </div>

          {output && (
            <div className="pt-3 border-t border-slate-800 flex justify-end">
              <button
                onClick={() => {
                  sfx.playClickPop();
                  navigator.clipboard.writeText(output);
                }}
                className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-lg transition flex items-center gap-1 font-mono"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Output</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
