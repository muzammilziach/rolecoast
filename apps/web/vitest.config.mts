import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: { tsconfigPaths: true },
  test: {
    environment: "jsdom",
    // Scoped to src/ so Playwright specs in e2e/ are never collected.
    include: ["src/**/*.test.{ts,tsx}"],
  },
});
