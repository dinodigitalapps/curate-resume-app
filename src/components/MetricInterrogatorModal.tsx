import React, { useState } from 'react';
import { Sparkles, X, Calculator, Check, AlertTriangle, CheckCircle2, Wrench, Users, TrendingUp, Layers } from 'lucide-react';

interface MetricInterrogatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  originalBullet: string;
  contextRole?: string;
  onApplySynthesizedBullet: (newBullet: string) => void;
}

export const MetricInterrogatorModal: React.FC<MetricInterrogatorModalProps> = ({
  isOpen,
  onClose,
  originalBullet,
  contextRole = 'Professional',
  onApplySynthesizedBullet,
}) => {
  const [scale, setScale] = useState<string>('');
  const [impact, setImpact] = useState<string>('');
  const [tools, setTools] = useState<string>('');
  const [teamSize, setTeamSize] = useState<string>('');
  const [additionalContext, setAdditionalContext] = useState<string>('');

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [synthesizedResult, setSynthesizedResult] = useState<{
    synthesizedBullet: string;
    alternativeBullet: string;
    explanation: string;
  } | null>(null);

  if (!isOpen) return null;

  // Heuristic check for weak verbs & missing numbers
  const hasNumbers = /\d+/.test(originalBullet);
  const weakVerbsPattern = /(responsible for|worked on|helped with|assisted in|handled|managed|involved in)/i;
  const isWeak = !hasNumbers || weakVerbsPattern.test(originalBullet);

  const handleSynthesize = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/metric-interrogator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bullet: originalBullet,
          contextRole,
          answers: {
            scale,
            impact,
            tools,
            teamSize,
            additionalContext,
          },
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSynthesizedResult({
          synthesizedBullet: data.synthesizedBullet,
          alternativeBullet: data.alternativeBullet,
          explanation: data.explanation,
        });
      }
    } catch (err) {
      console.error('Error in metric interrogator:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-xl w-full p-6 space-y-5 my-8">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">Interactive Metric Interrogator</h3>
              <p className="text-xs text-slate-500">Transform passive claims into quantified STAR accomplishment statements</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Target Bullet & Heuristic Diagnostic Badge */}
        <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-wider font-bold text-slate-500">
              Original Target Bullet Point:
            </span>
            {isWeak ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-md border border-amber-200">
                <AlertTriangle className="w-3 h-3 text-amber-600" />
                Unquantified / Weak Phrasing
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md border border-emerald-200">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                Metrics Present
              </span>
            )}
          </div>
          <p className="text-xs font-medium text-slate-800 italic">"{originalBullet}"</p>
        </div>

        {/* Targeted Interrogation Prompts */}
        <div className="space-y-3">
          <label className="block text-xs font-bold text-slate-800">
            <div className="flex items-center gap-1 text-slate-900">
              <Layers className="w-3.5 h-3.5 text-amber-600" />
              <span>1. Scale & System Scope</span>
            </div>
            <span className="block text-[11px] font-normal text-slate-500 mt-0.5">
              What was the size of the team, dataset, or user base affected?
            </span>
            <input
              type="text"
              value={scale}
              onChange={(e) => setScale(e.target.value)}
              placeholder="e.g., 500k monthly active users, 12 microservices, 10M daily requests"
              className="mt-1 w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
            />
          </label>

          <label className="block text-xs font-bold text-slate-800">
            <div className="flex items-center gap-1 text-slate-900">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
              <span>2. Business & Technical Impact</span>
            </div>
            <span className="block text-[11px] font-normal text-slate-500 mt-0.5">
              What was the exact percentage or dollar amount of time/money saved?
            </span>
            <input
              type="text"
              value={impact}
              onChange={(e) => setImpact(e.target.value)}
              placeholder="e.g., Lowered p99 latency from 450ms to 65ms, saved $180k annually"
              className="mt-1 w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
            />
          </label>

          <label className="block text-xs font-bold text-slate-800">
            <div className="flex items-center gap-1 text-slate-900">
              <Wrench className="w-3.5 h-3.5 text-blue-600" />
              <span>3. Frameworks, Architectures & Tools Used</span>
            </div>
            <span className="block text-[11px] font-normal text-slate-500 mt-0.5">
              What specific frameworks, architectures, or tools did you use?
            </span>
            <input
              type="text"
              value={tools}
              onChange={(e) => setTools(e.target.value)}
              placeholder="e.g., PostgreSQL, Redis, Docker, Kubernetes, AWS, Go"
              className="mt-1 w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
            />
          </label>

          <label className="block text-xs font-bold text-slate-800">
            <div className="flex items-center gap-1 text-slate-900">
              <Users className="w-3.5 h-3.5 text-purple-600" />
              <span>4. Team & Leadership Scope</span>
            </div>
            <span className="block text-[11px] font-normal text-slate-500 mt-0.5">
              How large was the team led, or cross-functional stakeholders collaborated with?
            </span>
            <input
              type="text"
              value={teamSize}
              onChange={(e) => setTeamSize(e.target.value)}
              placeholder="e.g., Led 6 engineers, collaborated across 3 product squads"
              className="mt-1 w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
            />
          </label>
        </div>

        {/* Action Button */}
        {!synthesizedResult && (
          <button
            onClick={handleSynthesize}
            disabled={isLoading}
            className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 active:scale-98 text-slate-900 font-bold text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isLoading ? (
              <span>Synthesizing STAR Bullet with Gemini AI...</span>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Synthesize STAR Accomplishment Bullet</span>
              </>
            )}
          </button>
        )}

        {/* Synthesized STAR Options Output */}
        {synthesizedResult && (
          <div className="space-y-3 pt-2 border-t border-slate-200 animate-fadeIn">
            <div className="text-xs font-bold text-slate-900 flex items-center justify-between">
              <span>Synthesized STAR Accomplishment Statements</span>
              <span className="text-[10px] text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded font-semibold border border-emerald-200">
                STAR Format
              </span>
            </div>

            {/* Before vs After comparison card */}
            <div className="p-3 bg-emerald-50/80 border border-emerald-200 rounded-xl space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-emerald-950">Option 1 (Primary STAR Format):</p>
                <span className="text-[10px] text-emerald-700 font-semibold">Recommended</span>
              </div>
              <p className="text-xs text-slate-900 font-medium leading-relaxed">
                "{synthesizedResult.synthesizedBullet}"
              </p>
              <div className="pt-1 flex items-center justify-between">
                <span className="text-[10px] text-slate-500 italic">
                  {synthesizedResult.explanation}
                </span>
                <button
                  onClick={() => {
                    onApplySynthesizedBullet(synthesizedResult.synthesizedBullet);
                    onClose();
                  }}
                  className="flex items-center gap-1.5 px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-2xs transition shrink-0"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Apply Option 1</span>
                </button>
              </div>
            </div>

            {/* Option 2: Executive Format */}
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
              <p className="text-xs font-bold text-slate-800">Option 2 (Alternative Executive Impact):</p>
              <p className="text-xs text-slate-700 leading-relaxed font-medium">
                "{synthesizedResult.alternativeBullet}"
              </p>
              <div className="pt-1 flex justify-end">
                <button
                  onClick={() => {
                    onApplySynthesizedBullet(synthesizedResult.alternativeBullet);
                    onClose();
                  }}
                  className="flex items-center gap-1.5 px-3 py-1 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-lg transition"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Apply Option 2</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

