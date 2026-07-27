import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Volume2, Sparkles, Wand2, X, Loader2, CheckCircle2, AlertCircle, ArrowRight, Play, RotateCcw } from 'lucide-react';
import { ResumeData } from '../types';

interface VoiceCommandModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentResume: ResumeData;
  onApplyVoiceEdit: (updatedResume: ResumeData, explanation: string) => void;
}

const VOICE_EXAMPLES = [
  'Add React, TypeScript, and Tailwind CSS to my technical skills',
  'Change my job title to Senior Product Manager and location to San Francisco, CA',
  'Rewrite my summary to highlight team leadership and cross-functional collaboration',
  'Add work experience as Senior Engineer at Stripe from Jan 2022 to Present',
  'Add AWS Certified Solutions Architect to my certifications',
];

export const VoiceCommandModal: React.FC<VoiceCommandModalProps> = ({
  isOpen,
  onClose,
  currentResume,
  onApplyVoiceEdit,
}) => {
  const [isListening, setIsListening] = useState<boolean>(false);
  const [transcript, setTranscript] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusText, setStatusText] = useState<string>('Click microphone or pick an example command');

  const recognitionRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  function stopListening() {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
      recognitionRef.current = null;
    }

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch (e) {}
    }

    setIsListening(false);
  }

  async function fallbackMediaRecorder() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setIsListening(true);
      setStatusText('Recording audio... Speak your request, then click stop.');
    } catch (err: any) {
      console.error('Media recorder error:', err);
      setErrorMessage('Microphone access is unavailable. You can type your command directly below.');
      setIsListening(false);
    }
  }

  function startListening() {
    setErrorMessage(null);
    setTranscript('');
    setStatusText('Listening... Speak your resume command now.');

    const SpeechRecognition = typeof window !== 'undefined' ? ((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition) : null;

    if (SpeechRecognition) {
      try {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onresult = (event: any) => {
          let currentTranscript = '';
          for (let i = 0; i < event.results.length; i++) {
            currentTranscript += event.results[i][0].transcript;
          }
          setTranscript(currentTranscript);
        };

        recognition.onerror = (event: any) => {
          console.warn('Speech recognition error:', event.error);
          if (event.error === 'not-allowed') {
            setErrorMessage('Microphone access was denied. Please allow microphone permissions or type your command.');
            stopListening();
          }
        };

        recognition.onend = () => {
          setIsListening(false);
          setStatusText('Listening paused. Review command and click process.');
        };

        recognitionRef.current = recognition;
        recognition.start();
        setIsListening(true);
      } catch (e) {
        console.error('Speech recognition start failed:', e);
        fallbackMediaRecorder();
      }
    } else {
      fallbackMediaRecorder();
    }
  }

  useEffect(() => {
    if (!isOpen) {
      stopListening();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleProcessCommand = async (commandToRun?: string) => {
    stopListening();
    const finalCommand = commandToRun || transcript;

    if (!finalCommand.trim() && audioChunksRef.current.length === 0) {
      setErrorMessage('Please speak or type a command first.');
      return;
    }

    setIsProcessing(true);
    setErrorMessage(null);
    setStatusText('Processing voice command with Gemini AI...');

    try {
      let payload: any = {
        resume: currentResume,
        voiceCommand: finalCommand.trim(),
      };

      if (!finalCommand.trim() && audioChunksRef.current.length > 0) {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        const base64Data = await new Promise<string>((resolve) => {
          reader.onloadend = () => {
            const result = reader.result as string;
            resolve(result.split(',')[1]);
          };
          reader.readAsDataURL(audioBlob);
        });

        payload.audioBase64 = base64Data;
        payload.mimeType = 'audio/webm';
      }

      const res = await fetch('/api/voice-command-resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (data.success && data.updatedResume) {
        onApplyVoiceEdit(data.updatedResume, data.explanation || 'Voice command processed successfully.');
        setIsProcessing(false);
        onClose();
      } else {
        setErrorMessage(data.error || 'Failed to process voice command.');
        setIsProcessing(false);
      }
    } catch (err: any) {
      console.error('Voice command error:', err);
      setErrorMessage(err.message || 'Error executing voice command.');
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto animate-fadeIn">
      <div className="relative w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-[#E5E5E1] overflow-hidden my-8">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-6 relative">
          <button
            onClick={onClose}
            disabled={isProcessing}
            className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-full transition"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 text-indigo-400 text-xs font-bold tracking-wider uppercase mb-1">
            <Mic className="w-4 h-4 text-indigo-400 animate-pulse" />
            <span>AI Voice Command Assistant</span>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
            Speak to Edit Your Resume
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-md">
            Speak naturally or type a directive. Gemini AI will understand your intent and update your resume instantly.
          </p>
        </div>

        {/* Body Content */}
        <div className="p-6 space-y-6">
          {errorMessage && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Interactive Microphone Visualization Button */}
          <div className="flex flex-col items-center justify-center py-4 bg-slate-50 border border-slate-200/80 rounded-2xl relative overflow-hidden">
            {isListening && (
              <div className="absolute inset-0 bg-indigo-500/5 animate-pulse flex items-center justify-center">
                <div className="w-40 h-40 rounded-full bg-indigo-500/10 animate-ping" />
              </div>
            )}

            <button
              onClick={isListening ? stopListening : startListening}
              disabled={isProcessing}
              className={`relative z-10 w-20 h-20 rounded-full flex items-center justify-center shadow-lg transition-all transform active:scale-95 ${
                isListening
                  ? 'bg-rose-600 hover:bg-rose-700 text-white ring-8 ring-rose-200 animate-bounce'
                  : 'bg-indigo-600 hover:bg-indigo-700 text-white ring-4 ring-indigo-100 hover:ring-indigo-200'
              }`}
            >
              {isListening ? (
                <MicOff className="w-8 h-8" />
              ) : (
                <Mic className="w-8 h-8" />
              )}
            </button>

            <span className="mt-3 text-xs font-bold text-slate-800 flex items-center gap-1.5 z-10">
              {isListening ? (
                <span className="text-rose-600 animate-pulse flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-rose-600 animate-ping" />
                  Recording Audio... Click to Stop
                </span>
              ) : (
                <span className="text-slate-600">Click Microphone to Start Listening</span>
              )}
            </span>

            <span className="text-[11px] text-slate-400 mt-0.5 z-10">{statusText}</span>
          </div>

          {/* Real-time Voice Transcript Box */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center justify-between">
              <span>Spoken Command / Text Input</span>
              {transcript && (
                <button
                  onClick={() => setTranscript('')}
                  className="text-[11px] text-slate-400 hover:text-slate-600 normal-case"
                >
                  Clear transcript
                </button>
              )}
            </label>

            <textarea
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder='e.g., "Add Docker, GraphQL, and AWS to my technical skills section..."'
              rows={3}
              className="w-full p-3.5 bg-slate-50 border border-slate-300 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 rounded-xl text-xs font-medium text-slate-900 transition outline-none"
            />
          </div>

          {/* Example Commands */}
          <div>
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-2">
              Try Spoken Command Examples:
            </span>
            <div className="space-y-1.5">
              {VOICE_EXAMPLES.map((ex, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setTranscript(ex);
                    handleProcessCommand(ex);
                  }}
                  disabled={isProcessing}
                  className="w-full text-left p-2.5 rounded-xl bg-slate-50 hover:bg-indigo-50/80 border border-slate-200 hover:border-indigo-200 text-xs text-slate-800 transition flex items-center justify-between group"
                >
                  <span className="font-medium group-hover:text-indigo-900">"{ex}"</span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-600 shrink-0 ml-2" />
                </button>
              ))}
            </div>
          </div>

          {/* Action Footer */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-200">
            <button
              onClick={onClose}
              disabled={isProcessing}
              className="px-4 py-2.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition"
            >
              Cancel
            </button>

            <button
              onClick={() => handleProcessCommand()}
              disabled={isProcessing || (!transcript.trim() && audioChunksRef.current.length === 0)}
              className="flex items-center gap-2 px-6 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 active:scale-95 rounded-xl shadow-md transition disabled:opacity-50"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>Applying Edits with Gemini...</span>
                </>
              ) : (
                <>
                  <Wand2 className="w-4 h-4 text-indigo-200" />
                  <span>Execute Voice Command</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
