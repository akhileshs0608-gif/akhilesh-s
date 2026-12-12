import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, Pause, Play, HelpCircle, Sparkles, MessageCircle, Send, X, Bot } from 'lucide-react';
import { teacherSpeech, sfx, SpeechState } from '../utils/audio';
import { TEACHER_DOUBT_KB } from '../data/curriculum';

interface TeacherClaraProps {
  currentTopic: string;
  currentContext: string;
  onDoubtAsked?: (question: string) => void;
}

export const TeacherClara: React.FC<TeacherClaraProps> = ({
  currentTopic,
  currentContext,
  onDoubtAsked
}) => {
  const [speechState, setSpeechState] = useState<SpeechState>({
    isSpeaking: false,
    isPaused: false,
    activeText: ''
  });
  const [isDoubtOpen, setIsDoubtOpen] = useState(false);
  const [studentQuestion, setStudentQuestion] = useState('');
  const [teacherResponse, setTeacherResponse] = useState<string | null>(null);
  const [isAnswering, setIsAnswering] = useState(false);
  const [voiceName, setVoiceName] = useState<string>('');

  useEffect(() => {
    teacherSpeech.registerListener(setSpeechState);
    setVoiceName(teacherSpeech.getVoiceName());
  }, []);

  // Soft narration test / replay
  const handlePlayLessonNarration = () => {
    sfx.playClickPop();
    const message = `Hello learners! Welcome to ${currentTopic}. Remember, in our AI detective academy, we learn by fixing broken systems and asking great questions. If you get confused at any moment, just tap the Ask a Doubt button!`;
    teacherSpeech.speak(message);
  };

  const handlePauseResume = () => {
    sfx.playClickPop();
    if (speechState.isSpeaking) {
      teacherSpeech.pause();
    } else if (speechState.isPaused) {
      teacherSpeech.resume();
    }
  };

  const handleStop = () => {
    sfx.playClickPop();
    teacherSpeech.stop();
  };

  // Open "Ask a Doubt" Modal
  const handleOpenDoubtModal = () => {
    sfx.playDing();
    teacherSpeech.pause();
    setIsDoubtOpen(true);
    setTeacherResponse(null);
  };

  // Resolve Doubt with Kid-friendly Metaphors & Speech
  const handleAskDoubt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentQuestion.trim()) return;

    sfx.playClickPop();
    setIsAnswering(true);

    const qLower = studentQuestion.toLowerCase();
    let answer = TEACHER_DOUBT_KB['default'];

    if (qLower.includes('constraint') || qLower.includes('rule') || qLower.includes('bound')) {
      answer = TEACHER_DOUBT_KB['constraint'];
    } else if (qLower.includes('hallucinat') || qLower.includes('lie') || qLower.includes('make up') || qLower.includes('fake')) {
      answer = TEACHER_DOUBT_KB['hallucination'];
    } else if (qLower.includes('token') || qLower.includes('word') || qLower.includes('syllable')) {
      answer = TEACHER_DOUBT_KB['token'];
    } else if (qLower.includes('temp') || qLower.includes('creative')) {
      answer = TEACHER_DOUBT_KB['temperature'];
    } else {
      answer = `What an insightful doubt about "${studentQuestion}"! In ${currentTopic}, always remember: an AI is like an eager apprentice who wants to please you. When it gets confused by ${studentQuestion}, you just need to give it a step-by-step checklist of what to do first, and what NOT to do!`;
    }

    setTimeout(() => {
      setIsAnswering(false);
      setTeacherResponse(answer);
      teacherSpeech.speak(answer);
      if (onDoubtAsked) onDoubtAsked(studentQuestion);
    }, 450);
  };

  const handleCloseDoubtModal = () => {
    sfx.playClickPop();
    setIsDoubtOpen(false);
    setStudentQuestion('');
    setTeacherResponse(null);
    teacherSpeech.stop();
  };

  return (
    <>
      {/* Floating or Docked Teacher Clara Card */}
      <div className="bg-white/95 backdrop-blur-md rounded-3xl p-5 border-2 border-purple-200 shadow-xl relative overflow-hidden transition-all duration-300 hover:shadow-2xl">
        {/* Playful background decorative gradient */}
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-purple-100 rounded-full blur-2xl pointer-events-none"></div>
        <div className="absolute -bottom-10 -left-10 w-28 h-28 bg-pink-100 rounded-full blur-2xl pointer-events-none"></div>

        <div className="flex items-center gap-4 relative z-10">
          {/* Animated Avatar */}
          <div className="relative group">
            <div
              className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shadow-lg border-2 transition-all duration-300 ${
                speechState.isSpeaking
                  ? 'bg-gradient-to-tr from-purple-400 to-pink-400 border-purple-500 scale-105 animate-pulseSoft ring-4 ring-purple-200'
                  : 'bg-gradient-to-tr from-purple-100 to-indigo-100 border-purple-300'
              }`}
            >
              👩‍🏫
            </div>
            {speechState.isSpeaking && (
              <span className="absolute -bottom-1 -right-1 flex h-4 w-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500 border-2 border-white"></span>
              </span>
            )}
          </div>

          {/* Teacher Details & Live Speech Status */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-heading text-lg font-bold text-purple-950 flex items-center gap-1.5">
                Teacher Clara
                <span className="text-xs px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 font-semibold border border-purple-200">
                  AI Assistant
                </span>
              </h3>
            </div>
            <p className="text-xs text-purple-600 font-medium truncate">
              {speechState.isSpeaking ? '🔊 Speaking gently with soft voice...' : speechState.isPaused ? '⏸️ Paused' : '✨ Ready to guide you!'}
            </p>
            <div className="text-[11px] text-gray-400 flex items-center gap-1 mt-0.5">
              <span>Voice:</span>
              <span className="truncate font-mono">{voiceName || 'Soft English Female'}</span>
            </div>
          </div>

          {/* Speech Control Buttons */}
          <div className="flex items-center gap-1.5">
            {!speechState.isSpeaking && !speechState.isPaused ? (
              <button
                onClick={handlePlayLessonNarration}
                title="Listen to Clara's lesson intro"
                className="p-2 rounded-xl bg-purple-100 hover:bg-purple-200 text-purple-700 transition"
              >
                <Play className="w-4 h-4 fill-current" />
              </button>
            ) : (
              <button
                onClick={handlePauseResume}
                title={speechState.isSpeaking ? 'Pause voice' : 'Resume voice'}
                className="p-2 rounded-xl bg-purple-100 hover:bg-purple-200 text-purple-700 transition"
              >
                {speechState.isSpeaking ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>
            )}
            {(speechState.isSpeaking || speechState.isPaused) && (
              <button
                onClick={handleStop}
                title="Mute Clara"
                className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-600 transition"
              >
                <VolumeX className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Live speech bubble if speaking */}
        {speechState.isSpeaking && speechState.activeText && (
          <div className="mt-3.5 p-3 rounded-2xl bg-purple-50/90 border border-purple-200 text-purple-900 text-xs italic leading-relaxed animate-fade-in flex items-start gap-2">
            <span className="text-base select-none">💬</span>
            <div className="flex-1 font-medium">{speechState.activeText}</div>
          </div>
        )}

        {/* The Mandatory "Ask a Doubt" Button */}
        <div className="mt-4">
          <button
            onClick={handleOpenDoubtModal}
            className="w-full group bg-gradient-to-r from-sunny-500 via-amber-500 to-orange-500 hover:from-sunny-600 hover:to-orange-600 text-white font-heading font-bold text-sm py-3 px-5 rounded-2xl shadow-md hover:shadow-lg transition-all duration-200 transform active:scale-[0.98] flex items-center justify-center gap-2 border-b-4 border-amber-700"
          >
            <span className="text-xl transform group-hover:scale-125 transition-transform">✋</span>
            <span>ASK A DOUBT IN BETWEEN!</span>
            <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full uppercase tracking-wider font-sans font-bold">
              Instant Help
            </span>
          </button>
        </div>
      </div>

      {/* Interactive Doubt Resolution Modal */}
      {isDoubtOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-purple-950/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border-4 border-amber-300 relative overflow-hidden">
            {/* Header */}
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-400 to-orange-400 flex items-center justify-center text-2xl shadow-md">
                  👩‍🏫
                </div>
                <div>
                  <h4 className="font-heading text-xl font-bold text-gray-900">
                    Teacher Clara is Listening!
                  </h4>
                  <p className="text-xs text-amber-600 font-semibold">
                    Topic: {currentTopic}
                  </p>
                </div>
              </div>
              <button
                onClick={handleCloseDoubtModal}
                className="p-1.5 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Context Pill */}
            <div className="mt-3 p-2.5 bg-purple-50 rounded-xl border border-purple-100 flex items-center gap-2 text-xs text-purple-800">
              <Sparkles className="w-4 h-4 text-purple-600 shrink-0" />
              <span className="truncate font-medium">
                Context: {currentContext.slice(0, 85)}...
              </span>
            </div>

            {/* Question Input Form */}
            <form onSubmit={handleAskDoubt} className="mt-4">
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                What got you confused? Type or click an example below:
              </label>
              <textarea
                value={studentQuestion}
                onChange={(e) => setStudentQuestion(e.target.value)}
                rows={3}
                placeholder="e.g. Why did the AI invent toppings that aren't on the pizza menu?"
                className="w-full p-3.5 rounded-2xl border-2 border-purple-200 focus:border-purple-600 focus:ring-4 focus:ring-purple-100 outline-none text-sm transition resize-none text-gray-800"
              />

              {/* Quick suggestion chips */}
              <div className="flex flex-wrap gap-1.5 mt-2">
                {[
                  'What is a negative constraint?',
                  'Why does AI hallucinate?',
                  'What is a token?'
                ].map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setStudentQuestion(chip)}
                    className="text-[11px] bg-purple-100/70 hover:bg-purple-200 text-purple-800 font-medium px-2.5 py-1 rounded-lg transition"
                  >
                    💡 {chip}
                  </button>
                ))}
              </div>

              <div className="mt-4 flex gap-2">
                <button
                  type="submit"
                  disabled={!studentQuestion.trim() || isAnswering}
                  className="flex-1 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 disabled:opacity-50 text-white font-heading font-bold py-3 px-4 rounded-xl shadow-md transition flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>{isAnswering ? 'Clara is thinking...' : 'Explain to Me Clara!'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleCloseDoubtModal}
                  className="px-4 py-3 rounded-xl border border-gray-200 text-gray-600 font-bold hover:bg-gray-50 transition text-sm"
                >
                  Close
                </button>
              </div>
            </form>

            {/* Teacher's Spoken Answer Box */}
            {teacherResponse && (
              <div className="mt-4 p-4 rounded-2xl bg-amber-50 border-2 border-amber-200 text-amber-950 text-sm animate-fade-in shadow-inner">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-1.5 font-bold text-amber-800 text-xs">
                    <Volume2 className="w-4 h-4 text-amber-600 animate-bounce" />
                    Teacher Clara explains:
                  </div>
                  <span className="text-[10px] bg-amber-200/60 px-2 py-0.5 rounded-full text-amber-800 font-semibold">
                    Voice Active 🔊
                  </span>
                </div>
                <p className="leading-relaxed mt-1">{teacherResponse}</p>

                <div className="mt-3 pt-3 border-t border-amber-200/60 flex justify-end">
                  <button
                    onClick={handleCloseDoubtModal}
                    className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold py-1.5 px-4 rounded-lg shadow transition flex items-center gap-1"
                  >
                    <span>✨ Got it! Let's continue</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
