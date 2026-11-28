import { use } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LanguageSwitcher } from "../../../../src/components/Navbar/LanguageSwitcher";
import { RootContext } from "../../../../src/contextData/RootContext";
import { RootContextProvider } from "../../../utils/rootContextProvider";

import type { AddNotification } from "../../../../src/types";

function SwitcherWithText() {
  const { language, setLanguage, t } = use(RootContext);

  return (
    <>
      <LanguageSwitcher language={language} setLanguage={setLanguage} />
      <p>{t("nav.home")}</p>
    </>
  );
}

function renderSwitcher(addNotification: AddNotification = vi.fn()) {
  render(
    <RootContextProvider rootValue={{ addNotification }}>
      <SwitcherWithText />
    </RootContextProvider>,
  );

  return screen.getByRole("button", {
    name: /Toggle language|Promijeni jezik/,
  });
}

afterEach(() => {
  document.documentElement.lang = "en";
});

describe("LanguageSwitcher", () => {
  test("switches the app text, the html lang and the stored language", async () => {
    const user = userEvent.setup();
    const languageButton = renderSwitcher();

    expect(screen.getByText("Home")).toBeInTheDocument();

    await user.click(languageButton);

    expect(screen.getByText("Početna")).toBeInTheDocument();
    expect(document.documentElement.lang).toBe("sr");
    expect(localStorage.getItem("language")).toBe("sr");
  });

  test("cycles through every language and back to system", async () => {
    const user = userEvent.setup();
    const addNotification = vi.fn();
    const languageButton = renderSwitcher(addNotification);

    await user.click(languageButton);
    await user.click(languageButton);

    // system resolves to the browser language, which is en-US in jsdom
    expect(localStorage.getItem("language")).toBeNull();
    expect(languageButton).toHaveAccessibleName("Toggle language - System");
    expect(addNotification).toHaveBeenNthCalledWith(1, {
      type: "info",
      message: "Switched to Bosnian/Croatian/Serbian",
    });
    expect(addNotification).toHaveBeenNthCalledWith(2, {
      type: "info",
      message: "Prebačeno na jezik sistema",
    });
  });

  test("names the current language in its accessible label", () => {
    const languageButton = renderSwitcher();

    expect(languageButton).toHaveAccessibleName("Toggle language - English");
  });
});
