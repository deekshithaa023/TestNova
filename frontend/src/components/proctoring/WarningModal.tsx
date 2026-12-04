'use client';

import React from 'react';
import { AlertOctagon, XCircle } from 'lucide-react';

interface WarningModalProps {
  isOpen: boolean;
  message: string;
  onAcknowledge: () => void;
}

export default function WarningModal({ isOpen, message, onAcknowledge }: WarningModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in">
      <div className="bg-slate-900 border border-red-500/50 rounded-xl max-w-md w-full p-6 text-white shadow-2xl space-y-4">
        <div className="flex items-center space-x-3 text-red-400">
          <AlertOctagon className="h-8 w-8 animate-bounce" />
          <h3 className="text-lg font-bold">Proctoring Warning</h3>
        </div>

        <p className="text-slate-300 text-sm leading-relaxed bg-red-950/40 p-3 rounded-lg border border-red-900/50 font-mono">
          {message}
        </p>

        <div className="text-xs text-slate-400 space-y-1">
          <p>• Derived proctoring signals have recorded this event.</p>
          <p>• Repeated violations will escalate your suspicion rating.</p>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            onClick={onAcknowledge}
            className="bg-red-600 hover:bg-red-500 text-white font-semibold text-sm px-5 py-2 rounded-lg transition shadow-md"
          >
            I Understand & Resume Exam
          </button>
        </div>
      </div>
    </div>
  );
}
