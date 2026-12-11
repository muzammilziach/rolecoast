import { describe, expect, it } from "vitest";
import { safeNextPath } from "./safe-redirect";

describe("safeNextPath", () => {
  it("accepts same-origin relative paths", () => {
    expect(safeNextPath("/dashboard?tab=all")).toBe("/dashboard?tab=all");
  });

  it.each([
    "https://evil.test",
    "//evil.test",
    "/\\evil.test",
    "javascript:alert(1)",
    "",
  ])("rejects %s", (value) => {
    expect(safeNextPath(value)).toBe("/dashboard");
  });

  it("uses the provided fallback", () => {
    expect(safeNextPath(undefined, "/login")).toBe("/login");
  });

  it("rejects control characters", () => {
    expect(safeNextPath("/dash\u0000board")).toBe("/dashboard");
  });
});
