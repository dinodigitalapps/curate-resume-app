import React, { useState } from 'react';
import { GitBranch, Plus, Trash2, Check, X, Sparkles, Copy, Calendar, Building, Briefcase } from 'lucide-react';
import { ResumeVariant, ResumeData } from '../types';

interface VariantManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  variants: ResumeVariant[];
  activeVariantId: string;
  onSelectVariant: (variantId: string) => void;
  onCreateVariant: (name: string, targetRole: string, targetCompany?: string) => void;
  onDeleteVariant: (variantId: string) => void;
}

export const VariantManagerModal: React.FC<VariantManagerModalProps> = ({
  isOpen,
  onClose,
  variants,
  activeVariantId,
  onSelectVariant,
  onCreateVariant,
  onDeleteVariant,
}) => {
  const [isCreating, setIsCreating] = useState<boolean>(false);
  const [newForkName, setNewForkName] = useState<string>('');
  const [newTargetRole, setNewTargetRole] = useState<string>('');
  const [newTargetCompany, setNewTargetCompany] = useState<string>('');

  if (!isOpen) return null;

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newForkName.trim() || !newTargetRole.trim()) return;
    onCreateVariant(newForkName.trim(), newTargetRole.trim(), newTargetCompany.trim());
    setNewForkName('');
    setNewTargetRole('');
    setNewTargetCompany('');
    setIsCreating(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-xl w-full p-6 space-y-5 my-8">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center font-bold">
              <GitBranch className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">Resume Variant Branching</h3>
              <p className="text-xs text-slate-500">
                Fork isolated target versions bound to specific job roles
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

        {/* Existing Variants List */}
        <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
          {variants.map((variant) => {
            const isActive = variant.id === activeVariantId;
            return (
              <div
                key={variant.id}
                className={`p-3.5 rounded-xl border transition flex items-center justify-between gap-3 ${
                  isActive
                    ? 'bg-purple-50/70 border-purple-300 ring-1 ring-purple-400/30'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-slate-900 truncate">
                      {variant.name}
                    </span>
                    {isActive && (
                      <span className="text-[10px] font-bold px-2 py-0.2 rounded-full bg-purple-600 text-white shrink-0">
                        Active Branch
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3 text-[11px] text-slate-500">
                    <span className="flex items-center gap-1">
                      <Briefcase className="w-3 h-3 text-slate-400" />
                      {variant.targetRole}
                    </span>
                    {variant.targetCompany && (
                      <span className="flex items-center gap-1">
                        <Building className="w-3 h-3 text-slate-400" />
                        {variant.targetCompany}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {!isActive && (
                    <button
                      onClick={() => onSelectVariant(variant.id)}
                      className="px-3 py-1 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg transition"
                    >
                      Switch To
                    </button>
                  )}
                  {variants.length > 1 && !isActive && (
                    <button
                      onClick={() => onDeleteVariant(variant.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition"
                      title="Delete branch"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Fork New Variant Action */}
        {!isCreating ? (
          <button
            onClick={() => setIsCreating(true)}
            className="w-full py-2.5 border-2 border-dashed border-purple-300 hover:border-purple-500 hover:bg-purple-50/50 text-purple-700 font-bold text-xs rounded-xl transition flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Fork New Variant Branch from Active Resume</span>
          </button>
        ) : (
          <form onSubmit={handleCreateSubmit} className="p-4 bg-purple-50/50 border border-purple-200 rounded-xl space-y-3">
            <h4 className="text-xs font-bold text-purple-950 flex items-center gap-1.5">
              <GitBranch className="w-4 h-4 text-purple-600" />
              <span>Fork New Resume Variant</span>
            </h4>

            <div className="space-y-2">
              <input
                type="text"
                value={newForkName}
                onChange={(e) => setNewForkName(e.target.value)}
                placeholder="Variant Branch Name (e.g. Stripe Senior Fullstack)"
                required
                className="w-full px-3 py-2 text-xs border border-purple-200 rounded-xl bg-white focus:ring-2 focus:ring-purple-500 focus:outline-hidden"
              />

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={newTargetRole}
                  onChange={(e) => setNewTargetRole(e.target.value)}
                  placeholder="Target Role Title"
                  required
                  className="w-full px-3 py-2 text-xs border border-purple-200 rounded-xl bg-white focus:ring-2 focus:ring-purple-500 focus:outline-hidden"
                />
                <input
                  type="text"
                  value={newTargetCompany}
                  onChange={(e) => setNewTargetCompany(e.target.value)}
                  placeholder="Target Company (Optional)"
                  className="w-full px-3 py-2 text-xs border border-purple-200 rounded-xl bg-white focus:ring-2 focus:ring-purple-500 focus:outline-hidden"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setIsCreating(false)}
                className="px-3 py-1.5 text-xs text-slate-600 font-bold hover:bg-slate-200/50 rounded-lg transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-lg shadow-2xs transition"
              >
                Create Branch
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
