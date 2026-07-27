import React from 'react';
import {
  Palette,
  Type,
  LayoutGrid,
  Sliders,
  Check,
  Sparkles,
  Layers
} from 'lucide-react';
import { StylingConfig } from '../types';

interface StylingPanelProps {
  styling: StylingConfig;
  onUpdateStyling: (newStyling: StylingConfig) => void;
}

const ACCENT_COLORS = [
  { name: 'Indigo Blue', hex: '#3B82F6' },
  { name: 'Emerald Green', hex: '#059669' },
  { name: 'Deep Navy', hex: '#1e3a8a' },
  { name: 'Slate Graphite', hex: '#334155' },
  { name: 'Crimson Rose', hex: '#e11d48' },
  { name: 'Royal Violet', hex: '#7c3aed' },
  { name: 'Warm Amber', hex: '#d97706' },
  { name: 'Teal Cyan', hex: '#0d9488' },
];

const THEMES = [
  {
    id: 'modern',
    name: 'Modern Tech',
    desc: 'Clean headers, subtle accent bars, perfect for developers & tech roles.',
  },
  {
    id: 'executive',
    name: 'Executive Serif',
    desc: 'Traditional elegance, ideal for finance, law, management & leadership.',
  },
  {
    id: 'minimal',
    name: 'Nordic Minimalist',
    desc: 'Maximum whitespace efficiency, crisp typography, clean line dividers.',
  },
  {
    id: 'creative',
    name: 'Creative Accent',
    desc: 'Two-tone section titles with vivid left accent indicators.',
  },
  {
    id: 'compact',
    name: 'Compact Crisp',
    desc: 'Ultra-dense single page auto-fitter for 10+ years of dense experience.',
  },
  {
    id: 'slate',
    name: 'Slate Professional',
    desc: 'Balanced dark headers with high-legibility body content.',
  },
];

