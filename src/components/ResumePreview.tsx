import React, { useEffect, useRef, useState } from 'react';
import {
  Mail,
  Phone,
  MapPin,
  Linkedin,
  Github,
  Globe,
  CheckCircle2,
  AlertTriangle,
  Scissors,
  Loader2,
  Sparkles,
  Edit2,
  Flame,
  Eye,
  Target,
  ZoomIn,
  ZoomOut,
  Maximize2
} from 'lucide-react';
import { ResumeData, StylingConfig } from '../types';

interface ResumePreviewProps {
  resume: ResumeData;
  styling: StylingConfig;
  onUpdateResume?: (updated: ResumeData) => void;
  onTriggerSmartTrim?: () => void;
  isTrimming?: boolean;
  onPageOverflowChange?: (percentage: number) => void;
  previewRef?: React.RefObject<HTMLDivElement | null>;
}

export const ResumePreview: React.FC<ResumePreviewProps> = ({
  resume,
  styling,
  onUpdateResume,
  onTriggerSmartTrim,
  isTrimming = false,
  onPageOverflowChange,
  previewRef: externalRef,
}) => {
  const internalRef = useRef<HTMLDivElement>(null);
  const containerRef = externalRef || internalRef;
  const stageWrapperRef = useRef<HTMLDivElement>(null);

  const [fillPercentage, setFillPercentage] = useState<number>(92);
  const [editingField, setEditingField] = useState<string | null>(null);
  const [showHeatmap, setShowHeatmap] = useState<boolean>(false);
  const [zoomMode, setZoomMode] = useState<'auto' | '100%' | '90%' | '80%' | '70%'>('auto');
  const [containerWidth, setContainerWidth] = useState<number>(816);

  // Standard paper dimensions at 96 DPI:
  // A4 = 794px x 1123px, Letter = 816px x 1056px
  const targetPageHeight = styling.pageFormat === 'letter' ? 1056 : 1123;
  const paperWidthPx = styling.pageFormat === 'letter' ? 816 : 794;
  const paperHeightPx = targetPageHeight;

  // Track parent wrapper width for responsive scaling
  useEffect(() => {
    if (!stageWrapperRef.current) return;
    const updateWidth = () => {
      if (stageWrapperRef.current) {
        // Measure parent element width or bounding rect width to prevent chicken-and-egg content expansion
        const parentWidth = stageWrapperRef.current.parentElement?.clientWidth || stageWrapperRef.current.clientWidth;
        setContainerWidth(parentWidth);
      }
    };
    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(stageWrapperRef.current);
    if (stageWrapperRef.current.parentElement) {
      observer.observe(stageWrapperRef.current.parentElement);
    }
    return () => observer.disconnect();
  }, []);

  // Calculate scaling factor
  const autoScaleFactor = Math.min(1, Math.max(0.35, (containerWidth - 24) / paperWidthPx));
  const effectiveScale = zoomMode === 'auto'
    ? autoScaleFactor
    : zoomMode === '100%' ? 1.0
    : zoomMode === '90%' ? 0.9
    : zoomMode === '80%' ? 0.8
    : 0.7;

  // 7-Second Skim Golden Zone Metric Extraction (Top 1/3 fold)
  const extractGoldenZoneMetrics = () => {
    const textPieces: string[] = [
      resume.contact.fullName || '',
      resume.contact.jobTitle || '',
      resume.summary || '',
    ];

    if (resume.experience.length > 0) {
      const topRole = resume.experience[0];
      if (topRole && topRole.bullets) {
        textPieces.push(...topRole.bullets.slice(0, 2));
      }
    }

    const combinedText = textPieces.join(' ');
    
    // Regex for %, $, and numbers/scale
    const percentMatches = combinedText.match(/\b\d+(?:\.\d+)?%\b/g) || [];
    const dollarMatches = combinedText.match(/\$\d+[\d,.]*(?:[kMb]| million| billion)?/gi) || [];
    const scaleMatches = combinedText.match(/\b\d{1,3}(?:,\d{3})+\b|\b\d+\s*(?:k|M|TB|GB|x|users|clients|engineers|microservices|requests)\b/gi) || [];

    const allMatches = Array.from(new Set([...percentMatches, ...dollarMatches, ...scaleMatches]));
    return allMatches;
  };

  const goldenZoneMetrics = extractGoldenZoneMetrics();

  useEffect(() => {
    const calculateOverflow = () => {
      if (containerRef.current) {
        const currentHeight = containerRef.current.scrollHeight;
        const percentage = (currentHeight / targetPageHeight) * 100;
        setFillPercentage(percentage);
        if (onPageOverflowChange) {
          onPageOverflowChange(percentage);
        }
      }
    };

    calculateOverflow();
    const observer = new ResizeObserver(calculateOverflow);
    if (containerRef.current) {
      observer.observe(containerRef.current);
    }
    return () => observer.disconnect();
  }, [resume, styling, targetPageHeight]);

  // Styling helper mapping
  const getFontFamilyClass = () => {
    switch (styling.fontFamily) {
      case 'serif':
        return 'font-serif';
      case 'mono':
        return 'font-mono';
      case 'jakarta':
        return 'font-sans tracking-tight';
      default:
        return 'font-sans';
    }
  };

  const getFontSizeClass = () => {
    switch (styling.fontSize) {
      case 'xs':
        return 'text-[11px] leading-snug';
      case 'md':
        return 'text-sm leading-normal';
      case 'lg':
        return 'text-base leading-relaxed';
      default:
        return 'text-[12px] leading-normal'; // sm standard safe font size
    }
  };

  const getSpacingClass = () => {
    switch (styling.spacingDensity) {
      case 'compact':
        return 'p-6 leading-[1.15]';
      case 'relaxed':
        return 'p-10 leading-[1.35]';
      default:
        return 'p-8 leading-[1.25]';
    }
  };

  const getSectionHeadingStyle = () => ({
    borderColor: styling.accentColor || '#EEEEEE',
    color: styling.theme === 'creative' || styling.theme === 'modern' ? styling.accentColor : '#1A1A1A',
  });

  const getBodyLineHeightClass = () => {
    switch (styling.spacingDensity) {
      case 'compact':
        return 'leading-[1.15]';
      case 'relaxed':
        return 'leading-[1.35]';
      default:
        return 'leading-[1.25]';
    }
  };

  // Helper for canvas direct node editing
  const updateContactField = (field: keyof typeof resume.contact, value: string) => {
    if (!onUpdateResume) return;
    onUpdateResume({
      ...resume,
      contact: { ...resume.contact, [field]: value },
    });
  };

  const updateSummary = (value: string) => {
    if (!onUpdateResume) return;
    onUpdateResume({ ...resume, summary: value });
  };

  const updateExpField = (expIdx: number, field: string, value: any) => {
    if (!onUpdateResume) return;
    const newExp = [...resume.experience];
    newExp[expIdx] = { ...newExp[expIdx], [field]: value };
    onUpdateResume({ ...resume, experience: newExp });
  };

  const updateExpBullet = (expIdx: number, bIdx: number, value: string) => {
    if (!onUpdateResume) return;
    const newExp = [...resume.experience];
    newExp[expIdx].bullets[bIdx] = value;
    onUpdateResume({ ...resume, experience: newExp });
  };

  const updateSkillCategory = (catIdx: number, newCatName: string) => {
    if (!onUpdateResume) return;
    const newSkills = [...resume.skills];
    newSkills[catIdx] = { ...newSkills[catIdx], category: newCatName };
    onUpdateResume({ ...resume, skills: newSkills });
  };

  const updateSkillList = (catIdx: number, skillsCsv: string) => {
    if (!onUpdateResume) return;
    const newSkills = [...resume.skills];
    const skillArray = skillsCsv.split(',').map((s) => s.trim()).filter(Boolean);
    newSkills[catIdx] = { ...newSkills[catIdx], skills: skillArray };
    onUpdateResume({ ...resume, skills: newSkills });
  };

  const updateEduField = (eduIdx: number, field: string, value: string) => {
    if (!onUpdateResume) return;
    const newEdu = [...resume.education];
    newEdu[eduIdx] = { ...newEdu[eduIdx], [field]: value };
    onUpdateResume({ ...resume, education: newEdu });
  };

  const updateProjectField = (projIdx: number, field: string, value: any) => {
    if (!onUpdateResume) return;
    const newProj = [...resume.projects];
    newProj[projIdx] = { ...newProj[projIdx], [field]: value };
    onUpdateResume({ ...resume, projects: newProj });
  };

  const updateCertField = (certIdx: number, field: string, value: string) => {
    if (!onUpdateResume) return;
    const newCert = [...resume.certifications];
    newCert[certIdx] = { ...newCert[certIdx], [field]: value };
    onUpdateResume({ ...resume, certifications: newCert });
  };

  const { contact } = resume;

  return (
    <div className="w-full flex flex-col items-center py-4 bg-[#F5F5F3] min-h-screen overflow-x-hidden print:p-0 print:bg-white relative">
      {/* Visual Content Density Heatmap & Zoom Control Bar */}
      <div className="mb-4 px-4 py-2 rounded-2xl bg-white border border-[#E5E5E1] shadow-sm flex flex-wrap items-center justify-between gap-3 text-xs font-semibold print:hidden max-w-2xl w-full">
        <div className="flex items-center gap-2">
          {fillPercentage <= 100 ? (
            fillPercentage >= 85 ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span className="text-slate-900 font-bold">
                  Optimal 1-Page Density ({Math.round(fillPercentage)}% filled)
                </span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-blue-500 shrink-0" />
                <span className="text-slate-800 font-bold">
                  Underfilled ({Math.round(fillPercentage)}% filled) — Room to add achievements
                </span>
              </>
            )
          ) : (
            <>
              <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
              <span className="text-rose-700 font-bold">
                Page Overflow ({Math.round(fillPercentage)}% filled) — Content spilling past 1 page
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Zoom Controls */}
          <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-xl border border-slate-200 shrink-0">
            <button
              onClick={() => {
                if (zoomMode === 'auto') setZoomMode('80%');
                else if (zoomMode === '100%') setZoomMode('90%');
                else if (zoomMode === '90%') setZoomMode('80%');
                else if (zoomMode === '80%') setZoomMode('70%');
              }}
              className="p-1 hover:bg-slate-200 text-slate-700 rounded-lg transition"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <select
              value={zoomMode}
              onChange={(e) => setZoomMode(e.target.value as any)}
              className="bg-transparent text-[11px] font-bold text-slate-700 px-1 py-0.5 rounded focus:outline-hidden cursor-pointer"
            >
              <option value="auto">Auto ({Math.round(autoScaleFactor * 100)}%)</option>
              <option value="100%">100%</option>
              <option value="90%">90%</option>
              <option value="80%">80%</option>
              <option value="70%">70%</option>
            </select>
            <button
              onClick={() => {
                if (zoomMode === 'auto') setZoomMode('100%');
                else if (zoomMode === '70%') setZoomMode('80%');
                else if (zoomMode === '80%') setZoomMode('90%');
                else if (zoomMode === '90%') setZoomMode('100%');
              }}
              className="p-1 hover:bg-slate-200 text-slate-700 rounded-lg transition"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* 7-Sec Eye Tracking Heatmap Toggle */}
          <button
            onClick={() => setShowHeatmap(!showHeatmap)}
            className={`flex items-center gap-1.5 px-3 py-1 font-bold text-xs rounded-xl shadow-2xs transition shrink-0 border ${
              showHeatmap
                ? 'bg-amber-500 hover:bg-amber-600 text-slate-950 border-amber-600 ring-2 ring-amber-400/40'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
            }`}
            title="Toggle Recruiter 7-Second Skim Heatmap Overlay"
          >
            <Flame className={`w-3.5 h-3.5 ${showHeatmap ? 'text-slate-950' : 'text-amber-500'}`} />
            <span>7-Sec Eye-Tracking</span>
          </button>

          {/* Smart Trim Button */}
          {fillPercentage > 100 && onTriggerSmartTrim && (
            <button
              onClick={onTriggerSmartTrim}
              disabled={isTrimming}
              className="flex items-center gap-1.5 px-3 py-1 bg-rose-600 hover:bg-rose-700 active:scale-95 text-white font-bold text-xs rounded-xl shadow-xs transition shrink-0 disabled:opacity-50"
            >
              {isTrimming ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Trimming...</span>
                </>
              ) : (
                <>
                  <Scissors className="w-3.5 h-3.5 text-amber-300" />
                  <span>Smart Trim 1-Page</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Printable Document Paper Stage Wrapper */}
      <div
        ref={stageWrapperRef}
        className="w-full flex flex-col items-center justify-start overflow-x-auto print:p-0 print:m-0 print:shadow-none min-h-[500px]"
      >
        <div
          className="relative transition-all duration-200 print:w-auto print:h-auto"
          style={{
            width: `${paperWidthPx * effectiveScale}px`,
            height: `${paperHeightPx * effectiveScale}px`,
          }}
        >
          <div
            id="resume-paper-canvas"
            data-printable-id="resume-printable-area"
            ref={containerRef as any}
            style={{
              width: styling.pageFormat === 'letter' ? '8.5in' : '210mm',
              height: styling.pageFormat === 'letter' ? '11in' : '297mm',
              boxSizing: 'border-box',
              padding: '2rem',
              transform: `scale(${effectiveScale})`,
              transformOrigin: 'top left',
              position: 'absolute',
              top: 0,
              left: 0,
            }}
            className={`bg-white text-[#1A1A1A] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.12)] rounded-sm print:rounded-none relative print:transform-none flex flex-col justify-start overflow-hidden ${getFontFamilyClass()} ${getFontSizeClass()} ${getSpacingClass()}`}
          >
          {/* 7-Second Skim Golden Zone Heatmap Overlay */}
          {showHeatmap && (
            <div className="absolute top-0 left-0 right-0 h-[360px] pointer-events-none z-30 print:hidden transition-all duration-300">
              {/* Heatmap Contour Overlay */}
              <div className="absolute inset-0 bg-gradient-to-b from-amber-500/15 via-amber-400/8 to-transparent border-b-2 border-dashed border-amber-500/80 rounded-t-sm" />

              {/* Golden Zone Frame Corner Markers */}
              <div className="absolute top-2 left-2 text-[10px] uppercase tracking-widest font-extrabold text-amber-800 bg-amber-100/90 backdrop-blur-xs px-2.5 py-1 rounded-md border border-amber-300/80 shadow-xs flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
                <span>Recruiter Golden Zone (Top 1/3 Skim Fold)</span>
              </div>

              {/* Metric Diagnostic Floating Banner */}
              <div className="absolute top-2 right-2 max-w-xs bg-slate-900/95 text-white p-3 rounded-xl border border-amber-400/40 shadow-xl backdrop-blur-md space-y-1.5 pointer-events-auto">
                <div className="flex items-center justify-between text-xs font-bold border-b border-slate-800 pb-1">
                  <span className="flex items-center gap-1 text-amber-400">
                    <Flame className="w-3.5 h-3.5" />
                    7-Sec Skim Metric Diagnostic
                  </span>
                  <span className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${
                    goldenZoneMetrics.length >= 2 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'
                  }`}>
                    {goldenZoneMetrics.length >= 2 ? '✓ PASS' : '⚠️ LOW IMPACT'}
                  </span>
                </div>

                <p className="text-[10.5px] text-slate-300 leading-snug">
                  {goldenZoneMetrics.length >= 2
                    ? `Strong impact! Detected ${goldenZoneMetrics.length} quantified metrics in the top fold.`
                    : `Only ${goldenZoneMetrics.length} metric found in top fold. Add % or $ metrics to your summary or top bullets.`}
                </p>

                {goldenZoneMetrics.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-1">
                    {goldenZoneMetrics.map((m, idx) => (
                      <span key={idx} className="px-1.5 py-0.2 bg-amber-500/20 text-amber-300 font-mono text-[10px] font-bold rounded border border-amber-500/30">
                        {m}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
          {/* Header Section */}
          <header
            className={`pb-3 border-b-2 mb-3 ${
              styling.headerLayout === 'centered'
                ? 'text-center'
                : styling.headerLayout === 'two-column'
                ? 'flex items-start justify-between'
                : 'text-left'
            }`}
            style={{ borderColor: styling.accentColor || '#1A1A1A' }}
          >
            <div>
              {/* WYSIWYG Editable Name */}
              <h1
                contentEditable={true}
                suppressContentEditableWarning={true}
                onBlur={(e) => updateContactField('fullName', e.currentTarget.textContent || '')}
                className="text-2xl sm:text-3xl font-serif font-normal tracking-tight hover:bg-amber-50/50 hover:outline-dashed hover:outline-1 hover:outline-amber-400 cursor-text p-0.5 rounded transition"
                style={{ color: styling.theme === 'creative' || styling.theme === 'modern' ? styling.accentColor : '#1A1A1A' }}
                title="Click to edit name directly on canvas"
              >
                {contact.fullName || 'Your Full Name'}
              </h1>

              {/* WYSIWYG Editable Job Title */}
              <p
                contentEditable={true}
                suppressContentEditableWarning={true}
                onBlur={(e) => updateContactField('jobTitle', e.currentTarget.textContent || '')}
                className="text-xs uppercase tracking-[2px] font-semibold mt-1 text-[#555555] hover:bg-amber-50/50 hover:outline-dashed hover:outline-1 hover:outline-amber-400 cursor-text p-0.5 rounded transition"
                title="Click to edit title directly on canvas"
              >
                {contact.jobTitle || 'Target Professional Title'}
              </p>
            </div>

            {/* Contact Links */}
            <div className={`mt-2 flex flex-wrap gap-y-1 gap-x-3 text-[10.5px] text-[#555555] font-medium ${
              styling.headerLayout === 'centered' ? 'justify-center' : 'justify-start'
            }`}>
              {contact.location && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-slate-400" />
                  {contact.location}
                </span>
              )}
              {contact.email && (
                <span className="inline-flex items-center gap-1">
                  <Mail className="w-3 h-3 text-slate-400" />
                  {contact.email}
                </span>
              )}
              {contact.phone && (
                <span className="inline-flex items-center gap-1">
                  <Phone className="w-3 h-3 text-slate-400" />
                  {contact.phone}
                </span>
              )}
              {contact.linkedin && (
                <span className="inline-flex items-center gap-1">
                  <Linkedin className="w-3 h-3 text-slate-400" />
                  {contact.linkedin}
                </span>
              )}
              {contact.github && (
                <span className="inline-flex items-center gap-1">
                  <Github className="w-3 h-3 text-slate-400" />
                  {contact.github}
                </span>
              )}
              {contact.website && (
                <span className="inline-flex items-center gap-1">
                  <Globe className="w-3 h-3 text-slate-400" />
                  {contact.website}
                </span>
              )}
            </div>
          </header>

          {/* Dynamic Section Renderer */}
          <main className={`flex flex-col justify-start w-full ${
            styling.spacingDensity === 'compact' ? 'space-y-2' : styling.spacingDensity === 'relaxed' ? 'space-y-4' : 'space-y-3'
          }`}>
            {resume.sectionOrder.map((sectionId) => {
              const config = resume.sectionConfigs[sectionId];
              if (!config || !config.enabled) return null;

              switch (sectionId) {
                case 'summary':
                  if (!resume.summary) return null;
                  return (
                    <section key="summary" className="space-y-1">
                      <h2
                        className="font-serif text-[14px] font-bold border-b pb-0.5 mt-2 mb-1"
                        style={getSectionHeadingStyle()}
                      >
                        {config.title || 'Professional Summary'}
                      </h2>
                      {/* WYSIWYG Editable Summary */}
                      <p
                        contentEditable={true}
                        suppressContentEditableWarning={true}
                        onBlur={(e) => updateSummary(e.currentTarget.textContent || '')}
                        className={`text-[#222222] text-[11.5px] hover:bg-amber-50/50 hover:outline-dashed hover:outline-1 hover:outline-amber-400 cursor-text p-1 rounded transition ${getBodyLineHeightClass()}`}
                        title="Click to edit summary directly on canvas"
                      >
                        {resume.summary}
                      </p>
                    </section>
                  );

                case 'experience':
                  if (!resume.experience.length) return null;
                  return (
                    <section key="experience" className="space-y-2">
                      <h2
                        className="font-serif text-[14px] font-bold border-b pb-0.5 mt-2 mb-1"
                        style={getSectionHeadingStyle()}
                      >
                        {config.title || 'Work Experience'}
                      </h2>
                      <div className="space-y-2.5">
                        {resume.experience.map((exp, expIdx) => (
                          <div key={exp.id} className="space-y-0.5">
                            <div className="flex items-baseline justify-between text-xs">
                              <span className="font-bold text-[#1A1A1A]">
                                <span
                                  contentEditable={true}
                                  suppressContentEditableWarning={true}
                                  onBlur={(e) => updateExpField(expIdx, 'company', e.currentTarget.textContent || '')}
                                  className="hover:bg-amber-50/50 hover:outline-dashed hover:outline-1 hover:outline-amber-400 cursor-text p-0.5 rounded transition"
                                  title="Click to edit company"
                                >
                                  {exp.company}
                                </span>{' '}
                                {exp.position && (
                                  <span className="font-normal italic text-[#444444]">
                                    —{' '}
                                    <span
                                      contentEditable={true}
                                      suppressContentEditableWarning={true}
                                      onBlur={(e) => updateExpField(expIdx, 'position', e.currentTarget.textContent || '')}
                                      className="hover:bg-amber-50/50 hover:outline-dashed hover:outline-1 hover:outline-amber-400 cursor-text p-0.5 rounded transition"
                                      title="Click to edit position"
                                    >
                                      {exp.position}
                                    </span>
                                  </span>
                                )}
                              </span>
                              <span
                                contentEditable={true}
                                suppressContentEditableWarning={true}
                                onBlur={(e) => {
                                  const parts = (e.currentTarget.textContent || '').split('—').map((s) => s.trim());
                                  if (parts.length >= 2) {
                                    updateExpField(expIdx, 'startDate', parts[0]);
                                    updateExpField(expIdx, 'endDate', parts[1]);
                                  }
                                }}
                                className="text-[10px] font-normal text-[#666666] shrink-0 hover:bg-amber-50/50 hover:outline-dashed hover:outline-1 hover:outline-amber-400 cursor-text p-0.5 rounded transition"
                                title="Click to edit dates"
                              >
                                {exp.startDate} — {exp.endDate}
                              </span>
                            </div>

                            <ul className={`list-disc list-outside ml-4 text-[#222222] space-y-0.5 text-[11px] ${getBodyLineHeightClass()}`}>
                              {exp.bullets.map((bullet, bIdx) => (
                                <li
                                  key={bIdx}
                                  contentEditable={true}
                                  suppressContentEditableWarning={true}
                                  onBlur={(e) => updateExpBullet(expIdx, bIdx, e.currentTarget.textContent || '')}
                                  className="hover:bg-amber-50/50 hover:outline-dashed hover:outline-1 hover:outline-amber-400 cursor-text p-0.5 rounded transition"
                                  title="Click to edit bullet directly on canvas"
                                >
                                  {bullet}
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </section>
                  );

                case 'skills':
                  if (!resume.skills.length) return null;
                  return (
                    <section key="skills" className="space-y-1">
                      <h2
                        className="font-serif text-[14px] font-bold border-b pb-0.5 mt-2 mb-1"
                        style={getSectionHeadingStyle()}
                      >
                        {config.title || 'Technical Skills & Expertise'}
                      </h2>
                      <div className={`space-y-1 text-xs ${getBodyLineHeightClass()}`}>
                        {resume.skills.map((cat, catIdx) => (
                          <div key={cat.id} className="flex text-[11.5px]">
                            <span
                              contentEditable={true}
                              suppressContentEditableWarning={true}
                              onBlur={(e) => updateSkillCategory(catIdx, e.currentTarget.textContent?.replace('•', '').replace(':', '').trim() || '')}
                              className="font-bold text-[#1A1A1A] w-36 shrink-0 hover:bg-amber-50/50 hover:outline-dashed hover:outline-1 hover:outline-amber-400 cursor-text p-0.5 rounded transition"
                              title="Click to edit skill category"
                            >
                              • {cat.category}:
                            </span>
                            <span
                              contentEditable={true}
                              suppressContentEditableWarning={true}
                              onBlur={(e) => updateSkillList(catIdx, e.currentTarget.textContent || '')}
                              className="text-[#222222] hover:bg-amber-50/50 hover:outline-dashed hover:outline-1 hover:outline-amber-400 cursor-text p-0.5 rounded transition flex-1"
                              title="Click to edit skills list"
                            >
                              {cat.skills.join(', ')}
                            </span>
                          </div>
                        ))}
                      </div>
                    </section>
                  );

                case 'education':
                  if (!resume.education.length) return null;
                  return (
                    <section key="education" className="space-y-1">
                      <h2
                        className="font-serif text-[14px] font-bold border-b pb-0.5 mt-2 mb-1"
                        style={getSectionHeadingStyle()}
                      >
                        {config.title || 'Academic Background'}
                      </h2>
                      <div className={`space-y-1 ${getBodyLineHeightClass()}`}>
                        {resume.education.map((edu, eduIdx) => (
                          <div key={edu.id} className="flex items-baseline justify-between text-xs">
                            <div>
                              <span
                                contentEditable={true}
                                suppressContentEditableWarning={true}
                                onBlur={(e) => updateEduField(eduIdx, 'degree', e.currentTarget.textContent || '')}
                                className="font-bold text-[#1A1A1A] hover:bg-amber-50/50 hover:outline-dashed hover:outline-1 hover:outline-amber-400 cursor-text p-0.5 rounded transition"
                                title="Click to edit degree"
                              >
                                {edu.degree}
                              </span>
                              <span className="font-bold text-[#1A1A1A]"> in </span>
                              <span
                                contentEditable={true}
                                suppressContentEditableWarning={true}
                                onBlur={(e) => updateEduField(eduIdx, 'fieldOfStudy', e.currentTarget.textContent || '')}
                                className="font-bold text-[#1A1A1A] hover:bg-amber-50/50 hover:outline-dashed hover:outline-1 hover:outline-amber-400 cursor-text p-0.5 rounded transition"
                                title="Click to edit field of study"
                              >
                                {edu.fieldOfStudy}
                              </span>
                              <span className="text-[#444444] font-normal"> — </span>
                              <span
                                contentEditable={true}
                                suppressContentEditableWarning={true}
                                onBlur={(e) => updateEduField(eduIdx, 'institution', e.currentTarget.textContent || '')}
                                className="text-[#444444] font-normal hover:bg-amber-50/50 hover:outline-dashed hover:outline-1 hover:outline-amber-400 cursor-text p-0.5 rounded transition"
                                title="Click to edit institution"
                              >
                                {edu.institution}
                              </span>
                            </div>
                            <span
                              contentEditable={true}
                              suppressContentEditableWarning={true}
                              onBlur={(e) => updateEduField(eduIdx, 'endDate', e.currentTarget.textContent || '')}
                              className="text-[10px] font-normal text-[#666666] hover:bg-amber-50/50 hover:outline-dashed hover:outline-1 hover:outline-amber-400 cursor-text p-0.5 rounded transition"
                              title="Click to edit date"
                            >
                              {edu.endDate}
                            </span>
                          </div>
                        ))}
                      </div>
                    </section>
                  );

                case 'projects':
                  if (!resume.projects.length) return null;
                  return (
                    <section key="projects" className="space-y-1.5">
                      <h2
                        className="font-serif text-[14px] font-bold border-b pb-0.5 mt-2 mb-1"
                        style={getSectionHeadingStyle()}
                      >
                        {config.title || 'Projects & Portfolio'}
                      </h2>
                      <div className="space-y-1.5">
                        {resume.projects.map((proj, projIdx) => (
                          <div key={proj.id} className={`text-[11.5px] space-y-0.5 ${getBodyLineHeightClass()}`}>
                            <div className="flex items-baseline justify-between">
                              <span
                                contentEditable={true}
                                suppressContentEditableWarning={true}
                                onBlur={(e) => updateProjectField(projIdx, 'name', e.currentTarget.textContent || '')}
                                className="font-bold text-[#1A1A1A] hover:bg-amber-50/50 hover:outline-dashed hover:outline-1 hover:outline-amber-400 cursor-text p-0.5 rounded transition"
                                title="Click to edit project name"
                              >
                                {proj.name}
                              </span>
                              {proj.link && (
                                <span
                                  contentEditable={true}
                                  suppressContentEditableWarning={true}
                                  onBlur={(e) => updateProjectField(projIdx, 'link', e.currentTarget.textContent || '')}
                                  className="text-[10px] text-[#666666] underline hover:bg-amber-50/50 hover:outline-dashed hover:outline-1 hover:outline-amber-400 cursor-text p-0.5 rounded transition"
                                  title="Click to edit link"
                                >
                                  {proj.link}
                                </span>
                              )}
                            </div>
                            {proj.description.map((desc, dIdx) => (
                              <p
                                key={dIdx}
                                contentEditable={true}
                                suppressContentEditableWarning={true}
                                onBlur={(e) => {
                                  const newDesc = [...proj.description];
                                  newDesc[dIdx] = e.currentTarget.textContent || '';
                                  updateProjectField(projIdx, 'description', newDesc);
                                }}
                                className="text-[#222222] hover:bg-amber-50/50 hover:outline-dashed hover:outline-1 hover:outline-amber-400 cursor-text p-0.5 rounded transition"
                                title="Click to edit description"
                              >
                                {desc}
                              </p>
                            ))}
                          </div>
                        ))}
                      </div>
                    </section>
                  );

                case 'certifications':
                  if (!resume.certifications.length) return null;
                  return (
                    <section key="certifications" className="space-y-1">
                      <h2
                        className="font-serif text-[14px] font-bold border-b pb-0.5 mt-2 mb-1"
                        style={getSectionHeadingStyle()}
                      >
                        {config.title || 'Certifications & Credentials'}
                      </h2>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11.5px]">
                        {resume.certifications.map((cert, certIdx) => (
                          <span key={cert.id} className="text-[#222222]">
                            •{' '}
                            <strong
                              contentEditable={true}
                              suppressContentEditableWarning={true}
                              onBlur={(e) => updateCertField(certIdx, 'name', e.currentTarget.textContent || '')}
                              className="font-semibold text-[#1A1A1A] hover:bg-amber-50/50 hover:outline-dashed hover:outline-1 hover:outline-amber-400 cursor-text p-0.5 rounded transition"
                              title="Click to edit certification name"
                            >
                              {cert.name}
                            </strong>{' '}
                            (
                            <span
                              contentEditable={true}
                              suppressContentEditableWarning={true}
                              onBlur={(e) => updateCertField(certIdx, 'issuer', e.currentTarget.textContent || '')}
                              className="hover:bg-amber-50/50 hover:outline-dashed hover:outline-1 hover:outline-amber-400 cursor-text p-0.5 rounded transition"
                              title="Click to edit issuer"
                            >
                              {cert.issuer}
                            </span>
                            ,{' '}
                            <span
                              contentEditable={true}
                              suppressContentEditableWarning={true}
                              onBlur={(e) => updateCertField(certIdx, 'date', e.currentTarget.textContent || '')}
                              className="hover:bg-amber-50/50 hover:outline-dashed hover:outline-1 hover:outline-amber-400 cursor-text p-0.5 rounded transition"
                              title="Click to edit date"
                            >
                              {cert.date}
                            </span>
                            )
                          </span>
                        ))}
                      </div>
                    </section>
                  );

                default:
                  return null;
              }
            })}
          </main>
        </div>

        {/* 1-Page Cutoff Guideline Marker */}
        <div
          className="absolute left-0 right-0 border-b-2 border-dashed border-rose-500 pointer-events-none print:hidden flex items-center justify-end pr-2 text-[10px] font-bold text-rose-500"
          style={{ top: `${targetPageHeight}px` }}
        >
          <span className="bg-rose-100 px-2 py-0.5 rounded shadow-xs">1-Page Boundary Cutoff</span>
        </div>
      </div>
    </div>
    </div>
  );
};
