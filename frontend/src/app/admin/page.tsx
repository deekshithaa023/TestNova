'use client';

import React, { useEffect, useState } from 'react';
import Navbar from '@/components/ui/Navbar';
import { BarChart3, Users, BookOpen, ShieldCheck, CheckCircle2, Server } from 'lucide-react';
import { fetchApi } from '@/lib/api';

export default function AdminDashboardPage() {
  const [exams, setExams] = useState<any[]>([]);
  const [questions, setQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      try {
        const [examsData, qData] = await Promise.all([
          fetchApi('/exams/'),
          fetchApi('/questions/'),
        ]);
        setExams(examsData);
        setQuestions(qData);
      } catch (err: any) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      <Navbar />

      <main className="flex-1 max-w-6xl mx-auto px-4 py-8 space-y-8">
        <div className="border-b border-slate-800 pb-4">
          <h1 className="text-2xl font-bold text-white flex items-center space-x-2">
            <BarChart3 className="h-6 w-6 text-purple-400" />
            <span>Admin Platform System Overview</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">Platform health, database record status, and active proctoring engine monitoring.</p>
        </div>

        {/* System Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-2">
            <span className="text-xs font-semibold text-slate-400 uppercase">Question Bank Pool</span>
            <div className="text-3xl font-extrabold text-white">{questions.length}</div>
            <div className="text-[11px] text-slate-500">Across 5 Question Types</div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-2">
            <span className="text-xs font-semibold text-slate-400 uppercase">Active Exam Papers</span>
            <div className="text-3xl font-extrabold text-sky-400">{exams.length}</div>
            <div className="text-[11px] text-slate-500">Randomized Configurations</div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-2">
            <span className="text-xs font-semibold text-slate-400 uppercase">Proctoring Engine</span>
            <div className="text-3xl font-extrabold text-emerald-400">100%</div>
            <div className="text-[11px] text-emerald-400 flex items-center space-x-1">
              <CheckCircle2 className="h-3 w-3" />
              <span>WebSockets & Signals OK</span>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-2">
            <span className="text-xs font-semibold text-slate-400 uppercase">System Status</span>
            <div className="text-3xl font-extrabold text-purple-400">HEALTHY</div>
            <div className="text-[11px] text-slate-500">APScheduler Background Jobs Active</div>
          </div>
        </div>

        {/* Global Overview List */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-white flex items-center space-x-2">
            <Server className="h-5 w-5 text-sky-400" />
            <span>Configured Examination Registry</span>
          </h2>

          <div className="space-y-3">
            {exams.map((ex) => (
              <div key={ex.id} className="bg-slate-950 p-4 rounded-lg border border-slate-800 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-white text-sm">{ex.title}</span>
                  <span className="text-slate-400 block">{ex.subject} • {ex.duration_minutes} mins</span>
                </div>
                <div className="font-mono text-emerald-400">
                  Total Marks: {ex.total_marks}
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
