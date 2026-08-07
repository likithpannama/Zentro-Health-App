#!/bin/bash
find src -type f -name "*.tsx" | while read -r file; do
  # Remove all dark mode variants
  sed -i -E 's/dark:[a-zA-Z0-9/#\[\]\.-]+ *//g' "$file"

  # Primary & Secondary Accents
  sed -i -E 's/text-indigo-[3456]00/text-[#287094]/g' "$file"
  sed -i -E 's/bg-indigo-[456]00/bg-[#287094]/g' "$file"
  sed -i -E 's/border-indigo-[456]00/border-[#287094]/g' "$file"
  
  sed -i -E 's/hover:bg-indigo-[567]00/hover:bg-[#023246]/g' "$file"
  sed -i -E 's/hover:text-indigo-[567]00/hover:text-[#023246]/g' "$file"
  sed -i -E 's/hover:border-indigo-[567]00/hover:border-[#023246]/g' "$file"
  
  # Additional secondary accent instances
  sed -i -E 's/bg-indigo-700/bg-[#023246]/g' "$file"
  sed -i -E 's/text-indigo-700/text-[#023246]/g' "$file"
  
  # Backgrounds
  sed -i -E 's/bg-zinc-50/bg-[#F6F6F6]/g' "$file"
  sed -i -E 's/bg-zinc-950/bg-[#F6F6F6]/g' "$file"
  
  # Card Backgrounds
  sed -i -E 's/bg-zinc-900/bg-white/g' "$file"
  
  # Borders
  sed -i -E 's/border-zinc-200/border-[#D4D4CE]/g' "$file"
  sed -i -E 's/border-zinc-800/border-[#D4D4CE]/g' "$file"
  sed -i -E 's/border-zinc-300/border-[#D4D4CE]/g' "$file"

  # Text Colors
  sed -i -E 's/text-zinc-900/text-[#023246]/g' "$file"
  sed -i -E 's/text-zinc-800/text-[#023246]/g' "$file"
  sed -i -E 's/text-zinc-100/text-[#023246]/g' "$file"  # replacing old dark mode text
  sed -i -E 's/text-zinc-50/text-[#023246]/g' "$file"
  
  sed -i -E 's/text-zinc-500/text-slate-600/g' "$file"
  sed -i -E 's/text-zinc-400/text-slate-600/g' "$file"
  sed -i -E 's/text-zinc-600/text-slate-600/g' "$file"
done