export const StylingPanel: React.FC<StylingPanelProps> = ({ styling, onUpdateStyling }) => {
  return (
    <div className="space-y-6">
      {/* Themes Selection */}
      <div className="space-y-3">
        <h3 className="text-[10px] uppercase tracking-[1px] font-semibold text-[#888888] flex items-center gap-1.5">
          <Palette className="w-3.5 h-3.5 text-[#3B82F6]" />
          Resume Theme Presets
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {THEMES.map((theme) => {
            const isSelected = styling.theme === theme.id;
            return (
              <button
                key={theme.id}
                onClick={() => onUpdateStyling({ ...styling, theme: theme.id as any })}
                className={`p-3.5 text-left rounded-xl border transition-all ${
                  isSelected
                    ? 'bg-[#F0F7FF] border-[#3B82F6] ring-2 ring-[#3B82F6]/20 shadow-xs'
                    : 'bg-white border-[#E5E5E1] hover:border-[#1A1A1A]'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-[#1A1A1A]">
                    {theme.name}
                  </span>
                  {isSelected && <Check className="w-4 h-4 text-[#3B82F6]" />}
                </div>
                <p className="text-[11px] text-[#888888] leading-snug">
                  {theme.desc}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Accent Colors */}
      <div className="p-4 rounded-xl bg-white border border-[#E5E5E1] space-y-3">
        <h3 className="text-[10px] uppercase tracking-[1px] font-semibold text-[#888888] flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[#3B82F6]" />
          Primary Accent Color
        </h3>
        <div className="flex flex-wrap items-center gap-2.5">
          {ACCENT_COLORS.map((col) => {
            const isSelected = styling.accentColor.toLowerCase() === col.hex.toLowerCase();
            return (
              <button
                key={col.hex}
                onClick={() => onUpdateStyling({ ...styling, accentColor: col.hex })}
                className={`group flex items-center gap-2 p-1.5 pr-3 rounded-lg border transition ${
                  isSelected
                    ? 'border-[#1A1A1A] bg-[#F9F9F8] ring-2 ring-[#3B82F6]/30'
                    : 'border-[#E5E5E1] hover:border-[#1A1A1A]'
                }`}
              >
                <span
                  className="w-4 h-4 rounded shadow-xs shrink-0"
                  style={{ backgroundColor: col.hex }}
                />
                <span className="text-xs font-medium text-[#1A1A1A]">
                  {col.name}
                </span>
              </button>
            );
          })}

          {/* Custom Hex Color Picker Trigger */}
          <div
            className={`flex items-center gap-2 p-1.5 px-3 rounded-lg border transition ${
              !ACCENT_COLORS.some((c) => c.hex.toLowerCase() === styling.accentColor.toLowerCase())
                ? 'border-[#1A1A1A] bg-[#F0F7FF] ring-2 ring-[#3B82F6]/30'
                : 'border-[#E5E5E1] hover:border-[#1A1A1A] bg-white'
            }`}
          >
            <div className="relative flex items-center justify-center shrink-0 w-4 h-4 rounded overflow-hidden shadow-xs cursor-pointer">
              <input
                type="color"
                value={
                  styling.accentColor.startsWith('#') && styling.accentColor.length === 7
                    ? styling.accentColor
                    : '#3B82F6'
                }
                onChange={(e) => onUpdateStyling({ ...styling, accentColor: e.target.value })}
                className="absolute inset-0 w-8 h-8 opacity-0 cursor-pointer"
                title="Click to open color picker"
              />
              <span
                className="w-full h-full rounded"
                style={{ backgroundColor: styling.accentColor || '#3B82F6' }}
              />
            </div>
            <span className="text-xs font-semibold text-[#666666] shrink-0">#</span>
            <input
              type="text"
              value={styling.accentColor.replace('#', '')}
              onChange={(e) => {
                let val = e.target.value.trim();
                if (val && !val.startsWith('#')) {
                  val = `#${val}`;
                }
                onUpdateStyling({ ...styling, accentColor: val });
              }}
              placeholder="Hex"
              maxLength={7}
              className="w-16 text-xs font-mono font-bold text-[#1A1A1A] uppercase bg-transparent outline-none"
              title="Enter custom hex code (e.g. #0A66C2)"
            />
          </div>
        </div>
      </div>

      {/* Typography & Spacing Options Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Font Family */}
        <div className="p-4 rounded-xl bg-white border border-[#E5E5E1] space-y-2">
          <label className="text-[10px] uppercase tracking-[1px] font-semibold text-[#888888] flex items-center gap-1.5">
            <Type className="w-3.5 h-3.5 text-[#3B82F6]" />
            Font Family
          </label>
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'sans', name: 'Inter (Sans)' },
              { id: 'serif', name: 'Garamond (Serif)' },
              { id: 'jakarta', name: 'Plus Jakarta' },
              { id: 'mono', name: 'JetBrains Mono' },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => onUpdateStyling({ ...styling, fontFamily: f.id as any })}
                className={`flex items-center justify-center text-center w-full h-full whitespace-nowrap px-3 py-2 text-xs font-medium rounded-lg border transition ${
                  styling.fontFamily === f.id
                    ? 'bg-[#1A1A1A] text-white border-[#1A1A1A]'
                    : 'bg-[#F9F9F8] text-[#1A1A1A] border-[#E5E5E1]'
                }`}
              >
                {f.name}
              </button>
            ))}
          </div>
        </div>

        {/* Font Size Scaling (Auto-Fit 1-Page Control) */}
        <div className="p-4 rounded-xl bg-white border border-[#E5E5E1] space-y-2">
          <label className="text-[10px] uppercase tracking-[1px] font-semibold text-[#888888] flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5 text-[#3B82F6]" />
            Font Size Scale
          </label>
          <div className="grid grid-cols-4 gap-2">
            {[
              { id: 'xs', label: '9pt' },
              { id: 'sm', label: '10pt' },
              { id: 'md', label: '11pt' },
              { id: 'lg', label: '12pt' },
            ].map((s) => (
              <button
                key={s.id}
                onClick={() => onUpdateStyling({ ...styling, fontSize: s.id as any })}
                className={`flex items-center justify-center text-center w-full h-full whitespace-nowrap px-2 py-1.5 text-[11px] font-medium rounded-lg border transition ${
                  styling.fontSize === s.id
                    ? 'bg-[#1A1A1A] text-white border-[#1A1A1A]'
                    : 'bg-[#F9F9F8] text-[#1A1A1A] border-[#E5E5E1]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
          <p className="text-[10px] text-[#888888]">
            Tip: Switch to 9pt or 10pt if your experience overflows past page 1.
          </p>
        </div>

        {/* Spacing Density */}
        <div className="p-4 rounded-xl bg-white border border-[#E5E5E1] space-y-2">
          <label className="text-[10px] uppercase tracking-[1px] font-semibold text-[#888888] flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-[#3B82F6]" />
            Vertical Spacing Density
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'compact', name: 'Compact' },
              { id: 'normal', name: 'Normal' },
              { id: 'relaxed', name: 'Relaxed' },
            ].map((d) => (
              <button
                key={d.id}
                onClick={() => onUpdateStyling({ ...styling, spacingDensity: d.id as any })}
                className={`flex items-center justify-center text-center w-full h-full whitespace-nowrap px-2.5 py-1.5 text-xs font-medium rounded-lg border transition ${
                  styling.spacingDensity === d.id
                    ? 'bg-[#1A1A1A] text-white border-[#1A1A1A]'
                    : 'bg-[#F9F9F8] text-[#1A1A1A] border-[#E5E5E1]'
                }`}
              >
                {d.name}
              </button>
            ))}
          </div>
        </div>

        {/* Header Alignment */}
        <div className="p-4 rounded-xl bg-white border border-[#E5E5E1] space-y-2">
          <label className="text-[10px] uppercase tracking-[1px] font-semibold text-[#888888] flex items-center gap-1.5">
            <LayoutGrid className="w-3.5 h-3.5 text-[#3B82F6]" />
            Header Alignment
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'centered', name: 'Centered' },
              { id: 'left', name: 'Left' },
              { id: 'two-column', name: '2 Column' },
            ].map((h) => (
              <button
                key={h.id}
                onClick={() => onUpdateStyling({ ...styling, headerLayout: h.id as any })}
                className={`flex items-center justify-center text-center w-full h-full whitespace-nowrap px-2.5 py-1.5 text-xs font-medium rounded-lg border transition ${
                  styling.headerLayout === h.id
                    ? 'bg-[#1A1A1A] text-white border-[#1A1A1A]'
                    : 'bg-[#F9F9F8] text-[#1A1A1A] border-[#E5E5E1]'
                }`}
              >
                {h.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
