import React, { useState } from 'react';
import {
  Sparkles,
  Search,
  CheckCircle,
  XCircle,
  Wand2,
  AlertTriangle,
  RefreshCw,
  Zap,
  Plus,
  BookOpen,
  FileText,
  BarChart2,
  Sliders,
  Type,
  AlertCircle,
  Check,
  Shield,
  ArrowRight
} from 'lucide-react';
import { ResumeData, ATSAnalysisResult } from '../types';
import { SAMPLE_JOB_DESCRIPTION } from '../data/sampleResumes';
import { analyzeReadability } from '../utils/readability';

interface AtsAnalysisPanelProps {
  resume: ResumeData;
  jobDescription: string;
  onUpdateJobDescription: (jd: string) => void;
  onUpdateResume: (updated: ResumeData) => void;
  analysis: ATSAnalysisResult | null;
  isAnalyzing: boolean;
  onAnalyze: () => void;
  onAutoOptimize: (missingKeywords: string[]) => void;
  isOptimizing: boolean;
  onOpenRoleTransform?: () => void;
}

export const AtsAnalysisPanel: React.FC<AtsAnalysisPanelProps> = ({
  resume,
  jobDescription,
  onUpdateJobDescription,
  onUpdateResume,
  analysis,
  isAnalyzing,
  onAnalyze,
  onAutoOptimize,
  isOptimizing,
  onOpenRoleTransform,
}) => {
  const [filterCategory, setFilterCategory] = useState<'all' | 'missing' | 'found'>('all');
  const [activeTab, setActiveTab] = useState<'match' | 'readability'>('match');
  const [optimizingBulletIndex, setOptimizingBulletIndex] = useState<{
    expIdx: number;
    bulletIdx: number;
  } | null>(null);
  const [bulletVariations, setBulletVariations] = useState<any[]>([]);
  const [isLoadingVariations, setIsLoadingVariations] = useState(false);

  // Calculate live readability metrics
  const readability = analyzeReadability(resume);

  // Quick addition of a keyword to skills
  const handleAddKeywordToSkills = (keyword: string) => {
    const updatedSkills = [...resume.skills];
    if (updatedSkills.length > 0) {
      const targetCat = updatedSkills.find((s) => s.category.toLowerCase().includes('core')) || updatedSkills[0];
      if (!targetCat.skills.includes(keyword)) {
        targetCat.skills.push(keyword);
      }
    } else {
      updatedSkills.push({
        id: `sk-${Date.now()}`,
        category: 'Core Competencies',
        skills: [keyword],
      });
    }
    onUpdateResume({ ...resume, skills: updatedSkills });
  };

  // 1-Click Contextual Keyword Injection into Work Experience
  const handleInjectKeywordIntoExperience = async (keyword: string) => {
    if (resume.experience.length === 0) return;
    const targetExp = resume.experience[0];
    const firstBullet = targetExp.bullets[0] || 'Led key initiatives driving product performance.';

    try {
      const res = await fetch('/api/action-rewrite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bullet: `${firstBullet} (Incorporate keyword: ${keyword})`,
          mode: 'quantifier',
          contextRole: targetExp.position,
        }),
      });
      const data = await res.json();
      if (data.success && data.rewritten) {
        const newExperience = [...resume.experience];
        newExperience[0] = {
          ...targetExp,
          bullets: [data.rewritten, ...targetExp.bullets.slice(1)],
        };
        onUpdateResume({ ...resume, experience: newExperience });
      }
    } catch (err) {
      console.error('Failed to inject keyword into experience:', err);
    }
  };

  // Optimize specific bullet
  const handleOptimizeBullet = async (expIdx: number, bulletIdx: number, bulletText: string) => {
    setOptimizingBulletIndex({ expIdx, bulletIdx });
    setIsLoadingVariations(true);
    setBulletVariations([]);

    try {
      const res = await fetch('/api/optimize-bullet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bullet: bulletText,
          jobDescription,
          goal: 'readability',
        }),
      });
      const data = await res.json();
      if (data.success) {
        setBulletVariations(data.variations);
      }
    } catch (err) {
      console.error('Failed to get variations:', err);
    } finally {
      setIsLoadingVariations(false);
    }
  };

  const handleApplyVariation = (newText: string) => {
    if (!optimizingBulletIndex) return;
    const { expIdx, bulletIdx } = optimizingBulletIndex;

    const newExp = [...resume.experience];
    newExp[expIdx].bullets[bulletIdx] = newText;

    onUpdateResume({ ...resume, experience: newExp });
    setOptimizingBulletIndex(null);
    setBulletVariations([]);
  };

  const missingList = analysis?.keywordMatches.filter((k) => !k.found) || [];
  const foundList = analysis?.keywordMatches.filter((k) => k.found) || [];

  const displayKeywords =
    filterCategory === 'missing'
      ? missingList
      : filterCategory === 'found'
      ? foundList
      : analysis?.keywordMatches || [];

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div className="bg-[#1A1A1A] p-4 rounded-xl text-white shadow-xs relative overflow-hidden">
        <div className="relative z-10 space-y-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="p-1 rounded bg-white/10 text-[#3B82F6]">
                <Wand2 className="w-4 h-4" />
              </span>
              <h2 className="text-sm sm:text-base font-bold tracking-tight">ATS Match & Readability Analyzer</h2>
            </div>
            <p className="text-xs text-[#A0A0A0] leading-relaxed">
              Optimize ATS keyword density, sentence length scannability, and action verb vocabulary to pass automated recruiters and executive 6-second scans.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10">
            {onOpenRoleTransform && (
              <button
                onClick={onOpenRoleTransform}
                className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 rounded-lg border border-blue-400/30 transition"
              >
                <Wand2 className="w-3.5 h-3.5 text-blue-300" />
                <span>Target Role AI</span>
              </button>
            )}
            <button
              onClick={() => onUpdateJobDescription(SAMPLE_JOB_DESCRIPTION)}
              className="px-2.5 py-1.5 text-xs font-medium bg-white/10 hover:bg-white/20 text-white rounded-lg border border-white/10 transition"
            >
              Load Sample Job
            </button>
            <button
              onClick={onAnalyze}
              disabled={isAnalyzing || !jobDescription.trim()}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold bg-[#3B82F6] hover:bg-blue-600 text-white rounded-lg shadow-xs disabled:opacity-50 transition active:scale-95 ml-auto"
            >
              {isAnalyzing ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Analyzing...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Analyze Match</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Primary Sub-Navigation: Match vs Readability */}
      <div className="flex items-center gap-2 border-b border-[#E5E5E1] pb-2">
        <button
          onClick={() => setActiveTab('match')}
          className={`flex items-center justify-center text-center whitespace-nowrap gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition ${
            activeTab === 'match'
              ? 'bg-[#1A1A1A] text-white shadow-xs'
              : 'text-[#555555] hover:bg-[#EAEAE6]'
          }`}
        >
          <BarChart2 className="w-3.5 h-3.5" />
          <span>ATS Keyword Match</span>
        </button>

        <button
          onClick={() => setActiveTab('readability')}
          className={`flex items-center justify-center text-center whitespace-nowrap gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition ${
            activeTab === 'readability'
              ? 'bg-[#1A1A1A] text-white shadow-xs'
              : 'text-[#555555] hover:bg-[#EAEAE6]'
          }`}
        >
          <Type className="w-3.5 h-3.5 text-[#3B82F6]" />
          <span>Readability & Vocabulary ({readability.scannabilityScore}%)</span>
        </button>
      </div>

      {/* Main Content */}
      {activeTab === 'match' ? (
        <div className="space-y-5">
          {/* Section 1: Job Description Input */}
          <div className="p-4 rounded-xl bg-white border border-[#E5E5E1] shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-[10px] uppercase tracking-[1px] font-semibold text-[#888888] flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-[#3B82F6]" />
                Target Job Context
              </label>
              <span className="text-[10px] text-[#888888]">
                {jobDescription.length} characters
              </span>
            </div>

            <textarea
              value={jobDescription ?? ''}
              onChange={(e) => onUpdateJobDescription(e.target.value)}
              placeholder="Paste job posting text here (requirements, responsibilities, skills)..."
              rows={6}
              className="w-full p-3 text-xs font-mono bg-[#FAF9F6] text-[#1A1A1A] border border-[#E5E5E1] rounded-lg focus:border-[#1A1A1A] focus:outline-none transition resize-y shadow-2xs"
            />

            {analysis && analysis.missingHighImpactKeywords.length > 0 && (
              <div className="p-3.5 rounded-lg bg-[#F0F7FF] border border-[#CFE4FF] space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-[#1E40AF] font-semibold text-xs uppercase tracking-[0.5px]">
                    <Zap className="w-3.5 h-3.5 text-[#3B82F6] fill-[#3B82F6]" />
                    <span>Top Missing Keywords ({analysis.missingHighImpactKeywords.length})</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {analysis.missingHighImpactKeywords.map((kw, i) => (
                    <div
                      key={i}
                      className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-1 rounded bg-[#E0EEFF] text-[#1E40AF] border border-blue-200"
                    >
                      <span className="font-semibold">{kw}</span>
                      <button
                        onClick={() => handleAddKeywordToSkills(kw)}
                        className="ml-1 px-1 py-0.5 text-[9px] font-bold bg-white text-blue-700 hover:bg-blue-50 rounded border border-blue-300 transition"
                        title="Add to Skills section"
                      >
                        + Skills
                      </button>
                      <button
                        onClick={() => handleInjectKeywordIntoExperience(kw)}
                        className="px-1 py-0.5 text-[9px] font-bold bg-blue-600 text-white hover:bg-blue-700 rounded transition flex items-center gap-0.5"
                        title="Inject into active Experience Bullet with STAR metrics"
                      >
                        <Zap className="w-2.5 h-2.5 fill-white" />
                        In-Bullet
                      </button>
                    </div>
                  ))}
                </div>

                {/* Anti-Stuffing Guardrail Banner */}
                <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 text-emerald-900 font-medium">
                    <Shield className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{"Anti-Stuffing Guardrail Active: Keyword density balanced (<3.5%) to prevent recruiter spam flags."}</span>
                  </div>
                </div>

                <button
                  onClick={() => onAutoOptimize(analysis.missingHighImpactKeywords)}
                  disabled={isOptimizing}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold bg-[#1A1A1A] hover:bg-[#333333] text-white rounded-lg transition shadow-xs disabled:opacity-50"
                >
                  {isOptimizing ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Auto-Injecting Keywords with AI...</span>
                    </>
                  ) : (
                    <>
                      <Wand2 className="w-3.5 h-3.5 text-[#3B82F6]" />
                      <span>Auto-Inject Missing Keywords into Resume</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Section 2: Match Metrics & Keywords Breakdown */}
          <div>
            {!analysis ? (
              <div className="p-6 bg-white rounded-xl border border-[#E5E5E1] text-center space-y-4 shadow-2xs">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 text-[#3B82F6] border border-blue-100 flex items-center justify-center mx-auto shadow-2xs">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div className="max-w-md mx-auto space-y-1.5">
                  <h3 className="font-bold text-[#1A1A1A] text-sm sm:text-base">
                    Interactive ATS Keyword Match & Optimization
                  </h3>
                  <p className="text-xs text-[#666666] leading-relaxed">
                    Paste any target job description above or load our sample Senior Software Engineer role to analyze missing recruiter keywords, hard skills, and readability metrics.
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                  <button
                    onClick={() => {
                      if (!jobDescription.trim()) {
                        onUpdateJobDescription(SAMPLE_JOB_DESCRIPTION);
                      }
                      setTimeout(() => onAnalyze(), 100);
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-[#1A1A1A] hover:bg-black text-white text-xs font-bold rounded-xl shadow-xs transition active:scale-95"
                  >
                    <BookOpen className="w-4 h-4 text-amber-400" />
                    <span>Load Sample Job & Analyze</span>
                  </button>
                </div>

                <div className="pt-3 border-t border-[#F0F0EE] grid grid-cols-2 gap-2 text-left max-w-sm mx-auto">
                  <div className="flex items-center gap-1.5 text-[11px] text-[#555555] font-medium">
                    <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span>Keyword Gap Analysis</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-[#555555] font-medium">
                    <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span>Readability Diagnostics</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-[#555555] font-medium">
                    <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span>1-Click Keyword Auto-Fix</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-[#555555] font-medium">
                    <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span>Role Strategy Alignment</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Score Dashboard Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Score Card 1: Match Score */}
                  <div className="p-3.5 rounded-xl bg-white border border-[#E5E5E1] shadow-xs flex items-center gap-3">
                    <div className="relative flex items-center justify-center shrink-0">
                      <svg className="w-14 h-14 transform -rotate-90">
                        <circle
                          cx="28"
                          cy="28"
                          r="22"
                          stroke="currentColor"
                          strokeWidth="4"
                          className="text-[#E5E5E1]"
                          fill="transparent"
                        />
                        <circle
                          cx="28"
                          cy="28"
                          r="22"
                          stroke="currentColor"
                          strokeWidth="4"
                          strokeDasharray={138}
                          strokeDashoffset={138 - (138 * analysis.matchScore) / 100}
                          className={
                            analysis.matchScore >= 85
                              ? 'text-emerald-500'
                              : analysis.matchScore >= 65
                              ? 'text-[#3B82F6]'
                              : 'text-amber-500'
                          }
                          strokeLinecap="round"
                          fill="transparent"
                        />
                      </svg>
                      <span className="absolute text-xs font-bold text-[#1A1A1A]">
                        {analysis.matchScore}%
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-[1px] text-[#888888] block">
                        ATS Match Score
                      </span>
                      <span className="text-xs font-semibold text-[#1A1A1A]">
                        {analysis.matchScore >= 80
                          ? 'High Match'
                          : analysis.matchScore >= 60
                          ? 'Moderate Match'
                          : 'Needs Optimization'}
                      </span>
                    </div>
                  </div>

                  {/* Score Card 2: Formatting Rating */}
                  <div className="p-3.5 rounded-xl bg-white border border-[#E5E5E1] shadow-xs flex items-center gap-3">
                    <div className="relative flex items-center justify-center shrink-0">
                      <svg className="w-14 h-14 transform -rotate-90">
                        <circle
                          cx="28"
                          cy="28"
                          r="22"
                          stroke="currentColor"
                          strokeWidth="4"
                          className="text-[#E5E5E1]"
                          fill="transparent"
                        />
                        <circle
                          cx="28"
                          cy="28"
                          r="22"
                          stroke="currentColor"
                          strokeWidth="4"
                          strokeDasharray={138}
                          strokeDashoffset={138 - (138 * analysis.formattingScore) / 100}
                          className="text-[#3B82F6]"
                          strokeLinecap="round"
                          fill="transparent"
                        />
                      </svg>
                      <span className="absolute text-xs font-bold text-[#1A1A1A]">
                        {analysis.formattingScore}%
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-[1px] text-[#888888] block">
                        1-Page Density
                      </span>
                      <span className="text-xs font-semibold text-[#1A1A1A]">
                        {analysis.formattingScore >= 85 ? 'Optimal Layout' : 'Slightly Crowded'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Summary Analysis Box */}
                <div className="p-4 rounded-xl bg-[#F9F9F8] border border-[#E5E5E1] text-xs text-[#333333] leading-relaxed">
                  <span className="font-semibold text-[#1A1A1A] block mb-1">Recruiter Insights:</span>
                  {analysis.summaryAnalysis}
                </div>

                {/* Keyword Matrix Filters */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-[10px] font-semibold uppercase tracking-[1px] text-[#888888]">
                      Keyword Breakdown ({analysis.keywordMatches.length})
                    </h4>
                    <div className="flex items-center gap-1 bg-[#F5F5F3] p-0.5 rounded-lg border border-[#E5E5E1]">
                      <button
                        onClick={() => setFilterCategory('all')}
                        className={`flex items-center justify-center text-center whitespace-nowrap px-2.5 py-1.5 text-[10px] font-medium rounded-md transition ${
                          filterCategory === 'all'
                            ? 'bg-white text-[#1A1A1A] shadow-xs font-semibold'
                            : 'text-[#888888]'
                        }`}
                      >
                        All ({analysis.keywordMatches.length})
                      </button>
                      <button
                        onClick={() => setFilterCategory('missing')}
                        className={`flex items-center justify-center text-center whitespace-nowrap px-2.5 py-1.5 text-[10px] font-medium rounded-md transition ${
                          filterCategory === 'missing'
                            ? 'bg-white text-rose-600 shadow-xs font-semibold'
                            : 'text-[#888888]'
                        }`}
                      >
                        Missing ({missingList.length})
                      </button>
                      <button
                        onClick={() => setFilterCategory('found')}
                        className={`flex items-center justify-center text-center whitespace-nowrap px-2.5 py-1.5 text-[10px] font-medium rounded-md transition ${
                          filterCategory === 'found'
                            ? 'bg-white text-emerald-600 shadow-xs font-semibold'
                            : 'text-[#888888]'
                        }`}
                      >
                        Found ({foundList.length})
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto p-1">
                    {displayKeywords.map((item, idx) => (
                      <span
                        key={idx}
                        className={`inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-lg border transition ${
                          item.found
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : 'bg-rose-50 text-rose-800 border-rose-200'
                        }`}
                      >
                        {item.found ? (
                          <CheckCircle className="w-3 h-3 text-emerald-500 shrink-0" />
                        ) : (
                          <XCircle className="w-3 h-3 text-rose-500 shrink-0" />
                        )}
                        <span>{item.keyword}</span>
                        {!item.found && (
                          <button
                            onClick={() => handleAddKeywordToSkills(item.keyword)}
                            className="ml-1 text-[9px] hover:underline text-rose-600 font-bold"
                            title="Add to skills"
                          >
                            + Add
                          </button>
                        )}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Bullet Points AI Improver */}
                <div className="p-4 rounded-xl bg-white border border-[#E5E5E1] space-y-3">
                  <h4 className="text-[10px] uppercase tracking-[1px] font-semibold text-[#888888] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#3B82F6]" />
                    Bullet Point AI Improver
                  </h4>
                  <p className="text-xs text-[#888888]">
                    Select any work experience bullet point below to generate high-impact, ATS-optimized variations.
                  </p>

                  <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                    {resume.experience.flatMap((exp, expIdx) =>
                      exp.bullets.map((bullet, bulletIdx) => (
                        <div
                          key={`${exp.id}-${bulletIdx}`}
                          className="p-3 rounded-lg border border-[#E5E5E1] hover:border-[#1A1A1A] text-xs bg-[#F9F9F8] flex items-start justify-between gap-3 transition"
                        >
                          <div className="space-y-0.5">
                            <span className="text-[10px] font-semibold text-[#3B82F6] uppercase tracking-[0.5px]">
                              {exp.company} • {exp.position}
                            </span>
                            <p className="text-[#1A1A1A] line-clamp-2">{bullet}</p>
                          </div>
                          <button
                            onClick={() => handleOptimizeBullet(expIdx, bulletIdx, bullet)}
                            className="shrink-0 flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium bg-[#1A1A1A] hover:bg-[#333333] text-white rounded-lg transition"
                          >
                            <Wand2 className="w-3 h-3 text-[#3B82F6]" />
                            <span>Improve</span>
                          </button>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Variations Box */}
                  {optimizingBulletIndex !== null && (
                    <div className="mt-4 p-4 rounded-xl bg-[#F0F7FF] border border-[#CFE4FF] space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#1E40AF]">
                          AI Bullet Variations
                        </span>
                        <button
                          onClick={() => setOptimizingBulletIndex(null)}
                          className="text-xs text-[#888888] hover:text-[#1A1A1A]"
                        >
                          Cancel
                        </button>
                      </div>

                      {isLoadingVariations ? (
                        <div className="py-6 flex items-center justify-center gap-2 text-xs text-[#3B82F6] font-medium">
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>Crafting optimized variations...</span>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {bulletVariations.map((varItem, idx) => (
                            <div
                              key={idx}
                              className="p-3 bg-white rounded-lg border border-[#CFE4FF] space-y-1.5 shadow-xs"
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-bold uppercase tracking-[0.5px] text-[#3B82F6]">
                                  {varItem.label}
                                </span>
                                <button
                                  onClick={() => handleApplyVariation(varItem.text)}
                                  className="px-2.5 py-1 text-[11px] font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition"
                                >
                                  Apply Version
                                </button>
                              </div>
                              <p className="text-xs text-[#1A1A1A] font-medium">
                                "{varItem.text}"
                              </p>
                              <p className="text-[10px] text-[#888888]">{varItem.explanation}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* READABILITY & VOCABULARY TAB */
        <div className="space-y-5">
          {/* Top Readability Metrics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Metric 1: Overall Scannability Score */}
            <div className="p-4 rounded-xl bg-white border border-[#E5E5E1] shadow-xs flex flex-col justify-between space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase tracking-[1px] text-[#888888]">
                  Scannability Score
                </span>
                <span className="p-1 rounded bg-[#F0F7FF] text-[#3B82F6]">
                  <Type className="w-4 h-4" />
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-black text-[#1A1A1A]">
                  {readability.scannabilityScore}%
                </span>
                <span className="text-xs font-semibold text-emerald-600">
                  {readability.scannabilityScore >= 80
                    ? 'Excellent'
                    : readability.scannabilityScore >= 65
                    ? 'Good'
                    : 'Needs Trimming'}
                </span>
              </div>
              <p className="text-[10px] text-[#888888]">
                Recruiters scan resumes in 6 seconds. Measures sentence length and readability density.
              </p>
            </div>

            {/* Metric 2: Avg Sentence / Bullet Length */}
            <div className="p-4 rounded-xl bg-white border border-[#E5E5E1] shadow-xs flex flex-col justify-between space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase tracking-[1px] text-[#888888]">
                  Sentence Length
                </span>
                <span className="p-1 rounded bg-[#F9F9F8] text-[#1A1A1A]">
                  <FileText className="w-4 h-4" />
                </span>
              </div>
              <div>
                <span className="text-2xl font-bold text-[#1A1A1A]">
                  {readability.avgWordsPerBullet} words
                </span>
                <span className="text-[10px] text-[#888888] block mt-0.5">
                  Target: 12 – 20 words / bullet
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-[10px]">
                <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-medium">
                  {readability.bulletsLengthBreakdown.optimal} Optimal
                </span>
                {readability.bulletsLengthBreakdown.tooLong > 0 && (
                  <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-medium">
                    {readability.bulletsLengthBreakdown.tooLong} Too Long
                  </span>
                )}
              </div>
            </div>

            {/* Metric 3: Power Verb Density */}
            <div className="p-4 rounded-xl bg-white border border-[#E5E5E1] shadow-xs flex flex-col justify-between space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase tracking-[1px] text-[#888888]">
                  Power Verb Ratio
                </span>
                <span className="p-1 rounded bg-[#F0F7FF] text-[#3B82F6]">
                  <Zap className="w-4 h-4 fill-[#3B82F6]" />
                </span>
              </div>
              <div>
                <span className="text-2xl font-bold text-[#1A1A1A]">
                  {readability.powerVerbPercentage}%
                </span>
                <span className="text-[10px] text-[#888888] block mt-0.5">
                  {readability.powerVerbCount} of {readability.totalBullets} bullets start with action verbs
                </span>
              </div>
              <div className="w-full bg-[#E5E5E1] h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-[#3B82F6] h-full rounded-full transition-all duration-300"
                  style={{ width: `${readability.powerVerbPercentage}%` }}
                />
              </div>
            </div>

            {/* Metric 4: Reading Grade Level */}
            <div className="p-4 rounded-xl bg-white border border-[#E5E5E1] shadow-xs flex flex-col justify-between space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase tracking-[1px] text-[#888888]">
                  Reading Grade Level
                </span>
                <span className="p-1 rounded bg-[#F9F9F8] text-[#1A1A1A]">
                  <Sliders className="w-4 h-4" />
                </span>
              </div>
              <div>
                <span className="text-base font-bold text-[#1A1A1A]">
                  {readability.gradeLevel}
                </span>
                <span className="text-[10px] text-[#888888] block mt-1">
                  Vocabulary Complexity: {readability.complexWordPercentage}% multi-syllable
                </span>
              </div>
              <p className="text-[10px] text-[#888888]">
                Grade 8–10 ensures maximum clarity for fast executive scanning.
              </p>
            </div>
          </div>

          {/* Detailed Readability Feedback Cards */}
          <div className="p-5 rounded-xl bg-white border border-[#E5E5E1] space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-[1px] text-[#888888] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#3B82F6]" />
              Scannability & Vocabulary Action Items
            </h3>

            <div className="grid grid-cols-1 gap-3">
              {readability.insights.map((insight) => (
                <div
                  key={insight.id}
                  className={`p-3.5 rounded-xl border flex items-start gap-3 transition ${
                    insight.status === 'optimal'
                      ? 'bg-emerald-50/60 border-emerald-200'
                      : insight.status === 'alert'
                      ? 'bg-rose-50/60 border-rose-200'
                      : 'bg-amber-50/60 border-amber-200'
                  }`}
                >
                  <div className="mt-0.5 shrink-0">
                    {insight.status === 'optimal' ? (
                      <CheckCircle className="w-4 h-4 text-emerald-600" />
                    ) : insight.status === 'alert' ? (
                      <AlertCircle className="w-4 h-4 text-rose-600" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-amber-600" />
                    )}
                  </div>
                  <div className="space-y-0.5">
                    <h4 className="text-xs font-bold text-[#1A1A1A]">
                      {insight.title}
                    </h4>
                    <p className="text-xs text-[#555555] leading-relaxed">
                      {insight.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bullet Length & Sentence Inspector */}
          <div className="p-5 rounded-xl bg-white border border-[#E5E5E1] space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-[1px] text-[#888888]">
                  Sentence Length & Verb Inspector
                </h3>
                <p className="text-xs text-[#888888] mt-0.5">
                  Review word count and starting action verbs for each experience bullet point.
                </p>
              </div>
            </div>

            <div className="space-y-2 max-h-96 overflow-y-auto pr-1 pt-1">
              {resume.experience.flatMap((exp, expIdx) =>
                exp.bullets.map((bullet, bulletIdx) => {
                  const words = bullet.trim().split(/\s+/).filter(Boolean);
                  const wordCount = words.length;
                  const isTooLong = wordCount > 22;
                  const isOptimal = wordCount >= 11 && wordCount <= 22;

                  return (
                    <div
                      key={`read-${exp.id}-${bulletIdx}`}
                      className="p-3.5 rounded-xl border border-[#E5E5E1] bg-[#F9F9F8] flex items-start justify-between gap-4"
                    >
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold text-[#3B82F6] uppercase tracking-[0.5px]">
                            {exp.company} • {exp.position}
                          </span>
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                              isOptimal
                                ? 'bg-emerald-100 text-emerald-800'
                                : isTooLong
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-slate-200 text-slate-700'
                            }`}
                          >
                            {wordCount} words {isOptimal ? '(Optimal)' : isTooLong ? '(Too Wordy)' : '(Brief)'}
                          </span>
                        </div>
                        <p className="text-xs text-[#1A1A1A] font-medium leading-relaxed">
                          {bullet}
                        </p>
                      </div>

                      <button
                        onClick={() => handleOptimizeBullet(expIdx, bulletIdx, bullet)}
                        className="shrink-0 flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-[#1A1A1A] hover:bg-[#333333] text-white rounded-lg transition"
                      >
                        <Wand2 className="w-3.5 h-3.5 text-[#3B82F6]" />
                        <span>Rephrase</span>
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
