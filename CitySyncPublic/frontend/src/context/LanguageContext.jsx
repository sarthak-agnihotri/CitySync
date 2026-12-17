import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { publicTranslations } from "../i18n/translations";
import {
  INDIAN_OFFICIAL_LANGUAGES,
  SUPPORTED_LANGUAGE_CODES,
  indianPublicTranslations
} from "../i18n/indianLanguages";

const LanguageContext = createContext(null);
const LANG_KEY = "citysync_public_lang";
const FONT_SCALE_KEY = "citysync_public_font_scale";
const FONT_SCALE_PX = { sm: "12.5px", md: "", lg: "16px" };

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(() => {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      if (saved && SUPPORTED_LANGUAGE_CODES.has(saved)) return saved;
    } catch (e) {
      console.warn("Could not read language from localStorage:", e);
    }
    return "en";
  });

  const [fontScale, setFontScaleState] = useState(() => {
    try {
      const saved = localStorage.getItem(FONT_SCALE_KEY);
      if (saved === "sm" || saved === "md" || saved === "lg") return saved;
    } catch {
      // Ignore storage read error
    }
    return "md";
  });

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      localStorage.setItem(LANG_KEY, language);
    } catch (e) {
      console.warn("Could not persist language to localStorage:", e);
    }
  }, [language]);

  useEffect(() => {
    document.documentElement.style.fontSize = FONT_SCALE_PX[fontScale] || "";
    try {
      localStorage.setItem(FONT_SCALE_KEY, fontScale);
    } catch {
      // Ignore storage write error
    }
  }, [fontScale]);

  const setFontScale = useCallback((scale) => {
    if (scale === "sm" || scale === "md" || scale === "lg") {
      setFontScaleState(scale);
    }
  }, []);

  const setLanguage = useCallback((lang) => {
    if (SUPPORTED_LANGUAGE_CODES.has(lang)) {
      setLanguageState(lang);
    }
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguageState((prev) => (prev === "en" ? "hi" : "en"));
  }, []);

  const t = useCallback(
    (key, fallback) => {
      const dict =
        publicTranslations[language] ||
        indianPublicTranslations[language] ||
        publicTranslations.en;
      if (dict[key] !== undefined) return dict[key];
      if (publicTranslations.en[key] !== undefined) return publicTranslations.en[key];
      return fallback !== undefined ? fallback : key;
    },
    [language]
  );

  return (
    <LanguageContext.Provider
      value={{
        language,
        isHindi: language === "hi",
        indianLanguages: INDIAN_OFFICIAL_LANGUAGES,
        setLanguage,
        toggleLanguage,
        fontScale,
        setFontScale,
        t
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}

