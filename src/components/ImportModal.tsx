import React, { useState } from 'react';
import {
  Upload,
  FileText,
  X,
  Sparkles,
  RefreshCw,
  FileUp,
  ClipboardList
} from 'lucide-react';
import { ResumeData } from '../types';

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportSuccess: (data: ResumeData) => void;
}

export const ImportModal: React.FC<ImportModalProps> = ({
  isOpen,
  onClose,
  onImportSuccess,
}) => {
  const [activeTab, setActiveTab] = useState<'upload' | 'paste'>('upload');
  const [rawText, setRawText] = useState('');
  const [selectedFile, setSelectedFile] = useState<{
    data: string; // base64
    name: string;
    mimeType: string;
  } | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleFileDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (file: File) => {
    setErrorMsg(null);
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.split(',')[1] || result;
      setSelectedFile({
        data: base64,
        name: file.name,
        mimeType: file.type || 'application/pdf',
      });
    };
    reader.readAsDataURL(file);
  };

  const handleRunParse = async () => {
    setIsParsing(true);
    setErrorMsg(null);

    try {
      const payload =
        activeTab === 'upload' && selectedFile
          ? { fileData: selectedFile.data, mimeType: selectedFile.mimeType }
          : { rawText };

      const res = await fetch('/api/parse-resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to parse resume.');
      }

      onImportSuccess(data.data);
      onClose();
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'An error occurred while parsing your resume.');
    } finally {
      setIsParsing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#1A1A1A]/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-xl w-full border border-[#E5E5E1] shadow-xl overflow-hidden">
        {/* Modal Header */}
        <div className="p-5 border-b border-[#E5E5E1] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#F0F7FF] text-[#3B82F6] flex items-center justify-center font-bold">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-[#1A1A1A] text-base">
                Import Existing Resume
              </h3>
              <p className="text-xs text-[#888888]">
                AI will extract experience, education, skills & contacts instantly
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-[#F5F5F3] text-[#888888] transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="px-5 pt-4 flex gap-2">
          <button
            onClick={() => setActiveTab('upload')}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition ${
              activeTab === 'upload'
                ? 'bg-[#1A1A1A] text-white shadow-xs'
                : 'bg-[#F9F9F8] text-[#555555] hover:bg-[#EAEAE6]'
            }`}
          >
            <FileUp className="w-3.5 h-3.5" />
            <span>Upload PDF / DOCX</span>
          </button>
          <button
            onClick={() => setActiveTab('paste')}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition ${
              activeTab === 'paste'
                ? 'bg-[#1A1A1A] text-white shadow-xs'
                : 'bg-[#F9F9F8] text-[#555555] hover:bg-[#EAEAE6]'
            }`}
          >
            <ClipboardList className="w-3.5 h-3.5" />
            <span>Paste Raw Text</span>
          </button>
        </div>

        {/* Body Content */}
        <div className="p-5 space-y-4">
          {activeTab === 'upload' ? (
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleFileDrop}
              className="border-2 border-dashed border-[#E5E5E1] hover:border-[#1A1A1A] rounded-xl p-8 flex flex-col items-center justify-center text-center bg-[#F9F9F8] transition cursor-pointer"
            >
              <Upload className="w-8 h-8 text-[#3B82F6] mb-2" />
              <p className="text-xs font-bold text-[#1A1A1A]">
                Drag & Drop your resume PDF, Word doc, or TXT
              </p>
              <p className="text-[11px] text-[#888888] mt-1 mb-3">
                Supports .pdf, .docx, .txt (up to 10MB)
              </p>

              <label className="px-4 py-2 text-xs font-semibold bg-white text-[#1A1A1A] border border-[#E5E5E1] hover:bg-[#F5F5F3] rounded-lg cursor-pointer shadow-xs transition">
                Browse Files
                <input
                  type="file"
                  onChange={handleFileInput}
                  accept=".pdf,.docx,.txt"
                  className="hidden"
                />
              </label>

              {selectedFile && (
                <div className="mt-4 p-2.5 rounded-lg bg-[#F0F7FF] border border-[#CFE4FF] text-xs font-medium text-[#1E40AF] flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#3B82F6]" />
                  <span>Selected: {selectedFile.name}</span>
                </div>
              )}
            </div>
          ) : (
            <textarea
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Paste your unformatted resume content here..."
              rows={8}
              className="w-full p-3 text-xs bg-[#F9F9F8] border border-[#E5E5E1] text-[#1A1A1A] rounded-xl focus:border-[#1A1A1A] focus:outline-none"
            />
          )}

          {errorMsg && (
            <div className="p-3 rounded-lg bg-rose-50 text-rose-700 text-xs font-medium border border-rose-200">
              {errorMsg}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-[#F9F9F8] border-t border-[#E5E5E1] flex items-center justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-[#555555] hover:bg-[#EAEAE6] rounded-lg transition"
          >
            Cancel
          </button>
          <button
            onClick={handleRunParse}
            disabled={
              isParsing ||
              (activeTab === 'upload' && !selectedFile) ||
              (activeTab === 'paste' && !rawText.trim())
            }
            className="flex items-center gap-1.5 px-5 py-2 text-xs font-semibold bg-[#1A1A1A] hover:bg-[#333333] text-white rounded-lg shadow-xs disabled:opacity-50 transition"
          >
            {isParsing ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>AI Parsing Resume...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-[#3B82F6]" />
                <span>Extract & Import</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
