const fs = require('fs');
let code = fs.readFileSync('src/pages/PrescriptionReader.tsx', 'utf8');

code = code.replace(
  /\} catch \(err: any\) \{\n          console\.error\("Failed to process API response:", err\);\n          setError\("Servers are busy, please try again\."\);\n        \} finally/g,
  `} catch (err: any) {
          console.error("Failed to process API response:", err);
          setError(err.message || "Servers are busy, please try again.");
        } finally`
);

fs.writeFileSync('src/pages/PrescriptionReader.tsx', code);
