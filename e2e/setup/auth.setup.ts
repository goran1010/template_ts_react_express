import { test as setup, expect } from "@playwright/test";
import { queryE2eDb } from "../utils/db";
import { E2E_USER, USER_STORAGE_STATE } from "../utils/env";
import { logIn } from "../utils/helpers";

setup("provision regular user", async ({ page }) => {
  // CI retries re-run this setup, and a leftover account from the failed
  // attempt would make the fixed-email signup fail - start from a clean slate
  await queryE2eDb('DELETE FROM "user" WHERE email = $1', [E2E_USER.email]);

  await page.goto("/signup");
  await page.getByRole("textbox", { name: "Email" }).fill(E2E_USER.email);
  await page
    .getByRole("textbox", { name: "Password", exact: true })
    .fill(E2E_USER.password);
  await page
    .getByRole("textbox", { name: "Confirm Password" })
    .fill(E2E_USER.password);
  await page.getByRole("button", { name: "Create" }).click();
  await expect(page).toHaveURL(/\/login$/);

  await queryE2eDb(
    'UPDATE "user" SET "emailVerified" = true WHERE email = $1',
    [E2E_USER.email],
  );

  await logIn(page, E2E_USER);
  await page.context().storageState({ path: USER_STORAGE_STATE });
});
