import es from "./locales/es.json";
import en from "./locales/en.json";
import pt from "./locales/pt.json";

export const translations = {
  es,
  en,
  pt,
};

export type Language = keyof typeof translations;

export const defaultLanguage: Language = "es";

export const languageOptions = [
  { code: "es", label: "Español", flag: "pe" },
  { code: "en", label: "English", flag: "us" },
  { code: "pt", label: "Português", flag: "br" },
] as const;