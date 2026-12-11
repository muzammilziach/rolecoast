import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SignInForm } from "./sign-in-form";

const mocks = vi.hoisted(() => ({
  replace: vi.fn(),
  refresh: vi.fn(),
  signInWithPassword: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    replace: mocks.replace,
    refresh: mocks.refresh,
  }),
}));

vi.mock("../api", () => ({
  signInWithPassword: mocks.signInWithPassword,
}));

beforeEach(() => {
  mocks.replace.mockClear();
  mocks.refresh.mockClear();
  mocks.signInWithPassword.mockReset();
});

afterEach(cleanup);

function fill(email: string, password: string) {
  fireEvent.change(screen.getByLabelText("Email"), {
    target: { value: email },
  });
  fireEvent.change(screen.getByLabelText("Password"), {
    target: { value: password },
  });
}

describe("SignInForm", () => {
  it("renders labelled fields", () => {
    render(<SignInForm />);

    expect(screen.getByLabelText("Email")).toBeDefined();
    expect(screen.getByLabelText("Password")).toBeDefined();
    expect(screen.getByRole("button", { name: "Sign in" })).toBeDefined();
  });

  it("shows validation errors before submitting", async () => {
    render(<SignInForm />);

    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    expect(
      await screen.findByText("Enter a valid email address"),
    ).toBeDefined();
    expect(await screen.findByText("Enter your password")).toBeDefined();
    expect(mocks.signInWithPassword).not.toHaveBeenCalled();
  });

  it("shows a friendly error for invalid credentials", async () => {
    mocks.signInWithPassword.mockResolvedValue({
      data: { user: null, session: null },
      error: {
        name: "AuthApiError",
        message: "Invalid login credentials",
        code: "invalid_credentials",
        status: 400,
      },
    });

    render(<SignInForm />);
    fill("user@example.com", "secret");
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toContain(
      "The email or password is incorrect.",
    );
  });

  it("redirects after a successful sign in", async () => {
    mocks.signInWithPassword.mockResolvedValue({ data: {}, error: null });

    render(<SignInForm next="/dashboard" />);
    fill("user@example.com", "secret");
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    await waitFor(() =>
      expect(mocks.replace).toHaveBeenCalledWith("/dashboard"),
    );
    expect(mocks.refresh).toHaveBeenCalled();
  });
});
