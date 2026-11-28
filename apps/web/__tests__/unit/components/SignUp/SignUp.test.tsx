import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router";
import userEvent from "@testing-library/user-event";
import { SignUp } from "../../../../src/components/SignUp/SignUp";
import { Notifications } from "../../../../src/components/Notifications";
import { RootContextProvider } from "../../../utils/rootContextProvider";
import { makeUser } from "../../../utils/makeUser";

import type { UserData } from "../../../../src/types";

const signUpEmailMock = vi.fn();

vi.mock("../../../../src/utils/authClient", () => ({
  authClient: {
    signUp: {
      email: (...args: unknown[]): unknown => signUpEmailMock(...args),
    },
    signIn: {
      social: vi.fn().mockReturnValue(new Promise(() => undefined)),
    },
  },
}));

const user = userEvent.setup();

function renderSignUp(initialUser: UserData = null) {
  render(
    <RootContextProvider initialUserData={initialUser}>
      <MemoryRouter initialEntries={["/signup"]}>
        <Notifications />
        <Routes>
          <Route path="/" element={<div>Home Page</div>} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/login" element={<div>Log In Page</div>} />
        </Routes>
      </MemoryRouter>
    </RootContextProvider>,
  );
}

function createFormElements() {
  return {
    emailField: screen.getByLabelText<HTMLInputElement>(/Email/i),
    passwordField: screen.getByLabelText<HTMLInputElement>(/^Password/),
    confirmPasswordField:
      screen.getByLabelText<HTMLInputElement>(/Confirm Password/i),
    signUpButton: screen.getByRole<HTMLButtonElement>("button", {
      name: "Create",
    }),
  };
}

async function submitSignUpForm({
  email,
  password,
  confirmPassword,
}: {
  email: string;
  password: string;
  confirmPassword: string;
}) {
  const { emailField, passwordField, confirmPasswordField, signUpButton } =
    createFormElements();

  await user.type(emailField, email);
  await user.type(passwordField, password);
  await user.type(confirmPasswordField, confirmPassword);
  await user.click(signUpButton);
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Render SignUp Component", () => {
  test("SignUp component heading", () => {
    renderSignUp();

    expect(
      screen.getByRole("heading", { name: "Create your account" }),
    ).toBeInTheDocument();
  });

  test("redirects to home and warns when user is already logged in", async () => {
    renderSignUp(makeUser());

    expect(
      await screen.findByText(/can't sign up while logged in/i),
    ).toBeInTheDocument();
    expect(await screen.findByText("Home Page")).toBeInTheDocument();
  });
});

describe("SignUp Form Validation", () => {
  // each case asserts the message both while typing and after a Create click
  const validationCases = [
    { field: "email", value: "test@", message: /valid email/i },
    { field: "email", value: "test@mail.com", message: "" },
    { field: "password", value: "pass", message: /at least 6 characters/i },
    { field: "password", value: "password", message: /at least one number/i },
    { field: "password", value: "Password!", message: /only contain/i },
    { field: "password", value: "password1", message: "" },
  ] as const;

  test.each(validationCases)(
    "$field input $value shows the right validation message",
    async ({ field, value, message }) => {
      renderSignUp();
      const { emailField, passwordField, signUpButton } = createFormElements();
      const input = field === "email" ? emailField : passwordField;

      await user.type(input, value);

      if (message === "") {
        expect(input.validationMessage).toBe("");
      } else {
        expect(input.validationMessage).toMatch(message);
      }

      await user.click(signUpButton);

      if (message === "") {
        expect(input.validationMessage).toBe("");
      } else {
        expect(input.validationMessage).toMatch(message);
      }
    },
  );

  test("requires confirm password to match the password", async () => {
    renderSignUp();
    const { passwordField, confirmPasswordField, signUpButton } =
      createFormElements();

    await user.type(passwordField, "password1");
    await user.type(confirmPasswordField, "different1");
    expect(confirmPasswordField.validationMessage).toMatch(/must match/i);

    await user.click(signUpButton);
    expect(confirmPasswordField.validationMessage).toMatch(/must match/i);

    await user.clear(confirmPasswordField);
    await user.type(confirmPasswordField, "password1");
    expect(confirmPasswordField.validationMessage).toBe("");
  });
});

describe("SignUp Form Submit", () => {
  test("shows an error when the backend rejects the registration", async () => {
    signUpEmailMock.mockResolvedValue({
      data: null,
      error: { message: "Email already in use" },
    });
    renderSignUp();

    await submitSignUpForm({
      email: "newemail@mail.com",
      password: "Password123",
      confirmPassword: "Password123",
    });

    expect(
      await screen.findByText(
        "Registration failed. Check your details, then try again.",
      ),
    ).toBeInTheDocument();
    expect(signUpEmailMock).toHaveBeenCalledTimes(1);
  });

  test("redirects to the login page on successful form submit", async () => {
    signUpEmailMock.mockResolvedValue({
      data: { user: { email: "newemail@mail.com" } },
      error: null,
    });
    renderSignUp();

    await submitSignUpForm({
      email: "newemail@mail.com",
      password: "Password123",
      confirmPassword: "Password123",
    });

    expect(
      await screen.findByText(/Registration successful/i),
    ).toBeInTheDocument();
    expect(screen.getByText("Log In Page")).toBeInTheDocument();
  });

  test("shows an error message when signUp throws", async () => {
    signUpEmailMock.mockRejectedValue(new Error("Network error"));
    renderSignUp();

    await submitSignUpForm({
      email: "newemail@mail.com",
      password: "Password123",
      confirmPassword: "Password123",
    });

    expect(
      await screen.findByText(/Something went wrong during registration/i),
    ).toBeInTheDocument();
  });
});
