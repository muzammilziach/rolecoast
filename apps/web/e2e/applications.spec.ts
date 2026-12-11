import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { loadTestProject } from "./test-project";

test.describe.configure({ mode: "serial" });

const email = `applications-e2e-${randomUUID()}@example.test`;
const password = `pw-${randomUUID()}`;

let admin: SupabaseClient;
let userId: string | undefined;
let applicationId: string;

test.beforeAll(async () => {
  const { url, secretKey } = loadTestProject();
  admin = createClient(url, secretKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });

  if (error) throw error;
  userId = data.user.id;
});

test.afterAll(async () => {
  if (admin && userId) {
    await admin.auth.admin.deleteUser(userId);
  }
});

async function signIn(page: import("@playwright/test").Page) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/dashboard/);
}

test("redirects an unauthenticated visitor to sign in", async ({ page }) => {
  await page.goto("/applications");

  await expect(page).toHaveURL(/\/login/);
  expect(new URL(page.url()).searchParams.get("next")).toBe("/applications");
  await expect(
    page.getByRole("heading", { name: "Sign in" }),
  ).toBeVisible();
});

test("shows the empty state after signing in", async ({ page }) => {
  await signIn(page);
  await page.goto("/applications");

  await expect(
    page.getByRole("heading", { name: "Applications" }),
  ).toBeVisible();
  await expect(page.getByText("No applications yet.")).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Add application" }).first(),
  ).toBeVisible();
});

test("creates an application and opens its detail page", async ({ page }) => {
  await signIn(page);
  await page.goto("/applications");
  await page.getByRole("link", { name: "Add application" }).first().click();

  await expect(page).toHaveURL(/\/applications\/new$/);
  await page.getByLabel("Company").fill("Acme");
  await page.getByLabel("Job title").fill("Engineer");
  await page.getByRole("button", { name: "Create application" }).click();

  await expect(page).toHaveURL(/\/applications\/[0-9a-f-]{36}$/);
  applicationId = page.url().split("/").pop() as string;

  await expect(page.getByRole("heading", { name: "Acme" })).toBeVisible();
  await expect(page.getByText("Engineer")).toBeVisible();
  await expect(
    page.locator('[data-slot="badge"]').filter({ hasText: "Wishlist" }),
  ).toBeVisible();
});

test("lists the application and opens it", async ({ page }) => {
  await signIn(page);
  await page.goto("/applications");

  const company = page.getByRole("link", { name: "Acme" });
  await expect(company).toBeVisible();
  await company.click();

  await expect(page).toHaveURL(
    new RegExp(`/applications/${applicationId}$`),
  );
});

test("edits the status to Applied", async ({ page }) => {
  await signIn(page);
  await page.goto(`/applications/${applicationId}`);
  await page.getByRole("link", { name: "Edit" }).click();

  await expect(page.getByLabel("Company")).toHaveValue("Acme");
  await page.getByLabel("Status").selectOption("applied");
  await page.getByRole("button", { name: "Save changes" }).click();

  await expect(page).toHaveURL(
    new RegExp(`/applications/${applicationId}$`),
  );
  await expect(
    page.locator('[data-slot="badge"]').filter({ hasText: "Applied" }),
  ).toBeVisible();
});

test("deletes the application with confirmation", async ({ page }) => {
  await signIn(page);
  await page.goto(`/applications/${applicationId}`);

  await page.getByRole("button", { name: "Delete" }).click();
  await page.getByRole("button", { name: "Confirm delete" }).click();

  await expect(page).toHaveURL(/\/applications$/);
  await expect(page.getByText("No applications yet.")).toBeVisible();
});
