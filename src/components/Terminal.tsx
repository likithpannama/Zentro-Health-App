import React, { useRef, useEffect, useState } from 'react';
import { TerminalLine, CliConfig } from '../types';
import { TerminalLineComponent } from './TerminalLineComponent';
import { Loader2, CornerDownLeft, Sparkles } from 'lucide-react';

interface TerminalProps {
  lines: TerminalLine[];
  config: CliConfig;
  isLoading: boolean;
  onExecuteCommand: (command: string) => void;
}

export const Terminal: React.FC<TerminalProps> = ({
  lines,
  config,
  isLoading,
  onExecuteCommand,
}) => {
  const [inputVal, setInputVal] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState<number>(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const terminalEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on line changes
  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [lines, isLoading]);

  // Focus input when user clicks anywhere in the terminal body
  const handleTerminalClick = () => {
    inputRef.current?.focus();
  };

  // Keyboard navigation & Shortcuts
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (!inputVal.trim() || isLoading) return;

      const cmd = inputVal.trim();
      setHistory((prev) => [...prev, cmd]);
      setHistoryIdx(-1);
      setInputVal('');
      onExecuteCommand(cmd);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;
      const nextIdx = historyIdx === -1 ? history.length - 1 : Math.max(0, historyIdx - 1);
      setHistoryIdx(nextIdx);
      setInputVal(history[nextIdx] || '');
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx === -1) return;
      const nextIdx = historyIdx + 1;
      if (nextIdx >= history.length) {
        setHistoryIdx(-1);
        setInputVal('');
      } else {
        setHistoryIdx(nextIdx);
        setInputVal(history[nextIdx] || '');
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      // Tab Autocomplete
      const suggestions = ['gemini prompt', 'gemini search', 'gemini analyze', 'gemini config set --model', 'gemini models', 'gemini --help', 'clear', 'brew install gemini-cli'];
      const match = suggestions.find((s) => s.startsWith(inputVal));
      if (match) {
        setInputVal(match);
      }
    } else if (e.ctrlKey && e.key === 'l') {
      e.preventDefault();
      onExecuteCommand('clear');
    }
  };

  // Theme styles
  const getThemeClasses = () => {
    switch (config.theme) {
      case 'matrix':
        return 'bg-black text-[#287094] border-[#287094]/50 selection:bg-[#287094] selection:text-white';
      case 'amber':
        return 'bg-[#F6F6F6] text-amber-400 border-amber-900/50 selection:bg-amber-800 selection:text-white';
      case 'nord':
        return 'bg-slate-950 text-cyan-300 border-slate-800 selection:bg-cyan-900 selection:text-white';
      case 'cyberpunk':
        return 'bg-[#F6F6F6] text-pink-300 border-pink-900/40 selection:bg-pink-900 selection:text-white';
      default:
        return 'bg-[#F6F6F6] text-[#023246] border-[#D4D4CE] selection:bg-[#287094] selection:text-white';
    }
  };

  const getFontSizeClass = () => {
    switch (config.fontSize) {
      case 'sm': return 'text-xs';
      case 'lg': return 'text-base';
      default: return 'text-sm';
    }
  };

  return (
    <div
      onClick={handleTerminalClick}
      className={`flex flex-col flex-1 rounded-xl border shadow-2xl overflow-hidden cursor-text transition-all duration-300 hover:scale-[1.02] duration-200 ${getThemeClasses()}`}
    >
      {/* Terminal Titlebar */}
      <div className="flex items-center justify-between border-b border-[#D4D4CE]/80 bg-white/90 px-4 py-2.5 select-none">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5">
            <div className="h-3 w-3 rounded-full bg-red-500/80 hover:bg-red-500 transition-all duration-300 hover:scale-[1.02]"></div>
            <div className="h-3 w-3 rounded-full bg-amber-500/80 hover:bg-amber-500 transition-all duration-300 hover:scale-[1.02]"></div>
            <div className="h-3 w-3 rounded-full bg-[#287094]/80 hover:bg-[#023246] transition-all duration-300 hover:scale-[1.02]"></div>
          </div>
          <span className="ml-2 font-mono text-xs text-slate-600 font-medium">
            gemini-cli — bash — 80x24
          </span>
        </div>

        <div className="flex items-center gap-3 text-xs text-slate-600 font-mono">
          <span className="hidden sm:inline">Press Tab to Autocomplete</span>
          <span className="hidden sm:inline">·</span>
          <span>Ctrl+L to Clear</span>
        </div>
      </div>

      {/* Terminal Body */}
      <div className={`flex-1 overflow-y-auto p-4 space-y-3 font-mono ${getFontSizeClass()}`}>
        {lines.map((line) => (
          <TerminalLineComponent key={line.id} line={line} config={config} />
        ))}

        {/* Loading Indicator */}
        {isLoading && (
          <div className="flex items-center gap-2 text-[#287094] py-2 font-mono animate-pulse">
            <Loader2 className="h-4 w-4 animate-spin text-[#287094]" />
            <Sparkles className="h-3.5 w-3.5 text-purple-400" />
            <span>Gemini AI is generating response...</span>
          </div>
        )}

        {/* Active Command Input Line */}
        <div className="flex items-center gap-2 pt-1">
          <span className="font-bold select-none text-[#287094]">$</span>
          <input
            ref={inputRef}
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isLoading}
            placeholder={isLoading ? 'Executing command...' : 'Type gemini prompt "..." or brew install...'}
            className="flex-1 bg-transparent border-none outline-none font-mono text-[#023246] placeholder:text-slate-600 focus:ring-0"
            autoFocus
            spellCheck={false}
            autoComplete="off"
          />
          <button
            onClick={() => {
              if (inputVal.trim() && !isLoading) {
                onExecuteCommand(inputVal.trim());
                setInputVal('');
              }
            }}
            disabled={!inputVal.trim() || isLoading}
            className="flex items-center justify-center p-1.5 rounded text-slate-600 hover:text-[#287094] disabled:opacity-30 disabled:hover:text-slate-600 transition-all duration-300 hover:scale-[1.02] cursor-pointer"
            title="Execute (Enter)"
          >
            <CornerDownLeft className="h-4 w-4" />
          </button>
        </div>

        <div ref={terminalEndRef} />
      </div>
    </div>
  );
};
