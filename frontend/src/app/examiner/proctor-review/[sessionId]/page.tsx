'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Navbar from '@/components/ui/Navbar';
import { ShieldAlert, AlertTriangle, Eye, Clock, UserCheck, AlertCircle } from 'lucide-react';
import { fetchApi } from '@/lib/api';

export default function ProctorReviewPage() {
  const params = useParams();
  const sessionId = params.sessionId as string;

  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadReview() {
      try {
        const data = await fetchApi(`/proctor/review/${sessionId}`);
        setSummary(data);
      } catch (err: any) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    if (sessionId) loadReview();
  }, [sessionId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-300 font-mono text-sm animate-pulse">
        Loading candidate proctoring audit logs...
      </div>
    );
  }

  if (!summary) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
        <Navbar />
        <main className="flex-1 max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
          <AlertCircle className="h-12 w-12 text-amber-400 mx-auto" />
          <h2 className="text-xl font-bold text-white">Proctor Audit Log Not Found</h2>
        </main>
      </div>
    );
  }

  const isHighSuspicion = summary.suspicion_score >= 50;

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      <Navbar />

      <main className="flex-1 max-w-5xl mx-auto px-4 py-8 space-y-8">
        {/* Header Banner */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="space-y-2 text-center md:text-left">
            <div className="inline-flex items-center space-x-1.5 bg-red-950 text-red-300 border border-red-800 px-3 py-1 rounded-full text-xs font-semibold">
              <ShieldAlert className="h-4 w-4 text-red-400" />
              <span>Proctoring Audit Review</span>
            </div>
            <h1 className="text-3xl font-extrabold text-white">{summary.student_name}</h1>
            <p className="text-xs text-slate-400 font-mono">Session ID: #{summary.session_id} • Status: {summary.status}</p>
          </div>

          <div className="flex items-center space-x-6 bg-slate-950 px-6 py-4 rounded-xl border border-slate-800">
            <div className="text-center">
              <div className={`text-3xl font-black ${isHighSuspicion ? 'text-red-400' : 'text-emerald-400'}`}>
                {summary.suspicion_score}
              </div>
              <div className="text-[11px] text-slate-500 font-mono">Suspicion Rating (0-100)</div>
            </div>
            <div className="h-10 w-px bg-slate-800" />
            <div className="text-center">
              <div className="text-3xl font-black text-amber-400">{summary.tab_switch_count}</div>
              <div className="text-[11px] text-slate-500 font-mono">Tab Switch Warnings</div>
            </div>
          </div>
        </div>

        {/* Audit Event Timeline */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-white flex items-center space-x-2">
            <Clock className="h-5 w-5 text-sky-400" />
            <span>Event Violation Timeline ({summary.events?.length || 0} Events)</span>
          </h2>

          {!summary.events || summary.events.length === 0 ? (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center text-slate-400 text-sm">
              No suspicious proctoring violations recorded during this exam session.
            </div>
          ) : (
            <div className="space-y-3">
              {summary.events.map((evt: any) => (
                <div key={evt.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-start justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-xs uppercase px-2 py-0.5 rounded bg-red-950 text-red-300 border border-red-800">
                        {evt.event_type}
                      </span>
                      <span className="text-xs text-slate-400 font-mono">
                        {new Date(evt.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-slate-200">
                      {evt.details?.message || 'Proctor violation event recorded.'}
                    </p>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-mono font-bold text-red-400">+{evt.suspicion_delta} Suspicion</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
