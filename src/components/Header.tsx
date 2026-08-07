import React from 'react';
import { Terminal, HelpCircle, Settings, Trash2, Download, Volume2, VolumeX, Sparkles, CheckCircle2 } from 'lucide-react';
import { CliConfig } from '../types';

interface HeaderProps {
  config: CliConfig;
  onUpdateConfig: (newConfig: Partial<CliConfig>) => void;
  onOpenCheatsheet: () => void;
  onOpenSettings: () => void;
  onClearTerminal: () => void;
  onExportLogs: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  config,
  onUpdateConfig,
  onOpenCheatsheet,
  onOpenSettings,
  onClearTerminal,
  onExportLogs
}) => {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D4D4CE] bg-[#F6F6F6] px-4 py-3 text-[#023246] shadow-lg">
      {/* Brand & Status */}
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 p-0.5 shadow-lg shadow-indigo-500/20">
          <div className="flex h-full w-full items-center justify-center rounded-[7px] bg-[#F6F6F6]">
            <Terminal className="h-5 w-5 text-[#287094]" />
          </div>
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-mono text-base font-bold tracking-tight text-[#023246]">
              gemini-cli
            </h1>
            <span className="inline-flex items-center gap-1 rounded-md bg-[#287094]/80 px-2 py-0.5 font-mono text-[11px] font-medium text-[#287094] border border-[#287094]/50">
              <span className="h-1.5 w-1.5 rounded-full bg-[#287094] animate-pulse"></span>
              v1.0.0
            </span>
          </div>
          <p className="font-mono text-xs text-slate-600">
            Google AI Studio Terminal & Playground
          </p>
        </div>
      </div>

      {/* Model & Config Badges */}
      <div className="hidden md:flex items-center gap-2 font-mono text-xs">
        <div className="flex items-center gap-1.5 rounded-lg border border-[#D4D4CE] bg-white/80 px-2.5 py-1 text-[#023246]">
          <Sparkles className="h-3.5 w-3.5 text-[#287094]" />
          <span className="text-slate-600">Model:</span>
          <span className="font-medium text-[#287094]">{config.model}</span>
        </div>

        {config.useSearchGrounding && (
          <div className="flex items-center gap-1.5 rounded-lg border border-[#287094]/40 bg-[#287094]/40 px-2.5 py-1 text-[#287094]">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Search Grounded</span>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2">
        <button
          onClick={onOpenCheatsheet}
          className="flex items-center gap-1.5 rounded-lg border border-[#287094]/30 bg-[#287094]/10 px-3 py-1.5 font-mono text-xs font-medium text-[#287094] hover:bg-[#023246]/20 transition-all duration-150 active:scale-95 cursor-pointer"
          title="Homebrew & CLI Docs"
        >
          <HelpCircle className="h-3.5 w-3.5 text-[#287094]" />
          <span>brew install</span>
        </button>

        <button
          onClick={() => onUpdateConfig({ soundEnabled: !config.soundEnabled })}
          className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-all duration-150 cursor-pointer ${
            config.soundEnabled
              ? 'border-zinc-700 bg-[#F6F6F6] text-zinc-200 hover:bg-[#F6F6F6]'
              : 'border-[#D4D4CE] bg-white/50 text-slate-600 hover:bg-[#F6F6F6]/50'
          }`}
          title={config.soundEnabled ? 'Mute Keypress Sound' : 'Enable Keypress Sound'}
        >
          {config.soundEnabled ? (
            <Volume2 className="h-4 w-4" />
          ) : (
            <VolumeX className="h-4 w-4" />
          )}
        </button>

        <button
          onClick={onExportLogs}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#D4D4CE] bg-white text-slate-600 hover:bg-[#F6F6F6] hover:text-zinc-200 transition-all duration-150 cursor-pointer"
          title="Export Terminal Session Logs"
        >
          <Download className="h-4 w-4" />
        </button>

        <button
          onClick={onClearTerminal}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#D4D4CE] bg-white text-slate-600 hover:bg-red-950/50 hover:border-red-800/50 hover:text-red-400 transition-all duration-150 cursor-pointer"
          title="Clear Terminal (Ctrl + L)"
        >
          <Trash2 className="h-4 w-4" />
        </button>

        <button
          onClick={onOpenSettings}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#D4D4CE] bg-white text-slate-600 hover:bg-[#F6F6F6] hover:text-zinc-200 transition-all duration-150 cursor-pointer"
          title="CLI Settings & Themes"
        >
          <Settings className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
};
