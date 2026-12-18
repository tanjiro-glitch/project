import React, { createContext, useContext, useState, useEffect } from 'react';
import { translations } from '../services/translations';

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('farmdirect_lang') || 'en';
  });

  const [isLowBandwidth, setIsLowBandwidth] = useState(() => {
    return localStorage.getItem('farmdirect_low_bandwidth') === 'true';
  });

  useEffect(() => {
    localStorage.setItem('farmdirect_lang', language);
  }, [language]);

  useEffect(() => {
    localStorage.setItem('farmdirect_low_bandwidth', isLowBandwidth ? 'true' : 'false');
  }, [isLowBandwidth]);

  const toggleLanguage = () => {
    setLanguage(prev => (prev === 'en' ? 'hi' : 'en'));
  };

  const toggleLowBandwidth = () => {
    setIsLowBandwidth(prev => !prev);
  };

  const t = (key) => {
    const langObj = translations[language] || translations.en;
    return langObj[key] || translations.en[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, toggleLanguage, isLowBandwidth, toggleLowBandwidth, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
