'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Navbar from '@/components/ui/Navbar';
import { Award, CheckCircle2, XCircle, FileText, AlertCircle } from 'lucide-react';
import { fetchApi } from '@/lib/api';

export default function StudentResultsPage() {
  const params = useParams();
  const sessionId = params.sessionId as string;

  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadResult() {
      try {
        const data = await fetchApi(`/grading/student-results/${sessionId}`);
        setResult(data);
      } catch (err: any) {
        setError(err.message || 'Results pending examiner approval.');
      } finally {
        setLoading(false);
      }
    }
    if (sessionId) loadResult();
  }, [sessionId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-300 font-mono text-sm animate-pulse">
        Loading examination results...
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
        <Navbar />
        <main className="flex-1 max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
          <AlertCircle className="h-12 w-12 text-amber-400 mx-auto" />
          <h2 className="text-xl font-bold text-white">Results Pending</h2>
          <p className="text-sm text-slate-400">{error || 'Your subjective answers are being evaluated by the examiner. Check back once results are published.'}</p>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      <Navbar />

      <main className="flex-1 max-w-5xl mx-auto px-4 py-8 space-y-8">
        {/* Score Banner */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="space-y-2 text-center md:text-left">
            <div className="inline-flex items-center space-x-1.5 bg-emerald-950 text-emerald-300 border border-emerald-800 px-3 py-1 rounded-full text-xs font-semibold">
              <Award className="h-4 w-4" />
              <span>Official Result Published</span>
            </div>
            <h1 className="text-3xl font-extrabold text-white">Performance Summary</h1>
            <p className="text-xs text-slate-400">Evaluated on {new Date(result.evaluated_at).toLocaleDateString()}</p>
          </div>

          <div className="flex items-center space-x-6 bg-slate-950 px-6 py-4 rounded-xl border border-slate-800">
            <div className="text-center">
              <div className="text-3xl font-black text-emerald-400">{result.total_score}</div>
              <div className="text-[11px] text-slate-500 font-mono">Out of {result.max_possible_score}</div>
            </div>
            <div className="h-10 w-px bg-slate-800" />
            <div className="text-center">
              <div className="text-3xl font-black text-sky-400">{result.percentage}%</div>
              <div className="text-[11px] text-slate-500 font-mono">Percentage</div>
            </div>
          </div>
        </div>

        {/* Per-Question Breakdown */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-white flex items-center space-x-2">
            <FileText className="h-5 w-5 text-sky-400" />
            <span>Question Breakdown & Examiner Feedback</span>
          </h2>

          <div className="space-y-4">
            {(result.per_question_scores || []).map((item: any, idx: number) => (
              <div key={idx} className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-300">Question {idx + 1} ({item.question_type})</span>
                  <span className="font-mono text-emerald-400 font-bold">
                    Score: {item.score_obtained} / {item.max_marks}
                  </span>
                </div>

                <p className="text-sm font-medium text-slate-100">{item.question_text}</p>

                {item.user_answer && (
                  <div className="bg-slate-950 p-3 rounded-lg text-xs font-mono text-slate-300 border border-slate-850">
                    <span className="text-slate-500 block mb-1 text-[10px]">Your Response:</span>
                    <span>{typeof item.user_answer === 'object' ? JSON.stringify(item.user_answer) : item.user_answer}</span>
                  </div>
                )}

                {item.examiner_feedback && (
                  <div className="bg-sky-950/50 border border-sky-800 p-3 rounded-lg text-xs text-sky-200">
                    <span className="font-bold text-sky-400 block mb-0.5">Examiner Feedback:</span>
                    <p>{item.examiner_feedback}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
