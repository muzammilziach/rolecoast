import type { AuthError } from "@supabase/supabase-js";

export function authErrorMessage(
  error: AuthError | null | undefined,
): string {
  if (!error) return "Something went wrong. Try again.";

  switch (error.code) {
    case "invalid_credentials":
      return "The email or password is incorrect.";
    case "email_not_confirmed":
      return "Confirm your email before signing in.";
    case "user_already_exists":
    case "email_exists":
      return "An account with this email already exists.";
    case "weak_password":
      return "Use at least 8 characters.";
    case "over_email_send_rate_limit":
    case "over_request_rate_limit":
      return "Too many attempts. Wait a moment and try again.";
    default:
      break;
  }

  const message = error.message.toLowerCase();
  if (message.includes("invalid login credentials")) {
    return "The email or password is incorrect.";
  }
  if (message.includes("email not confirmed")) {
    return "Confirm your email before signing in.";
  }
  if (message.includes("already registered")) {
    return "An account with this email already exists.";
  }
  if (message.includes("password should be")) {
    return "Use at least 8 characters.";
  }
  if (message.includes("rate limit")) {
    return "Too many attempts. Wait a moment and try again.";
  }

  return "Something went wrong. Try again.";
}
