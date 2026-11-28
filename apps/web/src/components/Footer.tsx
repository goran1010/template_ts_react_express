import { use } from "react";
import { RootContext } from "../contextData/RootContext";
import { GitHubIcon } from "./sharedComponents/icons";
import { ExternalLink } from "./sharedComponents/ExternalLink";

function Footer() {
  const { t } = use(RootContext);

  return (
    <footer className="w-full flex justify-between items-center gap-2 px-3 py-2 text-sm font-bold text-(--text-primary) border-t border-(--border-color) backdrop-blur">
      <p>{t("app.name")}</p>
      <ExternalLink
        href="https://github.com/goran1010/my-app"
        className="flex items-center gap-1.5"
      >
        <GitHubIcon />
        {t("footer.sourceCode")}
      </ExternalLink>
    </footer>
  );
}

export { Footer };
