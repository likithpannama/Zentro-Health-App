import { CommandPreset, InstallationMethod } from '../types';

export const INSTALLATION_METHODS: InstallationMethod[] = [
  {
    platform: 'macOS (Homebrew)',
    command: 'brew install gemini-cli',
    description: 'Install via Homebrew package manager on macOS or Linux.',
    notes: 'Recommended for macOS users. Automatically handles dependencies.'
  },
  {
    platform: 'npm (Node.js)',
    command: 'npm install -g @google/gemini-cli',
    description: 'Global installation using npm / npx.',
    notes: 'Requires Node.js 18+ installed on your system.'
  },
  {
    platform: 'Python (pip)',
    command: 'pip install gemini-cli-tool',
    description: 'Python package installation via PyPI.',
    notes: 'Works across Linux, macOS, and Windows with Python 3.9+.'
  },
  {
    platform: 'cURL / Shell Script',
    command: 'curl -sSL https://gemini.google.dev/cli/install.sh | bash',
    description: 'Direct binary download script for Linux & macOS.',
    notes: 'Installs binary straight to /usr/local/bin.'
  }
];

export const COMMAND_PRESETS: CommandPreset[] = [
  {
    label: 'Run Prompt',
    command: 'gemini prompt "Explain quantum computing in 3 bullet points"',
    description: 'Execute a direct prompt using default Gemini model',
    category: 'Prompt'
  },
  {
    label: 'Search Grounding',
    command: 'gemini search "What are the latest breakthroughs in fusion energy in 2026?"',
    description: 'Run prompt backed by live Google Search grounding',
    category: 'Search'
  },
  {
    label: 'Set Pro Model',
    command: 'gemini config set --model gemini-3.1-pro-preview',
    description: 'Switch active model to Gemini 3.1 Pro Preview',
    category: 'Config'
  },
  {
    label: 'Code Review',
    command: 'gemini analyze "function fibonacci(n) { return n <= 1 ? n : fibonacci(n-1) + fibonacci(n-2); }"',
    description: 'Analyze code snippet for performance and optimizations',
    category: 'Code'
  },
  {
    label: 'System Persona',
    command: 'gemini system set "You are a concise Linux CLI expert"',
    description: 'Set custom system instruction persona',
    category: 'Config'
  },
  {
    label: 'List Models',
    command: 'gemini models',
    description: 'Show supported Gemini AI models and aliases',
    category: 'General'
  },
  {
    label: 'CLI Help',
    command: 'gemini --help',
    description: 'Display complete command reference & flags',
    category: 'General'
  }
];
