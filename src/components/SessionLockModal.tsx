import React, { useState } from 'react';
import { Lock, Key, ShieldCheck, ArrowRight, Sparkles } from 'lucide-react';

interface SessionLockModalProps {
  isLocked: boolean;
  onUnlock: () => void;
}

export const SessionLockModal: React.FC<SessionLockModalProps> = ({ isLocked, onUnlock }) => {
  if (!isLocked) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 max-w-md w-full text-center space-y-6 shadow-2xl">
        <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mx-auto shadow-inner">
          <Lock className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <h2 className="text-xl font-bold text-white tracking-tight">
            Security Vault Session Locked
          </h2>
          <p className="text-xs text-slate-400 leading-relaxed max-w-xs mx-auto">
            Your profile data, resume history, and application kit are secured in memory with client-side zero-knowledge protection.
          </p>
        </div>

        <div className="pt-2">
          <button
            onClick={onUnlock}
            className="w-full py-3 bg-amber-500 hover:bg-amber-600 active:scale-98 text-slate-950 font-bold text-xs rounded-xl shadow-lg transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4 text-slate-950" />
            <span>Unlock Session Vault</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="pt-2 border-t border-slate-800/80 text-[10px] text-slate-500 font-mono">
          AES-256-GCM • WebCrypto Security Architecture
        </div>
      </div>
    </div>
  );
};
