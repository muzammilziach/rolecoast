import { describe, expect, it } from "vitest";
import {
  resetRequestSchema,
  signInSchema,
  signUpSchema,
  updatePasswordSchema,
} from "./schemas";

const email = "user@example.com";

describe("auth schemas", () => {
  it("rejects a bad email and an empty password", () => {
    expect(
      signInSchema.safeParse({ email: "not-an-email", password: "" }).success,
    ).toBe(false);
  });

  it("accepts valid sign-in values", () => {
    expect(signInSchema.safeParse({ email, password: "secret" }).success).toBe(
      true,
    );
  });

  it("requires matching sign-up passwords", () => {
    expect(
      signUpSchema.safeParse({
        email,
        password: "password1",
        confirmPassword: "password2",
      }).success,
    ).toBe(false);
  });

  it("requires at least eight characters for new passwords", () => {
    expect(
      signUpSchema.safeParse({
        email,
        password: "short",
        confirmPassword: "short",
      }).success,
    ).toBe(false);
  });

  it("accepts a valid reset request", () => {
    expect(resetRequestSchema.safeParse({ email }).success).toBe(true);
  });

  it("requires matching updated passwords", () => {
    expect(
      updatePasswordSchema.safeParse({
        password: "password1",
        confirmPassword: "password2",
      }).success,
    ).toBe(false);
  });
});
