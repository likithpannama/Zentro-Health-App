import React from 'react';
import { CliConfig } from '../types';
import { X, Sparkles, Sliders, Palette, Volume2, Search, Type, RotateCcw } from 'lucide-react';

interface SettingsDrawerProps {
  isOpen: boolean;
  config: CliConfig;
  onClose: () => void;
  onUpdateConfig: (newConfig: Partial<CliConfig>) => void;
}

export const SettingsDrawer: React.FC<SettingsDrawerProps> = ({
  isOpen,
  config,
  onClose,
  onUpdateConfig,
}) => {
  if (!isOpen) return null;

  const models = [
    { id: 'gemini-3.6-flash', name: 'Gemini 3.6 Flash', desc: 'Default ultra-fast reasoning model' },
    { id: 'gemini-3.1-pro-preview', name: 'Gemini 3.1 Pro Preview', desc: 'Advanced coding & complex reasoning' },
    { id: 'gemini-3.1-flash-lite', name: 'Gemini 3.1 Flash Lite', desc: 'Minimal latency basic queries' },
  ];

  const themes = [
    { id: 'dark', name: 'Modern Dark', bg: 'bg-[#F6F6F6] text-[#023246] border-[#D4D4CE]' },
    { id: 'matrix', name: 'Matrix Green', bg: 'bg-black text-[#287094] border-[#287094]' },
    { id: 'amber', name: 'Classic Amber', bg: 'bg-[#F6F6F6] text-amber-400 border-amber-800' },
    { id: 'nord', name: 'Nordic Cyan', bg: 'bg-slate-950 text-cyan-300 border-slate-700' },
    { id: 'cyberpunk', name: 'Cyberpunk', bg: 'bg-[#F6F6F6] text-pink-300 border-pink-800' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#F6F6F6]/80 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-md h-full flex flex-col border-l border-[#D4D4CE] bg-[#F6F6F6] text-[#023246] shadow-2xl overflow-y-auto font-mono">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#D4D4CE] px-5 py-4 bg-white/50">
          <div className="flex items-center gap-2.5">
            <Sliders className="h-5 w-5 text-[#287094]" />
            <h2 className="font-bold text-base text-[#023246]">CLI Playground Settings</h2>
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#D4D4CE] text-slate-600 hover:bg-[#F6F6F6] hover:text-zinc-200 transition-all duration-300 hover:scale-[1.02] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-5 space-y-6 flex-1">
          {/* Active Gemini Model */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-xs font-bold text-[#023246] uppercase tracking-wider">
              <Sparkles className="h-3.5 w-3.5 text-[#287094]" />
              <span>Active Gemini AI Model</span>
            </label>
            <div className="space-y-2">
              {models.map((m) => (
                <button
                  key={m.id}
                  onClick={() => onUpdateConfig({ model: m.id })}
                  className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer ${
                    config.model === m.id
                      ? 'border-[#287094] bg-[#287094]/10 text-[#023246]'
                      : 'border-[#D4D4CE] bg-white/60 text-slate-600 hover:border-zinc-700'
                  }`}
                >
                  <div className="font-bold text-xs text-zinc-200">{m.name}</div>
                  <div className="text-[11px] text-slate-600 mt-0.5">{m.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Search Grounding Toggle */}
          <div className="flex items-center justify-between p-3.5 rounded-xl border border-[#D4D4CE] bg-white/50">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2 font-bold text-xs text-zinc-200">
                <Search className="h-3.5 w-3.5 text-[#287094]" />
                <span>Google Search Grounding</span>
              </div>
              <p className="text-[11px] text-slate-600">
                Back prompts with live Google Search results
              </p>
            </div>
            <input
              type="checkbox"
              checked={config.useSearchGrounding}
              onChange={(e) => onUpdateConfig({ useSearchGrounding: e.target.checked })}
              className="h-4 w-4 rounded border-zinc-700 bg-[#F6F6F6] text-[#287094] focus:ring-indigo-500 cursor-pointer"
            />
          </div>

          {/* Temperature Slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-[#023246]">
              <span>Temperature (Creativity):</span>
              <span className="text-[#287094]">{config.temperature}</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={config.temperature}
              onChange={(e) => onUpdateConfig({ temperature: parseFloat(e.target.value) })}
              className="w-full accent-indigo-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-600">
              <span>0.0 (Deterministic)</span>
              <span>1.0 (Creative)</span>
            </div>
          </div>

          {/* System Instruction */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-[#023246]">
              System Instruction Persona
            </label>
            <textarea
              rows={3}
              value={config.systemInstruction}
              onChange={(e) => onUpdateConfig({ systemInstruction: e.target.value })}
              className="w-full rounded-xl border border-[#D4D4CE] bg-white p-3 text-xs text-zinc-200 focus:border-[#287094] focus:outline-none"
              placeholder="E.g. You are a senior Linux DevOps engineer..."
            />
          </div>

          {/* Theme Switcher */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-xs font-bold text-[#023246] uppercase tracking-wider">
              <Palette className="h-3.5 w-3.5 text-amber-400" />
              <span>Terminal Theme</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              {themes.map((t) => (
                <button
                  key={t.id}
                  onClick={() => onUpdateConfig({ theme: t.id as any })}
                  className={`p-2.5 rounded-lg border text-left font-mono text-xs font-semibold transition-all cursor-pointer ${t.bg} ${
                    config.theme === t.id ? 'ring-2 ring-indigo-500 ring-offset-2 ring-offset-zinc-950' : 'opacity-80 hover:opacity-100'
                  }`}
                >
                  {t.name}
                </button>
              ))}
            </div>
          </div>

          {/* Font Size Selector */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-xs font-bold text-[#023246]">
              <Type className="h-3.5 w-3.5 text-cyan-400" />
              <span>Font Size</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['sm', 'base', 'lg'] as const).map((size) => (
                <button
                  key={size}
                  onClick={() => onUpdateConfig({ fontSize: size })}
                  className={`py-1.5 rounded-lg border text-center font-mono text-xs uppercase font-medium cursor-pointer ${
                    config.fontSize === size
                      ? 'border-[#287094] bg-[#287094]/10 text-[#287094]'
                      : 'border-[#D4D4CE] bg-white text-slate-600 hover:bg-[#F6F6F6]'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Reset Defaults */}
          <button
            onClick={() =>
              onUpdateConfig({
                model: 'gemini-3.6-flash',
                temperature: 0.7,
                systemInstruction: 'You are a precise, helpful command-line interface assistant. Return clean, formatted responses with concise terminal friendly markdown styling.',
                useSearchGrounding: false,
                theme: 'dark',
                fontSize: 'base',
                soundEnabled: true,
              })
            }
            className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-[#D4D4CE] bg-white text-slate-600 hover:text-zinc-200 hover:bg-[#F6F6F6] transition-all duration-300 hover:scale-[1.02] text-xs font-medium cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Default Settings</span>
          </button>
        </div>

        {/* Footer */}
        <div className="border-t border-[#D4D4CE] p-4 bg-white/50">
          <button
            onClick={onClose}
            className="w-full py-2 rounded-xl bg-[#287094] hover:bg-[#023246] font-bold text-xs text-white transition-all duration-300 hover:scale-[1.02] cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
