const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

// 1. Better Base64
code = code.replace(
  'data: imageBase64,',
  'data: imageBase64.replace(/^data:image\\/\\w+;base64,/, ""), // Strip prefix if present'
);

// 2. Better parsing
code = code.replace(
  /if \(jsonString\.startsWith\("```json"\)\) \{[\s\S]*?jsonString = jsonString\.replace\(\/\^```\\n\?\/, ""\)\.replace\(\/\\n\?```\$\/, ""\);\n    \}/g,
  'jsonString = jsonString.replace(/```(?:json)?/gi, "").trim();'
);

fs.writeFileSync('server.ts', code);
