const fs = require('fs');
let code = fs.readFileSync('src/pages/AppointmentBooking.tsx', 'utf-8');

code = code.replace(
  'reviewSnippet: string;\n}',
  'reviewSnippet: string;\n  isBooked?: boolean;\n}'
);

const sarmaOld = '    reviewSnippet: "Best joint replacement surgeon in the city."\n  },';
const sarmaNew = '    reviewSnippet: "Best joint replacement surgeon in the city.",\n    isBooked: true\n  },';
code = code.replace(sarmaOld, sarmaNew);

const manojOld = '    reviewSnippet: "Top tier cardiologist with decades of experience."\n  },';
const manojNew = '    reviewSnippet: "Top tier cardiologist with decades of experience.",\n    isBooked: true\n  },';
code = code.replace(manojOld, manojNew);

fs.writeFileSync('src/pages/AppointmentBooking.tsx', code);
