const fs = require('fs');
let code = fs.readFileSync('src/pages/PrescriptionReader.tsx', 'utf8');

code = code.replace(
  "const base64String = (reader.result as string).split(',')[1];",
  `let base64String = reader.result as string;
          if (base64String.includes(',')) {
            base64String = base64String.split(',')[1];
          }`
);

code = code.replace(
  "const data = await response.json();",
  `if (!response.ok) {
            const errText = await response.text();
            console.error("Server returned an error:", response.status, errText);
            throw new Error(\`Server returned \${response.status}\`);
          }
          const data = await response.json();`
);

fs.writeFileSync('src/pages/PrescriptionReader.tsx', code);
