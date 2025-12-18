import React, { createContext, useState, useContext, useEffect } from 'react';

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('adminLanguage') || 'en';
  });
  const [currency, setCurrency] = useState(() => {
    return localStorage.getItem('adminCurrency') || 'USD';
  });

  useEffect(() => {
    localStorage.setItem('adminLanguage', language);
  }, [language]);

  useEffect(() => {
    localStorage.setItem('adminCurrency', currency);
  }, [currency]);

  const changeLanguage = (lang) => {
    setLanguage(lang);
  };

  const changeCurrency = (curr) => {
    setCurrency(curr);
  };

  return (
    <LanguageContext.Provider value={{ language, currency, changeLanguage, changeCurrency }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);

