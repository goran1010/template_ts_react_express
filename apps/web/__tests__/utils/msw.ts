import { setupServer } from "msw/node";
import { http, HttpResponse } from "msw";

// Baseline handlers for requests the app shell fires on almost every
// render: an anonymous session and an empty notes list. Tests override these
// per case with server.use(...).
const defaultHandlers = [
  http.get("*/api/auth/get-session", () => HttpResponse.json(null)),
  http.get("*/api/notes", () =>
    HttpResponse.json({ message: "Notes retrieved successfully.", data: [] }),
  ),
];

const server = setupServer(...defaultHandlers);

export { server, http, HttpResponse };
