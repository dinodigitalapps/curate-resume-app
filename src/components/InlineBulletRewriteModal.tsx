import React, { useState } from 'react';
import {
  Sparkles,
  Wand2,
  X,
  Loader2,
  Check,
  TrendingUp,
  Zap,
  RotateCcw
} from 'lucide-react';

interface InlineBulletRewriteModalProps {
  isOpen: boolean;
  onClose: () => void;
  originalBullet: string;
  contextRole?: string;
  onAcceptRewrite: (newBullet: string) => void;
}

export const InlineBulletRewriteModal: React.FC<InlineBulletRewriteModalProps> = ({
  isOpen,
  onClose,
  originalBullet,
  contextRole,
  onAcceptRewrite,
}) => {
  const [activeMode, setActiveMode] = useState<'verb_booster' | 'quantifier' | 'star'>('verb_booster');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [rewrittenBullet, setRewrittenBullet] = useState<string>('');
  const [explanation, setExplanation] = useState<string>('');
  const [addedMetrics, setAddedMetrics] = useState<string[]>([]);
  const [improvedVerbs, setImprovedVerbs] = useState<string[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleRewrite = async (mode: 'verb_booster' | 'quantifier' | 'star') => {
    setActiveMode(mode);
    setIsGenerating(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/action-rewrite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bullet: originalBullet,
          mode,
          contextRole,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setRewrittenBullet(data.rewritten);
        setExplanation(data.explanation);
        setAddedMetrics(data.addedMetrics || []);
        setImprovedVerbs(data.improvedVerbs || []);
      } else {
        setErrorMsg(data.error || 'Failed to generate AI rewrite.');
      }
    } catch (err: any) {
      console.error('Error rewriting bullet:', err);
      setErrorMsg('Network error while running AI rewrite.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAccept = () => {
    if (rewrittenBullet) {
      onAcceptRewrite(rewrittenBullet);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto animate-fadeIn">
      <div className="relative w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-[#E5E5E1] overflow-hidden my-6">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-5 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-full transition"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 text-indigo-400 text-xs font-bold tracking-wider uppercase mb-1">
            <Wand2 className="w-4 h-4 text-indigo-400 animate-pulse" />
            <span>Granular Bullet Point AI Enhancer</span>
          </div>

          <h3 className="text-lg font-bold text-white">
            1-Click Contextual Rewrite & Diff View
          </h3>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          {/* Preset Buttons */}
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => handleRewrite('verb_booster')}
              disabled={isGenerating}
              className={`p-2.5 rounded-xl border text-xs font-bold transition flex flex-col items-center gap-1 ${
                activeMode === 'verb_booster'
                  ? 'bg-indigo-50 border-indigo-400 text-indigo-900 shadow-xs'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Zap className="w-4 h-4 text-indigo-600" />
              <span>Verb Booster</span>
            </button>

            <button
              onClick={() => handleRewrite('quantifier')}
              disabled={isGenerating}
              className={`p-2.5 rounded-xl border text-xs font-bold transition flex flex-col items-center gap-1 ${
                activeMode === 'quantifier'
                  ? 'bg-emerald-50 border-emerald-400 text-emerald-900 shadow-xs'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <TrendingUp className="w-4 h-4 text-emerald-600" />
              <span>Quantifier % Injector</span>
            </button>

            <button
              onClick={() => handleRewrite('star')}
              disabled={isGenerating}
              className={`p-2.5 rounded-xl border text-xs font-bold transition flex flex-col items-center gap-1 ${
                activeMode === 'star'
                  ? 'bg-amber-50 border-amber-400 text-amber-900 shadow-xs'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Sparkles className="w-4 h-4 text-amber-600" />
              <span>STAR Format</span>
            </button>
          </div>

          {/* Original Snippet */}
          <div className="p-3 bg-slate-100 rounded-xl border border-slate-200 text-xs">
            <span className="text-[10px] uppercase font-bold text-slate-500 block mb-1">Original Bullet</span>
            <p className="text-slate-800 font-medium leading-relaxed">"{originalBullet}"</p>
          </div>

          {/* AI Result & Diff Preview */}
          {isGenerating ? (
            <div className="py-8 text-center space-y-2">
              <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mx-auto" />
              <p className="text-xs font-bold text-slate-700">Crafting high-impact executive rewrite...</p>
            </div>
          ) : errorMsg ? (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl">
              {errorMsg}
            </div>
          ) : rewrittenBullet ? (
            <div className="space-y-3">
              <div className="p-3.5 bg-emerald-50 border border-emerald-300 rounded-xl text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-extrabold text-emerald-800 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                    AI Upgraded Bullet
                  </span>
                  <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                    Ready to Apply
                  </span>
                </div>
                <p className="text-slate-900 font-semibold text-xs leading-relaxed">
                  "{rewrittenBullet}"
                </p>
                {explanation && (
                  <p className="text-[11px] text-emerald-900 italic pt-1 border-t border-emerald-200/80">
                    💡 {explanation}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="py-6 text-center text-xs text-slate-500">
              Click any button above to generate a target AI rewrite.
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
          >
            Cancel
          </button>

          <button
            onClick={handleAccept}
            disabled={!rewrittenBullet || isGenerating}
            className="flex items-center gap-1.5 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md transition disabled:opacity-50"
          >
            <Check className="w-4 h-4" />
            <span>Apply Rewrite</span>
          </button>
        </div>
      </div>
    </div>
  );
};
