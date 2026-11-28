import { use } from "react";
import { NavLink } from "react-router";
import { RootContext } from "../../contextData/RootContext";
import { Status } from "./Status";

import type { SetIsMenuOpen } from "../../customHooks/useCloseMenu";

const baseClass = `block p-2 w-full text-center text-nowrap rounded-lg hover:bg-(--hover-surface) focus-visible:outline-none focus-visible:ring-2
  focus-visible:ring-(--focus-ring) focus-visible:bg-(--hover-surface)`;

const activeClass = "bg-(--hover-surface) text-(--accent-text) font-bold";

function menuItemClass({ isActive }: { isActive: boolean }) {
  return `${baseClass} ${isActive ? activeClass : ""}`;
}

function MobileMenu({ setIsMenuOpen }: { setIsMenuOpen: SetIsMenuOpen }) {
  const { t } = use(RootContext);

  return (
    <div
      id="mobile-menu"
      className="z-50 absolute top-full w-full left-0 text-(--text-primary) border border-(--border-color) shadow-(--card-shadow) bg-(--surface-2) backdrop-blur-sm"
    >
      <ul className="flex flex-col items-center">
        <li className="w-full">
          <NavLink
            className={menuItemClass}
            to="/"
            end
            onClick={() => {
              setIsMenuOpen(false);
            }}
          >
            {t("nav.home")}
          </NavLink>
        </li>
        <li className="w-full">
          <NavLink
            className={menuItemClass}
            to="/notes"
            onClick={() => {
              setIsMenuOpen(false);
            }}
          >
            {t("nav.notes")}
          </NavLink>
        </li>
        <li className="flex justify-center items-center">
          <Status setIsMenuOpen={setIsMenuOpen} />
        </li>
      </ul>
    </div>
  );
}

export { MobileMenu };
