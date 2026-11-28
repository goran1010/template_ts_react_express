import { use } from "react";
import { RootContext } from "../../contextData/RootContext";
import { LANGUAGES } from "../../utils/language";
import { nextInCycle } from "../../utils/nextInCycle";
import { GlobeIcon } from "../sharedComponents/icons";

import type { Language, SetLanguage } from "../../types";

const languageOrder: [Language, ...Language[]] = ["system", ...LANGUAGES];

function LanguageIcon({ language }: { language: Language }) {
  if (language === "system") {
    return <GlobeIcon className="text-lg" />;
  }

  return (
    <span className="text-xs font-bold tracking-wide">
      {language.toUpperCase()}
    </span>
  );
}

function LanguageSwitcher({
  language,
  setLanguage,
}: {
  language: Language;
  setLanguage: SetLanguage;
}) {
  const { addNotification, t } = use(RootContext);

  function handleLanguageToggle() {
    const nextLanguage = nextInCycle(languageOrder, language);

    setLanguage(nextLanguage);
    addNotification({
      type: "info",
      message: t(`language.switched.${nextLanguage}`),
    });
  }

  const languageLabel =
    language === "system"
      ? t("language.system")
      : t(`language.names.${language}`);

  return (
    <button
      type="button"
      id="language-switcher"
      aria-label={`${t("nav.toggleLanguageAria")} - ${languageLabel}`}
      onClick={handleLanguageToggle}
      className="relative inline-flex items-center justify-center gap-1.5 rounded-md px-2 py-2 text-sm font-semibold transition transform hover:cursor-pointer
        bg-(--surface-1) text-(--text-primary) border border-(--border-color) shadow-(--card-shadow-soft)
        hover:bg-(--hover-surface) hover:shadow-(--card-shadow) active:scale-[0.98]
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--focus-ring)"
    >
      <LanguageIcon language={language} />
      <span className="hidden sm:inline">{t("nav.language")}</span>
    </button>
  );
}

export { LanguageSwitcher };
