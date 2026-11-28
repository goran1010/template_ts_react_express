import { screen, within } from "@testing-library/react";
import { Notes } from "../../../../src/components/Notes/Notes";
import { Notifications } from "../../../../src/components/Notifications";
import { renderWithProviders } from "../../../utils/renderWithProviders";
import { server, http, HttpResponse } from "../../../utils/msw";
import { nth } from "../../../utils/nth";

const firstNote = {
  id: 1,
  title: "First note",
  content: "Some content",
  createdAt: "2026-10-01T10:00:00.000Z",
  updatedAt: "2026-10-01T10:00:00.000Z",
};

const secondNote = {
  id: 2,
  title: "Second note",
  content: "",
  createdAt: "2026-10-02T10:00:00.000Z",
  updatedAt: "2026-10-02T10:00:00.000Z",
};

function givenNotes(notes: unknown[]) {
  server.use(
    http.get("*/api/notes", () =>
      HttpResponse.json({
        message: "Notes retrieved successfully.",
        data: notes,
      }),
    ),
  );
}

function renderNotes() {
  return renderWithProviders(
    <>
      <Notifications />
      <Notes />
    </>,
  );
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Notes", () => {
  test("shows the empty state when there are no notes", async () => {
    renderNotes();

    expect(await screen.findByText("No notes yet.")).toBeInTheDocument();
  });

  test("lists the notes returned by the API", async () => {
    givenNotes([secondNote, firstNote]);
    renderNotes();

    const notesList = await screen.findByRole("list", { name: "Notes" });
    const items = within(notesList).getAllByRole("listitem");

    expect(items).toHaveLength(2);
    expect(within(nth(items, 0)).getByText("Second note")).toBeInTheDocument();
    expect(within(nth(items, 1)).getByText("Some content")).toBeInTheDocument();
  });

  test("shows an error notification when the notes fail to load", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    server.use(
      http.get("*/api/notes", () =>
        HttpResponse.json(
          { error: { code: "INTERNAL_SERVER_ERROR", message: "Boom" } },
          { status: 500 },
        ),
      ),
    );
    renderNotes();

    expect(
      await screen.findByText(
        "Could not load notes. Refresh the page and try again.",
      ),
    ).toBeInTheDocument();
  });

  test("adds a created note to the top of the list and clears the form", async () => {
    givenNotes([firstNote]);
    server.use(
      http.post("*/api/notes", async ({ request }) => {
        const body = (await request.json()) as {
          title: string;
          content: string;
        };
        return HttpResponse.json(
          {
            message: "Note created.",
            data: { ...secondNote, id: 3, ...body },
          },
          { status: 201 },
        );
      }),
    );
    const { user } = renderNotes();
    await screen.findByText("First note");

    await user.type(screen.getByLabelText(/Title/), "Brand new");
    await user.type(screen.getByLabelText("Content"), "Fresh");
    await user.click(screen.getByRole("button", { name: "Add note" }));

    expect(await screen.findByText("Note added.")).toBeInTheDocument();
    const notesList = screen.getByRole("list", { name: "Notes" });
    const items = within(notesList).getAllByRole("listitem");
    expect(within(nth(items, 0)).getByText("Brand new")).toBeInTheDocument();
    expect(screen.getByLabelText(/Title/)).toHaveValue("");
    expect(screen.getByLabelText("Content")).toHaveValue("");
  });

  test("keeps the form values and shows an error when creating fails", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    server.use(
      http.post("*/api/notes", () =>
        HttpResponse.json(
          {
            error: {
              code: "VALIDATION_ERROR",
              message: "Request validation failed.",
            },
          },
          { status: 400 },
        ),
      ),
    );
    const { user } = renderNotes();
    await screen.findByText("No notes yet.");

    await user.type(screen.getByLabelText(/Title/), "Rejected");
    await user.click(screen.getByRole("button", { name: "Add note" }));

    expect(
      await screen.findByText(
        "Could not add the note. Check the fields and try again.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/Title/)).toHaveValue("Rejected");
  });

  test("removes a deleted note from the list", async () => {
    givenNotes([firstNote, secondNote]);
    server.use(
      http.delete("*/api/notes/1", () =>
        HttpResponse.json({ message: "Note deleted.", data: null }),
      ),
    );
    const { user } = renderNotes();

    await user.click(
      await screen.findByRole("button", { name: "Delete note First note" }),
    );

    expect(await screen.findByText("Note deleted.")).toBeInTheDocument();
    expect(screen.queryByText("First note")).not.toBeInTheDocument();
    expect(screen.getByText("Second note")).toBeInTheDocument();
  });
});
