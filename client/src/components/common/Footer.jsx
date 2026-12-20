import React from 'react';
import { ShieldCheck, Lock } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-police-950/80 backdrop-blur py-5 px-4 text-center text-xs text-slate-500 dark:text-slate-400">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2 font-medium">
          <ShieldCheck className="w-4 h-4 text-cyan-500" />
          <span>SMTS &mdash; Stolen Mobile Tracking System (AVLC / Police Department)</span>
        </div>
        
        <div className="flex items-center gap-2 px-3 py-1 bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 rounded-full font-semibold">
          <Lock className="w-3 h-3" />
          <span>Demo Prototype &mdash; All data shown is fictional for demonstration purposes</span>
        </div>

        <div>
          <span>AES-256-GCM Encrypted &bull; ISO-Compliant Audit Trail</span>
        </div>
      </div>
    </footer>
  );
}
