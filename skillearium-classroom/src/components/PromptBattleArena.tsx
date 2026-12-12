import React, { useState } from 'react';
import { PromptBattleItem } from '../types';
import { CLASS_PROMPT_BATTLES } from '../data/curriculum';
import { sfx, triggerConfetti, teacherSpeech } from '../utils/audio';
import { ThumbsUp, MessageSquare, Plus, Sparkles, Trophy } from 'lucide-react';

export const PromptBattleArena: React.FC = () => {
  const [battles, setBattles] = useState<PromptBattleItem[]>(CLASS_PROMPT_BATTLES);
  const [newPrompt, setNewPrompt] = useState('');
  const [votedIds, setVotedIds] = useState<string[]>([]);

  const handleVote = (id: string) => {
    sfx.playClickPop();
    if (votedIds.includes(id)) return;

    setVotedIds([...votedIds, id]);
    setBattles(battles.map(b => (b.id === id ? { ...b, votes: b.votes + 1 } : b)));
    triggerConfetti();
    teacherSpeech.speak("Vote registered! Peer reviews help everyone spot creative prompt strategies.");
  };

  const handleNewSubmission = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPrompt.trim()) return;

    sfx.playClickPop();
    const submission: PromptBattleItem = {
      id: `b-${Date.now()}`,
      studentName: 'You (Detective Cadet)',
      avatar: '🌟',
      promptText: newPrompt,
      demoOutput: '🦁 Royal beast rules pride land\n👑 Young cub finds destiny\n☀️ Balance restored to savanna',
      votes: 1,
      comments: ['Just submitted by you!']
    };

    setBattles([submission, ...battles]);
    setNewPrompt('');
    sfx.playSuccessChime();
    triggerConfetti();
  };

  return (
    <div className="bg-white rounded-3xl p-6 border-2 border-purple-100 shadow-xl">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-gray-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wide bg-purple-100 text-purple-800 border border-purple-200">
              Method 5: Social Prompt Battles & Peer Reviews
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
              🏆 Class Arena
            </span>
          </div>
          <h2 className="font-heading text-2xl font-bold text-gray-900 mt-1">
            Weekly Prompt Duel: "The Lion King in 3 Lines"
          </h2>
          <p className="text-xs text-gray-600 mt-0.5">
            Challenge: Write a prompt that forces the AI to summarize the movie in 3 lines using 5 words and emojis!
          </p>
        </div>
      </div>

      {/* Submit Your Prompt Card */}
      <form onSubmit={handleNewSubmission} className="mt-4 p-4 rounded-2xl bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200">
        <label className="block text-xs font-bold uppercase tracking-wider text-purple-900 mb-1.5 flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-purple-600" />
          <span>Enter the Arena: Submit Your Prompt Strategy</span>
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={newPrompt}
            onChange={(e) => setNewPrompt(e.target.value)}
            placeholder="e.g. You are a haiku poet. Write 3 lines about Simba using emojis and 5 words each..."
            className="flex-1 p-3 rounded-xl border border-purple-200 text-xs focus:outline-none focus:border-purple-600 bg-white"
          />
          <button
            type="submit"
            disabled={!newPrompt.trim()}
            className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-heading font-bold text-xs px-4 py-3 rounded-xl shadow transition flex items-center gap-1"
          >
            <Plus className="w-4 h-4" />
            <span>Submit to Arena</span>
          </button>
        </div>
      </form>

      {/* Submissions Grid */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        {battles.map((b) => (
          <div
            key={b.id}
            className="bg-slate-50 border-2 border-slate-200 hover:border-purple-300 rounded-2xl p-4 flex flex-col justify-between transition shadow-sm"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{b.avatar}</span>
                  <span className="font-heading font-bold text-xs text-gray-900">
                    {b.studentName}
                  </span>
                </div>
                <button
                  onClick={() => handleVote(b.id)}
                  disabled={votedIds.includes(b.id)}
                  className={`flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-xl transition ${
                    votedIds.includes(b.id)
                      ? 'bg-purple-600 text-white'
                      : 'bg-white border border-slate-300 text-gray-700 hover:bg-purple-50'
                  }`}
                >
                  <ThumbsUp className="w-3.5 h-3.5" />
                  <span>{b.votes}</span>
                </button>
              </div>

              {/* Prompt */}
              <div className="p-2.5 bg-white rounded-xl border border-slate-200 text-xs font-mono text-purple-950 mb-2">
                "{b.promptText}"
              </div>

              {/* Output Preview */}
              <div className="p-2.5 bg-slate-900 text-slate-100 rounded-xl text-[11px] font-sans leading-relaxed whitespace-pre-wrap">
                {b.demoOutput}
              </div>
            </div>

            {/* Peer Comments */}
            <div className="mt-3 pt-2 border-t border-slate-200 text-[11px] text-gray-500">
              <span className="font-semibold text-gray-700">Peer Feedback: </span>
              {b.comments[0]}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
