import {
  getSystemLanguage,
  readStoredLanguage,
  translate,
  writeStoredLanguage,
} from "../../../src/utils/language";

let originalNavigatorLanguage: string;

function setNavigatorLanguage(language: string) {
  Object.defineProperty(window.navigator, "language", {
    value: language,
    configurable: true,
  });
}

beforeEach(() => {
  originalNavigatorLanguage = navigator.language;
  localStorage.clear();
});

afterEach(() => {
  setNavigatorLanguage(originalNavigatorLanguage);
  vi.restoreAllMocks();
});

describe("getSystemLanguage", () => {
  test("returns a supported browser language", () => {
    setNavigatorLanguage("sr-Latn");

    expect(getSystemLanguage()).toBe("sr");
  });

  test("falls back to the first language for an unsupported browser language", () => {
    setNavigatorLanguage("fr-FR");

    expect(getSystemLanguage()).toBe("en");
  });
});

describe("readStoredLanguage", () => {
  test("returns the stored language when it is supported", () => {
    localStorage.setItem("language", "sr");

    expect(readStoredLanguage()).toBe("sr");
  });

  test("falls back to system when nothing or an unknown value is stored", () => {
    expect(readStoredLanguage()).toBe("system");

    localStorage.setItem("language", "fr");
    expect(readStoredLanguage()).toBe("system");
  });

  test("falls back to system and warns when localStorage throws", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("storage denied");
    });

    expect(readStoredLanguage()).toBe("system");
    expect(warn).toHaveBeenCalledOnce();
  });
});

describe("writeStoredLanguage", () => {
  test("stores an explicit language and removes the key for system", () => {
    writeStoredLanguage("sr");
    expect(localStorage.getItem("language")).toBe("sr");

    writeStoredLanguage("system");
    expect(localStorage.getItem("language")).toBeNull();
  });
});

describe("translate", () => {
  test("returns the translation for a nested key", () => {
    expect(translate("en", "nav.home")).toBe("Home");
    expect(translate("sr", "nav.home")).toBe("Početna");
  });

  test("returns the key itself when it is missing or not a leaf", () => {
    expect(translate("en", "nav.doesNotExist")).toBe("nav.doesNotExist");
    expect(translate("en", "nav")).toBe("nav");
    expect(translate("en", "nav.home.deeper")).toBe("nav.home.deeper");
  });
});
