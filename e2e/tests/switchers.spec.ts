import { test, expect } from "@playwright/test";

// both switchers start from "system" in a fresh browser, so two clicks land on
// the second explicit option: system, en, sr and system, light, dark

test("language switcher switches the app language and persists across reloads", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Welcome to My App" }),
  ).toBeVisible();

  const toggle = page.locator("#language-switcher");
  await toggle.click();
  await toggle.click();

  await expect(
    page.getByRole("heading", { name: "Dobrodošli u My App" }),
  ).toBeVisible();

  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Dobrodošli u My App" }),
  ).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "sr");
});

test("theme switcher applies dark mode and persists across reloads", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Welcome to My App" }),
  ).toBeVisible();

  const toggle = page.getByRole("button", { name: /Toggle theme/ });
  await toggle.click();
  await expect(page.locator("html")).not.toHaveClass(/dark/);

  await toggle.click();
  await expect(page.locator("html")).toHaveClass(/dark/);

  await page.reload();
  await expect(page.locator("html")).toHaveClass(/dark/);
});
