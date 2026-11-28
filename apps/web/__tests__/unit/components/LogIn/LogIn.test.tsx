import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import userEvent from "@testing-library/user-event";
import { LogIn } from "../../../../src/components/LogIn/LogIn";
import { Notifications } from "../../../../src/components/Notifications";
import { RootContextProvider } from "../../../utils/rootContextProvider";
import { makeUser } from "../../../utils/makeUser";

import type { UserData } from "../../../../src/types";

const signInEmailMock = vi.fn();
const signInSocialMock = vi.fn();

vi.mock("../../../../src/utils/authClient", () => ({
  authClient: {
    signIn: {
      email: (...args: unknown[]): unknown => signInEmailMock(...args),
      social: (...args: unknown[]): unknown => signInSocialMock(...args),
    },
  },
}));

const user = userEvent.setup();

function renderLogIn({
  route = "/login",
  initialUser = null,
}: { route?: string; initialUser?: UserData } = {}) {
  render(
    <RootContextProvider initialUserData={initialUser}>
      <MemoryRouter initialEntries={[route]}>
        <Notifications />
        <Routes>
          <Route path="/" element={<div>Home Page</div>} />
          <Route path="/login" element={<LogIn />} />
        </Routes>
      </MemoryRouter>
    </RootContextProvider>,
  );
}

function createFormElements() {
  return {
    emailField: screen.getByLabelText<HTMLInputElement>(/Email/i),
    passwordField: screen.getByLabelText<HTMLInputElement>(/^Password/),
    logInButton: screen.getByRole("button", { name: "Log in" }),
  };
}

async function submitLogInForm({
  email,
  password,
}: {
  email: string;
  password: string;
}) {
  const { emailField, passwordField, logInButton } = createFormElements();

  await user.type(emailField, email);
  await user.type(passwordField, password);
  await user.click(logInButton);
}

beforeEach(() => {
  vi.clearAllMocks();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Render LogIn Component", () => {
  test("LogIn component heading", () => {
    renderLogIn();

    expect(screen.getByRole("heading", { name: "Log in" })).toBeInTheDocument();
  });

  test("shows oauth error notification from query params", async () => {
    renderLogIn({ route: "/login?error=something" });

    expect(
      await screen.findByText("Login failed. Please try again."),
    ).toBeInTheDocument();
  });

  test("redirects to home and warns when user is already logged in", async () => {
    renderLogIn({ initialUser: makeUser() });

    expect(await screen.findByText(/already logged in/i)).toBeInTheDocument();
    expect(await screen.findByText("Home Page")).toBeInTheDocument();
  });
});

describe("Social login", () => {
  test("starts the GitHub social sign-in and shows loading", async () => {
    signInSocialMock.mockReturnValue(new Promise(() => undefined));
    renderLogIn();
    const githubLoginButton = screen.getByRole("button", {
      name: "Continue with GitHub",
    });

    await user.click(githubLoginButton);

    expect(signInSocialMock).toHaveBeenCalledWith(
      expect.objectContaining({ provider: "github" }),
    );
    expect(githubLoginButton).toBeDisabled();
    expect(
      within(githubLoginButton).getByRole("status", { name: "Loading" }),
    ).toBeInTheDocument();
  });

  test("prevents a repeated GitHub login click while loading", async () => {
    signInSocialMock.mockReturnValue(new Promise(() => undefined));
    renderLogIn();
    const githubLoginButton = screen.getByRole("button", {
      name: "Continue with GitHub",
    });

    await user.click(githubLoginButton);
    fireEvent.click(githubLoginButton);

    expect(signInSocialMock).toHaveBeenCalledTimes(1);
  });

  test("starts the Google social sign-in and disables the other provider", async () => {
    signInSocialMock.mockReturnValue(new Promise(() => undefined));
    renderLogIn();

    await user.click(
      screen.getByRole("button", { name: "Continue with Google" }),
    );

    expect(signInSocialMock).toHaveBeenCalledWith(
      expect.objectContaining({ provider: "google" }),
    );
    expect(
      screen.getByRole("button", { name: "Continue with GitHub" }),
    ).toBeDisabled();
  });
});

describe("LogIn form validation", () => {
  // each case asserts the message both while typing and after a Log in click
  test("shows validation messages for an invalid email", async () => {
    renderLogIn();
    const { emailField, logInButton } = createFormElements();

    await user.type(emailField, "not_an_email");
    expect(emailField.validationMessage).toMatch(/valid email/i);
    await user.click(logInButton);
    expect(emailField.validationMessage).toMatch(/valid email/i);

    await user.clear(emailField);
    await user.type(emailField, "test@mail.com");
    expect(emailField.validationMessage).toBe("");
    await user.click(logInButton);
    expect(emailField.validationMessage).toBe("");
  });

  test("requires a password but accepts any non-empty one", async () => {
    renderLogIn();
    const { passwordField, logInButton } = createFormElements();

    await user.type(passwordField, "pass");
    expect(passwordField.validationMessage).toBe("");
    await user.click(logInButton);
    expect(passwordField.validationMessage).toBe("");

    await user.clear(passwordField);
    expect(passwordField.validationMessage).toMatch(/password is required/i);
    await user.click(logInButton);
    expect(passwordField.validationMessage).toMatch(/password is required/i);
  });
});

describe("LogIn Form Submit", () => {
  test("shows an error after submitting with wrong credentials", async () => {
    signInEmailMock.mockResolvedValue({
      data: null,
      error: { message: "Invalid credentials" },
    });
    renderLogIn();

    await submitLogInForm({
      email: "existing@user.com",
      password: "Password123",
    });

    expect(
      await screen.findByText(
        "Login failed. Check your email and password, then try again.",
      ),
    ).toBeInTheDocument();
    expect(signInEmailMock).toHaveBeenCalledTimes(1);
  });

  test("redirects to home on successful form submit", async () => {
    signInEmailMock.mockResolvedValue({
      data: { user: makeUser({ email: "new@user.com" }) },
      error: null,
    });
    renderLogIn();

    await submitLogInForm({ email: "new@user.com", password: "Password123" });

    expect(await screen.findByText("Home Page")).toBeInTheDocument();
    expect(screen.getByText("Successfully logged in.")).toBeInTheDocument();
  });

  test("shows an error message when signIn throws", async () => {
    signInEmailMock.mockRejectedValue(new Error("Network error"));
    renderLogIn();

    await submitLogInForm({
      email: "existing@user.com",
      password: "Password123",
    });

    expect(
      await screen.findByText(/Something went wrong during login/i),
    ).toBeInTheDocument();
  });
});
