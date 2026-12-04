'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShieldCheck, LogOut, User, BookOpen, CheckSquare, BarChart } from 'lucide-react';
import { getAuthToken, getUserRole } from '@/lib/api';

export default function Navbar() {
  const router = useRouter();
  const [role, setRole] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setRole(getUserRole());
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    router.push('/login');
  };

  if (!mounted) return null;

  return (
    <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center space-x-2 text-sky-400 font-bold text-xl tracking-tight">
          <ShieldCheck className="h-7 w-7 text-sky-400" />
          <span>AI Examination Platform</span>
        </Link>

        <nav className="flex items-center space-x-6 text-sm font-medium">
          {role === 'student' && (
            <>
              <Link href="/student/exams" className="flex items-center space-x-1 text-slate-300 hover:text-white transition">
                <BookOpen className="h-4 w-4" />
                <span>My Exams</span>
              </Link>
            </>
          )}

          {role === 'examiner' && (
            <>
              <Link href="/examiner/questions" className="flex items-center space-x-1 text-slate-300 hover:text-white transition">
                <BookOpen className="h-4 w-4" />
                <span>Question Bank</span>
              </Link>
              <Link href="/examiner/exams" className="flex items-center space-x-1 text-slate-300 hover:text-white transition">
                <CheckSquare className="h-4 w-4" />
                <span>Exams Config</span>
              </Link>
            </>
          )}

          {role === 'admin' && (
            <Link href="/admin" className="flex items-center space-x-1 text-slate-300 hover:text-white transition">
              <BarChart className="h-4 w-4" />
              <span>Admin Dashboard</span>
            </Link>
          )}

          {getAuthToken() ? (
            <div className="flex items-center space-x-4 pl-4 border-l border-slate-700">
              <span className="text-xs uppercase px-2 py-0.5 rounded bg-sky-900 text-sky-200 font-semibold border border-sky-700">
                {role}
              </span>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-1 text-red-400 hover:text-red-300 transition text-xs font-semibold"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="bg-sky-600 hover:bg-sky-500 text-white px-4 py-2 rounded-md transition text-xs font-semibold"
            >
              Sign In
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
