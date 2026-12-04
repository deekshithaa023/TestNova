'use client';

import React from 'react';
import Link from 'next/link';
import Navbar from '@/components/ui/Navbar';
import { ShieldCheck, Brain, Cpu, Lock, CheckCircle, FileText, BarChart3, Users } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
        {/* Hero Section */}
        <section className="text-center space-y-6 max-w-3xl mx-auto">
          <div className="inline-flex items-center space-x-2 bg-sky-950/80 border border-sky-800/60 px-3 py-1 rounded-full text-sky-400 text-xs font-semibold uppercase tracking-wider">
            <Cpu className="h-4 w-4" />
            <span>Next-Gen AI Proctoring & Scoring</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
            AI-Based Intelligent Examination Platform
          </h1>

          <p className="text-slate-400 text-base sm:text-lg leading-relaxed">
            Privacy-preserving client-side proctoring, server-authoritative time enforcement, objective auto-grading, and LLM-assisted subjective evaluation.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link
              href="/login"
              className="w-full sm:w-auto bg-sky-600 hover:bg-sky-500 text-white px-8 py-3.5 rounded-lg font-semibold transition shadow-lg shadow-sky-600/20 text-center"
            >
              Enter Exam Portal
            </Link>
            <Link
              href="/examiner/questions"
              className="w-full sm:w-auto bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-8 py-3.5 rounded-lg font-semibold transition text-center"
            >
              Examiner Portal
            </Link>
          </div>
        </section>

        {/* Feature Cards Grid */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-3">
            <div className="h-10 w-10 rounded-lg bg-sky-950 border border-sky-800 flex items-center justify-center text-sky-400">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-100">Privacy Proctoring</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              TensorFlow.js and MediaPipe process webcam frames in-browser. Only derived numeric metrics leave the client—never raw video frames.
            </p>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-3">
            <div className="h-10 w-10 rounded-lg bg-emerald-950 border border-emerald-800 flex items-center justify-center text-emerald-400">
              <Brain className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-100">LLM & OCR Scoring</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Automatic objective grading with negative marking, LLM key point matching for essays, and OCR extraction for handwritten answer images.
            </p>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-3">
            <div className="h-10 w-10 rounded-lg bg-purple-950 border border-purple-800 flex items-center justify-center text-purple-400">
              <Lock className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-100">Authoritative Engine</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Server-side timed session management with APScheduler auto-submit on timeout, deterministic per-student randomized papers.
            </p>
          </div>
        </section>

        {/* Portal Access Quick Selector */}
        <section className="bg-slate-900/60 border border-slate-800 rounded-2xl p-8 space-y-6">
          <h2 className="text-2xl font-bold text-center text-slate-100">Select Role Access Portal</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Link
              href="/login?role=student"
              className="group bg-slate-900 hover:bg-slate-850 border border-slate-700/80 hover:border-sky-500 rounded-xl p-6 flex flex-col items-center text-center space-y-3 transition"
            >
              <Users className="h-10 w-10 text-sky-400 group-hover:scale-110 transition-transform" />
              <h3 className="text-lg font-bold text-white">Student Portal</h3>
              <p className="text-xs text-slate-400">Take scheduled exams, complete proctored sessions, view performance reports.</p>
            </Link>

            <Link
              href="/login?role=examiner"
              className="group bg-slate-900 hover:bg-slate-850 border border-slate-700/80 hover:border-emerald-500 rounded-xl p-6 flex flex-col items-center text-center space-y-3 transition"
            >
              <FileText className="h-10 w-10 text-emerald-400 group-hover:scale-110 transition-transform" />
              <h3 className="text-lg font-bold text-white">Examiner Portal</h3>
              <p className="text-xs text-slate-400">Manage question banks, configure exams, review AI prefilled scores and proctor logs.</p>
            </Link>

            <Link
              href="/login?role=admin"
              className="group bg-slate-900 hover:bg-slate-850 border border-slate-700/80 hover:border-purple-500 rounded-xl p-6 flex flex-col items-center text-center space-y-3 transition"
            >
              <BarChart3 className="h-10 w-10 text-purple-400 group-hover:scale-110 transition-transform" />
              <h3 className="text-lg font-bold text-white">Admin Dashboard</h3>
              <p className="text-xs text-slate-400">System settings, user role management, system health and global audit logs.</p>
            </Link>
          </div>
        </section>
      </main>

      <footer className="bg-slate-950 border-t border-slate-800 text-center py-6 text-xs text-slate-500">
        AI-Based Intelligent Examination Platform &copy; {new Date().getFullYear()} — Built with FastAPI & Next.js
      </footer>
    </div>
  );
}
