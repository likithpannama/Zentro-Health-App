import React, { createContext, useContext, useState, useEffect } from 'react';
import { createSupabaseBrowserClient } from '../lib/supabase-browser';

export const LANGUAGES = [
  { code: 'en-US', label: '🇬🇧 English', id: 'English' },
  { code: 'te-IN', label: '🇮🇳 Telugu (తెలుగు)', id: 'Telugu' },
  { code: 'hi-IN', label: '🇮🇳 Hindi (हिंदी)', id: 'Hindi' },
  { code: 'kn-IN', label: '🇮🇳 Kannada (ಕನ್ನಡ)', id: 'Kannada' },
  { code: 'mr-IN', label: '🇮🇳 Marathi (मराठी)', id: 'Marathi' },
  { code: 'ur-PK', label: '🇵🇰 Urdu (اردو)', id: 'Urdu' },
  { code: 'es-ES', label: '🇪🇸 Spanish (Español)', id: 'Spanish' },
  { code: 'ru-RU', label: '🇷🇺 Russian (Русский)', id: 'Russian' },
];

export const DICTIONARY: Record<string, Record<string, string>> = {
  English: {
    'Dashboard': 'Dashboard',
    'Prescription Reader': 'Prescription Reader',
    'Lab Explainer': 'Lab Explainer',
    'Reminders': 'Reminders',
    'Pharmacy & Prices': 'Pharmacy & Prices',
    'Expense Tracker': 'Expense Tracker',
    'Interactions': 'Interactions',
    'Family Profile': 'Family Profile',
    'Medical Vault': 'Medical Vault',
    'Insights & Trends': 'Insights & Trends',
    'Medical Assistant': 'Medical Assistant'
  },
  Telugu: {
    'Dashboard': 'డాష్‌బోర్డ్',
    'Prescription Reader': 'ప్రిస్క్రిప్షన్ రీడర్',
    'Lab Explainer': 'ల్యాబ్ ఎక్స్‌ప్లైనర్',
    'Reminders': 'రిమైండర్‌లు',
    'Pharmacy & Prices': 'ఫార్మసీ & ధరలు',
    'Expense Tracker': 'ఖర్చు ట్రాకర్',
    'Interactions': 'ఇంటరాక్షన్స్',
    'Family Profile': 'ఫ్యామిలీ ప్రొఫైల్',
    'Medical Vault': 'మెడికల్ వాల్ట్',
    'Insights & Trends': 'అంతర్దృష్టులు & ట్రెండ్‌లు',
    'Medical Assistant': 'వైద్య సహాయకుడు'
  },
  Hindi: {
    'Dashboard': 'डैशबोर्ड',
    'Prescription Reader': 'प्रिस्क्रिप्शन रीडर',
    'Lab Explainer': 'लैब एक्सप्लैनर',
    'Reminders': 'रिमाइंडर',
    'Pharmacy & Prices': 'फार्मेसी और कीमतें',
    'Expense Tracker': 'व्यय ट्रैकर',
    'Interactions': 'इंटरेक्शन',
    'Family Profile': 'फैमिली प्रोफाइल',
    'Medical Vault': 'मेडिकल वॉल्ट',
    'Insights & Trends': 'इनसाइट्स और रुझान',
    'Medical Assistant': 'चिकित्सा सहायक'
  },
  Kannada: {
    'Dashboard': 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
    'Prescription Reader': 'ಪ್ರಿಸ್ಕ್ರಿಪ್ಷನ್ ರೀಡರ್',
    'Lab Explainer': 'ಲ್ಯಾಬ್ ಎಕ್ಸ್‌ಪ್ಲೈನರ್',
    'Reminders': 'ಜ್ಞಾಪನೆಗಳು',
    'Pharmacy & Prices': 'ಫಾರ್ಮಸಿ ಮತ್ತು ಬೆಲೆಗಳು',
    'Expense Tracker': 'ವೆಚ್ಚ ಟ್ರ್ಯಾಕರ್',
    'Interactions': 'ಪರಸ್ಪರ ಕ್ರಿಯೆಗಳು',
    'Family Profile': 'ಕುಟುಂಬ ಪ್ರೊಫೈಲ್',
    'Medical Vault': 'ವೈದ್ಯಕೀಯ ವಾಲ್ಟ್',
    'Insights & Trends': 'ಒಳನೋಟಗಳು ಮತ್ತು ಪ್ರವೃತ್ತಿಗಳು',
    'Medical Assistant': 'ವೈದ್ಯಕೀಯ ಸಹಾಯಕ'
  },
  Marathi: {
    'Dashboard': 'डॅशबोर्ड',
    'Prescription Reader': 'प्रिस्क्रिप्शन रीडर',
    'Lab Explainer': 'लॅब एक्सप्लैनर',
    'Reminders': 'स्मरणपत्रे',
    'Pharmacy & Prices': 'फार्मसी आणि किमती',
    'Expense Tracker': 'खर्च ट्रॅकर',
    'Interactions': 'संवाद',
    'Family Profile': 'कौटुंबिक प्रोफाइल',
    'Medical Vault': 'मेडिकल व्हॉल्ट',
    'Insights & Trends': 'अंतर्दृष्टी आणि कल',
    'Medical Assistant': 'वैद्यकीय सहाय्यक'
  },
  Urdu: {
    'Dashboard': 'ڈیش بورڈ',
    'Prescription Reader': 'نسخہ پڑھنے والا',
    'Lab Explainer': 'لیب کی وضاحت کرنے والا',
    'Reminders': 'یاد دہانیاں',
    'Pharmacy & Prices': 'فارمیسی اور قیمتیں',
    'Expense Tracker': 'اخراجات ٹریکر',
    'Interactions': 'تعاملات',
    'Family Profile': 'خاندانی پروفائل',
    'Medical Vault': 'میڈیکل والٹ',
    'Insights & Trends': 'بصیرت اور رجحانات',
    'Medical Assistant': 'طبی معاون'
  },
  Spanish: {
    'Dashboard': 'Panel',
    'Prescription Reader': 'Lector de recetas',
    'Lab Explainer': 'Explicador de laboratorio',
    'Reminders': 'Recordatorios',
    'Pharmacy & Prices': 'Farmacia y precios',
    'Expense Tracker': 'Rastreador de gastos',
    'Interactions': 'Interacciones',
    'Family Profile': 'Perfil familiar',
    'Medical Vault': 'Bóveda médica',
    'Insights & Trends': 'Perspectivas y tendencias',
    'Medical Assistant': 'Asistente médico'
  },
  Russian: {
    'Dashboard': 'Панель приборов',
    'Prescription Reader': 'Читатель рецептов',
    'Lab Explainer': 'Объяснитель лаборатории',
    'Reminders': 'Напоминания',
    'Pharmacy & Prices': 'Аптека и цены',
    'Expense Tracker': 'Трекер расходов',
    'Interactions': 'Взаимодействия',
    'Family Profile': 'Семейный профиль',
    'Medical Vault': 'Медицинское хранилище',
    'Insights & Trends': 'Идеи и тенденции',
    'Medical Assistant': 'Медицинский помощник'
  }
};

interface LanguageContextType {
  language: string;
  setLanguage: (lang: string) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType>({
  language: 'English',
  setLanguage: () => {},
  t: (key: string) => key
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState('English');

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    // Attempt to fetch from profile
    const fetchProfile = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        // Mock fetching profile preference or just assume local storage for now if Supabase isn't fully wired for this
        const stored = localStorage.getItem('healthconnect_lang');
        if (stored) {
          setLanguageState(stored);
        }
      } else {
        const stored = localStorage.getItem('healthconnect_lang');
        if (stored) {
          setLanguageState(stored);
        }
      }
    };
    fetchProfile();
  }, []);

  const setLanguage = (lang: string) => {
    const supabase = createSupabaseBrowserClient();
    setLanguageState(lang);
    localStorage.setItem('healthconnect_lang', lang);
    // Ideally update supabase profile here
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        supabase
          .from('profiles')
          .update({ preferred_language: lang })
          .eq('id', session.user.id)
          .then(() => {});
      }
    });
  };

  const t = (key: string) => {
    if (DICTIONARY[language] && DICTIONARY[language][key]) {
      return DICTIONARY[language][key];
    }
    return key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
