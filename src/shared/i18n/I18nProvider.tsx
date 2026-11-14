
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  defaultLanguage,
  translations,
  type Language,
} from "./config";

type I18nContextType = {
  language: Language;
  setLanguage: (language: Language) => void;
  translations: typeof translations.es;
};

const I18nContext = createContext<I18nContextType | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(defaultLanguage);

  useEffect(() => {
    const savedLanguage = localStorage.getItem("creditovecino-language");

    if (savedLanguage && savedLanguage in translations) {
      setLanguageState(savedLanguage as Language);
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = translations[language].metadata.title;

    const description = document.querySelector(
      'meta[name="description"]'
    );

    description?.setAttribute(
      "content",
      translations[language].metadata.description
    );
  }, [language]);

  const setLanguage = (newLanguage: Language) => {
    localStorage.setItem("creditovecino-language", newLanguage);
    setLanguageState(newLanguage);
  };

  return (
    <I18nContext.Provider
      value={{
        language,
        setLanguage,
        translations: translations[language],
      }}
    >
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const context = useContext(I18nContext);

  if (!context) {
    throw new Error("useI18n must be used within I18nProvider");
  }

  return context;
}
