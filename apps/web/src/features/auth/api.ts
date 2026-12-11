import { getBrowserSupabaseClient } from "@/lib/supabase/browser";

export function signInWithPassword(email: string, password: string) {
  return getBrowserSupabaseClient().auth.signInWithPassword({
    email,
    password,
  });
}

export function signUpWithPassword(
  email: string,
  password: string,
  emailRedirectTo: string,
) {
  return getBrowserSupabaseClient().auth.signUp({
    email,
    password,
    options: { emailRedirectTo },
  });
}

export function requestPasswordReset(email: string, redirectTo: string) {
  return getBrowserSupabaseClient().auth.resetPasswordForEmail(email, {
    redirectTo,
  });
}

export function updatePassword(password: string) {
  return getBrowserSupabaseClient().auth.updateUser({ password });
}

export function signOut() {
  return getBrowserSupabaseClient().auth.signOut();
}
