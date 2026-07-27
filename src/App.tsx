import React, { useState, useRef, useEffect } from 'react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
// @ts-ignore
import html2pdf from 'html2pdf.js';
import { Sparkles, CheckCircle2, RotateCcw, X, Scissors, Download, Loader2 } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { getResumePdfFilename } from './utils/pdfExport';
import { ResumeEditor } from './components/ResumeEditor';
import { DraggableSectionList } from './components/DraggableSectionList';
import { StylingPanel } from './components/StylingPanel';
import { AtsAnalysisPanel } from './components/AtsAnalysisPanel';
import { ResumePreview } from './components/ResumePreview';
import { ImportModal } from './components/ImportModal';
import { RoleTransformModal } from './components/RoleTransformModal';
import { VoiceCommandModal } from './components/VoiceCommandModal';
import { FlawFixerModal } from './components/FlawFixerModal';
import { JdDeepMatchModal } from './components/JdDeepMatchModal';
import { InlineBulletRewriteModal } from './components/InlineBulletRewriteModal';
import { CommandPaletteModal } from './components/CommandPaletteModal';
import { MetricInterrogatorModal } from './components/MetricInterrogatorModal';
import { ApplicationKitModal } from './components/ApplicationKitModal';
import { VariantManagerModal } from './components/VariantManagerModal';
import { SecurityVaultModal } from './components/SecurityVaultModal';
import { SessionLockModal } from './components/SessionLockModal';

import { ResumeData, StylingConfig, ATSAnalysisResult, SectionType, ResumeVariant, PrivacyConfig } from './types';
import { SAMPLE_SOFTWARE_ENGINEER, DEFAULT_STYLING, EMPTY_RESUME } from './data/sampleResumes';
import { exportToJsonResume, importFromJsonResume } from './utils/jsonResume';

