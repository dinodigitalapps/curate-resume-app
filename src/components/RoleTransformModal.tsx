import React, { useState } from 'react';
import { Sparkles, Wand2, Briefcase, CheckCircle2, ArrowRight, Loader2, X, Target, Zap, SlidersHorizontal, ShieldCheck } from 'lucide-react';
import { ResumeData } from '../types';

interface RoleTransformModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentResume: ResumeData;
  onApplyTransformedResume: (transformed: ResumeData, keyChanges: string[], targetRoleName: string) => void;
}

const POPULAR_ROLES = [
  'Senior Full Stack Engineer',
  'Senior Product Manager',
  'Data Scientist & AI Specialist',
  'DevOps & Cloud Architect',
  'Cybersecurity Analyst',
  'UX/UI Product Designer',
  'Financial & Risk Analyst',
  'Digital Marketing Director',
];

const SENIORITY_LEVELS = ['Entry-Level', 'Mid-Senior Level', 'Senior / Lead', 'Staff / Principal', 'Executive / VP'];

const INDUSTRY_DOMAINS = ['Tech / SaaS', 'FinTech & Banking', 'Healthcare & Bio', 'E-Commerce & Retail', 'Consulting & Strategy'];

export const RoleTransformModal: React.FC<RoleTransformModalProps> = ({
  isOpen,
  onClose,
  currentResume,
  onApplyTransformedResume,
}) => {
  const [targetRole, setTargetRole] = useState<string>('');
  const [seniorityLevel, setSeniorityLevel] = useState<string>('Senior / Lead');
  const [industryFocus, setIndustryFocus] = useState<string>('Tech / SaaS');
  const [customNotes, setCustomNotes] = useState<string>('');
  
  const [isTransforming, setIsTransforming] = useState<boolean>(false);
  const [loadingStep, setLoadingStep] = useState<number>(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleTransform = async () => {
    if (!targetRole.trim()) {
      setErrorMsg('Please enter or select a target role to proceed.');
      return;
    }

    setErrorMsg(null);
    setIsTransforming(true);
    setLoadingStep(1);

    // Simulated progress steps for smooth UX feedback
    const timer1 = setTimeout(() => setLoadingStep(2), 1200);
    const timer2 = setTimeout(() => setLoadingStep(3), 2600);

    try {
      const res = await fetch('/api/transform-for-role', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resume: currentResume,
          targetRole: targetRole.trim(),
          seniorityLevel,
          industryFocus,
          customNotes: customNotes.trim(),
        }),
      });

      const data = await res.json();
      clearTimeout(timer1);
      clearTimeout(timer2);

      if (data.success && data.transformedResume) {
        setLoadingStep(4);
        setTimeout(() => {
          onApplyTransformedResume(data.transformedResume, data.keyChanges || [], targetRole.trim());
          setIsTransforming(false);
          onClose();
        }, 500);
      } else {
        setErrorMsg(data.error || 'Failed to transform resume. Please try again.');
        setIsTransforming(false);
      }
    } catch (err: any) {
      clearTimeout(timer1);
      clearTimeout(timer2);
      console.error('Role transformation error:', err);
      setErrorMsg(err.message || 'An unexpected error occurred during transformation.');
      setIsTransforming(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto animate-fadeIn">
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-[#E5E5E1] overflow-hidden my-8">
        {/* Header */}
        <div className="bg-linear-to-r from-slate-900 via-slate-800 to-blue-950 text-white p-6 relative">
          <button
            onClick={onClose}
            disabled={isTransforming}
            className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-full transition"
          >
            <X className="w-5 h-5" />
          </button>
          
          <div className="flex items-center gap-2 text-blue-400 text-xs font-bold tracking-wider uppercase mb-1">
            <Sparkles className="w-4 h-4 text-blue-400 animate-pulse" />
            <span>AI Target Role Transformer</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
            Transform Resume for Any Target Role
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-lg">
            Specify the job role you are aiming for. AI will instantly rewrite your summary, tailor experience bullets with metric-driven achievements, and curate target skills.
          </p>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6">
          {errorMsg && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
              <Zap className="w-4 h-4 text-rose-500 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Loading Overlay State */}
          {isTransforming ? (
            <div className="py-12 px-4 flex flex-col items-center justify-center text-center space-y-4">
              <div className="relative flex items-center justify-center w-16 h-16 rounded-full bg-blue-50 border-2 border-blue-200 text-blue-600">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                <Wand2 className="w-4 h-4 absolute text-blue-500" />
              </div>

              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Transforming Resume for "{targetRole}"
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Our AI resume architect is tailoring your profile for high ATS match scores...
                </p>
              </div>

              {/* Progress Steps */}
              <div className="w-full max-w-md bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2 text-left text-xs">
                <div className={`flex items-center gap-2 ${loadingStep >= 1 ? 'text-blue-600 font-semibold' : 'text-slate-400'}`}>
                  {loadingStep > 1 ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  ) : (
                    <Loader2 className="w-4 h-4 animate-spin text-blue-600 shrink-0" />
                  )}
                  <span>Analyzing target role expectations & ATS keywords...</span>
                </div>

                <div className={`flex items-center gap-2 ${loadingStep >= 2 ? 'text-blue-600 font-semibold' : 'text-slate-400'}`}>
                  {loadingStep > 2 ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  ) : loadingStep === 2 ? (
                    <Loader2 className="w-4 h-4 animate-spin text-blue-600 shrink-0" />
                  ) : (
                    <div className="w-4 h-4 rounded-full border border-slate-300 shrink-0" />
                  )}
                  <span>Crafting executive summary & position headlines...</span>
                </div>

                <div className={`flex items-center gap-2 ${loadingStep >= 3 ? 'text-blue-600 font-semibold' : 'text-slate-400'}`}>
                  {loadingStep > 3 ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  ) : loadingStep === 3 ? (
                    <Loader2 className="w-4 h-4 animate-spin text-blue-600 shrink-0" />
                  ) : (
                    <div className="w-4 h-4 rounded-full border border-slate-300 shrink-0" />
                  )}
                  <span>Rewriting work experience bullets with metrics & active verbs...</span>
                </div>

                <div className={`flex items-center gap-2 ${loadingStep >= 4 ? 'text-emerald-600 font-semibold' : 'text-slate-400'}`}>
                  {loadingStep >= 4 ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  ) : (
                    <div className="w-4 h-4 rounded-full border border-slate-300 shrink-0" />
                  )}
                  <span>Synthesizing technical skill matrix & finalizing 1-page fit...</span>
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Target Role Input */}
              <div>
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-2 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Target className="w-4 h-4 text-blue-600" />
                    Target Job Title / Role <span className="text-rose-500">*</span>
                  </span>
                  <span className="text-[11px] text-slate-400 normal-case">e.g., Staff Software Engineer</span>
                </label>

                <div className="relative">
                  <input
                    type="text"
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    placeholder="Enter target job title (e.g., Senior Full Stack Developer)..."
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100 rounded-xl text-sm font-semibold text-slate-900 transition outline-hidden"
                    autoFocus
                  />
                  {targetRole && (
                    <button
                      onClick={() => setTargetRole('')}
                      className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 text-xs px-1.5 py-0.5 rounded bg-slate-200"
                    >
                      Clear
                    </button>
                  )}
                </div>

                {/* Quick Presets Pills */}
                <div className="mt-3">
                  <span className="text-[11px] font-semibold text-slate-500 block mb-1.5">
                    Popular Target Roles (Click to select):
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {POPULAR_ROLES.map((role) => (
                      <button
                        key={role}
                        type="button"
                        onClick={() => setTargetRole(role)}
                        className={`text-xs px-2.5 py-1 rounded-lg border transition ${
                          targetRole === role
                            ? 'bg-blue-600 text-white border-blue-600 font-semibold shadow-xs'
                            : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                        }`}
                      >
                        {role}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Seniority & Industry Selectors */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Target Seniority Level:
                  </label>
                  <select
                    value={seniorityLevel}
                    onChange={(e) => setSeniorityLevel(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:border-blue-500 outline-hidden"
                  >
                    {SENIORITY_LEVELS.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Target Industry Domain:
                  </label>
                  <select
                    value={industryFocus}
                    onChange={(e) => setIndustryFocus(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:border-blue-500 outline-hidden"
                  >
                    {INDUSTRY_DOMAINS.map((domain) => (
                      <option key={domain} value={domain}>
                        {domain}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Custom Focus / Special Notes */}
              <div className="pt-2 border-t border-slate-100">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Optional Special Instructions / Key Focus:
                </label>
                <input
                  type="text"
                  value={customNotes}
                  onChange={(e) => setCustomNotes(e.target.value)}
                  placeholder="e.g. Emphasize React Native, highlight team leadership & AWS cloud cost reduction..."
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 focus:border-blue-500 rounded-xl text-xs text-slate-800 outline-hidden"
                />
              </div>

              {/* Highlights Feature Banner */}
              <div className="p-3.5 bg-blue-50/70 border border-blue-100 rounded-xl flex items-start gap-3 text-xs text-blue-900">
                <ShieldCheck className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <span className="font-bold text-blue-950 block">One-Click Transformation Guarantee</span>
                  <p className="text-[11px] text-blue-800 leading-relaxed">
                    Transforms work experience into high-impact action bullets, populates role-relevant technical keywords, and maintains crisp 1-page formatting.
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleTransform}
                  className="flex items-center gap-2 px-6 py-2.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:scale-95 rounded-xl shadow-md transition"
                >
                  <Wand2 className="w-4 h-4 text-blue-200" />
                  <span>Transform Resume for Role</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
