import { use } from "react";
import { RootContext } from "../../contextData/RootContext";
import { textLinkClassName } from "./linkStyles";

import type { ReactNode } from "react";

function ExternalLink({
  href,
  newTab = true,
  className = "",
  children,
}: {
  href: string;
  newTab?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const { t } = use(RootContext);

  return (
    <a
      href={href}
      target={newTab ? "_blank" : undefined}
      rel={newTab ? "noopener noreferrer" : undefined}
      className={`${textLinkClassName} ${className}`}
    >
      {children}
      {newTab && (
        <span className="sr-only">{` ${t("links.opensInNewTab")}`}</span>
      )}
    </a>
  );
}

export { ExternalLink };
