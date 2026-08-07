const fs = require('fs');
let code = fs.readFileSync('src/pages/PrescriptionReader.tsx', 'utf8');

const newError = `
          {error && (
            <div className={\`w-full p-4 mt-2 text-sm rounded-lg border \${error.includes('Servers are busy') ? 'text-amber-700 bg-amber-50 dark:bg-amber-900/10 border-amber-200 dark:border-amber-900/50' : 'text-red-600 bg-red-50 dark:bg-red-900/10 dark:text-red-400 border-red-200 dark:border-red-900/50'}\`}>
              {error}
            </div>
          )}
`;
code = code.replace(/\{error && \([\s\S]*?\}\)/, newError.trim());
fs.writeFileSync('src/pages/PrescriptionReader.tsx', code);
