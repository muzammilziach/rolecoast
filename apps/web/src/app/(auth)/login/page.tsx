import type { Metadata } from "next";
import { AuthCard } from "@/features/auth/components/auth-card";
import { SignInForm } from "@/features/auth/components/sign-in-form";

export const instant = false;

export const metadata: Metadata = {
  title: "Sign in",
};

interface LoginPageProps {
  searchParams: Promise<{
    next?: string;
    error?: string;
    reset?: string;
  }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;

  return (
    <AuthCard
      title="Sign in"
      description="Track every application in one place."
    >
      {params.reset === "success" ? (
        <p
          role="status"
          className="mb-4 rounded-md border border-border bg-muted px-3 py-2 text-sm"
        >
          Password updated. Sign in with your new password.
        </p>
      ) : null}

      {params.error === "link-invalid" ? (
        <p
          role="alert"
          className="mb-4 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          That link is invalid or expired. Request a new one.
        </p>
      ) : null}

      <SignInForm next={params.next} />
    </AuthCard>
  );
}
