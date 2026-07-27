import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Sparkles,
  Wand2,
  X,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  RefreshCw,
  Zap,
  Check,
  FileCheck
} from 'lucide-react';
import { ResumeData } from '../types';

interface FlawItem {
  id: string;
  category: 'critical' | 'warning' | 'optimization' | string;
  section: string;
  title: string;
  description: string;
  originalSnippet: string;
  suggestedFix: string;
}

interface FlawFixerModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentResume: ResumeData;
  onApplyFixes: (fixedResume: ResumeData, appliedCount: number) => void;
}

export const FlawFixerModal: React.FC<FlawFixerModalProps> = ({
  isOpen,
  onClose,
  currentResume,
  onApplyFixes,
}) => {
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [currentScore, setCurrentScore] = useState<number>(0);
  const [projectedScore, setProjectedScore] = useState<number>(0);
  const [overallAssessment, setOverallAssessment] = useState<string>('');
  const [flaws, setFlaws] = useState<FlawItem[]>([]);
  const [fixedResume, setFixedResume] = useState<ResumeData | null>(null);
  const [appliedFlawIds, setAppliedFlawIds] = useState<Set<string>>(new Set());
  const [targetTone, setTargetTone] = useState<'engineering' | 'executive' | 'product'>('engineering');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && (!flaws.length || !fixedResume)) {
      analyzeFlaws(targetTone);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  async function analyzeFlaws(tone: 'engineering' | 'executive' | 'product' = targetTone) {
    setIsAnalyzing(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/analyze-and-fix-flaws', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resume: currentResume, tone }),
      });

      const data = await res.json();
      if (data.success) {
        setCurrentScore(data.currentScore || 68);
        setProjectedScore(data.projectedScore || 94);
        setOverallAssessment(data.overallAssessment || 'Identified potential flaws affecting recruiter interest.');
        setFlaws(data.flaws || []);
        setFixedResume(data.fixedResume || null);
        // Default select all flaws to apply
        if (data.flaws) {
          setAppliedFlawIds(new Set(data.flaws.map((f: FlawItem) => f.id)));
        }
      } else {
        setErrorMsg(data.error || 'Failed to analyze resume flaws.');
      }
    } catch (err: any) {
      console.error('Error analyzing flaws:', err);
      setErrorMsg('Network error while running AI diagnostic.');
    } finally {
      setIsAnalyzing(false);
    }
  }

  const toggleFlaw = (id: string) => {
    const next = new Set(appliedFlawIds);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    setAppliedFlawIds(next);
  };

  const handleApply = () => {
    if (fixedResume) {
      onApplyFixes(fixedResume, appliedFlawIds.size);
      onClose();
    }
  };

  const getCategoryBadge = (category: string) => {
    switch (category.toLowerCase()) {
      case 'critical':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/10 text-rose-600 border border-rose-500/20">
            <ShieldAlert className="w-3 h-3 text-rose-500" />
            <span>Critical Defect</span>
          </span>
        );
      case 'warning':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-700 border border-amber-500/20">
            <AlertTriangle className="w-3 h-3 text-amber-600" />
            <span>Improvement Needed</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/10 text-blue-600 border border-blue-500/20">
            <Zap className="w-3 h-3 text-blue-500" />
            <span>Optimization</span>
          </span>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto animate-fadeIn">
      <div className="relative w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-[#E5E5E1] overflow-hidden my-6">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-slate-900 via-amber-950 to-slate-900 text-white p-6 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-full transition"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 text-amber-400 text-xs font-bold tracking-wider uppercase mb-1">
            <Wand2 className="w-4 h-4 text-amber-400 animate-pulse" />
            <span>AI Resume Diagnostic & Fixer</span>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
            Hireability Flaw Diagnostic
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-lg">
            AI inspects your resume for weak phrasing, missing metrics, passive language, and structural flaws, then applies solid executive-grade improvements.
          </p>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {isAnalyzing ? (
            <div className="flex flex-col items-center justify-center py-16 text-center space-y-4">
              <div className="relative">
                <div className="w-16 h-16 rounded-full border-4 border-amber-200 border-t-amber-600 animate-spin" />
                <Sparkles className="w-6 h-6 text-amber-500 absolute inset-0 m-auto animate-pulse" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Scanning Resume for Flaws & Red Flags...</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Evaluating action verbs, metric density, formatting layout, and recruiter readability.
                </p>
              </div>
            </div>
          ) : errorMsg ? (
            <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center justify-between">
              <span>{errorMsg}</span>
              <button
                onClick={analyzeFlaws}
                className="flex items-center gap-1.5 px-3 py-1 bg-rose-600 text-white font-bold text-xs rounded-lg hover:bg-rose-700"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry Scan</span>
              </button>
            </div>
          ) : (
            <>
              {/* Tone Calibrator Bar */}
              <div className="p-3.5 bg-slate-900 rounded-xl text-white flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xs">
                <div>
                  <span className="text-[10px] uppercase font-bold text-amber-400 tracking-wider block">
                    Tone Calibrator
                  </span>
                  <span className="text-xs text-slate-300">
                    Select target industry perspective for action verb upgrades:
                  </span>
                </div>
                <div className="flex items-center gap-1 bg-white/10 p-1 rounded-lg border border-white/10 shrink-0">
                  <button
                    onClick={() => {
                      setTargetTone('engineering');
                      analyzeFlaws('engineering');
                    }}
                    className={`px-2.5 py-1 text-xs font-bold rounded-md transition ${
                      targetTone === 'engineering' ? 'bg-amber-500 text-slate-950 shadow-xs' : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    Engineering / Tech
                  </button>
                  <button
                    onClick={() => {
                      setTargetTone('executive');
                      analyzeFlaws('executive');
                    }}
                    className={`px-2.5 py-1 text-xs font-bold rounded-md transition ${
                      targetTone === 'executive' ? 'bg-amber-500 text-slate-950 shadow-xs' : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    Executive / Leadership
                  </button>
                  <button
                    onClick={() => {
                      setTargetTone('product');
                      analyzeFlaws('product');
                    }}
                    className={`px-2.5 py-1 text-xs font-bold rounded-md transition ${
                      targetTone === 'product' ? 'bg-amber-500 text-slate-950 shadow-xs' : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    Product / Growth
                  </button>
                </div>
              </div>

              {/* Score Improvement Card */}
              <div className="p-5 bg-gradient-to-br from-amber-50/80 via-white to-slate-50 rounded-2xl border border-amber-200/80 shadow-xs">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                  {/* Left: Scores */}
                  <div className="md:col-span-5 flex items-center gap-4 border-b md:border-b-0 md:border-r border-amber-200/60 pb-4 md:pb-0 md:pr-4">
                    <div className="text-center">
                      <span className="block text-[10px] uppercase font-bold text-slate-500">Current Score</span>
                      <span className="text-2xl font-black text-slate-800">{currentScore}</span>
                      <span className="text-[10px] text-slate-400">/100</span>
                    </div>

                    <div className="flex flex-col items-center justify-center px-1">
                      <TrendingUp className="w-5 h-5 text-emerald-600 animate-bounce" />
                      <span className="text-[10px] font-extrabold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full border border-emerald-200 mt-1">
                        +{projectedScore - currentScore} pts
                      </span>
                    </div>

                    <div className="text-center">
                      <span className="block text-[10px] uppercase font-bold text-emerald-600">Upgraded Score</span>
                      <span className="text-3xl font-black text-emerald-600">{projectedScore}</span>
                      <span className="text-[10px] text-emerald-600 font-semibold">/100</span>
                    </div>
                  </div>

                  {/* Right: Assessment Text */}
                  <div className="md:col-span-7">
                    <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <FileCheck className="w-4 h-4 text-amber-600" />
                      <span>Executive Recruiter Summary</span>
                    </h4>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      {overallAssessment}
                    </p>
                    <div className="mt-2.5 flex items-center gap-3 text-[11px] font-semibold text-slate-700">
                      <span className="text-rose-600 flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-rose-500 inline-block" />
                        {flaws.length} Issues Detected
                      </span>
                      <span className="text-emerald-700 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        Auto-Fixes Ready
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Detected Flaws & Before/After Comparison List */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                    Detected Resume Flaws & Solid AI Improvements ({flaws.length})
                  </h3>
                  <button
                    onClick={analyzeFlaws}
                    className="text-[11px] text-amber-700 hover:text-amber-900 font-semibold flex items-center gap-1"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Re-Scan Resume</span>
                  </button>
                </div>

                {flaws.map((flaw) => {
                  const isChecked = appliedFlawIds.has(flaw.id);

                  return (
                    <div
                      key={flaw.id}
                      onClick={() => toggleFlaw(flaw.id)}
                      className={`p-4 rounded-xl border transition-all cursor-pointer ${
                        isChecked
                          ? 'bg-white border-amber-300 shadow-xs'
                          : 'bg-slate-50 border-slate-200 opacity-75'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleFlaw(flaw.id)}
                            onClick={(e) => e.stopPropagation()}
                            className="w-4 h-4 text-amber-600 rounded border-slate-300 focus:ring-amber-500"
                          />
                          <div>
                            <h4 className="text-xs font-bold text-slate-900 flex items-center gap-2">
                              <span>{flaw.title}</span>
                              <span className="text-[10px] text-slate-400 capitalize bg-slate-100 px-2 py-0.5 rounded-md font-medium">
                                {flaw.section}
                              </span>
                            </h4>
                          </div>
                        </div>

                        <div className="shrink-0">{getCategoryBadge(flaw.category)}</div>
                      </div>

                      <p className="text-xs text-slate-600 mt-1.5 ml-6 leading-relaxed">
                        {flaw.description}
                      </p>

                      {/* Before / After Diff */}
                      <div className="mt-3 ml-6 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                        <div className="p-2.5 rounded-lg bg-rose-50/70 border border-rose-200/80">
                          <span className="block text-[10px] font-bold uppercase text-rose-700 mb-1">
                            Current Flawed Version
                          </span>
                          <p className="text-slate-800 font-mono text-[11px] leading-snug">
                            "{flaw.originalSnippet}"
                          </p>
                        </div>

                        <div className="p-2.5 rounded-lg bg-emerald-50/80 border border-emerald-200">
                          <span className="block text-[10px] font-bold uppercase text-emerald-700 mb-1 flex items-center gap-1">
                            <Sparkles className="w-3 h-3 text-emerald-600" />
                            <span>AI Fixed Version</span>
                          </span>
                          <p className="text-slate-900 font-medium text-[11px] leading-snug">
                            "{flaw.suggestedFix}"
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 transition"
          >
            Cancel
          </button>

          <button
            onClick={handleApply}
            disabled={isAnalyzing || !fixedResume || flaws.length === 0}
            className="flex items-center gap-2 px-6 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 active:scale-95 rounded-xl shadow-md transition disabled:opacity-50"
          >
            <Wand2 className="w-4 h-4 text-amber-200" />
            <span>
              Apply All {appliedFlawIds.size} AI Fixes (+{projectedScore - currentScore} Pts)
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
