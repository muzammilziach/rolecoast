import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { parseEnv } from "node:util";

// Playwright loads this file as CommonJS (apps/web has no "type": "module").
const envPath = path.resolve(__dirname, "../../api/.env.test");
const productionRefPath = path.resolve(
  __dirname,
  "../../../supabase/.temp/project-ref",
);
const apiPort = process.env.E2E_API_PORT ?? "3001";

export interface TestProject {
  url: string;
  publishableKey: string;
  secretKey: string;
}

export function loadTestProject(): TestProject {
  if (!existsSync(envPath)) {
    throw new Error(
      "apps/api/.env.test is missing. Copy apps/api/.env.test.example and fill it in before running the browser tests.",
    );
  }

  const env = parseEnv(readFileSync(envPath, "utf8"));
  const url = env.SUPABASE_URL;
  const publishableKey = env.SUPABASE_PUBLISHABLE_KEY;
  const secretKey = env.SUPABASE_SECRET_KEY;

  if (!url || !publishableKey || !secretKey) {
    throw new Error(
      "SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY and SUPABASE_SECRET_KEY are required in apps/api/.env.test.",
    );
  }

  if (existsSync(productionRefPath)) {
    const productionRef = readFileSync(productionRefPath, "utf8").trim();
    const testRef = new URL(url).hostname.split(".")[0];

    if (productionRef && testRef === productionRef) {
      throw new Error(
        "apps/api/.env.test points at the production project. Use the test project.",
      );
    }
  }

  return { url, publishableKey, secretKey };
}

export function publicWebEnv(): Record<string, string> {
  const { url, publishableKey } = loadTestProject();

  return {
    NEXT_PUBLIC_SUPABASE_URL: url,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: publishableKey,
    NEXT_PUBLIC_API_URL: `http://localhost:${apiPort}/api/v1`,
  };
}

export function apiServerEnv(webOrigin: string): Record<string, string> {
  const { url, publishableKey } = loadTestProject();

  return {
    NODE_ENV: "test",
    PORT: apiPort,
    WEB_ORIGIN: webOrigin,
    SUPABASE_URL: url,
    SUPABASE_PUBLISHABLE_KEY: publishableKey,
  };
}
