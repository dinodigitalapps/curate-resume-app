import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Lock,
  Unlock,
  Key,
  Eye,
  EyeOff,
  Download,
  Upload,
  Check,
  X,
  AlertTriangle,
  FileCode,
  Shield,
  Sparkles,
  Clock,
  Trash2
} from 'lucide-react';
import { ResumeData, ResumeVariant, EncryptedProfileExport, PrivacyConfig } from '../types';
import { encryptData, decryptData } from '../utils/crypto';
import { sanitizePiiText, sanitizeResumeForAi } from '../utils/piiSanitizer';

interface SecurityVaultModalProps {
  isOpen: boolean;
  onClose: () => void;
  resume: ResumeData;
  variants: ResumeVariant[];
  privacyConfig: PrivacyConfig;
  onUpdatePrivacyConfig: (config: PrivacyConfig) => void;
  onRestoreEncryptedVariants: (variants: ResumeVariant[]) => void;
  onLockSession: () => void;
}

export const SecurityVaultModal: React.FC<SecurityVaultModalProps> = ({
  isOpen,
  onClose,
  resume,
  variants,
  privacyConfig,
  onUpdatePrivacyConfig,
  onRestoreEncryptedVariants,
  onLockSession,
}) => {
  const [passphrase, setPassphrase] = useState<string>('');
  const [confirmPassphrase, setConfirmPassphrase] = useState<string>('');
  const [showPassphrase, setShowPassphrase] = useState<boolean>(false);

  const [exportSuccess, setExportSuccess] = useState<boolean>(false);
  const [importPassphrase, setImportPassphrase] = useState<string>('');
  const [importedFileContent, setImportedFileContent] = useState<EncryptedProfileExport | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState<boolean>(false);

  // PII Diagnostic Scan
  const piiScanResult = sanitizePiiText(
    `${resume.contact.email} ${resume.contact.phone} ${resume.contact.location} ${resume.summary}`
  );

  if (!isOpen) return null;

  // Export Encrypted .enc Profile Blob
  const handleExportEncryptedProfile = async () => {
    if (!passphrase || passphrase.length < 6) {
      alert('Please enter a secure passphrase (at least 6 characters) to encrypt your vault profile.');
      return;
    }
    if (passphrase !== confirmPassphrase) {
      alert('Passphrases do not match.');
      return;
    }

    try {
      const payloadToEncrypt = {
        variants,
        activeResume: resume,
        exportedAt: new Date().toISOString(),
      };

      const encryptedBlob = await encryptData(payloadToEncrypt, passphrase);

      const jsonStr = JSON.stringify(encryptedBlob, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `OnePageResume_Vault_${new Date().toISOString().slice(0, 10)}.enc`;
      a.click();
      URL.revokeObjectURL(url);

      setExportSuccess(true);
      setTimeout(() => setExportSuccess(false), 3000);
    } catch (err: any) {
      alert('Failed to encrypt profile: ' + err.message);
    }
  };

  // File Upload Reader for Encrypted Container
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const parsed = JSON.parse(evt.target?.result as string);
        if (parsed.algorithm === 'AES-256-GCM' && parsed.ciphertext) {
          setImportedFileContent(parsed as EncryptedProfileExport);
          setImportError(null);
        } else {
          setImportError('Invalid profile container format. Expected AES-256-GCM container.');
        }
      } catch (err) {
        setImportError('Failed to parse file JSON structure.');
      }
    };
    reader.readAsText(file);
  };

  // Decrypt and Restore Profile
  const handleDecryptAndRestore = async () => {
    if (!importedFileContent || !importPassphrase) return;

    try {
      setImportError(null);
      const decrypted = await decryptData<{ variants: ResumeVariant[]; activeResume: ResumeData }>(
        importedFileContent,
        importPassphrase
      );

      if (decrypted.variants && Array.isArray(decrypted.variants)) {
        onRestoreEncryptedVariants(decrypted.variants);
        setImportSuccess(true);
        setTimeout(() => {
          setImportSuccess(false);
          onClose();
        }, 1500);
      } else {
        setImportError('Decrypted data missing valid resume variants structure.');
      }
    } catch (err: any) {
      setImportError('Decryption failed: Incorrect passphrase or corrupted payload.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-2xl w-full p-6 space-y-6 my-8">
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">Zero-Knowledge Security & Privacy Vault</h3>
              <p className="text-xs text-slate-500">
                AES-256-GCM Client-Side Encryption, PII Redaction & Zero-Trust Session Control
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

        {/* Section 1: Client-Side AES-256-GCM Encrypted Export */}
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-emerald-600" />
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                1. Export AES-256-GCM Encrypted Profile Backup (`.enc`)
              </h4>
            </div>
            <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded">
              Zero-Knowledge
            </span>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            Encrypt your resume branches on your local machine using PBKDF2 (100,000 rounds) and AES-256-GCM.
            Unencrypted data never leaves your browser.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-1">
            <div className="relative">
              <input
                type={showPassphrase ? 'text' : 'password'}
                value={passphrase}
                onChange={(e) => setPassphrase(e.target.value)}
                placeholder="Set Encryption Passphrase"
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
              <button
                type="button"
                onClick={() => setShowPassphrase(!showPassphrase)}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
              >
                {showPassphrase ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>

            <input
              type={showPassphrase ? 'text' : 'password'}
              value={confirmPassphrase}
              onChange={(e) => setConfirmPassphrase(e.target.value)}
              placeholder="Confirm Encryption Passphrase"
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
            />
          </div>

          <button
            onClick={handleExportEncryptedProfile}
            className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-2xs transition flex items-center justify-center gap-2 active:scale-98"
          >
            {exportSuccess ? (
              <>
                <Check className="w-4 h-4 text-amber-300" />
                <span>Encrypted Vault Backup Exported!</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>Export AES-256 Encrypted Profile (`.enc`)</span>
              </>
            )}
          </button>
        </div>

        {/* Section 2: Import & Decrypt Profile Backup */}
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
          <div className="flex items-center gap-2">
            <Unlock className="w-4 h-4 text-blue-600" />
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
              2. Restore Encrypted Profile Vault (`.enc`)
            </h4>
          </div>

          <div className="flex items-center gap-2">
            <label className="flex-1 px-3 py-2 text-xs border border-dashed border-slate-300 rounded-xl bg-white hover:bg-slate-100 cursor-pointer flex items-center justify-center gap-2 text-slate-600 transition">
              <Upload className="w-4 h-4 text-slate-400" />
              <span>{importedFileContent ? 'Encrypted File Selected' : 'Choose .enc File'}</span>
              <input type="file" accept=".enc,.json" onChange={handleFileUpload} className="hidden" />
            </label>

            {importedFileContent && (
              <input
                type="password"
                value={importPassphrase}
                onChange={(e) => setImportPassphrase(e.target.value)}
                placeholder="Enter Passphrase"
                className="w-48 px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
              />
            )}
          </div>

          {importedFileContent && (
            <button
              onClick={handleDecryptAndRestore}
              className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-2xs transition flex items-center justify-center gap-2"
            >
              {importSuccess ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Profile Decrypted & Restored!</span>
                </>
              ) : (
                <>
                  <Key className="w-4 h-4 text-amber-300" />
                  <span>Decrypt & Restore Profile</span>
                </>
              )}
            </button>
          )}

          {importError && (
            <p className="text-xs text-rose-600 font-medium flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              <span>{importError}</span>
            </p>
          )}
        </div>

        {/* Section 3: AI Privacy Proxy & PII Scrubbing Settings */}
        <div className="p-4 bg-slate-900 text-white rounded-xl space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-amber-400" />
              <h4 className="text-xs font-bold text-white uppercase tracking-wide">
                3. AI Privacy Proxy & PII Anonymization Engine
              </h4>
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <span className="text-[11px] text-slate-300 font-semibold">PII Redaction:</span>
              <input
                type="checkbox"
                checked={privacyConfig.enablePiiRedaction}
                onChange={(e) =>
                  onUpdatePrivacyConfig({ ...privacyConfig, enablePiiRedaction: e.target.checked })
                }
                className="w-4 h-4 rounded text-amber-500 focus:ring-amber-400"
              />
            </label>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            When enabled, sensitive identity markers (phone numbers, physical addresses, SSN, and exact compensation figures) are scrubbed before payload transmission to AI endpoints, enforcing zero-data retention.
          </p>

          <div className="p-2.5 bg-black/40 border border-slate-800 rounded-lg text-xs space-y-1">
            <span className="text-[10px] text-amber-400 uppercase font-bold tracking-wider">
              Live PII Diagnostic on Active Profile:
            </span>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {piiScanResult.redactedFields.length > 0 ? (
                piiScanResult.redactedFields.map((field, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-bold rounded"
                  >
                    Protected: {field}
                  </span>
                ))
              ) : (
                <span className="text-slate-400 text-[11px] italic">
                  No unredacted PII identity markers detected in contact fields.
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Section 4: Session Auto-Lock & Lock Trigger */}
        <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-xl">
          <div className="flex items-center gap-2.5">
            <Clock className="w-4 h-4 text-purple-600" />
            <div>
              <span className="text-xs font-bold text-slate-900 block">Session Auto-Lock Inactivity Timeout</span>
              <span className="text-[11px] text-slate-500">Auto-lock session after period of inactivity</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <select
              value={privacyConfig.autoLockMinutes}
              onChange={(e) =>
                onUpdatePrivacyConfig({ ...privacyConfig, autoLockMinutes: parseInt(e.target.value, 10) })
              }
              className="px-2.5 py-1 text-xs border border-slate-200 rounded-lg bg-white font-medium focus:ring-2 focus:ring-purple-500 focus:outline-hidden"
            >
              <option value={0}>Disabled</option>
              <option value={5}>5 Minutes</option>
              <option value={15}>15 Minutes</option>
              <option value={30}>30 Minutes</option>
            </select>

            <button
              onClick={() => {
                onLockSession();
                onClose();
              }}
              className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg transition flex items-center gap-1.5"
            >
              <Lock className="w-3.5 h-3.5 text-amber-400" />
              <span>Lock Vault Now</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
