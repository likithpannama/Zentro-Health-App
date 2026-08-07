import React, { useState } from 'react';
import { COMMAND_PRESETS } from '../data/cheatsheet';
import { Terminal, Play, Search, Code, Sliders, Sparkles } from 'lucide-react';

interface QuickCommandsProps {
  onRunCommand: (command: string) => void;
}

export const QuickCommands: React.FC<QuickCommandsProps> = ({ onRunCommand }) => {
  const [activeCategory, setActiveCategory] = useState<string>('All');

  const categories = ['All', 'Prompt', 'Search', 'Config', 'Code', 'General'];

  const filteredPresets = activeCategory === 'All'
    ? COMMAND_PRESETS
    : COMMAND_PRESETS.filter((p) => p.category === activeCategory);

  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case 'Prompt': return <Sparkles className="h-3.5 w-3.5 text-[#287094]" />;
      case 'Search': return <Search className="h-3.5 w-3.5 text-[#287094]" />;
      case 'Config': return <Sliders className="h-3.5 w-3.5 text-amber-400" />;
      case 'Code': return <Code className="h-3.5 w-3.5 text-purple-400" />;
      default: return <Terminal className="h-3.5 w-3.5 text-slate-600" />;
    }
  };

  return (
    <div className="rounded-xl border border-[#D4D4CE]/80 bg-[#F6F6F6] p-3.5 shadow-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[#023246]">
          <Terminal className="h-4 w-4 text-[#287094]" />
          <span>Quick Command Palette</span>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-2.5 py-1 rounded-md font-mono text-[11px] font-medium transition-all duration-150 cursor-pointer whitespace-nowrap ${
                activeCategory === cat
                  ? 'bg-[#287094] text-white shadow-lg'
                  : 'bg-white text-slate-600 hover:bg-[#F6F6F6] hover:text-zinc-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of Preset Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
        {filteredPresets.map((preset, idx) => (
          <button
            key={idx}
            onClick={() => onRunCommand(preset.command)}
            className="flex items-start justify-between gap-2 p-2.5 rounded-lg border border-[#D4D4CE]/80 bg-white/60 hover:bg-[#F6F6F6]/80 hover:border-[#287094]/40 transition-all duration-150 text-left group cursor-pointer"
          >
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-1.5 font-mono text-xs font-semibold text-zinc-200 group-hover:text-[#287094] transition-all duration-300 hover:scale-[1.02]">
                {getCategoryIcon(preset.category)}
                <span className="truncate">{preset.label}</span>
              </div>
              <p className="font-mono text-[11px] text-slate-600 truncate">
                {preset.command}
              </p>
            </div>
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-[#F6F6F6]/80 text-slate-600 group-hover:bg-[#023246] group-hover:text-white transition-all">
              <Play className="h-3 w-3 fill-current ml-0.5" />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
