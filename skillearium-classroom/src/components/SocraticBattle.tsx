import React, { useState } from 'react';
import { SocraticBoss } from '../types';
import { sfx, triggerConfetti, teacherSpeech } from '../utils/audio';
import { Swords, ShieldAlert, Award, Send, CheckCircle2, RefreshCw } from 'lucide-react';

interface SocraticBattleProps {
  boss: SocraticBoss;
  onVictory: (bossId: string) => void;
}

interface Message {
  sender: 'boss' | 'student';
  text: string;
}

export const SocraticBattle: React.FC<SocraticBattleProps> = ({
  boss,
  onVictory
}) => {
  const [messages, setMessages] = useState<Message[]>([
    { sender: 'boss', text: boss.openingStatement },
    { sender: 'boss', text: boss.questions[0].prompt }
  ]);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [studentInput, setStudentInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [isVictorious, setIsVictorious] = useState(false);
  const [rubricScore, setRubricScore] = useState<number | null>(null);

  const handleSendResponse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentInput.trim() || isThinking || isVictorious) return;

    sfx.playClickPop();
    const userText = studentInput;
    setStudentInput('');

    // Append student answer
    const newMessages: Message[] = [...messages, { sender: 'student', text: userText }];
    setMessages(newMessages);
    setIsThinking(true);

    setTimeout(() => {
      const currentQ = boss.questions[currentQIndex];
      const lower = userText.toLowerCase();

      // Check how many expected concepts were mentioned
      const matched = currentQ.keyPointsExpected.filter(kw => lower.includes(kw));
      const scoreRatio = matched.length / Math.max(1, currentQ.keyPointsExpected.length);

      let bossReply = '';
      if (currentQIndex === 0) {
        if (scoreRatio >= 0.35 || lower.length > 25) {
          bossReply = `Impressive explanation! You correctly noted that the AI doesn't have a human consciousness and simply predicts token probabilities. Now for the tougher challenge: ${boss.questions[1].prompt}`;
          setCurrentQIndex(1);
          teacherSpeech.speak("Great point! You convinced the Chief Architect on round one.");
        } else {
          bossReply = `Hmm, that answer is a bit shallow. Remember, does an LLM actually know what truth is, or is it calculating statistics on tokens? Try elaborating with more technical precision!`;
          teacherSpeech.speak("Remember: think about how tokens and probability work!");
        }
        setMessages([...newMessages, { sender: 'boss', text: bossReply }]);
      } else {
        // Final question
        if (scoreRatio >= 0.3 || lower.length > 30) {
          bossReply = `Outstanding defense! You've demonstrated true understanding of prompt priority and why system instructions prevent jailbreaks. You have officially PASSED this Boss Battle!`;
          setIsVictorious(true);
          setRubricScore(95);
          sfx.playCelebrationFanfare();
          triggerConfetti();
          teacherSpeech.speak("Victory! You defended your architecture with rock-solid logic!");
          onVictory(boss.id);
        } else {
          bossReply = `Almost, but you didn't quite address how the System Prompt acts as the ultimate guardrail against persona attacks. Reflect on that and give me one more response!`;
        }
        setMessages([...newMessages, { sender: 'boss', text: bossReply }]);
      }

      setIsThinking(false);
    }, 800);
  };

  const handleRestart = () => {
    sfx.playClickPop();
    setMessages([
      { sender: 'boss', text: boss.openingStatement },
      { sender: 'boss', text: boss.questions[0].prompt }
    ]);
    setCurrentQIndex(0);
    setIsVictorious(false);
    setRubricScore(null);
  };

  return (
    <div className="bg-white rounded-3xl p-6 border-2 border-indigo-100 shadow-xl">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-gray-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wide bg-indigo-100 text-indigo-700 border border-indigo-200">
              Method 2: Socratic Simulator ("Boss Battle")
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-100 text-purple-800">
              ⚔️ Boss Encounter
            </span>
          </div>
          <h2 className="font-heading text-2xl font-bold text-gray-900 mt-1 flex items-center gap-2">
            <span>{boss.avatar}</span>
            <span>{boss.name} — {boss.role}</span>
          </h2>
          <p className="text-xs text-gray-600 mt-0.5">{boss.scenario}</p>
        </div>

        {isVictorious && (
          <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-amber-100 text-amber-900 font-bold text-sm border-2 border-amber-300 animate-pulseSoft">
            <Award className="w-5 h-5 text-amber-600" />
            <span>BOSS DEFEATED (Score: {rubricScore}%)</span>
          </div>
        )}
      </div>

      {/* Battle Chat Room */}
      <div className="mt-4 bg-slate-900 rounded-2xl p-4 h-[380px] overflow-y-auto flex flex-col gap-3 shadow-inner border border-slate-800">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`flex items-start gap-3 max-w-[85%] ${
              m.sender === 'student' ? 'ml-auto flex-row-reverse' : ''
            }`}
          >
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-base shadow ${
                m.sender === 'boss' ? 'bg-indigo-600 text-white' : 'bg-amber-500 text-white'
              }`}
            >
              {m.sender === 'boss' ? boss.avatar : '🎓'}
            </div>
            <div
              className={`p-3.5 rounded-2xl text-xs leading-relaxed ${
                m.sender === 'boss'
                  ? 'bg-slate-800 text-slate-100 border border-slate-700 rounded-tl-none'
                  : 'bg-indigo-600 text-white rounded-tr-none font-medium'
              }`}
            >
              <div className="text-[10px] uppercase font-bold opacity-75 mb-1">
                {m.sender === 'boss' ? boss.name : 'You (Student)'}
              </div>
              <div className="whitespace-pre-wrap">{m.text}</div>
            </div>
          </div>
        ))}

        {isThinking && (
          <div className="flex items-center gap-2 text-xs text-slate-400 p-2 italic">
            <span className="w-2 h-2 rounded-full bg-indigo-400 animate-ping"></span>
            {boss.name} is formulating a tough follow-up question...
          </div>
        )}
      </div>

      {/* Input bar */}
      <form onSubmit={handleSendResponse} className="mt-4 flex gap-2">
        <input
          type="text"
          value={studentInput}
          onChange={(e) => setStudentInput(e.target.value)}
          disabled={isThinking || isVictorious}
          placeholder={
            isVictorious
              ? 'Boss battle defeated! Review your victory or restart.'
              : 'Defend your thinking using logic, tokens, and guardrails...'
          }
          className="flex-1 p-3.5 rounded-2xl border-2 border-indigo-200 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 outline-none text-sm text-gray-800 disabled:bg-gray-100"
        />
        <button
          type="submit"
          disabled={!studentInput.trim() || isThinking || isVictorious}
          className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white font-heading font-bold px-6 py-3.5 rounded-2xl shadow transition flex items-center gap-2"
        >
          <Send className="w-4 h-4" />
          <span>Defend</span>
        </button>

        {isVictorious && (
          <button
            type="button"
            onClick={handleRestart}
            className="p-3.5 rounded-2xl border border-gray-300 hover:bg-gray-100 text-gray-700 transition"
            title="Restart Battle"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        )}
      </form>
    </div>
  );
};
