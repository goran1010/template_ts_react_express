import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router";
import userEvent from "@testing-library/user-event";
import { Profile } from "../../../../src/components/Profile/Profile";
import { Notifications } from "../../../../src/components/Notifications";
import { RootContextProvider } from "../../../utils/rootContextProvider";
import { makeUser } from "../../../utils/makeUser";
import { authClient } from "../../../../src/utils/authClient";

import type { UserData } from "../../../../src/types";

vi.mock("../../../../src/utils/authClient", () => ({
  authClient: {
    signOut: vi.fn().mockResolvedValue({ error: null }),
  },
}));

const user = userEvent.setup();

afterEach(() => {
  vi.restoreAllMocks();
});

function renderProfile(initialUser: UserData = makeUser()) {
  render(
    <RootContextProvider initialUserData={initialUser}>
      <MemoryRouter initialEntries={["/profile"]}>
        <Notifications />
        <Routes>
          <Route path="/" element={<div>Home Page</div>} />
          <Route path="/profile" element={<Profile />} />
        </Routes>
      </MemoryRouter>
    </RootContextProvider>,
  );
}

async function clickLogout() {
  const logoutButton = await screen.findByRole("button", { name: "Log out" });

  await user.click(logoutButton);

  return logoutButton;
}

describe("Profile Component", () => {
  test("asks the user to log in when nobody is logged in", async () => {
    renderProfile(null);

    expect(
      await screen.findByText("You need to be logged in to view your profile."),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Log In" })).toHaveAttribute(
      "href",
      "/login",
    );
    expect(
      screen.getByRole("link", { name: "Go to Home Page" }),
    ).toHaveAttribute("href", "/");
  });

  test("displays the email and role of the logged-in user", async () => {
    renderProfile(makeUser({ email: "admin@example.com", role: "ADMIN" }));

    expect(
      await screen.findByRole("heading", { name: "My Profile" }),
    ).toBeInTheDocument();
    expect(screen.getByText("admin@example.com")).toBeInTheDocument();
    expect(screen.getByText("ADMIN")).toBeInTheDocument();
  });
});

describe("Profile Component handle logout", () => {
  test("logs out and goes to the home page", async () => {
    renderProfile();

    const logoutButton = await clickLogout();

    expect(
      await screen.findByText("Successfully logged out."),
    ).toBeInTheDocument();
    expect(await screen.findByText("Home Page")).toBeInTheDocument();
    expect(logoutButton).not.toBeInTheDocument();
  });

  test("shows an error and stays on profile when logout returns an error", async () => {
    vi.mocked(authClient.signOut).mockResolvedValueOnce({
      error: { message: "Server error" },
    });
    renderProfile();

    await clickLogout();

    expect(
      await screen.findByText("Logout did not complete. Try again."),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "My Profile" }),
    ).toBeInTheDocument();
  });

  test("shows an error when logout throws", async () => {
    vi.mocked(authClient.signOut).mockRejectedValueOnce(
      new Error("Network error"),
    );
    renderProfile();

    await clickLogout();

    expect(
      await screen.findByText(/Something went wrong during logout/i),
    ).toBeInTheDocument();
  });
});
