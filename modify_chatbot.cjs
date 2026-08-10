const fs = require('fs');
let code = fs.readFileSync('src/pages/MedicalChatbot.tsx', 'utf-8');

code = code.replace('recognition.interimResults = false;', 'recognition.interimResults = true;');

code = code.replace(`
      recognition.onresult = (event: any) => {
        const text = event.results[0][0].transcript;
        setInput(text);
        setIsListening(false);
      };`, `
      recognition.onresult = (event: any) => {
        let finalTranscript = '';
        let interimTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }
        setInput(prev => {
          const base = prev.replace(/\\s*\\(listening...\\)$/, '');
          if (finalTranscript) return base + (base ? ' ' : '') + finalTranscript;
          return base + (base ? ' ' : '') + interimTranscript + ' (listening...)';
        });
        
        if (finalTranscript) {
          setIsListening(false);
        }
      };`);

fs.writeFileSync('src/pages/MedicalChatbot.tsx', code);
