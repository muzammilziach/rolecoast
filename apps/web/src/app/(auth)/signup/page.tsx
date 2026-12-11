import type { Metadata } from "next";
import { AuthCard } from "@/features/auth/components/auth-card";
import { SignUpForm } from "@/features/auth/components/sign-up-form";

export const metadata: Metadata = {
  title: "Create account",
};

export default function SignUpPage() {
  return (
    <AuthCard
      title="Create account"
      description="Keep every application, document and next step together."
    >
      <SignUpForm />
    </AuthCard>
  );
}
