'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/ui/Navbar';
import { CheckSquare, Plus, Clock, ShieldCheck, FileCheck, Users } from 'lucide-react';
import { fetchApi } from '@/lib/api';

export default function ExamConfigPage() {
  const [exams, setExams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  // Form state
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('Computer Science');
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [easyCount, setEasyCount] = useState(2);
  const [mediumCount, setMediumCount] = useState(2);
  const [hardCount, setHardCount] = useState(1);

  const [formError, setFormError] = useState<string | null>(null);

  const loadExams = async () => {
    try {
      const data = await fetchApi('/exams/');
      setExams(data);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExams();
  }, []);

  const handleCreateExam = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const now = new Date();
    const startWindow = now.toISOString();
    const endWindow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();

    const payload = {
      title,
      subject,
      duration_minutes: Number(durationMinutes),
      start_window: startWindow,
      end_window: endWindow,
      randomization_mode: true,
      selection_rules: {
        easy: Number(easyCount),
        medium: Number(mediumCount),
        hard: Number(hardCount),
      },
      proctoring_settings: {
        webcam_required: true,
        gaze_sensitivity: 0.5,
        max_tab_switch_warnings: 3,
        max_suspicion_score: 80.0,
      },
    };

    try {
      await fetchApi('/exams/', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setShowModal(false);
      loadExams();
    } catch (err: any) {
      setFormError(err.message || 'Failed to create exam');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      <Navbar />

      <main className="flex-1 max-w-6xl mx-auto px-4 py-8 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center space-x-2">
              <CheckSquare className="h-6 w-6 text-sky-400" />
              <span>Exam Paper & Proctor Configuration</span>
            </h1>
            <p className="text-xs text-slate-400 mt-1">Configure randomized exam parameters, scheduling windows, and AI proctoring sensitivity thresholds.</p>
          </div>

          <button
            onClick={() => setShowModal(true)}
            className="bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs px-4 py-2.5 rounded-lg transition flex items-center space-x-1.5 shadow"
          >
            <Plus className="h-4 w-4" />
            <span>Create Exam Config</span>
          </button>
        </div>

        {loading ? (
          <div className="text-center py-12 text-slate-400 font-mono text-sm animate-pulse">Loading exams...</div>
        ) : exams.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-12 text-center text-slate-400 space-y-3">
            <CheckSquare className="h-10 w-10 mx-auto text-slate-600" />
            <p className="text-base font-semibold text-slate-300">No Exam Configurations Found</p>
            <p className="text-xs">Click "Create Exam Config" to set up your first examination paper rules.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {exams.map((exam) => (
              <div key={exam.id} className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col justify-between space-y-4 shadow-lg">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase px-2.5 py-0.5 rounded bg-sky-950 text-sky-300 border border-sky-800">
                      {exam.subject}
                    </span>
                    <span className="text-xs font-mono text-slate-400">ID: #{exam.id}</span>
                  </div>

                  <h2 className="text-xl font-bold text-white">{exam.title}</h2>

                  <div className="text-xs text-slate-400 space-y-1 pt-2 border-t border-slate-800">
                    <div>Duration: {exam.duration_minutes} mins</div>
                    <div>Randomization: {exam.randomization_mode ? 'Per-Student Random Pool' : 'Standard'}</div>
                    {exam.selection_rules && (
                      <div className="font-mono text-emerald-400 text-[11px]">
                        Rules: Easy({exam.selection_rules.easy}) Medium({exam.selection_rules.medium}) Hard({exam.selection_rules.hard})
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-800 flex space-x-2">
                  <Link
                    href={`/examiner/grading/${exam.id}`}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs py-2 rounded-lg text-center flex items-center justify-center space-x-1.5 transition"
                  >
                    <FileCheck className="h-3.5 w-3.5" />
                    <span>Grading & Review Portal</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Create Exam Modal */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
              <h2 className="text-lg font-bold text-white">Create Exam Configuration</h2>

              {formError && (
                <div className="bg-red-950 border border-red-800 text-red-300 text-xs p-3 rounded-lg font-mono">
                  {formError}
                </div>
              )}

              <form onSubmit={handleCreateExam} className="space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Exam Title</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Data Structures Midterm 2026"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Subject</label>
                    <input
                      type="text"
                      required
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Duration (Minutes)</label>
                    <input
                      type="number"
                      required
                      value={durationMinutes}
                      onChange={(e) => setDurationMinutes(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white"
                    />
                  </div>
                </div>

                <div className="bg-slate-950 p-3 rounded-lg border border-slate-850 space-y-2">
                  <label className="block font-semibold text-sky-400">Paper Randomization Rules (Per Student)</label>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[11px] text-slate-400">Easy Qs</label>
                      <input
                        type="number"
                        value={easyCount}
                        onChange={(e) => setEasyCount(Number(e.target.value))}
                        className="w-full bg-slate-900 border border-slate-800 rounded p-1.5 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400">Medium Qs</label>
                      <input
                        type="number"
                        value={mediumCount}
                        onChange={(e) => setMediumCount(Number(e.target.value))}
                        className="w-full bg-slate-900 border border-slate-800 rounded p-1.5 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400">Hard Qs</label>
                      <input
                        type="number"
                        value={hardCount}
                        onChange={(e) => setHardCount(Number(e.target.value))}
                        className="w-full bg-slate-900 border border-slate-800 rounded p-1.5 text-white"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end space-x-3 pt-4 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="bg-slate-800 text-slate-300 px-4 py-2 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-sky-600 hover:bg-sky-500 text-white font-semibold px-5 py-2 rounded-lg"
                  >
                    Create Exam
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
