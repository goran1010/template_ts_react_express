import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { Navbar } from "../../../../src/components/Navbar/Navbar";
import { useCloseMenu } from "../../../../src/customHooks/useCloseMenu";
import { RootContextProvider } from "../../../utils/rootContextProvider";
import { makeUser } from "../../../utils/makeUser";

import type { UserData } from "../../../../src/types";

function NavbarWrapper({ userData }: { userData: UserData }) {
  const closeMenu = useCloseMenu();

  return (
    <RootContextProvider initialUserData={userData}>
      <MemoryRouter>
        <Navbar closeMenu={closeMenu} />
      </MemoryRouter>
    </RootContextProvider>
  );
}

async function openMobileMenu() {
  const user = userEvent.setup();
  const menuButton = screen.getByRole("button", {
    name: "Toggle navigation menu",
  });

  await user.click(menuButton);

  // the button's aria-controls names the menu element directly
  const controlsId = menuButton.getAttribute("aria-controls") ?? "";
  const mobileMenu = document.getElementById(controlsId);
  if (!mobileMenu) {
    throw new Error(`Mobile menu element #${controlsId} not found`);
  }

  return { menuButton, mobileMenu };
}

describe("Navbar", () => {
  test("shows the Log In link when nobody is logged in", () => {
    render(<NavbarWrapper userData={null} />);

    expect(screen.getByRole("link", { name: "Log In" })).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: "Profile" }),
    ).not.toBeInTheDocument();
  });

  test("shows the Profile link when a user is logged in", () => {
    render(<NavbarWrapper userData={makeUser()} />);

    expect(screen.getByRole("link", { name: "Profile" })).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: "Log In" }),
    ).not.toBeInTheDocument();
  });

  test("opens the mobile menu with the navigation links", async () => {
    render(<NavbarWrapper userData={null} />);

    const { menuButton, mobileMenu } = await openMobileMenu();

    expect(menuButton).toHaveAttribute("aria-expanded", "true");
    expect(
      within(mobileMenu).getByRole("link", { name: "Home" }),
    ).toBeInTheDocument();
    expect(
      within(mobileMenu).getByRole("link", { name: "Notes" }),
    ).toBeInTheDocument();
    expect(
      within(mobileMenu).getByRole("link", { name: "Log In" }),
    ).toBeInTheDocument();
  });

  test("closes the mobile menu when Escape is pressed", async () => {
    const user = userEvent.setup();
    render(<NavbarWrapper userData={null} />);

    const { menuButton, mobileMenu } = await openMobileMenu();
    await user.keyboard("{Escape}");

    expect(menuButton).toHaveAttribute("aria-expanded", "false");
    expect(mobileMenu).not.toBeInTheDocument();
  });
});
