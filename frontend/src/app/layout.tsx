import './globals.css';
import React from 'react';

export const metadata = {
  title: 'AI Examination Platform',
  description: 'AI-Proctored Intelligent Examination Platform with Automated Scoring',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
        {children}
      </body>
    </html>
  );
}
