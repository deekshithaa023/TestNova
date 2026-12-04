'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/ui/Navbar';
import { FileCheck, ShieldAlert, Cpu, Eye, CheckCircle2, Save, Send } from 'lucide-react';
import { fetchApi } from '@/lib/api';

export default function ExaminerGradingPage() {
  const params = useParams();
  const examId = params.examId as string;

  const [submissions, setSubmissions] = useState<any[]>([]);
  const [selectedSessionId, setSelectedSessionId] = useState<number | null>(null);
  const [activeResult, setActiveResult] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Override score state: question_id -> score
  const [overrideScores, setOverrideScores] = useState<Record<number, number>>({});
  const [overrideFeedback, setOverrideFeedback] = useState<Record<number, string>>({});

  const loadSubmissions = async () => {
    try {
      const data = await fetchApi(`/grading/submissions/${examId}`);
      setSubmissions(data);
      if (data.length > 0 && !selectedSessionId) {
        setSelectedSessionId(data[0].session_id);
      }
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (examId) loadSubmissions();
  }, [examId]);

  const loadSessionResult = async (sessionId: number) => {
    try {
      // First trigger evaluation pipeline if result not generated
      const res = await fetchApi(`/grading/evaluate/${sessionId}`, { method: 'POST' });
      setActiveResult(res);

      // Populate editable inputs
      const initialScores: Record<number, number> = {};
      const initialFeedback: Record<number, string> = {};
      (res.per_question_scores || []).forEach((q: any) => {
        initialScores[q.question_id] = q.score_obtained;
        initialFeedback[q.question_id] = q.examiner_feedback || '';
      });
      setOverrideScores(initialScores);
      setOverrideFeedback(initialFeedback);
    } catch (err: any) {
      alert(`Evaluation error: ${err.message}`);
    }
  };

  useEffect(() => {
    if (selectedSessionId) {
      loadSessionResult(selectedSessionId);
    }
  }, [selectedSessionId]);

  const handleSaveGradeOverrides = async (publish: boolean) => {
    if (!selectedSessionId || !activeResult) return;

    const overrides = (activeResult.per_question_scores || []).map((q: any) => ({
      question_id: q.question_id,
      score_obtained: Number(overrideScores[q.question_id] ?? q.score_obtained),
      examiner_feedback: overrideFeedback[q.question_id] || null,
    }));

    try {
      const updated = await fetchApi('/grading/override-grade', {
        method: 'POST',
        body: JSON.stringify({
          session_id: selectedSessionId,
          overrides,
          publish_result: publish,
        }),
      });

      setActiveResult(updated);
      alert(publish ? 'Grades finalized and published to student!' : 'Grade overrides saved successfully.');
      loadSubmissions();
    } catch (err: any) {
      alert(`Save error: ${err.message}`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center space-x-2">
              <FileCheck className="h-6 w-6 text-emerald-400" />
              <span>Subjective Grading Portal</span>
            </h1>
            <p className="text-xs text-slate-400 mt-1">Review AI pre-scored essay answers, OCR text extractions, override marks, and review proctoring flags.</p>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12 text-slate-400 font-mono text-sm animate-pulse">Loading candidate submissions...</div>
        ) : submissions.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-12 text-center text-slate-400 space-y-2">
            <FileCheck className="h-10 w-10 mx-auto text-slate-600" />
            <p className="text-base font-semibold text-slate-300">No Student Submissions Yet</p>
            <p className="text-xs">No students have taken or submitted this exam paper yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Left Sidebar: Submissions List */}
            <div className="lg:col-span-1 space-y-3 bg-slate-900 border border-slate-800 rounded-xl p-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Student Candidates ({submissions.length})</h3>

              <div className="space-y-2">
                {submissions.map((sub) => {
                  const isSelected = sub.session_id === selectedSessionId;
                  return (
                    <div
                      key={sub.session_id}
                      onClick={() => setSelectedSessionId(sub.session_id)}
                      className={`p-3 rounded-lg border cursor-pointer transition space-y-1.5 ${
                        isSelected
                          ? 'bg-sky-950 border-sky-500 text-white shadow'
                          : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-850'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs">{sub.student_name}</span>
                        <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-bold ${
                          sub.suspicion_score >= 50 ? 'bg-red-900 text-red-300' : 'bg-emerald-900 text-emerald-300'
                        }`}>
                          Score: {sub.suspicion_score} Susp
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <span>{sub.status}</span>
                        <span className="font-mono text-emerald-400">{sub.total_score !== null ? `${sub.total_score} pts` : 'Evaluating...'}</span>
                      </div>

                      <div className="pt-1 flex justify-end">
                        <Link
                          href={`/examiner/proctor-review/${sub.session_id}`}
                          onClick={(e) => e.stopPropagation()}
                          className="text-[10px] text-sky-400 hover:underline flex items-center space-x-1"
                        >
                          <ShieldAlert className="h-3 w-3" />
                          <span>Proctor Audit Log</span>
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Main Panel: Detailed Grading & Override Workspace */}
            <div className="lg:col-span-3 space-y-6">
              {activeResult ? (
                <div className="space-y-6">
                  {/* Top Bar Summary */}
                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex items-center justify-between shadow">
                    <div>
                      <h2 className="text-lg font-bold text-white">Grading Workspace</h2>
                      <p className="text-xs text-slate-400 font-mono">
                        Calculated Total: {activeResult.total_score} / {activeResult.max_possible_score} ({activeResult.percentage}%)
                      </p>
                    </div>

                    <div className="flex items-center space-x-3">
                      <button
                        onClick={() => handleSaveGradeOverrides(false)}
                        className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs px-4 py-2 rounded-lg border border-slate-700 flex items-center space-x-1"
                      >
                        <Save className="h-3.5 w-3.5" />
                        <span>Save Draft</span>
                      </button>

                      <button
                        onClick={() => handleSaveGradeOverrides(true)}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs px-4 py-2 rounded-lg flex items-center space-x-1 shadow"
                      >
                        <Send className="h-3.5 w-3.5" />
                        <span>Finalize & Publish to Student</span>
                      </button>
                    </div>
                  </div>

                  {/* Question Cards List */}
                  <div className="space-y-4">
                    {(activeResult.per_question_scores || []).map((q: any, idx: number) => (
                      <div key={idx} className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                          <div className="flex items-center space-x-2">
                            <span className="font-bold text-xs text-slate-300">Q{idx + 1}. ({q.question_type})</span>
                            {q.is_subjective && (
                              <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-800 flex items-center space-x-1">
                                <Cpu className="h-3 w-3" />
                                <span>LLM Assisted</span>
                              </span>
                            )}
                          </div>

                          <div className="flex items-center space-x-2">
                            <span className="text-xs text-slate-400">Score Override:</span>
                            <input
                              type="number"
                              step="0.5"
                              max={q.max_marks}
                              min={0}
                              value={overrideScores[q.question_id] ?? q.score_obtained}
                              onChange={(e) => setOverrideScores({ ...overrideScores, [q.question_id]: Number(e.target.value) })}
                              className="w-20 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs text-emerald-400 font-mono font-bold text-center"
                            />
                            <span className="text-xs text-slate-500 font-mono">/ {q.max_marks}</span>
                          </div>
                        </div>

                        <p className="text-sm font-semibold text-slate-100">{q.question_text}</p>

                        {/* Student Response */}
                        <div className="space-y-2">
                          <label className="block text-xs font-semibold text-slate-400">Student Submitted Response:</label>
                          <div className="bg-slate-950 p-3 rounded-lg text-xs font-mono text-slate-200 border border-slate-850">
                            {q.user_answer ? (
                              typeof q.user_answer === 'object' ? JSON.stringify(q.user_answer) : q.user_answer
                            ) : (
                              <span className="text-slate-500 italic">No answer submitted</span>
                            )}
                          </div>
                        </div>

                        {/* OCR Image Output preview if available */}
                        {q.ocr_text && (
                          <div className="bg-slate-950 p-3 rounded-lg border border-sky-900/50 space-y-1">
                            <span className="text-xs font-semibold text-sky-400 block">OCR Image Extracted Text:</span>
                            <p className="text-xs font-mono text-slate-300">{q.ocr_text}</p>
                          </div>
                        )}

                        {/* AI Evaluation Insights */}
                        {q.ai_evaluation && (
                          <div className="bg-purple-950/40 border border-purple-900/60 p-3 rounded-lg text-xs space-y-2 text-purple-200">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-purple-300 flex items-center space-x-1">
                                <Cpu className="h-3.5 w-3.5" />
                                <span>AI First-Pass Evaluation</span>
                              </span>
                              <span className="font-mono text-purple-300 font-bold">Suggested Score: {q.ai_evaluation.score}</span>
                            </div>
                            <p className="text-purple-300/90">{q.ai_evaluation.justification}</p>
                            {q.ai_evaluation.matched_keypoints && q.ai_evaluation.matched_keypoints.length > 0 && (
                              <div className="text-[11px] text-emerald-400 font-mono">
                                Matched Key Points: {q.ai_evaluation.matched_keypoints.join(', ')}
                              </div>
                            )}
                          </div>
                        )}

                        {/* Examiner Feedback Input */}
                        <div>
                          <label className="block text-xs font-semibold text-slate-400 mb-1">Examiner Feedback / Comments:</label>
                          <input
                            type="text"
                            value={overrideFeedback[q.question_id] || ''}
                            onChange={(e) => setOverrideFeedback({ ...overrideFeedback, [q.question_id]: e.target.value })}
                            placeholder="Add constructive feedback for the candidate..."
                            className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-xs text-white"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-12 text-center text-slate-400">
                  Select a candidate submission on the left to start evaluation.
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
