import en from "../locales/en.json";
import sr from "../locales/sr.json";

type TranslationValue = string | TranslationMap;

interface TranslationMap {
  [key: string]: TranslationValue;
}

// To add a language: add its code here, its JSON file to the translations
// below, and its name and "switched" message to every locale file. The first
// language is the fallback when the browser's language is not supported.
const LANGUAGES = ["en", "sr"] as const;

type AppLanguage = (typeof LANGUAGES)[number];

const translations: Record<AppLanguage, TranslationMap> = { en, sr };

const LANGUAGE_STORAGE_KEY = "language";

function isAppLanguage(value: unknown): value is AppLanguage {
  return LANGUAGES.some((language) => language === value);
}

function getSystemLanguage(): AppLanguage {
  const browserLanguage = navigator.language.slice(0, 2);
  return isAppLanguage(browserLanguage) ? browserLanguage : LANGUAGES[0];
}

function readStoredLanguage(): AppLanguage | "system" {
  try {
    const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return isAppLanguage(stored) ? stored : "system";
  } catch (error) {
    console.warn("Could not read language from localStorage:", error);
    return "system";
  }
}

function writeStoredLanguage(language: AppLanguage | "system") {
  try {
    if (language === "system") localStorage.removeItem(LANGUAGE_STORAGE_KEY);
    else localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  } catch (error) {
    console.warn("Could not save language to localStorage:", error);
  }
}

// Looks up a dot-separated key ("auth.login.heading"); returns the key itself
// when it is missing, so a forgotten translation is visible instead of blank.
function translate(language: AppLanguage, key: string): string {
  let value: TranslationValue = translations[language];

  for (const part of key.split(".")) {
    if (typeof value !== "object") return key;
    const next: TranslationValue | undefined = value[part];
    if (next === undefined) return key;
    value = next;
  }

  if (typeof value !== "string") return key;

  return value;
}

export {
  LANGUAGES,
  translations,
  isAppLanguage,
  getSystemLanguage,
  readStoredLanguage,
  writeStoredLanguage,
  translate,
};
export type { AppLanguage, TranslationMap };
