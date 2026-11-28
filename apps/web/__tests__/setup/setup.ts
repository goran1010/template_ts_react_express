import { cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { server } from "../utils/msw";

beforeAll(() => {
  server.listen({ onUnhandledFrame: "error" });
});

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem("language", "en");
});

afterEach(() => {
  server.resetHandlers();
  cleanup();
});

afterAll(() => {
  server.close();
});

const media = {
  matches: false,
  media: "(prefers-color-scheme: dark)",
  onchange: null,
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
  dispatchEvent: () => {
    return true;
  },
} as unknown as MediaQueryList;

// jsdom implements neither matchMedia (used by the theme) nor scrollTo
Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: vi.fn().mockImplementation(() => media),
});
window.scrollTo = vi.fn() as typeof window.scrollTo;
