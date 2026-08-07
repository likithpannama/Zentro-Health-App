import React, { useState } from 'react';
import { INSTALLATION_METHODS } from '../data/cheatsheet';
import { X, Copy, Check, Terminal, ShieldCheck, Key, Zap } from 'lucide-react';

interface CheatsheetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRunInTerminal: (command: string) => void;
}

export const CheatsheetModal: React.FC<CheatsheetModalProps> = ({
  isOpen,
  onClose,
  onRunInTerminal,
}) => {
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  if (!isOpen) return null;

  const handleCopy = (cmd: string, idx: number) => {
    navigator.clipboard.writeText(cmd);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#F6F6F6]/90 p-4 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl border border-[#D4D4CE] bg-[#F6F6F6] shadow-2xl text-[#023246] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#D4D4CE] px-6 py-4 bg-white/50">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#287094]/10 border border-[#287094]/30 text-[#287094]">
              <Terminal className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-mono text-base font-bold text-[#023246]">
                Gemini CLI Installation & Setup
              </h2>
              <p className="font-mono text-xs text-slate-600">
                Install gemini-cli locally on macOS, Linux, or Windows
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#D4D4CE] text-slate-600 hover:bg-[#F6F6F6] hover:text-zinc-200 transition-all duration-300 hover:scale-[1.02] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 font-mono">
          {/* Environment Variable Setup Banner */}
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 space-y-2">
            <div className="flex items-center gap-2 font-bold text-amber-300 text-sm">
              <Key className="h-4 w-4 text-amber-400" />
              <span>Step 1: Set Google Gemini API Key</span>
            </div>
            <p className="text-xs text-amber-200/80 leading-relaxed">
              Before running CLI prompts locally, export your Gemini API key in your terminal shell profile (<code className="bg-amber-950/60 px-1 py-0.5 rounded text-amber-300">~/.zshrc</code> or <code className="bg-amber-950/60 px-1 py-0.5 rounded text-amber-300">~/.bashrc</code>):
            </p>
            <div className="relative group rounded-lg bg-[#F6F6F6] border border-amber-500/20 p-2.5 text-xs text-amber-400 font-mono">
              <code>export GEMINI_API_KEY="your_api_key_here"</code>
            </div>
          </div>

          {/* Installation Methods List */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 font-bold text-sm text-zinc-200 border-b border-[#D4D4CE]/80 pb-2">
              <Zap className="h-4 w-4 text-[#287094]" />
              <span>Step 2: Choose Installation Method</span>
            </div>

            <div className="space-y-3">
              {INSTALLATION_METHODS.map((method, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-[#D4D4CE] bg-white/60 p-4 space-y-2 hover:border-zinc-700 transition-all duration-300 hover:scale-[1.02]"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-[#287094]">
                      {method.platform}
                    </span>
                    <span className="text-[11px] text-slate-600">
                      {method.description}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 rounded-lg bg-[#F6F6F6] border border-[#D4D4CE] p-2.5 text-xs font-mono text-[#287094]">
                    <code className="truncate">{method.command}</code>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => handleCopy(method.command, idx)}
                        className="flex items-center gap-1 px-2 py-1 rounded bg-[#F6F6F6] text-[#023246] hover:bg-[#F6F6F6] text-[11px] transition-all duration-300 hover:scale-[1.02] cursor-pointer"
                        title="Copy command"
                      >
                        {copiedIdx === idx ? (
                          <>
                            <Check className="h-3 w-3 text-[#287094]" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>

                      <button
                        onClick={() => {
                          onRunInTerminal(method.command);
                          onClose();
                        }}
                        className="px-2 py-1 rounded bg-[#287094] text-white hover:bg-[#023246] text-[11px] font-medium transition-all duration-300 hover:scale-[1.02] cursor-pointer"
                      >
                        Test Here
                      </button>
                    </div>
                  </div>

                  {method.notes && (
                    <p className="text-[11px] text-slate-600">
                      Note: {method.notes}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Quick Help Summary */}
          <div className="rounded-xl border border-[#D4D4CE] bg-white/30 p-4 space-y-2">
            <div className="flex items-center gap-2 font-bold text-xs text-[#023246]">
              <ShieldCheck className="h-4 w-4 text-[#287094]" />
              <span>Verified Package Integrity</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Official Google AI Studio releases are cryptographically signed. In this web playground, commands run against live Gemini 3.6 Flash / 3.1 Pro models on server-side isolated environment.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-[#D4D4CE] px-6 py-3 bg-white/50 flex items-center justify-between font-mono text-xs">
          <span className="text-slate-600">Gemini CLI v1.0.0 Manual</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-[#F6F6F6] text-zinc-200 hover:bg-[#F6F6F6] font-medium transition-all duration-300 hover:scale-[1.02] cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
