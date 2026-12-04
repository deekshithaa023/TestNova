'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import SecureExamContainer from '@/components/exam/SecureExamContainer';
import Timer from '@/components/exam/Timer';
import QuestionPalette from '@/components/exam/QuestionPalette';
import ImageUploader from '@/components/exam/ImageUploader';
import ProctorWidget from '@/components/proctoring/ProctorWidget';
import WarningModal from '@/components/proctoring/WarningModal';
import { fetchApi } from '@/lib/api';
import { ShieldCheck, ChevronLeft, ChevronRight, Bookmark, Send, AlertCircle } from 'lucide-react';

export default function ExamSessionPage() {
  const params = useParams();
  const router = useRouter();
  const token = params.token as string;

  const [paper, setPaper] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Question answers state: question_id -> value
  const [answersState, setAnswersState] = useState<Record<number, any>>({});
  const [flaggedState, setFlaggedState] = useState<Record<number, boolean>>({});

  // Proctor Warning Modal state
  const [warningMessage, setWarningMessage] = useState<string | null>(null);
  const [isWarningOpen, setIsWarningOpen] = useState(false);

  useEffect(() => {
    async function loadPaper() {
      try {
        const data = await fetchApi(`/sessions/${token}/paper`);
        setPaper(data);
      } catch (err: any) {
        alert(`Error loading exam paper: ${err.message}`);
        router.push('/student/exams');
      } finally {
        setLoading(false);
      }
    }
    if (token) loadPaper();
  }, [token, router]);

  const handleProctorWarning = useCallback((msg: string) => {
    setWarningMessage(msg);
    setIsWarningOpen(true);
  }, []);

  const handleSuspicionUpdate = useCallback((score: number) => {
    if (score >= 85) {
      handleProctorWarning(`Critical Suspicion Threshold Exceeded (${score}/100)! Please maintain focus on the screen.`);
    }
  }, [handleProctorWarning]);

  const saveCurrentAnswer = async (qId: number, answerVal: any) => {
    const currentQ = paper?.questions[currentIndex]?.question;
    if (!currentQ) return;

    setAnswersState((prev) => ({ ...prev, [qId]: answerVal }));

    const payload: any = { question_id: qId };
    if (currentQ.question_type === 'MCQ' || currentQ.question_type === 'multi_select') {
      payload.selected_option_ids = Array.isArray(answerVal) ? answerVal : [answerVal];
    } else {
      payload.text_answer = typeof answerVal === 'string' ? answerVal : '';
    }

    try {
      await fetchApi(`/sessions/${token}/answer`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    } catch (err) {
      console.error('Failed to auto-save answer:', err);
    }
  };

  const handleSubmitExam = async () => {
    if (!confirm('Are you sure you want to submit your examination now?')) return;
    try {
      await fetchApi(`/sessions/${token}/submit`, { method: 'POST' });
      alert('Examination submitted successfully!');
      router.push('/student/exams');
    } catch (err: any) {
      alert(`Submission error: ${err.message}`);
    }
  };

  const handleAutoSubmitTimeout = useCallback(async () => {
    alert('Exam duration expired! Automatically submitting paper.');
    try {
      await fetchApi(`/sessions/${token}/submit`, { method: 'POST' });
    } catch (e) {}
    router.push('/student/exams');
  }, [token, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-300 font-mono text-sm animate-pulse">
        Initializing Secure Exam Session & Loading Paper...
      </div>
    );
  }

  if (!paper || !paper.questions || paper.questions.length === 0) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-slate-300 p-4 space-y-4">
        <AlertCircle className="h-10 w-10 text-amber-400" />
        <p className="text-base font-semibold">No questions found in this exam paper.</p>
        <button onClick={() => router.push('/student/exams')} className="bg-sky-600 px-4 py-2 rounded text-xs">
          Return to Exams
        </button>
      </div>
    );
  }

  const currentItem = paper.questions[currentIndex];
  const q = currentItem.question;
  const questionIds = paper.questions.map((item: any) => item.question_id);

  // Live word count for text answers
  const textAnswer = typeof answersState[q.id] === 'string' ? answersState[q.id] : '';
  const wordCount = textAnswer.trim() ? textAnswer.trim().split(/\s+/).length : 0;

  return (
    <SecureExamContainer onSecurityViolation={handleProctorWarning}>
      {/* Header Bar */}
      <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-30 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="h-8 w-8 rounded-lg bg-sky-950 border border-sky-800 flex items-center justify-center text-sky-400">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-white leading-none">{paper.title}</h1>
            <span className="text-[11px] text-slate-400 font-mono">{paper.subject} • Proctored Mode</span>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <Timer initialSeconds={paper.time_remaining_seconds} onTimeExpired={handleAutoSubmitTimeout} />

          <button
            onClick={handleSubmitExam}
            className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs px-4 py-2 rounded-lg transition flex items-center space-x-1.5 shadow"
          >
            <Send className="h-3.5 w-3.5" />
            <span>Finish & Submit Exam</span>
          </button>
        </div>
      </header>

      {/* Main Content Grid */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-6 grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Column: Question & Answer Workspace */}
        <div className="lg:col-span-3 space-y-6 flex flex-col justify-between">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
            {/* Question Header Meta */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <span className="text-xs font-bold px-2.5 py-1 rounded bg-sky-950 text-sky-300 border border-sky-800">
                  Question {currentIndex + 1} of {paper.questions.length}
                </span>
                <span className="text-xs uppercase px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                  {q.question_type}
                </span>
                <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                  Difficulty: {q.difficulty}
                </span>
              </div>

              <div className="flex items-center space-x-3 text-xs">
                <span className="text-slate-400 font-mono">[{q.marks} Marks]</span>
                <button
                  onClick={() => setFlaggedState((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
                  className={`flex items-center space-x-1 px-2.5 py-1 rounded border transition ${
                    flaggedState[q.id]
                      ? 'bg-amber-950 text-amber-300 border-amber-600'
                      : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                  }`}
                >
                  <Bookmark className="h-3.5 w-3.5" />
                  <span>{flaggedState[q.id] ? 'Flagged' : 'Flag'}</span>
                </button>
              </div>
            </div>

            {/* Question Text */}
            <div className="text-base text-slate-100 font-medium leading-relaxed">
              {q.question_text}
            </div>

            {/* Answer Input Section according to question type */}
            <div className="pt-4 border-t border-slate-800">
              {q.question_type === 'MCQ' && (
                <div className="space-y-3">
                  {q.options.map((opt: any) => {
                    const selected = answersState[q.id] === opt.id || (Array.isArray(answersState[q.id]) && answersState[q.id].includes(opt.id));
                    return (
                      <label
                        key={opt.id}
                        onClick={() => saveCurrentAnswer(q.id, opt.id)}
                        className={`flex items-start space-x-3 p-3.5 rounded-xl border cursor-pointer transition ${
                          selected
                            ? 'bg-sky-950/80 border-sky-500 text-white'
                            : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:bg-slate-800/50'
                        }`}
                      >
                        <input
                          type="radio"
                          name={`q_${q.id}`}
                          checked={selected}
                          onChange={() => {}}
                          className="mt-0.5 accent-sky-500"
                        />
                        <span className="text-sm">{opt.option_text}</span>
                      </label>
                    );
                  })}
                </div>
              )}

              {q.question_type === 'multi_select' && (
                <div className="space-y-3">
                  {q.options.map((opt: any) => {
                    const currentArray = Array.isArray(answersState[q.id]) ? answersState[q.id] : [];
                    const isChecked = currentArray.includes(opt.id);
                    return (
                      <label
                        key={opt.id}
                        onClick={() => {
                          const updated = isChecked
                            ? currentArray.filter((id: number) => id !== opt.id)
                            : [...currentArray, opt.id];
                          saveCurrentAnswer(q.id, updated);
                        }}
                        className={`flex items-start space-x-3 p-3.5 rounded-xl border cursor-pointer transition ${
                          isChecked
                            ? 'bg-sky-950/80 border-sky-500 text-white'
                            : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:bg-slate-800/50'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {}}
                          className="mt-0.5 accent-sky-500 rounded"
                        />
                        <span className="text-sm">{opt.option_text}</span>
                      </label>
                    );
                  })}
                </div>
              )}

              {(q.question_type === 'short_answer' || q.question_type === 'long_answer') && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>Type your detailed answer below:</span>
                    <span className="font-mono text-sky-400">{wordCount} Words</span>
                  </div>
                  <textarea
                    rows={q.question_type === 'long_answer' ? 8 : 4}
                    value={textAnswer}
                    onChange={(e) => saveCurrentAnswer(q.id, e.target.value)}
                    placeholder="Write your explanation here..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-sm text-white focus:outline-none focus:border-sky-500 font-mono leading-relaxed"
                  />
                </div>
              )}

              {q.question_type === 'image_upload' && (
                <ImageUploader
                  sessionToken={token}
                  questionId={q.id}
                  existingImagePath={answersState[q.id]}
                  onUploadSuccess={(path) => saveCurrentAnswer(q.id, path)}
                />
              )}
            </div>
          </div>

          {/* Bottom Navigation Buttons */}
          <div className="flex items-center justify-between pt-2">
            <button
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
              className="bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 px-5 py-2.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Previous Question</span>
            </button>

            <button
              disabled={currentIndex === paper.questions.length - 1}
              onClick={() => setCurrentIndex((prev) => Math.min(paper.questions.length - 1, prev + 1))}
              className="bg-sky-600 hover:bg-sky-500 disabled:opacity-40 text-white px-5 py-2.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition"
            >
              <span>Next Question</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Right Column: Question Navigator Palette */}
        <div className="lg:col-span-1">
          <QuestionPalette
            totalQuestions={paper.questions.length}
            currentIndex={currentIndex}
            answersState={answersState}
            flaggedState={flaggedState}
            questionIds={questionIds}
            onSelectQuestion={(idx) => setCurrentIndex(idx)}
            onToggleFlag={(qId) => setFlaggedState((prev) => ({ ...prev, [qId]: !prev[qId] }))}
          />
        </div>
      </div>

      {/* Embedded Client-Side AI Proctoring Widget */}
      <ProctorWidget
        sessionToken={token}
        onWarning={handleProctorWarning}
        onSuspicionUpdate={handleSuspicionUpdate}
      />

      {/* Warning Popup Modal */}
      <WarningModal
        isOpen={isWarningOpen}
        message={warningMessage || ''}
        onAcknowledge={() => setIsWarningOpen(false)}
      />
    </SecureExamContainer>
  );
}
