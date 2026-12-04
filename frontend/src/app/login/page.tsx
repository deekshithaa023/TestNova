'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/ui/Navbar';
import { ShieldCheck, User, Lock, ArrowRight, UserPlus } from 'lucide-react';
import { fetchApi } from '@/lib/api';

export default function LoginPage() {
  const router = useRouter();
  const [isRegister, setIsRegister] = useState(false);

  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<'student' | 'examiner' | 'admin'>('student');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isRegister) {
        await fetchApi('/auth/register', {
          method: 'POST',
          body: JSON.stringify({
            email,
            username,
            password,
            full_name: fullName,
            role,
          }),
        });
      }

      // Login
      const res = await fetchApi('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          username_or_email: username || email,
          password,
        }),
      });

      localStorage.setItem('token', res.access_token);
      localStorage.setItem('role', res.role);

      if (res.role === 'student') router.push('/student/exams');
      else if (res.role === 'examiner') router.push('/examiner/questions');
      else router.push('/admin');
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (targetRole: 'student' | 'examiner' | 'admin') => {
    setError(null);
    setLoading(true);

    try {
      const res = await fetchApi(`/auth/demo-login?role=${targetRole}`, {
        method: 'POST',
      });

      localStorage.setItem('token', res.access_token);
      localStorage.setItem('role', res.role);

      if (res.role === 'student') router.push('/student/exams');
      else if (res.role === 'examiner') router.push('/examiner/questions');
      else router.push('/admin');
    } catch (err: any) {
      setError(err.message || 'Quick login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      <Navbar />

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 max-w-md w-full shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <div className="h-12 w-12 rounded-xl bg-sky-950 border border-sky-800 flex items-center justify-center text-sky-400 mx-auto">
              <ShieldCheck className="h-7 w-7" />
            </div>
            <h2 className="text-2xl font-bold text-white">
              {isRegister ? 'Create Account' : 'Sign In to Portal'}
            </h2>
            <p className="text-xs text-slate-400">
              Access proctored examination and evaluation engine
            </p>
          </div>

          {error && (
            <div className="bg-red-950/80 border border-red-800 text-red-300 text-xs p-3 rounded-lg font-mono">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Dr. John Doe"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-sky-500"
                />
              </div>
            )}

            {isRegister && (
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="john@university.edu"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-sky-500"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Username or Email</label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="student_user"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-sky-500"
              />
            </div>

            {isRegister && (
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Account Role</label>
                <select
                  value={role}
                  onChange={(e: any) => setRole(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-sky-500"
                >
                  <option value="student">Student (Exam Taker)</option>
                  <option value="examiner">Examiner (Paper Creator & Evaluator)</option>
                  <option value="admin">Admin (Platform System Admin)</option>
                </select>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-sky-600 hover:bg-sky-500 text-white font-semibold py-2.5 rounded-lg transition text-sm flex items-center justify-center space-x-2"
            >
              <span>{isRegister ? 'Register & Login' : 'Sign In'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="relative border-t border-slate-800 pt-4 space-y-3">
            <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-slate-900 px-3 text-[11px] text-slate-500 font-semibold uppercase">
              Or Quick Demo Access
            </span>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleQuickLogin('student')}
                className="bg-sky-950/80 hover:bg-sky-900 border border-sky-800 text-sky-300 py-2 rounded-lg text-xs font-medium transition"
              >
                Student Demo
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin('examiner')}
                className="bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-800 text-emerald-300 py-2 rounded-lg text-xs font-medium transition"
              >
                Examiner Demo
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin('admin')}
                className="bg-purple-950/80 hover:bg-purple-900 border border-purple-800 text-purple-300 py-2 rounded-lg text-xs font-medium transition"
              >
                Admin Demo
              </button>
            </div>
          </div>

          <div className="text-center pt-2">
            <button
              type="button"
              onClick={() => setIsRegister(!isRegister)}
              className="text-xs text-sky-400 hover:underline"
            >
              {isRegister ? 'Already registered? Sign in here' : 'Need an account? Register here'}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
