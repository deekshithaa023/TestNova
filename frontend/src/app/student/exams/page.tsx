'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/ui/Navbar';
import { BookOpen, Clock, ShieldCheck, Play, CheckCircle2 } from 'lucide-react';
import { fetchApi } from '@/lib/api';

export default function StudentExamsPage() {
  const router = useRouter();
  const [exams, setExams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadExams() {
      try {
        const data = await fetchApi('/exams/');
        setExams(data);
      } catch (err: any) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadExams();
  }, []);

  const handleStartExam = async (examId: number) => {
    try {
      const sessionData = await fetchApi('/sessions/start', {
        method: 'POST',
        body: JSON.stringify({ exam_id: examId }),
      });
      router.push(`/student/session/${sessionData.session_token}`);
    } catch (err: any) {
      alert(`Unable to start exam session: ${err.message}`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      <Navbar />

      <main className="flex-1 max-w-6xl mx-auto px-4 py-8 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center space-x-2">
              <BookOpen className="h-6 w-6 text-sky-400" />
              <span>Available Examinations</span>
            </h1>
            <p className="text-xs text-slate-400 mt-1">Select an active exam to launch your AI-Proctored examination session.</p>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12 text-slate-400 animate-pulse text-sm">Loading examination schedules...</div>
        ) : exams.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-12 text-center text-slate-400 space-y-3">
            <BookOpen className="h-10 w-10 mx-auto text-slate-600" />
            <p className="text-base font-semibold text-slate-300">No Exams Scheduled</p>
            <p className="text-xs max-w-md mx-auto">There are currently no active exams configured by examiners. Check back soon or switch to the Examiner Portal to create one.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {exams.map((exam) => (
              <div key={exam.id} className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col justify-between space-y-4 shadow-lg hover:border-slate-700 transition">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase px-2.5 py-0.5 rounded bg-sky-950 text-sky-300 border border-sky-800">
                      {exam.subject}
                    </span>
                    <span className="flex items-center space-x-1 text-xs font-mono text-emerald-400">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      <span>AI Proctoring Enabled</span>
                    </span>
                  </div>

                  <h2 className="text-xl font-bold text-white">{exam.title}</h2>

                  <div className="grid grid-cols-2 gap-2 text-xs text-slate-400 pt-2 border-t border-slate-800">
                    <div className="flex items-center space-x-1">
                      <Clock className="h-4 w-4 text-sky-400" />
                      <span>Duration: {exam.duration_minutes} Minutes</span>
                    </div>
                    <div>Total Marks: {exam.total_marks}</div>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    onClick={() => handleStartExam(exam.id)}
                    className="w-full bg-sky-600 hover:bg-sky-500 text-white font-semibold py-2.5 rounded-lg transition text-xs flex items-center justify-center space-x-2"
                  >
                    <Play className="h-4 w-4 fill-white" />
                    <span>Start Proctored Exam</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
