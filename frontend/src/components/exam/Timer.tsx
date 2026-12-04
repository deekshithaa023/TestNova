'use client';

import React, { useEffect, useState } from 'react';
import { Clock, AlertTriangle } from 'lucide-react';

interface TimerProps {
  initialSeconds: number;
  onTimeExpired: () => void;
}

export default function Timer({ initialSeconds, onTimeExpired }: TimerProps) {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);

  useEffect(() => {
    setSecondsLeft(initialSeconds);
  }, [initialSeconds]);

  useEffect(() => {
    if (secondsLeft <= 0) {
      onTimeExpired();
      return;
    }

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          onTimeExpired();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [secondsLeft, onTimeExpired]);

  const minutes = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const formatted = `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  // Color logic: amber <= 5min (300s), red <= 1min (60s)
  let badgeStyle = 'bg-emerald-950 text-emerald-300 border-emerald-800';
  if (secondsLeft <= 60) {
    badgeStyle = 'bg-red-950 text-red-400 border-red-800 animate-pulse font-bold scale-105';
  } else if (secondsLeft <= 300) {
    badgeStyle = 'bg-amber-950 text-amber-300 border-amber-800 font-semibold';
  }

  return (
    <div className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg border text-sm font-mono transition-all ${badgeStyle}`}>
      <Clock className="h-4 w-4" />
      <span>{formatted}</span>
      {secondsLeft <= 300 && <AlertTriangle className="h-3.5 w-3.5 ml-1" />}
    </div>
  );
}