export default function App() {
  // Multi-Version Branching State Engine
  const [variants, setVariants] = useState<ResumeVariant[]>([
    {
      id: 'variant-master',
      name: 'Master Base Resume',
      targetRole: 'Senior Full Stack Engineer',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      resume: SAMPLE_SOFTWARE_ENGINEER,
      styling: DEFAULT_STYLING,
    },
  ]);
  const [activeVariantId, setActiveVariantId] = useState<string>('variant-master');

  // Centralized Active State
  const activeVariant = variants.find((v) => v.id === activeVariantId) || variants[0];
  const [resume, setResumeState] = useState<ResumeData>(activeVariant?.resume || EMPTY_RESUME);
  const [historyPast, setHistoryPast] = useState<ResumeData[]>([]);
  const [historyFuture, setHistoryFuture] = useState<ResumeData[]>([]);

  const [styling, setStyling] = useState<StylingConfig>(activeVariant?.styling || DEFAULT_STYLING);
  const [activeTab, setActiveTab] = useState<'editor' | 'preview' | 'ats' | 'design'>('editor');
  const [viewMode, setViewMode] = useState<'split' | 'focus'>('split');
  const [jobDescription, setJobDescription] = useState<string>(activeVariant?.jobDescription || '');
  const [atsAnalysis, setAtsAnalysis] = useState<ATSAnalysisResult | null>(null);

  // Loading States
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [isOptimizing, setIsOptimizing] = useState<boolean>(false);
  const [isTrimming, setIsTrimming] = useState<boolean>(false);
  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);

  // Modals
  const [isImportOpen, setIsImportOpen] = useState<boolean>(false);
  const [isRoleTransformOpen, setIsRoleTransformOpen] = useState<boolean>(false);
  const [isVoiceCommandOpen, setIsVoiceCommandOpen] = useState<boolean>(false);
  const [isFlawFixerOpen, setIsFlawFixerOpen] = useState<boolean>(false);
  const [isJdMatchOpen, setIsJdMatchOpen] = useState<boolean>(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState<boolean>(false);
  const [isVariantManagerOpen, setIsVariantManagerOpen] = useState<boolean>(false);
  const [isApplicationKitOpen, setIsApplicationKitOpen] = useState<boolean>(false);
  const [isSecurityVaultOpen, setIsSecurityVaultOpen] = useState<boolean>(false);
  const [isSessionLocked, setIsSessionLocked] = useState<boolean>(false);

  const [privacyConfig, setPrivacyConfig] = useState<PrivacyConfig>({
    enablePiiRedaction: true,
    autoLockMinutes: 15,
    encryptedStorageEnabled: true,
  });

  // Auto-Lock Inactivity Timer
  useEffect(() => {
    if (privacyConfig.autoLockMinutes <= 0) return;

    let timeoutId: any;
    const resetTimer = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        setIsSessionLocked(true);
      }, privacyConfig.autoLockMinutes * 60 * 1000);
    };

    window.addEventListener('mousemove', resetTimer);
    window.addEventListener('keydown', resetTimer);
    resetTimer();

    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener('mousemove', resetTimer);
      window.removeEventListener('keydown', resetTimer);
    };
  }, [privacyConfig.autoLockMinutes]);

  // Metric Interrogator modal state
  const [metricInterrogatorData, setMetricInterrogatorData] = useState<{
    isOpen: boolean;
    bullet: string;
    onAccept: (newBullet: string) => void;
  }>({
    isOpen: false,
    bullet: '',
    onAccept: () => {},
  });

  // Granular Inline Rewrite state
  const [inlineRewriteData, setInlineRewriteData] = useState<{
    isOpen: boolean;
    bullet: string;
    onAccept: (newBullet: string) => void;
  }>({
    isOpen: false,
    bullet: '',
    onAccept: () => {},
  });

  const [pageOverflowPercentage, setPageOverflowPercentage] = useState<number>(92);
  const [notice, setNotice] = useState<{ title: string; details: string[] } | null>(null);

  const previewRef = useRef<HTMLDivElement | null>(null);

  // Sync active variant changes when selecting another branch
  const handleSelectVariant = (variantId: string) => {
    const selected = variants.find((v) => v.id === variantId);
    if (!selected) return;
    setActiveVariantId(variantId);
    setResumeState(selected.resume);
    if (selected.styling) setStyling(selected.styling);
    setJobDescription(selected.jobDescription || '');
    setHistoryPast([]);
    setHistoryFuture([]);
  };

  // Create new variant fork
  const handleCreateVariant = (name: string, targetRole: string, targetCompany?: string) => {
    const newVariant: ResumeVariant = {
      id: `variant-${Date.now()}`,
      name,
      targetRole,
      targetCompany,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      resume: JSON.parse(JSON.stringify(resume)), // Fork active state
      styling: JSON.parse(JSON.stringify(styling)),
    };
    setVariants((prev) => [...prev, newVariant]);
    setActiveVariantId(newVariant.id);
    setNotice({
      title: `Created Fork Branch: ${name}`,
      details: [`Forked active resume for target role: ${targetRole}`],
    });
  };

  // Delete variant
  const handleDeleteVariant = (variantId: string) => {
    if (variants.length <= 1) return;
    setVariants((prev) => prev.filter((v) => v.id !== variantId));
    if (activeVariantId === variantId) {
      const remaining = variants.filter((v) => v.id !== variantId);
      handleSelectVariant(remaining[0].id);
    }
  };

  // Reactive state setter that pushes to history and updates current variant
  const setResume = (newResume: ResumeData) => {
    setHistoryPast((prev) => [...prev, resume]);
    setHistoryFuture([]);
    setResumeState(newResume);

    // Update active variant array
    setVariants((prev) =>
      prev.map((v) =>
        v.id === activeVariantId
          ? { ...v, resume: newResume, updatedAt: new Date().toISOString() }
          : v
      )
    );
  };

  // Undo / Redo
  const handleUndo = () => {
    if (historyPast.length === 0) return;
    const previous = historyPast[historyPast.length - 1];
    const newPast = historyPast.slice(0, historyPast.length - 1);
    setHistoryFuture((prev) => [resume, ...prev]);
    setHistoryPast(newPast);
    setResumeState(previous);
  };

  const handleRedo = () => {
    if (historyFuture.length === 0) return;
    const next = historyFuture[0];
    const newFuture = historyFuture.slice(1);
    setHistoryPast((prev) => [...prev, resume]);
    setHistoryFuture(newFuture);
    setResumeState(next);
  };

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd+K / Ctrl+K Palette
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
      // Cmd+Z Undo
      if ((e.metaKey || e.ctrlKey) && e.key === 'z' && !e.shiftKey) {
        if ((e.target as HTMLElement).tagName !== 'INPUT' && (e.target as HTMLElement).tagName !== 'TEXTAREA') {
          e.preventDefault();
          handleUndo();
        }
      }
      // Cmd+Shift+Z Redo
      if ((e.metaKey || e.ctrlKey) && e.key === 'z' && e.shiftKey) {
        if ((e.target as HTMLElement).tagName !== 'INPUT' && (e.target as HTMLElement).tagName !== 'TEXTAREA') {
          e.preventDefault();
          handleRedo();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [historyPast, historyFuture, resume]);

  // Section Reordering
  const handleReorderSections = (newOrder: SectionType[]) => {
    setResume({ ...resume, sectionOrder: newOrder });
  };

  const handleToggleSection = (section: SectionType) => {
    const currentConfig = resume.sectionConfigs[section];
    setResume({
      ...resume,
      sectionConfigs: {
        ...resume.sectionConfigs,
        [section]: {
          ...currentConfig,
          enabled: !currentConfig.enabled,
        },
      },
    });
  };

  // Smart Trim Handler
  const handleSmartTrim = async () => {
    setIsTrimming(true);
    try {
      const res = await fetch('/api/smart-trim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resume }),
      });
      const data = await res.json();
      if (data.success && data.trimmedResume) {
        setResume(data.trimmedResume);
        setNotice({
          title: `Smart Trim Saved ~${data.linesSaved || 2} Lines`,
          details: [data.explanation || 'Condensed wordy phrasing to maintain tight 1-page document budget.'],
        });
      }
    } catch (err) {
      console.error('Smart trim error:', err);
    } finally {
      setIsTrimming(false);
    }
  };

  // Run ATS analysis
  const handleAnalyzeAts = async () => {
    if (!jobDescription.trim()) return;
    setIsAnalyzing(true);
    try {
      const res = await fetch('/api/analyze-ats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resume, jobDescription }),
      });
      const data = await res.json();
      if (data.success) {
        setAtsAnalysis(data.analysis);
      }
    } catch (err) {
      console.error('Failed to run ATS analysis:', err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Auto-optimize resume with missing keywords
  const handleAutoOptimize = async (missingKeywords: string[]) => {
    setIsOptimizing(true);
    try {
      const res = await fetch('/api/auto-optimize-resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resume, jobDescription, missingKeywords }),
      });
      const data = await res.json();
      if (data.success) {
        setResume(data.optimizedResume);
        handleAnalyzeAts();
      }
    } catch (err) {
      console.error('Failed to auto-optimize:', err);
    } finally {
      setIsOptimizing(false);
    }
  };

  // Export 1-Page ATS-Compliant PDF (Direct Client-Side File Download)
  const handleExportPdf = async () => {
    if (isExportingPdf) return;
    setIsExportingPdf(true);

    const element = document.getElementById('resume-paper-canvas') || document.getElementById('resume-printable-area');
    if (!element) {
      console.error('Resume printable canvas element not found');
      setIsExportingPdf(false);
      return;
    }

    const filename = getResumePdfFilename(resume);
    const originalTitle = document.title;

    const sanitizeClonedColors = (clonedDoc: Document) => {
      // Create temporary hidden DOM node to resolve oklch/color() to sRGB rgb(...)
      const dummy = clonedDoc.createElement('div');
      dummy.style.position = 'absolute';
      dummy.style.left = '-9999px';
      dummy.style.top = '-9999px';
      dummy.style.width = '1px';
      dummy.style.height = '1px';
      clonedDoc.body.appendChild(dummy);

      const convertColorToRgb = (colorStr: string): string => {
        if (!colorStr) return colorStr;
        if (!colorStr.includes('oklch') && !colorStr.includes('color(') && !colorStr.includes('lab(') && !colorStr.includes('lch(')) {
          return colorStr;
        }
        try {
          dummy.style.color = 'initial';
          dummy.style.color = colorStr;
          const computed = clonedDoc.defaultView?.getComputedStyle(dummy).color;
          if (computed && !computed.includes('oklch') && !computed.includes('color(') && !computed.includes('lab(')) {
            return computed;
          }
        } catch {
          // ignore
        }
        return 'rgb(26, 26, 26)';
      };

      const styleTags = clonedDoc.querySelectorAll('style');
      styleTags.forEach((styleTag) => {
        if (styleTag.textContent && (styleTag.textContent.includes('oklch') || styleTag.textContent.includes('color(') || styleTag.textContent.includes('lab(') || styleTag.textContent.includes('lch('))) {
          styleTag.textContent = styleTag.textContent.replace(/(?:oklch|color|lab|lch)\([^)]+\)/gi, (match) => {
            return convertColorToRgb(match);
          });
        }
      });

      const printableArea = clonedDoc.getElementById('resume-paper-canvas') || clonedDoc.getElementById('resume-printable-area');
      const elementsToProcess = printableArea
        ? [printableArea, ...Array.from(printableArea.querySelectorAll('*'))]
        : Array.from(clonedDoc.querySelectorAll('*'));

      elementsToProcess.forEach((el) => {
        const htmlEl = el as HTMLElement;
        if (!htmlEl.style) return;

        const styleAttr = htmlEl.getAttribute('style');
        if (styleAttr && (styleAttr.includes('oklch') || styleAttr.includes('color(') || styleAttr.includes('lab(') || styleAttr.includes('lch('))) {
          const fixedStyle = styleAttr.replace(/(?:oklch|color|lab|lch)\([^)]+\)/gi, (match) => convertColorToRgb(match));
          htmlEl.setAttribute('style', fixedStyle);
        }

        try {
          const compStyle = clonedDoc.defaultView?.getComputedStyle(htmlEl);
          if (compStyle) {
            const colorProps = [
              'color',
              'backgroundColor',
              'borderColor',
              'borderTopColor',
              'borderRightColor',
              'borderBottomColor',
              'borderLeftColor',
              'fill',
              'stroke',
            ] as const;

            colorProps.forEach((prop) => {
              const val = compStyle[prop as any];
              if (val && (val.includes('oklch') || val.includes('color(') || val.includes('lab(') || val.includes('lch('))) {
                htmlEl.style[prop as any] = convertColorToRgb(val);
              }
            });
          }
        } catch {
          // ignore
        }
      });

      try {
        clonedDoc.body.removeChild(dummy);
      } catch {
        // ignore
      }
    };

    try {
      document.title = filename.replace(/\.pdf$/i, '');
      // Brief delay to render UI loading state spinner "[ ⏳ Generating PDF... ]"
      await new Promise((resolve) => setTimeout(resolve, 350));

      const opt = {
        margin: 0,
        filename: filename,
        image: { type: 'jpeg' as const, quality: 0.98 },
        html2canvas: {
          scale: 2,
          useCORS: true,
          logging: false,
          onclone: sanitizeClonedColors,
        },
        jsPDF: {
          unit: 'in',
          format: styling.pageFormat === 'letter' ? 'letter' : 'a4',
          orientation: 'portrait' as const,
        },
      };

      // Direct Client-Side PDF Save Stream via html2pdf
      await html2pdf().set(opt).from(element).save();
    } catch (err) {
      console.warn('html2pdf download stream encountered error, using jsPDF canvas fallback:', err);
      try {
        const canvas = await html2canvas(element, {
          scale: 2,
          useCORS: true,
          logging: false,
          onclone: sanitizeClonedColors,
        });
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF({
          orientation: 'portrait',
          unit: 'in',
          format: styling.pageFormat === 'letter' ? 'letter' : 'a4',
        });
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
        pdf.save(filename);
      } catch (fallbackErr) {
        console.error('PDF save fallback failed, calling print dialog:', fallbackErr);
        window.print();
      }
    } finally {
      document.title = originalTitle;
      setIsExportingPdf(false);
    }
  };

  // Export JSON Resume schema
  const handleExportJson = () => {
    const jsonSchema = exportToJsonResume(resume);
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(jsonSchema, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `${resume.contact.fullName || 'Resume'}_JSONResume.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Import JSON Resume
  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    if (e.target.files && e.target.files[0]) {
      fileReader.readAsText(e.target.files[0], 'UTF-8');
      fileReader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          const converted = importFromJsonResume(parsed, resume);
          setResume(converted);
          setNotice({
            title: 'Resume Imported Successfully',
            details: ['Parsed & aligned structure following JSON Resume Standard.'],
          });
        } catch (err) {
          console.error('Invalid JSON file', err);
        }
      };
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F5F3] text-[#1A1A1A] flex flex-col font-sans transition-colors relative">
      {/* Top Navbar */}
      <Navbar
        resume={resume}
        styling={styling}
        activeVariantName={activeVariant?.name || 'Master Base Resume'}
        onOpenVariantManager={() => setIsVariantManagerOpen(true)}
        onOpenApplicationKit={() => setIsApplicationKitOpen(true)}
        onOpenSecurityVault={() => setIsSecurityVaultOpen(true)}
        onUpdateResume={setResume}
        onOpenImport={() => setIsImportOpen(true)}
        onOpenRoleTransform={() => setIsRoleTransformOpen(true)}
        onOpenJdMatch={() => setIsJdMatchOpen(true)}
        onOpenFlawFixer={() => setIsFlawFixerOpen(true)}
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
        onTriggerSmartTrim={handleSmartTrim}
        onExportPdf={handleExportPdf}
        isExportingPdf={isExportingPdf}
        onExportJson={handleExportJson}
        onImportJson={handleImportJson}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        viewMode={viewMode}
        onToggleViewMode={() => setViewMode(viewMode === 'split' ? 'focus' : 'split')}
        atsMatchScore={atsAnalysis?.matchScore}
        pageOverflowPercentage={pageOverflowPercentage}
      />

      {/* Floating Notification Banner */}
      {notice && (
        <div className="bg-slate-900 text-white border-b border-slate-800 px-4 py-3 shadow-md animate-fadeIn">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <div>
                <p className="text-xs font-bold text-white flex items-center gap-1.5">
                  <span>{notice.title}</span>
                </p>
                {notice.details.length > 0 && (
                  <p className="text-[11px] text-slate-300">
                    • {notice.details.join(' • ')}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              {historyPast.length > 0 && (
                <button
                  onClick={handleUndo}
                  className="flex items-center gap-1.5 px-3 py-1 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold rounded-lg transition border border-white/20"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Undo</span>
                </button>
              )}
              <button
                onClick={() => setNotice(null)}
                className="p-1 text-slate-400 hover:text-white rounded-lg transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Workspace Layout */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-4 md:p-6 pb-20 md:pb-6">
        {viewMode === 'focus' ? (
          /* Focus Mode: 100% Canvas Centered */
          <div className="flex flex-col items-center justify-center relative">
            <ResumePreview
              resume={resume}
              styling={styling}
              onUpdateResume={setResume}
              onTriggerSmartTrim={handleSmartTrim}
              isTrimming={isTrimming}
              onPageOverflowChange={setPageOverflowPercentage}
              previewRef={previewRef}
            />
          </div>
        ) : (
          /* Split Mode: 40% Left Controls / 60% Right Live Canvas Stage */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 relative">
            {/* Left Controls Pane */}
            <div
              className={`lg:col-span-5 space-y-5 ${
                activeTab === 'preview' ? 'hidden' : 'block'
              }`}
            >
              {activeTab === 'editor' && (
                <ResumeEditor
                  resume={resume}
                  onUpdateResume={setResume}
                  onOpenJdMatch={() => setIsJdMatchOpen(true)}
                  onOpenFlawFixer={() => setIsFlawFixerOpen(true)}
                  onOpenRoleTransform={() => setIsRoleTransformOpen(true)}
                  onTriggerSmartTrim={handleSmartTrim}
                  onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
                  onTriggerInlineRewrite={(bullet, onAccept) => {
                    setInlineRewriteData({
                      isOpen: true,
                      bullet,
                      onAccept,
                    });
                  }}
                  onOpenMetricInterrogator={(bullet, onAccept) => {
                    setMetricInterrogatorData({
                      isOpen: true,
                      bullet,
                      onAccept,
                    });
                  }}
                  isTrimming={isTrimming}
                />
              )}

              {activeTab === 'design' && (
                <StylingPanel styling={styling} onUpdateStyling={setStyling} />
              )}

              {activeTab === 'ats' && (
                <AtsAnalysisPanel
                  resume={resume}
                  jobDescription={jobDescription}
                  onUpdateJobDescription={setJobDescription}
                  onUpdateResume={setResume}
                  analysis={atsAnalysis}
                  isAnalyzing={isAnalyzing}
                  onAnalyze={handleAnalyzeAts}
                  onAutoOptimize={handleAutoOptimize}
                  isOptimizing={isOptimizing}
                  onOpenRoleTransform={() => setIsRoleTransformOpen(true)}
                />
              )}
            </div>

            {/* Right Live Document Preview Canvas Pane */}
            <div
              className={`lg:col-span-7 flex flex-col items-center justify-start min-w-0 ${
                activeTab === 'preview' ? 'block col-span-12 lg:col-span-12 w-full' : 'hidden lg:flex'
              }`}
            >
              <div className="sticky top-16 w-full min-w-0">
                <ResumePreview
                  resume={resume}
                  styling={styling}
                  onUpdateResume={setResume}
                  onTriggerSmartTrim={handleSmartTrim}
                  isTrimming={isTrimming}
                  onPageOverflowChange={setPageOverflowPercentage}
                  previewRef={previewRef}
                />
              </div>
            </div>
          </div>
        )}

        {/* Floating Export PDF Action Button for Mobile Preview Mode */}
        {activeTab === 'preview' && (
          <div className="md:hidden fixed bottom-16 right-4 z-30">
            <button
              onClick={handleExportPdf}
              disabled={isExportingPdf}
              className={`flex items-center gap-2 px-4 py-3 font-bold text-xs rounded-full shadow-xl transition active:scale-95 border ${
                isExportingPdf
                  ? 'bg-emerald-800 text-emerald-100 border-emerald-700 cursor-wait'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-500'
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
                  <span>Export PDF</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Modals */}
      <ImportModal
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onImportSuccess={(extracted) => {
          setResume({ ...resume, ...extracted });
        }}
      />

      <RoleTransformModal
        isOpen={isRoleTransformOpen}
        onClose={() => setIsRoleTransformOpen(false)}
        currentResume={resume}
        onApplyTransformedResume={(transformed, keyChanges, role) => {
          setResume(transformed);
          setNotice({
            title: `Optimized for ${role}`,
            details: keyChanges,
          });
        }}
      />

      <VoiceCommandModal
        isOpen={isVoiceCommandOpen}
        onClose={() => setIsVoiceCommandOpen(false)}
        currentResume={resume}
        onApplyVoiceEdit={(updated, explanation) => {
          setResume(updated);
          setNotice({
            title: 'Voice Command Executed',
            details: [explanation],
          });
        }}
      />

      <FlawFixerModal
        isOpen={isFlawFixerOpen}
        onClose={() => setIsFlawFixerOpen(false)}
        currentResume={resume}
        onApplyFixes={(fixedResume, count) => {
          setResume(fixedResume);
          setNotice({
            title: `Fixed ${count} Resume Flaws`,
            details: ['Updated verb power, formatting, and metric density.'],
          });
        }}
      />

      <JdDeepMatchModal
        isOpen={isJdMatchOpen}
        onClose={() => setIsJdMatchOpen(false)}
        currentResume={resume}
        onApplyInjection={(updated, msg) => {
          setResume(updated);
          setNotice({
            title: 'Keyword Gap Injected',
            details: [msg],
          });
        }}
      />

      <InlineBulletRewriteModal
        isOpen={inlineRewriteData.isOpen}
        onClose={() => setInlineRewriteData({ ...inlineRewriteData, isOpen: false })}
        originalBullet={inlineRewriteData.bullet}
        onAcceptRewrite={(newBullet) => {
          inlineRewriteData.onAccept(newBullet);
          setNotice({
            title: 'Bullet Point Upgraded',
            details: ['Applied high-impact AI rewrite.'],
          });
        }}
      />

      <MetricInterrogatorModal
        isOpen={metricInterrogatorData.isOpen}
        onClose={() => setMetricInterrogatorData({ ...metricInterrogatorData, isOpen: false })}
        originalBullet={metricInterrogatorData.bullet}
        contextRole={resume.contact.jobTitle || 'Professional'}
        onApplySynthesizedBullet={(newBullet) => {
          metricInterrogatorData.onAccept(newBullet);
          setNotice({
            title: 'STAR Metric Bullet Applied',
            details: ['Quantified bullet point with concrete metrics & scope.'],
          });
        }}
      />

      <ApplicationKitModal
        isOpen={isApplicationKitOpen}
        onClose={() => setIsApplicationKitOpen(false)}
        resume={resume}
        targetJd={jobDescription}
        accentColor={styling.accentColor}
      />

      <VariantManagerModal
        isOpen={isVariantManagerOpen}
        onClose={() => setIsVariantManagerOpen(false)}
        variants={variants}
        activeVariantId={activeVariantId}
        onSelectVariant={handleSelectVariant}
        onCreateVariant={handleCreateVariant}
        onDeleteVariant={handleDeleteVariant}
      />

      <SecurityVaultModal
        isOpen={isSecurityVaultOpen}
        onClose={() => setIsSecurityVaultOpen(false)}
        resume={resume}
        variants={variants}
        privacyConfig={privacyConfig}
        onUpdatePrivacyConfig={setPrivacyConfig}
        onRestoreEncryptedVariants={(restoredVariants) => {
          setVariants(restoredVariants);
          if (restoredVariants.length > 0) {
            handleSelectVariant(restoredVariants[0].id);
          }
          setNotice({
            title: 'Encrypted Vault Restored',
            details: [`Successfully restored ${restoredVariants.length} profile branch variants.`],
          });
        }}
        onLockSession={() => setIsSessionLocked(true)}
      />

      <SessionLockModal
        isLocked={isSessionLocked}
        onUnlock={() => setIsSessionLocked(false)}
      />

      <CommandPaletteModal
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onTriggerDeepJdMatch={() => setIsJdMatchOpen(true)}
        onTriggerFlawFixer={() => setIsFlawFixerOpen(true)}
        onTriggerRoleTransform={() => setIsRoleTransformOpen(true)}
        onTriggerSmartTrim={handleSmartTrim}
        onToggleViewMode={() => setViewMode(viewMode === 'split' ? 'focus' : 'split')}
        onExportPdf={handleExportPdf}
        onExportJson={handleExportJson}
        onTriggerImport={() => setIsImportOpen(true)}
        onUndo={handleUndo}
        onRedo={handleRedo}
        canUndo={historyPast.length > 0}
        canRedo={historyFuture.length > 0}
        onTriggerVoice={() => setIsVoiceCommandOpen(true)}
      />
    </div>
  );
}
