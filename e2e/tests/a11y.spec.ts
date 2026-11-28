import { test, expect } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
import { USER_STORAGE_STATE } from "../utils/env";
import type { Page } from "@playwright/test";

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

type Violations = Awaited<ReturnType<AxeBuilder["analyze"]>>["violations"];

function formatViolations(violations: Violations): string {
  return violations
    .map((v) => {
      const nodes = v.nodes
        .map((n) => `    - ${n.target.join(" ")}`)
        .join("\n");
      return `${v.id} (impact: ${v.impact ?? "unknown"})\n  ${v.help}\n  ${v.helpUrl}\n  failing nodes:\n${nodes}`;
    })
    .join("\n\n");
}

async function expectNoViolations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  expect(formatViolations(results.violations)).toBe("");
}

test("home page has no detectable a11y violations", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Welcome to My App" }),
  ).toBeVisible();
  await expectNoViolations(page);
});

test("home page in dark mode has no detectable a11y violations", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveClass(/dark/);
  await expect(
    page.getByRole("heading", { name: "Welcome to My App" }),
  ).toBeVisible();
  await expectNoViolations(page);
});

test("notes page has no detectable a11y violations", async ({ page }) => {
  await page.goto("/notes");
  await expect(
    page.getByRole("list", { name: "Notes" }).getByText("Welcome"),
  ).toBeVisible();
  await expectNoViolations(page);
});

test("login page has no detectable a11y violations", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByRole("heading", { name: "Log in" })).toBeVisible();
  await expectNoViolations(page);
});

test("signup page has no detectable a11y violations", async ({ page }) => {
  await page.goto("/signup");
  await expect(
    page.getByRole("heading", { name: "Create your account" }),
  ).toBeVisible();
  await expectNoViolations(page);
});

test("forgot password page has no detectable a11y violations", async ({
  page,
}) => {
  await page.goto("/forgot-password");
  await expect(
    page.getByRole("heading", { name: "Forgot your password?" }),
  ).toBeVisible();
  await expectNoViolations(page);
});

test("reset password page has no detectable a11y violations", async ({
  page,
}) => {
  await page.goto("/reset-password?token=not-checked-until-submit");
  await expect(
    page.getByRole("heading", { name: "Choose a new password" }),
  ).toBeVisible();
  await expectNoViolations(page);
});

test.describe("authenticated pages", () => {
  test.use({ storageState: USER_STORAGE_STATE });

  test("profile page has no detectable a11y violations", async ({ page }) => {
    await page.goto("/profile");
    await expect(
      page.getByRole("heading", { name: "My Profile" }),
    ).toBeVisible();
    await expectNoViolations(page);
  });
});
