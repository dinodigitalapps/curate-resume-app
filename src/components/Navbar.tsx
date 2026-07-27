import React, { useState } from 'react';
import {
  FileText,
  Download,
  Upload,
  Sparkles,
  Sliders,
  CheckCircle2,
  AlertCircle,
  Eye,
  Layout,
  Briefcase,
  Wand2,
  Scissors,
  FileSearch,
  Search,
  Maximize2,
  Columns,
  GitBranch,
  Send,
  ShieldCheck,
  MoreVertical,
  X,
  Loader2
} from 'lucide-react';
import { ResumeData, StylingConfig } from '../types';
import { SAMPLE_SOFTWARE_ENGINEER, SAMPLE_PRODUCT_MANAGER, EMPTY_RESUME } from '../data/sampleResumes';

interface NavbarProps {
  resume: ResumeData;
  styling: StylingConfig;
  activeVariantName?: string;
  onOpenVariantManager?: () => void;
  onOpenApplicationKit?: () => void;
  onOpenSecurityVault?: () => void;
  onUpdateResume: (data: ResumeData) => void;
  onOpenImport: () => void;
  onOpenRoleTransform: () => void;
  onOpenJdMatch?: () => void;
  onOpenFlawFixer?: () => void;
  onOpenCommandPalette?: () => void;
  onTriggerSmartTrim?: () => void;
  onExportPdf: () => void;
  onExportJson: () => void;
  onImportJson: (e: React.ChangeEvent<HTMLInputElement>) => void;
  activeTab: 'editor' | 'preview' | 'ats' | 'design';
  setActiveTab: (tab: 'editor' | 'preview' | 'ats' | 'design') => void;
  viewMode: 'split' | 'focus';
  onToggleViewMode: () => void;
  atsMatchScore?: number;
  pageOverflowPercentage?: number;
  isExportingPdf?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  resume,
  styling,
  activeVariantName = 'Master Base Resume',
  onOpenVariantManager,
  onOpenApplicationKit,
  onOpenSecurityVault,
  onUpdateResume,
  onOpenImport,
  onOpenRoleTransform,
  onOpenJdMatch,
  onOpenFlawFixer,
  onOpenCommandPalette,
  onTriggerSmartTrim,
  onExportPdf,
  onExportJson,
  onImportJson,
  activeTab,
  setActiveTab,
  viewMode,
  onToggleViewMode,
  atsMatchScore,
  pageOverflowPercentage = 95,
  isExportingPdf = false,
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);

  const getPageOverflowBadge = () => {
    if (pageOverflowPercentage <= 100) {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          1-Page Budget ({Math.round(pageOverflowPercentage)}%)
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
        <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
        {Math.round(pageOverflowPercentage)}% Filled
      </span>
    );
  };

  return (
    <>
      {/* ========================================================= */}
      {/* MOBILE CONSOLIDATED HEADER (< 768px / md:hidden)          */}
      {/* Single 48px Header: Logo | Variant Pill | Overflow Menu */}
      {/* ========================================================= */}
      <header className="md:hidden sticky top-0 z-40 bg-white border-b border-[#E5E5E1] px-3 h-12 flex items-center justify-between shadow-2xs">
        <div className="flex items-center gap-2">
          {/* Logo */}
          <div className="flex items-center font-black text-lg tracking-tighter text-[#1A1A1A]">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block mr-1.5 shadow-xs"></span>
            <span>CURATE.</span>
          </div>

          {/* Variant Pill */}
          {onOpenVariantManager && (
            <button
              onClick={onOpenVariantManager}
              className="flex items-center gap-1 px-2 py-0.5 text-[11px] font-bold bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-md border border-purple-200 transition"
              title="Manage Variant Branches"
            >
              <GitBranch className="w-3 h-3 text-purple-600 shrink-0" />
              <span className="truncate max-w-[110px]">{activeVariantName}</span>
            </button>
          )}
        </div>

        {/* Overflow Menu Button (...) */}
        <button
          onClick={() => setIsMobileMenuOpen(true)}
          className="min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-700 hover:text-slate-950 hover:bg-slate-100 rounded-lg transition"
          aria-label="Open Menu"
        >
          <MoreVertical className="w-5 h-5" />
        </button>
      </header>

      {/* MOBILE OVERFLOW MENU DRAWER */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex flex-col justify-end bg-slate-900/60 backdrop-blur-xs">
          <div
            className="fixed inset-0"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <div className="relative z-10 bg-white rounded-t-2xl p-5 shadow-2xl border-t border-[#E5E5E1] space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#E5E5E1] pb-3">
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-slate-900">App Actions & Tools</span>
                {getPageOverflowBadge()}
              </div>
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Actions List */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={() => {
                  if (!isExportingPdf) {
                    onExportPdf();
                    setIsMobileMenuOpen(false);
                  }
                }}
                disabled={isExportingPdf}
                className={`col-span-2 min-h-[44px] flex items-center justify-center gap-2 px-4 py-2.5 font-bold text-xs rounded-xl shadow-xs active:scale-98 transition ${
                  isExportingPdf
                    ? 'bg-emerald-800/80 text-emerald-100 cursor-wait'
                    : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                }`}
              >
                {isExportingPdf ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>[ ⏳ Generating PDF... ]</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    <span>Export 1-Page PDF</span>
                  </>
                )}
              </button>

              {onOpenApplicationKit && (
                <button
                  onClick={() => {
                    onOpenApplicationKit();
                    setIsMobileMenuOpen(false);
                  }}
                  className="min-h-[44px] flex items-center justify-center gap-2 px-3 py-2 bg-blue-600 text-white font-bold text-xs rounded-xl active:scale-98 transition"
                >
                  <Send className="w-3.5 h-3.5 text-amber-300" />
                  <span>App Kit</span>
                </button>
              )}

              {onOpenSecurityVault && (
                <button
                  onClick={() => {
                    onOpenSecurityVault();
                    setIsMobileMenuOpen(false);
                  }}
                  className="min-h-[44px] flex items-center justify-center gap-2 px-3 py-2 bg-slate-900 text-white font-bold text-xs rounded-xl active:scale-98 transition border border-slate-700"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Vault</span>
                </button>
              )}

              {onOpenCommandPalette && (
                <button
                  onClick={() => {
                    onOpenCommandPalette();
                    setIsMobileMenuOpen(false);
                  }}
                  className="min-h-[44px] flex items-center justify-center gap-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl transition"
                >
                  <Search className="w-3.5 h-3.5 text-amber-500" />
                  <span>Search Palette</span>
                </button>
              )}

              <button
                onClick={() => {
                  onToggleViewMode();
                  setIsMobileMenuOpen(false);
                }}
                className="min-h-[44px] flex items-center justify-center gap-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl transition"
              >
                {viewMode === 'split' ? (
                  <>
                    <Maximize2 className="w-3.5 h-3.5 text-blue-600" />
                    <span>Focus View</span>
                  </>
                ) : (
                  <>
                    <Columns className="w-3.5 h-3.5 text-blue-600" />
                    <span>Split View</span>
                  </>
                )}
              </button>
            </div>

            {/* Presets Subsection */}
            <div className="pt-2 border-t border-[#E5E5E1] space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Resume Sample Presets</span>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => {
                    onUpdateResume(EMPTY_RESUME);
                    setIsMobileMenuOpen(false);
                  }}
                  className="py-2 px-1 text-center text-xs font-medium bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg border border-rose-200"
                >
                  Blank
                </button>
                <button
                  onClick={() => {
                    onUpdateResume(SAMPLE_SOFTWARE_ENGINEER);
                    setIsMobileMenuOpen(false);
                  }}
                  className="py-2 px-1 text-center text-xs font-medium bg-slate-50 hover:bg-slate-100 text-slate-800 rounded-lg border border-slate-200"
                >
                  Software Eng
                </button>
                <button
                  onClick={() => {
                    onUpdateResume(SAMPLE_PRODUCT_MANAGER);
                    setIsMobileMenuOpen(false);
                  }}
                  className="py-2 px-1 text-center text-xs font-medium bg-slate-50 hover:bg-slate-100 text-slate-800 rounded-lg border border-slate-200"
                >
                  Product Mgr
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* DESKTOP HEADER (md:block)                                 */}
      {/* ========================================================= */}
      <header className="hidden md:block sticky top-0 z-40 bg-white border-b border-[#E5E5E1] px-4 py-2.5 transition-colors shadow-2xs">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          {/* Brand Logo & View Mode Switch */}
          <div className="flex items-center gap-3">
            <div className="flex items-center font-black text-xl tracking-tighter text-[#1A1A1A]">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block mr-2 shadow-xs"></span>
              <span>CURATE.</span>
            </div>

            {/* Active Variant Branch Selector */}
            {onOpenVariantManager && (
              <button
                onClick={onOpenVariantManager}
                className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-lg border border-purple-200 transition"
                title="Manage Resume Variant Branches"
              >
                <GitBranch className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                <span className="truncate max-w-[120px] sm:max-w-[180px]">{activeVariantName}</span>
              </button>
            )}

            {/* View Mode Toggle Switch */}
            <button
              onClick={onToggleViewMode}
              className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg border border-slate-300 transition"
              title="Switch between Split View (40/60) and Focus View (100% Canvas)"
            >
              {viewMode === 'split' ? (
                <>
                  <Maximize2 className="w-3.5 h-3.5 text-blue-600" />
                  <span className="hidden md:inline">Focus Canvas</span>
                </>
              ) : (
                <>
                  <Columns className="w-3.5 h-3.5 text-blue-600" />
                  <span className="hidden md:inline">Split View</span>
                </>
              )}
            </button>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center bg-[#F9F9F8] p-1 rounded-xl border border-[#E5E5E1]">
            <button
              onClick={() => setActiveTab('editor')}
              className={`flex items-center justify-center text-center whitespace-nowrap gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg transition-all ${
                activeTab === 'editor'
                  ? 'bg-white text-[#1A1A1A] shadow-xs font-bold'
                  : 'text-slate-600 hover:text-[#1A1A1A]'
              }`}
            >
              <Layout className="w-3.5 h-3.5" />
              <span>Structure</span>
            </button>

            <button
              onClick={() => setActiveTab('design')}
              className={`flex items-center justify-center text-center whitespace-nowrap gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg transition-all ${
                activeTab === 'design'
                  ? 'bg-white text-[#1A1A1A] shadow-xs font-bold'
                  : 'text-slate-600 hover:text-[#1A1A1A]'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Design</span>
            </button>

            <button
              onClick={() => setActiveTab('ats')}
              className={`flex items-center justify-center text-center whitespace-nowrap gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg transition-all relative ${
                activeTab === 'ats'
                  ? 'bg-white text-blue-600 shadow-xs font-bold'
                  : 'text-slate-600 hover:text-[#1A1A1A]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              <span>ATS Match</span>
              {atsMatchScore !== undefined && (
                <span className="ml-1 text-[10px] font-bold px-1.5 py-0.2 rounded bg-blue-100 text-blue-700">
                  {atsMatchScore}%
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('preview')}
              className={`flex items-center justify-center text-center whitespace-nowrap gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg transition-all ${
                activeTab === 'preview'
                  ? 'bg-white text-[#1A1A1A] shadow-xs font-bold'
                  : 'text-slate-600 hover:text-[#1A1A1A]'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Preview</span>
            </button>
          </div>

          {/* Quick Command Palette & Action Buttons */}
          <div className="flex items-center gap-2">
            {/* Status Badge */}
            <div className="hidden xl:flex items-center">{getPageOverflowBadge()}</div>

            {/* Cmd+K Palette Trigger */}
            {onOpenCommandPalette && (
              <button
                onClick={onOpenCommandPalette}
                className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-mono font-bold bg-slate-900 hover:bg-slate-800 text-white rounded-lg transition shadow-2xs"
                title="Open Command Palette (Cmd+K)"
              >
                <Search className="w-3.5 h-3.5 text-amber-400" />
                <span className="hidden sm:inline">Cmd+K</span>
              </button>
            )}

            {/* Presets */}
            <div className="relative group hidden sm:block">
              <button className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-[#F9F9F8] hover:bg-slate-100 text-[#1A1A1A] rounded-lg border border-[#E5E5E1] transition">
                <Briefcase className="w-3.5 h-3.5 text-slate-500" />
                <span>Presets</span>
              </button>
              <div className="absolute right-0 mt-1 w-48 bg-white rounded-xl shadow-xl border border-[#E5E5E1] py-1 hidden group-hover:block z-50">
                <button
                  onClick={() => onUpdateResume(EMPTY_RESUME)}
                  className="w-full text-left px-3 py-2 text-xs hover:bg-[#F9F9F8] text-[#1A1A1A] flex flex-col"
                >
                  <span className="font-semibold text-rose-600">Clean Slate (Blank)</span>
                  <span className="text-[10px] text-slate-500">Reset document</span>
                </button>
                <button
                  onClick={() => onUpdateResume(SAMPLE_SOFTWARE_ENGINEER)}
                  className="w-full text-left px-3 py-2 text-xs hover:bg-[#F9F9F8] text-[#1A1A1A] flex flex-col border-t border-[#E5E5E1]"
                >
                  <span className="font-semibold">Software Engineer</span>
                  <span className="text-[10px] text-slate-500">Full Stack / Tech Lead</span>
                </button>
                <button
                  onClick={() => onUpdateResume(SAMPLE_PRODUCT_MANAGER)}
                  className="w-full text-left px-3 py-2 text-xs hover:bg-[#F9F9F8] text-[#1A1A1A] flex flex-col border-t border-[#E5E5E1]"
                >
                  <span className="font-semibold">Product Manager</span>
                  <span className="text-[10px] text-slate-500">Executive / Business</span>
                </button>
              </div>
            </div>

            {/* Application Kit Button */}
            {onOpenApplicationKit && (
              <button
                onClick={onOpenApplicationKit}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-2xs transition active:scale-95"
                title="Generate Cover Letter & LinkedIn Outreach Bundle"
              >
                <Send className="w-3.5 h-3.5 text-amber-300" />
                <span className="hidden md:inline">App Kit</span>
              </button>
            )}

            {/* Zero-Knowledge Vault Button */}
            {onOpenSecurityVault && (
              <button
                onClick={onOpenSecurityVault}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white rounded-lg shadow-2xs transition active:scale-95 border border-slate-700"
                title="Open Zero-Knowledge Security Vault & Encrypted Backups"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span className="hidden lg:inline">Vault</span>
              </button>
            )}

            {/* Export PDF Button */}
            <button
              onClick={onExportPdf}
              disabled={isExportingPdf}
              className={`flex items-center justify-center text-center whitespace-nowrap gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-lg shadow-2xs transition active:scale-95 ${
                isExportingPdf
                  ? 'bg-emerald-800/80 text-emerald-100 cursor-wait opacity-80'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white'
              }`}
              title="Download ATS-compliant 1-Page PDF"
            >
              {isExportingPdf ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>[ ⏳ Generating PDF... ]</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" />
                  <span>Export PDF</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* ========================================================= */}
      {/* NATIVE BOTTOM NAVIGATION BAR (< 768px / md:hidden)        */}
      {/* Touch Targets >= 44x44px                                  */}
      {/* ========================================================= */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-t border-[#E5E5E1] px-2 py-1 flex items-center justify-around shadow-2xl">
        <button
          onClick={() => setActiveTab('editor')}
          className={`min-h-[44px] min-w-[44px] flex-1 flex flex-col items-center justify-center py-1 rounded-xl transition-all ${
            activeTab === 'editor'
              ? 'text-blue-600 font-extrabold bg-blue-50/80'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Layout className="w-5 h-5" />
          <span className="text-[11px] mt-0.5">Structure</span>
        </button>

        <button
          onClick={() => setActiveTab('design')}
          className={`min-h-[44px] min-w-[44px] flex-1 flex flex-col items-center justify-center py-1 rounded-xl transition-all ${
            activeTab === 'design'
              ? 'text-blue-600 font-extrabold bg-blue-50/80'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Sliders className="w-5 h-5" />
          <span className="text-[11px] mt-0.5">Design</span>
        </button>

        <button
          onClick={() => setActiveTab('ats')}
          className={`min-h-[44px] min-w-[44px] flex-1 flex flex-col items-center justify-center py-1 rounded-xl transition-all relative ${
            activeTab === 'ats'
              ? 'text-blue-600 font-extrabold bg-blue-50/80'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <div className="relative">
            <Sparkles className="w-5 h-5" />
            {atsMatchScore !== undefined && (
              <span className="absolute -top-1 -right-4 text-[9px] font-black px-1 py-0.2 rounded-full bg-blue-600 text-white">
                {atsMatchScore}%
              </span>
            )}
          </div>
          <span className="text-[11px] mt-0.5">ATS Match</span>
        </button>

        <button
          onClick={() => setActiveTab('preview')}
          className={`min-h-[44px] min-w-[44px] flex-1 flex flex-col items-center justify-center py-1 rounded-xl transition-all ${
            activeTab === 'preview'
              ? 'text-blue-600 font-extrabold bg-blue-50/80'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Eye className="w-5 h-5" />
          <span className="text-[11px] mt-0.5">Preview</span>
        </button>
      </nav>
    </>
  );
};
