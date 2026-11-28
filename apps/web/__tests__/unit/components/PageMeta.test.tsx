import { render, waitFor } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { PageMeta } from "../../../src/components/PageMeta";
import { RootContextProvider } from "../../utils/rootContextProvider";

function renderPageMeta(ui: React.ReactNode) {
  render(
    <HelmetProvider>
      <RootContextProvider>{ui}</RootContextProvider>
    </HelmetProvider>,
  );
}

function headContent(selector: string, attribute: string) {
  return document.head.querySelector(selector)?.getAttribute(attribute);
}

describe("PageMeta", () => {
  test("sets the title, description, canonical URL and share tags", async () => {
    renderPageMeta(
      <PageMeta title="Notes" description="Notes page" path="/notes" />,
    );

    await waitFor(() => {
      expect(document.title).toBe("Notes | My App");
    });
    expect(headContent('meta[name="description"]', "content")).toBe(
      "Notes page",
    );
    expect(headContent('link[rel="canonical"]', "href")).toBe(
      "https://example.com/notes",
    );
    expect(headContent('meta[property="og:title"]', "content")).toBe(
      "Notes | My App",
    );
    expect(headContent('meta[name="robots"]', "content")).toBe("index, follow");
  });

  test("marks a page as not indexable", async () => {
    renderPageMeta(<PageMeta title="My profile" noIndex />);

    await waitFor(() => {
      expect(headContent('meta[name="robots"]', "content")).toBe(
        "noindex, nofollow",
      );
    });
    expect(document.head.querySelector('link[rel="canonical"]')).toBeNull();
  });
});
