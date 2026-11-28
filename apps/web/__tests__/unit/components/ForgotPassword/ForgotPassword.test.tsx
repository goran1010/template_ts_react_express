import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import userEvent from "@testing-library/user-event";
import { ForgotPassword } from "../../../../src/components/ForgotPassword/ForgotPassword";
import { Notifications } from "../../../../src/components/Notifications";
import { RootContextProvider } from "../../../utils/rootContextProvider";

const requestPasswordResetMock = vi.fn();

vi.mock("../../../../src/utils/authClient", () => ({
  authClient: {
    requestPasswordReset: (...args: unknown[]): unknown =>
      requestPasswordResetMock(...args),
  },
}));

const user = userEvent.setup();

beforeEach(() => {
  vi.clearAllMocks();

  render(
    <RootContextProvider>
      <MemoryRouter initialEntries={["/forgot-password"]}>
        <Notifications />
        <Routes>
          <Route path="/login" element={<div>Login Page</div>} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
        </Routes>
      </MemoryRouter>
    </RootContextProvider>,
  );
});

afterEach(() => {
  vi.restoreAllMocks();
});

async function submitEmail(email: string) {
  await user.type(screen.getByLabelText(/Email/i), email);
  await user.click(screen.getByRole("button", { name: "Send reset link" }));
}

describe("ForgotPassword rendering and validation", () => {
  test("renders the heading, description and a back-to-login link", () => {
    expect(
      screen.getByRole("heading", { name: "Forgot your password?" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Enter your account's email/)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Back to log in" }),
    ).toHaveAttribute("href", "/login");
  });

  test("flags an invalid email while typing", async () => {
    const emailField = screen.getByLabelText<HTMLInputElement>(/Email/i);

    await user.type(emailField, "not_an_email");
    expect(emailField.validationMessage).toMatch(/valid email/i);

    await user.clear(emailField);
    await user.type(emailField, "test@mail.com");
    expect(emailField.validationMessage).toBe("");
  });
});

describe("ForgotPassword submit", () => {
  test("requests a reset link and shows the sent confirmation", async () => {
    requestPasswordResetMock.mockResolvedValue({
      data: { status: true },
      error: null,
    });

    await submitEmail("someone@mail.com");

    expect(requestPasswordResetMock).toHaveBeenCalledWith({
      email: "someone@mail.com",
      redirectTo: `${window.location.origin}/reset-password`,
    });
    expect(
      await screen.findByText(/a reset link is on its way/),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Send reset link" }),
    ).not.toBeInTheDocument();
  });

  test("shows an error and keeps the form when the server rejects", async () => {
    requestPasswordResetMock.mockResolvedValue({
      data: null,
      error: { message: "nope" },
    });

    await submitEmail("someone@mail.com");

    expect(
      await screen.findByText(/Could not send the reset link/),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Send reset link" }),
    ).toBeInTheDocument();
  });

  test("shows an error when the request throws", async () => {
    requestPasswordResetMock.mockRejectedValue(new Error("Network error"));

    await submitEmail("someone@mail.com");

    expect(
      await screen.findByText(/Something went wrong while sending/),
    ).toBeInTheDocument();
  });
});
