import React, { useState, useEffect } from 'react';
import {
  Search,
  Wand2,
  FileSearch,
  Zap,
  Scissors,
  Download,
  Upload,
  Layout,
  Undo,
  Redo,
  Mic,
  X,
  Keyboard,
  ShieldCheck
} from 'lucide-react';

interface CommandPaletteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTriggerDeepJdMatch: () => void;
  onTriggerFlawFixer: () => void;
  onTriggerRoleTransform: () => void;
  onTriggerSmartTrim: () => void;
  onToggleViewMode: () => void;
  onExportPdf: () => void;
  onExportJson: () => void;
  onTriggerImport: () => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onTriggerVoice: () => void;
}

export const CommandPaletteModal: React.FC<CommandPaletteModalProps> = ({
  isOpen,
  onClose,
  onTriggerDeepJdMatch,
  onTriggerFlawFixer,
  onTriggerRoleTransform,
  onTriggerSmartTrim,
  onToggleViewMode,
  onExportPdf,
  onExportJson,
  onTriggerImport,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  onTriggerVoice,
}) => {
  const [query, setQuery] = useState<string>('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) {
          onClose();
        } else {
          // Handled externally or toggle
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  if (!isOpen) return null;

  const commands = [
    {
      id: 'smart-trim',
      title: 'Smart Trim to 1-Page Document',
      description: 'Condenses wordy phrasing across resume to save 1-3 lines.',
      icon: <Scissors className="w-4 h-4 text-emerald-600" />,
      action: () => {
        onTriggerSmartTrim();
        onClose();
      },
      shortcut: 'Cmd+Shift+T',
    },
    {
      id: 'jd-match',
      title: 'Job Description Deep-Match Engine',
      description: 'Paste raw job description to parse ATS keyword gap score.',
      icon: <FileSearch className="w-4 h-4 text-blue-600" />,
      action: () => {
        onTriggerDeepJdMatch();
        onClose();
      },
      shortcut: 'Cmd+J',
    },
    {
      id: 'flaw-fixer',
      title: 'AI Resume Flaw & Red Flag Diagnostic',
      description: 'Scans for weak phrasing, missing metrics, and structural issues.',
      icon: <Wand2 className="w-4 h-4 text-amber-600" />,
      action: () => {
        onTriggerFlawFixer();
        onClose();
      },
      shortcut: 'Cmd+F',
    },
    {
      id: 'role-transform',
      title: 'Target Role AI Transformation',
      description: 'Re-aligns resume summary, experience, & skills for target role.',
      icon: <Zap className="w-4 h-4 text-indigo-600" />,
      action: () => {
        onTriggerRoleTransform();
        onClose();
      },
      shortcut: 'Cmd+R',
    },
    {
      id: 'toggle-view',
      title: 'Toggle Focus View (100% Canvas vs Split 40/60)',
      description: 'Switch between split layout and full-screen canvas editing.',
      icon: <Layout className="w-4 h-4 text-slate-700" />,
      action: () => {
        onToggleViewMode();
        onClose();
      },
      shortcut: 'Cmd+Shift+F',
    },
    {
      id: 'export-pdf',
      title: 'Export High-Resolution ATS PDF',
      description: 'Generates clean, text-selectable ATS-compliant PDF.',
      icon: <Download className="w-4 h-4 text-emerald-600" />,
      action: () => {
        onExportPdf();
        onClose();
      },
      shortcut: 'Cmd+P',
    },
    {
      id: 'export-json',
      title: 'Export Standard JSON Resume Schema',
      description: 'Export structured resume data following JSON Resume standard.',
      icon: <Download className="w-4 h-4 text-slate-600" />,
      action: () => {
        onExportJson();
        onClose();
      },
    },
    {
      id: 'import',
      title: 'Import Resume (PDF, DOCX, JSON Resume)',
      description: 'Upload existing file or paste JSON/raw text to parse.',
      icon: <Upload className="w-4 h-4 text-blue-600" />,
      action: () => {
        onTriggerImport();
        onClose();
      },
    },
    {
      id: 'undo',
      title: 'Undo Last Action',
      description: 'Revert previous edit or AI transformation.',
      icon: <Undo className="w-4 h-4 text-slate-600" />,
      disabled: !canUndo,
      action: () => {
        onUndo();
        onClose();
      },
      shortcut: 'Cmd+Z',
    },
    {
      id: 'redo',
      title: 'Redo Action',
      description: 'Reapply reverted edit.',
      icon: <Redo className="w-4 h-4 text-slate-600" />,
      disabled: !canRedo,
      action: () => {
        onRedo();
        onClose();
      },
      shortcut: 'Cmd+Shift+Z',
    },
    {
      id: 'voice',
      title: 'Hands-Free Voice Commands (Advanced)',
      description: 'Speak changes naturally to update resume fields.',
      icon: <Mic className="w-4 h-4 text-purple-600" />,
      action: () => {
        onTriggerVoice();
        onClose();
      },
    },
  ];

  const filtered = commands.filter(
    (c) =>
      c.title.toLowerCase().includes(query.toLowerCase()) ||
      c.description.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 bg-black/60 backdrop-blur-xs p-4 animate-fadeIn">
      <div className="relative w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-[#E5E5E1] overflow-hidden">
        {/* Search Input Bar */}
        <div className="p-4 bg-slate-900 text-white flex items-center gap-3 border-b border-slate-800">
          <Search className="w-5 h-5 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command or search action (e.g. Trim, JD Match, Export, Undo)..."
            autoFocus
            className="w-full bg-transparent text-sm text-white placeholder-slate-400 focus:outline-hidden font-medium"
          />
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white rounded-lg transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Command List */}
        <div className="p-2 max-h-[60vh] overflow-y-auto space-y-1">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500">
              No matching commands found.
            </div>
          ) : (
            filtered.map((cmd) => (
              <button
                key={cmd.id}
                onClick={cmd.action}
                disabled={cmd.disabled}
                className="w-full p-3 rounded-xl hover:bg-slate-100 disabled:opacity-40 transition flex items-center justify-between text-left group"
              >
                <div className="flex items-center gap-3">
                  <span className="p-2 bg-slate-100 group-hover:bg-white rounded-lg border border-slate-200 shrink-0">
                    {cmd.icon}
                  </span>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">{cmd.title}</h4>
                    <p className="text-[11px] text-slate-500">{cmd.description}</p>
                  </div>
                </div>

                {cmd.shortcut && (
                  <span className="px-2 py-0.5 bg-slate-100 text-[10px] font-mono font-semibold text-slate-600 rounded border border-slate-200">
                    {cmd.shortcut}
                  </span>
                )}
              </button>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
          <span className="flex items-center gap-1">
            <Keyboard className="w-3.5 h-3.5 text-slate-400" />
            <span>Navigation Palette</span>
          </span>
          <span>Press ESC to exit</span>
        </div>
      </div>
    </div>
  );
};
