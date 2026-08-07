#!/bin/bash
find src -type f -name "*.tsx" | while read -r file; do
  sed -i -E 's/bg-indigo-[0-9]{2,3}/bg-[#F6F6F6]/g' "$file"
  sed -i -E 's/hover:bg-\[#287094\]/hover:bg-[#023246]/g' "$file"
  sed -i -E 's/bg-zinc-[0-9]{2,3}/bg-[#F6F6F6]/g' "$file"
  
  sed -i -E 's/text-\[#023246\]0/text-slate-600/g' "$file"
done
