import React from 'react';
import { TerminalLine, CliConfig } from '../types';
import { Clock, ExternalLink, Copy, Check } from 'lucide-react';

interface TerminalLineProps {
  line: TerminalLine;
  config: CliConfig;
}

export const TerminalLineComponent: React.FC<TerminalLineProps> = ({ line, config }) => {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Theme text color helpers
  const getPromptColor = () => {
    switch (config.theme) {
      case 'matrix': return 'text-[#287094]';
      case 'amber': return 'text-amber-400';
      case 'nord': return 'text-cyan-400';
      case 'cyberpunk': return 'text-pink-400';
      default: return 'text-[#287094]';
    }
  };

  const renderContent = () => {
    switch (line.type) {
      case 'input':
        return (
          <div className="flex items-start gap-2 group py-1">
            <span className={`font-bold select-none ${getPromptColor()}`}>$</span>
            <span className="font-semibold text-[#023246] break-all">{line.content}</span>
            <button
              onClick={() => handleCopy(line.content)}
              className="opacity-0 group-hover:opacity-100 transition-opacity ml-auto text-slate-600 hover:text-[#023246] p-0.5 rounded cursor-pointer"
              title="Copy Command"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[#287094]" /> : <Copy className="h-3.5 w-3.5" />}
            </button>
          </div>
        );

      case 'success':
        return (
          <div className="rounded-md border border-[#287094]/40 bg-[#287094]/20 p-3 font-mono text-[#287094] my-1.5 whitespace-pre-wrap leading-relaxed shadow-lg">
            {line.content}
          </div>
        );

      case 'error':
        return (
          <div className="rounded-md border border-red-800/40 bg-red-950/20 p-3 font-mono text-red-300 my-1.5 whitespace-pre-wrap leading-relaxed">
            {line.content}
          </div>
        );

      case 'info':
      case 'system':
        return (
          <div className="font-mono text-slate-600 my-1 whitespace-pre-wrap leading-relaxed text-sm">
            {line.content}
          </div>
        );

      case 'json':
        return (
          <div className="relative group my-2 rounded-lg border border-[#D4D4CE] bg-[#F6F6F6]/90 p-3 font-mono text-xs text-amber-300 overflow-x-auto">
            <button
              onClick={() => handleCopy(line.content)}
              className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity text-slate-600 hover:text-zinc-200 bg-[#F6F6F6]/80 p-1 rounded cursor-pointer"
              title="Copy JSON"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[#287094]" /> : <Copy className="h-3.5 w-3.5" />}
            </button>
            <pre>{line.content}</pre>
          </div>
        );

      case 'markdown':
      case 'output':
      default:
        return (
          <div className="space-y-2 py-1 font-mono text-zinc-200 leading-relaxed text-sm overflow-x-auto">
            {/* Simple Markdown Formatter */}
            <FormattedMarkdown text={line.content} onCopy={handleCopy} />

            {/* Grounding Attribution Sources */}
            {line.groundingSources && line.groundingSources.length > 0 && (
              <div className="mt-3 pt-2 border-t border-[#D4D4CE]/60 font-sans text-xs">
                <span className="font-semibold text-slate-600 mb-1 block">
                  Grounding Sources (Google Search):
                </span>
                <div className="flex flex-wrap gap-2">
                  {line.groundingSources.map((source, idx) => (
                    <a
                      key={idx}
                      href={source.uri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded bg-white border border-[#D4D4CE] px-2 py-1 text-xs text-[#287094] hover:text-[#287094] hover:border-[#287094]/40 transition-all duration-300 hover:scale-[1.02]"
                    >
                      <ExternalLink className="h-3 w-3" />
                      <span className="truncate max-w-[200px]">{source.title || source.uri}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Execution Metadata Footer */}
            {line.executionTimeMs !== undefined && (
              <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-600 font-mono">
                <Clock className="h-3 w-3" />
                <span>Execution time: {line.executionTimeMs}ms</span>
              </div>
            )}
          </div>
        );
    }
  };

  return <div className="font-mono">{renderContent()}</div>;
};

// Component to render code snippets & basic markdown nicely
const FormattedMarkdown: React.FC<{ text: string; onCopy: (text: string) => void }> = ({ text, onCopy }) => {
  const codeBlockRegex = /```([a-zA-Z0-9]*)\n([\s\S]*?)```/g;
  const parts = [];
  let lastIndex = 0;
  let match;

  while ((match = codeBlockRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ type: 'text', content: text.substring(lastIndex, match.index) });
    }
    parts.push({
      type: 'code',
      lang: match[1] || 'bash',
      content: match[2].trim(),
    });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    parts.push({ type: 'text', content: text.substring(lastIndex) });
  }

  return (
    <div className="space-y-2">
      {parts.map((part, index) => {
        if (part.type === 'code') {
          return (
            <div key={index} className="relative group my-2 rounded-lg border border-[#D4D4CE] bg-[#F6F6F6] p-3 font-mono text-xs text-[#287094] overflow-x-auto shadow-inner">
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#D4D4CE]/80 text-slate-600 text-[11px]">
                <span className="uppercase font-bold tracking-wider">{part.lang}</span>
                <button
                  onClick={() => onCopy(part.content)}
                  className="flex items-center gap-1 opacity-70 group-hover:opacity-100 transition-opacity text-slate-600 hover:text-zinc-200 cursor-pointer"
                >
                  <Copy className="h-3 w-3" />
                  <span>Copy</span>
                </button>
              </div>
              <pre className="whitespace-pre-wrap">{part.content}</pre>
            </div>
          );
        }

        return (
          <div key={index} className="whitespace-pre-wrap break-words leading-relaxed text-[#023246]">
            {part.content}
          </div>
        );
      })}
    </div>
  );
};
