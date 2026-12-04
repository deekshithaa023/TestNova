'use client';

import React from 'react';
import { CheckCircle2, Bookmark, Circle } from 'lucide-react';

interface QuestionPaletteProps {
  totalQuestions: number;
  currentIndex: number;
  answersState: Record<number, any>; // question_id -> answer
  flaggedState: Record<number, boolean>; // question_id -> is_flagged
  questionIds: number[];
  onSelectQuestion: (index: number) => void;
  onToggleFlag: (questionId: number) => void;
}

export default function QuestionPalette({
  totalQuestions,
  currentIndex,
  answersState,
  flaggedState,
  questionIds,
  onSelectQuestion,
  onToggleFlag,
}: QuestionPaletteProps) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Question Navigator</h3>
        <span className="text-xs text-slate-400 font-mono">
          {Object.keys(answersState).length} / {totalQuestions} Answered
        </span>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {questionIds.map((qId, idx) => {
          const isCurrent = idx === currentIndex;
          const isAnswered = answersState[qId] !== undefined && answersState[qId] !== null && answersState[qId] !== '';
          const isFlagged = flaggedState[qId] === true;

          let btnBg = 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700';
          if (isCurrent) {
            btnBg = 'bg-sky-600 text-white border-sky-400 ring-2 ring-sky-500/50 font-bold';
          } else if (isFlagged) {
            btnBg = 'bg-amber-950 text-amber-300 border-amber-600/80 font-medium';
          } else if (isAnswered) {
            btnBg = 'bg-emerald-950 text-emerald-300 border-emerald-700 font-medium';
          }

          return (
            <button
              key={qId}
              onClick={() => onSelectQuestion(idx)}
              className={`relative h-10 rounded-lg border flex items-center justify-center text-xs transition-all ${btnBg}`}
            >
              <span>{idx + 1}</span>
              {isFlagged && <Bookmark className="absolute top-0.5 right-0.5 h-3 w-3 fill-amber-400 text-amber-400" />}
            </button>
          );
        })}
      </div>

      <div className="pt-3 border-t border-slate-800 grid grid-cols-3 gap-2 text-[11px] text-slate-400">
        <div className="flex items-center space-x-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500"></span>
          <span>Answered</span>
        </div>
        <div className="flex items-center space-x-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-500"></span>
          <span>Flagged</span>
        </div>
        <div className="flex items-center space-x-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-700"></span>
          <span>Unanswered</span>
        </div>
      </div>
    </div>
  );
}
