'use client';

import React, { useEffect } from 'react';

interface SecureExamContainerProps {
  children: React.ReactNode;
  onSecurityViolation?: (msg: string) => void;
}

export default function SecureExamContainer({ children, onSecurityViolation }: SecureExamContainerProps) {
  useEffect(() => {
    // Disable right click
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      if (onSecurityViolation) onSecurityViolation('Right-click context menu is disabled during proctored exams.');
    };

    // Disable copy / paste / cut / select all
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && ['c', 'v', 'x', 'a', 'p', 's'].includes(e.key.toLowerCase())) {
        e.preventDefault();
        if (onSecurityViolation) onSecurityViolation(`Keyboard shortcut Ctrl+${e.key.toUpperCase()} is restricted.`);
      }
    };

    const handleCopy = (e: ClipboardEvent) => {
      e.preventDefault();
      if (onSecurityViolation) onSecurityViolation('Copying content is disabled during exam.');
    };

    const handlePaste = (e: ClipboardEvent) => {
      e.preventDefault();
      if (onSecurityViolation) onSecurityViolation('Pasting content is disabled during exam.');
    };

    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('copy', handleCopy);
    document.addEventListener('paste', handlePaste);

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('copy', handleCopy);
      document.removeEventListener('paste', handlePaste);
    };
  }, [onSecurityViolation]);

  return (
    <div className="select-none no-select min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {children}
    </div>
  );
}
