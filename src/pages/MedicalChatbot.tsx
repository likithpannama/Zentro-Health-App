import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, Mic, Volume2, Loader2, Globe } from 'lucide-react';
import { useLanguage, LANGUAGES } from '../contexts/LanguageContext';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  summary?: string;
  precautions?: string[];
}

export const MedicalChatbot = () => {
  const { language, setLanguage, t } = useLanguage();
  const [messages, setMessages] = useState<ChatMessage[]>([{
    id: 'initial',
    role: 'assistant',
    content: 'Hello! I am Zentro AI. How can I help you today? Please select your preferred language above.',
  }]);
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const toggleListen = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in this browser.");
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      const currentLang = LANGUAGES.find(l => l.id === language)?.code || 'en-US';
      recognition.lang = currentLang;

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
          const base = prev.replace(/\s*\(listening...\)$/, '');
          if (finalTranscript) return base + (base ? ' ' : '') + finalTranscript;
          return base + (base ? ' ' : '') + interimTranscript + ' (listening...)';
        });
        
        if (finalTranscript) {
          setIsListening(false);
        }
      };

      recognition.onerror = (event: any) => {
        if (event.error === 'not-allowed') {
          alert("Microphone access was denied. Please allow microphone access to use voice typing.");
        }
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
      setIsListening(true);
    } catch (error) {
      console.error("Speech recognition error:", error);
      alert("Microphone access was denied or an error occurred.");
      setIsListening(false);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isProcessing) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim()
    };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsProcessing(true);

    try {
      const response = await fetch('/api/medical-chatbot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMessage.content, targetLanguage: language }),
      });

      if (!response.ok) throw new Error('Failed to process message');
      
      const data = await response.json();
      
      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.translatedAnswer,
        summary: data.quickSummary,
        precautions: data.precautions
      };
      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error(error);
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Servers are busy, please try again.',
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSpeak = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      const currentLangCode = LANGUAGES.find(l => l.id === language)?.code || 'en-US';
      utterance.lang = currentLangCode;
      window.speechSynthesis.speak(utterance);
    }
  };

  const quickSuggestions = [
    "What time should I take my medicine?",
    "What precautions should I take?",
    "Explain this medical term"
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] bg-white dark:bg-white rounded-2xl border border-[#D4D4CE] dark:border-[#D4D4CE] overflow-hidden shadow-lg">
      {/* Header */}
      <div className="p-4 border-b border-[#D4D4CE] dark:border-[#D4D4CE] flex items-center justify-between bg-[#F6F6F6] dark:bg-white/50 shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-[#287094] dark:bg-[#287094]/30 text-[#287094] dark:text-[#287094] rounded-lg">
            <Bot className="w-5 h-5" />
          </div>
          <h2 className="font-bold text-lg">{t('Medical Assistant')}</h2>
        </div>
        <div className="flex items-center gap-2">
          <Globe className="w-4 h-4 text-slate-600" />
          <select 
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="text-sm border border-[#D4D4CE] dark:border-zinc-700 rounded-lg px-3 py-1.5 bg-white dark:bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
          >
            {LANGUAGES.map(l => (
              <option key={l.id} value={l.id}>{l.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Chat History */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {messages.map(msg => (
          <div key={msg.id} className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'assistant' && (
              <div className="w-8 h-8 rounded-full bg-[#287094] dark:bg-[#287094]/30 flex items-center justify-center shrink-0 mt-1">
                <Bot className="w-4 h-4 text-[#287094] dark:text-[#287094]" />
              </div>
            )}
            
            <div className={`max-w-[80%] rounded-2xl p-4 ${
              msg.role === 'user' 
                ? 'bg-[#287094] text-white' 
                : 'bg-[#F6F6F6] dark:bg-white text-[#023246] dark:text-[#023246]'
            }`}>
              <div className="flex items-start justify-between gap-4">
                <div className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</div>
                {msg.role === 'assistant' && msg.id !== 'initial' && (
                  <button 
                    onClick={() => handleSpeak(msg.content)}
                    className="p-1.5 hover:bg-[#F6F6F6] dark:hover:bg-[#F6F6F6] rounded-lg text-slate-600 transition-all duration-300 hover:scale-[1.02] shrink-0"
                    title="Read Aloud"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                )}
              </div>
              
              {msg.summary && (
                <div className="mt-3 text-xs bg-white/50 dark:bg-black/20 p-2 rounded-lg font-medium">
                  <strong>Summary: </strong> {msg.summary}
                </div>
              )}
              
              {msg.precautions && msg.precautions.length > 0 && (
                <div className="mt-3">
                  <strong className="text-xs uppercase tracking-wider opacity-70">Precautions:</strong>
                  <ul className="mt-1 space-y-1">
                    {msg.precautions.map((p, i) => (
                      <li key={i} className="text-xs flex gap-2 items-start">
                        <span className="text-[#287094] mt-0.5">•</span>
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        ))}
        {isProcessing && (
          <div className="flex gap-4 justify-start">
            <div className="w-8 h-8 rounded-full bg-[#287094] dark:bg-[#287094]/30 flex items-center justify-center shrink-0 mt-1">
              <Bot className="w-4 h-4 text-[#287094] dark:text-[#287094]" />
            </div>
            <div className="bg-[#F6F6F6] dark:bg-white text-slate-600 rounded-2xl p-4 text-sm flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" /> Thinking...
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white dark:bg-white border-t border-[#D4D4CE] dark:border-[#D4D4CE] shrink-0">
        <div className="flex justify-between items-center mb-3">
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none flex-1">
            {quickSuggestions.map((s, i) => (
              <button
                key={i}
                onClick={() => setInput(s)}
                className="whitespace-nowrap px-3 py-1.5 bg-[#F6F6F6] dark:bg-white hover:bg-[#F6F6F6] dark:hover:bg-[#F6F6F6] rounded-full text-xs font-medium text-slate-600 dark:text-slate-600 transition-all duration-300 hover:scale-[1.02]"
              >
                {s}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F6F6F6] shrink-0 ml-2 mb-2">
            <Globe className="w-3.5 h-3.5 text-[#287094]" />
            <span className="text-[11px] font-medium text-[#287094]">Powered by Live Google Search</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex-1 relative">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask a medical question..."
              className="w-full bg-[#F6F6F6] dark:bg-white border-none rounded-xl pl-4 pr-12 py-3.5 focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
            />
            <button
              onClick={toggleListen}
              className={`absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg transition-all duration-300 hover:scale-[1.02] ${
                isListening 
                  ? 'text-red-500 bg-red-50 dark:bg-red-900/20 animate-pulse' 
                  : 'text-slate-600 hover:text-[#287094]'
              }`}
            >
              <Mic className="w-4 h-4" />
            </button>
          </div>
          <button
            onClick={handleSend}
            disabled={!input.trim() || isProcessing}
            className="p-3.5 bg-[#287094] hover:bg-[#023246] disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl transition-all duration-300 hover:scale-[1.02] shrink-0 shadow-lg"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
