const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const retryFunc = `
async function generateContentWithRetry(ai, params, retries = 3) {
  let attempt = 0;
  while (attempt < retries) {
    try {
      return await ai.models.generateContent(params);
    } catch (error) {
      attempt++;
      if (attempt >= retries || !error.status || (error.status !== 503 && error.status !== 429)) {
        throw error;
      }
      const delay = Math.pow(2, attempt) * 1000 + Math.random() * 1000;
      console.log(\`Gemini API error (\${error.status}). Retrying in \${Math.round(delay)}ms... (Attempt \${attempt} of \${retries})\`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
}
`;

code = code.replace('// Health Check API', retryFunc + '\n// Health Check API');
code = code.replace(/await ai\.models\.generateContent\(/g, 'await generateContentWithRetry(ai, ');

fs.writeFileSync('server.ts', code);
