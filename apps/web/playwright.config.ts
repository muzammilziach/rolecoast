import { defineConfig, devices } from "@playwright/test";
import { publicWebEnv } from "./e2e/test-project";

const inheritedEnv = Object.fromEntries(
  Object.entries(process.env).filter(
    (entry): entry is [string, string] => entry[1] !== undefined,
  ),
);
const webServerEnv = { ...inheritedEnv, ...publicWebEnv() };

delete webServerEnv.SUPABASE_URL;
delete webServerEnv.SUPABASE_PUBLISHABLE_KEY;
delete webServerEnv.SUPABASE_SECRET_KEY;
delete webServerEnv.SUPABASE_TEST_DB_URL;

const port = process.env.PLAYWRIGHT_PORT ?? "3000";
const baseURL = `http://localhost:${port}`;

export default defineConfig({
  testDir: "./e2e",
  testMatch: "**/*.spec.ts",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: "list",
  use: {
    baseURL,
    trace: "on-first-retry",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "npm run dev",
    url: baseURL,
    // Never reuse a dev server that may be using production .env.local.
    reuseExistingServer: false,
    timeout: 120_000,
    env: { ...webServerEnv, PORT: port },
  },
});
