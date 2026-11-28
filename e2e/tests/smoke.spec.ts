import { test, expect } from "@playwright/test";

test("home page renders", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", { name: "Welcome to My App" }),
  ).toBeVisible();
  await expect(page).toHaveTitle("Home | My App");
});

test("navigation links work", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("link", { name: "Notes" }).click();
  await expect(page).toHaveURL(/\/notes$/);

  await page.getByRole("link", { name: "Log In" }).click();
  await expect(page).toHaveURL(/\/login$/);

  await page.getByRole("link", { name: "Home" }).click();
  await expect(page).toHaveURL(/\/$/);
});

test("unknown routes show the not found page", async ({ page }) => {
  await page.goto("/does-not-exist");

  await expect(
    page.getByRole("heading", { name: "There is nothing here." }),
  ).toBeVisible();
});

test("login page renders the form", async ({ page }) => {
  await page.goto("/login");

  await expect(page.getByRole("heading", { name: "Log in" })).toBeVisible();
  await expect(page.getByLabel("Email")).toBeVisible();
  await expect(page.getByLabel("Password")).toBeVisible();
});

test("signup page renders the form", async ({ page }) => {
  await page.goto("/signup");

  await expect(
    page.getByRole("heading", { name: "Create your account" }),
  ).toBeVisible();
  await expect(page.getByLabel("Email")).toBeVisible();
  await expect(
    page.getByRole("textbox", { name: "Password", exact: true }),
  ).toBeVisible();
  await expect(page.getByLabel("Confirm Password")).toBeVisible();
});
