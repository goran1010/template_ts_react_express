import { render, screen, within } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { routes } from "../../src/routes";

function renderRoute(route: string) {
  const router = createMemoryRouter(routes, {
    initialEntries: [route],
  });

  render(<RouterProvider router={router} />);
}

describe("Loading components when visiting an address", () => {
  test("/ renders the home page", async () => {
    renderRoute("/");

    expect(
      await screen.findByRole("heading", {
        name: "Welcome to My App",
        level: 1,
      }),
    ).toBeInTheDocument();
  });

  test("/notes renders the notes page", async () => {
    renderRoute("/notes");

    expect(
      await screen.findByRole("heading", { name: "Notes", level: 1 }),
    ).toBeInTheDocument();
  });

  test("/login renders the login page", async () => {
    renderRoute("/login");

    expect(
      await screen.findByRole("heading", { name: "Log in", level: 1 }),
    ).toBeInTheDocument();
  });

  test("/signup renders the signup page", async () => {
    renderRoute("/signup");

    expect(
      await screen.findByRole("heading", {
        name: "Create your account",
        level: 1,
      }),
    ).toBeInTheDocument();
  });

  test("an unknown route renders the not found page", async () => {
    renderRoute("/does-not-exist");

    expect(
      await screen.findByRole("heading", { name: "There is nothing here." }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Go to Home Page" }),
    ).toHaveAttribute("href", "/");
  });

  test("sets the document title for the page", async () => {
    renderRoute("/");

    await screen.findByRole("heading", { name: "Welcome to My App" });

    expect(document.title).toBe("Home | My App");
  });

  test("renders the navbar and footer around the page", async () => {
    renderRoute("/");

    const nav = await screen.findByRole("navigation");
    expect(within(nav).getByRole("link", { name: "Home" })).toBeInTheDocument();
    expect(
      within(nav).getByRole("link", { name: "Notes" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toHaveTextContent("My App");
  });
});
