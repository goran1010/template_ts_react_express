import { useCallback, useEffect, useState } from "react";
import {
  getSystemLanguage,
  readStoredLanguage,
  translate,
  writeStoredLanguage,
} from "../utils/language";

import type { Language, TFunction } from "../types";

function useLanguage() {
  const [language, setLanguage] = useState<Language>(readStoredLanguage);

  const resolvedLanguage =
    language === "system" ? getSystemLanguage() : language;

  useEffect(() => {
    writeStoredLanguage(language);
    document.documentElement.lang = resolvedLanguage;
  }, [language, resolvedLanguage]);

  const t: TFunction = useCallback(
    (key: string) => translate(resolvedLanguage, key),
    [resolvedLanguage],
  );

  return { language, setLanguage, t };
}

export { useLanguage };
