import type { Metadata } from "next";
import { AuthCard } from "@/features/auth/components/auth-card";
import { ResetForm } from "@/features/auth/components/reset-form";

export const metadata: Metadata = {
  title: "Reset password",
};

export default function ResetPage() {
  return (
    <AuthCard
      title="Reset password"
      description="We will email you a link to choose a new password."
    >
      <ResetForm />
    </AuthCard>
  );
}
