import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { routes } from "../../src/routes";
import { authClient } from "../../src/utils/authClient";
import { makeUser } from "../utils/makeUser";

vi.mock("../../src/utils/authClient", () => ({
  authClient: {
    getSession: vi.fn(),
  },
}));

beforeEach(() => {
  vi.mocked(authClient.getSession).mockResolvedValue({
    data: null,
    error: null,
  });
});

afterEach(() => {
  vi.restoreAllMocks();
});

function renderRoot() {
  const router = createMemoryRouter(routes, {
    initialEntries: ["/"],
  });

  render(<RouterProvider router={router} />);
}

describe("App", () => {
  test("shows the Log In link when nobody is logged in", async () => {
    renderRoot();

    expect(
      await screen.findByRole("link", { name: "Log In" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: "Profile" }),
    ).not.toBeInTheDocument();
  });

  test("shows the Profile link when the session has a user", async () => {
    vi.mocked(authClient.getSession).mockResolvedValue({
      data: { user: makeUser(), session: {} },
      error: null,
    });

    renderRoot();

    expect(
      await screen.findByRole("link", { name: "Profile" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: "Log In" }),
    ).not.toBeInTheDocument();
  });

  test("shows a login-status error when the session check fails", async () => {
    vi.mocked(authClient.getSession).mockRejectedValue(
      new Error("Session check failed"),
    );
    const errorSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => undefined);

    renderRoot();

    expect(
      await screen.findByText(
        "Could not check your login status. Refresh the page and try again.",
      ),
    ).toBeInTheDocument();
    expect(errorSpy).toHaveBeenCalledWith(
      "Error checking login status:",
      expect.any(Error),
    );
  });

  test("closes the mobile menu when main content is clicked", async () => {
    const user = userEvent.setup();
    renderRoot();

    const menuButton = await screen.findByRole("button", {
      name: "Toggle navigation menu",
    });
    await user.click(menuButton);
    expect(menuButton).toHaveAttribute("aria-expanded", "true");

    await user.click(screen.getByRole("main"));

    expect(menuButton).toHaveAttribute("aria-expanded", "false");
  });
});
