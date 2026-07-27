import React from 'react';
import {
  FileSearch,
  Wand2,
  Zap,
  Scissors,
  Search,
  Sparkles,
  Loader2
} from 'lucide-react';

interface AiCommandBarProps {
  onOpenJdMatch: () => void;
  onOpenFlawFixer: () => void;
  onOpenRoleTransform: () => void;
  onTriggerSmartTrim: () => void;
  onOpenCommandPalette: () => void;
  isTrimming?: boolean;
}

export const AiCommandBar: React.FC<AiCommandBarProps> = ({
  onOpenJdMatch,
  onOpenFlawFixer,
  onOpenRoleTransform,
  onTriggerSmartTrim,
  onOpenCommandPalette,
  isTrimming = false,
}) => {
  return (
    <div className="bg-slate-900 text-white p-3 rounded-xl shadow-md border border-slate-800 space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-200">
          <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
          <span>AI Command Bar</span>
        </div>

        <button
          onClick={onOpenCommandPalette}
          className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-mono font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700 transition"
          title="Open Command Palette (Cmd+K)"
        >
          <Search className="w-3 h-3 text-slate-400" />
          <span>Cmd+K</span>
        </button>
      </div>

      {/* High-density Action Pills Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
        {/* Smart Trim */}
        <button
          onClick={onTriggerSmartTrim}
          disabled={isTrimming}
          className="flex items-center justify-center gap-1.5 px-2.5 py-2 bg-emerald-950/80 hover:bg-emerald-900 text-emerald-200 font-bold rounded-lg border border-emerald-700/60 transition active:scale-95 text-[11px]"
          title="Condenses wordy phrases to fit single page budget"
        >
          {isTrimming ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-300" />
          ) : (
            <Scissors className="w-3.5 h-3.5 text-emerald-400" />
          )}
          <span>Smart Trim</span>
        </button>

        {/* Deep JD Match */}
        <button
          onClick={onOpenJdMatch}
          className="flex items-center justify-center gap-1.5 px-2.5 py-2 bg-blue-950/80 hover:bg-blue-900 text-blue-200 font-bold rounded-lg border border-blue-700/60 transition active:scale-95 text-[11px]"
          title="Paste Job Description to check ATS keyword gap score"
        >
          <FileSearch className="w-3.5 h-3.5 text-blue-400" />
          <span>JD Match</span>
        </button>

        {/* Flaw Fixer */}
        <button
          onClick={onOpenFlawFixer}
          className="flex items-center justify-center gap-1.5 px-2.5 py-2 bg-amber-950/80 hover:bg-amber-900 text-amber-200 font-bold rounded-lg border border-amber-700/60 transition active:scale-95 text-[11px]"
          title="Detect weak phrasing and apply solid AI improvements"
        >
          <Wand2 className="w-3.5 h-3.5 text-amber-400" />
          <span>Flaw Fixer</span>
        </button>

        {/* Target Role AI */}
        <button
          onClick={onOpenRoleTransform}
          className="flex items-center justify-center gap-1.5 px-2.5 py-2 bg-indigo-950/80 hover:bg-indigo-900 text-indigo-200 font-bold rounded-lg border border-indigo-700/60 transition active:scale-95 text-[11px]"
          title="Target specific job title or company"
        >
          <Zap className="w-3.5 h-3.5 text-indigo-400" />
          <span>Target Role</span>
        </button>
      </div>
    </div>
  );
};
