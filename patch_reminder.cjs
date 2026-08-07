const fs = require('fs');
let code = fs.readFileSync('src/pages/MedicineReminders.tsx', 'utf8');

code = code.replace(
  'console.error("Error inserting reminder:", error);',
  'console.error("Error inserting reminder:", error);\n        alert("Error inserting reminder: " + (error?.message || JSON.stringify(error)));'
);

fs.writeFileSync('src/pages/MedicineReminders.tsx', code);
