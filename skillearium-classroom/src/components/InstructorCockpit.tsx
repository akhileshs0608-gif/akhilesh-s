import React from 'react';
import { StudentProfile } from '../types';
import { sfx, teacherSpeech } from '../utils/audio';
import { Users, Hand, Award, BookOpen, Volume2, CheckCircle2, Clock } from 'lucide-react';

interface InstructorCockpitProps {
  students: StudentProfile[];
  recentDoubts: Array<{ studentName: string; question: string; time: string }>;
}

export const InstructorCockpit: React.FC<InstructorCockpitProps> = ({
  students,
  recentDoubts
}) => {
  const handleBroadcast = () => {
    sfx.playClickPop();
    teacherSpeech.speak("Attention young engineers! Instructor Clara has released the new prompt battle challenge in the arena. Check it out now!");
  };

  return (
    <div className="bg-white rounded-3xl p-6 border-2 border-indigo-100 shadow-xl">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-gray-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wide bg-indigo-100 text-indigo-800 border border-indigo-200">
              Instructor Cockpit (Small Class: 8 Students)
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
              ● Live Class Active
            </span>
          </div>
          <h2 className="font-heading text-2xl font-bold text-gray-900 mt-1">
            Teacher Diagnostic Dashboard
          </h2>
          <p className="text-xs text-gray-600 mt-0.5">
            Monitor real-time doubts, code submissions, and reverse-debugging mastery.
          </p>
        </div>

        <button
          onClick={handleBroadcast}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-heading font-bold text-xs py-2 px-4 rounded-xl shadow transition flex items-center gap-1.5"
        >
          <Volume2 className="w-4 h-4" />
          <span>Broadcast Voice to Class</span>
        </button>
      </div>

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Live Doubts / Raised Hands */}
        <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-amber-900 flex items-center gap-1.5 mb-3">
            <Hand className="w-4 h-4 text-amber-600" />
            <span>Real-time Doubts Raised ({recentDoubts.length})</span>
          </h4>
          <div className="space-y-2.5 max-h-[300px] overflow-y-auto">
            {recentDoubts.map((d, i) => (
              <div key={i} className="p-3 bg-white rounded-xl border border-amber-200 shadow-sm text-xs">
                <div className="flex items-center justify-between font-bold text-gray-800 mb-1">
                  <span>{d.studentName}</span>
                  <span className="text-[10px] text-gray-400 font-mono flex items-center gap-0.5">
                    <Clock className="w-3 h-3" /> {d.time}
                  </span>
                </div>
                <p className="text-gray-600 leading-relaxed italic">"{d.question}"</p>
                <div className="mt-1 text-[10px] text-emerald-600 font-semibold">
                  ✓ Teacher Clara answered with analogy
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right 2 cols: Student Progress Heatmap */}
        <div className="lg:col-span-2 bg-slate-50 border border-slate-200 rounded-2xl p-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center justify-between mb-3">
            <span className="flex items-center gap-1.5">
              <Users className="w-4 h-4 text-indigo-600" />
              <span>Small Class Cohort Roster</span>
            </span>
            <span className="text-xs text-slate-500 font-normal">8 / 8 Active</span>
          </h4>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 uppercase tracking-wider font-mono text-[10px]">
                  <th className="pb-2">Student</th>
                  <th className="pb-2">Fix Broken AI</th>
                  <th className="pb-2">Boss Defeated</th>
                  <th className="pb-2">Daily Utility</th>
                  <th className="pb-2">Portfolio</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((st) => (
                  <tr key={st.id} className="hover:bg-white/60 transition">
                    <td className="py-2.5 font-bold text-slate-800 flex items-center gap-1.5">
                      <span>{st.avatar}</span>
                      <span>{st.name}</span>
                    </td>
                    <td className="py-2.5">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold text-[10px] flex items-center gap-1 w-max">
                        <CheckCircle2 className="w-3 h-3" /> Solved
                      </span>
                    </td>
                    <td className="py-2.5">
                      <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 font-semibold text-[10px] flex items-center gap-1 w-max">
                        <Award className="w-3 h-3" /> Passed
                      </span>
                    </td>
                    <td className="py-2.5 text-slate-600 font-medium">
                      Built (Homework Explainer)
                    </td>
                    <td className="py-2.5">
                      <a
                        href="#"
                        onClick={(e) => e.preventDefault()}
                        className="text-purple-600 hover:text-purple-800 font-bold underline text-[11px]"
                      >
                        @{st.name.toLowerCase().split(' ')[0]}
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
