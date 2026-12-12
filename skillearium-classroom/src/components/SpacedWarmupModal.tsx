import React, { useState } from 'react';
import { SpacedMemoryCard } from '../types';
import { SPACED_MEMORY_CARDS } from '../data/curriculum';
import { sfx, triggerConfetti, teacherSpeech } from '../utils/audio';
import { Brain, CheckCircle2, XCircle, ArrowRight, Sparkles } from 'lucide-react';

interface SpacedWarmupModalProps {
  onComplete: () => void;
}

export const SpacedWarmupModal: React.FC<SpacedWarmupModalProps> = ({ onComplete }) => {
  const [cards, setCards] = useState<SpacedMemoryCard[]>(SPACED_MEMORY_CARDS);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);

  const currentCard = cards[currentIndex];

  const handleSelect = (idx: number) => {
    if (isAnswered) return;
    sfx.playClickPop();
    setSelectedOption(idx);
    setIsAnswered(true);

    if (idx === currentCard.correctIndex) {
      sfx.playSuccessChime();
      setScore(s => s + 1);
    } else {
      sfx.playDing();
    }
  };

  const handleNext = () => {
    sfx.playClickPop();
    if (currentIndex < cards.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      triggerConfetti();
      teacherSpeech.speak("Warm-up complete! Your memory decay curve has been reset to 100% fresh.");
      onComplete();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-purple-950/50 backdrop-blur-md animate-fade-in">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border-4 border-indigo-200 relative">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-gray-100">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center text-xl">
              🧠
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                Method 6: Spaced Memory Engine
              </span>
              <h4 className="font-heading text-lg font-bold text-gray-900 mt-0.5">
                60-Second Daily Memory Warm-up
              </h4>
            </div>
          </div>
          <span className="text-xs font-mono font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-lg">
            {currentIndex + 1} / {cards.length}
          </span>
        </div>

        {/* Question Content */}
        <div className="mt-4">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold text-indigo-900">Concept: {currentCard.concept}</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 font-bold">
              Memory Decay Imminent
            </span>
          </div>
          <p className="text-sm font-semibold text-gray-800 leading-snug">
            {currentCard.question}
          </p>

          {/* Options */}
          <div className="mt-4 space-y-2">
            {currentCard.options.map((opt, i) => {
              const isSelected = selectedOption === i;
              const isCorrect = i === currentCard.correctIndex;

              let btnStyle = 'bg-slate-50 border-slate-200 text-gray-800 hover:bg-indigo-50';
              if (isAnswered) {
                if (isCorrect) {
                  btnStyle = 'bg-emerald-50 border-emerald-400 text-emerald-900 font-bold';
                } else if (isSelected) {
                  btnStyle = 'bg-rose-50 border-rose-300 text-rose-800';
                }
              }

              return (
                <button
                  key={i}
                  disabled={isAnswered}
                  onClick={() => handleSelect(i)}
                  className={`w-full text-left p-3 rounded-2xl border-2 text-xs transition flex items-center justify-between ${btnStyle}`}
                >
                  <span>{opt}</span>
                  {isAnswered && (
                    isCorrect ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : isSelected ? (
                      <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    ) : null
                  )}
                </button>
              );
            })}
          </div>

          {/* Fun Fact */}
          {isAnswered && (
            <div className="mt-3 p-3 rounded-xl bg-indigo-50 border border-indigo-100 text-xs text-indigo-950 animate-fade-in">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600 inline mr-1" />
              <strong>Deep Memory Lock:</strong> {currentCard.funFact}
            </div>
          )}

          {/* Next Button */}
          {isAnswered && (
            <button
              onClick={handleNext}
              className="mt-4 w-full bg-indigo-600 hover:bg-indigo-700 text-white font-heading font-bold text-xs py-3 px-4 rounded-xl shadow transition flex items-center justify-center gap-1.5"
            >
              <span>{currentIndex < cards.length - 1 ? 'Next Memory Card' : 'Start Today\'s Class!'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
