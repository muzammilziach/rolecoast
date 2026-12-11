import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import { Button } from "@/components/ui/button";

afterEach(cleanup);

test("renders a button with its label", () => {
  render(<Button>Save</Button>);

  const button = screen.getByRole("button", { name: "Save" });
  expect(button.textContent).toBe("Save");
});
