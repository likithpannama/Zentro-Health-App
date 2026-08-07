export type LineType = 
  | 'input' 
  | 'output' 
  | 'system' 
  | 'error' 
  | 'success' 
  | 'info' 
  | 'json' 
  | 'markdown'
  | 'table';

export interface TerminalLine {
  id: string;
  type: LineType;
  content: string;
  timestamp: string;
  command?: string;
  executionTimeMs?: number;
  groundingSources?: Array<{ title?: string; uri?: string }>;
}

export interface CliConfig {
  model: string;
  temperature: number;
  systemInstruction: string;
  useSearchGrounding: boolean;
  theme: 'dark' | 'matrix' | 'amber' | 'nord' | 'cyberpunk';
  fontSize: 'sm' | 'base' | 'lg';
  soundEnabled: boolean;
}

export interface CommandPreset {
  label: string;
  command: string;
  description: string;
  category: 'General' | 'Prompt' | 'Search' | 'Config' | 'Code';
}

export interface InstallationMethod {
  platform: string;
  command: string;
  description: string;
  notes?: string;
}
