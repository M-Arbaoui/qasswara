import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./en.json";
import ar from "./ar.json";

export const RTL_LANGUAGES = ["ar"];

export function applyDocumentDirection(language: string) {
  // Design System rule: RTL is implemented structurally via document-level
  // direction, never by mirroring individual components.
  document.documentElement.dir = RTL_LANGUAGES.includes(language) ? "rtl" : "ltr";
  document.documentElement.lang = language;
}

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, ar: { translation: ar } },
  lng: "en",
  fallbackLng: "en",
  interpolation: { escapeValue: false },
});

i18n.on("languageChanged", applyDocumentDirection);
applyDocumentDirection(i18n.language);

export default i18n;
