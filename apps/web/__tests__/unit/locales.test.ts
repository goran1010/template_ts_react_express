import { LANGUAGES, translations } from "../../src/utils/language";

import type { TranslationMap } from "../../src/utils/language";

function flattenKeys(map: TranslationMap, prefix = ""): string[] {
  return Object.entries(map).flatMap(([key, value]) =>
    typeof value === "string"
      ? [`${prefix}${key}`]
      : flattenKeys(value, `${prefix}${key}.`),
  );
}

const englishKeys = flattenKeys(translations.en).sort();

describe("locale files", () => {
  test.each(LANGUAGES)("%s has exactly the same keys as en", (language) => {
    expect(flattenKeys(translations[language]).sort()).toEqual(englishKeys);
  });

  test.each(LANGUAGES)(
    "%s has a name and a switched message for every language",
    (language) => {
      const keys = flattenKeys(translations[language]);

      for (const other of LANGUAGES) {
        expect(keys).toContain(`language.names.${other}`);
        expect(keys).toContain(`language.switched.${other}`);
      }
    },
  );
});
