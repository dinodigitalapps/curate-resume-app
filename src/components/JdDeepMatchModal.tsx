import React, { useState } from 'react';
import {
  Target,
  Sparkles,
  X,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Zap,
  RefreshCw,
  PlusCircle,
  FileSearch,
  Check,
  Search,
  Copy,
  ShieldAlert,
  Terminal,
  Filter
} from 'lucide-react';
import { ResumeData } from '../types';

interface JdDeepMatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentResume: ResumeData;
  onApplyInjection: (updatedResume: ResumeData, message: string) => void;
}

export const JdDeepMatchModal: React.FC<JdDeepMatchModalProps> = ({
  isOpen,
  onClose,
  currentResume,
  onApplyInjection,
}) => {
  const [jdText, setJdText] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [result, setResult] = useState<any | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [injected, setInjected] = useState<boolean>(false);
  const [copiedQueryIdx, setCopiedQueryIdx] = useState<number | null>(null);

  if (!isOpen) return null;

  const handleCopyQuery = (query: string, index: number) => {
    navigator.clipboard.writeText(query);
    setCopiedQueryIdx(index);
    setTimeout(() => setCopiedQueryIdx(null), 2000);
  };

  const handleRunMatch = async () => {
    if (!jdText.trim()) return;
    setIsAnalyzing(true);
    setErrorMsg(null);
    setResult(null);
    setInjected(false);

    try {
      const res = await fetch('/api/parse-jd-deep-match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobDescription: jdText,
          resume: currentResume,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setResult(data.matchResult);
      } else {
        setErrorMsg(data.error || 'Failed to parse job description deep match.');
      }
    } catch (err: any) {
      console.error('Error deep matching JD:', err);
      setErrorMsg('Network error while running JD Deep Match.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleInjectKeywords = () => {
    if (!result) return;

    const plan = result.keywordInjectionPlan || {};
    const missingHard = result.hardSkillsMissing || [];
    const missingTools = result.toolsMissing || [];
    const allMissing = Array.from(new Set([...missingHard, ...missingTools]));

    if (!allMissing.length) {
      onClose();
      return;
    }

    // Clone resume & inject into skills
    const updatedResume: ResumeData = { ...currentResume };
    const categoryName = plan.newSkillCategory || `${result.jobTitle || 'Target Role'} Core Tech`;

    const existingSkillCatIdx = updatedResume.skills.findIndex(
      (s) => s.category.toLowerCase().includes(categoryName.toLowerCase()) || s.category.toLowerCase().includes('core')
    );

    if (existingSkillCatIdx >= 0) {
      const existing = updatedResume.skills[existingSkillCatIdx].skills;
      const merged = Array.from(new Set([...existing, ...allMissing]));
      updatedResume.skills[existingSkillCatIdx].skills = merged;
    } else {
      updatedResume.skills = [
        {
          id: `sk-jd-${Date.now()}`,
          category: categoryName,
          skills: allMissing,
        },
        ...updatedResume.skills,
      ];
    }

    if (plan.suggestedSummaryAddition && updatedResume.summary) {
      updatedResume.summary = `${updatedResume.summary} ${plan.suggestedSummaryAddition}`;
    }

    setInjected(true);
    onApplyInjection(
      updatedResume,
      `Injected ${allMissing.length} high-impact ATS keywords from target JD (${result.jobTitle || 'Role'})`
    );
    setTimeout(() => {
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto animate-fadeIn">
      <div className="relative w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-[#E5E5E1] overflow-hidden my-6">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white p-6 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-full transition"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 text-blue-400 text-xs font-bold tracking-wider uppercase mb-1">
            <FileSearch className="w-4 h-4 text-blue-400" />
            <span>Deep JD Match & Keyword Gap Engine</span>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
            Job Description Deep-Match Parser
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-lg">
            Paste raw Job Description text to extract required skills, tools, and metrics, then auto-bridge keyword gaps for ATS validation.
          </p>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-5 max-h-[72vh] overflow-y-auto">
          {/* Input Textarea */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider">
              Paste Target Job Description (Raw Text)
            </label>
            <textarea
              value={jdText}
              onChange={(e) => setJdText(e.target.value)}
              placeholder="Paste the full job description text here (e.g., Senior Full Stack Engineer at Stripe... Requirements: React, TypeScript, Node.js, AWS, PostgreSQL, Docker)..."
              rows={4}
              className="w-full p-3 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-sans resize-none transition"
            />
          </div>

          {/* Action Button */}
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-slate-500 font-medium">
              {jdText.trim().length > 0 ? `${jdText.trim().split(/\s+/).length} words detected` : 'No text entered yet'}
            </span>

            <button
              onClick={handleRunMatch}
              disabled={isAnalyzing || !jdText.trim()}
              className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-bold text-xs rounded-xl shadow-md disabled:opacity-50 transition"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>Parsing JD Entities & Keyword Gap...</span>
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4 text-amber-300" />
                  <span>Run Deep ATS Match Engine</span>
                </>
              )}
            </button>
          </div>

          {errorMsg && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center justify-between">
              <span>{errorMsg}</span>
              <button
                onClick={handleRunMatch}
                className="px-3 py-1 bg-rose-600 text-white font-bold text-xs rounded-lg hover:bg-rose-700"
              >
                Retry
              </button>
            </div>
          )}

          {/* Result View */}
          {result && (
            <div className="space-y-4 pt-2 border-t border-slate-200 animate-fadeIn">
              {/* Score Header */}
              <div className="p-4 bg-gradient-to-r from-slate-900 to-blue-950 text-white rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-blue-300 uppercase tracking-wider block">
                    Target Role: {result.jobTitle || 'Role Match'} {result.companyName ? `at ${result.companyName}` : ''}
                  </span>
                  <h3 className="text-sm font-bold text-white mt-0.5">{result.summary}</h3>
                </div>

                <div className="text-center shrink-0 pl-4 border-l border-slate-700">
                  <span className="text-3xl font-black text-emerald-400">{result.matchScore}%</span>
                  <span className="block text-[10px] text-slate-300 font-semibold uppercase">Keyword Match</span>
                </div>
              </div>

              {/* Grid: Hard Skills & Tools */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Found Skills */}
                <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200">
                  <h4 className="text-xs font-bold text-emerald-900 flex items-center gap-1.5 mb-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Matched Keywords ({result.hardSkillsFound?.length + result.toolsFound?.length || 0})</span>
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {[...(result.hardSkillsFound || []), ...(result.toolsFound || [])].map((kw, i) => (
                      <span key={i} className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[11px] font-semibold rounded-md border border-emerald-200/80">
                        ✓ {kw}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Missing Skills */}
                <div className="p-4 rounded-xl bg-rose-50/70 border border-rose-200">
                  <h4 className="text-xs font-bold text-rose-900 flex items-center gap-1.5 mb-2">
                    <AlertTriangle className="w-4 h-4 text-rose-600" />
                    <span>Missing High-Impact Keywords (Gap)</span>
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {[...(result.hardSkillsMissing || []), ...(result.toolsMissing || [])].map((kw, i) => (
                      <span key={i} className="px-2 py-0.5 bg-rose-100 text-rose-800 text-[11px] font-semibold rounded-md border border-rose-200/80">
                        + {kw}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* 1. Recruiter Boolean Query Emulation */}
              {result.booleanSearchQueries && result.booleanSearchQueries.length > 0 && (
                <div className="p-4 bg-slate-900 text-white rounded-2xl space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <div className="flex items-center gap-2">
                      <Terminal className="w-4 h-4 text-purple-400" />
                      <h4 className="text-xs font-bold text-white tracking-wide uppercase">
                        Recruiter Boolean Query Sourcing Emulation
                      </h4>
                    </div>
                    <span className="text-[10px] bg-purple-500/20 text-purple-300 font-mono px-2 py-0.5 rounded border border-purple-500/30">
                      Recruiter Database Filters
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {result.booleanSearchQueries.map((item: any, idx: number) => (
                      <div key={idx} className="p-3 bg-slate-950/80 border border-slate-800 rounded-xl space-y-1.5">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-semibold text-slate-300">{item.purpose}</span>
                          <div className="flex items-center gap-2">
                            {item.matchedInResume ? (
                              <span className="px-2 py-0.2 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold text-[10px]">
                                ✓ Resume Matches Query
                              </span>
                            ) : (
                              <span className="px-2 py-0.2 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30 font-bold text-[10px]">
                                ⚠️ Exact Term Mismatch
                              </span>
                            )}
                            <button
                              onClick={() => handleCopyQuery(item.query, idx)}
                              className="p-1 text-slate-400 hover:text-white hover:bg-slate-800 rounded transition"
                              title="Copy Boolean Query"
                            >
                              {copiedQueryIdx === idx ? (
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        </div>

                        <code className="block text-[11px] font-mono text-purple-300 bg-black/40 p-2 rounded-lg border border-purple-900/40 break-all select-all">
                          {item.query}
                        </code>

                        {item.mismatchDetails && (
                          <p className="text-[10.5px] text-amber-300/90 italic flex items-center gap-1 pt-0.5">
                            <AlertTriangle className="w-3 h-3 text-amber-400 shrink-0" />
                            <span>{item.mismatchDetails}</span>
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 2. Hard Gate & Knockout Requirement Detection */}
              {result.knockoutRequirements && result.knockoutRequirements.length > 0 && (
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                    <div className="flex items-center gap-2">
                      <ShieldAlert className="w-4 h-4 text-rose-600" />
                      <h4 className="text-xs font-bold text-slate-900 tracking-wide uppercase">
                        Hard Gate & Knockout Requirement Analysis
                      </h4>
                    </div>
                    <span className="text-[10px] bg-rose-100 text-rose-800 font-bold px-2 py-0.5 rounded">
                      Initial Screening Eligibility
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-2">
                    {result.knockoutRequirements.map((ko: any, idx: number) => {
                      const isSatisfied = ko.status === 'satisfied';
                      return (
                        <div
                          key={idx}
                          className={`p-3 rounded-xl border flex items-start justify-between gap-3 ${
                            isSatisfied
                              ? 'bg-emerald-50/60 border-emerald-200'
                              : 'bg-rose-50/60 border-rose-200'
                          }`}
                        >
                          <div className="space-y-0.5 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-xs text-slate-900">
                                {ko.requirement}
                              </span>
                              <span className="text-[9.5px] uppercase tracking-wider font-bold px-1.5 py-0.2 rounded bg-slate-200 text-slate-700">
                                {ko.category}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-600">{ko.detail}</p>
                          </div>

                          <div className="shrink-0">
                            {isSatisfied ? (
                              <span className="flex items-center gap-1 text-emerald-700 font-bold text-[11px] bg-emerald-100 px-2 py-0.5 rounded-md border border-emerald-200">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                <span>Passed</span>
                              </span>
                            ) : (
                              <span className="flex items-center gap-1 text-rose-700 font-bold text-[11px] bg-rose-100 px-2 py-0.5 rounded-md border border-rose-200">
                                <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                                <span>Knockout Risk</span>
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Auto Inject Banner */}
              {((result.hardSkillsMissing && result.hardSkillsMissing.length > 0) || (result.toolsMissing && result.toolsMissing.length > 0)) && (
                <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-between gap-3">
                  <div>
                    <h4 className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-amber-600" />
                      <span>1-Click Keyword Injection Plan Ready</span>
                    </h4>
                    <p className="text-[11px] text-amber-800 mt-0.5">
                      Bridge your gap by automatically injecting missing target tools & skills into your resume skill categories.
                    </p>
                  </div>

                  <button
                    onClick={handleInjectKeywords}
                    disabled={injected}
                    className="flex items-center gap-1.5 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl shadow-xs transition shrink-0"
                  >
                    {injected ? (
                      <>
                        <Check className="w-4 h-4 text-white" />
                        <span>Injected!</span>
                      </>
                    ) : (
                      <>
                        <PlusCircle className="w-4 h-4" />
                        <span>Inject Keywords</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
