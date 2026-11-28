import { use } from "react";
import { NavLink } from "react-router";
import { RootContext } from "../../contextData/RootContext";
import { Status } from "./Status";

import type { SetIsMenuOpen } from "../../customHooks/useCloseMenu";

const baseClass =
  "block h-full px-2 py-2 flex items-center justify-center text-center rounded-lg transition-colors duration-150 hover:bg-(--hover-surface) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--focus-ring) focus-visible:bg-(--hover-surface)";

const activeClass = "bg-(--hover-surface) text-(--accent-text)";

function menuLinkClass({ isActive }: { isActive: boolean }) {
  return `${baseClass} ${isActive ? activeClass : ""}`;
}

function StandardMenu({ setIsMenuOpen }: { setIsMenuOpen: SetIsMenuOpen }) {
  const { t } = use(RootContext);

  return (
    <ul className="hidden md:flex h-full gap-1">
      <li>
        <NavLink className={menuLinkClass} to="/" end>
          {t("nav.home")}
        </NavLink>
      </li>

      <li>
        <NavLink className={menuLinkClass} to="/notes">
          {t("nav.notes")}
        </NavLink>
      </li>

      <li className="flex justify-center items-center">
        <Status setIsMenuOpen={setIsMenuOpen} />
      </li>
    </ul>
  );
}

export { StandardMenu };
