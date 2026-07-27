import React, { useState } from 'react';
import { Sparkles, X, FileText, Send, Copy, Check, Download, Building2, UserCheck } from 'lucide-react';
import { ResumeData, ApplicationKitData } from '../types';

interface ApplicationKitModalProps {
  isOpen: boolean;
  onClose: () => void;
  resume: ResumeData;
  targetJd: string;
  accentColor?: string;
}

export const ApplicationKitModal: React.FC<ApplicationKitModalProps> = ({
  isOpen,
  onClose,
  resume,
  targetJd,
  accentColor = '#2563EB',
}) => {
  const [companyName, setCompanyName] = useState<string>('');
  const [hiringManagerName, setHiringManagerName] = useState<string>('Hiring Manager');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'cover_letter' | 'linkedin'>('cover_letter');
  const [copiedCoverLetter, setCopiedCoverLetter] = useState<boolean>(false);
  const [copiedLinkedin, setCopiedLinkedin] = useState<boolean>(false);

  const [kitData, setKitData] = useState<ApplicationKitData | null>(null);

  if (!isOpen) return null;

  const handleGenerateKit = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/generate-application-kit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resume,
          jobDescription: targetJd,
          companyName: companyName || 'Target Company',
          hiringManagerName: hiringManagerName || 'Hiring Manager',
        }),
      });
      const data = await res.json();
      if (data.success && data.kit) {
        setKitData(data.kit);
      }
    } catch (err) {
      console.error('Failed to generate application kit:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (text: string, setCopied: (v: boolean) => void) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-3xl w-full p-6 space-y-5 my-8">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-600/10 text-blue-600 flex items-center justify-center font-bold">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">1-Click Application Bundle Kit</h3>
              <p className="text-xs text-slate-500">
                Generate matching Cover Letter & LinkedIn Cold Outreach message
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Inputs */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Company Name</label>
            <div className="relative">
              <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g. Stripe, Meta, OpenAI"
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Hiring Manager Name</label>
            <div className="relative">
              <UserCheck className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={hiringManagerName}
                onChange={(e) => setHiringManagerName(e.target.value)}
                placeholder="e.g. Sarah Jenkins or Recruiting Team"
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
              />
            </div>
          </div>
        </div>

        {/* Generate Button */}
        {!kitData && (
          <button
            onClick={handleGenerateKit}
            disabled={isLoading}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 active:scale-98 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isLoading ? (
              <span>Generating Tailored Application Kit...</span>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>Generate Application Kit (Cover Letter + LinkedIn Outreach)</span>
              </>
            )}
          </button>
        )}

        {/* Kit Results Container */}
        {kitData && (
          <div className="space-y-4 animate-fadeIn">
            {/* Tab Switcher */}
            <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl border border-slate-200">
              <button
                onClick={() => setActiveTab('cover_letter')}
                className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition flex items-center justify-center gap-1.5 ${
                  activeTab === 'cover_letter' ? 'bg-white text-blue-600 shadow-2xs' : 'text-slate-600'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>ATS Cover Letter</span>
              </button>
              <button
                onClick={() => setActiveTab('linkedin')}
                className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition flex items-center justify-center gap-1.5 ${
                  activeTab === 'linkedin' ? 'bg-white text-blue-600 shadow-2xs' : 'text-slate-600'
                }`}
              >
                <Send className="w-3.5 h-3.5" />
                <span>LinkedIn Outreach</span>
              </button>
            </div>

            {/* Cover Letter View */}
            {activeTab === 'cover_letter' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">
                    Matching Header Cover Letter
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        const printWin = window.open('', '_blank');
                        if (!printWin) return;
                        printWin.document.write(`
                          <html>
                            <head>
                              <title>Cover Letter - ${resume.contact.fullName}</title>
                              <style>
                                body { font-family: Georgia, serif; margin: 2rem; color: #111; line-height: 1.6; font-size: 11pt; }
                                .header { border-bottom: 3px solid ${accentColor}; padding-bottom: 12px; margin-bottom: 24px; font-family: sans-serif; }
                                .name { font-size: 20pt; font-weight: bold; color: ${accentColor}; }
                                .contact { font-size: 9pt; color: #555; margin-top: 4px; }
                                p { margin-bottom: 14px; }
                              </style>
                            </head>
                            <body>
                              <div class="header">
                                <div class="name">${resume.contact.fullName}</div>
                                <div class="contact">${resume.contact.email} | ${resume.contact.phone} | ${resume.contact.location}</div>
                              </div>
                              <p><strong>${kitData.coverLetter.date}</strong></p>
                              <p><strong>Dear ${kitData.coverLetter.recipientName},</strong></p>
                              <p>${kitData.coverLetter.opening}</p>
                              ${kitData.coverLetter.bodyParagraphs.map(p => `<p>${p}</p>`).join('')}
                              <p>${kitData.coverLetter.closing}</p>
                              <br/><p>Sincerely,<br/><strong>${resume.contact.fullName}</strong></p>
                              <script>window.print();</script>
                            </body>
                          </html>
                        `);
                        printWin.document.close();
                      }}
                      className="flex items-center gap-1.5 px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg transition shadow-2xs"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Print / PDF Export</span>
                    </button>
                    <button
                      onClick={() => {
                        const text = `${resume.contact.fullName}\n${resume.contact.email} | ${resume.contact.phone}\n\n${kitData.coverLetter.date}\n\nDear ${kitData.coverLetter.recipientName},\n\n${kitData.coverLetter.opening}\n\n${kitData.coverLetter.bodyParagraphs.join('\n\n')}\n\n${kitData.coverLetter.closing}\n\nSincerely,\n${resume.contact.fullName}`;
                        copyToClipboard(text, setCopiedCoverLetter);
                      }}
                      className="flex items-center gap-1.5 px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-lg transition"
                    >
                      {copiedCoverLetter ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Text</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="p-6 bg-white border border-slate-200 rounded-xl font-serif text-xs text-slate-900 leading-relaxed shadow-inner space-y-3 max-h-80 overflow-y-auto">
                  <div
                    className="pb-3 font-sans"
                    style={{ borderBottom: `3px solid ${accentColor}` }}
                  >
                    <p className="font-extrabold text-base" style={{ color: accentColor }}>
                      {resume.contact.fullName}
                    </p>
                    <p className="text-[11px] text-slate-600 font-medium">
                      {resume.contact.email} • {resume.contact.phone} • {resume.contact.location}
                    </p>
                  </div>

                  <p className="font-semibold text-slate-600">{kitData.coverLetter.date}</p>
                  <p className="font-semibold">Dear {kitData.coverLetter.recipientName},</p>
                  <p>{kitData.coverLetter.opening}</p>
                  {kitData.coverLetter.bodyParagraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                  <p>{kitData.coverLetter.closing}</p>
                  <p className="pt-2 font-bold">Sincerely,<br />{resume.contact.fullName}</p>
                </div>
              </div>
            )}

            {/* LinkedIn Outreach View */}
            {activeTab === 'linkedin' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">
                    LinkedIn Connection Message ({kitData.linkedInOutreach.characterCount} Chars)
                  </span>
                  <button
                    onClick={() => copyToClipboard(kitData.linkedInOutreach.message, setCopiedLinkedin)}
                    className="flex items-center gap-1.5 px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg transition shadow-2xs"
                  >
                    {copiedLinkedin ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Message</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="p-4 bg-slate-900 text-white rounded-xl space-y-2">
                  <span className="text-[10px] text-amber-400 font-mono uppercase font-bold">
                    Connection Request Note (Under 300 Chars):
                  </span>
                  <p className="text-xs font-medium font-sans leading-relaxed">
                    {kitData.linkedInOutreach.message}
                  </p>
                </div>

                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                  <span className="text-xs font-bold text-slate-800">Follow-up Email Template:</span>
                  <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed font-sans">
                    {kitData.linkedInOutreach.followUpNote}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
