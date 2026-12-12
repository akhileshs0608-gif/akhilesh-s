import React, { useState } from 'react';
import { StudentProfile } from '../types';
import { sfx } from '../utils/audio';
import { Share2, Copy, Check, ExternalLink, Code2, ShieldCheck, Sparkles, Award } from 'lucide-react';

interface PortfolioViewProps {
  student: StudentProfile;
}

export const PortfolioView: React.FC<PortfolioViewProps> = ({ student }) => {
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const shareUrl = `https://academy.skillearium.ai/portfolio/@${student.name.toLowerCase().replace(/\s+/g, '-')}`;

  const handleCopyLink = () => {
    sfx.playClickPop();
    navigator.clipboard.writeText(shareUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCopyCode = (id: string, text: string) => {
    sfx.playClickPop();
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="bg-white rounded-3xl p-6 border-2 border-purple-100 shadow-xl">
      {/* Portfolio Header Banner */}
      <div className="bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 text-white rounded-2xl p-6 shadow-md relative overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-400 to-pink-500 flex items-center justify-center text-3xl shadow-lg border-2 border-white/30">
              {student.avatar}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-bold tracking-widest px-2.5 py-0.5 rounded-full bg-purple-500/30 border border-purple-400 text-purple-200">
                  Method 3: Proof-of-Work Portfolio
                </span>
                <span className="text-xs text-amber-300 font-bold flex items-center gap-1">
                  🔥 {student.streakDays} Day Habit Streak
                </span>
              </div>
              <h2 className="font-heading text-2xl font-bold mt-0.5">
                {student.name}'s Engineering Portfolio
              </h2>
              <p className="text-xs text-purple-200">
                Cohort: {student.cohort} • Verified by AI Academy
              </p>
            </div>
          </div>

          {/* Share Button */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyLink}
              className="bg-white/10 hover:bg-white/20 border border-white/30 text-white font-heading font-bold text-xs py-2.5 px-4 rounded-xl shadow transition flex items-center gap-2 backdrop-blur-sm"
            >
              {copiedLink ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
              <span>{copiedLink ? 'Link Copied!' : 'Copy Shareable URL'}</span>
            </button>
          </div>
        </div>

        {/* Shareable URL bar */}
        <div className="mt-4 pt-3 border-t border-white/15 flex items-center justify-between text-xs text-purple-200 font-mono">
          <span className="truncate">{shareUrl}</span>
          <span className="text-[11px] text-emerald-300 font-sans font-semibold">● Live Public Verified</span>
        </div>
      </div>

      {/* Badges Earned */}
      <div className="mt-6">
        <h4 className="text-xs font-bold uppercase tracking-wider text-gray-700 flex items-center gap-1.5 mb-3">
          <Award className="w-4 h-4 text-amber-500" />
          <span>Earned Competency Badges</span>
        </h4>
        <div className="flex flex-wrap gap-2">
          {student.badges.map((b, i) => (
            <span
              key={i}
              className="px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 font-bold text-xs flex items-center gap-1.5 shadow-sm"
            >
              <span>🏅</span>
              <span>{b}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Auto-compiled Artifacts */}
      <div className="mt-6">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-gray-700 flex items-center gap-1.5">
            <Code2 className="w-4 h-4 text-indigo-600" />
            <span>Built Artifacts ({student.portfolioItems.length})</span>
          </h4>
          <span className="text-xs text-gray-500">Auto-compiled from completed labs</span>
        </div>

        <div className="space-y-4">
          {student.portfolioItems.map((item) => (
            <div
              key={item.id}
              className="border-2 border-slate-100 rounded-2xl p-4 hover:border-purple-200 transition shadow-sm bg-slate-50/50"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800">
                    {item.type}
                  </span>
                  <h5 className="font-heading font-bold text-sm text-gray-900">
                    {item.title}
                  </h5>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-400 font-mono">
                  <span>{item.date}</span>
                  <button
                    onClick={() => handleCopyCode(item.id, item.codeOrPrompt)}
                    className="p-1 rounded-lg hover:bg-slate-200 text-gray-600 transition"
                    title="Copy Code"
                  >
                    {copiedId === item.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {/* Code / Prompt snippet */}
              <div className="bg-slate-900 text-slate-100 p-3 rounded-xl font-mono text-xs overflow-x-auto shadow-inner leading-relaxed">
                <pre>{item.codeOrPrompt}</pre>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
