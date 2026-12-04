'use client';

import React, { useEffect, useState } from 'react';
import Navbar from '@/components/ui/Navbar';
import { Plus, Trash2, HelpCircle, CheckCircle2, AlertCircle } from 'lucide-react';
import { fetchApi } from '@/lib/api';

export default function QuestionBankPage() {
  const [questions, setQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  // New question form state
  const [questionText, setQuestionText] = useState('');
  const [questionType, setQuestionType] = useState('MCQ');
  const [subjectTags, setSubjectTags] = useState('Computer Science');
  const [difficulty, setDifficulty] = useState('medium');
  const [modelAnswer, setModelAnswer] = useState('');
  const [marks, setMarks] = useState(2.0);
  const [negativeMarks, setNegativeMarks] = useState(0.5);

  // Options for MCQ / multi_select
  const [options, setOptions] = useState<Array<{ option_text: string; is_correct: boolean }>>([
    { option_text: '', is_correct: true },
    { option_text: '', is_correct: false },
  ]);

  const [formError, setFormError] = useState<string | null>(null);

  const loadQuestions = async () => {
    try {
      const data = await fetchApi('/questions/');
      setQuestions(data);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuestions();
  }, []);

  const handleCreateQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const payload: any = {
      question_text: questionText,
      question_type: questionType,
      subject_tags: subjectTags,
      difficulty,
      model_answer: modelAnswer || null,
      marks: Number(marks),
      negative_marks: Number(negativeMarks),
      options: (questionType === 'MCQ' || questionType === 'multi_select') ? options : [],
    };

    try {
      await fetchApi('/questions/', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setShowModal(false);
      resetForm();
      loadQuestions();
    } catch (err: any) {
      setFormError(err.message || 'Failed to create question');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this question?')) return;
    try {
      await fetchApi(`/questions/${id}`, { method: 'DELETE' });
      loadQuestions();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const resetForm = () => {
    setQuestionText('');
    setQuestionType('MCQ');
    setModelAnswer('');
    setOptions([
      { option_text: '', is_correct: true },
      { option_text: '', is_correct: false },
    ]);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      <Navbar />

      <main className="flex-1 max-w-6xl mx-auto px-4 py-8 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center space-x-2">
              <HelpCircle className="h-6 w-6 text-emerald-400" />
              <span>Examiner Question Bank</span>
            </h1>
            <p className="text-xs text-slate-400 mt-1">Create and manage question pools across MCQ, Multi-Select, Short/Long Answer, and Image Upload types.</p>
          </div>

          <button
            onClick={() => setShowModal(true)}
            className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs px-4 py-2.5 rounded-lg transition flex items-center space-x-1.5 shadow"
          >
            <Plus className="h-4 w-4" />
            <span>Add New Question</span>
          </button>
        </div>

        {/* Questions List */}
        {loading ? (
          <div className="text-center py-12 text-slate-400 font-mono text-sm animate-pulse">Loading questions...</div>
        ) : questions.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-12 text-center text-slate-400 space-y-3">
            <HelpCircle className="h-10 w-10 mx-auto text-slate-600" />
            <p className="text-base font-semibold text-slate-300">Question Bank Empty</p>
            <p className="text-xs">Click "Add New Question" above to start populating your question repository.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {questions.map((q) => (
              <div key={q.id} className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3 shadow-lg">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 uppercase">
                      {q.question_type}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                      {q.subject_tags}
                    </span>
                    <span className="capitalize px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                      {q.difficulty}
                    </span>
                  </div>

                  <div className="flex items-center space-x-4">
                    <span className="font-mono text-slate-300">[{q.marks} Marks]</span>
                    <button
                      onClick={() => handleDelete(q.id)}
                      className="text-red-400 hover:text-red-300 transition p-1"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <p className="text-sm font-semibold text-slate-100">{q.question_text}</p>

                {q.options && q.options.length > 0 && (
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800">
                    {q.options.map((opt: any) => (
                      <div
                        key={opt.id}
                        className={`text-xs p-2 rounded border ${
                          opt.is_correct
                            ? 'bg-emerald-950/60 border-emerald-700 text-emerald-300 font-semibold'
                            : 'bg-slate-950 border-slate-800 text-slate-400'
                        }`}
                      >
                        {opt.is_correct ? '✓ ' : '• '}{opt.option_text}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Create Question Modal */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
              <h2 className="text-lg font-bold text-white">Create New Question</h2>

              {formError && (
                <div className="bg-red-950 border border-red-800 text-red-300 text-xs p-3 rounded-lg font-mono">
                  {formError}
                </div>
              )}

              <form onSubmit={handleCreateQuestion} className="space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Question Text</label>
                  <textarea
                    rows={3}
                    required
                    value={questionText}
                    onChange={(e) => setQuestionText(e.target.value)}
                    placeholder="Enter question statement..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Question Type</label>
                    <select
                      value={questionType}
                      onChange={(e) => setQuestionType(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white"
                    >
                      <option value="MCQ">MCQ (Single Correct)</option>
                      <option value="multi_select">Multi-Select Checkbox</option>
                      <option value="short_answer">Short Answer Text</option>
                      <option value="long_answer">Long Answer Essay</option>
                      <option value="image_upload">Image Upload (Handwritten)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Subject Tag</label>
                    <input
                      type="text"
                      value={subjectTags}
                      onChange={(e) => setSubjectTags(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Difficulty</label>
                    <select
                      value={difficulty}
                      onChange={(e) => setDifficulty(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white"
                    >
                      <option value="easy">Easy</option>
                      <option value="medium">Medium</option>
                      <option value="hard">Hard</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Marks</label>
                    <input
                      type="number"
                      step="0.5"
                      required
                      value={marks}
                      onChange={(e) => setMarks(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Negative Marks</label>
                    <input
                      type="number"
                      step="0.25"
                      value={negativeMarks}
                      onChange={(e) => setNegativeMarks(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white"
                    />
                  </div>
                </div>

                {(questionType === 'short_answer' || questionType === 'long_answer' || questionType === 'image_upload') && (
                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Model Answer / Key Points</label>
                    <textarea
                      rows={3}
                      value={modelAnswer}
                      onChange={(e) => setModelAnswer(e.target.value)}
                      placeholder="Expected model answer text for LLM scoring..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
                    />
                  </div>
                )}

                {(questionType === 'MCQ' || questionType === 'multi_select') && (
                  <div className="space-y-2 pt-2 border-t border-slate-800">
                    <div className="flex items-center justify-between">
                      <label className="font-semibold text-slate-300">Answer Options</label>
                      <button
                        type="button"
                        onClick={() => setOptions([...options, { option_text: '', is_correct: false }])}
                        className="text-emerald-400 text-xs font-semibold hover:underline"
                      >
                        + Add Option
                      </button>
                    </div>

                    {options.map((opt, idx) => (
                      <div key={idx} className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={opt.is_correct}
                          onChange={(e) => {
                            const updated = [...options];
                            if (questionType === 'MCQ') {
                              updated.forEach((o, i) => (o.is_correct = i === idx));
                            } else {
                              updated[idx].is_correct = e.target.checked;
                            }
                            setOptions(updated);
                          }}
                          className="accent-emerald-500"
                        />
                        <input
                          type="text"
                          required
                          value={opt.option_text}
                          onChange={(e) => {
                            const updated = [...options];
                            updated[idx].option_text = e.target.value;
                            setOptions(updated);
                          }}
                          placeholder={`Option ${idx + 1}`}
                          className="flex-1 bg-slate-950 border border-slate-800 rounded p-2 text-white"
                        />
                        {options.length > 2 && (
                          <button
                            type="button"
                            onClick={() => setOptions(options.filter((_, i) => i !== idx))}
                            className="text-red-400 p-1"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}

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
                    className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-5 py-2 rounded-lg"
                  >
                    Save Question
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
