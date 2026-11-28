import { Link } from "react-router";
import { textLinkClassName } from "./linkStyles";

import type { ReactNode } from "react";

function TextLink({
  to,
  className = "",
  children,
}: {
  to: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link to={to} className={`${textLinkClassName} ${className}`}>
      {children}
    </Link>
  );
}

export { TextLink };
