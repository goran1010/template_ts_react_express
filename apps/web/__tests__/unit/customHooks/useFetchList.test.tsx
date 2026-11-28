import { render, screen, waitFor } from "@testing-library/react";
import { z } from "zod";
import { useFetchList } from "../../../src/customHooks/useFetchList";
import { RootContextProvider } from "../../utils/rootContextProvider";
import { server, http, HttpResponse } from "../../utils/msw";

import type { RootContextType } from "../../../src/contextData/RootContext";

const itemsResponseSchema = z.object({
  data: z.array(z.object({ id: z.number(), name: z.string() })),
});

function HookProbe({ setLoading }: { setLoading: (loading: boolean) => void }) {
  const [items] = useFetchList({
    path: "/api/items",
    responseSchema: itemsResponseSchema,
    errorMessageKey: "messages.items.fetchError",
    logLabel: "fetch items",
    setLoading,
  });

  return <output data-testid="item-count">{items.length}</output>;
}

function Wrapper({
  addNotification,
  setLoading,
}: {
  addNotification: RootContextType["addNotification"];
  setLoading: (loading: boolean) => void;
}) {
  return (
    <RootContextProvider rootValue={{ addNotification, t: (key) => key }}>
      <HookProbe setLoading={setLoading} />
    </RootContextProvider>
  );
}

const validItem = { id: 1, name: "An item" };

let requests: Request[] = [];

function givenResponse(body: unknown, status = 200) {
  server.use(
    http.get("*/api/items", ({ request }) => {
      requests.push(request);
      return HttpResponse.json(body as Record<string, unknown>, { status });
    }),
  );
}

beforeEach(() => {
  requests = [];
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useFetchList", () => {
  test("stores validated items from a successful response", async () => {
    const addNotification = vi.fn();
    const setLoading = vi.fn();
    // msw 3 does not preserve `credentials` on the intercepted Request, so
    // the fetch init is asserted directly
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    givenResponse({ message: "ok", data: [validItem] });

    render(
      <Wrapper addNotification={addNotification} setLoading={setLoading} />,
    );

    await waitFor(() => {
      expect(screen.getByTestId("item-count")).toHaveTextContent("1");
    });
    expect(requests).toHaveLength(1);
    expect(fetchSpy).toHaveBeenCalledWith(
      expect.stringContaining("/api/items"),
      expect.objectContaining({ credentials: "include" }),
    );
    expect(setLoading).toHaveBeenLastCalledWith(false);
    // passive loads are their own confirmation - no success toast
    expect(addNotification).not.toHaveBeenCalled();
  });

  test("rejects data that does not match the schema", async () => {
    const addNotification = vi.fn();
    givenResponse({ message: "ok", data: [{ unexpected: "shape" }] });
    const consoleErrorSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => undefined);

    render(<Wrapper addNotification={addNotification} setLoading={vi.fn()} />);

    await waitFor(() => {
      expect(addNotification).toHaveBeenCalledWith({
        type: "error",
        message: "messages.items.fetchError",
      });
    });
    expect(screen.getByTestId("item-count")).toHaveTextContent("0");
    expect(consoleErrorSpy).toHaveBeenCalled();
  });

  test("uses the shared message for a known error code", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const addNotification = vi.fn();
    givenResponse(
      { error: { code: "RATE_LIMITED", message: "Too many requests." } },
      429,
    );

    render(<Wrapper addNotification={addNotification} setLoading={vi.fn()} />);

    await waitFor(() => {
      expect(addNotification).toHaveBeenCalledWith({
        type: "error",
        message: "messages.apiError.rateLimited",
      });
    });
  });

  test("uses the fallback message when the error body is not JSON", async () => {
    const addNotification = vi.fn();
    server.use(
      http.get(
        "*/api/items",
        () => new HttpResponse("not valid JSON", { status: 500 }),
      ),
    );

    render(<Wrapper addNotification={addNotification} setLoading={vi.fn()} />);

    await waitFor(() => {
      expect(addNotification).toHaveBeenCalledWith({
        type: "error",
        message: "messages.items.fetchError",
      });
    });
  });
});
