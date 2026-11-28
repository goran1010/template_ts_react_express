import { test, expect } from "@playwright/test";
import { uniqueSuffix } from "../utils/helpers";

test("lists the seeded notes", async ({ page }) => {
  await page.goto("/notes");

  const notesList = page.getByRole("list", { name: "Notes" });
  await expect(notesList.getByText("Welcome")).toBeVisible();
});

test("adds a note and deletes it", async ({ page }) => {
  const title = `E2E note ${uniqueSuffix()}`;
  await page.goto("/notes");

  await page.getByRole("textbox", { name: "Title" }).fill(title);
  await page.getByRole("textbox", { name: "Content" }).fill("Written by e2e");
  await page.getByRole("button", { name: "Add note" }).click();

  const notesList = page.getByRole("list", { name: "Notes" });
  await expect(notesList.getByText(title)).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Title" })).toHaveValue("");

  await page.reload();
  await expect(notesList.getByText(title)).toBeVisible();

  await page.getByRole("button", { name: `Delete note ${title}` }).click();
  await expect(notesList.getByText(title)).toBeHidden();

  await page.reload();
  await expect(notesList.getByText("Welcome")).toBeVisible();
  await expect(notesList.getByText(title)).toBeHidden();
});
