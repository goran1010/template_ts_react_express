import { render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { reportError } from "../../../src/sentry";
import { ErrorPage } from "../../../src/components/ErrorPage";

vi.mock("../../../src/sentry", () => ({ reportError: vi.fn() }));

const renderError = new Error("Render failed");

function Broken(): never {
  throw renderError;
}

function renderAt(path: string) {
  const router = createMemoryRouter(
    [
      {
        path: "/",
        errorElement: <ErrorPage />,
        children: [{ path: "broken", element: <Broken /> }],
      },
    ],
    { initialEntries: [path] },
  );

  render(<RouterProvider router={router} />);
}

beforeEach(() => {
  vi.mocked(reportError).mockClear();
  // React logs errors caught by an error boundary
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("ErrorPage", () => {
  test("shows a generic message and reports a component that throws", async () => {
    renderAt("/broken");

    expect(
      await screen.findByRole("heading", {
        name: "Something went wrong. Reload the page or try again later.",
      }),
    ).toBeInTheDocument();
    expect(screen.queryByText("404")).not.toBeInTheDocument();
    expect(reportError).toHaveBeenCalledWith(renderError);
  });

  test("shows the not found message without reporting an unknown route", async () => {
    renderAt("/does-not-exist");

    expect(
      await screen.findByRole("heading", { name: "There is nothing here." }),
    ).toBeInTheDocument();
    expect(screen.getByText("404")).toBeInTheDocument();
    expect(reportError).not.toHaveBeenCalled();
  });
});
